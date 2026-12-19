"""Lightweight offline smoke tests for SaathiLens (M0, tools, RAG index)."""

from __future__ import annotations

import asyncio
from pathlib import Path

import numpy as np
from fastapi.testclient import TestClient

from backend.app.main import app
from backend.app.rag import SchemeVectorIndex, normalize_rows
from backend.app.tools import execute_tool
from backend.scripts.ingest import chunk_words


def test_health_and_static_routes() -> None:
    client = TestClient(app)
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == "ok"
    assert body["live_model"] == "gemini-4-live"

    assert client.get("/").status_code == 200
    assert client.get("/app.js").status_code == 200
    assert client.get("/styles.css").status_code == 200
    assert client.get("/sample-notice.html").status_code == 200


def test_chunk_words_with_overlap() -> None:
    text = " ".join(f"word{i}" for i in range(900))
    chunks = chunk_words(text, target_words=375, overlap_words=75)
    assert len(chunks) == 3
    assert chunks[0].split()[-75:] == chunks[1].split()[:75]


def test_build_checklist_eligible_and_handoff() -> None:
    events: list[dict] = []

    async def capture(ev: dict) -> None:
        events.append(ev)

    res = asyncio.run(
        execute_tool(
            "build_checklist",
            {
                "scheme": "PM-KISAN",
                "answers": {"owns_land": True, "tax_payer": False},
            },
            capture,
        )
    )
    assert res["eligible"] is True
    assert len(res["documents_needed"]) >= 3
    assert len(res["steps"]) >= 3
    assert events[-1]["type"] == "checklist"

    events.clear()
    out_of_scope = asyncio.run(
        execute_tool(
            "build_checklist",
            {"scheme": "Unknown Housing Scheme", "answers": {}},
            capture,
        )
    )
    assert out_of_scope.get("handoff") is True
    assert events[-1]["type"] == "handoff"


def test_vector_index_threshold_and_citation(tmp_path: Path) -> None:
    vecs = normalize_rows(np.array([[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]], dtype=np.float32))
    np.save(tmp_path / "embeddings.npy", vecs)
    (tmp_path / "chunks.json").write_text(
        '[{"id":"c1","scheme":"PM-KISAN","source_url":"https://pmkisan.gov.in/","page":2,"text":"Rs 6000 per year in 3 installments."},'
        '{"id":"c2","scheme":"Ayushman Bharat PM-JAY","source_url":"https://nha.gov.in/PM-JAY","page":5,"text":"Rs 5 lakh health cover."}]',
        encoding="utf-8",
    )
    idx = SchemeVectorIndex(index_dir=tmp_path)
    idx.embed_query = lambda _q: np.array([1.0, 0.0, 0.0], dtype=np.float32)  # type: ignore[method-assign]

    hit = idx.search("PM-KISAN benefit amount", threshold=0.58)
    assert hit["found"] is True
    assert hit["results"][0]["scheme"] == "PM-KISAN"
    assert hit["results"][0]["page"] == 2

    idx.embed_query = lambda _q: np.array([0.0, 0.0, 1.0], dtype=np.float32)  # type: ignore[method-assign]
    miss = idx.search("unrelated housing subsidy", threshold=0.58)
    assert miss["found"] is False
    assert miss["results"] == []


def test_live_websocket_reports_missing_key_cleanly() -> None:
    client = TestClient(app)
    with client.websocket_connect("/live?lang=hi") as ws:
        msg = ws.receive_json()
        assert msg["type"] == "status"
        assert msg["status"] == "error"
        assert "GEMINI_API_KEY" in msg["message"]

