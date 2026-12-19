import React, { useCallback, useEffect, useState } from "react";
import type {
  DocumentAnalysis,
  Language,
  SampleDocumentItem,
  VerifiedScheme,
} from "../shared/types.ts";
import { AppShell } from "./components/AppShell.tsx";
import type { AppTab } from "./components/AppShell.tsx";
import { DocumentIntelligenceScreen } from "./components/DocumentIntelligenceScreen.tsx";
import { EligibilityModal } from "./components/EligibilityModal.tsx";
import { HomeScreen } from "./components/HomeScreen.tsx";
import type { SavedDocumentRecord } from "./components/HomeScreen.tsx";
import { MyFilesScreen } from "./components/MyFilesScreen.tsx";
import type { FilesSubTab } from "./components/MyFilesScreen.tsx";
import { ProfileScreen } from "./components/ProfileScreen.tsx";
import type { AccessibilityPrefs } from "./components/ProfileScreen.tsx";
import { SaathiDrawer } from "./components/SaathiDrawer.tsx";
import { ScannerScreen } from "./components/ScannerScreen.tsx";
import { SchemesScreen } from "./components/SchemesScreen.tsx";
import { UI_STRINGS } from "./i18n.ts";

const STORAGE_KEYS = {
  lang: "saathilens_lang",
  prefs: "saathilens_prefs",
  savedDocs: "saathilens_saved_docs",
  savedSchemes: "saathilens_saved_schemes",
  docChecks: "saathilens_doc_checks",
  actionChecks: "saathilens_action_checks",
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export const App: React.FC = () => {
  const [language, setLanguage] = useState<Language>(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.lang);
    return stored === "hi" || stored === "mr" || stored === "en" ? stored : "en";
  });

  const [prefs, setPrefs] = useState<AccessibilityPrefs>(() =>
    readJson<AccessibilityPrefs>(STORAGE_KEYS.prefs, {
      largeText: false,
      highContrast: false,
      reducedMotion: false,
      lowBandwidth: false,
    })
  );

  const [activeTab, setActiveTab] = useState<AppTab>("home");
  const [schemes, setSchemes] = useState<VerifiedScheme[]>([]);
  const [samples, setSamples] = useState<SampleDocumentItem[]>([]);

  // Active Document Intelligence session
  const [activeDoc, setActiveDoc] = useState<{
    analysis: DocumentAnalysis;
    thumbnailUrl?: string;
    sampleId?: string;
    samplePreviewHtml?: string;
    title: string;
  } | null>(null);

  const [autoTriggerUpload, setAutoTriggerUpload] = useState(false);

  // Schemes & Eligibility navigation
  const [selectedSchemeId, setSelectedSchemeId] = useState<string | null>(null);
  const [eligibilityTarget, setEligibilityTarget] =
    useState<VerifiedScheme | null>(null);
  const [matcherOpen, setMatcherOpen] = useState(false);

  // My Files state
  const [filesSubTab, setFilesSubTab] = useState<FilesSubTab>("docs");
  const [focusedChecklistSchemeId, setFocusedChecklistSchemeId] = useState<
    string | null
  >(null);

  // Local persisted collections
  const [savedDocs, setSavedDocs] = useState<SavedDocumentRecord[]>(() =>
    readJson<SavedDocumentRecord[]>(STORAGE_KEYS.savedDocs, [])
  );
  const [savedSchemeIds, setSavedSchemeIds] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_KEYS.savedSchemes, [])
  );
  const [docChecks, setDocChecks] = useState<Record<string, boolean>>(() =>
    readJson<Record<string, boolean>>(STORAGE_KEYS.docChecks, {})
  );
  const [actionChecks, setActionChecks] = useState<Record<string, boolean>>(() =>
    readJson<Record<string, boolean>>(STORAGE_KEYS.actionChecks, {})
  );

  // Saathi Assistant Drawer
  const [saathiOpen, setSaathiOpen] = useState(false);
  const [saathiPrompt, setSaathiPrompt] = useState<string | undefined>(undefined);

  // Sync accessibility classes & language to <html>
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.lang, language);
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.prefs, JSON.stringify(prefs));
    const root = document.documentElement;
    root.classList.toggle("large-text", prefs.largeText);
    root.classList.toggle("high-contrast", prefs.highContrast);
    root.classList.toggle("reduced-motion", prefs.reducedMotion);
  }, [prefs]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savedDocs, JSON.stringify(savedDocs));
    } catch {
      // ignore storage quota
    }
  }, [savedDocs]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.savedSchemes,
      JSON.stringify(savedSchemeIds)
    );
  }, [savedSchemeIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.docChecks, JSON.stringify(docChecks));
  }, [docChecks]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.actionChecks, JSON.stringify(actionChecks));
  }, [actionChecks]);

  // Fetch verified schemes and synthetic sample docs from server
  useEffect(() => {
    void fetch("/api/schemes")
      .then((r) => r.json())
      .then((data: { schemes?: VerifiedScheme[] }) => {
        if (Array.isArray(data.schemes)) setSchemes(data.schemes);
      })
      .catch(() => {});

    void fetch("/api/samples")
      .then((r) => r.json())
      .then((data: { samples?: SampleDocumentItem[] }) => {
        if (Array.isArray(data.samples)) setSamples(data.samples);
      })
      .catch(() => {});
  }, []);

  // Re-localize active synthetic sample automatically when user switches EN/HI/MR
  useEffect(() => {
    if (!activeDoc?.sampleId) return;
    const matched = samples.find((s) => s.id === activeDoc.sampleId);
    if (matched) {
      setActiveDoc((prev) =>
        prev
          ? {
              ...prev,
              title: matched.title[language],
              analysis: matched.offlineAnalyses[language],
            }
          : null
      );
    }
  }, [activeDoc?.sampleId, language, samples]);

  const strings = UI_STRINGS[language];

  const handleOpenSample = useCallback(
    (sample: SampleDocumentItem) => {
      setActiveDoc({
        analysis: sample.offlineAnalyses[language],
        sampleId: sample.id,
        samplePreviewHtml: sample.previewHtml,
        title: sample.title[language],
      });
      setActiveTab("scan");
    },
    [language]
  );

  const handleAnalysisComplete = useCallback(
    (analysis: DocumentAnalysis, thumbnailUrl?: string) => {
      setActiveDoc({
        analysis,
        thumbnailUrl,
        title: analysis.overview.documentType,
      });
      setActiveTab("scan");
    },
    []
  );

  const handleToggleSaveDoc = () => {
    if (!activeDoc) return;
    const docId = activeDoc.analysis.documentId;
    setSavedDocs((prev) => {
      const exists = prev.some((d) => d.id === docId);
      if (exists) return prev.filter((d) => d.id !== docId);
      const nextItem: SavedDocumentRecord = {
        id: docId,
        savedAt: new Date().toISOString(),
        title: activeDoc.title,
        analysis: activeDoc.analysis,
        thumbnailUrl: activeDoc.thumbnailUrl,
        samplePreviewHtml: activeDoc.samplePreviewHtml,
      };
      return [nextItem, ...prev].slice(0, 12);
    });
  };

  const handleToggleSaveScheme = (schemeId: string) => {
    setSavedSchemeIds((prev) =>
      prev.includes(schemeId)
        ? prev.filter((id) => id !== schemeId)
        : [schemeId, ...prev]
    );
  };

  const handleClearAllData = () => {
    setSavedDocs([]);
    setSavedSchemeIds([]);
    setDocChecks({});
    setActionChecks({});
    setActiveDoc(null);
    Object.values(STORAGE_KEYS).forEach((k) => {
      if (k !== STORAGE_KEYS.lang && k !== STORAGE_KEYS.prefs) {
        localStorage.removeItem(k);
      }
    });
  };

  const lastActivity = activeDoc
    ? {
        type: "document" as const,
        title: activeDoc.title,
        doc: {
          id: activeDoc.analysis.documentId,
          savedAt: new Date().toISOString(),
          title: activeDoc.title,
          analysis: activeDoc.analysis,
          thumbnailUrl: activeDoc.thumbnailUrl,
          samplePreviewHtml: activeDoc.samplePreviewHtml,
        },
      }
    : savedDocs[0]
    ? {
        type: "document" as const,
        title: savedDocs[0].title,
        doc: savedDocs[0],
      }
    : selectedSchemeId
    ? {
        type: "scheme" as const,
        title:
          schemes.find((s) => s.id === selectedSchemeId)?.name[language] ??
          selectedSchemeId,
        schemeId: selectedSchemeId,
      }
    : null;

  const activeSchemeObj =
    schemes.find((s) => s.id === selectedSchemeId) ?? null;

  const savedSchemeObjects = schemes.filter((s) =>
    savedSchemeIds.includes(s.id)
  );

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={(tab) => {
        if (tab === "scan" && activeTab === "scan" && activeDoc) {
          setActiveDoc(null);
        }
        setActiveTab(tab);
      }}
      language={language}
      onChangeLanguage={setLanguage}
      onOpenSaathi={() => setSaathiOpen(true)}
      strings={strings}
      isViewingDocAnalysis={Boolean(activeDoc)}
    >
      {activeTab === "home" && (
        <HomeScreen
          language={language}
          strings={strings}
          samples={samples}
          schemes={schemes}
          recentDocs={savedDocs}
          lastActivity={lastActivity}
          onStartScan={() => {
            setActiveDoc(null);
            setActiveTab("scan");
          }}
          onStartUpload={() => {
            setActiveDoc(null);
            setAutoTriggerUpload(true);
            setActiveTab("scan");
          }}
          onOpenSaathi={() => setSaathiOpen(true)}
          onOpenMatcher={() => setMatcherOpen(true)}
          onOpenSchemes={() => {
            setSelectedSchemeId(null);
            setActiveTab("schemes");
          }}
          onOpenFiles={() => {
            setFilesSubTab("checklists");
            setActiveTab("files");
          }}
          onOpenSample={handleOpenSample}
          onOpenSavedDoc={(doc) => {
            setActiveDoc({
              analysis: doc.analysis,
              thumbnailUrl: doc.thumbnailUrl,
              samplePreviewHtml: doc.samplePreviewHtml,
              title: doc.title,
            });
            setActiveTab("scan");
          }}
          onOpenSchemeDetail={(id) => {
            setSelectedSchemeId(id);
            setActiveTab("schemes");
          }}
          onCheckEligibility={(id) => {
            const found = schemes.find((s) => s.id === id);
            if (found) setEligibilityTarget(found);
          }}
        />
      )}

      {activeTab === "schemes" && (
        <SchemesScreen
          language={language}
          strings={strings}
          schemes={schemes}
          selectedSchemeId={selectedSchemeId}
          savedSchemeIds={savedSchemeIds}
          onSelectScheme={setSelectedSchemeId}
          onToggleSaveScheme={handleToggleSaveScheme}
          onStartEligibilityCheck={(s) => setEligibilityTarget(s)}
          onOpenMatcher={() => setMatcherOpen(true)}
          onOpenChecklistForScheme={(sid) => {
            setFocusedChecklistSchemeId(sid);
            setFilesSubTab("checklists");
            setActiveTab("files");
          }}
          onAskSaathiAboutScheme={(s) => {
            setSelectedSchemeId(s.id);
            setSaathiPrompt(
              language === "hi"
                ? `${s.name.hi} के बारे में मुझे क्या मुख्य शर्तें और दस्तावेज़ चाहिए?`
                : language === "mr"
                ? `${s.name.mr} साठी मुख्य अटी आणि कोणती कागदपत्रे लागतात?`
                : `What are the main eligibility rules and documents needed for ${s.name.en}?`
            );
            setSaathiOpen(true);
          }}
        />
      )}

      {activeTab === "scan" &&
        (activeDoc ? (
          <DocumentIntelligenceScreen
            analysis={activeDoc.analysis}
            language={language}
            strings={strings}
            schemes={schemes}
            thumbnailUrl={activeDoc.thumbnailUrl}
            samplePreviewHtml={activeDoc.samplePreviewHtml}
            isSaved={savedDocs.some(
              (d) => d.id === activeDoc.analysis.documentId
            )}
            checkedSteps={actionChecks}
            onToggleStep={(stepId) => {
              const key = `${activeDoc.analysis.documentId}:${stepId}`;
              setActionChecks((prev) => ({ ...prev, [key]: !prev[key] }));
            }}
            onToggleSave={handleToggleSaveDoc}
            onBack={() => setActiveDoc(null)}
            onAskSaathi={(prefill) => {
              if (prefill) setSaathiPrompt(prefill);
              setSaathiOpen(true);
            }}
            onOpenScheme={(sid) => {
              setSelectedSchemeId(sid);
              setActiveTab("schemes");
            }}
          />
        ) : (
          <ScannerScreen
            language={language}
            strings={strings}
            lowBandwidth={prefs.lowBandwidth}
            samples={samples}
            autoTriggerUpload={autoTriggerUpload}
            onConsumeAutoUpload={() => setAutoTriggerUpload(false)}
            onAnalysisComplete={handleAnalysisComplete}
            onOpenSample={handleOpenSample}
          />
        ))}

      {activeTab === "files" && (
        <MyFilesScreen
          language={language}
          strings={strings}
          subTab={filesSubTab}
          onChangeSubTab={setFilesSubTab}
          savedDocs={savedDocs}
          savedSchemes={savedSchemeObjects}
          allSchemes={schemes}
          focusedChecklistSchemeId={focusedChecklistSchemeId}
          docChecks={docChecks}
          onToggleDocCheck={(sid, did) => {
            const key = `${sid}:${did}`;
            setDocChecks((prev) => ({ ...prev, [key]: !prev[key] }));
          }}
          onOpenSavedDoc={(doc) => {
            setActiveDoc({
              analysis: doc.analysis,
              thumbnailUrl: doc.thumbnailUrl,
              samplePreviewHtml: doc.samplePreviewHtml,
              title: doc.title,
            });
            setActiveTab("scan");
          }}
          onDeleteSavedDoc={(id) =>
            setSavedDocs((prev) => prev.filter((d) => d.id !== id))
          }
          onOpenSchemeDetail={(id) => {
            setSelectedSchemeId(id);
            setActiveTab("schemes");
          }}
          onRemoveSavedScheme={handleToggleSaveScheme}
          onIdentifyWithScan={() => {
            setActiveDoc(null);
            setActiveTab("scan");
          }}
          onClearSession={handleClearAllData}
        />
      )}

      {activeTab === "profile" && (
        <ProfileScreen
          language={language}
          onChangeLanguage={setLanguage}
          prefs={prefs}
          onChangePrefs={setPrefs}
          onClearAllData={handleClearAllData}
          strings={strings}
        />
      )}

      {/* Single Scheme Eligibility Modal */}
      {eligibilityTarget && (
        <EligibilityModal
          mode="single"
          scheme={eligibilityTarget}
          language={language}
          strings={strings}
          onClose={() => setEligibilityTarget(null)}
          onOpenChecklist={(sid) => {
            setFocusedChecklistSchemeId(sid);
            setFilesSubTab("checklists");
            setActiveTab("files");
          }}
        />
      )}

      {/* Multi-Scheme Profile Matcher Modal */}
      {matcherOpen && (
        <EligibilityModal
          mode="matcher"
          language={language}
          strings={strings}
          onClose={() => setMatcherOpen(false)}
          onOpenScheme={(sid) => {
            setSelectedSchemeId(sid);
            setActiveTab("schemes");
          }}
          onCheckSingleScheme={(s) => {
            setMatcherOpen(false);
            setEligibilityTarget(s);
          }}
        />
      )}

      {/* Saathi Multilingual Assistant Drawer */}
      <SaathiDrawer
        open={saathiOpen}
        language={language}
        strings={strings}
        activeDocument={activeDoc?.analysis ?? null}
        activeScheme={activeSchemeObj}
        initialPrompt={saathiPrompt}
        onConsumeInitialPrompt={() => setSaathiPrompt(undefined)}
        onClose={() => setSaathiOpen(false)}
        onOpenScheme={(sid) => {
          setSelectedSchemeId(sid);
          setActiveTab("schemes");
        }}
      />
    </AppShell>
  );
};

export default App;
