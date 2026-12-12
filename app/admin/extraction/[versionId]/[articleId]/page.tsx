import { notFound, redirect } from "next/navigation";
import { prisma } from "../../../../../lib/prisma";
import { can, getReviewUser } from "../../../../../lib/reviewAuth";
import { FLAG_LABEL, ROLE_LABEL } from "../../ui";
import ReviewDesk, { type DeskArticle } from "./ReviewDesk";

export const dynamic = "force-dynamic";

type Flags = { checks?: string[]; aiChanges?: [string, string][] } | null;

// Loads the whole version once (a few hundred short texts); the desk then
// switches between articles without asking the server again.
export default async function ArticleReviewPage({
  params, searchParams,
}: { params: Promise<{ versionId: string; articleId: string }>; searchParams: Promise<{ lang?: string }> }) {
  const user = await getReviewUser();
  if (!user) redirect("/admin/extraction/login");
  const { versionId, articleId } = await params;
  const { lang: wanted } = await searchParams;

  const version = await prisma.lawVersion.findUnique({ where: { id: versionId }, include: { law: true } });
  if (!version) notFound();
  const langs = (await prisma.articleText.findMany({
    where: { article: { versionId } }, distinct: ["language"], select: { language: true },
  })).map((l) => l.language);
  const lang = wanted && langs.includes(wanted) ? wanted : langs.includes("ar") ? "ar" : langs[0];
  if (!lang) notFound();

  const rows = await prisma.article.findMany({
    where: { versionId }, orderBy: { position: "asc" },
    include: {
      node: true,
      texts: {
        where: { language: lang },
        include: { checkedBy: true, approvedBy: true, sourceDocument: true, comments: { include: { author: true }, orderBy: { createdAt: "asc" } } },
      },
    },
  });
  if (!rows.some((r) => r.id === articleId)) notFound();
  if (!rows.some((r) => r.texts.length > 0)) notFound();

  let pdf: { src: string; pageCount: number | null; officialUrl: string | null } | null = null;
  const articles: DeskArticle[] = rows.flatMap((r) => {
    const t = r.texts[0];
    if (!t) return [];
    if (!pdf && t.sourceDocument) {
      pdf = { src: `/api/admin/extraction/pdf/${t.sourceDocument.id}`, pageCount: t.sourceDocument.pageCount, officialUrl: t.sourceDocument.officialUrl };
    }
    const f = t.flags as Flags;
    return [{
      articleId: r.id, number: r.number, heading: (lang === "ar" ? r.node?.headingAr : r.node?.headingFr) ?? null,
      id: t.id, text: t.text, rawText: t.rawText, status: t.status,
      checkedById: t.checkedById, checkedBy: t.checkedBy?.name ?? null, approvedBy: t.approvedBy?.name ?? null,
      checks: f?.checks ?? [], aiChanges: f?.aiChanges ?? [], pageStart: t.pageStart, pageEnd: t.pageEnd,
      comments: t.comments.map((c) => ({ id: c.id, author: c.author.name, body: c.body, at: c.createdAt.toISOString(), open: !c.resolvedAt })),
    }];
  });

  return (
    <ReviewDesk
      articles={articles} startId={articles.some((x) => x.articleId === articleId) ? articleId : articles[0]?.articleId} versionId={versionId} lang={lang}
      user={{ id: user.id, name: user.name, role: ROLE_LABEL[user.role] }}
      perms={{ edit: can.edit(user.role), check: can.check(user.role), approve: can.approve(user.role) }}
      locked={version.status !== "DRAFT" && version.status !== "IN_REVIEW"}
      pdf={pdf} lawLabel={`${version.law.titleFr} · ${version.label}`}
      otherLang={langs.find((l) => l !== lang) ?? null} flagLabels={FLAG_LABEL}
    />
  );
}
