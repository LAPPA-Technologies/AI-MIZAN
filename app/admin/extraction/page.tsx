import Link from "next/link";
import { redirect } from "next/navigation";
import { prisma } from "../../../lib/prisma";
import { getReviewUser } from "../../../lib/reviewAuth";
import { TopBar } from "./ui";

export const dynamic = "force-dynamic";

const VERSION_LABEL = {
  DRAFT: "Brouillon", IN_REVIEW: "En relecture", SIGNED_OFF: "Signée",
  PUBLISHED: "Publiée", ARCHIVED: "Archivée",
} as const;

export default async function ExtractionHome() {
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

  return (
    <>
      <TopBar user={user} crumbs={[]} />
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
    </>
  );
}
