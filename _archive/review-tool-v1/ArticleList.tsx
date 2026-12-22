"use client";
// Left column of the review screen: every article of the version, with its
// status, a search box and a status filter. Keeps the open article in view.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

export type ListItem = { id: string; number: string; status: string; flagged: boolean; page: number | null };

const DOT: Record<string, string> = {
  EXTRACTED: "bg-slate-300", SENT_BACK: "bg-amber-500", CHECKED: "bg-blue-500", APPROVED: "bg-green-600",
};
const FILTERS: [string, string][] = [
  ["all", "Tous"], ["todo", "À vérifier"], ["CHECKED", "Vérifiés"], ["APPROVED", "Approuvés"], ["flagged", "⚠ Alertes"],
];

export default function ArticleList({ items, currentId, hrefBase, query }: { items: ListItem[]; currentId: string; hrefBase: string; query: string }) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const current = useRef<HTMLAnchorElement>(null);

  const shown = useMemo(() => items.filter((a) =>
    (!q || a.number.startsWith(q.trim())) &&
    (filter === "all" ? true
      : filter === "todo" ? a.status === "EXTRACTED" || a.status === "SENT_BACK"
      : filter === "flagged" ? a.flagged
      : a.status === filter)), [items, q, filter]);

  useEffect(() => { current.current?.scrollIntoView({ block: "center" }); }, [currentId]);

  const done = items.filter((a) => a.status === "APPROVED").length;
  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white">
      <div className="space-y-2 border-b border-slate-100 p-2">
        <p className="px-1 text-xs text-slate-500">{done}/{items.length} approuvés</p>
        <input value={q} onChange={(e) => setQ(e.target.value)} inputMode="numeric" placeholder="N° d'article"
          className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm" />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-full rounded-md border border-slate-300 px-1 py-1 text-sm">
          {FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </div>
      <nav className="flex-1 overflow-y-auto p-1 text-sm">
        {shown.map((a) => (
          <Link key={a.id} href={`${hrefBase}/${a.id}${query}`}
            ref={a.id === currentId ? current : undefined}
            className={`flex items-center gap-2 rounded-md px-2 py-1 ${a.id === currentId ? "bg-green-50 font-semibold text-green-800" : "text-slate-700 hover:bg-slate-50"}`}>
            <span className={`h-2 w-2 shrink-0 rounded-full ${DOT[a.status] ?? "bg-slate-300"}`} />
            <span className="flex-1">Art. {a.number}</span>
            {a.flagged && <span title="Alerte">⚠</span>}
            {a.page != null && <span className="text-[11px] text-slate-400">p.{a.page}</span>}
          </Link>
        ))}
        {shown.length === 0 && <p className="p-2 text-slate-400">Aucun article</p>}
      </nav>
    </div>
  );
}
