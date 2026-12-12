"use client";

import ShareButton from "../ShareButton";

type ShareButtonsProps = {
  title: string;
  slug: string;
  shareParams?: Record<string, string>;
  dict: Record<string, string>;
};

export default function ShareButtons({ title, slug, shareParams, dict }: ShareButtonsProps) {
  function buildShareUrl() {
    if (typeof window === "undefined") return undefined;
    const params = shareParams ? "?" + new URLSearchParams(shareParams).toString() : "";
    return window.location.origin + "/simulateurs/" + slug + params;
  }

  return (
    <div className="border-t border-green-200 pt-4 mt-2 space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {/* Share sheet on phones, copy link on laptops */}
        <ShareButton title={title + " — AI-Mizan"} url={buildShareUrl()} className="w-full" />
        <button
          type="button"
          onClick={() => window.print()}
          className="w-full rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
        >
          {dict.simDownloadPDF || "طباعة PDF"}
        </button>
      </div>

      <p className="text-xs text-amber-800 pt-1">{dict.simResultDisclaimer}</p>
    </div>
  );
}
