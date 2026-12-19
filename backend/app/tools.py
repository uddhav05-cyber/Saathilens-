"""Tool implementations and Gemini Live function declarations for SaathiLens."""

from __future__ import annotations

from typing import Any, Awaitable, Callable

from google.genai import types

from .rag import canonicalize_scheme, get_index

UIEventCallback = Callable[[dict[str, Any]], Awaitable[None]]

TOOL_DECLARATIONS = [
    types.FunctionDeclaration(
        name="search_scheme_docs",
        description=(
            "Search official Indian government scheme guidelines (PM-KISAN, Ayushman Bharat PM-JAY, "
            "or Mukhyamantri Majhi Ladki Bahin Yojana). Must be called before making any factual claim "
            "about scheme rules, eligibility, amounts, deadlines, or documents."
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
                    "description": (
                        "Optional scheme filter: 'PM-KISAN', 'Ayushman Bharat PM-JAY', or "
                        "'Mukhyamantri Majhi Ladki Bahin Yojana'."
                    ),
                },
            },
            "required": ["query"],
        },
    ),
    types.FunctionDeclaration(
        name="build_checklist",
        description=(
            "Evaluate user eligibility from their spoken answers and generate a structured "
            "documents-needed and form-filling checklist for one of the 3 supported schemes."
        ),
        behavior="BLOCKING",
        parameters_json_schema={
            "type": "object",
            "properties": {
                "scheme": {
                    "type": "string",
                    "description": (
                        "Scheme name: 'PM-KISAN', 'Ayushman Bharat PM-JAY', or "
                        "'Mukhyamantri Majhi Ladki Bahin Yojana'."
                    ),
                },
                "answers": {
                    "type": "object",
                    "description": "Key-value pairs of facts provided by the user (e.g., owns_land, income_inr, age, gender, state, has_ration_card, tax_payer, bank_aadhaar_seeded).",
                    "additionalProperties": True,
                },
            },
            "required": ["scheme", "answers"],
        },
    ),
]


def _truthy(val: Any) -> bool | None:
    if val is None:
        return None
    if isinstance(val, bool):
        return val
    if isinstance(val, (int, float)):
        return val != 0
    s = str(val).strip().lower()
    if s in {"yes", "true", "1", "haan", "ha", "ho", "y"}:
        return True
    if s in {"no", "false", "0", "nahi", "nahin", "n"}:
        return False
    return None


def _evaluate_pm_kisan(answers: dict[str, Any]) -> dict[str, Any]:
    reasons: list[str] = []
    eligible = True

    owns_land = _truthy(
        answers.get("owns_land")
        or answers.get("is_landholding_farmer")
        or answers.get("cultivable_land")
    )
    tax_payer = _truthy(answers.get("tax_payer") or answers.get("income_tax_payer"))
    govt_emp = _truthy(answers.get("govt_employee") or answers.get("institutional_landholder"))

    if owns_land is True:
        reasons.append("Family holds cultivable land in state land records.")
    elif owns_land is False:
        eligible = False
        reasons.append("PM-KISAN requires cultivable land ownership in the farmer family's name.")
    else:
        reasons.append("Verify cultivable land ownership in state land records (7/12 / Khatauni).")

    if tax_payer is True:
        eligible = False
        reasons.append("Income-tax payers in the last assessment year are excluded from PM-KISAN.")
    elif tax_payer is False:
        reasons.append("Not an income-tax payer (meets exclusion check).")

    if govt_emp is True:
        eligible = False
        reasons.append("Serving/retired government employees (except Class IV/Group D) and institutional landholders are excluded.")

    return {
        "scheme": "PM-KISAN",
        "eligible": eligible,
        "reasons": reasons,
        "documents_needed": [
            "Aadhaar Card (linked to active mobile number for e-KYC)",
            "Land ownership document (Khatauni / 7/12 extract / Record of Rights)",
            "Aadhaar-seeded Bank Account passbook (NPCI DBT enabled)",
            "Ration Card or Family ID (where requested by state portal)",
        ],
        "steps": [
            "Verify land record seeding and Aadhaar-bank NPCI mapping at your bank or CSC.",
            "Complete mandatory PM-KISAN e-KYC on pmkisan.gov.in (OTP) or nearest CSC (biometric).",
            "Register via 'New Farmer Registration' on pmkisan.gov.in or local Agriculture/Patwari office.",
            "Track installment status under 'Know Your Status' (₹6,000/year in three ₹2,000 installments).",
        ],
        "source_url": "https://pmkisan.gov.in/",
    }


