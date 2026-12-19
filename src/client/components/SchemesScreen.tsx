import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckCircle2,
  ExternalLink,
  FolderCheck,
  Mic,
  Search,
  ShieldAlert,
  Sparkles,
  Square,
  Volume2,
} from "lucide-react";
import type {
  BenefitType,
  Language,
  SchemeCategory,
  VerifiedScheme,
} from "../../shared/types.ts";
import type { UIStrings } from "../i18n.ts";
import { useSpeechPlayback } from "../utils/audio.ts";

interface SchemesScreenProps {
  language: Language;
  strings: UIStrings;
  schemes: VerifiedScheme[];
  selectedSchemeId: string | null;
  savedSchemeIds: string[];
  onSelectScheme: (id: string | null) => void;
  onToggleSaveScheme: (id: string) => void;
  onStartEligibilityCheck: (scheme: VerifiedScheme) => void;
  onOpenMatcher: () => void;
  onOpenChecklistForScheme: (schemeId: string) => void;
  onAskSaathiAboutScheme: (scheme: VerifiedScheme) => void;
}

const ALL_CATEGORIES: Array<SchemeCategory | "all"> = [
  "all",
  "agriculture",
  "healthcare",
  "women_children",
  "education",
  "small_businesses",
  "housing",
  "senior_citizens",
  "social_security",
];

const ALL_BENEFITS: Array<BenefitType | "all"> = [
  "all",
  "direct_assistance",
  "insurance",
  "subsidy",
  "scholarship",
  "loan",
  "pension",
];

