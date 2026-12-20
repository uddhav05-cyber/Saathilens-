# SaathiLens Deployment Guide (Docker Compose + Google Cloud Run)

This guide covers local container execution and private production deployment to **Google Cloud Run** using `gcloud run compose up compose.yaml`.

---

## Architecture & Minimal Cost Footprint

- **Single deployable container**: FastAPI serves both the production frontend static assets and secure server-side API endpoints (`/api/*`, `/live`, `/health`).
- **No unnecessary paid infra**: No Kubernetes/GKE, no Cloud SQL, no Redis, no VMs, no load balancer.
- **Scale-to-zero defaults**: `min-instances=0`, `max-instances=2`, `1 vCPU`, `1 GiB RAM`, `timeout=120s`, preferred region `asia-south1`.

---

## 1. Local Container Run (Docker Compose)

### Option A — Using `.env` (Recommended for quick local testing)
Make sure `.env` exists (copied from `.env.example`, with your `GEMINI_API_KEY` set locally — never committed to Git):

```bash
docker compose -f compose.yaml -f compose.local.yaml config
docker compose -f compose.yaml -f compose.local.yaml up --build -d
curl -f http://localhost:8080/health
# Expected: {"status":"healthy","service":"saathilens"}
./scripts/smoke-test.sh
docker compose -f compose.yaml -f compose.local.yaml down
```

### Option B — Using a local secret file (matches Cloud Run Compose)
Create `./secrets/gemini_api_key.txt` (gitignored and dockerignored):

```bash
mkdir -p secrets
printf '%s' "YOUR_KEY_HERE" > secrets/gemini_api_key.txt   # do not commit!
docker compose up --build -d
curl -f http://localhost:8080/health
docker compose down
```

---

## 2. Private Google Cloud Run Deployment (Compose Workflow)

### Prerequisites
- Google Cloud project with billing enabled
- `gcloud` CLI authenticated (`gcloud auth login`)
- Local secret file `./secrets/gemini_api_key.txt` (automatically mapped to **Secret Manager** by `gcloud run compose up`)

### Deploy (Private by Default)
```bash
export PROJECT_ID="YOUR_PROJECT_ID"
export REGION="asia-south1"
gcloud config set project "$PROJECT_ID"
gcloud config set run/region "$REGION"

bash scripts/deploy.sh
```

Or run manually step by step (also works directly inside **Google Cloud Shell**):
```bash
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com secretmanager.googleapis.com logging.googleapis.com

# Validate first
gcloud run compose up compose.yaml --region asia-south1 --no-allow-unauthenticated --dry-run

# Deploy private (authenticated access only)
gcloud run compose up compose.yaml --region asia-south1 --no-allow-unauthenticated

# Enforce student-hackathon scaling & memory limits
gcloud run services update saathilens \
  --region asia-south1 \
  --min-instances=0 \
  --max-instances=2 \
  --cpu=1 \
  --memory=1Gi \
  --timeout=120s
```

### Dedicated Least-Privilege Runtime Service Account (Recommended Hardening)
```bash
SA_NAME="saathilens-runtime"
gcloud iam service-accounts create "$SA_NAME" --display-name="SaathiLens Runtime"
gcloud run services update saathilens \
  --region asia-south1 \
  --service-account="${SA_NAME}@${PROJECT_ID}.iam.gserviceaccount.com"
```
*(Grant `roles/secretmanager.secretAccessor` only on the SaathiLens secret resource created by Compose.)*

---

## 3. Accessing Your Private Deployment

Because `--no-allow-unauthenticated` is the default, unauthenticated browser visits return `403 Forbidden`.

- **Authenticated curl check**:
  ```bash
  SERVICE_URL="$(gcloud run services describe saathilens --region asia-south1 --format='value(status.url)')"
  curl -H "Authorization: Bearer $(gcloud auth print-identity-token)" "${SERVICE_URL}/health"
  ```
- **Local browser proxy to private Cloud Run**:
  ```bash
  gcloud run services proxy saathilens --region asia-south1 --port 8081
  # Open http://localhost:8081 in your browser
  ```

### Enabling Public Access for Hackathon Judging (Only After Your Approval)
```bash
gcloud run services add-iam-policy-binding saathilens \
  --region asia-south1 \
  --member="allUsers" \
  --role="roles/run.invoker"
```
To revoke public access afterward:
```bash
gcloud run services remove-iam-policy-binding saathilens \
  --region asia-south1 \
  --member="allUsers" \
  --role="roles/run.invoker"
```

---

## 4. Cost Considerations & Billing Alerts

Deployment is **not guaranteed to be free** — actual usage may incur charges across:
- **Cloud Run**: Request duration (vCPU/GiB-seconds) and requests beyond the monthly free tier. Scale-to-zero (`min=0`) stops idle compute billing.
- **Cloud Build**: Build minutes when building the container image.
- **Artifact Registry**: Container image storage beyond the free storage allowance (clean up old image tags periodically).
- **Secret Manager**: Active secret versions and access operations.
- **Gemini API**: Token/audio usage on `gemini-3.8-flash`, `gemini-3.5-flash-lite`, `gemini-embedding-2`, and `gemini-4-live`.
- **Network Egress & Cloud Logging**: Outbound traffic and log ingestion above free limits.

### Set Up a Billing Alert (Strongly Recommended)
1. Open **Google Cloud Console → Billing → Budgets & alerts**.
2. Click **Create Budget**, select your project (`saathilens`), and set a modest monthly cap (e.g., ₹500 or \$5).
3. Configure email thresholds at **50%**, **90%**, and **100%**.
