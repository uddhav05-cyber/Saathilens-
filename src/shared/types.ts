import { z } from "zod";

export const LanguageSchema = z.enum(["en", "hi", "mr"]);
export type Language = z.infer<typeof LanguageSchema>;

export const LocalizedTextSchema = z.object({
  en: z.string(),
  hi: z.string(),
  mr: z.string(),
});
export type LocalizedText = z.infer<typeof LocalizedTextSchema>;

export type BenefitType =
  | "direct_assistance"
  | "loan"
  | "insurance"
  | "subsidy"
  | "scholarship"
  | "pension";

export type SchemeCategory =
  | "agriculture"
  | "education"
  | "healthcare"
  | "women_children"
  | "senior_citizens"
  | "employment"
  | "housing"
  | "financial_assistance"
  | "small_businesses"
  | "social_security";

export interface SchemeDocumentRequirement {
  id: string;
  tier: "required" | "conditional" | "optional";
  name: LocalizedText;
  whyRequired: LocalizedText;
  whereToObtain: LocalizedText;
}

export interface EligibilityQuestion {
  key: string;
  prompt: LocalizedText;
  helper?: LocalizedText;
  inputType: "boolean" | "number" | "select";
  options?: Array<{ value: string; label: LocalizedText }>;
  skippable?: boolean;
}

export interface VerifiedScheme {
  id: string;
  name: LocalizedText;
  department: LocalizedText;
  level: "central" | "state";
  state: string;
  categories: SchemeCategory[];
  benefitType: BenefitType;
  benefitAmount: LocalizedText;
  benefitSummary: LocalizedText;
  availabilityStatus: LocalizedText;
  shortDescription: LocalizedText;
  eligibilityRules: {
    en: string[];
    hi: string[];
    mr: string[];
  };
  exclusions: {
    en: string[];
    hi: string[];
    mr: string[];
  };
  requiredDocuments: SchemeDocumentRequirement[];
  applicationProcess: {
    en: string[];
    hi: string[];
    mr: string[];
  };
  officialApplicationUrl: string;
  sourceUrl: string;
  sourceTitle: string;
  sourceExcerpt: string;
  pageOrSection: string;
  lastVerifiedDate: string;
  verificationStatus: "verified";
  questions: EligibilityQuestion[];
  searchKeywords: string[];
}

export type EligibilityOutcome =
  | "potentially_eligible"
  | "does_not_meet"
  | "more_info_required"
  | "official_verification_required";

export interface EligibilityConditionResult {
  key: string;
  status: "passed" | "failed" | "unknown";
  explanation: LocalizedText;
}

export interface EligibilityEvaluationResult {
  schemeId: string;
  schemeName: string;
  outcome: EligibilityOutcome;
  conditions: EligibilityConditionResult[];
  nextAction: LocalizedText;
  disclaimer: LocalizedText;
  sourceUrl: string;
  lastVerifiedDate: string;
}

export interface SchemeMatchProfile {
  state?: string;
  age?: number | null;
  occupation?: string;
  annualIncome?: number | null;
  gender?: string;
  isStudent?: boolean | null;
  ownsLand?: boolean | null;
  hasRationCard?: boolean | null;
  ownsHouseWithRoof?: boolean | null;
  isArtisan?: boolean | null;
  isTaxPayer?: boolean | null;
}

export interface SchemeMatchResult {
  scheme: VerifiedScheme;
  tier: "strong_match" | "needs_more_info";
  passedCriteria: string[];
  unknownCriteria: string[];
  failedCriteria: string[];
  rankScore: number;
}

export const FormFieldSchema = z.object({
  fieldName: z.string(),
  meaning: z.string(),
  instructionTranslation: z.string(),
  mandatory: z.boolean(),
  expectedFormat: z.string(),
  status: z.enum(["present", "missing", "unclear"]),
});
export type FormField = z.infer<typeof FormFieldSchema>;

export const DocumentEvidenceSchema = z.object({
  fact: z.string(),
  sourceType: z.enum(["uploaded_document", "official_guideline", "general_guidance"]),
  sourceTitle: z.string(),
  sourceExcerpt: z.string(),
  pageOrSection: z.string(),
  explanation: z.string(),
  sourceUrl: z.string().optional(),
  lastVerifiedDate: z.string().optional(),
});
export type DocumentEvidence = z.infer<typeof DocumentEvidenceSchema>;

export const DocumentAnalysisSchema = z.object({
  documentId: z.string(),
  mode: z.enum(["live_ai", "offline_demo"]),
  selectedLanguage: LanguageSchema,
  fiveQuestions: z.object({
    whatIsThis: z.string(),
    whyReceived: z.string(),
    whatToDo: z.string(),
    whenToDo: z.string(),
    ifIgnored: z.string(),
  }),
  overview: z.object({
    documentType: z.string(),
    issuingAuthority: z.string(),
    documentDate: z.string(),
    referenceNumber: z.string(),
    detectedLanguage: z.string(),
    category: z.enum(["notice", "form", "bill", "scholarship", "agriculture", "other"]),
  }),
  plainExplanation: z.string(),
  importantInfo: z.object({
    dueDates: z.array(z.string()),
    paymentAmounts: z.array(z.string()),
    applicationDeadlines: z.array(z.string()),
    requiredDocuments: z.array(z.string()),
    contactDetails: z.array(z.string()),
    department: z.string(),
    eligibilityConditions: z.array(z.string()),
    penalties: z.array(z.string()),
  }),
  actionChecklist: z.array(
    z.object({
      id: z.string(),
      step: z.string(),
      detail: z.string(),
      urgency: z.enum(["high", "normal"]),
    })
  ),
  formFields: z.array(FormFieldSchema),
  evidence: z.array(DocumentEvidenceSchema),
  unreadableOrMissing: z.array(z.string()),
  relatedSchemeIds: z.array(z.string()),
  disclaimer: z.string(),
});
export type DocumentAnalysis = z.infer<typeof DocumentAnalysisSchema>;

export interface AssistantCitation {
  sourceType: "uploaded_document" | "official_guideline" | "general_guidance";
  sourceTitle: string;
  excerpt: string;
  pageOrSection: string;
  sourceUrl?: string;
  lastVerifiedDate?: string;
  schemeId?: string;
}

export interface AssistantChatResponse {
  reply: string;
  grounded: boolean;
  mode: "live_ai" | "offline_fallback";
  citations: AssistantCitation[];
  suggestedSchemeIds: string[];
  handoffRecommended: boolean;
}

export interface SampleDocumentItem {
  id: string;
  title: LocalizedText;
  subtitle: LocalizedText;
  category: "form" | "bill" | "scholarship" | "agriculture" | "marathi_notice";
  recommendedLanguage: Language;
  previewHtml: string;
  syntheticText: string;
  offlineAnalyses: Record<Language, DocumentAnalysis>;
}