export const SchemesScreen: React.FC<SchemesScreenProps> = ({
  language,
  strings,
  schemes,
  selectedSchemeId,
  savedSchemeIds,
  onSelectScheme,
  onToggleSaveScheme,
  onStartEligibilityCheck,
  onOpenMatcher,
  onOpenChecklistForScheme,
  onAskSaathiAboutScheme,
}) => {
  const speech = useSpeechPlayback();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<SchemeCategory | "all">("all");
  const [level, setLevel] = useState<"all" | "central" | "state">("all");
  const [benefitType, setBenefitType] = useState<BenefitType | "all">("all");

  const selectedScheme = useMemo(
    () => schemes.find((s) => s.id === selectedSchemeId) ?? null,
    [schemes, selectedSchemeId]
  );

  const filteredSchemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return schemes.filter((s) => {
      if (category !== "all" && !s.categories.includes(category)) return false;
      if (level !== "all" && s.level !== level) return false;
      if (benefitType !== "all" && s.benefitType !== benefitType) return false;
      if (!q) return true;

      const haystack = [
        s.name.en,
        s.name.hi,
        s.name.mr,
        s.shortDescription.en,
        s.shortDescription.hi,
        s.shortDescription.mr,
        s.department.en,
        s.state,
        s.benefitType,
        ...s.categories,
        ...s.searchKeywords,
        ...s.eligibilityRules.en,
      ]
        .join(" ")
        .toLowerCase();

      const tokens = q.split(/\s+/).filter((t) => t.length >= 2);
      if (tokens.length === 0) return haystack.includes(q);
      return tokens.some((tok) => {
        if (tok === "65" || tok === "father" || tok === "senior" || tok === "वृद्ध") {
          return s.categories.includes("senior_citizens") || haystack.includes(tok);
        }
        return haystack.includes(tok);
      });
    });
  }, [benefitType, category, level, query, schemes]);

  // --- Scheme Detail View ---
  if (selectedScheme) {
    const isSaved = savedSchemeIds.includes(selectedScheme.id);
    const isSpeaking =
      speech.activeKey === selectedScheme.id && speech.status === "playing";
    const schemeReadText = `${selectedScheme.name[language]}. ${selectedScheme.benefitAmount[language]}. ${selectedScheme.shortDescription[language]}.`;

    return (
      <div className="space-y-6 animate-enter">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              speech.stop();
              onSelectScheme(null);
            }}
            className="touch-target inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] hover:bg-[var(--bg)]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{strings.schemes.title}</span>
          </button>

          <button
            type="button"
            onClick={() => onToggleSaveScheme(selectedScheme.id)}
            className={`touch-target inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold ${
              isSaved
                ? "bg-[var(--mint)] border-[var(--primary)] text-[var(--primary-dark)]"
                : "bg-[var(--surface)] border-[var(--border)] text-[var(--text)]"
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="w-4 h-4 text-[var(--primary)]" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
            <span>
              {isSaved ? strings.schemes.savedScheme : strings.schemes.saveScheme}
            </span>
          </button>
        </div>

        {/* Hero Detail Card */}
        <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="text-xs font-medium text-[var(--muted)]">
            {selectedScheme.department[language]} ·{" "}
            {selectedScheme.level === "central"
              ? strings.schemes.central
              : selectedScheme.state}{" "}
            · {strings.benefitTypes[selectedScheme.benefitType]}
          </div>

          <h1 className="text-2xl font-semibold text-[var(--text)] leading-snug">
            {selectedScheme.name[language]}
          </h1>

          <div className="p-4 rounded-xl bg-[var(--mint)]/65 border border-[#C2DFCE] space-y-1">
            <div className="text-lg font-semibold text-[var(--primary-dark)]">
              {selectedScheme.benefitAmount[language]}
            </div>
            <p className="text-sm text-[var(--text)]">
              {selectedScheme.benefitSummary[language]}
            </p>
          </div>

          {/* Explicit Loan or Insurance Clarifications */}
          {selectedScheme.benefitType === "loan" && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-sm text-[var(--warning)] font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{strings.schemes.loanWarning}</span>
            </div>
          )}
          {selectedScheme.benefitType === "insurance" && (
            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-sm text-[var(--warning)] font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{strings.schemes.insuranceWarning}</span>
            </div>
          )}

          <p className="text-base text-[var(--text)] leading-relaxed">
            {selectedScheme.shortDescription[language]}
          </p>

          {/* Primary Actions */}
          <div className="flex flex-wrap gap-2.5 pt-1">
            <button
              type="button"
              onClick={() => onStartEligibilityCheck(selectedScheme)}
              className="touch-target inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-semibold text-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{strings.schemes.checkEligibility}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                isSpeaking
                  ? speech.stop()
                  : speech.play(schemeReadText, language, selectedScheme.id)
              }
              className="touch-target inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[var(--mint)] text-[var(--primary-dark)] font-semibold text-sm"
            >
              {isSpeaking ? (
                <>
                  <Square className="w-4 h-4" />
                  <span>{strings.docIntel.stopListenBtn}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4" />
                  <span>{strings.schemes.listenScheme}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => onOpenChecklistForScheme(selectedScheme.id)}
              className="touch-target inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] font-semibold text-sm hover:border-[var(--primary)]"
            >
              <FolderCheck className="w-4 h-4 text-[var(--primary)]" />
              <span>{strings.schemes.viewDocs}</span>
            </button>

            <button
              type="button"
              onClick={() => onAskSaathiAboutScheme(selectedScheme)}
              className="touch-target inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-[var(--text)] font-semibold text-sm hover:border-[var(--primary)]"
            >
              <Mic className="w-4 h-4 text-[var(--primary)]" />
              <span>{strings.schemes.askSaathi}</span>
            </button>
          </div>
        </section>

        {/* Rules, Exclusions, Application Steps */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text)]">
              {strings.schemes.eligibilityTitle}
            </h2>
            <ul className="space-y-2 text-sm text-[var(--text)] list-disc pl-5">
              {selectedScheme.eligibilityRules[language].map((rule) => (
                <li key={rule} className="leading-relaxed">
                  {rule}
                </li>
              ))}
            </ul>

            <h3 className="text-base font-semibold text-[var(--text)] pt-2">
              {strings.schemes.exclusionsTitle}
            </h3>
            <ul className="space-y-1.5 text-sm text-[var(--muted)] list-disc pl-5">
              {selectedScheme.exclusions[language].map((ex) => (
                <li key={ex}>{ex}</li>
              ))}
            </ul>
          </section>

          <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
            <h2 className="text-lg font-semibold text-[var(--text)]">
              {strings.schemes.processTitle}
            </h2>
            <ol className="space-y-2.5 text-sm text-[var(--text)] list-decimal pl-5">
              {selectedScheme.applicationProcess[language].map((step) => (
                <li key={step} className="leading-relaxed">
                  {step}
                </li>
              ))}
            </ol>

            <div className="pt-2">
              <a
                href={selectedScheme.officialApplicationUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="touch-target inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-semibold text-sm"
              >
                <span>{strings.schemes.applyOfficial}</span>
                <ExternalLink className="w-4 h-4" />
              </a>
            </div>
          </section>
        </div>

        {/* Official Source Verification */}
        <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-[var(--text)]">
              {strings.schemes.sourceTitle}
            </h2>
            <span className="text-xs font-semibold text-[var(--success)] bg-[#ECFDF3] px-2.5 py-1 rounded">
              {strings.schemes.verifiedLabel} · {strings.schemes.lastVerified}:{" "}
              {selectedScheme.lastVerifiedDate}
            </span>
          </div>
          <div className="text-sm font-medium text-[var(--text)]">
            {selectedScheme.sourceTitle} ({selectedScheme.pageOrSection})
          </div>
          <p className="text-sm text-[var(--muted)] italic">
            “{selectedScheme.sourceExcerpt}”
          </p>
          <a
            href={selectedScheme.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline"
          >
            <span>{selectedScheme.sourceUrl}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </section>

        <footer className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-4 flex items-start gap-2.5 text-xs text-[var(--muted)]">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{strings.schemes.disclaimer}</span>
        </footer>
      </div>
    );
  }

  // --- Schemes Directory View ---
  return (
    <div className="space-y-5 animate-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text)]">
            {strings.schemes.title}
          </h1>
          <p className="text-[15px] text-[var(--muted)] mt-1">
            {strings.schemes.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenMatcher}
          className="touch-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-semibold text-sm shrink-0"
        >
          <Sparkles className="w-4 h-4" />
          <span>{strings.schemes.findForMeBtn}</span>
        </button>
      </div>

      {/* Natural Language Search + Filters */}
      <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-3.5">
        <div className="relative">
          <Search className="w-5 h-5 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={strings.schemes.searchPlaceholder}
            className="w-full touch-target pl-11 pr-4 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-base text-[var(--text)]"
          />
        </div>

        {/* Category horizontal strip */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          {ALL_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-sm font-medium border transition-colors ${
                category === cat
                  ? "bg-[var(--primary)] text-white border-[var(--primary)]"
                  : "bg-[var(--bg)] text-[var(--text)] border-[var(--border)] hover:border-[var(--primary)]"
              }`}
            >
              {cat === "all"
                ? strings.schemes.allCategories
                : strings.categories[cat]}
            </button>
          ))}
        </div>

        {/* Level & Benefit Type selects */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <select
            aria-label={strings.schemes.allLevels}
            value={level}
            onChange={(e) =>
              setLevel(e.target.value as "all" | "central" | "state")
            }
            className="touch-target px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium text-[var(--text)]"
          >
            <option value="all">{strings.schemes.allLevels}</option>
            <option value="central">{strings.schemes.central}</option>
            <option value="state">{strings.schemes.state} (Maharashtra)</option>
          </select>

          <select
            aria-label={strings.schemes.allBenefits}
            value={benefitType}
            onChange={(e) =>
              setBenefitType(e.target.value as BenefitType | "all")
            }
            className="touch-target px-3.5 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium text-[var(--text)]"
          >
            <option value="all">{strings.schemes.allBenefits}</option>
            {ALL_BENEFITS.filter((b) => b !== "all").map((b) => (
              <option key={b} value={b}>
                {strings.benefitTypes[b]}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results List */}
      {filteredSchemes.length === 0 ? (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 text-center text-[var(--muted)] text-base">
          {strings.schemes.noResults}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSchemes.map((scheme) => {
            const isSaved = savedSchemeIds.includes(scheme.id);
            return (
              <article
                key={scheme.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="text-xs font-medium text-[var(--muted)]">
                      {scheme.level === "central"
                        ? strings.schemes.central
                        : scheme.state}{" "}
                      · {strings.benefitTypes[scheme.benefitType]}
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSaveScheme(scheme.id)}
                      aria-label={
                        isSaved
                          ? strings.schemes.savedScheme
                          : strings.schemes.saveScheme
                      }
                      className="p-1.5 rounded-lg hover:bg-[var(--bg)] text-[var(--primary)]"
                    >
                      {isSaved ? (
                        <BookmarkCheck className="w-5 h-5" />
                      ) : (
                        <Bookmark className="w-5 h-5 text-[var(--muted)]" />
                      )}
                    </button>
                  </div>

                  <h2 className="text-lg font-semibold text-[var(--text)] leading-snug">
                    {scheme.name[language]}
                  </h2>

                  <div className="text-sm font-semibold text-[var(--primary)]">
                    {scheme.benefitAmount[language]}
                  </div>

                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {scheme.shortDescription[language]}
                  </p>
                </div>

                <div className="pt-2 border-t border-[var(--border)] flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => onSelectScheme(scheme.id)}
                    className="touch-target flex-1 px-4 py-2.5 rounded-xl bg-[var(--mint)] hover:bg-[#D5ECDF] text-[var(--primary-dark)] text-sm font-semibold text-center"
                  >
                    {strings.schemes.viewDetails}
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartEligibilityCheck(scheme)}
                    className="touch-target flex-1 px-4 py-2.5 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white text-sm font-semibold text-center"
                  >
                    {strings.schemes.checkEligibility}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
