import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { getReviewUser } from "../../../lib/reviewAuth";
import { TopBar } from "./ui";
import { importDraft } from "./workshopActions";
import { isWorkComputer, listDrafts } from "../../../lib/lawWorkshop";
import { getLawMetadata } from "../../../lib/lawMetadata";
import { officialPdfUrl, outdatedCodes, plannedLaws } from "../../../lib/lawCatalogue";

export const dynamic = "force-dynamic";

const VERSION_LABEL = {
  DRAFT: "Brouillon", IN_REVIEW: "En relecture", SIGNED_OFF: "Signée",
  PUBLISHED: "Publiée", ARCHIVED: "Archivée",
} as const;

export default async function ExtractionHome({ searchParams }: { searchParams: Promise<{ imported?: string; error?: string }> }) {
  const sp = await searchParams;
  const user = await getReviewUser();
  if (!user) redirect("/admin/extraction/login");

  const versions = await prisma.lawVersion.findMany({
    include: { law: true, sources: { select: { language: true } } },
    orderBy: [{ updatedAt: "desc" }],
  });
  // groupBy cannot group by a relation's field, so count per version.
  const perVersion = await Promise.all(versions.map(async (v) => ({
    id: v.id,
    rows: await prisma.articleText.groupBy({
      by: ["status"], _count: { _all: true }, where: { article: { versionId: v.id } },
    }),
  })));

  // Drafts extracted on the work computer but not loaded into the database yet.
  const inDb = new Set(versions.map((v) => `${v.law.slug}/${v.label}`));
  const drafts = isWorkComputer ? listDrafts().filter((d) => !inDb.has(`${d.slug}/${d.label}`)) : [];
  // Codes already on the public site with old, unverified text.
  const reviewedCodes = new Set(versions.map((v) => v.law.legacyCode).filter(Boolean));
  const legacy = (await prisma.lawArticle.groupBy({ by: ["code"], _count: { _all: true } }))
    .filter((r) => !reviewedCodes.has(r.code));
  const isAdmin = user.role === "ADMIN";
  const addHref = (q: Record<string, string>) => `/admin/extraction/nouvelle?${new URLSearchParams(q)}`;

  return (
    <>
      <TopBar user={user} crumbs={[]} />
      {sp.imported && <p className="mb-4 rounded-lg bg-green-50 p-3 text-sm text-green-800">Importé pour vérification : {sp.imported}</p>}
      {sp.error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{sp.error}</p>}

      <div className="mb-4 flex items-center justify-between gap-3">
        <h1 className="text-xl font-bold text-slate-900">En vérification</h1>
        {isAdmin && <Link href="/admin/extraction/nouvelle" className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white hover:bg-green-800">+ Ajouter une loi</Link>}
      </div>
      {versions.length === 0 ? (
        <p className="text-slate-600">Aucune loi importée pour le moment.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {versions.map((v) => {
            const rows = perVersion.find((p) => p.id === v.id)!.rows;
            const total = rows.reduce((s, r) => s + r._count._all, 0);
            const n = (s: string) => rows.find((r) => r.status === s)?._count._all ?? 0;
            const pct = (x: number) => (total ? Math.round((100 * x) / total) : 0);
            return (
              <Link key={v.id} href={`/admin/extraction/${v.id}`}
                className="block rounded-xl border border-slate-200 bg-white p-5 shadow-sm hover:border-green-500">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="font-semibold text-slate-900">{v.law.titleFr}</h2>
                    <p className="font-arabic text-slate-700" dir="rtl">{v.law.titleAr}</p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs">{VERSION_LABEL[v.status]}</span>
                </div>
                <p className="mt-2 text-sm text-slate-500">
                  Version {v.label} · langues : {[...new Set(v.sources.map((s) => s.language.toUpperCase()))].join(", ")}
                </p>
                <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="bg-green-500" style={{ width: `${pct(n("APPROVED"))}%` }} />
                  <div className="bg-blue-400" style={{ width: `${pct(n("CHECKED"))}%` }} />
                  <div className="bg-amber-400" style={{ width: `${pct(n("SENT_BACK"))}%` }} />
                </div>
                <p className="mt-2 text-xs text-slate-600">
                  {total} textes · {n("EXTRACTED")} à vérifier · {n("CHECKED")} vérifiés · {n("APPROVED")} approuvés
                  {n("SENT_BACK") > 0 && ` · ${n("SENT_BACK")} renvoyés`}
                </p>
              </Link>
            );
          })}
        </div>
      )}

      {drafts.length > 0 && (
        <section className="mt-10 space-y-3">
          <h2 className="text-xl font-bold text-slate-900">Extraites, prêtes à importer</h2>
          <p className="text-sm text-slate-600">Brouillons de l&apos;extracteur sur cet ordinateur. Importer les ajoute à la vérification (rien n&apos;est publié).</p>
          <div className="grid gap-3 md:grid-cols-2">
            {drafts.map((d) => {
              const r = d.report;
              const clean = r.missingNumbers.length + r.duplicateNumbers.length === 0;
              return (
                <div key={d.file} className="rounded-xl border border-slate-200 bg-white p-4 text-sm">
                  <div className="flex justify-between gap-2">
                    <div><p className="font-semibold">{d.titleFr}</p><p className="font-arabic" dir="rtl">{d.titleAr}</p></div>
                    <span className="h-fit rounded bg-slate-100 px-1.5 text-xs uppercase">{d.lang}</span>
                  </div>
                  <p className="mt-1 text-slate-500">{d.label}</p>
                  <p className={`mt-2 font-semibold ${clean ? "text-green-700" : "text-amber-700"}`}>
                    {r.articles}{r.expected ? ` / ${r.expected}` : ""} articles
                    {!clean && ` · ${r.missingNumbers.length} manquants, ${r.duplicateNumbers.length} en double : à régler avant import`}
                  </p>
                  {isAdmin && clean && (
                    <form action={importDraft} className="mt-3">
                      <input type="hidden" name="file" value={d.file} />
                      <button className="rounded-lg bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-700">Importer pour vérification</button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="mt-10 space-y-3">
        <h2 className="text-xl font-bold text-slate-900">À extraire</h2>
        <p className="text-sm text-slate-600">
          Lois du site dont le texte n&apos;est pas encore vérifié, puis lois prévues. Téléchargez le PDF officiel, puis « Ajouter ».
        </p>
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white text-sm">
          {legacy.map((r) => {
            const meta = getLawMetadata(r.code);
            const pdf = outdatedCodes[r.code]?.pdf;
            return (
              <div key={r.code} className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-2">
                <span className="flex-1 font-medium">{meta?.name.fr ?? r.code}</span>
                <span className="rounded bg-amber-100 px-2 text-xs text-amber-800">sur le site, non vérifiée</span>
                {pdf && <a href={officialPdfUrl(pdf)} target="_blank" rel="noreferrer" className="text-green-700 underline">PDF officiel</a>}
                {isAdmin && <Link href={addHref({ titleFr: meta?.name.fr ?? "", titleAr: meta?.name.ar ?? "", legacyCode: r.code, officialUrl: pdf ? officialPdfUrl(pdf) : "" })} className="rounded border border-slate-300 px-2 py-0.5">Ajouter</Link>}
              </div>
            );
          })}
          {plannedLaws.map((l) => {
            const ar = l.pdfs.find((x) => x.lang === "ar");
            return (
              <div key={l.slug} className="flex flex-wrap items-center gap-3 border-b border-slate-100 px-4 py-2 last:border-0">
                <span className="flex-1"><span className="font-medium">{l.name.fr}</span> <span className="text-slate-500">· {l.number}</span></span>
                <span className="rounded bg-slate-100 px-2 text-xs text-slate-600">prévue</span>
                {ar && <a href={officialPdfUrl(ar.path)} target="_blank" rel="noreferrer" className="text-green-700 underline">PDF officiel</a>}
                {isAdmin && <Link href={addHref({ titleFr: l.name.fr, titleAr: l.name.ar, number: l.number, officialUrl: ar ? officialPdfUrl(ar.path) : "" })} className="rounded border border-slate-300 px-2 py-0.5">Ajouter</Link>}
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
