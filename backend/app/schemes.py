"""Verified government scheme catalogue, deterministic eligibility engine, and transparent matching."""

from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

from .config import DATA_DIR

CATALOG_PATH: Path = DATA_DIR / "schemes_catalog.json"

_CATALOG_CACHE: list[dict[str, Any]] | None = None

SYNONYM_MAP: dict[str, list[str]] = {
    "farmer": ["agriculture", "kisan", "shetkari", "किसान", "खेती", "शेतकरी", "शेती"],
    "student": ["education", "scholarship", "college", "fees", "छात्रवृत्ति", "शिक्षा", "शिष्यवृत्ती", "शिक्षण", "विद्यार्थी"],
    "health": ["healthcare", "hospital", "medical", "insurance", "इलाज", "अस्पताल", "आरोग्य", "रुग्णालय", "बीमा"],
    "women": ["woman", "women_and_children", "mahila", "ladki", "bahin", "महिला", "बहन", "बहीण", "लाडकी"],
    "senior": ["senior_citizens", "elderly", "pension", "65", "70", "बुजुर्ग", "वरिष्ठ", "ज्येष्ठ", "पेंशन", "पेन्शन"],
    "business": ["small_businesses", "loan", "mudra", "artisan", "shop", "employment", "व्यवसाय", "दुकान", "कर्ज", "लोन", "कारीगर"],
    "solar": ["electricity", "bill", "housing", "bijli", "rooftop", "subsidy", "बिजली", "सोलर", "वीज", "बिल"],
    "maharashtra": ["maharashtra", "महाराष्ट्र"],
}

DISCLAIMER = (
    "SaathiLens is an independent AI assistant. Eligibility checks are indicative based on "
    "verified official guidelines; final eligibility and approval are determined solely by "
    "the relevant government authority."
)


def load_catalog() -> list[dict[str, Any]]:
    global _CATALOG_CACHE
    if _CATALOG_CACHE is None:
        _CATALOG_CACHE = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    return _CATALOG_CACHE


def get_scheme(scheme_id: str) -> dict[str, Any] | None:
    sid = (scheme_id or "").strip().lower()
    for scheme in load_catalog():
        if scheme["id"].lower() == sid or scheme["name"].lower() == sid:
            return scheme
    for scheme in load_catalog():
        if sid and (sid in scheme["id"].lower() or sid in scheme["name"].lower()):
            return scheme
    return None


def _to_bool(val: Any) -> bool | None:
    if val is None or val == "" or val == "unknown" or val == "skip":
        return None
    if isinstance(val, bool):
        return val
    s = str(val).strip().lower()
    if s in {"yes", "true", "1", "haan", "ha", "ho", "y"}:
        return True
    if s in {"no", "false", "0", "nahi", "nahin", "n"}:
        return False
    return None


def _to_float(val: Any) -> float | None:
    if val is None or val == "" or val == "unknown" or val == "skip":
        return None
    try:
        cleaned = re.sub(r"[^\d.]", "", str(val))
        return float(cleaned) if cleaned else None
    except (TypeError, ValueError):
        return None


STOPWORDS = {
    "what", "where", "when", "which", "who", "how", "why", "the", "and", "for", "with", "from",
    "this", "that", "have", "need", "want", "can", "are", "you", "your", "our", "scheme", "schemes",
    "yojana", "government", "govt", "india", "indian", "help", "money", "apply", "check", "about",
    "subsidy", "benefit", "benefits", "eligible", "eligibility", "documents", "document", "form",
    "please", "tell", "give", "show", "find", "plan", "is", "in", "of", "to", "on", "my", "me",
    "am", "an", "as", "at", "be", "by", "do", "if", "it", "no", "or", "so", "up", "we", "he", "she",
}


