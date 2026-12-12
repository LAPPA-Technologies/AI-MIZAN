import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "../../../../../lib/prisma";
import { can, getReviewUser } from "../../../../../lib/reviewAuth";
import { addComment, approveText, checkText, saveText, sendBack } from "../../actions";
import { FLAG_LABEL, StatusBadge, TopBar } from "../../ui";
import ArticleList, { type ListItem } from "./ArticleList";
import PdfPane from "./PdfPane";

export const dynamic = "force-dynamic";

type Flags = { checks?: string[]; aiChanges?: [string, string][] } | null;

export default async function ArticleReviewPage({
  params, searchParams,
}: { params: Promise<{ versionId: string; articleId: string }>; searchParams: Promise<{ lang?: string }> }) {
  const user = await getReviewUser();
  if (!user) redirect("/admin/extraction/login");
  const { versionId, articleId } = await params;
  const { lang = "ar" } = await searchParams;

  const article = await prisma.article.findUnique({
    where: { id: articleId },
    include: {
      version: { include: { law: true } },
      node: true,
      texts: {
        include: {
          sourceDocument: true, checkedBy: true, approvedBy: true,
          comments: { include: { author: true }, orderBy: { createdAt: "asc" } },
        },
      },
    },
  });
  if (!article || article.versionId !== versionId) notFound();
  const t = article.texts.find((x) => x.language === lang) ?? article.texts[0];
  if (!t) notFound();
  const other = article.texts.find((x) => x.id !== t.id);

  // Neighbours in law order, for navigation and "go to next" after an action.
  const [prev, next] = await Promise.all([
    prisma.article.findFirst({ where: { versionId, position: { lt: article.position } }, orderBy: { position: "desc" } }),
    prisma.article.findFirst({ where: { versionId, position: { gt: article.position } }, orderBy: { position: "asc" } }),
  ]);
  // Every article of the version, for the list on the left.
  const all = await prisma.article.findMany({
    where: { versionId }, orderBy: { position: "asc" },
    select: { id: true, number: true, texts: { where: { language: t.language }, select: { status: true, flags: true, pageStart: true } } },
  });
  const items: ListItem[] = all.map((a) => {
    const x = a.texts[0];
    const fl = x?.flags as Flags;
    return { id: a.id, number: a.number, status: x?.status ?? "EXTRACTED", page: x?.pageStart ?? null,
      flagged: (fl?.checks?.length ?? 0) > 0 || (fl?.aiChanges?.length ?? 0) > 0 };
  });

  const hrefOf = (id: string) => `/admin/extraction/${versionId}/${id}?lang=${t.language}`;
  // After an action, go to the next article that is waiting for this person.
  const waiting = can.approve(user.role) && !can.check(user.role)
    ? { status: "CHECKED" as const, NOT: { checkedById: user.id } }
    : { status: { in: ["EXTRACTED", "SENT_BACK"] as ("EXTRACTED" | "SENT_BACK")[] } };
  const nextWaiting = await prisma.article.findFirst({
    where: { versionId, position: { gt: article.position }, texts: { some: { language: t.language, ...waiting } } },
    orderBy: { position: "asc" },
  });
  const nextHref = nextWaiting ? hrefOf(nextWaiting.id) : `/admin/extraction/${versionId}?lang=${t.language}`;

  const f = t.flags as Flags;
  const locked = article.version.status !== "DRAFT" && article.version.status !== "IN_REVIEW";
  const rtl = t.language === "ar";
  const pdfSrc = t.sourceDocumentId ? `/api/admin/extraction/pdf/${t.sourceDocumentId}` : null;
  const sameChecker = t.checkedById === user.id;

  return (
    <>
      <TopBar user={user} crumbs={[
        { href: `/admin/extraction/${versionId}?lang=${t.language}`, label: `${article.version.law.titleFr} · ${article.version.label}` },
        { label: `Article ${article.number} (${t.language.toUpperCase()})` },
      ]} />

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-sm">
        <div className="flex items-center gap-2">
          {prev && <Link href={hrefOf(prev.id)} className="rounded-md border border-slate-300 bg-white px-3 py-1">← Art. {prev.number}</Link>}
          {next && <Link href={hrefOf(next.id)} className="rounded-md border border-slate-300 bg-white px-3 py-1">Art. {next.number} →</Link>}
          {other && <Link href={`/admin/extraction/${versionId}/${articleId}?lang=${other.language}`} className="rounded-md border border-slate-300 bg-white px-3 py-1">Voir en {other.language.toUpperCase()}</Link>}
        </div>
        <div className="flex items-center gap-2">
          <StatusBadge status={t.status} />
          {t.checkedBy && <span className="text-slate-600">vérifié par {t.checkedBy.name}</span>}
          {t.approvedBy && <span className="text-slate-600">· approuvé par {t.approvedBy.name}</span>}
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[170px_minmax(0,1fr)_minmax(0,1fr)]">
        {/* Article list */}
        <aside className="hidden lg:block lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
          <ArticleList items={items} currentId={article.id} hrefBase={`/admin/extraction/${versionId}`} query={`?lang=${t.language}`} />
        </aside>

        {/* Text and actions */}
        <div className="space-y-4 lg:order-none">
          {article.node && (
            <p className="text-sm text-slate-600" dir={rtl ? "rtl" : "ltr"}>{rtl ? article.node.headingAr : article.node.headingFr}</p>
          )}

          {((f?.checks?.length ?? 0) > 0 || t.comments.some((c) => !c.resolvedAt)) && (
            <div className="rounded-lg border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
              {(f?.checks ?? []).map((c) => <p key={c}>⚠ {FLAG_LABEL[c] ?? c}</p>)}
              {t.comments.filter((c) => !c.resolvedAt).map((c) => <p key={c.id}>💬 {c.author.name} : {c.body}</p>)}
            </div>
          )}

          {(f?.aiChanges?.length ?? 0) > 0 && (
            <div className="rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm">
              <p className="mb-1 font-medium text-blue-900">Mots corrigés automatiquement (lettres inversées ou espaces) : vérifiez-les dans le PDF</p>
              <ul className="flex flex-wrap gap-2" dir={rtl ? "rtl" : "ltr"}>
                {f!.aiChanges!.map(([b, a], i) => (
                  <li key={i} className="rounded bg-white px-2 py-0.5">
                    <span className="text-red-700 line-through">{b}</span> → <span className="text-green-800">{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <form action={saveText} className="space-y-2">
            <input type="hidden" name="id" value={t.id} />
            <textarea name="text" defaultValue={t.text} dir={rtl ? "rtl" : "ltr"} rows={12}
              readOnly={locked || !can.edit(user.role) || t.status === "APPROVED"}
              className={`w-full rounded-lg border border-slate-300 bg-white p-3 leading-8 ${rtl ? "font-arabic text-lg" : "text-base"}`} />
            {!locked && can.edit(user.role) && t.status !== "APPROVED" && (
              <div className="flex flex-wrap gap-2">
                <button className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm">Enregistrer</button>
                <button name="andCheck" value="1" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">
                  Enregistrer et marquer vérifié
                </button>
              </div>
            )}
          </form>

          {!locked && can.check(user.role) && (t.status === "EXTRACTED" || t.status === "SENT_BACK") && (
            <form action={checkText}>
              <input type="hidden" name="id" value={t.id} />
              <input type="hidden" name="next" value={nextHref} />
              <button className="w-full rounded-lg bg-blue-600 py-2 font-medium text-white hover:bg-blue-700">
                ✓ Le texte correspond au PDF (étape 1) et article suivant
              </button>
            </form>
          )}

          {!locked && can.approve(user.role) && t.status === "CHECKED" && (
            sameChecker ? (
              <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700">Vous avez vérifié ce texte : une autre personne doit l&apos;approuver.</p>
            ) : (
              <div className="space-y-2">
                <form action={approveText}>
                  <input type="hidden" name="id" value={t.id} />
                  <input type="hidden" name="next" value={nextHref} />
                  <button className="w-full rounded-lg bg-green-600 py-2 font-medium text-white hover:bg-green-700">
                    ✓ J&apos;approuve : identique au PDF (étape 2) et article suivant
                  </button>
                </form>
              </div>
            )
          )}

          {!locked && can.approve(user.role) && (t.status === "CHECKED" || t.status === "APPROVED") && (
            <form action={sendBack} className="space-y-2 rounded-lg border border-slate-200 bg-white p-3">
              <input type="hidden" name="id" value={t.id} />
              <textarea name="comment" required rows={2} placeholder="Ce qui ne correspond pas au PDF…" className="w-full rounded-lg border border-slate-300 p-2 text-sm" />
              <button className="rounded-lg border border-amber-500 px-4 py-1.5 text-sm text-amber-800">Renvoyer à l&apos;éditeur</button>
            </form>
          )}

          <details className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <summary className="cursor-pointer text-slate-700">Historique et commentaires ({t.comments.length})</summary>
            <ul className="mt-2 space-y-1">
              {t.comments.map((c) => (
                <li key={c.id} className={c.resolvedAt ? "text-slate-400" : ""}>
                  {c.createdAt.toLocaleString("fr-MA")} · {c.author.name} : {c.body}
                </li>
              ))}
            </ul>
            <form action={addComment} className="mt-2 flex gap-2">
              <input type="hidden" name="id" value={t.id} />
              <input name="comment" placeholder="Ajouter un commentaire" className="flex-1 rounded-lg border border-slate-300 px-2 py-1" />
              <button className="rounded-lg border border-slate-300 px-3">Envoyer</button>
            </form>
          </details>

          <details className="rounded-lg border border-slate-200 bg-white p-3 text-sm">
            <summary className="cursor-pointer text-slate-700">Texte brut de l&apos;extraction</summary>
            <p className="mt-2 whitespace-pre-wrap text-slate-600" dir={rtl ? "rtl" : "ltr"}>{t.rawText}</p>
          </details>
        </div>

        {/* Official PDF, opened on the article's page */}
        <div className="lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
          {pdfSrc ? (
            <PdfPane src={pdfSrc} pageStart={t.pageStart ?? 1} pageEnd={t.pageEnd} pageCount={t.sourceDocument?.pageCount ?? null}
              officialUrl={t.sourceDocument?.officialUrl} />
          ) : <p className="rounded-xl border border-slate-200 bg-white p-4 text-slate-500">Pas de PDF lié.</p>}
        </div>
      </div>
    </>
  );
}
