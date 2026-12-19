import { useCallback, useEffect, useRef, useState } from "react";
import type { Language } from "../../shared/types.ts";

export type PlaybackStatus = "idle" | "loading" | "playing" | "paused" | "unavailable";

const LANG_BCP47: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

export function useSpeechPlayback() {
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const [activeKey, setActiveKey] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = "";
      audioRef.current = null;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    utteranceRef.current = null;
    setStatus("idle");
    setActiveKey(null);
  }, []);

  useEffect(() => {
    return () => {
      stop();
    };
  }, [stop]);

  const speakWithBrowserFallback = useCallback(
    (text: string, language: Language, key: string): boolean => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) {
        setStatus("unavailable");
        setActiveKey(key);
        return false;
      }

      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANG_BCP47[language];
      utterance.rate = 0.94;

      const voices = window.speechSynthesis.getVoices();
      const targetPrefix = language;
      const match =
        voices.find((v) => v.lang.toLowerCase() === LANG_BCP47[language].toLowerCase()) ??
        voices.find((v) => v.lang.toLowerCase().startsWith(targetPrefix));
      if (match) {
        utterance.voice = match;
      }

      utterance.onend = () => {
        setStatus("idle");
        setActiveKey(null);
      };
      utterance.onerror = () => {
        setStatus("idle");
        setActiveKey(null);
      };

      utteranceRef.current = utterance;
      setStatus("playing");
      setActiveKey(key);
      window.speechSynthesis.speak(utterance);
      return true;
    },
    []
  );

  const play = useCallback(
    async (text: string, language: Language, key: string = "default") => {
      const clean = text.trim().slice(0, 1450);
      if (!clean) return;

      // Toggle pause/resume if clicking the same active item
      if (activeKey === key && audioRef.current) {
        if (status === "playing") {
          audioRef.current.pause();
          setStatus("paused");
          return;
        }
        if (status === "paused") {
          await audioRef.current.play();
          setStatus("playing");
          return;
        }
      }

      stop();
      setStatus("loading");
      setActiveKey(key);

      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ language, text: clean }),
          signal: controller.signal,
        });

        if (controller.signal.aborted) return;

        if (res.ok) {
          const data = (await res.json()) as {
            available?: boolean;
            mimeType?: string;
            dataBase64?: string;
          };
          if (data.available && data.dataBase64) {
            const audio = new Audio(
              `data:${data.mimeType ?? "audio/wav"};base64,${data.dataBase64}`
            );
            audioRef.current = audio;
            audio.onended = () => {
              setStatus("idle");
              setActiveKey(null);
            };
            audio.onerror = () => {
              speakWithBrowserFallback(clean, language, key);
            };
            await audio.play();
            setStatus("playing");
            return;
          }
        }

        speakWithBrowserFallback(clean, language, key);
      } catch (err) {
        if ((err as Error)?.name === "AbortError") return;
        speakWithBrowserFallback(clean, language, key);
      }
    },
    [activeKey, speakWithBrowserFallback, status, stop]
  );

  return {
    status,
    activeKey,
    play,
    stop,
  };
}
