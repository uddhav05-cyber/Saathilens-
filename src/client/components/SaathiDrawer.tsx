import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Loader2,
  Mic,
  MicOff,
  Radio,
  Send,
  Square,
  Volume2,
  X,
} from "lucide-react";
import type {
  AssistantChatResponse,
  AssistantCitation,
  DocumentAnalysis,
  Language,
  VerifiedScheme,
} from "../../shared/types.ts";
import type { UIStrings } from "../i18n.ts";
import { useSpeechPlayback } from "../utils/audio.ts";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  citations?: AssistantCitation[];
  suggestedSchemeIds?: string[];
  handoffRecommended?: boolean;
  mode?: "live_ai" | "offline_fallback";
}

interface SaathiDrawerProps {
  open: boolean;
  language: Language;
  strings: UIStrings;
  activeDocument: DocumentAnalysis | null;
  activeScheme: VerifiedScheme | null;
  initialPrompt?: string;
  onConsumeInitialPrompt?: () => void;
  onClose: () => void;
  onOpenScheme: (schemeId: string) => void;
}

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

export const SaathiDrawer: React.FC<SaathiDrawerProps> = ({
  open,
  language,
  strings,
  activeDocument,
  activeScheme,
  initialPrompt,
  onConsumeInitialPrompt,
  onClose,
  onOpenScheme,
}) => {
  const speech = useSpeechPlayback();
  const [modeTab, setModeTab] = useState<"chat" | "live">("chat");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [expandedCiteId, setExpandedCiteId] = useState<string | null>(null);

  // Live voice WebSocket state
  const [liveStatus, setLiveStatus] = useState<
    "idle" | "connecting" | "connected" | "error"
  >("idle");
  const [liveStatusText, setLiveStatusText] = useState<string | null>(null);
  const [liveTranscripts, setLiveTranscripts] = useState<
    Array<{ id: string; role: "user" | "assistant"; text: string }>
  >([]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // Live WebSocket audio refs
  const liveWsRef = useRef<WebSocket | null>(null);
  const captureCtxRef = useRef<AudioContext | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const nextPlayTimeRef = useRef<number>(0);

  useEffect(() => {
    if (open && initialPrompt) {
      setModeTab("chat");
      setInputText(initialPrompt);
      onConsumeInitialPrompt?.();
    }
  }, [initialPrompt, onConsumeInitialPrompt, open]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, liveTranscripts]);

  const stopLiveVoice = useCallback(() => {
    if (liveWsRef.current) {
      try {
        liveWsRef.current.close(1000);
      } catch {
        // ignore
      }
      liveWsRef.current = null;
    }
    if (captureCtxRef.current) {
      void captureCtxRef.current.close();
      captureCtxRef.current = null;
    }
    if (playbackCtxRef.current) {
      void playbackCtxRef.current.close();
      playbackCtxRef.current = null;
    }
    setLiveStatus("idle");
  }, []);

  useEffect(() => {
    if (!open) {
      speech.stop();
      stopLiveVoice();
    }
  }, [open, speech, stopLiveVoice]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose, open]);

  const sendChatMessage = async (textOverride?: string) => {
    const query = (textOverride ?? inputText).trim();
    if (!query || sending) return;

    setInputText("");
    setMicError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: query,
    };
    setMessages((prev) => [...prev, userMsg]);
    setSending(true);

    try {
      const res = await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          language,
          message: query,
          activeDocumentSummary: activeDocument
            ? {
                documentType: activeDocument.overview.documentType,
                issuingAuthority: activeDocument.overview.issuingAuthority,
                plainExplanation: activeDocument.plainExplanation,
                relatedSchemeIds: activeDocument.relatedSchemeIds,
              }
            : null,
          activeSchemeId: activeScheme?.id ?? null,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.text,
          })),
        }),
      });

      if (!res.ok) {
        throw new Error("Assistant unavailable");
      }

      const data = (await res.json()) as AssistantChatResponse;
      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text: data.reply,
        citations: data.citations,
        suggestedSchemeIds: data.suggestedSchemeIds,
        handoffRecommended: data.handoffRecommended,
        mode: data.mode,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: "assistant",
          text: "Saathi could not respond right now. Please try again in a moment.",
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const startBrowserSpeechFallback = () => {
    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const Rec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!Rec) {
      setMicError(strings.saathi.micDenied);
      return;
    }

    const rec = new Rec();
    rec.lang = language === "hi" ? "hi-IN" : language === "mr" ? "mr-IN" : "en-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onresult = (ev) => {
      const spoken = ev.results?.[0]?.[0]?.transcript ?? "";
      if (spoken) {
        setInputText((prev) => (prev ? `${prev} ${spoken}` : spoken));
      }
    };
    rec.onerror = () => {
      setMicError(strings.saathi.micDenied);
      setRecording(false);
    };
    rec.onend = () => {
      setRecording(false);
    };

    recognitionRef.current = rec;
    setRecording(true);
    rec.start();
  };

  const togglePushToTalk = async () => {
    setMicError(null);

    if (recording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
        mediaRecorderRef.current.stop();
      }
      if (recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
      }
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      startBrowserSpeechFallback();
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const recorder = new MediaRecorder(stream, { mimeType });
      recordedChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) recordedChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        for (const t of stream.getTracks()) t.stop();
        const blob = new Blob(recordedChunksRef.current, { type: mimeType });
        if (blob.size < 400) return;

        setTranscribing(true);
        try {
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result ?? ""));
            reader.onerror = () => reject(new Error("Read error"));
            reader.readAsDataURL(blob);
          });

          const res = await fetch("/api/transcribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              language,
              mimeType: mimeType === "audio/mp4" ? "audio/mp4" : "audio/webm",
              dataBase64: base64,
            }),
          });

          if (res.ok) {
            const payload = (await res.json()) as { transcript?: string };
            if (payload.transcript) {
              setInputText((prev) =>
                prev ? `${prev} ${payload.transcript}` : payload.transcript ?? ""
              );
            }
          } else {
            // If server key unavailable, inform cleanly and offer typing
            const errBody = (await res.json()) as { error?: string };
            setMicError(errBody.error ?? strings.saathi.micDenied);
          }
        } catch {
          setMicError(strings.saathi.micDenied);
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      startBrowserSpeechFallback();
    }
  };

  const startLiveVoice = async () => {
    stopLiveVoice();
    setLiveStatus("connecting");
    setLiveStatusText(strings.saathi.liveConnecting);

    try {
      const micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 16000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      const protocol = window.location.protocol === "https:" ? "wss" : "ws";
      const ws = new WebSocket(`${protocol}://${window.location.host}/live?lang=${language}`);
      ws.binaryType = "arraybuffer";
      liveWsRef.current = ws;

      const playbackCtx = new AudioContext({ sampleRate: 24000 });
      playbackCtxRef.current = playbackCtx;
      nextPlayTimeRef.current = playbackCtx.currentTime;

      ws.onmessage = (ev) => {
        if (ev.data instanceof ArrayBuffer) {
          const int16 = new Int16Array(ev.data);
          const float32 = new Float32Array(int16.length);
          for (let i = 0; i < int16.length; i += 1) {
            float32[i] = int16[i] / 32768;
          }
          const buffer = playbackCtx.createBuffer(1, float32.length, 24000);
          buffer.copyToChannel(float32, 0);
          const source = playbackCtx.createBufferSource();
          source.buffer = buffer;
          source.connect(playbackCtx.destination);
          const startAt = Math.max(playbackCtx.currentTime, nextPlayTimeRef.current);
          source.start(startAt);
          nextPlayTimeRef.current = startAt + buffer.duration;
          return;
        }

        try {
          const msg = JSON.parse(String(ev.data)) as {
            type: string;
            status?: string;
            message?: string;
            text?: string;
          };
          if (msg.type === "status") {
            if (msg.status === "connected") {
              setLiveStatus("connected");
              setLiveStatusText(strings.saathi.liveListening);
            } else if (msg.status === "error") {
              setLiveStatus("error");
              setLiveStatusText(msg.message ?? "Live voice error");
              for (const t of micStream.getTracks()) t.stop();
            }
          } else if (msg.type === "user_transcript" && msg.text) {
            setLiveTranscripts((prev) => [
              ...prev,
              { id: `lu-${Date.now()}`, role: "user", text: msg.text! },
            ]);
          } else if (msg.type === "model_transcript" && msg.text) {
            setLiveTranscripts((prev) => [
              ...prev,
              { id: `la-${Date.now()}`, role: "assistant", text: msg.text! },
            ]);
          } else if (msg.type === "interrupted") {
            nextPlayTimeRef.current = playbackCtx.currentTime;
          }
        } catch {
          // ignore
        }
      };

      ws.onopen = async () => {
        try {
          const captureCtx = new AudioContext({ sampleRate: 16000 });
          captureCtxRef.current = captureCtx;
          await captureCtx.audioWorklet.addModule("/pcm-capture-worklet.js");
          const source = captureCtx.createMediaStreamSource(micStream);
          const workletNode = new AudioWorkletNode(captureCtx, "pcm-capture-processor");
          workletNode.port.onmessage = (portEv) => {
            if (ws.readyState === WebSocket.OPEN && portEv.data) {
              ws.send(portEv.data);
            }
          };
          source.connect(workletNode);
        } catch {
          setLiveStatus("error");
          setLiveStatusText("Browser audio worklet unavailable. Please use Voice & Text Chat.");
        }
      };

      ws.onclose = () => {
        for (const t of micStream.getTracks()) t.stop();
        setLiveStatus((prev) => (prev === "error" ? "error" : "idle"));
      };
    } catch {
      setLiveStatus("error");
      setLiveStatusText(strings.saathi.micDenied);
    }
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saathi-drawer-title"
    >
      <div className="w-full max-w-lg bg-[var(--surface)] h-full flex flex-col shadow-xl border-l border-[var(--border)]">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[var(--border)] flex items-center justify-between gap-3">
          <div>
            <h2
              id="saathi-drawer-title"
              className="text-lg font-semibold text-[var(--text)]"
            >
              {strings.saathi.title}
            </h2>
            <p className="text-xs text-[var(--muted)]">{strings.saathi.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Saathi"
            className="touch-target p-2 rounded-xl hover:bg-[var(--bg)] text-[var(--muted)]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Tabs + Active Context Indicators */}
        <div className="px-5 pt-3 pb-2 border-b border-[var(--border)] space-y-2.5 bg-[var(--bg)]/60">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[var(--surface)] border border-[var(--border)]">
            <button
              type="button"
              onClick={() => setModeTab("chat")}
              className={`py-2 px-3 rounded-lg text-sm font-semibold transition-colors ${
                modeTab === "chat"
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              {strings.saathi.chatVoiceTab}
            </button>
            <button
              type="button"
              onClick={() => setModeTab("live")}
              className={`py-2 px-3 rounded-lg text-sm font-semibold transition-colors inline-flex items-center justify-center gap-1.5 ${
                modeTab === "live"
                  ? "bg-[var(--primary)] text-white"
                  : "text-[var(--muted)] hover:text-[var(--text)]"
              }`}
            >
              <Radio className="w-4 h-4" />
              <span>{strings.saathi.liveVoiceTab}</span>
            </button>
          </div>

          {(activeDocument || activeScheme) && (
            <div className="flex flex-wrap gap-2 text-xs text-[var(--primary-dark)]">
              {activeDocument && (
                <span className="bg-[var(--mint)] px-2.5 py-1 rounded-md font-medium">
                  {strings.saathi.contextActiveDoc}: {activeDocument.overview.documentType}
                </span>
              )}
              {activeScheme && (
                <span className="bg-[var(--mint)] px-2.5 py-1 rounded-md font-medium">
                  {strings.saathi.contextActiveScheme}: {activeScheme.name[language]}
                </span>
              )}
            </div>
          )}
        </div>

        {modeTab === "chat" ? (
          <>
            {/* Message History */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.length === 0 && (
                <div className="space-y-3">
                  <div className="text-sm font-semibold text-[var(--muted)]">
                    {strings.saathi.askExamplesTitle}
                  </div>
                  <div className="space-y-2">
                    {strings.saathi.examples.map((ex) => (
                      <button
                        key={ex}
                        type="button"
                        onClick={() => sendChatMessage(ex)}
                        className="w-full touch-target text-left px-4 py-3 rounded-xl bg-[var(--bg)] border border-[var(--border)] hover:border-[var(--primary)] text-sm font-medium text-[var(--text)]"
                      >
                        “{ex}”
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === "user" ? "items-end" : "items-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed ${
                      msg.role === "user"
                        ? "bg-[var(--primary)] text-white"
                        : "bg-[var(--bg)] border border-[var(--border)] text-[var(--text)]"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.text}</p>

                    {msg.role === "assistant" && (
                      <div className="mt-2.5 pt-2 border-t border-[var(--border)]/70 flex flex-wrap items-center gap-3 text-xs">
                        <button
                          type="button"
                          onClick={() =>
                            speech.activeKey === msg.id && speech.status === "playing"
                              ? speech.stop()
                              : speech.play(msg.text, language, msg.id)
                          }
                          className="inline-flex items-center gap-1 font-semibold text-[var(--primary)]"
                        >
                          {speech.activeKey === msg.id && speech.status === "playing" ? (
                            <>
                              <Square className="w-3.5 h-3.5" />
                              <span>{strings.saathi.stopSpeakBtn}</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>{strings.saathi.replayBtn}</span>
                            </>
                          )}
                        </button>

                        {msg.citations && msg.citations.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedCiteId((cur) =>
                                cur === msg.id ? null : msg.id
                              )
                            }
                            className="inline-flex items-center gap-1 font-semibold text-[var(--muted)] hover:text-[var(--text)]"
                          >
                            <span>{strings.saathi.whyThisAnswer}</span>
                            {expandedCiteId === msg.id ? (
                              <ChevronUp className="w-3.5 h-3.5" />
                            ) : (
                              <ChevronDown className="w-3.5 h-3.5" />
                            )}
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Expanded Citations */}
                  {expandedCiteId === msg.id &&
                    msg.citations &&
                    msg.citations.length > 0 && (
                      <div className="mt-2 w-[90%] space-y-2 bg-[var(--surface)] border border-[var(--border)] rounded-xl p-3 text-xs">
                        {msg.citations.map((c, idx) => (
                          <div key={`${c.sourceTitle}-${idx}`} className="space-y-1">
                            <div className="font-semibold text-[var(--primary-dark)]">
                              {c.sourceTitle} · {c.pageOrSection}
                            </div>
                            <p className="text-[var(--muted)] italic">“{c.excerpt}”</p>
                            {c.sourceUrl && (
                              <a
                                href={c.sourceUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline"
                              >
                                <span>Official link</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                  {/* Suggested Schemes quick jump */}
                  {msg.suggestedSchemeIds && msg.suggestedSchemeIds.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.suggestedSchemeIds.map((sid) => (
                        <button
                          key={sid}
                          type="button"
                          onClick={() => {
                            onClose();
                            onOpenScheme(sid);
                          }}
                          className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-[var(--mint)] text-[var(--primary-dark)] hover:bg-[#D5ECDF]"
                        >
                          View scheme: {sid.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Human Helper Handoff when not confirmed in verified guidelines */}
                  {msg.handoffRecommended && (
                    <div className="mt-2 w-[90%] rounded-xl bg-[#FEF3C7] border border-[#FDE68A] p-3.5 text-xs space-y-1.5">
                      <div className="font-semibold text-[var(--warning)]">
                        {strings.saathi.handoffTitle}
                      </div>
                      <p className="text-[#7A4300]">{strings.saathi.handoffDesc}</p>
                      <a
                        href="https://locator.csccloud.in/"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-semibold text-[var(--primary-dark)] underline"
                      >
                        <span>{strings.saathi.findCsc}</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                </div>
              ))}

              {sending && (
                <div className="flex items-center gap-2 text-sm text-[var(--muted)]">
                  <Loader2 className="w-4 h-4 animate-spin text-[var(--primary)]" />
                  <span>Saathi is checking verified guidelines...</span>
                </div>
              )}
              <div ref={scrollEndRef} />
            </div>

            {/* Composer with Push-to-Talk + Editable Transcript */}
            <div className="p-4 border-t border-[var(--border)] bg-[var(--surface)] space-y-2.5">
              {micError && (
                <div className="flex items-start gap-2 text-xs text-[var(--warning)] bg-[#FEF3C7] rounded-lg px-3 py-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{micError}</span>
                </div>
              )}

              <div className="flex items-end gap-2">
                <button
                  type="button"
                  onClick={togglePushToTalk}
                  disabled={transcribing}
                  aria-label={
                    recording ? strings.saathi.recordingStop : strings.saathi.pushToTalk
                  }
                  className={`touch-target shrink-0 px-3.5 py-3 rounded-xl font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                    recording
                      ? "bg-[var(--error)] text-white"
                      : "bg-[var(--mint)] text-[var(--primary-dark)] hover:bg-[#D5ECDF]"
                  }`}
                >
                  {transcribing ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : recording ? (
                    <MicOff className="w-5 h-5" />
                  ) : (
                    <Mic className="w-5 h-5" />
                  )}
                </button>

                <textarea
                  rows={2}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      void sendChatMessage();
                    }
                  }}
                  placeholder={strings.saathi.inputPlaceholder}
                  className="flex-1 resize-none rounded-xl border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-sm text-[var(--text)]"
                />

                <button
                  type="button"
                  disabled={!inputText.trim() || sending}
                  onClick={() => sendChatMessage()}
                  aria-label={strings.saathi.sendBtn}
                  className="touch-target shrink-0 px-4 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] disabled:opacity-50 text-white font-semibold"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <div className="text-[11px] text-[var(--muted)]">
                {strings.saathi.editTranscriptHint}
              </div>
            </div>
          </>
        ) : (
          /* Real-time Gemini Live Audio Session */
          <div className="flex-1 flex flex-col justify-between p-5 space-y-4 overflow-y-auto">
            <div className="space-y-4">
              <div className="rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-5 text-center space-y-3">
                <div
                  className={`w-16 h-16 mx-auto rounded-full flex items-center justify-center ${
                    liveStatus === "connected"
                      ? "bg-[var(--primary)] text-white"
                      : "bg-[var(--mint)] text-[var(--primary-dark)]"
                  }`}
                >
                  <Mic className="w-7 h-7" />
                </div>
                <div className="font-semibold text-base text-[var(--text)]">
                  {liveStatus === "connected"
                    ? strings.saathi.liveListening
                    : liveStatus === "connecting"
                    ? strings.saathi.liveConnecting
                    : strings.saathi.liveVoiceTab}
                </div>
                {liveStatusText && (
                  <p className="text-sm text-[var(--muted)]">{liveStatusText}</p>
                )}
                <div className="pt-1 flex justify-center gap-3">
                  {liveStatus === "connected" || liveStatus === "connecting" ? (
                    <button
                      type="button"
                      onClick={stopLiveVoice}
                      className="touch-target inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--error)] text-white font-semibold"
                    >
                      <Square className="w-4 h-4" />
                      <span>{strings.saathi.stopLive}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={startLiveVoice}
                      className="touch-target inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[var(--primary)] hover:bg-[var(--primary-dark)] text-white font-semibold"
                    >
                      <Mic className="w-5 h-5" />
                      <span>{strings.saathi.startLive}</span>
                    </button>
                  )}
                </div>
              </div>

              {liveTranscripts.length > 0 && (
                <div className="space-y-2">
                  {liveTranscripts.map((t) => (
                    <div
                      key={t.id}
                      className={`rounded-xl px-3.5 py-2.5 text-sm ${
                        t.role === "user"
                          ? "bg-[var(--mint)] text-[var(--primary-dark)] ml-8"
                          : "bg-[var(--bg)] border border-[var(--border)] mr-8"
                      }`}
                    >
                      {t.text}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {liveStatus === "error" && (
              <button
                type="button"
                onClick={() => setModeTab("chat")}
                className="touch-target w-full py-3 px-4 rounded-xl bg-[var(--mint)] text-[var(--primary-dark)] font-semibold text-sm"
              >
                Switch to {strings.saathi.chatVoiceTab}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