def search_schemes(
    query: str = "",
    category: str | None = None,
    level: str | None = None,
    state: str | None = None,
    benefit_type: str | None = None,
    occupation: str | None = None,
    age: int | None = None,
    max_income: float | None = None,
) -> list[dict[str, Any]]:
    """Search verified schemes using natural-language multilingual queries and structured filters."""
    catalog = load_catalog()
    q_low = (query or "").strip().lower()

    # Extract implicit hints from natural language queries (e.g., "My father is 65 years old")
    inferred_age = age
    if inferred_age is None and q_low:
        age_match = re.search(r"\b(\d{2})\s*(?:years?|yrs?|yr|साल|वर्ष)\b", q_low)
        if age_match:
            inferred_age = int(age_match.group(1))

    expanded_tokens: set[str] = set()
    if q_low:
        raw_tokens = [
            t for t in re.split(r"[\s,?.!।/]+", q_low)
            if len(t) >= 2 and t not in STOPWORDS
        ]
        expanded_tokens.update(raw_tokens)
        for root, syns in SYNONYM_MAP.items():
            if root in raw_tokens or any(s in q_low for s in syns):
                expanded_tokens.add(root)
                expanded_tokens.update(s for s in syns if s not in STOPWORDS)

    if q_low and not expanded_tokens and inferred_age is None:
        return []

    state_only_tokens = {"maharashtra", "state", "महाराष्ट्र"}
    topic_tokens = {tok for tok in expanded_tokens if tok not in state_only_tokens}

    results: list[tuple[int, dict[str, Any]]] = []
    for s in catalog:
        if category and category != "all" and category not in s.get("categories", []):
            continue
        if level and level != "all" and s.get("level") != level:
            continue
        if benefit_type and benefit_type != "all" and s.get("benefit_type") != benefit_type:
            continue
        if state and state.lower() not in {"all", "any", ""}:
            if s.get("state", "All India").lower() not in {"all india", state.lower()}:
                continue
        if occupation and occupation != "all":
            occ = occupation.lower()
            occ_cats = {
                "farmer": {"agriculture"},
                "student": {"education"},
                "business": {"small_businesses", "employment"},
                "artisan": {"small_businesses", "employment"},
                "homemaker": {"women_and_children", "healthcare", "housing"},
                "senior": {"senior_citizens", "healthcare", "social_security"},
                "worker": {"social_security", "healthcare", "financial_assistance", "employment"},
            }.get(occ, set())
            if occ_cats and not (occ_cats & set(s.get("categories", []))):
                continue

        score = 0
        if expanded_tokens or inferred_age is not None:
            haystack = " ".join(
                [
                    s["id"],
                    s["name"],
                    s.get("name_hi", ""),
                    s.get("name_mr", ""),
                    s["description"],
                    s.get("description_hi", ""),
                    s.get("description_mr", ""),
                    s["department"],
                    s["state"],
                    s["benefit_type"],
                    " ".join(s.get("categories", [])),
                    " ".join(s.get("keywords", [])),
                ]
            ).lower()
            topic_hits = 0
            for tok in expanded_tokens:
                if tok in haystack:
                    pts = 3 if tok in s.get("keywords", []) or tok in s["name"].lower() else 1
                    score += pts
                    if tok in topic_tokens:
                        topic_hits += 1
            if inferred_age is not None:
                if inferred_age >= 65 and "senior_citizens" in s.get("categories", []):
                    score += 4
                    topic_hits += 1
                elif 18 <= inferred_age <= 40 and s["id"] == "atal-pension":
                    score += 2
                    topic_hits += 1
            if topic_tokens and topic_hits == 0:
                continue
            if score == 0:
                continue
        else:
            score = 1

        # Gentle income filter (only exclude if explicitly incompatible with scheme ceiling)
        if max_income is not None:
            if s["id"] == "ladki-bahin" and max_income > 250000:
                continue
            if s["id"] == "mahadbt-shahu" and max_income > 800000:
                continue
            if s["id"] == "shravanbal" and max_income > 50000:
                continue

        results.append((score, s))

    results.sort(key=lambda item: (-item[0], item[1]["name"]))
    return [item[1] for item in results]


