import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { prisma } from "../../../../../lib/prisma";
import { can, getReviewUser } from "../../../../../lib/reviewAuth";
import { approveHeading, saveHeading, sendBackHeading } from "../../actions";
import { StatusBadge, TopBar } from "../../ui";

export const dynamic = "force-dynamic";

// Review of the law's table of contents: every book, part, title, chapter and
// section heading, checked against the PDF page where it is printed.

const LEVEL_LABEL: Record<string, string> = {
  book: "Livre", part: "Partie", title: "Titre", chapter: "Chapitre", section: "Section",
};
const DEPTH: Record<string, number> = { book: 0, part: 1, title: 2, chapter: 3, section: 4 };

export default async function HeadingsPage({ params }: { params: Promise<{ versionId: string }> }) {
  const user = await getReviewUser();
  if (!user) redirect("/admin/extraction/login");
  const { versionId } = await params;
  const version = await prisma.lawVersion.findUnique({
    where: { id: versionId },
    include: { law: true, sources: { where: { language: "ar" } } },
  });
  if (!version) notFound();
  const nodes = await prisma.structureNode.findMany({
    where: { versionId },
    orderBy: { position: "asc" },
    include: { _count: { select: { articles: true } } },
  });
  // Reviewer names (headings keep user ids only).
  const users = new Map((await prisma.user.findMany({
    where: { id: { in: nodes.flatMap((n) => [n.checkedById, n.approvedById]).filter((x): x is string => !!x) } },
    select: { id: true, name: true },
  })).map((u) => [u.id, u.name]));
  const sendBacks = await prisma.auditLog.findMany({
    where: { entity: "StructureNode", action: "send_back_heading", entityId: { in: nodes.map((n) => n.id) } },
    orderBy: { createdAt: "desc" },
  });
  const lastComment = new Map<string, string>();
  for (const s of sendBacks) {
    const c = (s.after as { comment?: string } | null)?.comment;
    if (c && !lastComment.has(s.entityId)) lastComment.set(s.entityId, c);
  }

  const source = version.sources[0];
  const pdf = (page: number | null) => source ? `/api/admin/extraction/pdf/${source.id}#page=${page ?? 1}&view=FitH&navpanes=0` : "";
  const approved = nodes.filter((n) => n.status === "APPROVED").length;
  const locked = version.status !== "DRAFT" && version.status !== "IN_REVIEW";
  const isEditor = can.edit(user.role);
  const isReviewer = can.approve(user.role);

  return (
    <>
      <TopBar user={user} crumbs={[
        { label: `${version.law.titleFr} · ${version.label}`, href: `/admin/extraction/${versionId}` },
        { label: "Titres et chapitres" },
      ]} />
      <p className="mb-3 text-sm text-slate-600">
        {approved} / {nodes.length} titres approuvés. Cliquez sur « p. N » pour afficher la page du PDF à droite,
        puis comparez le titre mot à mot.
      </p>
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="space-y-2">
          {nodes.map((n) => {
            const mine = n.checkedById === user.id;
            return (
              <div key={n.id} id={`n-${n.id}`} className="rounded-lg border border-slate-200 bg-white p-3"
                style={{ marginInlineStart: `${(DEPTH[n.level] ?? 0) * 12}px` }}>
                <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-slate-700">{LEVEL_LABEL[n.level] ?? n.level}</span>
                  {source && <a href={pdf(n.page)} target="pdf" className="text-green-700 underline">p. {n.page ?? "?"}</a>}
                  <span>{n._count.articles} article(s)</span>
                  <StatusBadge status={n.status} />
                  {n.checkedById && <span>vérifié par {users.get(n.checkedById)}</span>}
                  {n.approvedById && <span>approuvé par {users.get(n.approvedById)}</span>}
                </div>
                {n.status === "SENT_BACK" && lastComment.get(n.id) && (
                  <p className="mb-2 rounded bg-amber-50 p-2 text-xs text-amber-900">Relecteur : {lastComment.get(n.id)}</p>
                )}
                {isEditor && !locked && n.status !== "APPROVED" ? (
                  <form action={saveHeading} className="flex flex-wrap gap-2">
                    <input type="hidden" name="id" value={n.id} />
                    <input name="heading" defaultValue={n.headingAr ?? ""} dir="rtl"
                      className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1 text-base" />
                    <button name="andCheck" value="0" className="rounded border border-slate-300 px-2 py-1 text-xs">Enregistrer</button>
                    <button name="andCheck" value="1" className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white">Conforme au PDF</button>
                  </form>
                ) : (
                  <p dir="rtl" className="text-base">{n.headingAr}</p>
                )}
                {isReviewer && !locked && n.status === "CHECKED" && !mine && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <form action={approveHeading}>
                      <input type="hidden" name="id" value={n.id} />
                      <button className="rounded bg-green-600 px-2 py-1 text-xs font-medium text-white">Approuver</button>
                    </form>
                    <form action={sendBackHeading} className="flex flex-1 gap-2">
                      <input type="hidden" name="id" value={n.id} />
                      <input name="comment" required placeholder="Ce qui ne correspond pas au PDF…" className="min-w-0 flex-1 rounded border border-slate-300 px-2 py-1 text-xs" />
                      <button className="rounded border border-amber-500 px-2 py-1 text-xs text-amber-700">Renvoyer</button>
                    </form>
                  </div>
                )}
              </div>
            );
          })}
        </div>
        <div className="lg:sticky lg:top-4 lg:h-[calc(100vh-2rem)]">
          {source ? (
            <iframe name="pdf" src={pdf(nodes[0]?.page ?? 1)} className="h-[70vh] w-full rounded-lg border border-slate-200 lg:h-full" title="PDF officiel" />
          ) : <p className="text-sm text-slate-500">Pas de PDF arabe pour cette version.</p>}
        </div>
      </div>
      <p className="mt-4 text-sm"><Link className="text-green-700 underline" href={`/admin/extraction/${versionId}`}>← Retour aux articles</Link></p>
    </>
  );
}
