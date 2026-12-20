# SaathiLens

**Understand documents. Discover your benefits.**

- **Live Demo (Google Cloud Run — `asia-south1`)**: https://saathilens-72961715054.asia-south1.run.app
- **Health Endpoint**: https://saathilens-72961715054.asia-south1.run.app/health

Multilingual AI-powered Indian citizen assistant built with **Google Gemini** (`gemini-4-live`, `gemini-3.8-flash` / `gemini-3.5-flash-lite`, `gemini-embedding-2`), **FastAPI**, and **Cloud Run**. Supports **English**, **Hindi (हिन्दी)**, and **Marathi (मराठी)** across mobile, tablet, and desktop browsers.

---

## Core Features

1. **Smart Document Scanner**: Rear-camera live capture, multi-page scan queue (up to 4 pages), gallery photo & PDF upload, 90° rotation, client-side blur/lighting checks, low-bandwidth compression, explicit consent before cloud processing, and honest 5-stage analysis states.
2. **Document Intelligence**: Answers 5 key questions immediately (*What is this? Why did I receive it? What do I need to do? When? What happens if I ignore it?*), plain-language audio playback, masked PII numbers, interactive action checklist with copy/share, **Form-Filling Assistant**, and expandable **Source Evidence**.
3. **Verified Government Scheme Discovery (11 Central & Maharashtra Schemes)**: Natural-language multilingual search, 10 categories, benefit-type clarity (Direct Assistance, Loan, Insurance, Subsidy, Scholarship, Pension), **Personalised Benefits Matcher** (transparent rules, no fake match percentages), one-question-at-a-time **Deterministic Eligibility Engine**, and **Smart Document Preparation Checklist**.
4. **Saathi Voice & Text Assistant**: Push-to-talk speech transcription + editable input, spoken TTS with Stop & Replay, grounded `"Why this answer?"` citations, strict refusal when evidence is insufficient, plus **Gemini 4 Live** (`/live`) real-time bidirectional voice mode.
5. **Demo Mode**: 5 clearly labelled synthetic sample documents (fictional data) plus an explicitly labelled **Offline Demo Fallback** if live Gemini APIs experience transient load.

---

## Architecture

```mermaid
flowchart LR
    UI["Responsive Web App (EN / HI / MR)\nHome | Schemes | Scan | My Files | Profile + Ask Saathi"]
    API["FastAPI Backend (Python 3.11)"]
    Live["Gemini 4 Live (v1beta)\ngemini-4-live"]
    DocAI["Gemini Multimodal Structured JSON\ngemini-3.8-flash + fallback"]
    RAG["In-Memory Vector Index (41 PDF chunks)\ngemini-embedding-2"]
    Cat["Verified 11-Scheme Catalogue\n& Deterministic Eligibility Engine"]

    UI -- "HTTPS REST (Multipart / JSON)" --> API
    UI -- "WS /live (16kHz PCM + 24kHz PCM)" --> API
    API --> Live
    API --> DocAI
    API --> RAG
    API --> Cat
```

---

## Setup & Run Locally

```bash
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
uvicorn backend.app.main:app --host 0.0.0.0 --port 8080
```

- Health check: `http://localhost:8080/health`
- Web app: `http://localhost:8080/`

## Deploy to Cloud Run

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

---

## 2-Minute Demonstration Flow

1. **Select Marathi (`मरा`)** in the top header — the entire interface switches to Marathi.
2. **Open Sample 5 (`मराठी सरकारी सूचना — लाडकी बहीण योजना`)** on Home.
3. **Review Document Intelligence**: Show all 5 answers, extracted `31 डिसेंबर 2026` deadline & `₹1,500` benefit, tap **स्पष्टीकरण ऐका** (Listen), check off step 1, and expand **हे उत्तर का? — मूळ कागदपत्र पुरावा**.
4. **Ask Saathi a follow-up** (`"या योजनेसाठी मला कोणती कागदपत्रे लागतील?"`) — show the grounded reply and expandable official citations.
5. **Discover & Check Eligibility**: Open **योजना (Schemes)** → tap **माझ्यासाठी योजना शोधा** (Find schemes for me) or open **PM-KISAN / लाडकी बहीण** → step through the 1-question-at-a-time **Eligibility Wizard** → show the deterministic Passed/Failed/Unknown breakdown, **Smart Document Checklist**, and official source link.
