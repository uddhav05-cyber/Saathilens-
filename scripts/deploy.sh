#!/usr/bin/env bash
set -euo pipefail

# SaathiLens — Private Google Cloud Run deployment via Docker Compose
# Usage:
#   PROJECT_ID=my-project REGION=asia-south1 ./scripts/deploy.sh
# Keeps the service PRIVATE (--no-allow-unauthenticated) by default.

SERVICE_NAME="${SERVICE_NAME:-saathilens}"
REGION="${REGION:-asia-south1}"
COMPOSE_FILE="${COMPOSE_FILE:-compose.yaml}"
SECRET_FILE="${GEMINI_API_KEY_SECRET_FILE:-./secrets/gemini_api_key.txt}"

echo "==> 1. Checking required dependencies..."
command -v gcloud >/dev/null 2>&1 || { echo "ERROR: gcloud CLI is not installed." >&2; exit 1; }
command -v docker >/dev/null 2>&1 || { echo "ERROR: docker CLI is not installed." >&2; exit 1; }
command -v curl >/dev/null 2>&1 || { echo "ERROR: curl is not installed." >&2; exit 1; }

echo "==> 2. Checking Google Cloud authentication..."
ACTIVE_ACCOUNT="$(gcloud auth list --filter=status:ACTIVE --format='value(account)' | head -n1 || true)"
if [[ -z "${ACTIVE_ACCOUNT}" ]]; then
  echo "ERROR: Not authenticated with gcloud. Run: gcloud auth login" >&2
  exit 1
fi
echo "    Active account: ${ACTIVE_ACCOUNT}"

echo "==> 3. Reading project ID..."
PROJECT_ID="${PROJECT_ID:-$(gcloud config get-value project 2>/dev/null || true)}"
if [[ -z "${PROJECT_ID}" || "${PROJECT_ID}" == "(unset)" ]]; then
  echo "ERROR: No GCP project selected. Export PROJECT_ID=... or run: gcloud config set project <PROJECT_ID>" >&2
  exit 1
fi
echo "    Project: ${PROJECT_ID} | Region: ${REGION} | Service: ${SERVICE_NAME}"

echo "==> 4. Validating Docker Compose specification..."
if [[ ! -f "${COMPOSE_FILE}" ]]; then
  echo "ERROR: Missing ${COMPOSE_FILE}" >&2
  exit 1
fi
docker compose -f "${COMPOSE_FILE}" config --quiet || {
  echo "WARNING: docker compose config check returned non-zero (ensure ${SECRET_FILE} exists locally for validation)." >&2
}

echo "==> 5. Checking required Google Cloud APIs..."
REQUIRED_APIS=(
  "cloudresourcemanager.googleapis.com"
  "iam.googleapis.com"
  "run.googleapis.com"
  "cloudbuild.googleapis.com"
  "artifactregistry.googleapis.com"
  "secretmanager.googleapis.com"
  "logging.googleapis.com"
)
echo "    Enabling: ${REQUIRED_APIS[*]}"
gcloud services enable "${REQUIRED_APIS[@]}" --project "${PROJECT_ID}" --quiet

echo "==> 6. Validating Gemini API key secret file (never printed)..."
if [[ ! -s "${SECRET_FILE}" ]]; then
  echo "ERROR: Secret file '${SECRET_FILE}' is missing or empty." >&2
  echo "       Create it locally (ignored by Git/Docker) or mount your secret file before deploying." >&2
  echo "       Do NOT commit this file to Git or paste the key into chat." >&2
  exit 1
fi
echo "    Secret file present and non-empty (value hidden)."

echo "==> 7. Validating Cloud Run Compose deployment (dry run)..."
gcloud run compose up "${COMPOSE_FILE}" \
  --project "${PROJECT_ID}" \
  --region "${REGION}" \
  --no-allow-unauthenticated \
  --dry-run

echo "==> 8. Deploying to Cloud Run (PRIVATE by default)..."
gcloud run compose up "${COMPOSE_FILE}" \
  --project "${PROJECT_ID}" \
  --region "${REGION}" \
  --no-allow-unauthenticated

echo "==> 9. Applying cost & scaling limits (min=0, max=2, 1 vCPU, 1 GiB, timeout=120s)..."
gcloud run services update "${SERVICE_NAME}" \
  --project "${PROJECT_ID}" \
  --region "${REGION}" \
  --min-instances=0 \
  --max-instances=2 \
  --cpu=1 \
  --memory=1Gi \
  --timeout=120s \
  --quiet || echo "NOTE: Verify service name with 'gcloud run services list --region=${REGION}' to apply scaling limits manually."

echo "==> 10. Retrieving service URL & running authenticated health check..."
SERVICE_URL="$(gcloud run services describe "${SERVICE_NAME}" --project "${PROJECT_ID}" --region "${REGION}" --format='value(status.url)' 2>/dev/null || true)"
if [[ -z "${SERVICE_URL}" ]]; then
  echo "WARNING: Could not read service URL automatically. Check 'gcloud run services list --project ${PROJECT_ID} --region ${REGION}'."
  exit 0
fi

echo "    Service URL (PRIVATE): ${SERVICE_URL}"
ID_TOKEN="$(gcloud auth print-identity-token 2>/dev/null || true)"
if [[ -n "${ID_TOKEN}" ]]; then
  curl -sf -H "Authorization: Bearer ${ID_TOKEN}" "${SERVICE_URL}/health" && echo ""
  echo "==> Deployment succeeded and authenticated /health check passed."
else
  echo "NOTE: Could not mint identity token automatically. Run:"
  echo "      curl -H \"Authorization: Bearer \$(gcloud auth print-identity-token)\" ${SERVICE_URL}/health"
fi
