import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { Prisma, TextStatus } from "@prisma/client";
import { prisma } from "../../../../lib/prisma";
import { can, getReviewUser } from "../../../../lib/reviewAuth";
import { publish, signOff } from "../actions";
import { FLAG_LABEL, StatusBadge, TopBar } from "../ui";

export const dynamic = "force-dynamic";

type Search = { lang?: string; status?: string; flagged?: string; published?: string; leftovers?: string };

type Flags = { checks?: string[]; aiChanges?: [string, string][] } | null;

export default async function VersionPage({
  params, searchParams,
}: { params: Promise<{ versionId: string }>; searchParams: Promise<Search> }) {
  const user = await getReviewUser();
  if (!user) redirect("/admin/extraction/login");
  const { versionId } = await params;
  const sp = await searchParams;

  const version = await prisma.lawVersion.findUnique({
    where: { id: versionId },
    include: { law: true, sources: true, signedOffBy: true },
  });
  if (!version) notFound();

  const langs = [...new Set(version.sources.map((s) => s.language))].sort();
  const lang = sp.lang && langs.includes(sp.lang) ? sp.lang : langs[0] ?? "ar";
  const statusFilter = sp.status as TextStatus | undefined;

  const where: Prisma.ArticleTextWhereInput = {
    article: { versionId }, language: lang,
    ...(statusFilter ? { status: statusFilter } : {}),
  };
  const texts = await prisma.articleText.findMany({
    where,
    include: {
      article: true, checkedBy: { select: { name: true } }, approvedBy: { select: { name: true } },
      _count: { select: { comments: { where: { resolvedAt: null } } } },
    },
    orderBy: [{ article: { position: "asc" } }],
  });
  const shown = sp.flagged
    ? texts.filter((t) => ((t.flags as Flags)?.checks?.length ?? 0) > 0 || ((t.flags as Flags)?.aiChanges?.length ?? 0) > 0)
    : texts;

  const allCounts = await prisma.articleText.groupBy({
    by: ["status"], _count: { _all: true }, where: { article: { versionId } },
  });
  const total = allCounts.reduce((s, r) => s + r._count._all, 0);
  const approved = allCounts.find((r) => r.status === "APPROVED")?._count._all ?? 0;
  const headingsTotal = await prisma.structureNode.count({ where: { versionId } });
  const headingsApproved = await prisma.structureNode.count({ where: { versionId, status: "APPROVED" } });

  // The next article this person should look at, for the "start" button.
  const nextStatus: TextStatus[] = can.approve(user.role) && !can.check(user.role)
    ? ["CHECKED"] : ["SENT_BACK", "EXTRACTED"];
  const next = texts.find((t) => nextStatus.includes(t.status) && !(t.status === "CHECKED" && t.checkedById === user.id));

  const q = (extra: Partial<Search>) => {
    const p = new URLSearchParams({ lang, ...(statusFilter ? { status: statusFilter } : {}), ...(sp.flagged ? { flagged: "1" } : {}), ...extra } as Record<string, string>);
    for (const [k, v] of [...p]) if (!v) p.delete(k);
    return `?${p}`;
  };
  const locked = version.status !== "DRAFT" && version.status !== "IN_REVIEW";

  return (
    <>
      <TopBar user={user} crumbs={[{ label: `${version.law.titleFr} · ${version.label}` }]} />

      {sp.published && (
        <div className="mb-4 rounded-lg border border-green-300 bg-green-50 p-3 text-sm text-green-900">
          Publié : {sp.published} textes écrits dans la bibliothèque du site.
          {Number(sp.leftovers) > 0 && ` ${sp.leftovers} anciennes lignes de cette loi n'existent pas dans la version vérifiée ; elles n'ont pas été supprimées.`}
        </div>
      )}

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4 md:col-span-2">
          <h1 className="text-lg font-semibold">{version.law.titleFr}</h1>
          <p className="text-sm text-slate-600">{version.law.dahirRef} · {version.law.boRef}</p>
          <p className="text-sm text-slate-600">Modifiée par : {version.amendedBy ?? "—"}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {version.sources.map((s) => (
              <li key={s.id}>
                <span className="font-medium uppercase">{s.language}</span> · {s.title} · {s.pageCount} pages
                {s.isScanned && <span className="ml-1 text-amber-700">(scanné)</span>}
                {s.officialUrl && <> · <a className="text-green-700 underline" href={s.officialUrl} target="_blank" rel="noreferrer">PDF officiel</a></>}
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <p className="text-sm">{approved} / {total} textes approuvés</p>
          <p className="text-sm">
            {headingsApproved} / {headingsTotal} titres approuvés ·{" "}
            <Link href={`/admin/extraction/${versionId}/titres`} className="text-green-700 underline">Vérifier les titres et chapitres</Link>
          </p>
          {next && !locked && (
            <Link href={`/admin/extraction/${versionId}/${next.articleId}?lang=${lang}`}
              className="block rounded-lg bg-green-600 py-2 text-center font-medium text-white hover:bg-green-700">
              Continuer : article {next.article.number}
            </Link>
          )}
          {can.signOff(user.role) && !locked && (
            <form action={signOff} className="space-y-2">
              <input type="hidden" name="versionId" value={versionId} />
              <textarea name="note" placeholder="Note de signature (facultatif)" className="w-full rounded-lg border border-slate-300 p-2 text-sm" rows={2} />
              <button disabled={approved !== total || total === 0 || headingsApproved !== headingsTotal}
                className="w-full rounded-lg border border-green-600 py-2 text-sm font-medium text-green-700 disabled:opacity-40">
                Signer la version
              </button>
            </form>
          )}
          {version.status === "SIGNED_OFF" && (
            <p className="text-sm text-slate-700">Signée par {version.signedOffBy?.name} le {version.signedOffAt?.toLocaleDateString("fr-MA")}</p>
          )}
          {version.status === "SIGNED_OFF" && can.publish(user.role) && (
            <form action={publish}>
              <input type="hidden" name="versionId" value={versionId} />
              <button className="w-full rounded-lg bg-slate-900 py-2 text-sm font-medium text-white">Publier sur le site</button>
            </form>
          )}
          {version.status === "PUBLISHED" && <p className="text-sm text-green-700">Publiée le {version.publishedAt?.toLocaleDateString("fr-MA")}</p>}
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
        {langs.map((l) => (
          <Link key={l} href={`?lang=${l}`} className={`rounded-md px-3 py-1 ${l === lang ? "bg-slate-900 text-white" : "bg-white border border-slate-300"}`}>{l.toUpperCase()}</Link>
        ))}
        <span className="mx-2 text-slate-400">|</span>
        {(["", "EXTRACTED", "SENT_BACK", "CHECKED", "APPROVED"] as const).map((s) => (
          <Link key={s} href={q({ status: s })} className={`rounded-md px-3 py-1 ${String(statusFilter ?? "") === s ? "bg-slate-900 text-white" : "bg-white border border-slate-300"}`}>
            {s ? <StatusBadge status={s} /> : "Tous"}
          </Link>
        ))}
        <Link href={q({ flagged: sp.flagged ? "" : "1" })} className={`rounded-md px-3 py-1 ${sp.flagged ? "bg-amber-500 text-white" : "bg-white border border-slate-300"}`}>
          Avec alertes ou corrections
        </Link>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-slate-600">
            <tr><th className="p-2">Article</th><th className="p-2">Page PDF</th><th className="p-2">Statut</th><th className="p-2">Alertes</th><th className="p-2">Texte</th></tr>
          </thead>
          <tbody>
            {shown.map((t) => {
              const f = t.flags as Flags;
              return (
                <tr key={t.id} className="border-t border-slate-100 hover:bg-slate-50">
                  <td className="p-2 font-medium">
                    <Link className="text-green-700 hover:underline" href={`/admin/extraction/${versionId}/${t.articleId}?lang=${lang}`}>{t.article.number}</Link>
                  </td>
                  <td className="p-2">{t.pageStart}{t.pageEnd && t.pageEnd !== t.pageStart ? `–${t.pageEnd}` : ""}</td>
                  <td className="p-2"><StatusBadge status={t.status} />{t._count.comments > 0 && <span className="ml-1 text-amber-700">💬 {t._count.comments}</span>}</td>
                  <td className="p-2 text-xs text-slate-600">
                    {(f?.checks ?? []).map((c) => FLAG_LABEL[c] ?? c).join(" · ")}
                    {(f?.aiChanges?.length ?? 0) > 0 && <span className="text-blue-700"> {f!.aiChanges!.length} mot(s) corrigé(s)</span>}
                  </td>
                  <td className="p-2 max-w-md truncate" dir={lang === "ar" ? "rtl" : "ltr"}>{t.text.slice(0, 120)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {shown.length === 0 && <p className="p-4 text-slate-500">Aucun texte pour ce filtre.</p>}
      </div>
    </>
  );
}