def _evaluate_pm_jay(answers: dict[str, Any]) -> dict[str, Any]:
    reasons: list[str] = []
    eligible = True

    secc_or_ration = _truthy(
        answers.get("in_secc_list")
        or answers.get("has_ration_card")
        or answers.get("antyodaya_or_bpl")
        or answers.get("low_income")
    )
    age_val = answers.get("age")
    is_senior_70 = False
    try:
        if age_val is not None and float(age_val) >= 70:
            is_senior_70 = True
    except (TypeError, ValueError):
        pass

    if is_senior_70:
        reasons.append("Citizens aged 70+ are eligible for Ayushman Vay Vandana coverage regardless of income.")
    elif secc_or_ration is True:
        reasons.append("Household meets SECC 2011 / Priority or Antyodaya Ration Card criteria.")
    elif secc_or_ration is False:
        eligible = False
        reasons.append("Under 70 applicants must appear in SECC 2011 / state NFSA ration card database.")
    else:
        reasons.append("Check family name on beneficiary.nha.gov.in using Ration Card or Aadhaar.")

    return {
        "scheme": "Ayushman Bharat PM-JAY",
        "eligible": eligible,
        "reasons": reasons,
        "documents_needed": [
            "Aadhaar Card for identity & e-KYC",
            "Ration Card / NFSA Family ID (or SECC 2011 family record)",
            "Active Mobile Number for OTP verification",
        ],
        "steps": [
            "Check eligibility at beneficiary.nha.gov.in or call helpline 14555.",
            "Complete Aadhaar e-KYC via the Ayushman App or nearest CSC / Ayushman Mitra.",
            "Download and print your Ayushman Card after verification.",
            "Show the card at any empanelled hospital for up to ₹5,00,000/year cashless cover.",
        ],
        "source_url": "https://nha.gov.in/PM-JAY",
    }


def _evaluate_ladki_bahin(answers: dict[str, Any]) -> dict[str, Any]:
    reasons: list[str] = []
    eligible = True

    state = str(answers.get("state", "")).strip().lower()
    gender = str(answers.get("gender", "")).strip().lower()
    income_raw = answers.get("income_inr") or answers.get("annual_income")
    age_raw = answers.get("age")
    four_wheeler = _truthy(answers.get("owns_four_wheeler"))
    tax_payer = _truthy(answers.get("tax_payer") or answers.get("income_tax_payer"))

    if state and "maharashtra" not in state and state not in {"mh"}:
        eligible = False
        reasons.append("Applicant must be a permanent resident of Maharashtra.")
    else:
        reasons.append("Maharashtra residency requirement noted (verify with domicile/15-yr proof).")

    if gender and gender not in {"female", "woman", "f", "mahila", "stri"}:
        eligible = False
        reasons.append("Scheme is exclusively for eligible women residents of Maharashtra.")

    if age_raw is not None:
        try:
            age_num = float(age_raw)
            if 21 <= age_num <= 65:
                reasons.append(f"Age {int(age_num)} is within the 21–65 years limit.")
            else:
                eligible = False
                reasons.append(f"Age {int(age_num)} is outside the eligible 21–65 years bracket.")
        except (TypeError, ValueError):
            reasons.append("Verify applicant age is between 21 and 65 years.")

    if income_raw is not None:
        try:
            inc = float(str(income_raw).replace(",", "").strip())
            if inc <= 250000:
                reasons.append(f"Annual family income ₹{int(inc):,} is within the ₹2,50,000 limit.")
            else:
                eligible = False
                reasons.append(f"Annual family income ₹{int(inc):,} exceeds the ₹2,50,000 limit.")
        except (TypeError, ValueError):
            reasons.append("Verify annual family income is ≤ ₹2,50,000 (or Yellow/Orange ration card).")

    if tax_payer is True:
        eligible = False
        reasons.append("Family members must not be income-tax payers.")
    if four_wheeler is True:
        eligible = False
        reasons.append("Families owning a non-tractor 4-wheeler are excluded.")

    return {
        "scheme": "Mukhyamantri Majhi Ladki Bahin Yojana",
        "eligible": eligible,
        "reasons": reasons,
        "documents_needed": [
            "Aadhaar Card (seeded with bank account for DBT)",
            "Maharashtra Domicile Certificate (or 15-year-old Ration Card / Voter ID / Birth Certificate)",
            "Family Income Certificate (≤ ₹2.5 lakh) OR Yellow/Orange Ration Card",
            "Own Bank Account passbook with Aadhaar DBT enabled",
            "Signed Hamipatra (self-declaration) and passport-size photograph",
        ],
        "steps": [
            "Ensure Aadhaar is linked to your own bank account (NPCI DBT active).",
            "Apply on ladakibahin.maharashtra.gov.in, Nari Shakti Doot app, or Setu/Anganwadi Kendra.",
            "Upload Aadhaar, domicile/15-year proof, income/ration card, and signed Hamipatra.",
            "Verify approval status online for ₹1,500/month Direct Benefit Transfer.",
        ],
        "source_url": "https://ladakibahin.maharashtra.gov.in/",
    }


