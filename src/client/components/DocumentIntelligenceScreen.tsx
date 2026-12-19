import React, { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CheckSquare,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  Mic,
  RotateCcw,
  ShieldAlert,
  Square,
  Volume2,
} from "lucide-react";
import type {
  DocumentAnalysis,
  Language,
  VerifiedScheme,
} from "../../shared/types.ts";
import type { UIStrings } from "../i18n.ts";
import { useSpeechPlayback } from "../utils/audio.ts";

interface DocumentIntelligenceScreenProps {
  analysis: DocumentAnalysis;
  language: Language;
  strings: UIStrings;
  schemes: VerifiedScheme[];
  thumbnailUrl?: string;
  samplePreviewHtml?: string;
  isSaved: boolean;
  checkedSteps: Record<string, boolean>;
  onToggleStep: (stepId: string) => void;
  onToggleSave: () => void;
  onBack: () => void;
  onAskSaathi: (prefillQuestion?: string) => void;
  onOpenScheme: (schemeId: string) => void;
}

function maskReference(ref: string): string {
  const clean = ref.trim();
  if (!clean || clean.length <= 4) return "••••";
  return `${"•".repeat(Math.min(8, clean.length - 4))}${clean.slice(-4)}`;
}

export const DocumentIntelligenceScreen: React.FC<DocumentIntelligenceScreenProps> = ({
  analysis,
  language,
  strings,
  schemes,
  thumbnailUrl,
  samplePreviewHtml,
  isSaved,
  checkedSteps,
  onToggleStep,
  onToggleSave,
  onBack,
  onAskSaathi,
  onOpenScheme,
}) => {
  const speech = useSpeechPlayback();
  const [revealRef, setRevealRef] = useState(false);
  const [showEvidence, setShowEvidence] = useState(false);
  const [showDocPreview, setShowDocPreview] = useState(false);

  const speechText = `${analysis.fiveQuestions.whatIsThis} ${analysis.plainExplanation}`;
  const isSpeaking = speech.activeKey === "doc-plain" && speech.status === "playing";
  const isLoadingAudio = speech.activeKey === "doc-plain" && speech.status === "loading";

  const relatedSchemes = schemes.filter((s) =>
    analysis.relatedSchemeIds.includes(s.id)
  );

  return (
    <div className="space-y-6 animate-enter">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            speech.stop();
            onBack();
          }}
          className="touch-target inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-sm font-semibold text-[var(--text)] hover:bg-[var(--bg)]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{strings.docIntel.backBtn}</span>
        </button>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onToggleSave}
            className={`touch-target inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-colors ${
              isSaved
                ? "bg-[var(--mint)] border-[var(--primary)] text-[var(--primary-dark)]"
                : "bg-[var(--surface)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]"
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="w-4 h-4 text-[var(--primary)]" />
            ) : (
              <Bookmark className="w-4 h-4" />
            )}
            <span>
              {isSaved ? strings.docIntel.savedToFiles : strings.docIntel.saveToFiles}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onAskSaathi()}
            className="touch-target inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white text-sm font-semibold"
          >
            <Mic className="w-4 h-4" />
            <span>{strings.docIntel.askSaathiDoc}</span>
          </button>
        </div>
      </div>

      {/* Mode Provenance Banner (Honest Offline Demo vs Live AI) */}
      <div
        className={`rounded-xl px-4 py-3 border text-sm font-medium flex items-center gap-2.5 ${
          analysis.mode === "offline_demo"
            ? "bg-[#FEF3C7] border-[#FDE68A] text-[var(--warning)]"
            : "bg-[var(--mint)] border-[#BFE0D0] text-[var(--primary-dark)]"
        }`}
      >
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>
          {analysis.mode === "offline_demo"
            ? strings.docIntel.demoBanner
            : strings.docIntel.liveBanner}
        </span>
      </div>

      {/* Optional Document Preview Toggle */}
      {(thumbnailUrl || samplePreviewHtml) && (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowDocPreview((p) => !p)}
            className="w-full touch-target px-5 py-3.5 flex items-center justify-between text-left font-semibold text-sm text-[var(--text)] hover:bg-[var(--bg)]"
          >
            <span className="inline-flex items-center gap-2">
              <FileText className="w-4 h-4 text-[var(--primary)]" />
              <span>{analysis.overview.documentType}</span>
            </span>
            {showDocPreview ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </button>
          {showDocPreview && (
            <div className="border-t border-[var(--border)] p-4 bg-[var(--bg)]">
              {thumbnailUrl ? (
                <img
                  src={thumbnailUrl}
                  alt={analysis.overview.documentType}
                  className="max-h-96 mx-auto rounded-lg border border-[var(--border)]"
                />
              ) : samplePreviewHtml ? (
                <iframe
                  title={analysis.overview.documentType}
                  srcDoc={samplePreviewHtml}
                  sandbox=""
                  className="w-full h-80 bg-white rounded-lg border border-[var(--border)]"
                />
              ) : null}
            </div>
          )}
        </div>
      )}

      {/* 5 Immediate Citizen Questions */}
      <section
        aria-labelledby="five-q-heading"
        className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4"
      >
        <h2
          id="five-q-heading"
          className="text-lg font-semibold text-[var(--text)]"
        >
          {strings.docIntel.fiveQTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <QuestionBlock q={strings.docIntel.q1} a={analysis.fiveQuestions.whatIsThis} />
          <QuestionBlock q={strings.docIntel.q2} a={analysis.fiveQuestions.whyReceived} />
          <QuestionBlock
            q={strings.docIntel.q3}
            a={analysis.fiveQuestions.whatToDo}
            highlight
          />
          <QuestionBlock q={strings.docIntel.q4} a={analysis.fiveQuestions.whenToDo} />
          <div className="md:col-span-2">
            <QuestionBlock q={strings.docIntel.q5} a={analysis.fiveQuestions.ifIgnored} />
          </div>
        </div>
      </section>

      {/* Plain-Language Explanation + Audio Playback */}
      <section
        aria-labelledby="plain-heading"
        className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="plain-heading" className="text-lg font-semibold text-[var(--text)]">
            {strings.docIntel.plainTitle}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => speech.play(speechText, language, "doc-plain")}
              className="touch-target inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--mint)] hover:bg-[#D5ECDF] text-[var(--primary-dark)] text-sm font-semibold"
            >
              <Volume2 className="w-4 h-4" />
              <span>
                {isLoadingAudio
                  ? "..."
                  : isSpeaking
                  ? strings.docIntel.stopListenBtn
                  : strings.docIntel.listenBtn}
              </span>
            </button>
            {isSpeaking && (
              <>
                <button
                  type="button"
                  onClick={speech.stop}
                  className="touch-target inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium"
                >
                  <Square className="w-3.5 h-3.5" />
                  <span>{strings.docIntel.stopListenBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    speech.stop();
                    void speech.play(speechText, language, "doc-plain");
                  }}
                  className="touch-target inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-sm font-medium"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{strings.docIntel.replayBtn}</span>
                </button>
              </>
            )}
          </div>
        </div>
        <p className="text-base text-[var(--text)] leading-relaxed">
          {analysis.plainExplanation}
        </p>
      </section>

      {/* Two-column grid: Document Overview & Important Extracted Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section
          aria-labelledby="overview-heading"
          className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3"
        >
          <h2 id="overview-heading" className="text-lg font-semibold text-[var(--text)]">
            {strings.docIntel.overviewTitle}
          </h2>
          <dl className="divide-y divide-[var(--border)] text-sm">
            <MetaRow label={strings.docIntel.docType} value={analysis.overview.documentType} />
            <MetaRow
              label={strings.docIntel.authority}
              value={analysis.overview.issuingAuthority}
            />
            <MetaRow label={strings.docIntel.docDate} value={analysis.overview.documentDate} />
            <div className="py-2.5 flex items-center justify-between gap-2">
              <dt className="text-[var(--muted)]">{strings.docIntel.refNumber}</dt>
              <dd className="flex items-center gap-2 font-medium text-[var(--text)] tabular-nums">
                <span>
                  {revealRef
                    ? analysis.overview.referenceNumber
                    : maskReference(analysis.overview.referenceNumber)}
                </span>
                <button
                  type="button"
                  onClick={() => setRevealRef((r) => !r)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--primary)] hover:underline px-2 py-1 rounded bg-[var(--bg)]"
                >
                  {revealRef ? (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>{strings.docIntel.hideRef}</span>
                    </>
                  ) : (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>{strings.docIntel.revealRef}</span>
                    </>
                  )}
                </button>
              </dd>
            </div>
            <MetaRow
              label={strings.docIntel.detectedLang}
              value={analysis.overview.detectedLanguage}
            />
          </dl>
        </section>

        <section
          aria-labelledby="important-heading"
          className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3"
        >
          <h2 id="important-heading" className="text-lg font-semibold text-[var(--text)]">
            {strings.docIntel.importantTitle}
          </h2>
          <dl className="divide-y divide-[var(--border)] text-sm">
            <MetaListRow
              label={strings.docIntel.dueDates}
              items={analysis.importantInfo.dueDates}
              emptyText={strings.docIntel.nothingFound}
            />
            <MetaListRow
              label={strings.docIntel.amounts}
              items={analysis.importantInfo.paymentAmounts}
              emptyText={strings.docIntel.nothingFound}
            />
            <MetaListRow
              label={strings.docIntel.deadlines}
              items={analysis.importantInfo.applicationDeadlines}
              emptyText={strings.docIntel.nothingFound}
            />
            <MetaListRow
              label={strings.docIntel.reqDocs}
              items={analysis.importantInfo.requiredDocuments}
              emptyText={strings.docIntel.nothingFound}
            />
            <MetaListRow
              label={strings.docIntel.contacts}
              items={analysis.importantInfo.contactDetails}
              emptyText={strings.docIntel.nothingFound}
            />
            <MetaListRow
              label={strings.docIntel.penalties}
              items={analysis.importantInfo.penalties}
              emptyText={strings.docIntel.nothingFound}
            />
          </dl>

          {analysis.unreadableOrMissing.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-[#FEF3C7]/70 border border-[#FDE68A] text-sm">
              <div className="font-semibold text-[var(--warning)] mb-1">
                {strings.docIntel.unreadableTitle}
              </div>
              <ul className="list-disc pl-5 space-y-1 text-[#7A4300]">
                {analysis.unreadableOrMissing.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </section>
      </div>

      {/* Interactive Action Checklist */}
      {analysis.actionChecklist.length > 0 && (
        <section
          aria-labelledby="steps-heading"
          className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3"
        >
          <h2 id="steps-heading" className="text-lg font-semibold text-[var(--text)]">
            {strings.docIntel.nextStepsTitle}
          </h2>
          <div className="space-y-2.5">
            {analysis.actionChecklist.map((step, idx) => {
              const checked = Boolean(
                checkedSteps[`${analysis.documentId}:${step.id}`] ?? checkedSteps[step.id]
              );
              return (
                <label
                  key={step.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                    checked
                      ? "bg-[var(--mint)]/45 border-[#BFE0D0]"
                      : "bg-[var(--bg)] border-[var(--border)] hover:border-[var(--primary)]"
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleStep(step.id)}
                    className="mt-1 w-5 h-5 accent-[var(--primary)] shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold tabular-nums text-[var(--primary)]">
                        {idx + 1}.
                      </span>
                      <span
                        className={`font-semibold text-[15px] ${
                          checked
                            ? "line-through text-[var(--muted)]"
                            : "text-[var(--text)]"
                        }`}
                      >
                        {step.step}
                      </span>
                      {step.urgency === "high" && !checked && (
                        <span className="text-xs font-semibold text-[var(--warning)] bg-[#FEF3C7] px-2 py-0.5 rounded">
                          Priority
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-[var(--muted)] mt-1 leading-relaxed">
                      {step.detail}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </section>
      )}

      {/* Form-Filling Assistant (if form fields exist) */}
      {analysis.formFields.length > 0 && (
        <section
          aria-labelledby="form-assist-heading"
          className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4"
        >
          <div>
            <h2
              id="form-assist-heading"
              className="text-lg font-semibold text-[var(--text)]"
            >
              {strings.docIntel.formTitle}
            </h2>
            <p className="text-sm text-[var(--muted)] mt-1">
              {strings.docIntel.formSubtitle}
            </p>
          </div>

          <div className="space-y-3">
            {analysis.formFields.map((field) => (
              <div
                key={field.fieldName}
                className="p-4 rounded-xl bg-[var(--bg)] border border-[var(--border)] space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-base text-[var(--text)]">
                    {field.fieldName}
                  </div>
                  <div className="flex items-center gap-2 text-xs font-semibold">
                    <span
                      className={
                        field.mandatory
                          ? "text-[var(--warning)] bg-[#FEF3C7] px-2 py-0.5 rounded"
                          : "text-[var(--muted)] bg-[var(--surface)] border border-[var(--border)] px-2 py-0.5 rounded"
                      }
                    >
                      {field.mandatory
                        ? strings.docIntel.mandatory
                        : strings.docIntel.optional}
                    </span>
                    <span className="text-[var(--primary-dark)] bg-[var(--mint)] px-2 py-0.5 rounded capitalize">
                      {field.status}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-[var(--text)]">{field.meaning}</p>
                <p className="text-sm text-[var(--muted)]">
                  {field.instructionTranslation}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <span className="text-xs text-[var(--muted)]">
                    Format: {field.expectedFormat}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onAskSaathi(
                        `Help me understand what to write in the form field "${field.fieldName}".`
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--primary)] hover:underline"
                  >
                    <CheckSquare className="w-3.5 h-3.5" />
                    <span>{strings.docIntel.askAboutField}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Expandable Source Evidence ("Why this answer?") */}
      {analysis.evidence.length > 0 && (
        <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setShowEvidence((s) => !s)}
            className="w-full touch-target px-5 py-4 flex items-center justify-between text-left hover:bg-[var(--bg)]"
          >
            <div>
              <div className="text-base font-semibold text-[var(--text)]">
                {strings.docIntel.evidenceTitle}
              </div>
              <div className="text-xs text-[var(--muted)] mt-0.5">
                {strings.docIntel.whyAnswerTitle}
              </div>
            </div>
            {showEvidence ? (
              <ChevronUp className="w-5 h-5 text-[var(--muted)]" />
            ) : (
              <ChevronDown className="w-5 h-5 text-[var(--muted)]" />
            )}
          </button>

          {showEvidence && (
            <div className="border-t border-[var(--border)] p-5 space-y-3 bg-[var(--bg)]/50">
              {analysis.evidence.map((ev, idx) => (
                <div
                  key={`${ev.fact}-${idx}`}
                  className="bg-[var(--surface)] border border-[var(--border)] rounded-xl p-4 space-y-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-[var(--text)]">
                      {ev.fact}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded ${
                        ev.sourceType === "official_guideline"
                          ? "bg-[var(--mint)] text-[var(--primary-dark)]"
                          : ev.sourceType === "uploaded_document"
                          ? "bg-[#E0F2FE] text-[#075985]"
                          : "bg-[var(--bg)] text-[var(--muted)]"
                      }`}
                    >
                      {ev.sourceType === "official_guideline"
                        ? strings.docIntel.sourceGuideline
                        : ev.sourceType === "uploaded_document"
                        ? strings.docIntel.sourceUploaded
                        : strings.docIntel.sourceGuidance}
                    </span>
                  </div>
                  <blockquote className="text-sm text-[var(--muted)] border-l-2 border-[var(--border)] pl-3 italic">
                    “{ev.sourceExcerpt}”
                  </blockquote>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--muted)]">
                    <span>
                      {ev.sourceTitle} · {ev.pageOrSection}
                      {ev.lastVerifiedDate ? ` · Verified ${ev.lastVerifiedDate}` : ""}
                    </span>
                    {ev.sourceUrl && (
                      <a
                        href={ev.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline"
                      >
                        <span>Official link</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Related Schemes */}
      {relatedSchemes.length > 0 && (
        <section aria-labelledby="related-schemes-heading" className="space-y-3">
          <h2
            id="related-schemes-heading"
            className="text-lg font-semibold text-[var(--text)]"
          >
            {strings.docIntel.relatedSchemesTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedSchemes.map((scheme) => (
              <button
                key={scheme.id}
                type="button"
                onClick={() => onOpenScheme(scheme.id)}
                className="touch-target text-left bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-xl p-4 transition-colors"
              >
                <div className="font-semibold text-[var(--text)]">
                  {scheme.name[language]}
                </div>
                <div className="text-sm text-[var(--primary)] font-medium mt-0.5">
                  {scheme.benefitAmount[language]}
                </div>
                <div className="text-xs text-[var(--muted)] mt-1">
                  {scheme.department[language]}
                </div>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Independent Assistant Disclaimer */}
      <footer className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-4 flex items-start gap-2.5 text-xs text-[var(--muted)] leading-relaxed">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-[var(--muted)]" />
        <span>{strings.docIntel.disclaimer}</span>
      </footer>
    </div>
  );
};

const QuestionBlock: React.FC<{ q: string; a: string; highlight?: boolean }> = ({
  q,
  a,
  highlight,
}) => (
  <div
    className={`rounded-xl p-4 border ${
      highlight
        ? "bg-[var(--mint)]/45 border-[#BFE0D0]"
        : "bg-[var(--bg)] border-[var(--border)]"
    }`}
  >
    <div className="text-sm font-semibold text-[var(--primary-dark)]">{q}</div>
    <p className="mt-1.5 text-[15px] text-[var(--text)] leading-relaxed">{a}</p>
  </div>
);

const MetaRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="py-2.5 flex items-start justify-between gap-4">
    <dt className="text-[var(--muted)] shrink-0">{label}</dt>
    <dd className="font-medium text-[var(--text)] text-right">{value}</dd>
  </div>
);

const MetaListRow: React.FC<{
  label: string;
  items: string[];
  emptyText: string;
}> = ({ label, items, emptyText }) => (
  <div className="py-2.5 flex flex-col sm:flex-row sm:items-start sm:justify-between gap-1 sm:gap-4">
    <dt className="text-[var(--muted)] shrink-0">{label}</dt>
    <dd className="font-medium text-[var(--text)] sm:text-right">
      {items.length > 0 ? items.join("; ") : <span className="text-[var(--muted)] font-normal">{emptyText}</span>}
    </dd>
  </div>
);
