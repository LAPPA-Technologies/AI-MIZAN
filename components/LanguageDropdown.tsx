"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import { useLocale } from "../lib/i18nClient";
import type { Locale } from "../lib/i18nData";

const OPTIONS: { value: Locale; label: string; flagCode: string }[] = [
  { value: "ar", label: "العربية", flagCode: "ma" },
  { value: "fr", label: "Français", flagCode: "fr" },
  { value: "en", label: "English", flagCode: "gb" },
];

export default function LanguageDropdown() {
  const [open, setOpen] = useState(false);
  const locale = useLocale();
  const router = useRouter();
  const [switching, startSwitch] = useTransition();
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("click", onDoc);
    return () => document.removeEventListener("click", onDoc);
  }, []);

  const switchTo = (value: Locale) => {
    setOpen(false);
    document.cookie = `locale=${value}; path=/; max-age=31536000; SameSite=Lax`;
    // /fr/... and /en/... fix the language, so go back to the plain address.
    const { pathname, search, hash } = window.location;
    const plain = pathname.replace(/^\/(fr|en)(?=\/|$)/, "") || "/";
    startSwitch(() => {
      if (plain !== pathname) window.location.assign(plain + search + hash);
      // Text, direction and menus all change together when the new page is ready.
      else router.refresh();
    });
  };

  const currentOption = OPTIONS.find((o) => o.value === locale);

  return (
    <div ref={ref} className="relative">
      {/* Hide the old language while the new one loads */}
      {switching && createPortal(
        <div role="status" aria-live="polite" className="fixed inset-0 z-[100] flex items-center justify-center bg-white/95">
          <span className="h-8 w-8 animate-spin rounded-full border-4 border-green-100 border-t-green-700" />
        </div>,
        document.body
      )}
      <button
        type="button"
        onClick={() => setOpen((s) => !s)}
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-sm font-medium text-slate-700 shadow-sm hover:shadow-md transition"
      >
        {currentOption && (
          <img
            src={`https://flagcdn.com/${currentOption.flagCode}.svg`}
            alt={currentOption.label}
            width="20"
            height="15"
            className="rounded-sm"
          />
        )}
        <span className="hidden sm:inline-block">{currentOption?.label}</span>
        <svg className="w-3 h-3 text-slate-400" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M6 8l4 4 4-4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div className="absolute left-0 mt-2 w-44 rounded-lg bg-white border border-slate-100 shadow-lg py-1 z-50">
          {OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => switchTo(opt.value)}
              className={`w-full text-left px-3 py-2 text-sm flex items-center gap-3 hover:bg-slate-50 transition ${locale === opt.value ? "bg-slate-50 font-semibold" : "text-slate-700"}`}
            >
              <img
                src={`https://flagcdn.com/${opt.flagCode}.svg`}
                alt={opt.label}
                width="20"
                height="15"
                className="rounded-sm"
              />
              <span className="truncate">{opt.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