def evaluate_eligibility(scheme_id: str, answers: dict[str, Any] | None = None) -> dict[str, Any]:
    """Deterministic eligibility engine strictly derived from verified official guidelines."""
    scheme = get_scheme(scheme_id)
    if not scheme:
        return {
            "found": False,
            "status": "official_verification_required",
            "scheme_id": scheme_id,
            "passed": [],
            "failed": [],
            "unknown": ["This scheme is not in SaathiLens's verified catalogue yet."],
            "next_action": "Please verify eligibility on myscheme.gov.in or at your nearest CSC / government office.",
            "documents_checklist": [],
            "disclaimer": DISCLAIMER,
        }

    ans = answers or {}
    passed: list[str] = []
    failed: list[str] = []
    unknown: list[str] = []
    sid = scheme["id"]

    state_val = str(ans.get("state") or "").strip().lower()
    gender_val = str(ans.get("gender") or "").strip().lower()
    age_val = _to_float(ans.get("age"))
    income_val = _to_float(ans.get("income_inr") if ans.get("income_inr") is not None else ans.get("annual_income"))
    tax_payer = _to_bool(ans.get("tax_payer"))
    govt_emp = _to_bool(ans.get("govt_employee"))

    if sid == "pm-kisan":
        owns_land = _to_bool(ans.get("owns_land"))
        bank_dbt = _to_bool(ans.get("bank_aadhaar_seeded"))

        if owns_land is True:
            passed.append("Your family holds cultivable agricultural land in official land records.")
        elif owns_land is False:
            failed.append("PM-KISAN requires cultivable agricultural land in the farmer family's name.")
        else:
            unknown.append("We still need to confirm your cultivable land ownership status (7/12 / Khatauni).")

        if tax_payer is False:
            passed.append("No family member paid income tax in the last assessment year.")
        elif tax_payer is True:
            failed.append("Income-tax payers in the last assessment year are excluded from PM-KISAN.")
        else:
            unknown.append("Confirm that no immediate family member paid income tax last year.")

        if govt_emp is False:
            passed.append("Meets the government employee / institutional landholder exclusion check.")
        elif govt_emp is True:
            failed.append("Serving/retired regular government officers (other than Group D) and institutional landholders are excluded.")
        else:
            unknown.append("Confirm that no family member is a regular government officer (excluding Group D).")

        if bank_dbt is True:
            passed.append("Bank account is Aadhaar-seeded for DBT.")
        elif bank_dbt is False:
            unknown.append("You will need to enable Aadhaar NPCI DBT seeding at your bank before installments can arrive.")

    elif sid == "pm-jay":
        has_ration = _to_bool(ans.get("has_ration_card"))
        if age_val is not None and age_val >= 70:
            passed.append(f"Age {int(age_val)} qualifies under Ayushman Vay Vandana (70+ citizens eligible regardless of income).")
        elif has_ration is True:
            passed.append("Household has BPL / Antyodaya / Priority Ration Card or SECC 2011 listing.")
        elif has_ration is False:
            if age_val is not None and age_val < 70:
                failed.append("Under-70 applicants must appear in the SECC 2011 or eligible state NFSA Ration Card database.")
            else:
                unknown.append("Confirm whether the applicant is aged 70+ or listed in SECC 2011 / Priority Ration Card records.")
        else:
            unknown.append("Check family name on beneficiary.nha.gov.in using your Ration Card or Aadhaar.")

    elif sid == "ladki-bahin":
        if state_val:
            if "maharashtra" in state_val or state_val == "mh":
                passed.append("Applicant is a permanent resident of Maharashtra.")
            else:
                failed.append("Mukhyamantri Majhi Ladki Bahin Yojana is exclusively for permanent residents of Maharashtra.")
        else:
            unknown.append("Confirm permanent residency / 15-year proof in Maharashtra.")

        if gender_val:
            if gender_val in {"female", "woman", "f", "mahila"}:
                passed.append("Applicant meets the women beneficiary requirement.")
            else:
                failed.append("This scheme is exclusively for eligible women residents of Maharashtra.")
        else:
            unknown.append("Confirm applicant gender (scheme is for women residents).")

        if age_val is not None:
            if 21 <= age_val <= 65:
                passed.append(f"Age {int(age_val)} meets the 21–65 years requirement.")
            else:
                failed.append(f"Age {int(age_val)} is outside the eligible 21–65 years range.")
        else:
            unknown.append("Confirm applicant age is between 21 and 65 years.")

        if income_val is not None:
            if income_val <= 250000:
                passed.append(f"Annual family income (₹{int(income_val):,}) is within the ₹2,50,000 limit.")
            else:
                failed.append(f"Annual family income (₹{int(income_val):,}) exceeds the ₹2,50,000 limit.")
        else:
            unknown.append("Confirm annual family income is ₹2,50,000 or less (or Yellow/Orange Ration Card).")

        if tax_payer is False:
            passed.append("Meets the non-taxpayer family condition.")
        elif tax_payer is True:
            failed.append("Families with an income-tax payer are excluded.")
        else:
            unknown.append("Confirm that no family member is an income-tax payer.")

        four_wheeler = _to_bool(ans.get("owns_four_wheeler"))
        if four_wheeler is False:
            passed.append("No non-tractor four-wheeler registered in family.")
        elif four_wheeler is True:
            failed.append("Families owning a non-tractor four-wheeler are excluded.")
        else:
            unknown.append("Confirm the family does not own a four-wheeler (tractors are exempt).")

    elif sid == "namo-shetkari":
        pmk = _to_bool(ans.get("pm_kisan_active"))
        owns_land = _to_bool(ans.get("owns_land"))
        if state_val:
            if "maharashtra" in state_val or state_val == "mh":
                passed.append("Agricultural land is located in Maharashtra.")
            else:
                failed.append("Namo Shetkari Mahasanman Nidhi is only for farmers in Maharashtra.")
        else:
            unknown.append("Confirm agricultural land is in Maharashtra.")

        if pmk is True:
            passed.append("Active PM-KISAN beneficiary (automatically mapped to Namo Shetkari).")
        elif pmk is False:
            unknown.append("You must first enroll and be approved under PM-KISAN to receive Namo Shetkari installments.")
        else:
            unknown.append("Confirm active PM-KISAN beneficiary status on pmkisan.gov.in.")

        if owns_land is True:
            passed.append("Cultivable land is listed in Maharashtra 7/12 records.")
        elif owns_land is False:
            failed.append("Requires cultivable agricultural land in Maharashtra land records.")

        if tax_payer is True:
            failed.append("Income-tax paying farmer families are excluded.")
        elif tax_payer is False:
            passed.append("Meets the non-taxpayer exclusion check.")

    elif sid == "mjpjay":
        has_ration = _to_bool(ans.get("has_ration_card"))
        if state_val:
            if "maharashtra" in state_val or state_val == "mh":
                passed.append("Resident of Maharashtra.")
            else:
                failed.append("MJPJAY covers residents of Maharashtra.")
        else:
            unknown.append("Confirm Maharashtra residency.")

        if has_ration is True:
            passed.append("Holds a valid Maharashtra Ration Card or domicile proof.")
        elif has_ration is False:
            unknown.append("Obtain Maharashtra Ration Card or Domicile Certificate to verify at the hospital Arogyamitra desk.")
        else:
            unknown.append("Confirm valid Maharashtra Ration Card (Yellow/Orange/White) or domicile proof.")

    elif sid == "mahadbt-shahu":
        is_student = _to_bool(ans.get("is_student"))
        cap = _to_bool(ans.get("cap_admission"))
        if state_val:
            if "maharashtra" in state_val or state_val == "mh":
                passed.append("Holds Maharashtra domicile.")
            else:
                failed.append("Requires Maharashtra State Domicile Certificate.")
        else:
            unknown.append("Confirm Maharashtra domicile status.")

        if is_student is True:
            passed.append("Enrolled in an eligible higher/technical/diploma course.")
        elif is_student is False:
            failed.append("Only enrolled college/technical/diploma students qualify.")
        else:
            unknown.append("Confirm current enrollment in a recognized higher/technical course.")

        if cap is True:
            passed.append("Admitted through Centralized Admission Process (CAP).")
        elif cap is False:
            failed.append("Management/non-CAP quota admissions are excluded from this scheme.")
        else:
            unknown.append("Confirm admission was allotted through CAP.")

        if income_val is not None:
            if income_val <= 800000:
                passed.append(f"Annual family income (₹{int(income_val):,}) is within the ₹8,00,000 limit.")
            else:
                failed.append(f"Annual family income (₹{int(income_val):,}) exceeds the ₹8,00,000 limit.")
        else:
            unknown.append("Confirm annual family income is ₹8,00,000 or less (Tahsildar certificate).")

    elif sid == "pm-vishwakarma":
        artisan = _to_bool(ans.get("traditional_artisan"))
        if age_val is not None:
            if age_val >= 18:
                passed.append(f"Age {int(age_val)} meets the minimum 18 years requirement.")
            else:
                failed.append(f"Applicant must be at least 18 years old (entered {int(age_val)}).")
        else:
            unknown.append("Confirm applicant is at least 18 years old.")

        if artisan is True:
            passed.append("Self-employed in one of the 18 notified traditional trades.")
        elif artisan is False:
            failed.append("PM Vishwakarma applies specifically to self-employed artisans in the 18 notified traditional trades.")
        else:
            unknown.append("Confirm your trade is on the 18 notified traditional crafts list.")

        if govt_emp is False:
            passed.append("No family member in government service.")
        elif govt_emp is True:
            failed.append("Government employees and their family members are excluded.")
        else:
            unknown.append("Confirm no immediate family member is in government service.")

    elif sid == "pm-surya-ghar":
        dom_elec = _to_bool(ans.get("has_domestic_electricity"))
        owns_roof = _to_bool(ans.get("owns_roof"))
        prior = _to_bool(ans.get("prior_solar_subsidy"))

        if dom_elec is True:
            passed.append("Has an active domestic/residential electricity connection.")
        elif dom_elec is False:
            failed.append("A valid domestic/residential electricity connection is mandatory (commercial/agri excluded).")
        else:
            unknown.append("Confirm an active residential electricity connection in your name.")

        if owns_roof is True:
            passed.append("Suitable roof space available for solar panels.")
        elif owns_roof is False:
            failed.append("Suitable shadow-free residential roof space (or owner NOC) is required.")
        else:
            unknown.append("Confirm suitable roof availability.")

        if prior is False:
            passed.append("No previous central rooftop solar subsidy taken for this premises.")
        elif prior is True:
            failed.append("Premises that already received a central rooftop solar subsidy are not eligible again.")
        else:
            unknown.append("Confirm no prior central rooftop solar subsidy was claimed for this home.")

    elif sid == "pm-mudra":
        small_biz = _to_bool(ans.get("small_business"))
        defaulter = _to_bool(ans.get("loan_defaulter"))

        if small_biz is True:
            passed.append("Non-farm micro/small enterprise purpose fits PMMY.")
        elif small_biz is False:
            failed.append("MUDRA loans are strictly for non-farm income-generating micro/small enterprises.")
        else:
            unknown.append("Confirm the loan is for a non-farm business, shop, manufacturing, or service activity.")

        if defaulter is False:
            passed.append("No active bank loan default.")
        elif defaulter is True:
            failed.append("Applicants with an active loan default are ineligible until resolved.")
        else:
            unknown.append("Confirm clean repayment history with banks/financial institutions.")

    elif sid == "atal-pension":
        has_bank = _to_bool(ans.get("has_bank_account"))
        if age_val is not None:
            if 18 <= age_val <= 40:
                passed.append(f"Age {int(age_val)} is within the 18–40 enrollment bracket.")
            else:
                failed.append(f"Atal Pension Yojana enrollment is strictly for ages 18–40 (entered {int(age_val)}).")
        else:
            unknown.append("Confirm age is between 18 and 40 years.")

        if tax_payer is False:
            passed.append("Non-income-tax payer (meets October 2022 eligibility rule).")
        elif tax_payer is True:
            failed.append("Income-tax payers are not eligible to open a new APY account.")
        else:
            unknown.append("Confirm you are not and have not been an income-tax payer.")

        if has_bank is True:
            passed.append("Has savings bank or post office account for auto-debit.")
        elif has_bank is False:
            unknown.append("Open a savings bank or post office account first to enroll in APY.")

    elif sid == "shravanbal":
        is_bpl = _to_bool(ans.get("is_bpl"))
        if state_val:
            if "maharashtra" in state_val or state_val == "mh":
                passed.append("Maharashtra residency criterion noted (15+ years required).")
            else:
                failed.append("Shravanbal pension is exclusively for Maharashtra residents (15+ years domicile).")
        else:
            unknown.append("Confirm 15+ years residence in Maharashtra.")

        if age_val is not None:
            if age_val >= 65:
                passed.append(f"Age {int(age_val)} meets the 65+ senior citizen requirement.")
            else:
                failed.append(f"Applicant must be 65 years or older (entered {int(age_val)}).")
        else:
            unknown.append("Confirm applicant is 65 years or older.")

        if is_bpl is True:
            passed.append("Belongs to a BPL household.")
        elif income_val is not None:
            if income_val <= 21000:
                passed.append(f"Annual family income (₹{int(income_val):,}) is within the ₹21,000 limit.")
            elif is_bpl is False:
                failed.append(f"Non-BPL general annual income limit is ₹21,000 (entered ₹{int(income_val):,}).")
            else:
                unknown.append("Verify BPL status or disability relaxation with your Tahsildar office.")
        else:
            unknown.append("Confirm BPL card or annual family income ≤ ₹21,000.")

    if failed:
        status = "does_not_meet_criteria"
        next_action = (
            "Based on the answers provided, one or more official conditions are not met. "
            "Review the failed items below or explore verified alternative schemes."
        )
    elif unknown and not passed:
        status = "more_info_required"
        next_action = "Answer the remaining questions above so we can check each official rule."
    elif unknown:
        status = "official_verification_required"
        next_action = (
            f"You meet the stated rules checked so far. Confirm the remaining item(s) and verify "
            f"on the official portal: {scheme['official_url']}"
        )
    else:
        status = "potentially_eligible"
        next_action = (
            f"You appear to meet the verified criteria! Prepare the required documents below and "
            f"apply via {scheme['official_url']} (final approval rests with the government authority)."
        )

    alternatives: list[dict[str, Any]] = []
    if failed:
        for alt in load_catalog():
            if alt["id"] == scheme["id"]:
                continue
            # Do not suggest schemes with the same hard exclusion (e.g., taxpayer exclusion)
            if scheme["id"] == "pm-kisan" and tax_payer is True and alt["id"] in {"namo-shetkari", "ladki-bahin", "atal-pension"}:
                continue
            if alt["id"] == "namo-shetkari" and scheme["id"] == "pm-kisan":
                continue
            if alt["state"] != "All India" and state_val and "maharashtra" not in state_val and state_val != "mh":
                continue
            shared_cat = bool(set(alt.get("categories", [])) & set(scheme.get("categories", [])))
            broad_safety = alt["id"] in {"pm-jay", "mjpjay", "pm-surya-ghar", "pm-mudra"}
            if shared_cat or broad_safety:
                alternatives.append(
                    {
                        "id": alt["id"],
                        "name": alt["name"],
                        "name_hi": alt.get("name_hi", alt["name"]),
                        "name_mr": alt.get("name_mr", alt["name"]),
                        "benefit_type": alt["benefit_type"],
                        "benefit_amount": alt["benefit_amount"],
                    }
                )
            if len(alternatives) >= 3:
                break

    return {
        "found": True,
        "scheme_id": scheme["id"],
        "scheme_name": scheme["name"],
        "benefit_type": scheme["benefit_type"],
        "benefit_amount": scheme["benefit_amount"],
        "status": status,
        "passed": passed,
        "failed": failed,
        "unknown": unknown,
        "alternatives": alternatives,
        "next_action": next_action,
        "documents_checklist": scheme["required_documents"],
        "application_steps": scheme["application_steps"],
        "official_url": scheme["official_url"],
        "source": {
            "title": scheme["source_title"],
            "url": scheme["source_url"],
            "page_or_section": scheme["page_ref"],
            "excerpt": scheme["source_excerpt"],
            "last_verified_date": scheme["last_verified_date"],
            "verification_status": scheme["verification_status"],
        },
        "disclaimer": DISCLAIMER,
    }