def evaluate_checklist(scheme_name: str, answers: dict[str, Any] | None = None) -> dict[str, Any]:
    """Deterministically evaluate eligibility and return structured checklist JSON."""
    raw_scheme = (scheme_name or "").strip()
    canonical = canonicalize_scheme(raw_scheme) or raw_scheme
    clean_answers = answers if isinstance(answers, dict) else {}

    if canonical == "PM-KISAN":
        return _evaluate_pm_kisan(clean_answers)
    if canonical == "Ayushman Bharat PM-JAY":
        return _evaluate_pm_jay(clean_answers)
    if canonical == "Mukhyamantri Majhi Ladki Bahin Yojana":
        return _evaluate_ladki_bahin(clean_answers)

    return {
        "supported": False,
        "handoff": True,
        "scheme": raw_scheme,
        "reason": f"Scheme '{raw_scheme}' is outside the 3 supported schemes in this prototype.",
    }


async def execute_tool(
    name: str,
    args: dict[str, Any],
    emit_ui_event: UIEventCallback,
) -> dict[str, Any]:
    """Execute a tool call from Gemini Live or document analysis and push matching UI events."""
    if name == "search_scheme_docs":
        query = str(args.get("query", "")).strip()
        scheme = args.get("scheme")
        if not query:
            return {"found": False, "error": "Empty query."}

        index = get_index()
        result = index.search(query=query, scheme=scheme)

        if result["found"]:
            citations = [
                {
                    "scheme": hit["scheme"],
                    "source_url": hit["source_url"],
                    "page": hit["page"],
                    "score": hit["score"],
                    "snippet": hit["text"][:260].strip(),
                }
                for hit in result["results"][:3]
            ]
            await emit_ui_event({"type": "citation", "citations": citations})
            return result

        handoff_payload = {
            "type": "handoff",
            "reason": "I could not find a confident match in the official scheme guidelines.",
            "query": query,
            "best_score": result.get("best_score", 0.0),
            "threshold": result.get("threshold"),
            "helpline": "Verify with your nearest CSC / Gram Panchayat / official scheme office.",
        }
        await emit_ui_event(handoff_payload)
        return {
            "found": False,
            "handoff": True,
            "best_score": result.get("best_score", 0.0),
            "instruction": (
                "Retrieval found no chunks above similarity threshold. Tell the user clearly "
                "you are not sure, recommend asking a human helper or official office, and DO NOT guess."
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
                "instruction": "Scheme is outside the supported corpus. Say you are not sure and suggest a human helper.",
            }

        await emit_ui_event({"type": "checklist", "checklist": checklist})
        return checklist

    return {"error": f"Unknown tool: {name}"}
