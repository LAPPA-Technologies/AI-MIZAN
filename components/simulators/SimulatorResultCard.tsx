"use client";

import ShareButton from "../ShareButton";

interface SimulatorResultCardProps {
  title: string;
  slug: string;
  children: React.ReactNode;
  lang: string;
  shareParams?: Record<string, string>;
  disclaimer?: string;
  dict: Record<string, string>;
  onReset?: () => void;
}

export default function SimulatorResultCard({
  title,
  slug,
  children,
  lang,
  shareParams,
  disclaimer,
  dict,
  onReset,
}: SimulatorResultCardProps) {
  const isRtl = lang === "ar";

  function buildShareUrl() {
    if (typeof window === "undefined") return "";
    const params = shareParams ? "?" + new URLSearchParams(shareParams).toString() : "";
    return window.location.origin + "/simulateurs/" + slug + params;
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div
      dir={isRtl ? "rtl" : "ltr"}
      className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50 p-5"
    >
      {/* Result title + action buttons */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-semibold text-emerald-900">{dict.simResultTitle || title}</h3>
        <div className="flex flex-col gap-2 sm:flex-row">
          <ShareButton title={title + " — AI-Mizan"} url={buildShareUrl() || undefined} lang={lang} />

          {/* Download PDF */}
          <button
            onClick={handlePrint}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="16" height="16">
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            <span>{dict.simDownloadPDF}</span>
          </button>
        </div>
      </div>

      {/* Calculator results */}
      {children}

      {/* Disclaimer */}
      <p className="mt-4 border-t border-emerald-100 pt-3 text-xs text-amber-800">
        {disclaimer ?? dict.simResultDisclaimer}
      </p>

      {/* Reset */}
      {onReset && (
        <button
          onClick={onReset}
          className="mt-3 text-sm text-emerald-700 hover:text-emerald-900 hover:underline"
        >
          {isRtl ? dict.simNewCalculation + " →" : "← " + dict.simNewCalculation}
        </button>
      )}
    </div>
  );
}
