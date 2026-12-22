"use client";

import { useEffect, useRef, useState } from "react";

// Speak instead of typing: uses the browser's own speech recognition (free, no key).
// The recognised words go into the form's "q" field and the search runs. The button
// stays hidden on browsers that cannot do it, such as Firefox.

type Lang = "ar" | "fr" | "en";

const SPEECH_LANG: Record<Lang, string> = { ar: "ar-MA", fr: "fr-FR", en: "en-US" };
const LABEL: Record<Lang, { start: string; stop: string }> = {
  ar: { start: "تحدث بدل الكتابة", stop: "إيقاف الاستماع" },
  fr: { start: "Parler au lieu d'écrire", stop: "Arrêter l'écoute" },
  en: { start: "Speak instead of typing", stop: "Stop listening" },
};

type Recognition = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
type RecognitionCtor = new () => Recognition;

const getCtor = (): RecognitionCtor | undefined => {
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
};

export default function MicButton({ lang, className = "" }: { lang: Lang; className?: string }) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const rec = useRef<Recognition | null>(null);
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);

  useEffect(() => setSupported(Boolean(getCtor())), []);
  useEffect(() => () => rec.current?.stop(), []);

  if (!supported) return null;

  const toggle = () => {
    if (listening) return rec.current?.stop();
    const Ctor = getCtor();
    const form = ref.current?.form;
    const input = form?.elements.namedItem("q") as HTMLInputElement | null;
    if (!Ctor || !form || !input) return;
    const r = new Ctor();
    r.lang = SPEECH_LANG[lang];
    r.interimResults = true;
    r.maxAlternatives = 1;
    let final = false;
    r.onresult = (e) => {
      const text = Array.from(e.results).map((x) => x[0].transcript).join(" ").trim();
      input.value = text;
      final = Array.from(e.results).every((x) => x.isFinal);
    };
    r.onend = () => {
      setListening(false);
      if (final && input.value.trim()) form.requestSubmit();
    };
    r.onerror = () => setListening(false);
    rec.current = r;
    setListening(true);
    r.start();
  };

  return (
    <button ref={ref} type="button" onClick={toggle} aria-pressed={listening}
      aria-label={listening ? LABEL[lang].stop : LABEL[lang].start} title={listening ? LABEL[lang].stop : LABEL[lang].start}
      className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition-colors ${listening ? "bg-rose-600 text-white" : "text-slate-500 hover:bg-slate-100 hover:text-emerald-800"} ${className}`}>
      {listening && <span className="absolute inset-0 animate-ping rounded-xl bg-rose-500/40" aria-hidden />}
      <svg viewBox="0 0 24 24" className="relative h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" />
      </svg>
    </button>
  );
}
