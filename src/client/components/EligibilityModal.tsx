import React, { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  FolderCheck,
  HelpCircle,
  Loader2,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";
import type {
  EligibilityEvaluationResult,
  Language,
  SchemeMatchProfile,
  SchemeMatchResult,
  VerifiedScheme,
} from "../../shared/types.ts";
import type { UIStrings } from "../i18n.ts";

interface SingleSchemeEligibilityProps {
  mode: "single";
  scheme: VerifiedScheme;
  language: Language;
  strings: UIStrings;
  onClose: () => void;
  onOpenChecklist: (schemeId: string) => void;
}

interface ProfileMatcherProps {
  mode: "matcher";
  language: Language;
  strings: UIStrings;
  onClose: () => void;
  onOpenScheme: (schemeId: string) => void;
  onCheckSingleScheme: (scheme: VerifiedScheme) => void;
}

type EligibilityModalProps = SingleSchemeEligibilityProps | ProfileMatcherProps;

export const EligibilityModal: React.FC<EligibilityModalProps> = (props) => {
  const { language, strings, onClose } = props;

  // --- Mode 1: Single-Scheme Step-by-Step Eligibility Checker ---
  const [stepIdx, setStepIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, unknown>>({});
  const [evaluating, setEvaluating] = useState(false);
  const [evalResult, setEvalResult] =
    useState<EligibilityEvaluationResult | null>(null);

  // --- Mode 2: Multi-Scheme Profile Matcher ---
  const [profile, setProfile] = useState<SchemeMatchProfile>({
    state: "Maharashtra",
    age: null,
    occupation: "",
    annualIncome: null,
    gender: "",
    isStudent: null,
    ownsLand: null,
    hasRationCard: null,
    ownsHouseWithRoof: null,
    isArtisan: null,
    isTaxPayer: null,
  });
  const [matching, setMatching] = useState(false);
  const [matches, setMatches] = useState<SchemeMatchResult[] | null>(null);

  if (props.mode === "single") {
    const { scheme, onOpenChecklist } = props;
    const questions = scheme.questions;
    const currentQ = questions[stepIdx];

    const submitSingleCheck = async (finalAnswers: Record<string, unknown>) => {
      setEvaluating(true);
      try {
        const res = await fetch(`/api/schemes/${scheme.id}/eligibility`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers: finalAnswers }),
        });
        if (res.ok) {
          const data = (await res.json()) as {
            result: EligibilityEvaluationResult;
          };
          setEvalResult(data.result);
        }
      } finally {
        setEvaluating(false);
      }
    };

    const advanceWithAnswer = (key: string, val: unknown) => {
      const next = { ...answers, [key]: val };
      setAnswers(next);
      if (stepIdx < questions.length - 1) {
        setStepIdx((i) => i + 1);
      } else {
        void submitSingleCheck(next);
      }
    };

    return (
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        role="dialog"
        aria-modal="true"
        aria-labelledby="elig-title"
      >
        <div className="w-full max-w-lg bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90vh]">
          <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-semibold text-[var(--primary)]">
                {strings.eligibility.title}
              </div>
              <h2
                id="elig-title"
                className="text-base font-semibold text-[var(--text)]"
              >
                {scheme.name[language]}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="touch-target p-2 rounded-xl hover:bg-[var(--bg)] text-[var(--muted)]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-5 overflow-y-auto space-y-5">
            {evaluating ? (
              <div className="py-10 flex flex-col items-center gap-3 text-[var(--muted)]">
                <Loader2 className="w-7 h-7 animate-spin text-[var(--primary)]" />
                <span className="text-sm font-medium">
                  Evaluating official scheme criteria...
                </span>
              </div>
            ) : evalResult ? (
              <div className="space-y-4">
                <div
                  className={`p-4 rounded-xl border ${
                    evalResult.outcome === "potentially_eligible"
                      ? "bg-[#ECFDF3] border-[#ABEFC6] text-[var(--success)]"
                      : evalResult.outcome === "does_not_meet"
                      ? "bg-[#FEF3F2] border-[#FECDCA] text-[var(--error)]"
                      : "bg-[#FEF3C7] border-[#FDE68A] text-[var(--warning)]"
                  }`}
                >
                  <div className="text-base font-semibold">
                    {strings.eligibility.outcomes[evalResult.outcome]}
                  </div>
                  <p className="text-sm mt-1">
                    {evalResult.nextAction[language]}
                  </p>
                </div>

                <div className="space-y-2.5">
                  {evalResult.conditions.map((cond) => (
                    <div
                      key={cond.key}
                      className="flex items-start gap-2.5 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm"
                    >
                      {cond.status === "passed" ? (
                        <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                      ) : cond.status === "failed" ? (
                        <XCircle className="w-4 h-4 text-[var(--error)] shrink-0 mt-0.5" />
                      ) : (
                        <HelpCircle className="w-4 h-4 text-[var(--warning)] shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="text-xs font-semibold text-[var(--muted)]">
                          {strings.eligibility[cond.status]}
                        </div>
                        <div className="text-[var(--text)] mt-0.5">
                          {cond.explanation[language]}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="text-xs text-[var(--muted)] leading-relaxed">
                  {evalResult.disclaimer[language]}
                </div>

                <div className="flex flex-wrap gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenChecklist(scheme.id);
                    }}
                    className="touch-target flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[var(--primary)] text-white font-semibold text-sm"
                  >
                    <FolderCheck className="w-4 h-4" />
                    <span>{strings.eligibility.openChecklist}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEvalResult(null);
                      setStepIdx(0);
                      setAnswers({});
                    }}
                    className="touch-target px-4 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-semibold text-[var(--text)]"
                  >
                    {strings.eligibility.restart}
                  </button>
                </div>
              </div>
            ) : currentQ ? (
              <div className="space-y-5">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-semibold text-[var(--muted)] tabular-nums">
                    <span>
                      {strings.eligibility.stepOf} {stepIdx + 1} /{" "}
                      {questions.length}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[var(--bg)] overflow-hidden">
                    <div
                      className="h-full bg-[var(--primary)] transition-all"
                      style={{
                        width: `${((stepIdx + 1) / questions.length) * 100}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-lg font-semibold text-[var(--text)] leading-snug">
                    {currentQ.prompt[language]}
                  </h3>
                  {currentQ.helper && (
                    <p className="text-sm text-[var(--muted)]">
                      {currentQ.helper[language]}
                    </p>
                  )}
                </div>

                {currentQ.inputType === "boolean" && (
                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      type="button"
                      onClick={() => advanceWithAnswer(currentQ.key, true)}
                      className="touch-target w-full px-4 py-3 rounded-xl bg-[var(--mint)] hover:bg-[#D5ECDF] text-[var(--primary-dark)] font-semibold text-base text-left"
                    >
                      {strings.eligibility.yes}
                    </button>
                    <button
                      type="button"
                      onClick={() => advanceWithAnswer(currentQ.key, false)}
                      className="touch-target w-full px-4 py-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--border)]/60 border border-[var(--border)] text-[var(--text)] font-semibold text-base text-left"
                    >
                      {strings.eligibility.no}
                    </button>
                    <button
                      type="button"
                      onClick={() => advanceWithAnswer(currentQ.key, null)}
                      className="touch-target w-full px-4 py-3 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)] font-medium text-sm text-left"
                    >
                      {strings.eligibility.dontKnow}
                    </button>
                  </div>
                )}

                {currentQ.inputType === "select" && currentQ.options && (
                  <div className="grid grid-cols-1 gap-2.5">
                    {currentQ.options.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() =>
                          advanceWithAnswer(currentQ.key, opt.value)
                        }
                        className="touch-target w-full px-4 py-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--mint)] border border-[var(--border)] text-[var(--text)] font-semibold text-sm text-left"
                      >
                        {opt.label[language]}
                      </button>
                    ))}
                  </div>
                )}

                {currentQ.inputType === "number" && (
                  <div className="space-y-3">
                    <input
                      type="number"
                      min={0}
                      value={
                        answers[currentQ.key] !== undefined &&
                        answers[currentQ.key] !== null
                          ? String(answers[currentQ.key])
                          : ""
                      }
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [currentQ.key]:
                            e.target.value === ""
                              ? null
                              : Number(e.target.value),
                        }))
                      }
                      className="w-full touch-target px-4 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-base text-[var(--text)]"
                    />
                    <div className="flex gap-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          advanceWithAnswer(
                            currentQ.key,
                            answers[currentQ.key] ?? null
                          )
                        }
                        className="touch-target flex-1 px-4 py-3 rounded-xl bg-[var(--primary)] text-white font-semibold text-sm"
                      >
                        {stepIdx < questions.length - 1
                          ? strings.eligibility.next
                          : strings.eligibility.seeResult}
                      </button>
                      <button
                        type="button"
                        onClick={() => advanceWithAnswer(currentQ.key, null)}
                        className="touch-target px-4 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--muted)] text-sm font-medium"
                      >
                        {strings.eligibility.dontKnow}
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]">
                  <button
                    type="button"
                    disabled={stepIdx === 0}
                    onClick={() => setStepIdx((i) => Math.max(0, i - 1))}
                    className="text-sm font-semibold text-[var(--muted)] disabled:opacity-40 py-2 px-2"
                  >
                    {strings.eligibility.back}
                  </button>
                  <button
                    type="button"
                    onClick={() => advanceWithAnswer(currentQ.key, null)}
                    className="text-sm font-semibold text-[var(--primary)] py-2 px-2"
                  >
                    {strings.eligibility.skip}
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  // --- Mode 2: Find Schemes for Me (Transparent Profile Matcher) ---
  const runMatcher = async () => {
    setMatching(true);
    try {
      const res = await fetch("/api/schemes/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language, profile }),
      });
      if (res.ok) {
        const data = (await res.json()) as { matches: SchemeMatchResult[] };
        setMatches(data.matches);
      }
    } finally {
      setMatching(false);
    }
  };

  const strongMatches = (matches ?? []).filter((m) => m.tier === "strong_match");
  const infoMatches = (matches ?? []).filter((m) => m.tier === "needs_more_info");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="matcher-title"
    >
      <div className="w-full max-w-2xl bg-[var(--surface)] border border-[var(--border)] rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[92vh]">
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-2">
          <div>
            <h2
              id="matcher-title"
              className="text-lg font-semibold text-[var(--text)]"
            >
              {strings.eligibility.matcherTitle}
            </h2>
            <p className="text-xs text-[var(--muted)]">
              {strings.eligibility.matcherDesc}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="touch-target p-2 rounded-xl hover:bg-[var(--bg)] text-[var(--muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto space-y-5">
          {/* Profile Form */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">State</span>
              <select
                value={profile.state ?? "Maharashtra"}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, state: e.target.value }))
                }
                className="w-full touch-target px-3 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
              >
                <option value="Maharashtra">Maharashtra</option>
                <option value="Other India">Other Indian State</option>
              </select>
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">Age (years)</span>
              <input
                type="number"
                min={1}
                max={110}
                value={profile.age ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    age: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                placeholder="e.g. 34"
                className="w-full touch-target px-3 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
              />
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">Gender</span>
              <select
                value={profile.gender ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, gender: e.target.value }))
                }
                className="w-full touch-target px-3 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
              >
                <option value="">Prefer not to say</option>
                <option value="female">Female / Woman</option>
                <option value="male">Male</option>
                <option value="other">Other</option>
              </select>
            </label>

            <label className="block space-y-1 text-sm">
              <span className="font-medium text-[var(--text)]">
                Annual Family Income (₹)
              </span>
              <input
                type="number"
                min={0}
                value={profile.annualIncome ?? ""}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    annualIncome: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                placeholder="e.g. 180000"
                className="w-full touch-target px-3 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
              />
            </label>

            <label className="block space-y-1 text-sm sm:col-span-2">
              <span className="font-medium text-[var(--text)]">
                Main Occupation
              </span>
              <select
                value={profile.occupation ?? ""}
                onChange={(e) => {
                  const occ = e.target.value;
                  setProfile((p) => ({
                    ...p,
                    occupation: occ,
                    ownsLand: occ === "farmer" ? true : p.ownsLand,
                    isStudent: occ === "student" ? true : p.isStudent,
                    isArtisan: occ === "artisan" ? true : p.isArtisan,
                  }));
                }}
                className="w-full touch-target px-3 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
              >
                <option value="">Select occupation</option>
                <option value="farmer">Farmer / Agriculture</option>
                <option value="student">Student</option>
                <option value="artisan">Traditional Artisan / Craftsperson</option>
                <option value="business">Small Business / Shop / Self-Employed</option>
                <option value="homemaker">Homemaker / Household</option>
                <option value="worker">Unorganized Sector Worker</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] cursor-pointer">
              <input
                type="checkbox"
                checked={profile.ownsLand === true}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, ownsLand: e.target.checked }))
                }
                className="w-4 h-4 accent-[var(--primary)]"
              />
              <span>Owns cultivable land</span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] cursor-pointer">
              <input
                type="checkbox"
                checked={profile.hasRationCard === true}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, hasRationCard: e.target.checked }))
                }
                className="w-4 h-4 accent-[var(--primary)]"
              />
              <span>Holds NFSA / Priority Ration Card</span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] cursor-pointer">
              <input
                type="checkbox"
                checked={profile.ownsHouseWithRoof === true}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    ownsHouseWithRoof: e.target.checked,
                  }))
                }
                className="w-4 h-4 accent-[var(--primary)]"
              />
              <span>Owns house with suitable roof</span>
            </label>

            <label className="flex items-center gap-2.5 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] cursor-pointer">
              <input
                type="checkbox"
                checked={profile.isTaxPayer === true}
                onChange={(e) =>
                  setProfile((p) => ({ ...p, isTaxPayer: e.target.checked }))
                }
                className="w-4 h-4 accent-[var(--primary)]"
              />
              <span>Income-tax payer in family</span>
            </label>
          </div>

          <button
            type="button"
            disabled={matching}
            onClick={runMatcher}
            className="w-full touch-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-semibold"
          >
            {matching ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>
              {matches ? strings.eligibility.recalculate : strings.schemes.findForMeBtn}
            </span>
          </button>

          {/* Transparent Match Results */}
          {matches && (
            <div className="space-y-5 pt-2 border-t border-[var(--border)]">
              {strongMatches.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-base font-semibold text-[var(--primary-dark)]">
                    {strings.eligibility.strongMatches} ({strongMatches.length})
                  </h3>
                  {strongMatches.map((m) => (
                    <MatchCard
                      key={m.scheme.id}
                      match={m}
                      language={language}
                      strings={strings}
                      onOpen={() => {
                        onClose();
                        props.onOpenScheme(m.scheme.id);
                      }}
                      onCheck={() => props.onCheckSingleScheme(m.scheme)}
                    />
                  ))}
                </div>
              )}

              {infoMatches.length > 0 && (
                <div className="space-y-3">
                  <h3 className="text-base font-semibold text-[var(--text)]">
                    {strings.eligibility.needsInfoMatches} ({infoMatches.length})
                  </h3>
                  {infoMatches.map((m) => (
                    <MatchCard
                      key={m.scheme.id}
                      match={m}
                      language={language}
                      strings={strings}
                      onOpen={() => {
                        onClose();
                        props.onOpenScheme(m.scheme.id);
                      }}
                      onCheck={() => props.onCheckSingleScheme(m.scheme)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const MatchCard: React.FC<{
  match: SchemeMatchResult;
  language: Language;
  strings: UIStrings;
  onOpen: () => void;
  onCheck: () => void;
}> = ({ match, language, strings, onOpen, onCheck }) => (
  <div className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2.5">
    <div className="flex flex-wrap items-start justify-between gap-2">
      <div>
        <div className="font-semibold text-base text-[var(--text)]">
          {match.scheme.name[language]}
        </div>
        <div className="text-sm font-medium text-[var(--primary)]">
          {match.scheme.benefitAmount[language]}
        </div>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="px-3 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-xs font-semibold text-[var(--text)]"
        >
          {strings.schemes.viewDetails}
        </button>
        <button
          type="button"
          onClick={onCheck}
          className="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-white text-xs font-semibold"
        >
          {strings.schemes.checkEligibility}
        </button>
      </div>
    </div>

    {match.passedCriteria.length > 0 && (
      <div className="flex items-start gap-1.5 text-xs text-[var(--success)]">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          {strings.eligibility.passedReasons}: {match.passedCriteria.join(" · ")}
        </span>
      </div>
    )}

    {match.unknownCriteria.length > 0 && (
      <div className="flex items-start gap-1.5 text-xs text-[var(--warning)]">
        <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
        <span>
          {strings.eligibility.needsConfirm}: {match.unknownCriteria.join(" · ")}
        </span>
      </div>
    )}
  </div>
);
