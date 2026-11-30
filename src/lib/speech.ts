"use client";
/**
 * Optional read-aloud via the browser's built-in SpeechSynthesis.
 * Only ever triggered by an explicit button press. No microphone, no recording,
 * no network calls made by this code.
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Lang } from "@/content/kb";

const noop = () => () => {};

export function useSpeechSupported(): boolean {
  return useSyncExternalStore(
    noop,
    () => typeof window !== "undefined" && "speechSynthesis" in window && typeof window.SpeechSynthesisUtterance === "function",
    () => false,
  );
}

export type SpeakResult = "ok" | "no-voice" | "unsupported";

export function useSpeech() {
  const supported = useSpeechSupported();
  const [speakingId, setSpeakingId] = useState<string | null>(null);

  const stop = useCallback(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    setSpeakingId(null);
  }, []);

  const speak = useCallback(
    (id: string, text: string, lang: Lang): SpeakResult => {
      if (!supported) return "unsupported";
      const synth = window.speechSynthesis;
      synth.cancel();
      const voices = synth.getVoices();
      // Prefer a voice the browser reports as on-device (localService); fall back to any voice for the language.
      const forLang = voices.filter((v) => v.lang.toLowerCase().startsWith(lang));
      const voice = forLang.find((v) => v.localService === true) ?? forLang[0];
      if (voices.length > 0 && !voice) {
        setSpeakingId(null);
        return "no-voice";
      }
      const u = new window.SpeechSynthesisUtterance(text);
      u.lang = lang === "ar" ? "ar-SA" : "en-GB";
      if (voice) u.voice = voice;
      u.rate = 1;
      u.onend = () => setSpeakingId((cur) => (cur === id ? null : cur));
      u.onerror = () => setSpeakingId((cur) => (cur === id ? null : cur));
      setSpeakingId(id);
      synth.speak(u);
      return "ok";
    },
    [supported],
  );

  useEffect(() => () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, []);

  return { supported, speakingId, speak, stop };
}
