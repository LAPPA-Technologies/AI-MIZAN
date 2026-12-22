"use client";

import { useEffect, useRef, useState } from "react";

// Speak instead of typing: uses the browser's own speech recognition (free, no key).
// The recognised words go into the form's "q" field and the search runs. The button
// stays hidden on browsers that cannot do it, such as Firefox.
// Where the browser can recognise speech on the device itself (Chrome on computers
// for now), the voice stays on the device; elsewhere the browser's usual service is used.

type Lang = "ar" | "fr" | "en";

const SPEECH_LANG: Record<Lang, string> = { ar: "ar-MA", fr: "fr-FR", en: "en-US" };
const LABEL: Record<Lang, { start: string; stop: string }> = {
  ar: { start: "تحدث بدل الكتابة", stop: "إيقاف الاستماع" },
  fr: { start: "Parler au lieu d'écrire", stop: "Arrêter l'écoute" },
  en: { start: "Speak instead of typing", stop: "Stop listening" },
};

type Recognition = {
  lang: string;
  processLocally?: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
};
type LocalOptions = { langs: string[]; processLocally: true };
type RecognitionCtor = (new () => Recognition) & {
  available?: (o: LocalOptions) => Promise<"unavailable" | "downloadable" | "downloading" | "available">;
  install?: (o: LocalOptions) => Promise<boolean>;
};

/** True when this language can be recognised on the device. Starts the language
 *  download, for next time, when the browser offers one. */
async function onDevice(Ctor: RecognitionCtor, lang: string): Promise<boolean> {
  if (!Ctor.available) return false;
  const opts: LocalOptions = { langs: [lang], processLocally: true };
  try {
    const state = await Ctor.available(opts);
    if (state === "downloadable") Ctor.install?.(opts).catch(() => {});
    return state === "available";
  } catch {
    return false;
  }
}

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

  const toggle = async () => {
    if (listening) return rec.current?.stop();
    const Ctor = getCtor();
    const form = ref.current?.form;
    const input = form?.elements.namedItem("q") as HTMLInputElement | null;
    if (!Ctor || !form || !input) return;
    setListening(true);
    const local = await onDevice(Ctor, SPEECH_LANG[lang]);

    // If on-device recognition fails before hearing anything, try once more the usual way.
    const run = (processLocally: boolean) => {
      const r = new Ctor();
      r.lang = SPEECH_LANG[lang];
      if (processLocally) r.processLocally = true;
      r.interimResults = true;
      r.maxAlternatives = 1;
      let heard = false;
      let final = false;
      let failed = false;
      r.onresult = (e) => {
        heard = true;
        input.value = Array.from(e.results).map((x) => x[0].transcript).join(" ").trim();
        final = Array.from(e.results).every((x) => x.isFinal);
      };
      r.onerror = () => { failed = true; };
      r.onend = () => {
        if (failed && processLocally && !heard) return run(false);
        setListening(false);
        if (final && input.value.trim()) form.requestSubmit();
      };
      rec.current = r;
      try {
        r.start();
      } catch {
        if (processLocally) return run(false);
        setListening(false);
      }
    };
    run(local);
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
