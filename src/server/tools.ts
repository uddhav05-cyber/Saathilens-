import { Behavior, Type } from "@google/genai";
import type { FunctionDeclaration } from "@google/genai";
import { canonicalizeScheme, getIndex } from "./rag.ts";

export type UIEventCallback = (event: Record<string, unknown>) => void | Promise<void>;

export const TOOL_DECLARATIONS: FunctionDeclaration[] = [
  {
    name: "search_scheme_docs",
    description:
      "Search official Indian government scheme guidelines (PM-KISAN, Ayushman Bharat PM-JAY, " +
      "Mukhyamantri Majhi Ladki Bahin Yojana, Namo Shetkari, PM Vishwakarma, PM Surya Ghar, " +
      "Atal Pension Yojana, MahaDBT Post-Matric, or PM Mudra Yojana). Must be called before making " +
      "any factual claim about scheme rules, eligibility, amounts, deadlines, or documents.",
    behavior: Behavior.BLOCKING,
    parameters: {
      type: Type.OBJECT,
      properties: {
        query: {
          type: Type.STRING,
          description: "Search query describing the rule, eligibility question, benefit, or notice detail.",
        },
        scheme: {
          type: Type.STRING,
          description: "Optional scheme filter.",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "build_checklist",
    description:
      "Evaluate user eligibility from their spoken answers and generate a structured " +
      "documents-needed and form-filling checklist for a verified scheme.",
    behavior: Behavior.BLOCKING,
    parameters: {
      type: Type.OBJECT,
      properties: {
        scheme: {
          type: Type.STRING,
          description: "Scheme name (e.g., PM-KISAN, Ayushman Bharat PM-JAY, Majhi Ladki Bahin Yojana).",
        },
        answers: {
          type: Type.OBJECT,
          description: "Key-value pairs of facts provided by the user.",
        },
      },
      required: ["scheme", "answers"],
    },
  },
];

function truthy(val: unknown): boolean | null {
  if (val === null || val === undefined) return null;
  if (typeof val === "boolean") return val;
  if (typeof val === "number") return val !== 0;
  const s = String(val).trim().toLowerCase();
  if (["yes", "true", "1", "haan", "ha", "ho", "y"].includes(s)) return true;
  if (["no", "false", "0", "nahi", "nahin", "n"].includes(s)) return false;
  return null;
}

function evaluatePmKisan(answers: Record<string, unknown>): Record<string, unknown> {
  const reasons: string[] = [];
  let eligible = true;

  const ownsLand = truthy(
    answers.owns_land ?? answers.is_landholding_farmer ?? answers.cultivable_land
  );
  const taxPayer = truthy(answers.tax_payer ?? answers.income_tax_payer);
  const govtEmp = truthy(answers.govt_employee ?? answers.institutional_landholder);

  if (ownsLand === true) {
    reasons.push("Family holds cultivable land in state land records.");
  } else if (ownsLand === false) {
    eligible = false;
    reasons.push("PM-KISAN requires cultivable land ownership in the farmer family's name.");
  } else {
    reasons.push("Verify cultivable land ownership in state land records (7/12 / Khatauni).");
  }

  if (taxPayer === true) {
    eligible = false;
    reasons.push("Income-tax payers in the last assessment year are excluded from PM-KISAN.");
  } else if (taxPayer === false) {
    reasons.push("Not an income-tax payer (meets exclusion check).");
  }

  if (govtEmp === true) {
    eligible = false;
    reasons.push(
      "Serving/retired government employees (except Class IV/Group D) and institutional landholders are excluded."
    );
  }

  return {
    scheme: "PM-KISAN",
    eligible,
    reasons,
    documents_needed: [
      "Aadhaar Card (linked to active mobile number for e-KYC)",
      "Land ownership document (Khatauni / 7/12 extract / Record of Rights)",
      "Aadhaar-seeded Bank Account passbook (NPCI DBT enabled)",
      "Ration Card or Family ID (where requested by state portal)",
    ],
    steps: [
      "Verify land record seeding and Aadhaar-bank NPCI mapping at your bank or CSC.",
      "Complete mandatory PM-KISAN e-KYC on pmkisan.gov.in (OTP) or nearest CSC (biometric).",
      "Register via 'New Farmer Registration' on pmkisan.gov.in or local Agriculture/Patwari office.",
      "Track installment status under 'Know Your Status' (₹6,000/year in three ₹2,000 installments).",
    ],
    source_url: "https://pmkisan.gov.in/",
  };
}

function evaluatePmJay(answers: Record<string, unknown>): Record<string, unknown> {
  const reasons: string[] = [];
  let eligible = true;

  const seccOrRation = truthy(
    answers.in_secc_list ??
      answers.has_ration_card ??
      answers.antyodaya_or_bpl ??
      answers.low_income
  );
  const ageVal = answers.age;
  let isSenior70 = false;
  if (ageVal !== undefined && ageVal !== null) {
    const num = Number(ageVal);
    if (!Number.isNaN(num) && num >= 70) {
      isSenior70 = true;
    }
  }

  if (isSenior70) {
    reasons.push(
      "Citizens aged 70+ are eligible for Ayushman Vay Vandana coverage regardless of income."
    );
  } else if (seccOrRation === true) {
    reasons.push("Household meets SECC 2011 / Priority or Antyodaya Ration Card criteria.");
  } else if (seccOrRation === false) {
    eligible = false;
    reasons.push("Under 70 applicants must appear in SECC 2011 / state NFSA ration card database.");
  } else {
    reasons.push("Check family name on beneficiary.nha.gov.in using Ration Card or Aadhaar.");
  }

  return {
    scheme: "Ayushman Bharat PM-JAY",
    eligible,
    reasons,
    documents_needed: [
      "Aadhaar Card for identity & e-KYC",
      "Ration Card / NFSA Family ID (or SECC 2011 family record)",
      "Active Mobile Number for OTP verification",
    ],
    steps: [
      "Check eligibility at beneficiary.nha.gov.in or call helpline 14555.",
      "Complete Aadhaar e-KYC via the Ayushman App or nearest CSC / Ayushman Mitra.",
      "Download and print your Ayushman Card after verification.",
      "Show the card at any empanelled hospital for up to ₹5,00,000/year cashless cover.",
    ],
    source_url: "https://nha.gov.in/PM-JAY",
  };
}

function evaluateLadkiBahin(answers: Record<string, unknown>): Record<string, unknown> {
  const reasons: string[] = [];
  let eligible = true;

  const state = String(answers.state ?? "").trim().toLowerCase();
  const gender = String(answers.gender ?? "").trim().toLowerCase();
  const incomeRaw = answers.income_inr ?? answers.annual_income;
  const ageRaw = answers.age;
  const fourWheeler = truthy(answers.owns_four_wheeler);
  const taxPayer = truthy(answers.tax_payer ?? answers.income_tax_payer);

  if (state && !state.includes("maharashtra") && state !== "mh") {
    eligible = false;
    reasons.push("Applicant must be a permanent resident of Maharashtra.");
  } else {
    reasons.push("Maharashtra residency requirement noted (verify with domicile/15-yr proof).");
  }

  if (gender && !["female", "woman", "f", "mahila", "stri"].includes(gender)) {
    eligible = false;
    reasons.push("Scheme is exclusively for eligible women residents of Maharashtra.");
  }

  if (ageRaw !== undefined && ageRaw !== null) {
    const ageNum = Number(ageRaw);
    if (!Number.isNaN(ageNum)) {
      if (ageNum >= 21 && ageNum <= 65) {
        reasons.push(`Age ${Math.trunc(ageNum)} is within the 21–65 years limit.`);
      } else {
        eligible = false;
        reasons.push(`Age ${Math.trunc(ageNum)} is outside the eligible 21–65 years bracket.`);
      }
    } else {
      reasons.push("Verify applicant age is between 21 and 65 years.");
    }
  }

  if (incomeRaw !== undefined && incomeRaw !== null) {
    const inc = Number(String(incomeRaw).replace(/,/g, "").trim());
    if (!Number.isNaN(inc)) {
      if (inc <= 250000) {
        reasons.push(`Annual family income ₹${Math.trunc(inc).toLocaleString("en-IN")} is within the ₹2,50,000 limit.`);
      } else {
        eligible = false;
        reasons.push(`Annual family income ₹${Math.trunc(inc).toLocaleString("en-IN")} exceeds the ₹2,50,000 limit.`);
      }
    } else {
      reasons.push("Verify annual family income is ≤ ₹2,50,000 (or Yellow/Orange ration card).");
    }
  }

  if (taxPayer === true) {
    eligible = false;
    reasons.push("Family members must not be income-tax payers.");
  }
  if (fourWheeler === true) {
    eligible = false;
    reasons.push("Families owning a non-tractor 4-wheeler are excluded.");
  }

  return {
    scheme: "Mukhyamantri Majhi Ladki Bahin Yojana",
    eligible,
    reasons,
    documents_needed: [
      "Aadhaar Card (seeded with bank account for DBT)",
      "Maharashtra Domicile Certificate (or 15-year-old Ration Card / Voter ID / Birth Certificate)",
      "Family Income Certificate (≤ ₹2.5 lakh) OR Yellow/Orange Ration Card",
      "Own Bank Account passbook with Aadhaar DBT enabled",
      "Signed Hamipatra (self-declaration) and passport-size photograph",
    ],
    steps: [
      "Ensure Aadhaar is linked to your own bank account (NPCI DBT active).",
      "Apply on ladakibahin.maharashtra.gov.in, Nari Shakti Doot app, or Setu/Anganwadi Kendra.",
      "Upload Aadhaar, domicile/15-year proof, income/ration card, and signed Hamipatra.",
      "Verify approval status online for ₹1,500/month Direct Benefit Transfer.",
    ],
    source_url: "https://ladakibahin.maharashtra.gov.in/",
  };
}

export function evaluateChecklist(
  schemeName: string,
  answers?: Record<string, unknown> | null
): Record<string, unknown> {
  const rawScheme = (schemeName ?? "").trim();
  const canonical = canonicalizeScheme(rawScheme) ?? rawScheme;
  const cleanAnswers = answers && typeof answers === "object" ? answers : {};

  if (canonical === "PM-KISAN") return evaluatePmKisan(cleanAnswers);
  if (canonical === "Ayushman Bharat PM-JAY") return evaluatePmJay(cleanAnswers);
  if (canonical === "Mukhyamantri Majhi Ladki Bahin Yojana") return evaluateLadkiBahin(cleanAnswers);

  return {
    supported: false,
    handoff: true,
    scheme: rawScheme,
    reason: `Scheme '${rawScheme}' is outside the verified checklist tool corpus.`,
  };
}

export async function executeTool(
  name: string,
  args: Record<string, unknown>,
  emitUiEvent: UIEventCallback
): Promise<Record<string, unknown>> {
  if (name === "search_scheme_docs") {
    const query = String(args.query ?? "").trim();
    const scheme = typeof args.scheme === "string" ? args.scheme : undefined;
    if (!query) {
      return { found: false, error: "Empty query." };
    }

    const index = getIndex();
    const result = await index.search(query, scheme);

    if (result.found) {
      const citations = result.results.slice(0, 3).map((hit) => ({
        scheme: hit.scheme,
        scheme_id: hit.scheme_id,
        source_url: hit.source_url,
        page: hit.page,
        score: hit.score,
        snippet: hit.text.slice(0, 260).trim(),
        last_verified: hit.last_verified,
      }));
      await emitUiEvent({ type: "citation", citations });
      return result as unknown as Record<string, unknown>;
    }

    const handoffPayload = {
      type: "handoff",
      reason: "I couldn't confirm this from the available official guidelines.",
      query,
      best_score: result.best_score,
      threshold: result.threshold,
      helpline: "Verify with your nearest CSC / Gram Panchayat / official scheme office.",
    };
    await emitUiEvent(handoffPayload);
    return {
      found: false,
      handoff: true,
      best_score: result.best_score,
      instruction:
        "Retrieval found no chunks above similarity threshold. Tell the user clearly " +
        "'I couldn't confirm this from the available official guidelines', recommend asking a human helper or official office, and DO NOT guess.",
    };
  }

  if (name === "build_checklist") {
    const rawScheme = String(args.scheme ?? "").trim();
    const answers =
      args.answers && typeof args.answers === "object"
        ? (args.answers as Record<string, unknown>)
        : {};
    const checklist = evaluateChecklist(rawScheme, answers);

    if (checklist.handoff) {
      await emitUiEvent({
        type: "handoff",
        reason: checklist.reason,
        query: rawScheme,
        helpline: "Please ask a human helper at your nearest CSC or government office.",
      });
      return {
        supported: false,
        handoff: true,
        instruction: "Scheme is outside the verified corpus. Say you cannot confirm and suggest a human helper.",
      };
    }

    await emitUiEvent({ type: "checklist", checklist });
    return checklist;
  }

  return { error: `Unknown tool: ${name}` };
}
