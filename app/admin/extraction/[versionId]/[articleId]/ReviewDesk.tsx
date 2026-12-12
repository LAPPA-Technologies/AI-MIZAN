"use client";
// The one-screen review desk: article list on the left, text and buttons in
// the middle, official PDF on the right. Nothing scrolls but the three panels,
// the buttons are always visible, and moving between articles is instant:
// the whole version is loaded once and actions update it in place.
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { deskApprove, deskComment, deskSave, deskSendBack, logout, type DeskResult, type DeskText } from "../../actions";
import PdfPane from "./PdfPane";

export type DeskArticle = DeskText & {
  articleId: string; number: string; heading: string | null; rawText: string;
  checks: string[]; aiChanges: [string, string][]; pageStart: number | null; pageEnd: number | null;
};

type Props = {
  articles: DeskArticle[]; startId: string; versionId: string; lang: string;
  user: { id: string; name: string; role: string };
  perms: { edit: boolean; check: boolean; approve: boolean }; locked: boolean;
  pdf: { src: string; pageCount: number | null; officialUrl: string | null } | null;
  lawLabel: string; otherLang: string | null; flagLabels: Record<string, string>;
};

const STATUS: Record<DeskText["status"], { label: string; row: string; badge: string }> = {
  EXTRACTED: { label: "À vérifier", row: "border-s-4 border-slate-300 text-slate-700 hover:bg-slate-100", badge: "bg-slate-200 text-slate-700" },
  SENT_BACK: { label: "Renvoyé", row: "border-s-4 border-red-500 bg-red-50 text-red-800 hover:bg-red-100", badge: "bg-red-600 text-white" },
  CHECKED: { label: "Vérifié", row: "border-s-4 border-blue-500 bg-blue-50 text-blue-800 hover:bg-blue-100", badge: "bg-blue-600 text-white" },
  APPROVED: { label: "Approuvé", row: "border-s-4 border-green-600 bg-green-50 text-green-800 hover:bg-green-100", badge: "bg-green-600 text-white" },
};
const FILTERS: [string, string][] = [
  ["all", "Tous"], ["todo", "À vérifier"], ["SENT_BACK", "Renvoyés"], ["CHECKED", "Vérifiés"], ["APPROVED", "Approuvés"], ["flagged", "⚠ Alertes"],
];

