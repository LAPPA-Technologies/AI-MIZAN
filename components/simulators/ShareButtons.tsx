"use client";

import { useEffect, useRef, useState } from "react";
import ShareButton from "../ShareButton";
import { useLocale } from "../../lib/i18nClient";

type ShareButtonsProps = {
  title: string;
  slug: string;
  /** The inputs of the result; the shared link and picture are built from them. */
  shareParams?: Record<string, string>;
  dict: Record<string, string>;
};

const L = {
  image: { ar: "مشاركة كصورة", fr: "Partager en image", en: "Share as image" },
  download: { ar: "تحميل الصورة", fr: "Télécharger l'image", en: "Download image" },
  busy: { ar: "جار التحضير…", fr: "Préparation…", en: "Preparing…" },
  failed: { ar: "تعذر تحضير الصورة", fr: "Image indisponible", en: "Image unavailable" },
};

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Casablanca" });

export default function ShareButtons({ title, slug, shareParams, dict }: ShareButtonsProps) {
  const lang = useLocale();
  const pick = (t: { ar: string; fr: string; en: string }) => (lang === "ar" ? t.ar : lang === "fr" ? t.fr : t.en);
  const query = shareParams && Object.keys(shareParams).length ? new URLSearchParams(shareParams).toString() : "";
  // The link opens in the sharer's language: /fr/... and /en/... carry it, Arabic has the plain address.
  const path = `${lang === "ar" ? "" : `/${lang}`}/simulateurs/${slug}${query ? `?${query}` : ""}`;
  const imageUrl = query ? `/api/share-card/${slug}?${new URLSearchParams({ lang, d: today(), ...shareParams })}` : null;

  const [origin, setOrigin] = useState("");
  const [touch, setTouch] = useState(false);
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");
  const image = useRef<{ url: string; file: Promise<File | null> } | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    setTouch(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  // Fetch the picture ahead of the tap: phones only open the share sheet straight after a tap,
  // not after waiting for a download.
  const loadImage = (url: string) => {
    if (image.current?.url !== url) {
      image.current = {
        url,
        file: fetch(url)
          .then((r) => (r.ok ? r.blob() : Promise.reject()))
          .then((b) => new File([b], `ai-mizan-${slug}.png`, { type: "image/png" }))
          .catch(() => null),
      };
    }
    return image.current.file;
  };
  useEffect(() => {
    if (!imageUrl) return;
    const id = setTimeout(() => loadImage(imageUrl), 400);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageUrl]);

  async function shareImage() {
    if (!imageUrl) return;
    setState("busy");
    const file = await loadImage(imageUrl);
    if (!file) {
      setState("failed");
      setTimeout(() => setState("idle"), 2500);
      return;
    }
    setState("idle");
    const link = origin + path;
    if (touch && navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({ files: [file], title: `${title} — AI-Mizan`, text: `${title} — AI-Mizan\n${link}` });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return; // the user closed the sheet
      }
    }
    // Computers, and phones that cannot share files: save the picture instead.
    const a = document.createElement("a");
    a.href = URL.createObjectURL(file);
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  }

  return (
    <div className="border-t border-green-200 pt-4 mt-2 space-y-2">
      <div className="grid grid-cols-2 gap-2">
        {/* Share sheet on phones, copy link on laptops. The link shows the result's picture in WhatsApp and others. */}
        <ShareButton title={title + " — AI-Mizan"} url={origin ? origin + path : undefined} className="w-full" />
        {imageUrl ? (
          <button
            type="button"
            onClick={shareImage}
            disabled={state === "busy"}
            className="inline-flex w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-200 bg-white px-2 py-2.5 text-[13px] sm:gap-2 sm:px-4 sm:text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-60"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18" aria-hidden>
              <rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" />
            </svg>
            <span>{state === "busy" ? pick(L.busy) : state === "failed" ? pick(L.failed) : touch ? pick(L.image) : pick(L.download)}</span>
          </button>
        ) : (
          <PrintButton label={dict.simDownloadPDF} />
        )}
      </div>
      {imageUrl && <PrintButton label={dict.simDownloadPDF} subtle />}

      <p className="text-xs text-amber-800 pt-1">{dict.simResultDisclaimer}</p>
    </div>
  );
}

function PrintButton({ label, subtle = false }: { label?: string; subtle?: boolean }) {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className={
        subtle
          ? "w-full rounded-lg py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 hover:bg-white/60 transition-colors"
          : "w-full rounded-lg border border-slate-200 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors"
      }
    >
      {label || "طباعة PDF"}
    </button>
  );
}
