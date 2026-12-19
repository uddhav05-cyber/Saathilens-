"""Runtime configuration loaded strictly from environment variables."""

from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]
BACKEND_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BASE_DIR / ".env")

GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "").strip()
GEMINI_LIVE_MODEL: str = os.getenv("GEMINI_LIVE_MODEL", "gemini-4-live").strip()
GEMINI_FAST_MODEL: str = os.getenv("GEMINI_FAST_MODEL", "gemini-4-hydrogen").strip()
GEMINI_EMBED_MODEL: str = os.getenv("GEMINI_EMBED_MODEL", "gemini-embedding-2").strip()
RAG_SIMILARITY_THRESHOLD: float = float(os.getenv("RAG_SIMILARITY_THRESHOLD", "0.68"))
RAG_TOP_K: int = int(os.getenv("RAG_TOP_K", "4"))

DATA_DIR = BACKEND_DIR / "data"
PDF_DIR = DATA_DIR / "pdfs"
INDEX_DIR = DATA_DIR / "index"
FRONTEND_DIR = BASE_DIR / "frontend"
