"""FastAPI entrypoint for SaathiLens — Secure APIs, Lightweight Health, CSP Headers, and Production Static Serving."""

from __future__ import annotations

import asyncio
import hashlib
import logging
import time
from collections import defaultdict, deque
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, Query, Request, Response, UploadFile, WebSocket
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from .assistant import ask_saathi
from .config import FRONTEND_DIR
from .documents import (
    MAX_FILE_BYTES,
    analyze_document_files,
    analyze_sample_document,
    list_sample_documents,
)
from .live_session import run_live_bridge
from .rag import get_index
from .schemes import (
    evaluate_eligibility,
    get_scheme,
    load_catalog,
    match_schemes_for_profile,
    search_schemes,
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Per-IP rate limiter for AI endpoints (30 calls / 60 seconds)
_RATE_BUCKETS: dict[str, deque[float]] = defaultdict(deque)
RATE_LIMIT_WINDOW_S = 60.0
RATE_LIMIT_MAX_CALLS = 30
MAX_REQUEST_BODY_BYTES = 16 * 1024 * 1024  # 16 MB total request envelope limit

# In-flight AI request deduplication map (prevents duplicate billing on double-taps/network retries)
_INFLIGHT_TASKS: dict[str, asyncio.Future[dict[str, Any]]] = {}

CSP_POLICY = (
    "default-src 'self'; "
    "script-src 'self'; "
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; "
    "font-src 'self' https://fonts.gstatic.com data:; "
    "img-src 'self' data: blob:; "
    "media-src 'self' blob:; "
    "connect-src 'self' ws: wss:; "
    "worker-src 'self' blob:; "
    "frame-ancestors 'none'; "
    "base-uri 'self'; "
    "form-action 'self'"
)


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def _enforce_rate_limit(request: Request) -> None:
    ip = _client_ip(request)
    now = time.monotonic()
    bucket = _RATE_BUCKETS[ip]
    while bucket and now - bucket[0] > RATE_LIMIT_WINDOW_S:
        bucket.popleft()
    if len(bucket) >= RATE_LIMIT_MAX_CALLS:
        raise HTTPException(
            status_code=429,
            detail="You have made several requests quickly. Please wait a few seconds and try again.",
        )
    bucket.append(now)


async def _dedup_execute(key: str, fn, *args) -> dict[str, Any]:
    existing = _INFLIGHT_TASKS.get(key)
    if existing is not None and not existing.done():
        return await asyncio.shield(existing)
    loop = asyncio.get_running_loop()
    fut: asyncio.Future[dict[str, Any]] = loop.create_future()
    _INFLIGHT_TASKS[key] = fut
    try:
        res = await asyncio.to_thread(fn, *args)
        fut.set_result(res)
        return res
    except Exception as exc:
        fut.set_exception(exc)
        fut.exception()  # Mark retrieved so asyncio logs no spurious "never retrieved" error
        raise
    finally:
        _INFLIGHT_TASKS.pop(key, None)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    idx = get_index()
    schemes = load_catalog()
    logger.info(
        "SaathiLens ready. Indexed PDF chunks: %d | Verified schemes: %d",
        len(idx.chunks),
        len(schemes),
    )
    yield


app = FastAPI(title="SaathiLens", version="1.2.0", lifespan=lifespan)


@app.middleware("http")
async def security_and_limits_middleware(request: Request, call_next) -> Response:
    content_length = request.headers.get("content-length")
    if content_length:
        try:
            if int(content_length) > MAX_REQUEST_BODY_BYTES:
                return JSONResponse(
                    status_code=413,
                    content={"detail": "Upload is too large (maximum 15 MB total). Please upload a clearer single page or compressed image."},
                )
        except ValueError:
            pass

    response: Response = await call_next(request)
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
    response.headers["Permissions-Policy"] = "camera=(self), microphone=(self), geolocation=()"
    response.headers["Content-Security-Policy"] = CSP_POLICY

    path = request.url.path
    if path in {"/api/schemes", "/api/samples"} or path.startswith("/api/schemes/") and request.method == "GET":
        response.headers.setdefault("Cache-Control", "public, max-age=300")
    elif path.startswith("/api/"):
        response.headers.setdefault("Cache-Control", "no-store")
    return response


class EligibilityRequest(BaseModel):
    answers: dict[str, Any] = Field(default_factory=dict)


class MatchRequest(BaseModel):
    state: str = "Maharashtra"
    age: int | None = Field(default=None, ge=0, le=120)
    gender: str | None = None
    occupation: str | None = None
    income_inr: float | None = Field(default=None, ge=0)
    owns_land: bool | None = None
    has_ration_card: bool | None = None
    tax_payer: bool | None = None


class SampleAnalyzeRequest(BaseModel):
    sample_id: str = Field(min_length=1, max_length=64)
    lang: str = Field(default="en", pattern="^(en|hi|mr)$")
    prefer_live: bool = True


class AssistantAskRequest(BaseModel):
    message: str = Field(min_length=1, max_length=1200)
    lang: str = Field(default="en", pattern="^(en|hi|mr)$")
    active_document: dict[str, Any] | None = None
    history: list[dict[str, str]] = Field(default_factory=list)
    scheme_hint: str | None = None
    session_facts: dict[str, Any] = Field(default_factory=dict)
    checked_documents: list[str] = Field(default_factory=list)


@app.get("/health")
async def health() -> JSONResponse:
    """Lightweight container & Cloud Run health probe — never calls Gemini or exposes secrets."""
    return JSONResponse(
        status_code=200,
        content={
            "status": "healthy",
            "service": "saathilens",
        },
    )


@app.get("/api/status")
async def api_status() -> JSONResponse:
    """Non-sensitive corpus readiness metadata."""
    idx = get_index()
    return JSONResponse(
        status_code=200,
        content={
            "service": "saathilens",
            "indexed_chunks": len(idx.chunks),
            "verified_schemes": len(load_catalog()),
        },
    )


@app.get("/api/schemes")
async def api_list_schemes(
    q: str = Query(default="", max_length=240),
    category: str | None = Query(default=None),
    level: str | None = Query(default=None),
    state: str | None = Query(default=None),
    benefit_type: str | None = Query(default=None),
    occupation: str | None = Query(default=None),
    age: int | None = Query(default=None, ge=0, le=120),
    max_income: float | None = Query(default=None, ge=0),
) -> JSONResponse:
    items = search_schemes(
        query=q,
        category=category,
        level=level,
        state=state,
        benefit_type=benefit_type,
        occupation=occupation,
        age=age,
        max_income=max_income,
    )
    return JSONResponse(content={"count": len(items), "schemes": items})


@app.get("/api/schemes/{scheme_id}")
async def api_get_scheme(scheme_id: str) -> JSONResponse:
    scheme = get_scheme(scheme_id)
    if not scheme:
        raise HTTPException(status_code=404, detail="Scheme not found in verified catalogue.")
    return JSONResponse(content=scheme)


@app.post("/api/schemes/{scheme_id}/eligibility")
async def api_check_eligibility(scheme_id: str, body: EligibilityRequest) -> JSONResponse:
    result = evaluate_eligibility(scheme_id, body.answers)
    if not result.get("found"):
        raise HTTPException(status_code=404, detail="Scheme not found in verified catalogue.")
    return JSONResponse(content=result)


@app.post("/api/schemes/match")
async def api_match_schemes(body: MatchRequest) -> JSONResponse:
    result = match_schemes_for_profile(body.model_dump())
    return JSONResponse(content=result)


@app.get("/api/samples")
async def api_list_samples() -> JSONResponse:
    return JSONResponse(content={"samples": list_sample_documents()})


@app.post("/api/documents/analyze")
async def api_analyze_document(
    request: Request,
    files: list[UploadFile] = File(...),
    lang: str = Form(default="en"),
    consent: str = Form(default="false"),
    user_note: str = Form(default=""),
) -> JSONResponse:
    _enforce_rate_limit(request)
    if lang not in {"en", "hi", "mr"}:
        lang = "en"
    if consent.strip().lower() not in {"true", "1", "yes"}:
        raise HTTPException(
            status_code=400,
            detail="Please confirm consent before sending a document to Google Gemini AI.",
        )

    payloads: list[tuple[bytes, str, str]] = []
    hasher = hashlib.sha256(lang.encode("utf-8"))
    for f in files:
        raw = await f.read(MAX_FILE_BYTES + 1)
        if len(raw) > MAX_FILE_BYTES:
            raise HTTPException(
                status_code=413,
                detail="File exceeds the 10 MB limit. Please upload a smaller photo or PDF.",
            )
        hasher.update(hashlib.sha256(raw).digest())
        payloads.append((raw, f.content_type or "application/octet-stream", "document"))

    dedup_key = f"doc:{hasher.hexdigest()[:24]}"
    try:
        result = await _dedup_execute(dedup_key, analyze_document_files, payloads, lang, user_note)
        return JSONResponse(content=result)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        logger.warning("Document analysis failed: %s", type(exc).__name__)
        raise HTTPException(
            status_code=502,
            detail="Could not analyze this document right now. Your file is still ready — tap Retry or try a sample.",
        ) from exc


@app.post("/api/documents/analyze-sample")
async def api_analyze_sample(request: Request, body: SampleAnalyzeRequest) -> JSONResponse:
    _enforce_rate_limit(request)
    dedup_key = f"sample:{body.sample_id}:{body.lang}:{body.prefer_live}"
    try:
        result = await _dedup_execute(
            dedup_key,
            analyze_sample_document,
            body.sample_id,
            body.lang,
            body.prefer_live,
        )
        return JSONResponse(content=result)
    except KeyError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc


@app.post("/api/assistant/ask")
async def api_assistant_ask(request: Request, body: AssistantAskRequest) -> JSONResponse:
    _enforce_rate_limit(request)
    dedup_hash = hashlib.sha256(f"{body.lang}:{body.scheme_hint}:{body.message}".encode("utf-8")).hexdigest()[:20]
    try:
        result = await _dedup_execute(
            f"ask:{dedup_hash}",
            ask_saathi,
            body.message,
            body.lang,
            body.active_document,
            body.history,
            body.scheme_hint,
            body.session_facts,
            body.checked_documents,
        )
        return JSONResponse(content=result)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        logger.warning("Saathi assistant error: %s", type(exc).__name__)
        raise HTTPException(
            status_code=502,
            detail="Saathi could not answer right now. Please tap Retry in a moment.",
        ) from exc


@app.websocket("/live")
async def live_websocket(websocket: WebSocket, lang: str = Query(default="hi")) -> None:
    await run_live_bridge(websocket, preferred_lang=lang)


if FRONTEND_DIR.exists():
    @app.get("/")
    async def serve_index() -> FileResponse:
        return FileResponse(FRONTEND_DIR / "index.html")

    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
