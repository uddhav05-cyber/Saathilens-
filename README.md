# SaathiLens

**Understand a government notice, hear what to do next and check scheme eligibility in English, Hindi (हिन्दी) or Marathi (मराठी).**

[Open SaathiLens](https://saathilens-72961715054.asia-south1.run.app/) · [Deployment guide](DEPLOYMENT.md) · [Service health](https://saathilens-72961715054.asia-south1.run.app/health)

A notice says your application needs a correction. What is missing? Where should you take it? How much time do you have? SaathiLens turns a photo or PDF into a plain-language explanation and a checklist you can work through on your phone.

## Try it in two minutes

You can explore the app as a guest without uploading personal documents.

1. Open **Scan → Try Offline Sample Demo**. The sample Maharashtra notice shows a deadline and the most important action. This example uses a prevalidated result.
2. Select **Listen to explanation**, then open the checklist. Expand **Official source & evidence** to inspect the source.
3. Open **Ask Saathi** and ask “कोणती कागदपत्रे लागतील?” (Which documents will I need?). Live questions require a network connection.
4. In **Schemes**, search for *I am a farmer in Maharashtra*. Compare PM-KISAN and Namo Shetkari, then choose **Check my eligibility** on PM-KISAN to see how the questions work.

## How it works

```mermaid
flowchart TD
    Web["Web app · English, Hindi, Marathi"] --> API["FastAPI on Cloud Run"]
    API --> Scan["Gemini document analysis"]
    API --> Voice["Live voice and text questions"]
    API --> Rules["Scheme catalogue and eligibility rules"]
    Scan --> Plan["Summary, deadlines and checklist"]
    Voice --> Search["Retrieve official guideline passages"]
    Search --> Answer["Explanation with sources"]
    Rules --> Result["Criteria met, unmet or unknown"]
```

| Feature | Implementation |
| --- | --- |
| Document scanning | Capture up to four pages or upload an image or PDF. The browser checks image quality and asks for consent before cloud analysis. |
| Document analysis | Gemini extracts structured fields for the summary, form guidance and action checklist. |
| Voice and text | Ask Saathi supports editable speech transcripts and spoken replies. The `/live` WebSocket supports two-way voice conversations. |
| Source retrieval | Gemini embeddings index 41 passages from PM-KISAN, PM-JAY and Majhi Ladki Bahin guidelines. The broader catalogue covers 11 central and Maharashtra schemes. |
| Eligibility | Explicit rules evaluate each answer. Missing information stays visible so users can see what still needs verification. |

## Scope and privacy

Gemini explains the evidence. The rule engine checks stated criteria. **Only the relevant government authority can confirm eligibility or approve an application.** SaathiLens is an independent project.

Use sample documents for demonstrations. Check the original notice and official portal before acting on a deadline or submitting documents. The app masks sensitive identifiers in displayed results.

## Run locally

```bash
git clone https://github.com/uddhav05-cyber/Saathilens-.git saathilens
cd saathilens
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux:        source .venv/bin/activate
pip install -r backend/requirements.txt

cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your-key

# Embed the official PDF corpus (41 chunks across PM-KISAN, PM-JAY, Ladki Bahin)
python -m backend.scripts.ingest

# Run locally
uvicorn backend.app.main:app --host 127.0.0.1 --port 8080
```

- Health check: `http://localhost:8080/health`
- Web app: `http://localhost:8080/`

Keep `.env` private. Never commit your API key.

## Deploy to Cloud Run

The example below allows public access. Configure the API key in Secret Manager and grant the runtime service account access before deploying.

See [DEPLOYMENT.md](DEPLOYMENT.md) for both the Docker Compose (`gcloud run compose up compose.yaml`) and Secret Manager workflows.

```bash
gcloud run deploy saathilens \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --min-instances=0 \
  --max-instances=2 \
  --cpu=1 \
  --memory=1Gi \
  --timeout=120s \
  --set-env-vars "GEMINI_LIVE_MODEL=gemini-4-live,GEMINI_FAST_MODEL=gemini-3.8-flash,GEMINI_FALLBACK_MODEL=gemini-3.5-flash-lite,GEMINI_EMBED_MODEL=gemini-embedding-2,RAG_SIMILARITY_THRESHOLD=0.68,RAG_TOP_K=4" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest"
```
