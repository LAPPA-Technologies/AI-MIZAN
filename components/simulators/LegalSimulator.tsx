"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { SPECS, type Output } from "../../lib/calculators/specs";
import { OFFICIAL_URLS, SOURCE_NAMES, STATIC_TEXTS, articleWord, refKey, tr, type Ref, type Tri } from "../../lib/calculators/sources";
import { fillUnits } from "../../lib/units";
import type { CitedText } from "../../lib/calculators/legalTexts";
import ShareButtons from "./ShareButtons";
import SubmitProgress from "../ui/SubmitProgress";

type Props = {
  slug: string;
  lang: string;
  dict: Record<string, string>;
  initial: Record<string, string>;
  /** Article texts; left out when embedded (e.g. in a guide), where the basis links to the full page. */
  texts?: Record<string, CitedText>;
};

const TONE: Record<string, string> = {
  plus: "text-green-700",
  minus: "text-red-600",
  main: "text-green-800 font-bold text-base",
  muted: "text-slate-500",
};

export default function LegalSimulator({ slug, lang, dict, initial, texts }: Props) {
  const spec = SPECS[slug];
  const router = useRouter();
  const pathname = usePathname();
  const t = (x: Tri | string) => (typeof x === "string" ? fillUnits(x, lang) : tr(x, lang));
  const isRtl = lang === "ar";

  const defaults = useMemo(() => {
    const d: Record<string, string> = {};
    for (const f of spec.fields) d[f.id] = initial[f.id] ?? f.defaultValue ?? "";
    return d;
  }, [spec, initial]);
  const [values, setValues] = useState(defaults);
  const hasInitial = spec.fields.some((f) => f.kind !== "select" && initial[f.id]);
  const [result, setResult] = useState<Output | null>(hasInitial ? spec.compute(defaults) : null);

  // After each estimate, put the inputs in the URL so a shared link reopens it
  // (not when embedded, where the page URL belongs to the guide).
  const submit = () => {
    setResult(spec.compute(values));
    if (!texts) return;
    const q = new URLSearchParams();
    for (const f of spec.fields) if (values[f.id]) q.set(f.id, values[f.id]);
    const s = q.toString();
    router.replace(s ? `${pathname}?${s}` : pathname, { scroll: false });
  };

  const set = (id: string, v: string) => {
    setValues((o) => ({ ...o, [id]: v }));
    setResult(null);
  };

  return (
    <div className="space-y-5" dir={isRtl ? "rtl" : "ltr"}>
      <form
        onSubmit={(e) => { e.preventDefault(); submit(); }}
        className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {spec.fields.map((f) => (
            <div key={f.id} className={f.kind === "select" && f.options && f.options.some((o) => t(o.label).length > 28) ? "sm:col-span-2" : ""}>
              <label htmlFor={`f-${f.id}`} className="block text-sm font-semibold text-slate-700 mb-1.5">
                {t(f.label)}
                {f.optional && <span className="font-normal text-slate-400"> · {t(["اختياري", "facultatif", "optional"])}</span>}
              </label>
              {f.kind === "select" ? (
                <select id={`f-${f.id}`} value={values[f.id]} onChange={(e) => set(f.id, e.target.value)} className="input-shell w-full">
                  {f.options!.map((o) => <option key={o.value} value={o.value}>{t(o.label)}</option>)}
                </select>
              ) : f.kind === "date" ? (
                <input
                  id={`f-${f.id}`} type="date" dir="ltr"
                  value={values[f.id]} onChange={(e) => set(f.id, e.target.value)}
                  className="input-shell w-full"
                />
              ) : (
                <input
                  id={`f-${f.id}`} type="number" inputMode="decimal" min="0" step="any"
                  value={values[f.id]} placeholder={f.placeholder && `${t(["مثال:", "ex. :", "e.g."])} ${f.placeholder}`}
                  onChange={(e) => set(f.id, e.target.value)}
                  className="input-shell w-full"
                />
              )}
              {f.help && <p className="mt-1 text-xs text-slate-500 leading-relaxed">{t(f.help)}</p>}
            </div>
          ))}
        </div>
        {result && !result.ok && <p className="text-red-600 text-sm">{t(result.error)}</p>}
        <SubmitProgress mode="instant" success={!!result?.ok} className="btn-primary w-full py-2.5">{t(spec.button)}</SubmitProgress>
      </form>

      {result?.ok && (
        <div className="space-y-4" style={{ animation: "simSlideUp 0.3s ease forwards" }}>
          <div className="rounded-2xl border-2 border-green-200 bg-green-50 p-5 sm:p-6 space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-green-700">{t(result.headline.label)}</p>
              <p className="mt-1 text-2xl sm:text-3xl font-bold text-green-900 break-words"><bdi>{t(result.headline.value)}</bdi></p>
            </div>

            {result.lines.length > 0 && (
              <div className="rounded-xl bg-white border border-green-100 divide-y divide-slate-100">
                {result.lines.map((l, i) => (
                  <div key={i} className="flex items-start justify-between gap-3 px-4 py-2.5">
                    <span className={`text-sm min-w-0 ${l.tone === "main" ? "font-semibold text-slate-900" : "text-slate-700"}`}>
                      {t(l.label)}
                      {l.refs && l.refs.length > 0 && (
                        <span className="block text-xs text-slate-400 mt-0.5">{l.refs.map((r) => refLabel(r, t)).join(" · ")}</span>
                      )}
                    </span>
                    <span dir="auto" className={`text-sm whitespace-nowrap ${TONE[l.tone ?? ""] ?? "text-slate-800 font-medium"}`}>{t(l.value)}</span>
                  </div>
                ))}
              </div>
            )}

            {result.notes.map((n, i) => (
              <p key={i} className={`rounded-xl px-4 py-3 text-xs leading-relaxed border ${n.tone === "warn" ? "bg-amber-50 border-amber-200 text-amber-900" : "bg-white border-slate-200 text-slate-600"}`}>
                {n.tone === "warn" ? "⚠️ " : ""}{t(n.text)}
              </p>
            ))}

            <ShareButtons title={t(spec.title)} slug={slug} shareParams={Object.fromEntries(Object.entries(values).filter(([, v]) => v))} dict={dict} />
          </div>

          <LegalBasis refs={result.refs} texts={texts} t={t} lang={lang} slug={slug} />
        </div>
      )}

      <style jsx global>{`
        details[open] > summary .basis-chevron { transform: rotate(180deg); }
        @keyframes simSlideUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
      `}</style>
    </div>
  );
}

