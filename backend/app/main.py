"""FastAPI entrypoint for SaathiLens."""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Query, WebSocket
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from .config import FRONTEND_DIR, GEMINI_API_KEY, GEMINI_EMBED_MODEL, GEMINI_LIVE_MODEL
from .live_session import run_live_bridge
from .rag import get_index

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    idx = get_index()
    logger.info("SaathiLens startup complete. Indexed chunks: %d", len(idx.chunks))
    yield


app = FastAPI(title="SaathiLens", version="0.1.0", lifespan=lifespan)


@app.get("/health")
async def health() -> JSONResponse:
    idx = get_index()
    return JSONResponse(
        status_code=200,
        content={
            "status": "ok",
            "live_model": GEMINI_LIVE_MODEL,
            "embed_model": GEMINI_EMBED_MODEL,
            "api_key_configured": bool(GEMINI_API_KEY),
            "indexed_chunks": len(idx.chunks),
        },
    )


@app.websocket("/live")
async def live_websocket(websocket: WebSocket, lang: str = Query(default="hi")) -> None:
    await run_live_bridge(websocket, preferred_lang=lang)


if FRONTEND_DIR.exists():
    @app.get("/")
    async def serve_index() -> FileResponse:
        return FileResponse(FRONTEND_DIR / "index.html")

    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
