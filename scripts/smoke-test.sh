#!/usr/bin/env bash
set -euo pipefail

# SaathiLens — Smoke test script against a local or deployed URL
# Usage:
#   BASE_URL=http://localhost:8080 ./scripts/smoke-test.sh
#   AUTH_HEADER="Authorization: Bearer $(gcloud auth print-identity-token)" BASE_URL=https://... ./scripts/smoke-test.sh

BASE_URL="${BASE_URL:-http://localhost:8080}"
CURL_ARGS=(-sfS --max-time 15)
if [[ -n "${AUTH_HEADER:-}" ]]; then
  CURL_ARGS+=(-H "${AUTH_HEADER}")
fi

echo "Smoke testing ${BASE_URL}..."

echo "1) GET /health"
HEALTH="$(curl "${CURL_ARGS[@]}" "${BASE_URL}/health")"
echo "   ${HEALTH}"
echo "${HEALTH}" | grep -q '"status":"healthy"' || echo "${HEALTH}" | grep -q '"status": "healthy"'

echo "2) GET / (frontend shell)"
curl "${CURL_ARGS[@]}" -o /dev/null -w "   HTTP %{http_code}\n" "${BASE_URL}/"

echo "3) GET /api/schemes (verified catalogue)"
SCHEMES="$(curl "${CURL_ARGS[@]}" "${BASE_URL}/api/schemes")"
echo "${SCHEMES}" | grep -q 'pm-kisan'
echo "   OK (pm-kisan verified)"

echo "4) POST /api/schemes/pm-kisan/eligibility"
ELIG="$(curl "${CURL_ARGS[@]}" -X POST -H "Content-Type: application/json" \
  -d '{"answers":{"owns_land":true,"tax_payer":false,"govt_employee":false,"bank_aadhaar_seeded":true}}' \
  "${BASE_URL}/api/schemes/pm-kisan/eligibility")"
echo "${ELIG}" | grep -q 'potentially_eligible'
echo "   OK (potentially_eligible)"

echo "5) GET /api/samples"
curl "${CURL_ARGS[@]}" "${BASE_URL}/api/samples" | grep -q 'marathi-notice'
echo "   OK (5 synthetic demo samples)"

echo "6) Security headers check"
HEADERS="$(curl -sI --max-time 10 ${AUTH_HEADER:+-H "$AUTH_HEADER"} "${BASE_URL}/health")"
echo "${HEADERS}" | grep -iq 'x-content-type-options: nosniff'
echo "${HEADERS}" | grep -iq 'content-security-policy:'
echo "   OK (nosniff + CSP present)"

echo "All smoke tests passed for ${BASE_URL}."
