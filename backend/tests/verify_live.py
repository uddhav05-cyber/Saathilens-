"""Live integration check for RAG similarity threshold and Gemini 4 Live M1-M4."""

from __future__ import annotations

import json
import time

from fastapi.testclient import TestClient

from backend.app.config import RAG_SIMILARITY_THRESHOLD
from backend.app.main import app
from backend.app.rag import get_index


def check_rag_threshold() -> None:
    idx = get_index()
    print(f"Indexed chunks: {len(idx.chunks)} | threshold={RAG_SIMILARITY_THRESHOLD}")
    assert len(idx.chunks) == 41

    in_corpus = [
        ("PM-KISAN exclusion income tax payer benefit 6000", "PM-KISAN"),
        ("Ayushman Bharat PM-JAY beneficiary identification SECC ration card", "Ayushman Bharat PM-JAY"),
        ("Majhi Ladki Bahin Maharashtra women 21 65 age income 2.5 lakh 1500", "Mukhyamantri Majhi Ladki Bahin Yojana"),
    ]
    for q, s in in_corpus:
        res = idx.search(q, scheme=s)
        assert res["found"] is True, f"Expected hit for {s}, got {res}"
        print(f"IN-CORPUS HIT | {s} | score={res['best_score']} | p.{res['results'][0]['page']}")

    out_corpus = [
        "Pradhan Mantri Awas Yojana urban housing subsidy loan interest",
        "How to apply for Indian passport tatkal fee",
    ]
    for q in out_corpus:
        res = idx.search(q)
        assert res["found"] is False, f"Expected miss for {q}, got {res}"
        print(f"OUT-OF-CORPUS MISS | score={res['best_score']} < {RAG_SIMILARITY_THRESHOLD} | q={q[:44]}")


def run_turn(ws, prompt_text: str, timeout_s: float = 25.0) -> dict:
    t0 = time.perf_counter()
    ws.send_text(json.dumps({"type": "text", "text": prompt_text}))

    audio_bytes = 0
    first_audio_ms = None
    citations = []
    checklists = []
    handoffs = []
    transcripts = []

    deadline = time.perf_counter() + timeout_s
    while time.perf_counter() < deadline:
        msg = ws.receive()
        if msg.get("bytes"):
            if first_audio_ms is None:
                first_audio_ms = round((time.perf_counter() - t0) * 1000)
            audio_bytes += len(msg["bytes"])
        elif msg.get("text"):
            data = json.loads(msg["text"])
            mtype = data.get("type")
            if mtype == "citation":
                citations.extend(data.get("citations", []))
            elif mtype == "checklist":
                checklists.append(data.get("checklist"))
            elif mtype == "handoff":
                handoffs.append(data)
            elif mtype == "model_transcript":
                transcripts.append(data.get("text", ""))
            elif mtype == "turn_complete":
                break
            elif mtype == "status" and data.get("status") == "error":
                raise RuntimeError(f"Live error: {data}")

    return {
        "first_audio_ms": first_audio_ms,
        "audio_bytes": audio_bytes,
        "citations": citations,
        "checklists": checklists,
        "handoffs": handoffs,
        "transcript": "".join(transcripts),
    }


def check_live_m1_m3_m4() -> None:
    client = TestClient(app)
    with client.websocket_connect("/live?lang=hi") as ws:
        status_msg = ws.receive_json()
        assert status_msg.get("status") == "connected", status_msg

        # M1 + M3 + M4 Checklist
        r1 = run_turn(
            ws,
            "क्या मैं PM-KISAN के लिए पात्र हूँ? मेरे पास खेती की जमीन है और मैं इनकम टैक्स नहीं भरता। कृपया पात्रता और दस्तावेजों की checklist भी बना दें।",
        )
        print("TURN 1 (M1/M3/M4 Checklist):", {k: v for k, v in r1.items() if k != "transcript"})
        print("  transcript:", r1["transcript"][:180])
        assert r1["audio_bytes"] > 0
        assert len(r1["citations"]) >= 1
        assert len(r1["checklists"]) >= 1
        assert r1["checklists"][0]["eligible"] is True

        # M4 Out-of-corpus handoff on a clean connection to isolate Turn 2 events
    with client.websocket_connect("/live?lang=hi") as ws2:
        status_msg2 = ws2.receive_json()
        assert status_msg2.get("status") == "connected", status_msg2
        r2 = run_turn(
            ws2,
            "प्रधानमंत्री आवास योजना (PMAY) में शहरी घर बनाने पर कितनी सब्सिडी मिलती है?",
        )
        print("TURN 2 (M4 Handoff):", {k: v for k, v in r2.items() if k != "transcript"})
        print("  transcript:", r2["transcript"][:220])
        assert r2["audio_bytes"] > 0
        assert len(r2["handoffs"]) >= 1


if __name__ == "__main__":
    check_rag_threshold()
    check_live_m1_m3_m4()
    print("LIVE M1/M3/M4 VERIFICATION PASSED")
