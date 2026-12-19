import React, { useState } from "react";
import {
  Camera,
  Check,
  Copy,
  FileText,
  Info,
  Trash2,
} from "lucide-react";
import type { Language, VerifiedScheme } from "../../shared/types.ts";
import type { UIStrings } from "../i18n.ts";
import type { SavedDocumentRecord } from "./HomeScreen.tsx";

export type FilesSubTab = "docs" | "schemes" | "checklists";

interface MyFilesScreenProps {
  language: Language;
  strings: UIStrings;
  subTab: FilesSubTab;
  onChangeSubTab: (tab: FilesSubTab) => void;
  savedDocs: SavedDocumentRecord[];
  savedSchemes: VerifiedScheme[];
  allSchemes: VerifiedScheme[];
  focusedChecklistSchemeId: string | null;
  docChecks: Record<string, boolean>;
  onToggleDocCheck: (schemeId: string, docId: string) => void;
  onOpenSavedDoc: (doc: SavedDocumentRecord) => void;
  onDeleteSavedDoc: (docId: string) => void;
  onOpenSchemeDetail: (schemeId: string) => void;
  onRemoveSavedScheme: (schemeId: string) => void;
  onIdentifyWithScan: () => void;
  onClearSession: () => void;
}

export const MyFilesScreen: React.FC<MyFilesScreenProps> = ({
  language,
  strings,
  subTab,
  onChangeSubTab,
  savedDocs,
  savedSchemes,
  allSchemes,
  focusedChecklistSchemeId,
  docChecks,
  onToggleDocCheck,
  onOpenSavedDoc,
  onDeleteSavedDoc,
  onOpenSchemeDetail,
  onRemoveSavedScheme,
  onIdentifyWithScan,
  onClearSession,
}) => {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const checklistSchemes = (() => {
    const map = new Map<string, VerifiedScheme>();
    if (focusedChecklistSchemeId) {
      const found = allSchemes.find((s) => s.id === focusedChecklistSchemeId);
      if (found) map.set(found.id, found);
    }
    for (const s of savedSchemes) map.set(s.id, s);
    if (map.size === 0 && allSchemes[0]) {
      map.set(allSchemes[0].id, allSchemes[0]);
    }
    return Array.from(map.values());
  })();

  const handleCopyChecklist = async (scheme: VerifiedScheme) => {
    const lines = [
      `${scheme.name[language]} — ${strings.files.tabChecklists}`,
      ...scheme.requiredDocuments.map((doc) => {
        const done = docChecks[`${scheme.id}:${doc.id}`] ? "[x]" : "[ ]";
        return `${done} ${doc.name[language]} (${doc.tier}) — ${doc.whereToObtain[language]}`;
      }),
      scheme.officialApplicationUrl,
    ].join("\n");

    try {
      await navigator.clipboard.writeText(lines);
      setCopiedId(scheme.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      // ignore clipboard error
    }
  };

  return (
    <div className="space-y-5 animate-enter">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-[var(--text)]">
            {strings.files.title}
          </h1>
          <p className="text-[15px] text-[var(--muted)] mt-1">
            {strings.files.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onClearSession}
          className="touch-target inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--error)] text-sm font-semibold text-[var(--error)] shrink-0"
        >
          <Trash2 className="w-4 h-4" />
          <span>{strings.files.clearSessionBtn}</span>
        </button>
      </div>

      {/* Sub-tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
        <button
          type="button"
          onClick={() => onChangeSubTab("docs")}
          className={`touch-target px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
            subTab === "docs"
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          {strings.files.tabDocs} ({savedDocs.length})
        </button>
        <button
          type="button"
          onClick={() => onChangeSubTab("schemes")}
          className={`touch-target px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
            subTab === "schemes"
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          {strings.files.tabSavedSchemes} ({savedSchemes.length})
        </button>
        <button
          type="button"
          onClick={() => onChangeSubTab("checklists")}
          className={`touch-target px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
            subTab === "checklists"
              ? "bg-[var(--primary)] text-white"
              : "text-[var(--muted)] hover:text-[var(--text)]"
          }`}
        >
          {strings.files.tabChecklists}
        </button>
      </div>

      {/* Sub-tab 1: Saved Documents */}
      {subTab === "docs" && (
        <div className="space-y-3">
          {savedDocs.length === 0 ? (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 text-center text-[var(--muted)]">
              {strings.files.emptyDocs}
            </div>
          ) : (
            savedDocs.map((doc) => (
              <div
                key={doc.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="p-2.5 rounded-xl bg-[var(--mint)] text-[var(--primary-dark)] shrink-0">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-base text-[var(--text)] truncate">
                      {doc.title}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-0.5">
                      {doc.analysis.overview.issuingAuthority} ·{" "}
                      {new Date(doc.savedAt).toLocaleDateString()} ·{" "}
                      {doc.analysis.mode === "offline_demo"
                        ? "Offline Demo Sample"
                        : "Gemini Analysis"}
                    </div>
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenSavedDoc(doc)}
                    className="touch-target px-4 py-2 rounded-xl bg-[var(--mint)] text-[var(--primary-dark)] text-sm font-semibold"
                  >
                    {strings.files.openBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteSavedDoc(doc.id)}
                    aria-label={strings.files.deleteBtn}
                    className="touch-target px-3 py-2 rounded-xl bg-[#FEF3F2] text-[var(--error)] text-sm font-semibold"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Sub-tab 2: Saved Schemes */}
      {subTab === "schemes" && (
        <div className="space-y-3">
          {savedSchemes.length === 0 ? (
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 text-center text-[var(--muted)]">
              {strings.files.emptySchemes}
            </div>
          ) : (
            savedSchemes.map((scheme) => (
              <div
                key={scheme.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="font-semibold text-base text-[var(--text)]">
                    {scheme.name[language]}
                  </div>
                  <div className="text-sm text-[var(--primary)] font-medium mt-0.5">
                    {scheme.benefitAmount[language]}
                  </div>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenSchemeDetail(scheme.id)}
                    className="touch-target px-4 py-2 rounded-xl bg-[var(--mint)] text-[var(--primary-dark)] text-sm font-semibold"
                  >
                    {strings.schemes.viewDetails}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSavedScheme(scheme.id)}
                    aria-label={strings.files.deleteBtn}
                    className="touch-target px-3 py-2 rounded-xl bg-[#FEF3F2] text-[var(--error)] text-sm font-semibold"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Sub-tab 3: Smart Document Preparation Checklists */}
      {subTab === "checklists" && (
        <div className="space-y-5">
          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[var(--mint)]/60 border border-[#C3DFCF] text-xs text-[var(--primary-dark)] leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{strings.files.identificationNote}</span>
          </div>

          {checklistSchemes.map((scheme) => {
            const total = scheme.requiredDocuments.length;
            const completed = scheme.requiredDocuments.filter(
              (d) => docChecks[`${scheme.id}:${d.id}`]
            ).length;
            const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

            return (
              <section
                key={scheme.id}
                className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-[var(--text)]">
                      {scheme.name[language]}
                    </h2>
                    <div className="text-xs text-[var(--muted)] mt-0.5 tabular-nums">
                      {strings.files.prepProgress}: {completed} / {total} ({pct}%)
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyChecklist(scheme)}
                      className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--bg)] border border-[var(--border)] text-xs font-semibold text-[var(--text)]"
                    >
                      {copiedId === scheme.id ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                          <span>{strings.files.copiedChecklist}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>{strings.files.shareChecklist}</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={onIdentifyWithScan}
                      className="touch-target inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[var(--mint)] text-[var(--primary-dark)] text-xs font-semibold"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>{strings.files.identifyWithScan}</span>
                    </button>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="h-2 rounded-full bg-[var(--bg)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--primary)] transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>

                <div className="space-y-2.5">
                  {scheme.requiredDocuments.map((doc) => {
                    const checked = Boolean(docChecks[`${scheme.id}:${doc.id}`]);
                    const tierLabel =
                      doc.tier === "required"
                        ? strings.files.docTierRequired
                        : doc.tier === "conditional"
                        ? strings.files.docTierConditional
                        : strings.files.docTierOptional;

                    return (
                      <label
                        key={doc.id}
                        className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-colors ${
                          checked
                            ? "bg-[var(--mint)]/40 border-[#BFE0D0]"
                            : "bg-[var(--bg)] border-[var(--border)]"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleDocCheck(scheme.id, doc.id)}
                          className="mt-1 w-5 h-5 accent-[var(--primary)] shrink-0"
                        />
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span
                              className={`font-semibold text-sm ${
                                checked
                                  ? "line-through text-[var(--muted)]"
                                  : "text-[var(--text)]"
                              }`}
                            >
                              {doc.name[language]}
                            </span>
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                                doc.tier === "required"
                                  ? "bg-[#FEF3C7] text-[var(--warning)]"
                                  : "bg-[var(--surface)] border border-[var(--border)] text-[var(--muted)]"
                              }`}
                            >
                              {tierLabel}
                            </span>
                          </div>
                          <div className="text-xs text-[var(--muted)]">
                            <strong>{strings.files.whyNeeded}:</strong>{" "}
                            {doc.whyRequired[language]}
                          </div>
                          <div className="text-xs text-[var(--muted)]">
                            <strong>{strings.files.whereToGet}:</strong>{" "}
                            {doc.whereToObtain[language]}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
};
