// Web Speech API hook — voice input + spoken output.
// Works offline in Chrome/Edge/Safari. Falls back gracefully if unsupported.
import { useCallback, useEffect, useRef, useState } from "react";

export type VoiceLang = "English" | "Hindi" | "Tamil" | "Kannada" | "Telugu" | "Bengali";

const LANG_MAP: Record<VoiceLang, string> = {
  English: "en-IN",
  Hindi: "hi-IN",
  Tamil: "ta-IN",
  Kannada: "kn-IN",
  Telugu: "te-IN",
  Bengali: "bn-IN",
};

export function bcp47(lang?: VoiceLang | string): string {
  if (!lang) return "en-IN";
  return LANG_MAP[lang as VoiceLang] ?? "en-IN";
}

interface UseVoiceOpts {
  lang?: VoiceLang;
  onFinal?: (text: string) => void;
}

/* eslint-disable @typescript-eslint/no-explicit-any */

export function useVoice({ lang, onFinal }: UseVoiceOpts) {
  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [supported, setSupported] = useState(false);
  const recRef = useRef<any>(null);
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  useEffect(() => {
    if (typeof window === "undefined") return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setSupported(!!SR);
  }, []);

  const start = useCallback(() => {
    if (typeof window === "undefined") return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.lang = bcp47(lang);
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e: any) => {
      let finalText = "";
      let interimText = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) finalText += t;
        else interimText += t;
      }
      if (interimText) setInterim(interimText);
      if (finalText) {
        setInterim("");
        onFinalRef.current?.(finalText.trim());
      }
    };
    rec.onerror = () => setListening(false);
    rec.onend = () => {
      setListening(false);
      setInterim("");
    };
    recRef.current = rec;
    try {
      rec.start();
      setListening(true);
    } catch {
      setListening(false);
    }
  }, [lang]);

  const stop = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {
      /* noop */
    }
    setListening(false);
  }, []);

  return { listening, interim, supported, start, stop };
}

export function speak(text: string, lang?: VoiceLang | string) {
  if (typeof window === "undefined") return;
  const synth = window.speechSynthesis;
  if (!synth) return;
  synth.cancel();
  // Strip markdown for cleaner voice output
  const clean = text
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[*_#>`~]/g, "")
    .replace(/\[(.+?)\]\(.+?\)/g, "$1")
    .replace(/\n{2,}/g, ". ")
    .replace(/\n/g, " ")
    .slice(0, 900);
  const u = new SpeechSynthesisUtterance(clean);
  u.lang = bcp47(lang);
  u.rate = 1;
  u.pitch = 1;
  const voices = synth.getVoices();
  const match =
    voices.find((v) => v.lang === u.lang) ||
    voices.find((v) => v.lang.startsWith(u.lang.slice(0, 2)));
  if (match) u.voice = match;
  synth.speak(u);
}

export function stopSpeaking() {
  if (typeof window === "undefined") return;
  window.speechSynthesis?.cancel();
}
