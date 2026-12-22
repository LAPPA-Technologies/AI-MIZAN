"use client";

import { useEffect, useRef, useState } from "react";

// Speak instead of typing: uses the browser's own speech recognition (free, no key).
// The recognised words go into the form's "q" field and the search runs. The button
// stays hidden on browsers that cannot do it, such as Firefox.
// Where the browser can recognise speech on the device itself (Chrome on computers
// for now), the voice stays on the device; elsewhere the browser's usual service is used.

type Lang = "ar" | "fr" | "en";

const SPEECH_LANG: Record<Lang, string> = { ar: "ar-MA", fr: "fr-FR", en: "en-US" };
const LABEL: Record<Lang, { start: string; cancel: string; done: string; listening: string }> = {
  ar: { start: "تحدث بدل الكتابة", cancel: "إلغاء", done: "ابحث الآن", listening: "تحدث، أنا أستمع…" },
  fr: { start: "Parler au lieu d'écrire", cancel: "Annuler", done: "Rechercher maintenant", listening: "Parlez, j'écoute…" },
  en: { start: "Speak instead of typing", cancel: "Cancel", done: "Search now", listening: "Go ahead, I'm listening…" },
};

const BARS = 28;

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
  onsoundstart?: (() => void) | null;
  onspeechstart?: (() => void) | null;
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
  const bars = useRef<HTMLSpanElement[]>([]);
  const level = useRef(0);
  const submitOnEnd = useRef(true);
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [text, setText] = useState("");

  useEffect(() => setSupported(Boolean(getCtor())), []);
  useEffect(() => () => rec.current?.stop(), []);

  // Voice wave: the browser gives no sound level to speech pages, so each new word
  // or sound pushes the wave up and it settles back between them.
  useEffect(() => {
    if (!listening) return;
    let frame = 0;
    const tick = (t: number) => {
      level.current = Math.max(0.12, level.current * 0.93);
      bars.current.forEach((el, i) => {
        if (!el) return;
        const shape = Math.sin((Math.PI * (i + 0.5)) / BARS);
        const wobble = 0.55 + 0.45 * Math.sin(t / 110 + i * 1.7) * Math.sin(t / 170 + i * 0.6);
        el.style.transform = `scaleY(${Math.max(0.12, level.current * shape * wobble)})`;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [listening]);

  if (!supported) return null;

  const start = async () => {
    const Ctor = getCtor();
    const form = ref.current?.form;
    const input = form?.elements.namedItem("q") as HTMLInputElement | null;
    if (!Ctor || !form || !input) return;
    submitOnEnd.current = true;
    level.current = 0.4;
    setText("");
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
      let failed = false;
      r.onsoundstart = () => { level.current = Math.max(level.current, 0.5); };
      r.onspeechstart = () => { level.current = Math.max(level.current, 0.7); };
      r.onresult = (e) => {
        heard = true;
        level.current = 1;
        const words = Array.from(e.results).map((x) => x[0].transcript).join(" ").trim();
        input.value = words;
        setText(words);
      };
      r.onerror = () => { failed = true; };
      r.onend = () => {
        if (failed && processLocally && !heard) return run(false);
        setListening(false);
        if (submitOnEnd.current && input.value.trim()) form.requestSubmit();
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

  const finish = (search: boolean) => {
    submitOnEnd.current = search;
    if (!search) {
      const input = ref.current?.form?.elements.namedItem("q") as HTMLInputElement | null;
      if (input) input.value = "";
      setText("");
    }
    rec.current?.stop();
    if (!rec.current) setListening(false);
  };

  return (
    <>
      {listening && (
        <div role="status" aria-live="polite"
          className="absolute inset-0 z-10 flex items-center gap-2 rounded-[inherit] bg-white px-2 text-start">
          <button type="button" onClick={() => finish(false)} aria-label={LABEL[lang].cancel} title={LABEL[lang].cancel}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
          <span className={`flex h-9 shrink-0 items-center gap-[3px] ${text ? "w-16 sm:w-24" : "flex-1 justify-center"}`} aria-hidden>
            {Array.from({ length: text ? 12 : BARS }, (_, i) => (
              <span key={i} ref={(el) => { if (el) bars.current[i] = el; }}
                className="h-full w-[3px] origin-center rounded-full bg-emerald-700 transition-transform duration-75" style={{ transform: "scaleY(.15)" }} />
            ))}
          </span>
          {text
            ? <span dir="auto" className="min-w-0 flex-1 truncate text-base text-slate-900">{/* Newest words matter most while speaking. */}{text.length > 34 ? `…${text.slice(-34)}` : text}</span>
            : <span className="sr-only">{LABEL[lang].listening}</span>}
          {!text && <span className="hidden shrink-0 text-sm text-slate-500 sm:inline">{LABEL[lang].listening}</span>}
          <button type="button" onClick={() => finish(true)} aria-label={LABEL[lang].done} title={LABEL[lang].done}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-800 text-white hover:bg-emerald-900">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12l4 4L19 6" /></svg>
          </button>
        </div>
      )}
      <button ref={ref} type="button" onClick={start} aria-label={LABEL[lang].start} title={LABEL[lang].start}
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-emerald-800 ${className}`}>
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" />
        </svg>
      </button>
    </>
  );
}
