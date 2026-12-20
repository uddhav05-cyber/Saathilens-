"""Runtime configuration loaded from environment variables or mounted Docker/Cloud Run secrets."""

from __future__ import annotations

import os
from pathlib import Path
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parents[2]
BACKEND_DIR = Path(__file__).resolve().parents[1]

load_dotenv(BASE_DIR / ".env")


def _load_secret(env_name: str, secret_file_name: str) -> str:
    val = os.getenv(env_name, "").strip()
    if val:
        return val
    secret_file = os.getenv(f"{env_name}_FILE", f"/run/secrets/{secret_file_name}")
    p = Path(secret_file)
    if p.is_file():
        try:
            return p.read_text(encoding="utf-8").strip()
        except OSError:
            return ""
    return ""


GEMINI_API_KEY: str = _load_secret("GEMINI_API_KEY", "gemini_api_key")
GEMINI_LIVE_MODEL: str = os.getenv("GEMINI_LIVE_MODEL", "gemini-4-live").strip()
GEMINI_FAST_MODEL: str = os.getenv("GEMINI_FAST_MODEL", "gemini-3.8-flash").strip()
GEMINI_FALLBACK_MODEL: str = os.getenv("GEMINI_FALLBACK_MODEL", "gemini-3.5-flash-lite").strip()
GEMINI_EMBED_MODEL: str = os.getenv("GEMINI_EMBED_MODEL", "gemini-embedding-2").strip()
RAG_SIMILARITY_THRESHOLD: float = float(os.getenv("RAG_SIMILARITY_THRESHOLD", "0.68"))
RAG_TOP_K: int = int(os.getenv("RAG_TOP_K", "4"))

DATA_DIR = BACKEND_DIR / "data"
PDF_DIR = DATA_DIR / "pdfs"
INDEX_DIR = DATA_DIR / "index"
FRONTEND_DIR = BASE_DIR / "frontend"
