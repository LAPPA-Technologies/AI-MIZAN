"use client";

import { useEffect, useRef, useState } from "react";

// Not shown on the website for now (Dec 2026): kept for the phone app. To bring it
// back, render it in a search form, allow microphone=(self) in next.config.mjs and
// restore the "Voice search" section of the privacy page (git history, PR 37).
//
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

// What went wrong, in words, instead of the bar just closing.
type Problem = "denied" | "noMic" | "noSpeech" | "network" | "unsupported";
const PROBLEM: Record<Lang, Record<Problem, string>> = {
  ar: {
    denied: "لم يُسمح بالميكروفون. اسمح له في إعدادات المتصفح، أو افتح الموقع في Chrome.",
    noMic: "لم نجد ميكروفونا يعمل. تأكد أنه موصول وأن تطبيقا آخر لا يستعمله.",
    noSpeech: "لم نسمع شيئا. اضغط على الميكروفون وتحدث مرة أخرى.",
    network: "التعرف على الصوت يحتاج إلى الإنترنت. تحقق من الاتصال.",
    unsupported: "هذا المتصفح لا يدعم البحث بالصوت. جرب Chrome أو اكتب بحثك.",
  },
  fr: {
    denied: "Micro non autorisé. Autorisez-le dans les réglages du navigateur, ou ouvrez le site dans Chrome.",
    noMic: "Aucun micro utilisable. Vérifiez qu'il est branché et qu'une autre application ne l'utilise pas.",
    noSpeech: "Nous n'avons rien entendu. Appuyez sur le micro et parlez à nouveau.",
    network: "La reconnaissance vocale a besoin d'Internet. Vérifiez la connexion.",
    unsupported: "Ce navigateur ne permet pas la recherche vocale. Essayez Chrome ou écrivez votre recherche.",
  },
  en: {
    denied: "The microphone isn't allowed. Allow it in the browser settings, or open the site in Chrome.",
    noMic: "No working microphone found. Check it is connected and that no other app is using it.",
    noSpeech: "We didn't hear anything. Tap the microphone and speak again.",
    network: "Voice recognition needs the internet. Check your connection.",
    unsupported: "This browser can't do voice search. Try Chrome, or type your search.",
  },
};
const problemFor = (code: string): Problem =>
  code === "not-allowed" || code === "service-not-allowed" ? "denied"
  : code === "audio-capture" ? "noMic"
  : code === "no-speech" || code === "aborted" ? "noSpeech"
  : code === "network" ? "network"
  : "unsupported";

const BARS = 28;

type Recognition = {
  lang: string;
  processLocally?: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort?: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error?: string }) => void) | null;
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
  const [problem, setProblem] = useState<Problem | null>(null);
  // The browser's own error code, shown small so a report can name it.
  const [code, setCode] = useState("");

  useEffect(() => {
    if (!problem) return;
    const t = setTimeout(() => setProblem(null), 6000);
    return () => clearTimeout(t);
  }, [problem]);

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
    setProblem(null);
    setListening(true);
    const local = await onDevice(Ctor, SPEECH_LANG[lang]);

    // If on-device recognition fails before hearing anything, try once more the usual way.
    // If Moroccan Arabic is not offered, try general Arabic.
    const run = (processLocally: boolean, speechLang = SPEECH_LANG[lang]) => {
      const r = new Ctor();
      r.lang = speechLang;
      if (processLocally) r.processLocally = true;
      r.interimResults = true;
      // Other guesses of the same words help the search when Darija is misheard.
      r.maxAlternatives = 3;
      let heard = false;
      let failed = "";
      r.onsoundstart = () => { level.current = Math.max(level.current, 0.5); };
      r.onspeechstart = () => { level.current = Math.max(level.current, 0.7); };
      // Some browsers never start or never answer; don't leave the bar open forever.
      const watchdog = setTimeout(() => {
        if (rec.current === r && !heard) {
          failed = failed || "no-speech";
          try { r.abort?.(); r.stop(); } catch {}
          rec.current = null;
          setListening(false);
          setCode(failed);
          setProblem(problemFor(failed));
        }
      }, 10000);
      r.onresult = (e) => {
        heard = true;
        level.current = 1;
        const words = Array.from(e.results).map((x) => x[0].transcript).join(" ").trim();
        input.value = words;
        setText(words);
        const others = Array.from(e.results).flatMap((x) => Array.from(x).slice(1).map((a) => a.transcript)).join(" ").trim();
        let alt = form.elements.namedItem("alt") as HTMLInputElement | null;
        if (!alt) {
          alt = document.createElement("input");
          alt.type = "hidden";
          alt.name = "alt";
          form.appendChild(alt);
        }
        alt.value = others.slice(0, 300);
        alt.disabled = !others;
        // Typing afterwards replaces what was said, so the guesses no longer apply.
        const altInput = alt;
        input.addEventListener("input", () => { altInput.disabled = true; }, { once: true });
      };
      r.onerror = (e) => { failed = e?.error || "unknown"; };
      r.onend = () => {
        clearTimeout(watchdog);
        if (rec.current !== r) return; // closed with ✓ or ✕
        if (failed && processLocally && !heard) return run(false, speechLang);
        if (failed === "language-not-supported" && speechLang === "ar-MA") return run(false, "ar");
        setListening(false);
        if (failed && !heard && submitOnEnd.current) { setCode(failed); setProblem(problemFor(failed)); }
        if (submitOnEnd.current && input.value.trim()) form.requestSubmit();
      };
      rec.current = r;
      try {
        r.start();
      } catch {
        if (processLocally) return run(false, speechLang);
        setListening(false);
        setCode("start-failed");
        setProblem("unsupported");
      }
    };
    run(local);
  };

  // ✓ and ✕ act at once, even if the browser never answers.
  const finish = (search: boolean) => {
    const form = ref.current?.form;
    const input = form?.elements.namedItem("q") as HTMLInputElement | null;
    submitOnEnd.current = false;
    const r = rec.current;
    rec.current = null;
    try {
      if (r?.abort) r.abort(); else r?.stop();
    } catch {}
    setListening(false);
    if (!search) {
      if (input) input.value = "";
      setText("");
    } else if (form && input?.value.trim()) {
      form.requestSubmit();
    }
  };

  return (
    <>
      {problem && !listening && (
        <p role="alert" className="absolute inset-x-0 top-full z-10 mt-2 rounded-xl bg-white px-4 py-3 text-start text-sm leading-relaxed text-rose-800 shadow-lg ring-1 ring-rose-200">
          {PROBLEM[lang][problem]} <span dir="ltr" className="text-xs text-slate-400">({code})</span>
        </p>
      )}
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
