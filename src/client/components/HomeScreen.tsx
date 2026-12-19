import React from "react";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  FileSearch,
  FileText,
  FolderCheck,
  HelpCircle,
  Mic,
  Sparkles,
  Upload,
} from "lucide-react";
import type {
  DocumentAnalysis,
  Language,
  SampleDocumentItem,
  VerifiedScheme,
} from "../../shared/types.ts";
import type { UIStrings } from "../i18n.ts";
import { ScanIllustration } from "./ScanIllustration.tsx";

export interface SavedDocumentRecord {
  id: string;
  savedAt: string;
  title: string;
  analysis: DocumentAnalysis;
  thumbnailUrl?: string;
  samplePreviewHtml?: string;
}

interface HomeScreenProps {
  language: Language;
  strings: UIStrings;
  samples: SampleDocumentItem[];
  schemes: VerifiedScheme[];
  recentDocs: SavedDocumentRecord[];
  lastActivity:
    | { type: "document"; title: string; doc: SavedDocumentRecord }
    | { type: "scheme"; title: string; schemeId: string }
    | null;
  onStartScan: () => void;
  onStartUpload: () => void;
  onOpenSaathi: () => void;
  onOpenMatcher: () => void;
  onOpenSchemes: () => void;
  onOpenFiles: () => void;
  onOpenSample: (sample: SampleDocumentItem) => void;
  onOpenSavedDoc: (doc: SavedDocumentRecord) => void;
  onOpenSchemeDetail: (schemeId: string) => void;
  onCheckEligibility: (schemeId: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  language,
  strings,
  samples,
  schemes,
  recentDocs,
  lastActivity,
  onStartScan,
  onStartUpload,
  onOpenSaathi,
  onOpenMatcher,
  onOpenSchemes,
  onOpenFiles,
  onOpenSample,
  onOpenSavedDoc,
  onOpenSchemeDetail,
  onCheckEligibility,
}) => {
  const featuredSchemes = schemes.slice(0, 4);

  return (
    <div className="space-y-6 animate-enter">
      {/* Greeting */}
      <section aria-labelledby="home-greeting">
        <h1
          id="home-greeting"
          className="text-2xl sm:text-[28px] font-semibold tracking-tight text-[var(--text)] leading-snug"
        >
          {strings.home.greeting}
        </h1>
        <p className="mt-1 text-[var(--muted)] text-base">
          {strings.home.subGreeting}
        </p>
      </section>

      {/* Primary Scan Card */}
      <section
        aria-label={strings.home.scanCardTitle}
        className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex-1 space-y-3">
            <h2 className="text-xl font-semibold text-[var(--text)] leading-snug">
              {strings.home.scanCardTitle}
            </h2>
            <p className="text-[15px] text-[var(--muted)] leading-relaxed max-w-xl">
              {strings.home.scanCardDesc}
            </p>

            <div className="pt-1 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={onStartScan}
                className="touch-target inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-semibold text-base transition-colors"
              >
                <Camera className="w-5 h-5" />
                <span>{strings.home.scanBtn}</span>
              </button>

              <button
                type="button"
                onClick={onStartUpload}
                className="touch-target inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[var(--mint)] hover:bg-[#D5ECDF] text-[var(--primary-dark)] font-semibold text-[15px] transition-colors"
              >
                <Upload className="w-4 h-4" />
                <span>{strings.home.uploadBtn}</span>
              </button>

              <button
                type="button"
                onClick={onOpenSaathi}
                className="touch-target inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[var(--bg)] hover:bg-[var(--border)]/60 border border-[var(--border)] text-[var(--text)] font-medium text-[15px] transition-colors"
              >
                <Mic className="w-4 h-4 text-[var(--primary)]" />
                <span>{strings.home.voiceBtn}</span>
              </button>
            </div>
          </div>

          <div className="flex justify-center sm:justify-end shrink-0">
            <ScanIllustration />
          </div>
        </div>
      </section>

      {/* Quick Actions (4 compact actions) */}
      <section aria-labelledby="quick-actions-heading">
        <h2
          id="quick-actions-heading"
          className="text-sm font-semibold uppercase tracking-wider text-[var(--muted)] mb-3"
        >
          {strings.home.quickActionsTitle}
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <QuickActionTile
            icon={<Sparkles className="w-5 h-5 text-[var(--primary)]" />}
            label={strings.home.qaFindSchemes}
            onClick={onOpenMatcher}
          />
          <QuickActionTile
            icon={<CheckCircle2 className="w-5 h-5 text-[var(--primary)]" />}
            label={strings.home.qaCheckEligibility}
            onClick={() => {
              if (featuredSchemes[0]) onCheckEligibility(featuredSchemes[0].id);
              else onOpenSchemes();
            }}
          />
          <QuickActionTile
            icon={<FileSearch className="w-5 h-5 text-[var(--accent)]" />}
            label={strings.home.qaUnderstandNotice}
            onClick={onStartScan}
          />
          <QuickActionTile
            icon={<FolderCheck className="w-5 h-5 text-[var(--primary)]" />}
            label={strings.home.qaDocsNeeded}
            onClick={onOpenFiles}
          />
        </div>
      </section>

      {/* Conditional Continue Where You Left Off */}
      {lastActivity && (
        <section
          aria-labelledby="continue-heading"
          className="bg-[var(--mint)]/60 border border-[#C6DFD1] rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div>
            <div
              id="continue-heading"
              className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-dark)]"
            >
              {strings.home.continueTitle}
            </div>
            <div className="mt-0.5 text-base font-semibold text-[var(--text)]">
              {lastActivity.title}
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              if (lastActivity.type === "document") {
                onOpenSavedDoc(lastActivity.doc);
              } else {
                onOpenSchemeDetail(lastActivity.schemeId);
              }
            }}
            className="touch-target inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--primary)] text-white text-sm font-semibold hover:bg-[var(--primary-dark)] transition-colors shrink-0"
          >
            <span>{strings.home.resumeBtn}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      )}

      {/* Try a Sample Document (5 synthetic demo documents) */}
      <section aria-labelledby="try-sample-heading">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h2
            id="try-sample-heading"
            className="text-lg font-semibold text-[var(--text)]"
          >
            {strings.home.trySampleTitle}
          </h2>
          <span className="text-xs font-medium text-[var(--warning)] bg-[#FEF3C7] px-2.5 py-1 rounded-md">
            {strings.home.sampleBadge}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {samples.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onOpenSample(sample)}
              className="touch-target text-left bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-xl p-4 transition-colors flex items-start gap-3"
            >
              <div className="p-2.5 rounded-lg bg-[var(--mint)] text-[var(--primary-dark)] shrink-0 mt-0.5">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-semibold text-[15px] text-[var(--text)] leading-snug">
                  {sample.title[language]}
                </div>
                <div className="mt-1 text-sm text-[var(--muted)] leading-snug">
                  {sample.subtitle[language]}
                </div>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Two-Column Desktop Section: Recent Documents + Verified Schemes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recently Scanned Documents (Real state or Honest Empty State) */}
        <section
          aria-labelledby="recent-docs-heading"
          className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2
              id="recent-docs-heading"
              className="text-lg font-semibold text-[var(--text)]"
            >
              {strings.home.recentTitle}
            </h2>
            {recentDocs.length > 0 && (
              <button
                type="button"
                onClick={onOpenFiles}
                className="text-sm font-semibold text-[var(--primary)] hover:underline"
              >
                {strings.nav.files}
              </button>
            )}
          </div>

          {recentDocs.length === 0 ? (
            <div className="py-4 text-sm text-[var(--muted)] space-y-2">
              <div className="flex items-center gap-2 font-medium text-[var(--text)]">
                <HelpCircle className="w-4 h-4 text-[var(--muted)]" />
                <span>{strings.home.noRecentTitle}</span>
              </div>
              <p className="leading-relaxed">{strings.home.noRecentDesc}</p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--border)]">
              {recentDocs.slice(0, 3).map((doc) => (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => onOpenSavedDoc(doc)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg)] px-2 -mx-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-medium text-[15px] text-[var(--text)] truncate">
                      {doc.title}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {doc.analysis.overview.issuingAuthority} ·{" "}
                      {doc.analysis.mode === "offline_demo"
                        ? "Offline Demo Sample"
                        : "Gemini Analysis"}
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[var(--muted)] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Verified Schemes to Explore */}
        <section
          aria-labelledby="verified-schemes-heading"
          className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2
              id="verified-schemes-heading"
              className="text-lg font-semibold text-[var(--text)]"
            >
              {strings.home.recommendedTitle}
            </h2>
            <button
              type="button"
              onClick={onOpenSchemes}
              className="text-sm font-semibold text-[var(--primary)] hover:underline"
            >
              {strings.nav.schemes}
            </button>
          </div>

          <div className="divide-y divide-[var(--border)]">
            {featuredSchemes.map((scheme) => (
              <button
                key={scheme.id}
                type="button"
                onClick={() => onOpenSchemeDetail(scheme.id)}
                className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg)] px-2 -mx-2 rounded-lg transition-colors"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[15px] text-[var(--text)] truncate">
                    {scheme.name[language]}
                  </div>
                  <div className="text-xs text-[var(--muted)] mt-0.5 truncate">
                    {scheme.benefitAmount[language]} ·{" "}
                    {scheme.level === "central"
                      ? strings.schemes.central
                      : scheme.state}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[var(--muted)] shrink-0" />
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

const QuickActionTile: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}> = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="touch-target bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] rounded-xl p-3.5 text-left flex flex-col justify-between gap-2.5 transition-colors"
  >
    <div className="w-9 h-9 rounded-lg bg-[var(--mint)] flex items-center justify-center">
      {icon}
    </div>
    <span className="text-[14px] font-semibold text-[var(--text)] leading-snug">
      {label}
    </span>
  </button>
);
