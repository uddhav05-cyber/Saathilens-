import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Camera,
  CheckCircle2,
  FileText,
  FlipHorizontal,
  Loader2,
  Plus,
  RotateCw,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import type {
  DocumentAnalysis,
  Language,
  SampleDocumentItem,
} from "../../shared/types.ts";
import type { UIStrings } from "../i18n.ts";
import {
  analyzeCanvasQuality,
  processUploadedFile,
  rotateQueuedImage,
} from "../utils/imageQuality.ts";
import type { ImageQualityReport, QueuedPage } from "../utils/imageQuality.ts";

interface ScannerScreenProps {
  language: Language;
  strings: UIStrings;
  lowBandwidth: boolean;
  samples: SampleDocumentItem[];
  autoTriggerUpload?: boolean;
  onConsumeAutoUpload?: () => void;
  onAnalysisComplete: (
    analysis: DocumentAnalysis,
    thumbnailUrl?: string
  ) => void;
  onOpenSample: (sample: SampleDocumentItem) => void;
}

export const ScannerScreen: React.FC<ScannerScreenProps> = ({
  language,
  strings,
  lowBandwidth,
  samples,
  autoTriggerUpload,
  onConsumeAutoUpload,
  onAnalysisComplete,
  onOpenSample,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const analyzeAbortRef = useRef<AbortController | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);

  const [pages, setPages] = useState<QueuedPage[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [fileError, setFileError] = useState<string | null>(null);

  const [consentChecked, setConsentChecked] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [offlinePrompt, setOfflinePrompt] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(
    async (mode: "environment" | "user" = facingMode) => {
      setCameraError(null);
      stopCamera();
      if (!navigator.mediaDevices?.getUserMedia) {
        setCameraError(strings.scanner.cameraDenied);
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1600 },
            height: { ideal: 1200 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraActive(true);
      } catch {
        setCameraError(strings.scanner.cameraDenied);
        setCameraActive(false);
      }
    },
    [facingMode, stopCamera, strings.scanner.cameraDenied]
  );

  useEffect(() => {
    return () => {
      stopCamera();
      analyzeAbortRef.current?.abort();
    };
  }, [stopCamera]);

  useEffect(() => {
    if (autoTriggerUpload) {
      onConsumeAutoUpload?.();
      fileInputRef.current?.click();
    }
  }, [autoTriggerUpload, onConsumeAutoUpload]);

  // Sequential non-percentage stage stepper while request runs
  useEffect(() => {
    if (!analyzing) return;
    setStageIndex(0);
    const interval = window.setInterval(() => {
      setStageIndex((prev) =>
        prev < strings.scanner.stages.length - 1 ? prev + 1 : prev
      );
    }, 1800);
    return () => window.clearInterval(interval);
  }, [analyzing, strings.scanner.stages.length]);

  const handleCapturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const maxDim = lowBandwidth ? 1024 : 1600;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(video.videoWidth * scale);
    canvas.height = Math.round(video.videoHeight * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const quality = analyzeCanvasQuality(canvas);
    const dataUrl = canvas.toDataURL("image/jpeg", lowBandwidth ? 0.68 : 0.84);

    const newPage: QueuedPage = {
      id: `cam-${Date.now()}`,
      fileName: `Captured Page ${pages.length + 1}.jpg`,
      mimeType: "image/jpeg",
      dataBase64: dataUrl,
      previewUrl: dataUrl,
      quality,
    };

    setPages((prev) => {
      const next = [...prev, newPage].slice(0, 5);
      setActiveIndex(next.length - 1);
      return next;
    });
    setFileError(null);
    setOfflinePrompt(null);
    stopCamera();
  };

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = "";
    if (!files.length) return;

    setFileError(null);
    setOfflinePrompt(null);

    const added: QueuedPage[] = [];
    for (const file of files.slice(0, 5 - pages.length)) {
      try {
        const processed = await processUploadedFile(file, lowBandwidth);
        added.push(processed);
      } catch {
        setFileError(strings.scanner.unsupportedFile);
      }
    }

    if (added.length > 0) {
      stopCamera();
      setPages((prev) => {
        const next = [...prev, ...added].slice(0, 5);
        setActiveIndex(next.length - 1);
        return next;
      });
    }
  };

  const handleRotateActive = async () => {
    const target = pages[activeIndex];
    if (!target || target.mimeType === "application/pdf") return;
    const rotated = await rotateQueuedImage(target, 90);
    setPages((prev) => prev.map((p, idx) => (idx === activeIndex ? rotated : p)));
  };

  const handleRemoveActive = () => {
    setPages((prev) => {
      const next = prev.filter((_, idx) => idx !== activeIndex);
      setActiveIndex(Math.max(0, next.length - 1));
      return next;
    });
  };

  const handleSwitchCamera = async () => {
    const nextMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(nextMode);
    if (cameraActive) {
      await startCamera(nextMode);
    }
  };

  const handleAnalyze = async () => {
    if (pages.length === 0 || !consentChecked || analyzing) return;

    setAnalyzing(true);
    setFileError(null);
    setOfflinePrompt(null);

    const controller = new AbortController();
    analyzeAbortRef.current = controller;

    try {
      const res = await fetch("/api/documents/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          language,
          consentAccepted: true,
          pages: pages.map((p) => ({
            mimeType: p.mimeType,
            dataBase64: p.dataBase64,
            fileName: p.fileName,
          })),
        }),
      });

      const payload = (await res.json()) as {
        analysis?: DocumentAnalysis;
        error?: string;
        code?: string;
      };

      if (!res.ok || !payload.analysis) {
        if (
          res.status === 503 ||
          res.status === 429 ||
          payload.code === "API_KEY_MISSING" ||
          payload.code === "QUOTA_EXCEEDED"
        ) {
          setOfflinePrompt(payload.error ?? strings.scanner.offlineFallbackDesc);
        } else {
          setFileError(payload.error ?? "Could not analyze document.");
        }
        return;
      }

      const firstThumb = pages.find((p) => p.previewUrl)?.previewUrl;
      onAnalysisComplete(payload.analysis, firstThumb);
    } catch (err) {
      if ((err as Error)?.name === "AbortError") return;
      setOfflinePrompt(strings.scanner.offlineFallbackDesc);
    } finally {
      setAnalyzing(false);
    }
  };

  const activePage = pages[activeIndex] ?? null;

  const renderQualityBanner = (q: ImageQualityReport | null) => {
    if (!q) return null;
    if (q.status === "good") {
      return (
        <div className="flex items-center gap-2 text-sm text-[var(--success)] bg-[#ECFDF3] border border-[#ABEFC6] rounded-xl px-3.5 py-2.5">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{strings.scanner.qualityGood}</span>
        </div>
      );
    }

    const msgMap: Record<Exclude<ImageQualityReport["status"], "good">, string> = {
      blurry: strings.scanner.qualityBlurry,
      dark: strings.scanner.qualityDark,
      bright: strings.scanner.qualityBright,
      small: strings.scanner.qualitySmall,
    };

    return (
      <div className="flex items-center gap-2 text-sm text-[var(--warning)] bg-[#FEF3C7] border border-[#FDE68A] rounded-xl px-3.5 py-2.5">
        <AlertTriangle className="w-4 h-4 shrink-0" />
        <span>{msgMap[q.status]}</span>
      </div>
    );
  };

  return (
    <div className="space-y-5 animate-enter">
      <div>
        <h1 className="text-2xl font-semibold text-[var(--text)]">
          {strings.scanner.title}
        </h1>
        <p className="text-[15px] text-[var(--muted)] mt-1">
          {strings.scanner.subtitle}
        </p>
      </div>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        multiple
        onChange={handleFilesSelected}
        className="hidden"
      />

      {fileError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 bg-[#FEF3F2] border border-[#FECDCA] text-[var(--error)] rounded-xl p-3.5 text-sm"
        >
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{fileError}</span>
        </div>
      )}

      {/* Stage 1: Camera / Initial Picker when no pages OR adding via camera */}
      {(pages.length === 0 || cameraActive) && (
        <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl overflow-hidden">
          <div className="relative bg-[#0E1915] min-h-[300px] sm:min-h-[380px] flex flex-col items-center justify-center p-4">
            <video
              ref={videoRef}
              playsInline
              muted
              autoPlay
              className={`w-full max-h-[420px] object-contain rounded-xl ${
                cameraActive ? "block" : "hidden"
              }`}
            />

            {cameraActive && (
              <>
                {/* Alignment Frame Overlay */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-6 sm:inset-10 border-2 border-dashed border-white/65 rounded-xl"
                />
                <div className="mt-4 flex flex-wrap items-center justify-center gap-3 z-10">
                  <button
                    type="button"
                    onClick={handleCapturePhoto}
                    className="touch-target inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-semibold"
                  >
                    <Camera className="w-5 h-5" />
                    <span>{strings.scanner.captureBtn}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSwitchCamera}
                    className="touch-target inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white font-medium"
                  >
                    <FlipHorizontal className="w-4 h-4" />
                    <span>{strings.scanner.switchCamera}</span>
                  </button>
                  <button
                    type="button"
                    onClick={stopCamera}
                    aria-label="Close camera"
                    className="touch-target inline-flex items-center justify-center px-3.5 py-3 rounded-xl bg-white/15 hover:bg-white/25 text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </>
            )}

            {!cameraActive && (
              <div className="text-center max-w-md space-y-4 py-6 px-3 text-white">
                <div className="w-14 h-14 mx-auto rounded-2xl bg-[var(--primary)] flex items-center justify-center">
                  <Camera className="w-7 h-7 text-white" />
                </div>

                {cameraError ? (
                  <div className="space-y-1.5">
                    <div className="font-semibold text-base text-[#FDE68A]">
                      {cameraError}
                    </div>
                    <p className="text-sm text-white/80">
                      {strings.scanner.cameraDeniedDesc}
                    </p>
                  </div>
                ) : (
                  <p className="text-sm text-white/85 leading-relaxed">
                    {strings.scanner.subtitle}
                  </p>
                )}

                <div className="flex flex-wrap justify-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => startCamera(facingMode)}
                    className="touch-target inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[#19725B] text-white font-semibold"
                  >
                    <Camera className="w-5 h-5" />
                    <span>{strings.scanner.startCamera}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="touch-target inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-[var(--primary-dark)] hover:bg-[var(--mint)] font-semibold"
                  >
                    <Upload className="w-5 h-5" />
                    <span>{strings.scanner.uploadBtn}</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stage 2: Preview, Multi-Page Queue, Quality Check, Consent & Analyze */}
      {pages.length > 0 && !cameraActive && activePage && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Left: Active Page Preview + Controls */}
          <div className="lg:col-span-7 bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-4 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-semibold text-[var(--text)] tabular-nums">
                {pages.length} {strings.scanner.pagesQueued}
              </span>
              <div className="flex flex-wrap gap-2">
                {pages.length < 5 && (
                  <>
                    <button
                      type="button"
                      onClick={() => startCamera(facingMode)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm font-medium hover:bg-[var(--mint)]"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{strings.scanner.addPageBtn}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[var(--bg)] border border-[var(--border)] text-sm font-medium hover:bg-[var(--mint)]"
                    >
                      <Upload className="w-4 h-4" />
                      <span>{strings.scanner.uploadBtn}</span>
                    </button>
                  </>
                )}
              </div>
            </div>

            {activePage.mimeType === "application/pdf" ? (
              <div className="min-h-[240px] rounded-xl bg-[var(--bg)] border border-[var(--border)] flex flex-col items-center justify-center p-6 text-center gap-2">
                <FileText className="w-12 h-12 text-[var(--primary)]" />
                <div className="font-semibold text-[var(--text)] break-all">
                  {activePage.fileName}
                </div>
                <div className="text-xs text-[var(--muted)]">PDF Document Ready</div>
              </div>
            ) : (
              <div className="rounded-xl bg-[#101A16] overflow-hidden flex items-center justify-center max-h-[380px]">
                <img
                  src={activePage.previewUrl}
                  alt={activePage.fileName}
                  className="max-h-[360px] w-auto object-contain"
                />
              </div>
            )}

            {renderQualityBanner(activePage.quality)}

            {/* Page Controls */}
            <div className="flex flex-wrap gap-2.5">
              {activePage.mimeType !== "application/pdf" && (
                <button
                  type="button"
                  onClick={handleRotateActive}
                  className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:bg-[var(--mint)] text-sm font-semibold"
                >
                  <RotateCw className="w-4 h-4" />
                  <span>{strings.scanner.rotateBtn}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleRemoveActive}
                className="touch-target inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#FEF3F2] border border-[#FECDCA] text-[var(--error)] text-sm font-semibold"
              >
                <Trash2 className="w-4 h-4" />
                <span>{strings.scanner.retakeBtn}</span>
              </button>
            </div>

            {/* Multi-page thumbnail strip */}
            {pages.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pt-1">
                {pages.map((p, idx) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActiveIndex(idx)}
                    className={`shrink-0 px-3 py-2 rounded-lg border text-xs font-semibold ${
                      idx === activeIndex
                        ? "bg-[var(--mint)] border-[var(--primary)] text-[var(--primary-dark)]"
                        : "bg-[var(--bg)] border-[var(--border)] text-[var(--muted)]"
                    }`}
                  >
                    Page {idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Right: Consent + Processing + Analyze */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-5 space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-[var(--mint)] text-[var(--primary)] shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="font-semibold text-base text-[var(--text)]">
                    {strings.scanner.consentTitle}
                  </h2>
                  <p className="text-sm text-[var(--muted)] mt-1 leading-relaxed">
                    {strings.scanner.consentBody}
                  </p>
                </div>
              </div>

              <label className="flex items-start gap-3 p-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="mt-1 w-5 h-5 accent-[var(--primary)] shrink-0"
                />
                <span className="text-sm font-medium text-[var(--text)] leading-snug">
                  {strings.scanner.consentCheckbox}
                </span>
              </label>

              {!analyzing ? (
                <button
                  type="button"
                  disabled={!consentChecked}
                  onClick={handleAnalyze}
                  className={`w-full touch-target py-3.5 px-5 rounded-xl font-semibold text-base transition-colors ${
                    consentChecked
                      ? "bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white"
                      : "bg-[var(--border)] text-[var(--muted)] cursor-not-allowed"
                  }`}
                >
                  {strings.scanner.analyzeBtn}
                </button>
              ) : (
                <div className="space-y-3 p-4 rounded-xl bg-[var(--mint)]/70 border border-[#C3DFCF]">
                  {strings.scanner.stages.map((label, idx) => {
                    const done = idx < stageIndex;
                    const active = idx === stageIndex;
                    return (
                      <div key={label} className="flex items-center gap-2.5 text-sm">
                        {done ? (
                          <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0" />
                        ) : active ? (
                          <Loader2 className="w-4 h-4 text-[var(--primary)] animate-spin shrink-0" />
                        ) : (
                          <span className="w-4 h-4 rounded-full border border-[var(--muted)]/40 shrink-0" />
                        )}
                        <span
                          className={
                            active
                              ? "font-semibold text-[var(--primary-dark)]"
                              : done
                              ? "text-[var(--text)]"
                              : "text-[var(--muted)]"
                          }
                        >
                          {label}
                        </span>
                      </div>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => {
                      analyzeAbortRef.current?.abort();
                      setAnalyzing(false);
                    }}
                    className="w-full py-2 rounded-lg bg-[var(--surface)] border border-[var(--border)] text-sm font-medium text-[var(--text)]"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>

            {offlinePrompt && (
              <div
                role="status"
                className="bg-[#FEF3C7] border border-[#FDE68A] rounded-2xl p-4 space-y-3"
              >
                <div className="font-semibold text-sm text-[var(--warning)]">
                  {strings.scanner.offlineFallbackTitle}
                </div>
                <p className="text-sm text-[#7A4300] leading-relaxed">
                  {offlinePrompt}
                </p>
                {samples[0] && (
                  <button
                    type="button"
                    onClick={() => onOpenSample(samples[0])}
                    className="touch-target w-full py-2.5 px-4 rounded-xl bg-[var(--accent)] text-white font-semibold text-sm hover:opacity-95"
                  >
                    {strings.scanner.useOfflineSampleBtn}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Synthetic Demo Samples quick access */}
      <section className="pt-2">
        <div className="text-sm font-semibold text-[var(--muted)] mb-2.5">
          {strings.scanner.trySampleBtn}
        </div>
        <div className="flex flex-wrap gap-2">
          {samples.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => onOpenSample(s)}
              className="touch-target px-3.5 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] hover:border-[var(--primary)] text-sm font-medium text-[var(--text)]"
            >
              {s.title[language]}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
