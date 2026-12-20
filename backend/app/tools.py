"""Tool implementations and Gemini Live function declarations for SaathiLens."""

from __future__ import annotations

from typing import Any, Awaitable, Callable

from google.genai import types

from .rag import get_index
from .schemes import evaluate_eligibility, get_scheme, search_schemes

UIEventCallback = Callable[[dict[str, Any]], Awaitable[None]]

TOOL_DECLARATIONS = [
    types.FunctionDeclaration(
        name="search_scheme_docs",
        description=(
            "Search verified Indian Central and Maharashtra government scheme guidelines "
            "(PM-KISAN, Ayushman Bharat PM-JAY, Mukhyamantri Majhi Ladki Bahin Yojana, "
            "Namo Shetkari, MJPJAY, MahaDBT Shahu Scholarship, PM Vishwakarma, PM Surya Ghar, "
            "PM MUDRA, Atal Pension Yojana, Shravanbal Pension). Must be called before making any "
            "factual claim about scheme rules, eligibility, amounts, deadlines, or documents."
        ),
        behavior="BLOCKING",
        parameters_json_schema={
            "type": "object",
            "properties": {
                "query": {
                    "type": "string",
                    "description": "Search query describing the rule, eligibility question, benefit, or notice detail.",
                },
                "scheme": {
                    "type": "string",
                    "description": "Optional scheme name or ID filter (e.g., 'PM-KISAN', 'pm-jay', 'ladki-bahin', 'pm-surya-ghar').",
                },
            },
            "required": ["query"],
        },
    ),
    types.FunctionDeclaration(
        name="build_checklist",
        description=(
            "Deterministically evaluate user eligibility from their spoken answers against official "
            "guidelines and generate a structured documents-needed and form-filling checklist."
        ),
        behavior="BLOCKING",
        parameters_json_schema={
            "type": "object",
            "properties": {
                "scheme": {
                    "type": "string",
                    "description": "Scheme ID or name from the verified SaathiLens catalogue.",
                },
                "answers": {
                    "type": "object",
                    "description": "Key-value pairs of facts provided by the user (e.g., owns_land, income_inr, age, gender, state, has_ration_card, tax_payer, bank_aadhaar_seeded, is_student, cap_admission).",
                    "additionalProperties": True,
                },
            },
            "required": ["scheme", "answers"],
        },
    ),
]


def evaluate_checklist(scheme_name: str, answers: dict[str, Any] | None = None) -> dict[str, Any]:
    """Deterministically evaluate eligibility and return structured checklist JSON."""
    ev = evaluate_eligibility(scheme_name, answers)
    if not ev.get("found"):
        return {
            "supported": False,
            "handoff": True,
            "scheme": scheme_name,
            "reason": f"Scheme '{scheme_name}' is not in SaathiLens's verified scheme catalogue.",
        }

    return {
        "scheme_id": ev["scheme_id"],
        "scheme": ev["scheme_name"],
        "status": ev["status"],
        "eligible": ev["status"] in {"potentially_eligible", "official_verification_required"},
        "reasons": ev["passed"] + ev["failed"] + ev["unknown"],
        "passed": ev["passed"],
        "failed": ev["failed"],
        "unknown": ev["unknown"],
        "documents_needed": [d["name"] for d in ev["documents_checklist"]],
        "documents_detailed": ev["documents_checklist"],
        "steps": ev["application_steps"],
        "official_url": ev["official_url"],
        "source": ev["source"],
    }


