"use client";

import { buildDocument, documentToText } from "../../lib/forms/documentLayout";
import { layoutPages, pageCss, PAGE_H, PAGE_W } from "../../lib/forms/documentPages";
import type { DocumentFormConfig, Locale } from "../../lib/forms/types";

export const EMBLEM_URL = "/document-emblem.png";

/**
 * Renders the document on A4 pages (the same pages as the preview) and turns
 * each page into one PDF page.
 */
export async function createPdfBlob(
  config: DocumentFormConfig,
  locale: Locale,
  data: Record<string, unknown>,
  refNumber: string,
): Promise<Blob> {
  const doc = buildDocument(config, locale, data, refNumber);

  // Off-screen, unscaled copy of the pages.
  const host = document.createElement("div");
  host.style.cssText = `position:fixed;top:0;left:-${PAGE_W + 200}px;width:${PAGE_W}px;pointer-events:none`;
  const style = document.createElement("style");
  style.textContent = pageCss;
  host.appendChild(style);
  const pagesHost = document.createElement("div");
  host.appendChild(pagesHost);
  document.body.appendChild(host);

  try {
    try { await document.fonts.ready; } catch {}
    const pages = layoutPages(pagesHost, doc, locale, EMBLEM_URL);
    await Promise.all([...pagesHost.querySelectorAll("img")].map((img) => img.decode().catch(() => {})));

    const [{ default: html2pdf }, { jsPDF }] = await Promise.all([import("html2pdf.js"), import("jspdf")]);
    const pdf = new jsPDF({ unit: "mm", format: "a4", orientation: "portrait" });
    pdf.setProperties({ title: doc.title, subject: doc.refNumber, creator: "AI-Mizan" });

    for (let i = 0; i < pages.length; i++) {
      const canvas: HTMLCanvasElement = await (html2pdf as any)()
        .set({ html2canvas: { scale: 2, useCORS: true, logging: false, width: PAGE_W, height: PAGE_H, windowWidth: PAGE_W } })
        .from(pages[i])
        .toCanvas()
        .get("canvas");
      if (i > 0) pdf.addPage();
      pdf.addImage(canvas.toDataURL("image/jpeg", 0.92), "JPEG", 0, 0, 210, 297);
    }
    return pdf.output("blob");
  } finally {
    host.remove();
  }
}

export function pdfFileName(config: DocumentFormConfig, locale: Locale, refNumber: string): string {
  return `${config.slug}-${locale}-${refNumber}.pdf`;
}

export async function generatePDF(
  config: DocumentFormConfig, locale: Locale, data: Record<string, unknown>, refNumber: string,
): Promise<void> {
  const blob = await createPdfBlob(config, locale, data, refNumber);
  saveBlob(blob, pdfFileName(config, locale, refNumber));
}

/** Opens the PDF in the browser's own viewer (a new tab), or downloads it where tabs are blocked. */
export async function viewPDF(
  config: DocumentFormConfig, locale: Locale, data: Record<string, unknown>, refNumber: string,
): Promise<void> {
  // Open the tab now, while the click still counts as a user action.
  const tab = window.open("", "_blank");
  const blob = await createPdfBlob(config, locale, data, refNumber);
  const url = URL.createObjectURL(blob);
  if (tab) tab.location.href = url;
  else saveBlob(blob, pdfFileName(config, locale, refNumber));
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function saveBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function documentText(
  config: DocumentFormConfig, locale: Locale, data: Record<string, unknown>, refNumber: string,
): string {
  return documentToText(buildDocument(config, locale, data, refNumber), locale);
}

/* ─── Download as TXT ────────────────────────────────────────── */
export function downloadAsTxt(
  config: DocumentFormConfig, locale: Locale, data: Record<string, unknown>, refNumber: string,
): void {
  const text = documentText(config, locale, data, refNumber);
  saveBlob(new Blob([text], { type: "text/plain;charset=utf-8" }), `${config.slug}-${locale}-${refNumber}.txt`);
}

/* ─── Share via WhatsApp ─────────────────────────────────────── */
export function shareViaWhatsApp(
  config: DocumentFormConfig, locale: Locale, data: Record<string, unknown>, refNumber: string,
): void {
  const text = documentText(config, locale, data, refNumber);
  const truncated = text.length > 4000 ? text.slice(0, 4000) + "\n\n..." : text;
  window.open(`https://wa.me/?text=${encodeURIComponent(truncated)}`, "_blank");
}
