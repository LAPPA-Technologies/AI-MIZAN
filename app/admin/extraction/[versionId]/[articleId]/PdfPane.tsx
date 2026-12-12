"use client";
// Right column: the official PDF, opened on the page where the article starts,
// with buttons to move page by page and to jump back to the article.
import { useEffect, useState } from "react";

export default function PdfPane({ src, pageStart, pageEnd, pageCount, officialUrl }: {
  src: string; pageStart: number; pageEnd: number | null; pageCount: number | null; officialUrl?: string | null;
}) {
  const [page, setPage] = useState(pageStart);
  useEffect(() => setPage(pageStart), [pageStart, src]);
  const last = pageCount ?? 9999;
  const go = (p: number) => setPage(Math.min(Math.max(1, p), last));
  const span = pageEnd && pageEnd !== pageStart ? `${pageStart}–${pageEnd}` : `${pageStart}`;

  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-2">
      <div className="mb-2 flex flex-wrap items-center gap-1 px-1 text-sm text-slate-600">
        <button onClick={() => go(page - 1)} disabled={page <= 1} className="rounded border border-slate-300 px-2 disabled:opacity-40">‹</button>
        <span className="min-w-[5.5rem] text-center">page {page}{pageCount ? ` / ${pageCount}` : ""}</span>
        <button onClick={() => go(page + 1)} disabled={page >= last} className="rounded border border-slate-300 px-2 disabled:opacity-40">›</button>
        {page !== pageStart && (
          <button onClick={() => setPage(pageStart)} className="rounded bg-green-600 px-2 text-white">↩ Article (p. {span})</button>
        )}
        <span className="flex-1" />
        <a href={`${src}#page=${page}`} target="_blank" rel="noreferrer" className="text-green-700 underline">Plein écran</a>
        {officialUrl && <a href={officialUrl} target="_blank" rel="noreferrer" className="text-green-700 underline">Source</a>}
      </div>
      {/* The key forces a fresh load so the browser honours #page. */}
      <iframe key={page} src={`${src}#page=${page}&view=FitH&navpanes=0&toolbar=0`} title="PDF officiel"
        className="min-h-[60vh] w-full flex-1 rounded-lg border border-slate-100" />
    </div>
  );
}