def grounded_search(query: str, scheme: str | None = None) -> dict[str, Any]:
    """Search both the PDF embedding index (for deep official PDF passages) and the 11-scheme verified catalogue."""
    index = get_index()
    rag_res = {"found": False, "results": [], "best_score": 0.0, "threshold": 0.68}
    try:
        rag_res = index.search(query=query, scheme=scheme)
    except Exception:
        # Offline / API unavailable fallback to curated verified catalogue
        pass

    citations: list[dict[str, Any]] = []
    passages: list[dict[str, Any]] = []

    if rag_res.get("found"):
        for hit in rag_res["results"][:3]:
            citations.append(
                {
                    "scheme": hit["scheme"],
                    "source_title": f"{hit['scheme']} Official Guideline PDF",
                    "source_url": hit["source_url"],
                    "page": hit["page"],
                    "score": hit["score"],
                    "snippet": hit["text"][:280].strip(),
                    "last_verified_date": "2026-12-19",
                    "evidence_type": "official_guideline",
                }
            )
            passages.append(hit)

    # Also match against the 11 verified schemes in schemes_catalog.json
    cat_matches = []
    if scheme:
        s = get_scheme(scheme)
        if s:
            cat_matches.append(s)
    if not cat_matches:
        cat_matches = search_schemes(query=query)[:2]

    seen_schemes = {c["scheme"].lower() for c in citations}
    for s in cat_matches:
        if s["name"].lower() not in seen_schemes and not any(s["id"] in sc for sc in seen_schemes):
            citations.append(
                {
                    "scheme_id": s["id"],
                    "scheme": s["name"],
                    "source_title": s["source_title"],
                    "source_url": s["source_url"],
                    "page": s["page_ref"],
                    "score": 1.0,
                    "snippet": s["source_excerpt"],
                    "last_verified_date": s["last_verified_date"],
                    "evidence_type": "official_guideline",
                }
            )
            passages.append(
                {
                    "scheme": s["name"],
                    "source_url": s["source_url"],
                    "page": s["page_ref"],
                    "text": (
                        f"{s['name']} ({s['department']}). Benefit: {s['benefit_amount']} "
                        f"[{s['benefit_type']}]. Eligibility: {'; '.join(s['eligibility_rules'])}. "
                        f"Exclusions: {'; '.join(s['exclusions'])}. "
                        f"Documents: {', '.join(d['name'] for d in s['required_documents'])}. "
                        f"Official portal: {s['official_url']}"
                    ),
                }
            )

    return {
        "found": len(citations) > 0,
        "citations": citations[:4],
        "results": passages[:4],
        "best_score": rag_res.get("best_score", 0.0),
        "threshold": rag_res.get("threshold", 0.68),
    }


async def execute_tool(
    name: str,
    args: dict[str, Any],
    emit_ui_event: UIEventCallback,
) -> dict[str, Any]:
    """Execute a tool call from Gemini Live and push matching UI events to the browser."""
    if name == "search_scheme_docs":
        query = str(args.get("query", "")).strip()
        scheme = args.get("scheme")
        if not query:
            return {"found": False, "error": "Empty query."}

        result = grounded_search(query=query, scheme=scheme)

        if result["found"]:
            await emit_ui_event({"type": "citation", "citations": result["citations"]})
            return result

        handoff_payload = {
            "type": "handoff",
            "reason": "I couldn't confirm this from the available official guidelines.",
            "query": query,
            "best_score": result.get("best_score", 0.0),
            "threshold": result.get("threshold"),
            "helpline": "Verify with your nearest Common Service Centre (CSC), Gram Panchayat, or official government office.",
        }
        await emit_ui_event(handoff_payload)
        return {
            "found": False,
            "handoff": True,
            "best_score": result.get("best_score", 0.0),
            "instruction": (
                "No verified guideline matched. Respond clearly that you couldn't confirm this "
                "from the available official guidelines, recommend asking a human helper at a CSC "
                "or official office, and DO NOT guess."
            ),
        }

    if name == "build_checklist":
        raw_scheme = str(args.get("scheme", "")).strip()
        answers = args.get("answers") or {}
        checklist = evaluate_checklist(raw_scheme, answers if isinstance(answers, dict) else {})

        if checklist.get("handoff"):
            handoff_payload = {
                "type": "handoff",
                "reason": checklist["reason"],
                "query": raw_scheme,
                "helpline": "Please ask a human helper at your nearest CSC or government office.",
            }
            await emit_ui_event(handoff_payload)
            return {
                "supported": False,
                "handoff": True,
                "instruction": "Scheme is outside the verified catalogue. Say you couldn't confirm it and suggest a human helper.",
            }

        await emit_ui_event({"type": "checklist", "checklist": checklist})
        return checklist

    return {"error": f"Unknown tool: {name}"}
