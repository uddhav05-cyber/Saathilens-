"""Comprehensive QA test suite for SaathiLens backend APIs, security, health, eligibility rules, PII masking, and offline fallbacks."""

from __future__ import annotations

import asyncio
from pathlib import Path

import numpy as np
from fastapi.testclient import TestClient

from backend.app.documents import mask_sensitive_numbers, validate_file_signature
from backend.app.main import app
from backend.app.rag import SchemeVectorIndex, normalize_rows
from backend.app.tools import execute_tool
from backend.scripts.ingest import chunk_words


def test_health_and_security_headers() -> None:
    client = TestClient(app)
    r = client.get("/health")
    assert r.status_code == 200
    body = r.json()
    assert body == {"status": "healthy", "service": "saathilens"}
    assert "api_key" not in str(body).lower()
    assert r.headers.get("x-content-type-options") == "nosniff"
    assert r.headers.get("x-frame-options") == "DENY"
    assert "content-security-policy" in {k.lower() for k in r.headers.keys()}

    st = client.get("/api/status")
    assert st.status_code == 200
    assert st.json()["verified_schemes"] == 11

    for path in ["/", "/app.js", "/styles.css", "/i18n.js", "/icons.js", "/pcm-capture-worklet.js"]:
        assert client.get(path).status_code == 200, f"Failed static route {path}"


def test_schemes_catalogue_and_multilingual_search() -> None:
    client = TestClient(app)
    all_res = client.get("/api/schemes").json()
    assert all_res["count"] == 11

    mr_res = client.get("/api/schemes", params={"q": "मला शिष्यवृत्ती हवी आहे"}).json()
    assert any(s["id"] == "mahadbt-shahu" for s in mr_res["schemes"])

    farm_res = client.get("/api/schemes", params={"q": "I am a farmer in Maharashtra"}).json()
    ids = [s["id"] for s in farm_res["schemes"]]
    assert ids == ["pm-kisan", "namo-shetkari"] or ("pm-kisan" in ids and "namo-shetkari" in ids and len(ids) <= 3)

    sr_res = client.get("/api/schemes", params={"q": "My father is 65 years old"}).json()
    sr_ids = [s["id"] for s in sr_res["schemes"]]
    assert "shravanbal" in sr_ids


def test_deterministic_eligibility_and_alternatives() -> None:
    client = TestClient(app)

    r1 = client.post(
        "/api/schemes/pm-kisan/eligibility",
        json={"answers": {"owns_land": True, "tax_payer": False, "govt_employee": False, "bank_aadhaar_seeded": True}},
    )
    assert r1.status_code == 200
    assert r1.json()["status"] == "potentially_eligible"

    r2 = client.post(
        "/api/schemes/ladki-bahin/eligibility",
        json={"answers": {"state": "Maharashtra", "gender": "Female", "age": 30, "income_inr": 450000, "tax_payer": False, "owns_four_wheeler": False}},
    )
    assert r2.status_code == 200
    body2 = r2.json()
    assert body2["status"] == "does_not_meet_criteria"
    assert len(body2["failed"]) >= 1
    assert len(body2["alternatives"]) >= 1

    r3 = client.post("/api/schemes/pm-kisan/eligibility", json={"answers": {"owns_land": "unknown"}})
    assert r3.status_code == 200
    assert r3.json()["status"] == "more_info_required"


def test_personalized_matcher_transparent() -> None:
    client = TestClient(app)
    r = client.post(
        "/api/schemes/match",
        json={"state": "Maharashtra", "occupation": "farmer", "age": 42, "owns_land": True, "tax_payer": False},
    )
    assert r.status_code == 200
    strong_ids = [m["scheme"]["id"] for m in r.json()["strong_matches"]]
    assert "pm-kisan" in strong_ids and "namo-shetkari" in strong_ids


