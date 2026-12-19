# SaathiLens

Mobile-first AI civic document & government scheme assistant built with **Gemini 4 Live** (`gemini-4-live`), **Gemini Embeddings** (`gemini-embedding-2`), **FastAPI**, and **Cloud Run**.

Point a phone camera at an official notice, bill, or scheme form, ask in **Hindi**, **Marathi**, or **English**, and receive:
1. A plain-language spoken explanation calling out **deadlines**, **amounts**, and **action items**
2. Grounded eligibility answers with **citation cards** (`scheme`, `page`, and official `source_url`)
3. A tappable **documents-needed & form-filling checklist**
4. A **human helper handoff card** whenever a question falls outside verified guidelines

---

## Architecture

```mermaid
flowchart LR
    Phone["Mobile Browser (Scan / Explain / Checklist / Helper)"]
    WS["FastAPI WebSocket /live + Static Frontend"]
    Live["Gemini 4 Live (v1beta)\ngemini-4-live"]
    Tools["Function Tools\nsearch_scheme_docs / build_checklist"]
    RAG["In-Memory Numpy Cosine Index\ngemini-embedding-2"]

    Phone -- "16kHz PCM Audio + ~1fps JPEG" --> WS
    WS -- "send_realtime_input(audio/video)" --> Live
    Live -- "24kHz PCM Audio + Transcripts" --> WS
    WS -- "24kHz PCM + UI events (citation, checklist, handoff)" --> Phone
    Live -- "tool_call" --> Tools
    Tools -- "cosine similarity" --> RAG
    Tools -- "tool_response" --> Live
```

---

## Repo Structure

```text
saathilens/
  backend/
    app/
      main.py          # FastAPI app, /health, /live WebSocket, static serving
      live_session.py  # Gemini 4 Live async bidirectional bridge
      tools.py         # search_scheme_docs & build_checklist + UI event emission
      rag.py           # In-memory numpy vector index + gemini-embedding-2 query
      config.py        # Env-var configuration (no secrets in repo)
    scripts/
      ingest.py        # Chunk (~500 tokens w/ overlap), embed, persist index
    data/
      pdfs/            # Official scheme guideline PDFs + manifest.json
      index/           # Saved embeddings.npy + chunks.json
    requirements.txt
  frontend/
    index.html         # 4 mobile screens: Scan, Explain, Checklist, Helper
    styles.css         # High-contrast, large-text mobile-first layout
    app.js             # Camera (~1fps), AudioWorklet mic (16kHz), 24kHz PCM player
    pcm-capture-worklet.js
    sample-notice.html # Synthetic demo notice (no real citizen data)
  Dockerfile
  .env.example
  README.md
```

---

## Setup Guide

### 1. Prerequisites
- Python **3.11+**
- A Gemini API key (`GEMINI_API_KEY`)
- *(For deployment)* Google Cloud CLI (`gcloud`)

### 2. Local Setup
```bash
cd saathilens
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux:        source .venv/bin/activate
pip install -r backend/requirements.txt

cp .env.example .env
# Edit .env and set GEMINI_API_KEY=your-key
```

### 3. Ingest Scheme PDFs
Place the 3 scheme PDFs in `backend/data/pdfs/` matching `manifest.json`, then run:
```bash
python -m backend.scripts.ingest
```
This chunks pages (~500 tokens with overlap), embeds them with `gemini-embedding-2`, and saves `embeddings.npy` + `chunks.json` to `backend/data/index/`.

### 4. Run Locally
```bash
uvicorn backend.app.main:app --host 0.0.0.0 --port 8080
```
- Health check: `http://localhost:8080/health`
- Mobile web app: `http://localhost:8080/`
- Synthetic demo notice (for M2 testing): `http://localhost:8080/sample-notice.html`

### 5. Deploy to Cloud Run
```bash
gcloud run deploy saathilens \
  --source . \
  --region asia-south1 \
  --allow-unauthenticated \
  --set-env-vars "GEMINI_LIVE_MODEL=gemini-4-live,GEMINI_EMBED_MODEL=gemini-embedding-2,RAG_SIMILARITY_THRESHOLD=0.68" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest"
```
Verify deployment:
```bash
curl https://<YOUR-CLOUD-RUN-URL>/health
```

---

## 2-Minute Live Demo Script

1. **Scan & Explain (Hindi):** Open `/sample-notice.html` on a laptop screen, point the phone camera at it, tap **Start Talking**, and ask in Hindi: *"यह क्या नोटिस है? मुझे क्या करना होगा और आखिरी तारीख क्या है?"*
   - Expect spoken Hindi explanation calling out the **₹2,000** installment, **e-KYC / bank seeding** action, and **31 December 2026** deadline.
2. **Cited Eligibility Check (PM-KISAN / PM-JAY / Ladki Bahin):** Ask *"क्या मैं PM-KISAN के लिए पात्र हूँ? मेरे पास खेती की जमीन है और मैं टैक्स नहीं भरता।"*
   - Expect a grounded spoken reply plus a **Citation Card** on the **Explain** tab (`scheme`, `page`, clickable `source_url`).
3. **Checklist:** Ask *"मुझे कौन-कौन से कागज़ चाहिए और आवेदन कैसे करें?"*
   - Expect the **Checklist** tab to populate with eligibility reasons, tappable document checkboxes, and form-filling steps.
4. **Human Helper Handoff (Out-of-Corpus):** Ask *"प्रधानमंत्री आवास योजना (PMAY) की सब्सिडी कितनी है?"* (outside the 3-scheme corpus).
   - Expect SaathiLens to say it is not sure without guessing and open the **Helper** screen (*"Not sure — ask a human helper"*).
