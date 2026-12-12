"use client";

import { useEffect, useState } from "react";

// One share button for every page: on phones it opens the system share sheet
// (WhatsApp, Instagram, Facebook, Messages…); where the browser has no share
// sheet (most laptops) it copies the link instead.
type Props = {
  title: string;
  text?: string;
  url?: string; // defaults to the current page
  lang?: string; // defaults to the page's <html lang>
  className?: string;
};

const L = {
  share: { ar: "مشاركة", fr: "Partager", en: "Share" },
  copy: { ar: "نسخ الرابط", fr: "Copier le lien", en: "Copy link" },
  copied: { ar: "تم نسخ الرابط", fr: "Lien copié", en: "Link copied" },
};

export default function ShareButton({ title, text, url, lang: langProp, className = "" }: Props) {
  const [pageLang, setPageLang] = useState("ar");
  const lang = langProp ?? pageLang;
  const pick = (t: { ar: string; fr: string; en: string }) => (lang === "ar" ? t.ar : lang === "fr" ? t.fr : t.en);
  const [canShare, setCanShare] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    setPageLang(document.documentElement.lang || "ar");
    // Share sheets are for touch devices; desktop Chrome/Edge also expose navigator.share but a link copy is clearer there.
    setCanShare(typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches);
  }, []);

  async function onClick() {
    const link = url ?? window.location.href;
    if (canShare) {
      try {
        await navigator.share({ title, text, url: link });
      } catch {
        /* user closed the sheet */
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      window.prompt(pick(L.copy), link);
      return;
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors ${className}`}
    >
      {canShare ? (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden>
          <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
          <line x1="8.6" y1="13.5" x2="15.4" y2="17.5" /><line x1="15.4" y1="6.5" x2="8.6" y2="10.5" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden>
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </svg>
      )}
      <span>{copied ? pick(L.copied) : canShare ? pick(L.share) : pick(L.copy)}</span>
    </button>
  );
}