def match_schemes_for_profile(profile: dict[str, Any]) -> dict[str, Any]:
    """Transparent 'Find schemes for me' matcher using deterministic verified rules (no fake % scores)."""
    state = str(profile.get("state") or "Maharashtra").strip()
    age = _to_float(profile.get("age"))
    gender = str(profile.get("gender") or "").strip().lower()
    occupation = str(profile.get("occupation") or "").strip().lower()
    income = _to_float(profile.get("income_inr"))
    owns_land = _to_bool(profile.get("owns_land"))
    has_ration_card = _to_bool(profile.get("has_ration_card"))
    tax_payer = _to_bool(profile.get("tax_payer"))

    strong_matches: list[dict[str, Any]] = []
    needs_more_info: list[dict[str, Any]] = []

    for s in load_catalog():
        # Filter out clearly inapplicable state schemes
        if s["state"] != "All India" and state and s["state"].lower() != state.lower():
            continue

        answers: dict[str, Any] = {
            "state": state,
            "age": age,
            "gender": gender,
            "income_inr": income,
            "owns_land": owns_land,
            "has_ration_card": has_ration_card,
            "tax_payer": tax_payer,
            "is_student": True if occupation == "student" else (False if occupation else None),
            "traditional_artisan": True if occupation == "artisan" else None,
            "small_business": True if occupation in {"business", "artisan"} else None,
            "has_bank_account": True,
        }

        ev = evaluate_eligibility(s["id"], answers)
        if ev["status"] == "does_not_meet_criteria":
            continue

        # Require at least one concrete positive signal for occupation-specific schemes
        if s["id"] == "pm-vishwakarma" and occupation not in {"artisan", "business", "worker"}:
            continue
        if s["id"] == "pm-mudra" and occupation not in {"business", "artisan", "worker"}:
            continue
        if s["id"] in {"pm-kisan", "namo-shetkari"} and occupation not in {"farmer", ""} and owns_land is not True:
            continue
        if s["id"] == "mahadbt-shahu" and occupation != "student":
            continue

        entry = {
            "scheme": s,
            "status": ev["status"],
            "reasons": ev["passed"],
            "missing_checks": ev["unknown"],
            "required_documents": s["required_documents"],
        }

        if ev["status"] == "potentially_eligible" or (len(ev["passed"]) >= 2 and len(ev["unknown"]) <= 2):
            strong_matches.append(entry)
        elif ev["passed"]:
            needs_more_info.append(entry)

    strong_matches.sort(key=lambda x: (-len(x["reasons"]), len(x["missing_checks"])))
    needs_more_info.sort(key=lambda x: (-len(x["reasons"]), len(x["missing_checks"])))

    return {
        "strong_matches": strong_matches,
        "needs_more_info": needs_more_info,
        "disclaimer": DISCLAIMER,
    }