function refLabel(r: Ref, t: (x: Tri) => string) {
  const art = r.n && r.n !== "ae" ? `${t(articleWord(r.code))} ${r.n}` : "";
  return [art, t(SOURCE_NAMES[r.code])].filter(Boolean).join(" ");
}

function LegalBasis({ refs, texts, t, lang, slug }: { refs: Ref[]; texts?: Record<string, CitedText>; t: (x: Tri | string) => string; lang: string; slug: string }) {
  const unique = refs.filter((r, i) => refs.findIndex((x) => refKey(x) === refKey(r)) === i);
  return (
    <section className="rounded-xl border border-slate-200 bg-white">
      <div className="px-4 pt-3 pb-2">
        <h2 className="text-sm font-bold text-slate-800">{t(["النصوص التي بني عليها هذا التقدير", "Textes sur lesquels repose cette estimation", "Texts this estimate is based on"])}</h2>
        <p className="text-xs text-slate-500 mt-0.5">{t(["اضغط على مادة لقراءة نصها.", "Touchez un article pour lire son texte.", "Tap an article to read its text."])}</p>
      </div>
      <div className="divide-y divide-slate-100">
        {unique.map((r) => {
          const k = refKey(r);
          const lib = texts?.[k];
          const stat = STATIC_TEXTS[k];
          const libText = lib ? (lang === "fr" && lib.fr ? { text: lib.fr, ar: false } : lib.ar ? { text: lib.ar, ar: true } : lib.fr ? { text: lib.fr, ar: false } : null) : null;
          const url = OFFICIAL_URLS[r.code];
          return (
            <details key={k} className="px-4 py-2.5">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm">
                <span className="min-w-0 font-semibold text-green-800">{refLabel(r, t)}</span>
                <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden className="basis-chevron mt-0.5 shrink-0 text-slate-400 transition-transform">
                  <path fillRule="evenodd" d="M5.2 7.2a.75.75 0 011.06 0L10 10.94l3.74-3.74a.75.75 0 111.06 1.06l-4.27 4.27a.75.75 0 01-1.06 0L5.2 8.26a.75.75 0 010-1.06z" clipRule="evenodd" />
                </svg>
              </summary>
              {lang === "en" && (libText || stat?.textFr) && (
                <p className="mt-2 text-xs text-slate-500">{libText?.ar ? "The official text is in Arabic." : "The official text is in French."}</p>
              )}
              {libText ? (
                <div dir={libText.ar ? "rtl" : "ltr"} lang={libText.ar ? "ar" : "fr"} className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm leading-7 text-slate-800 whitespace-pre-line">{libText.text}</div>
              ) : stat ? (
                <div className="mt-2 space-y-2">
                  <p className="text-sm leading-relaxed text-slate-700">{t(stat.summary)}</p>
                  {stat.textFr && lang !== "ar" && (
                    <blockquote dir="ltr" lang="fr" className="rounded-lg bg-slate-50 px-3 py-2 text-sm leading-7 text-slate-800">« {stat.textFr} »</blockquote>
                  )}
                </div>
              ) : !texts ? (
                <a href={`/simulateurs/${slug}`} className="mt-2 inline-block text-xs font-medium text-green-700 hover:underline">{t(["اقرأ نص المادة في صفحة الأداة", "Lire le texte sur la page du simulateur", "Read the text on the simulator page"])}</a>
              ) : (
                <p className="mt-2 text-xs text-slate-500">{t(["نص هذه المادة غير متوفر بعد في مكتبتنا.", "Le texte de cet article n'est pas encore dans notre bibliothèque.", "This article's text is not in our library yet."])}</p>
              )}
              {url && (
                <a href={url} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-block text-xs font-medium text-green-700 hover:underline">
                  {t(["النص الرسمي (PDF)", "Texte officiel (PDF)", "Official text (PDF)"])}
                </a>
              )}
            </details>
          );
        })}
      </div>
    </section>
  );
}