def test_samples_dynamic_category_and_offline_fallback() -> None:
    client = TestClient(app)
    samples = client.get("/api/samples").json()["samples"]
    assert len(samples) == 5

    r_mr = client.post(
        "/api/documents/analyze-sample",
        json={"sample_id": "marathi-notice", "lang": "mr", "prefer_live": False},
    )
    assert r_mr.status_code == 200
    body = r_mr.json()
    assert body["is_offline_fallback"] is True
    assert body["document_category"] == "notice"
    assert body["what_is_it"] and body["when_to_do"]

    r_form = client.post(
        "/api/documents/analyze-sample",
        json={"sample_id": "welfare-form", "lang": "en", "prefer_live": False},
    )
    assert r_form.status_code == 200
    f_body = r_form.json()
    assert f_body["document_category"] == "form"
    assert f_body["overview"]["is_application_form"] is True
    assert len(f_body["form_fields"]) >= 5

    r_bill = client.post(
        "/api/documents/analyze-sample",
        json={"sample_id": "electricity-bill", "lang": "en", "prefer_live": False},
    )
    assert r_bill.json()["document_category"] == "bill"


def test_upload_validation_signature_and_pii_masking() -> None:
    client = TestClient(app)
    # Reject missing consent
    assert (
        client.post(
            "/api/documents/analyze",
            data={"lang": "en", "consent": "false"},
            files={"files": ("test.jpg", b"\xff\xd8\xff\xe0\x00\x10JFIF", "image/jpeg")},
        ).status_code
        == 400
    )

    # Reject fake JPEG magic bytes even with image/jpeg MIME header
    assert (
        client.post(
            "/api/documents/analyze",
            data={"lang": "en", "consent": "true"},
            files={"files": ("fake.jpg", b"not-a-real-jpeg", "image/jpeg")},
        ).status_code
        == 400
    )

    # Valid signature helper checks
    validate_file_signature(b"%PDF-1.7\n", "application/pdf")
    validate_file_signature(b"\xff\xd8\xff\xe0\x00\x10JFIF", "image/jpeg")

    # PII masking
    masked = mask_sensitive_numbers("Aadhaar 1234 5678 9012, PAN ABCDE1234F, Acct 1002003004005678")
    assert "9012" in masked and "1234 5678" not in masked
    assert "ABCDEXXXXF" in masked
    assert "100200300400" not in masked


def test_chunk_words_and_vector_index(tmp_path: Path) -> None:
    text = " ".join(f"word{i}" for i in range(900))
    chunks = chunk_words(text, target_words=375, overlap_words=75)
    assert len(chunks) == 3
    assert chunks[0].split()[-75:] == chunks[1].split()[:75]

    vecs = normalize_rows(np.array([[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]], dtype=np.float32))
    np.save(tmp_path / "embeddings.npy", vecs)
    (tmp_path / "chunks.json").write_text(
        '[{"id":"c1","scheme":"PM-KISAN","source_url":"https://pmkisan.gov.in/","page":2,"text":"Rs 6000 per year."}]',
        encoding="utf-8",
    )
    idx = SchemeVectorIndex(index_dir=tmp_path)
    idx.embed_query = lambda _q: np.array([1.0, 0.0, 0.0], dtype=np.float32)  # type: ignore[method-assign]
    assert idx.search("PM-KISAN", threshold=0.68)["found"] is True


def test_live_tool_execution_and_no_frontend_secrets() -> None:
    events: list[dict] = []

    async def capture(ev: dict) -> None:
        events.append(ev)

    res = asyncio.run(
        execute_tool("build_checklist", {"scheme": "pm-kisan", "answers": {"owns_land": True, "tax_payer": False}}, capture)
    )
    assert res["eligible"] is True
    assert events[-1]["type"] == "checklist"

    # Confirm zero API key patterns in frontend files
    frontend_dir = Path(__file__).resolve().parents[2] / "frontend"
    for f in frontend_dir.iterdir():
        if f.is_file() and f.suffix in {".js", ".html", ".css"}:
            txt = f.read_text(encoding="utf-8")
            assert "AIza" not in txt, f"Possible API key found in {f.name}"
            assert "GEMINI_API_KEY" not in txt, f"Secret env name referenced in {f.name}"
