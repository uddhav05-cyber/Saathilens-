import React from "react";
import {
  BookOpenCheck,
  Camera,
  FolderCheck,
  Home,
  Mic,
  UserRound,
} from "lucide-react";
import type { Language } from "../../shared/types.ts";
import type { UIStrings } from "../i18n.ts";
import { SaathiLogo } from "./SaathiLogo.tsx";

export type AppTab = "home" | "schemes" | "scan" | "files" | "profile";

interface AppShellProps {
  activeTab: AppTab;
  onSelectTab: (tab: AppTab) => void;
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  onOpenSaathi: () => void;
  strings: UIStrings;
  isViewingDocAnalysis: boolean;
  children: React.ReactNode;
}

const LANG_OPTIONS: Array<{ code: Language; short: string; label: string }> = [
  { code: "en", short: "EN", label: "English" },
  { code: "hi", short: "हिं", label: "हिन्दी" },
  { code: "mr", short: "मर", label: "मराठी" },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onSelectTab,
  language,
  onChangeLanguage,
  onOpenSaathi,
  strings,
  isViewingDocAnalysis,
  children,
}) => {
  const desktopNavItems: Array<{
    id: AppTab;
    label: string;
    icon: React.ReactNode;
  }> = [
    { id: "home", label: strings.nav.home, icon: <Home className="w-5 h-5" /> },
    {
      id: "schemes",
      label: strings.nav.schemes,
      icon: <BookOpenCheck className="w-5 h-5" />,
    },
    { id: "scan", label: strings.nav.scan, icon: <Camera className="w-5 h-5" /> },
    {
      id: "files",
      label: strings.nav.files,
      icon: <FolderCheck className="w-5 h-5" />,
    },
    {
      id: "profile",
      label: strings.nav.profile,
      icon: <UserRound className="w-5 h-5" />,
    },
  ];

  // Hide floating Ask Saathi button on active live camera scanner screen so it never overlaps shutter controls
  const showMobileSaathiFab = activeTab !== "scan" || isViewingDocAnalysis;

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 md:shrink-0 md:sticky md:top-0 md:h-screen bg-[var(--surface)] border-r border-[var(--border)] px-5 py-6 justify-between">
        <div>
          <button
            type="button"
            onClick={() => onSelectTab("home")}
            className="flex items-center gap-3 text-left w-full rounded-xl p-1.5 hover:bg-[var(--bg)] transition-colors"
          >
            <SaathiLogo size={38} />
            <div>
              <div className="text-lg font-semibold tracking-tight leading-tight text-[var(--text)]">
                {strings.appName}
              </div>
              <div className="text-xs text-[var(--muted)]">{strings.header.guestMode}</div>
            </div>
          </button>

          <nav className="mt-7 space-y-1.5" aria-label="Primary navigation">
            {desktopNavItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={`w-full touch-target flex items-center gap-3 px-3.5 py-3 rounded-xl text-[15px] font-medium transition-colors ${
                    isActive
                      ? "bg-[var(--mint)] text-[var(--primary-dark)] font-semibold"
                      : item.id === "scan"
                      ? "bg-[var(--primary)] text-white hover:bg-[var(--primary-dark)]"
                      : "text-[var(--text)] hover:bg-[var(--bg)]"
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="mt-6 pt-5 border-t border-[var(--border)]">
            <button
              type="button"
              onClick={onOpenSaathi}
              className="w-full touch-target flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl bg-[var(--mint)] text-[var(--primary-dark)] border border-[#BFE0D0] font-semibold hover:bg-[#D5ECDF] transition-colors"
            >
              <Mic className="w-5 h-5 text-[var(--primary)]" />
              <span>{strings.header.askSaathi}</span>
            </button>
          </div>
        </div>

        <div className="pt-4 border-t border-[var(--border)]">
          <div className="text-xs font-medium text-[var(--muted)] mb-2">
            {strings.profile.languageTitle}
          </div>
          <div
            className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[var(--bg)] border border-[var(--border)]"
            role="group"
            aria-label={strings.profile.languageTitle}
          >
            {LANG_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => onChangeLanguage(opt.code)}
                aria-pressed={language === opt.code}
                className={`py-2 px-1 rounded-lg text-sm font-semibold transition-colors ${
                  language === opt.code
                    ? "bg-[var(--primary)] text-white"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {opt.short}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Compact Mobile Top Header */}
        <header className="md:hidden sticky top-0 z-30 bg-[var(--surface)]/95 backdrop-blur-sm border-b border-[var(--border)] px-4 py-2.5 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectTab("home")}
            className="flex items-center gap-2.5 text-left min-w-0"
          >
            <SaathiLogo size={32} />
            <div className="min-w-0">
              <div className="text-base font-semibold leading-tight truncate text-[var(--text)]">
                {strings.appName}
              </div>
              <div className="text-[11px] text-[var(--muted)] leading-tight truncate">
                {strings.header.guestMode}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="flex items-center p-0.5 rounded-lg bg-[var(--bg)] border border-[var(--border)]"
              role="group"
              aria-label={strings.profile.languageTitle}
            >
              {LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => onChangeLanguage(opt.code)}
                  aria-pressed={language === opt.code}
                  className={`min-h-[34px] px-2.5 rounded-md text-xs font-semibold transition-colors ${
                    language === opt.code
                      ? "bg-[var(--primary)] text-white"
                      : "text-[var(--muted)]"
                  }`}
                >
                  {opt.short}
                </button>
              ))}
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 pb-28 md:pb-12">
          {children}
        </main>
      </div>

      {/* Accessible Persistent Voice Assistant Trigger (Mobile) */}
      {showMobileSaathiFab && (
        <button
          type="button"
          onClick={onOpenSaathi}
          aria-label={strings.header.askSaathi}
          className="md:hidden fixed right-4 bottom-[86px] z-30 touch-target flex items-center gap-2 px-4 py-3 rounded-full bg-[var(--primary-dark)] text-white shadow-md border border-white/15 hover:bg-[var(--primary)] transition-colors"
        >
          <Mic className="w-5 h-5" />
          <span className="text-sm font-semibold">{strings.header.askSaathi}</span>
        </button>
      )}

      {/* Mobile 5-Destination Bottom Navigation */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--surface)] border-t border-[var(--border)] px-1 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] grid grid-cols-5 items-end"
      >
        <MobileNavItem
          active={activeTab === "home"}
          label={strings.nav.home}
          icon={<Home className="w-5 h-5" />}
          onClick={() => onSelectTab("home")}
        />
        <MobileNavItem
          active={activeTab === "schemes"}
          label={strings.nav.schemes}
          icon={<BookOpenCheck className="w-5 h-5" />}
          onClick={() => onSelectTab("schemes")}
        />

        {/* Prominent Central Scan Action */}
        <div className="flex flex-col items-center justify-end">
          <button
            type="button"
            onClick={() => onSelectTab("scan")}
            aria-current={activeTab === "scan" ? "page" : undefined}
            className={`-mt-5 flex flex-col items-center justify-center w-14 h-14 rounded-2xl shadow-sm border-2 transition-colors ${
              activeTab === "scan"
                ? "bg-[var(--primary-dark)] text-white border-[var(--mint)]"
                : "bg-[var(--primary)] text-white border-[var(--surface)]"
            }`}
          >
            <Camera className="w-6 h-6" />
          </button>
          <span
            className={`mt-1 text-[11px] leading-tight font-semibold ${
              activeTab === "scan" ? "text-[var(--primary)]" : "text-[var(--muted)]"
            }`}
          >
            {strings.nav.scan}
          </span>
        </div>

        <MobileNavItem
          active={activeTab === "files"}
          label={strings.nav.files}
          icon={<FolderCheck className="w-5 h-5" />}
          onClick={() => onSelectTab("files")}
        />
        <MobileNavItem
          active={activeTab === "profile"}
          label={strings.nav.profile}
          icon={<UserRound className="w-5 h-5" />}
          onClick={() => onSelectTab("profile")}
        />
      </nav>
    </div>
  );
};

interface MobileNavItemProps {
  active: boolean;
  label: string;
  icon: React.ReactNode;
  onClick: () => void;
}

const MobileNavItem: React.FC<MobileNavItemProps> = ({
  active,
  label,
  icon,
  onClick,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-current={active ? "page" : undefined}
    className={`min-h-[48px] flex flex-col items-center justify-center gap-1 px-1 py-1 rounded-xl transition-colors ${
      active
        ? "text-[var(--primary)] font-semibold"
        : "text-[var(--muted)] font-medium"
    }`}
  >
    <span
      className={`p-1 rounded-lg ${active ? "bg-[var(--mint)] text-[var(--primary-dark)]" : ""}`}
    >
      {icon}
    </span>
    <span className="text-[11px] leading-tight truncate max-w-full">{label}</span>
  </button>
);
