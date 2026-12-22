"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { DocumentFormConfig, Locale } from "../../lib/forms/types";
import { buildDocument, documentToText } from "../../lib/forms/documentLayout";
import { layoutPages, pageCss, PAGE_H, PAGE_W } from "../../lib/forms/documentPages";
import { t as tr } from "../../lib/forms/translations";
import { EMBLEM_URL } from "./PDFGenerator";
import { useClientDictionary } from "../../lib/i18nClient";

interface DocumentPreviewProps {
  config: DocumentFormConfig;
  locale: Locale;
  data: Record<string, unknown>;
  refNumber: string;
  previewLang: Locale;
  onChangeLang: (lang: Locale) => void;
}

const GAP = 16;

/** Shows the document on the same A4 pages that go into the PDF, scaled to fit. */
export default function DocumentPreview({ config, locale, data, refNumber, previewLang, onChangeLang }: DocumentPreviewProps) {
  const dict = useClientDictionary();
  const isRTL = locale === "ar";
  const doc = useMemo(() => buildDocument(config, previewLang, data, refNumber), [config, previewLang, data, refNumber]);

  const frameRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  const [pageCount, setPageCount] = useState(1);
  const [copied, setCopied] = useState(false);
  // Pages can only be measured while the preview is shown (it is hidden on phones until the end).
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !visible) return;
    let live = true;
    const run = () => { if (live) setPageCount(layoutPages(host, doc, previewLang, EMBLEM_URL).length); };
    run();
    // Measure again once the web fonts are in: line breaks depend on them.
    document.fonts?.ready.then(run).catch(() => {});
    return () => { live = false; };
  }, [doc, previewLang, visible]);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const ro = new ResizeObserver(([e]) => {
      const width = e.contentRect.width;
      setVisible(width > 0);
      if (width > 0) setScale(Math.min(1, (width - 2) / PAGE_W));
    });
    ro.observe(frame);
    return () => ro.disconnect();
  }, []);

  const copyText = () => {
    navigator.clipboard.writeText(documentToText(doc, previewLang)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }).catch(() => {});
  };

  return (
    <div className="flex flex-col h-full" dir={isRTL ? "rtl" : "ltr"}>
      <style>{pageCss + `.mzd-stack .mzd-page{margin:0 0 ${GAP}px;box-shadow:0 1px 3px rgba(15,23,42,.12),0 8px 24px rgba(15,23,42,.08)}`}</style>

      <div className="flex items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-bold text-slate-700">{tr("preview", locale)}</h3>
          <p className="text-[11px] text-slate-500">{tr("pagePreviewNote", locale)}</p>
        </div>
        <div className="flex gap-1 shrink-0">
          {(["ar", "fr", "en"] as Locale[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onChangeLang(lang)}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                previewLang === lang ? "bg-slate-800 text-white" : "bg-slate-100 text-slate-500 hover:bg-slate-200"
              }`}
            >
              {lang === "ar" ? dict.languageArabic : lang === "fr" ? dict.languageFrench : dict.languageEnglish}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 max-h-[78vh] overflow-auto rounded-lg bg-slate-200/70 p-3 sm:p-4">
        <div ref={frameRef} dir="ltr" className="mx-auto" style={{ maxWidth: PAGE_W }}>
          <div style={{ height: pageCount * (PAGE_H + GAP) * scale - GAP * scale, overflow: "hidden" }}>
            <div
              ref={hostRef}
              className="mzd-stack"
              style={{ width: PAGE_W, transform: `scale(${scale})`, transformOrigin: "top left" }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button
          type="button"
          onClick={copyText}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          {copied ? "✓" : tr("copy", locale)}
        </button>
        <span className="text-[10px] text-slate-400 ms-auto">{refNumber}</span>
      </div>
    </div>
  );
}