export default function ReviewDesk(p: Props) {
  const [articles, setArticles] = useState(p.articles);
  const [currentId, setCurrentId] = useState(p.startId);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [sendBackOpen, setSendBackOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [panel, setPanel] = useState<"none" | "history" | "raw">("none");
  const listRef = useRef<HTMLDivElement>(null);

  const idx = articles.findIndex((a) => a.articleId === currentId);
  const a = articles[idx];
  const draft = drafts[a.articleId] ?? a.text;
  const dirty = draft.trim() !== a.text.trim();
  const rtl = p.lang === "ar";

  const shown = useMemo(() => articles.filter((x) =>
    (!q || x.number.startsWith(q.trim())) &&
    (filter === "all" ? true
      : filter === "todo" ? x.status === "EXTRACTED" || x.status === "SENT_BACK"
      : filter === "flagged" ? x.checks.length + x.aiChanges.length > 0
      : x.status === filter)), [articles, q, filter]);

  const go = useCallback((id: string) => {
    setCurrentId(id); setSendBackOpen(false); setPanel("none");
    window.history.replaceState(null, "", `/admin/extraction/${p.versionId}/${id}?lang=${p.lang}`);
  }, [p.versionId, p.lang]);

  // Neighbours in the list as filtered, falling back to law order.
  const order = shown.some((x) => x.articleId === currentId) ? shown : articles;
  const pos = order.findIndex((x) => x.articleId === currentId);
  const prevId = pos > 0 ? order[pos - 1].articleId : null;
  const nextId = pos >= 0 && pos < order.length - 1 ? order[pos + 1].articleId : null;

  useEffect(() => {
    listRef.current?.querySelector(`[data-id="${currentId}"]`)?.scrollIntoView({ block: "nearest" });
  }, [currentId]);

  const apply = (articleId: string, t: DeskText) =>
    setArticles((all) => all.map((x) => (x.articleId === articleId ? { ...x, ...t } : x)));

  // Run an action: update the screen at once, then confirm with the server.
  async function run(optimistic: Partial<DeskText> | null, call: () => Promise<DeskResult>, done: string, thenNext: boolean) {
    const before = a;
    const id = a.articleId;
    setBusy(true); setToast(null);
    if (optimistic) apply(id, { ...a, ...optimistic });
    if (thenNext && nextId) go(nextId);
    const r = await call();
    setBusy(false);
    if (r.ok) {
      apply(id, r.text);
      setDrafts((d) => { const n = { ...d }; delete n[id]; return n; });
      setToast({ kind: "ok", text: `Art. ${before.number} : ${done}` });
    } else {
      apply(id, before);
      setToast({ kind: "error", text: `Art. ${before.number} : ${r.error}` });
    }
  }

  const sameChecker = a.checkedById === p.user.id;
  const canVerify = !p.locked && p.perms.check && (a.status === "EXTRACTED" || a.status === "SENT_BACK");
  const canSave = !p.locked && p.perms.edit && a.status !== "APPROVED";
  const canApprove = !p.locked && p.perms.approve && a.status === "CHECKED" && !sameChecker;
  const canSendBack = !p.locked && p.perms.approve && (a.status === "CHECKED" || a.status === "APPROVED");

  const verify = () => run({ status: "CHECKED", checkedById: p.user.id, checkedBy: p.user.name, text: draft.trim() },
    () => deskSave(a.id, draft, true), "vérifié", true);
  const save = () => run(null, () => deskSave(a.id, draft, false), "enregistré", false);
  const approve = () => run({ status: "APPROVED", approvedBy: p.user.name }, () => deskApprove(a.id), "approuvé", true);
  const sendBack = () => run({ status: "SENT_BACK", approvedBy: null }, () => deskSendBack(a.id, comment), "renvoyé", false)
    .then(() => { setComment(""); setSendBackOpen(false); });
  const addComment = () => run(null, () => deskComment(a.id, comment), "commentaire ajouté", false).then(() => setComment(""));

  // Keyboard: Ctrl+Enter = main action, Alt+↓ / Alt+↑ = next / previous article.
  const primary = canVerify ? verify : canApprove ? approve : null;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key === "Enter" && primary && !busy) { e.preventDefault(); primary(); }
      if (e.altKey && e.key === "ArrowDown" && nextId) { e.preventDefault(); go(nextId); }
      if (e.altKey && e.key === "ArrowUp" && prevId) { e.preventDefault(); go(prevId); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  useEffect(() => { if (toast?.kind === "ok") { const t = setTimeout(() => setToast(null), 2500); return () => clearTimeout(t); } }, [toast]);

  const counts = useMemo(() => {
    const c = { EXTRACTED: 0, SENT_BACK: 0, CHECKED: 0, APPROVED: 0 };
    for (const x of articles) c[x.status]++;
    return c;
  }, [articles]);
  const st = STATUS[a.status];

  return (
    <div dir="ltr" className="fixed inset-0 z-[60] flex flex-col bg-slate-100 text-slate-900">
      {/* Top bar */}
      <header className="flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-2 text-sm">
        <Link href="/admin/extraction" className="font-semibold">Vérification des lois</Link>
        <span className="text-slate-400">/</span>
        <Link href={`/admin/extraction/${p.versionId}?lang=${p.lang}`} className="truncate text-slate-600 hover:underline">{p.lawLabel}</Link>
        <span className="rounded bg-slate-100 px-1.5 text-xs font-semibold uppercase">{p.lang}</span>
        {p.otherLang && <a href={`/admin/extraction/${p.versionId}/${currentId}?lang=${p.otherLang}`} className="text-xs text-green-700 underline">Voir en {p.otherLang.toUpperCase()}</a>}
        <div className="ms-auto flex items-center gap-3 text-xs">
          <span className="hidden md:inline">
            <b className="text-green-700">{counts.APPROVED}</b> approuvés · <b className="text-blue-700">{counts.CHECKED}</b> vérifiés ·{" "}
            <b className="text-red-700">{counts.SENT_BACK}</b> renvoyés · <b>{counts.EXTRACTED}</b> à vérifier
          </span>
          <span className="text-slate-500">{p.user.name} · {p.user.role}</span>
          <form action={logout}><button className="rounded border border-slate-300 px-2 py-0.5">Déconnexion</button></form>
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[190px_minmax(0,1fr)_minmax(0,1fr)] gap-2 p-2">
        {/* Article list */}
        <aside className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-white">
          <div className="space-y-1.5 border-b border-slate-100 p-2">
            <input value={q} onChange={(e) => setQ(e.target.value)} inputMode="numeric" placeholder="Aller à l'article n°"
              className="w-full rounded-md border border-slate-300 px-2 py-1 text-sm" />
            <select value={filter} onChange={(e) => setFilter(e.target.value)} className="w-full rounded-md border border-slate-300 px-1 py-1 text-sm">
              {FILTERS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
            <div className="flex flex-wrap gap-x-2 gap-y-0.5 text-[10px] text-slate-500">
              <span><i className="me-1 inline-block h-2 w-2 rounded-full bg-slate-300" />à vérifier</span>
              <span><i className="me-1 inline-block h-2 w-2 rounded-full bg-red-500" />renvoyé</span>
              <span><i className="me-1 inline-block h-2 w-2 rounded-full bg-blue-500" />vérifié</span>
              <span><i className="me-1 inline-block h-2 w-2 rounded-full bg-green-600" />approuvé</span>
            </div>
          </div>
          <div ref={listRef} className="min-h-0 flex-1 overflow-y-auto p-1 text-sm">
            {shown.map((x) => (
              <button key={x.articleId} data-id={x.articleId} onClick={() => go(x.articleId)}
                className={`mb-0.5 flex w-full items-center gap-2 rounded-md px-2 py-1 text-start ${STATUS[x.status].row} ${x.articleId === currentId ? "ring-2 ring-slate-800 font-semibold" : ""}`}>
                <span className="flex-1">Art. {x.number}</span>
                {x.checks.length + x.aiChanges.length > 0 && x.status !== "APPROVED" && <span title="Alerte de l'extraction" className="text-amber-600">⚠</span>}
                {x.pageStart != null && <span className="text-[10px] opacity-60">p.{x.pageStart}</span>}
              </button>
            ))}
            {shown.length === 0 && <p className="p-2 text-slate-400">Aucun article</p>}
          </div>
        </aside>

        {/* Text and actions */}
        <section className="flex min-h-0 flex-col rounded-xl border border-slate-200 bg-white">
          <div className="flex items-center gap-2 border-b border-slate-100 px-3 py-2">
            <h1 className="text-lg font-bold">Article {a.number}</h1>
            <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${st.badge}`}>{st.label}</span>
            <span className="truncate text-xs text-slate-500">
              {a.checkedBy && `vérifié par ${a.checkedBy}`}{a.approvedBy && ` · approuvé par ${a.approvedBy}`}
            </span>
            <span className="ms-auto truncate text-xs text-slate-500" dir={rtl ? "rtl" : "ltr"}>{a.heading}</span>
          </div>

          {(a.checks.length > 0 || a.aiChanges.length > 0 || a.comments.some((c) => c.open)) && (
            <div className="max-h-28 space-y-1 overflow-y-auto border-b border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              {a.checks.map((c) => <p key={c}>⚠ {p.flagLabels[c] ?? c}</p>)}
              {a.comments.filter((c) => c.open).map((c) => <p key={c.id} className="text-red-800">💬 {c.author} : {c.body}</p>)}
              {a.aiChanges.length > 0 && (
                <p dir={rtl ? "rtl" : "ltr"}>
                  <span className="font-semibold" dir="ltr">Mots corrigés automatiquement, à vérifier : </span>
                  {a.aiChanges.map(([b, x], i) => (
                    <span key={i} className="me-2 inline-block rounded bg-white px-1"><s className="text-red-700">{b}</s> → <span className="text-green-800">{x}</span></span>
                  ))}
                </p>
              )}
            </div>
          )}

          <textarea value={draft} onChange={(e) => setDrafts((d) => ({ ...d, [a.articleId]: e.target.value }))}
            readOnly={!canSave} dir={rtl ? "rtl" : "ltr"} spellCheck={false}
            style={{ caretColor: "#dc2626" }}
            className={`min-h-0 flex-1 cursor-text resize-none p-4 leading-9 outline-none focus:ring-2 focus:ring-inset focus:ring-blue-200 ${rtl ? "font-arabic text-xl" : "text-base"} ${canSave ? "" : "bg-slate-50"}`} />

          {panel !== "none" && (
            <div className="max-h-40 overflow-y-auto border-t border-slate-100 px-3 py-2 text-xs text-slate-600">
              {panel === "raw"
                ? <p className="whitespace-pre-wrap" dir={rtl ? "rtl" : "ltr"}>{a.rawText}</p>
                : a.comments.length === 0 ? <p>Aucun commentaire.</p>
                : a.comments.map((c) => <p key={c.id} className={c.open ? "" : "text-slate-400"}>{new Date(c.at).toLocaleString("fr-MA")} · {c.author} : {c.body}</p>)}
            </div>
          )}

          {sendBackOpen && (
            <div className="flex gap-2 border-t border-slate-100 p-2">
              <input autoFocus value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Ce qui ne correspond pas au PDF…"
                className="flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm" />
              <button onClick={sendBack} disabled={!comment.trim() || busy} className="rounded-md bg-red-600 px-3 text-sm font-medium text-white disabled:opacity-40">Renvoyer</button>
            </div>
          )}

          {/* Action bar: always visible */}
          <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 bg-slate-50 px-3 py-2">
            <button onClick={() => prevId && go(prevId)} disabled={!prevId} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm disabled:opacity-40">← Préc.</button>
            <button onClick={() => nextId && go(nextId)} disabled={!nextId} className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm disabled:opacity-40">Suiv. →</button>
            <span className="flex-1" />
            {canSave && dirty && (
              <button onClick={save} disabled={busy} className="rounded-md border border-slate-400 bg-white px-3 py-1.5 text-sm">Enregistrer</button>
            )}
            {canVerify && (
              <button onClick={verify} disabled={busy} title="Ctrl+Entrée"
                className="rounded-md bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
                ✓ Conforme au PDF{dirty ? " (avec corrections)" : ""} → suivant
              </button>
            )}
            {canApprove && (
              <button onClick={approve} disabled={busy} title="Ctrl+Entrée"
                className="rounded-md bg-green-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50">
                ✓ J&apos;approuve → suivant
              </button>
            )}
            {!p.locked && p.perms.approve && a.status === "CHECKED" && sameChecker && (
              <span className="text-xs text-slate-500">Vous l&apos;avez vérifié : une autre personne doit approuver.</span>
            )}
            {canSendBack && (
              <button onClick={() => setSendBackOpen((o) => !o)} className="rounded-md border border-red-400 px-3 py-1.5 text-sm text-red-700">Renvoyer…</button>
            )}
            <div className="relative">
              <select value={panel} onChange={(e) => setPanel(e.target.value as typeof panel)} className="rounded-md border border-slate-300 bg-white px-1 py-1.5 text-xs">
                <option value="none">Plus…</option>
                <option value="history">Historique ({a.comments.length})</option>
                <option value="raw">Texte brut</option>
              </select>
            </div>
          </div>
          {panel === "history" && (
            <div className="flex gap-2 border-t border-slate-100 p-2">
              <input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Ajouter un commentaire" className="flex-1 rounded-md border border-slate-300 px-2 py-1 text-sm" />
              <button onClick={addComment} disabled={!comment.trim() || busy} className="rounded-md border border-slate-300 px-3 text-sm">Envoyer</button>
            </div>
          )}
        </section>

        {/* Official PDF */}
        <section className="min-h-0">
          {p.pdf
            ? <PdfPane src={p.pdf.src} pageStart={a.pageStart ?? 1} pageEnd={a.pageEnd} pageCount={p.pdf.pageCount} officialUrl={p.pdf.officialUrl} articleNumber={a.number} />
            : <p className="rounded-xl border border-slate-200 bg-white p-4 text-slate-500">Pas de PDF lié.</p>}
        </section>
      </div>

      {toast && (
        <div className={`fixed bottom-4 left-1/2 z-[70] -translate-x-1/2 rounded-lg px-4 py-2 text-sm shadow-lg ${toast.kind === "ok" ? "bg-slate-900 text-white" : "bg-red-600 text-white"}`}>
          {toast.text}
          {toast.kind === "error" && <button onClick={() => setToast(null)} className="ms-3 underline">OK</button>}
        </div>
      )}
    </div>
  );
}
