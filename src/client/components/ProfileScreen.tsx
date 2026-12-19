import React, { useState } from "react";
import {
  CheckCircle2,
  Eye,
  Languages,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Trash2,
  Type,
  Wifi,
} from "lucide-react";
import type { Language } from "../../shared/types.ts";
import type { UIStrings } from "../i18n.ts";

export interface AccessibilityPrefs {
  largeText: boolean;
  highContrast: boolean;
  reducedMotion: boolean;
  lowBandwidth: boolean;
}

interface ProfileScreenProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  prefs: AccessibilityPrefs;
  onChangePrefs: (next: AccessibilityPrefs) => void;
  onClearAllData: () => void;
  strings: UIStrings;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  language,
  onChangeLanguage,
  prefs,
  onChangePrefs,
  onClearAllData,
  strings,
}) => {
  const [cleared, setCleared] = useState(false);

  const togglePref = (key: keyof AccessibilityPrefs) => {
    onChangePrefs({ ...prefs, [key]: !prefs[key] });
  };

  const handleClear = () => {
    onClearAllData();
    setCleared(true);
    window.setTimeout(() => setCleared(false), 3000);
  };

  return (
    <div className="space-y-6 animate-enter max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text)]">
          {strings.profile.title}
        </h1>
      </div>

      {/* Guest Session Card */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-2">
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--primary-dark)] bg-[var(--mint)] px-3 py-1 rounded-lg">
          {strings.profile.guestBadge}
        </div>
        <p className="text-sm text-[var(--muted)] leading-relaxed pt-1">
          {strings.profile.guestDesc}
        </p>
      </section>

      {/* Language Selector */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
        <div className="flex items-center gap-2 font-semibold text-base text-[var(--text)]">
          <Languages className="w-5 h-5 text-[var(--primary)]" />
          <h2>{strings.profile.languageTitle}</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {[
            { code: "en" as const, label: "English", sub: "English UI & Voice" },
            { code: "hi" as const, label: "हिन्दी", sub: "सरल हिंदी" },
            { code: "mr" as const, label: "मराठी", sub: "सोपी मराठी" },
          ].map((opt) => (
            <button
              key={opt.code}
              type="button"
              onClick={() => onChangeLanguage(opt.code)}
              aria-pressed={language === opt.code}
              className={`touch-target p-3.5 rounded-xl border text-left transition-colors ${
                language === opt.code
                  ? "bg-[var(--mint)] border-[var(--primary)] text-[var(--primary-dark)]"
                  : "bg-[var(--bg)] border-[var(--border)] text-[var(--text)] hover:border-[var(--primary)]"
              }`}
            >
              <div className="font-semibold text-base">{opt.label}</div>
              <div className="text-xs text-[var(--muted)]">{opt.sub}</div>
            </button>
          ))}
        </div>
      </section>

      {/* Accessibility & Low-Bandwidth Controls */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-3">
        <h2 className="font-semibold text-base text-[var(--text)]">
          {strings.profile.accessibilityTitle}
        </h2>

        <div className="divide-y divide-[var(--border)]">
          <ToggleRow
            icon={<Type className="w-5 h-5 text-[var(--primary)]" />}
            label={strings.profile.largeText}
            desc={strings.profile.largeTextDesc}
            checked={prefs.largeText}
            onToggle={() => togglePref("largeText")}
          />
          <ToggleRow
            icon={<Eye className="w-5 h-5 text-[var(--primary)]" />}
            label={strings.profile.highContrast}
            desc={strings.profile.highContrastDesc}
            checked={prefs.highContrast}
            onToggle={() => togglePref("highContrast")}
          />
          <ToggleRow
            icon={<Sparkles className="w-5 h-5 text-[var(--primary)]" />}
            label={strings.profile.reducedMotion}
            desc={strings.profile.reducedMotionDesc}
            checked={prefs.reducedMotion}
            onToggle={() => togglePref("reducedMotion")}
          />
          <ToggleRow
            icon={<Wifi className="w-5 h-5 text-[var(--primary)]" />}
            label={strings.profile.lowBandwidth}
            desc={strings.profile.lowBandwidthDesc}
            checked={prefs.lowBandwidth}
            onToggle={() => togglePref("lowBandwidth")}
          />
        </div>
      </section>

      {/* Privacy & Data Safeguards */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 font-semibold text-base text-[var(--text)]">
          <ShieldCheck className="w-5 h-5 text-[var(--primary)]" />
          <h2>{strings.profile.privacyTitle}</h2>
        </div>

        <ul className="space-y-2 text-sm text-[var(--muted)] list-disc pl-5">
          {strings.profile.privacyItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <div className="pt-1 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleClear}
            className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FEF3F2] border border-[#FECDCA] text-[var(--error)] text-sm font-semibold"
          >
            <Trash2 className="w-4 h-4" />
            <span>{strings.profile.clearAllData}</span>
          </button>
          {cleared && (
            <span className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--success)]">
              <CheckCircle2 className="w-4 h-4" />
              <span>{strings.profile.clearedConfirm}</span>
            </span>
          )}
        </div>
      </section>

      {/* Independent Assistant Notice */}
      <section className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 flex items-start gap-3">
        <ShieldAlert className="w-5 h-5 text-[var(--muted)] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <h2 className="text-sm font-semibold text-[var(--text)]">
            {strings.profile.disclaimerTitle}
          </h2>
          <p className="text-sm text-[var(--muted)] leading-relaxed">
            {strings.profile.disclaimerBody}
          </p>
        </div>
      </section>
    </div>
  );
};

const ToggleRow: React.FC<{
  icon: React.ReactNode;
  label: string;
  desc: string;
  checked: boolean;
  onToggle: () => void;
}> = ({ icon, label, desc, checked, onToggle }) => (
  <div className="py-3.5 flex items-center justify-between gap-4">
    <div className="flex items-start gap-3">
      <div className="mt-0.5 shrink-0">{icon}</div>
      <div>
        <div className="font-medium text-sm text-[var(--text)]">{label}</div>
        <div className="text-xs text-[var(--muted)] mt-0.5">{desc}</div>
      </div>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`shrink-0 w-12 h-7 rounded-full transition-colors p-0.5 ${
        checked ? "bg-[var(--primary)]" : "bg-[var(--border)]"
      }`}
    >
      <span
        className={`block w-6 h-6 rounded-full bg-white transition-transform ${
          checked ? "translate-x-5" : "translate-x-0"
        }`}
      />
    </button>
  </div>
);
