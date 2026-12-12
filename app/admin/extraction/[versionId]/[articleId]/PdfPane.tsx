"use client";
// Right column: the official PDF drawn with pdf.js, opened on the page where
// the article starts, with page buttons, zoom and a jump back to the article.
// pdf.js is loaded only here, so public pages never download it.
import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

// One copy of each PDF per browser tab: moving between articles does not
// download the file again.
const docs = new Map<string, Promise<PDFDocumentProxy>>();
async function loadDoc(src: string) {
  if (!docs.has(src)) {
    docs.set(src, (async () => {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
      return pdfjs.getDocument({ url: src, withCredentials: true, disableFontFace: true }).promise;
    })());
  }
  return docs.get(src)!;
}

// Finds the line "المادة 7" / "الفصل 7" / "Article 7" on a page and returns
// its top, in page units from the top. Lines are rebuilt from text pieces
// that share a baseline; the number must match exactly (7 is not 17).
type TextItem = { str: string; transform: number[]; height: number };
function findHeading(items: TextItem[], number: string, pageHeight: number): { top: number; height: number } | null {
  const lines = new Map<number, TextItem[]>();
  for (const it of items) {
    if (!it.str?.trim()) continue;
    const y = Math.round(it.transform[5] / 3);
    lines.set(y, [...(lines.get(y) ?? []), it]);
  }
  const word = /(المادة|الفصل|article|art\.)/i;
  let best: { top: number; height: number } | null = null;
  for (const its of lines.values()) {
    const text = its.map((i) => i.str).join(" ");
    if (text.replace(/\s+/g, "").length > 40 || !word.test(text)) continue;
    const digits: string[] = text.match(/\d+(?:[.\-]\d+)?/g) ?? [];
    if (!digits.includes(number)) continue;
    const y = Math.max(...its.map((i) => i.transform[5]));
    const h = Math.max(...its.map((i) => i.height || 12));
    const top = pageHeight - y - h;
    if (!best || top < best.top) best = { top, height: h * 1.6 };
  }
  return best;
}

export default function PdfPane({ src, pageStart, pageEnd, pageCount, officialUrl, articleNumber }: {
  src: string; pageStart: number; pageEnd: number | null; pageCount: number | null; officialUrl?: string | null;
  articleNumber?: string;
}) {
  const [page, setPage] = useState(pageStart);
  const [zoom, setZoom] = useState(1);
  const [total, setTotal] = useState(pageCount ?? 0);
  const [state, setState] = useState<"loading" | "ok" | "error">("loading");
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mark, setMark] = useState<{ top: number; height: number } | null>(null);
  // The render in progress: a canvas takes one render at a time.
  const running = useRef<{ cancel: () => void; promise: Promise<void> } | null>(null);

  useEffect(() => setPage(pageStart), [pageStart, src]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setState("loading");
        const prev = running.current;
        if (prev) { prev.cancel(); await prev.promise.catch(() => {}); }
        const doc = await loadDoc(src);
        if (cancelled) return;
        setTotal(doc.numPages);
        const p = await doc.getPage(Math.min(Math.max(1, page), doc.numPages));
        const width = (box.current?.clientWidth ?? 600) - 4;
        const base = p.getViewport({ scale: 1 });
        const ratio = window.devicePixelRatio || 1;
        const vp = p.getViewport({ scale: (width / base.width) * zoom * ratio });
        const c = canvas.current;
        if (!c || cancelled) return;
        c.width = vp.width; c.height = vp.height;
        c.style.width = `${vp.width / ratio}px`; c.style.height = `${vp.height / ratio}px`;
        const t = p.render({ canvas: c, canvasContext: c.getContext("2d")!, viewport: vp });
        running.current = t;
        await t.promise;
        if (running.current === t) running.current = null;
        if (cancelled) return;
        setState("ok");
        // On the article's first page, scroll to its heading and mark it.
        let found: { top: number; height: number } | null = null;
        if (articleNumber && page === pageStart) {
          const content = await p.getTextContent();
          const hit = findHeading(content.items as TextItem[], articleNumber, base.height);
          if (hit) {
            const k = vp.scale / ratio;
            found = { top: c.offsetTop + hit.top * k - 4, height: hit.height * k + 8 };
          }
        }
        if (cancelled) return;
        setMark(found);
        box.current?.scrollTo({ top: found ? Math.max(0, found.top - 24) : 0, behavior: "smooth" });
      } catch (e) {
        if (!cancelled && (e as Error)?.name !== "RenderingCancelledException") setState("error");
      }
    })();
    return () => { cancelled = true; };
  }, [src, page, zoom, articleNumber, pageStart]);

  const last = total || 9999;
  const go = (p: number) => setPage(Math.min(Math.max(1, p), last));
  const span = pageEnd && pageEnd !== pageStart ? `${pageStart}–${pageEnd}` : `${pageStart}`;
  const inArticle = page >= pageStart && page <= (pageEnd ?? pageStart);

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-2">
      <div className="mb-2 flex flex-wrap items-center gap-1 px-1 text-sm text-slate-600">
        <button onClick={() => go(page - 1)} disabled={page <= 1} className="rounded border border-slate-300 px-2 disabled:opacity-40" aria-label="Page précédente">‹</button>
        <span className="min-w-[5.5rem] text-center">page {page}{total ? ` / ${total}` : ""}</span>
        <button onClick={() => go(page + 1)} disabled={page >= last} className="rounded border border-slate-300 px-2 disabled:opacity-40" aria-label="Page suivante">›</button>
        {inArticle
          ? <span className="rounded bg-green-50 px-2 text-green-800">Article : p. {span}</span>
          : <button onClick={() => setPage(pageStart)} className="rounded bg-green-600 px-2 text-white">↩ Article (p. {span})</button>}
        <span className="flex-1" />
        <button onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.2).toFixed(1)))} className="rounded border border-slate-300 px-2" aria-label="Réduire">−</button>
        <span className="w-10 text-center">{Math.round(zoom * 100)}%</span>
        <button onClick={() => setZoom((z) => Math.min(3, +(z + 0.2).toFixed(1)))} className="rounded border border-slate-300 px-2" aria-label="Agrandir">+</button>
        <a href={`${src}#page=${page}`} target="_blank" rel="noreferrer" className="ms-1 text-green-700 underline">Ouvrir</a>
        {officialUrl && <a href={officialUrl} target="_blank" rel="noreferrer" className="text-green-700 underline">Source</a>}
      </div>
      <div ref={box} className="relative min-h-[60vh] flex-1 overflow-auto rounded-lg border border-slate-100 bg-slate-100">
        <canvas ref={canvas} dir="ltr" className="mx-auto block bg-white shadow" />
        {mark && state === "ok" && (
          <div className="pointer-events-none absolute inset-x-2 rounded border-2 border-amber-400 bg-amber-200/30" style={{ top: mark.top, height: mark.height }} />
        )}
        {state === "loading" && <p className="absolute inset-x-0 top-4 text-center text-sm text-slate-500">Chargement du PDF…</p>}
        {state === "error" && <p className="absolute inset-x-0 top-4 text-center text-sm text-red-600">Le PDF n&apos;a pas pu être affiché. Utilisez « Ouvrir ».</p>}
      </div>
    </div>
  );
}
