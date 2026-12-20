// Read side of the rebuilt law database (laws / law_versions / structure_nodes /
// articles / article_texts). A law that has a v2 version is shown from it:
// clean text and structure taken from the official PDF, with its review state.
import { prisma } from "./prisma";

export type V2Node = {
  id: string; parentId: string | null; level: string; heading: string; position: number;
  page: number | null; articleCount: number; firstArticle: string | null; lastArticle: string | null;
};

export async function getV2Law(code: string) {
  const law = await prisma.law.findFirst({ where: { legacyCode: code } });
  if (!law) return null;
  // The published version if there is one, else the newest version being reviewed.
  const version =
    (await prisma.lawVersion.findFirst({ where: { lawId: law.id, status: "PUBLISHED" } })) ??
    (await prisma.lawVersion.findFirst({
      where: { lawId: law.id, status: { in: ["DRAFT", "IN_REVIEW", "SIGNED_OFF"] } },
      orderBy: { createdAt: "desc" },
    }));
  if (!version) return null;
  const source = await prisma.sourceDocument.findFirst({ where: { versionId: version.id, language: "ar" } });
  return { law, version, source, verified: version.status === "PUBLISHED" };
}

export async function getV2Tree(versionId: string): Promise<V2Node[]> {
  const nodes = await prisma.structureNode.findMany({ where: { versionId }, orderBy: { position: "asc" } });
  const arts = await prisma.article.findMany({
    where: { versionId }, select: { nodeId: true, number: true, position: true }, orderBy: { position: "asc" },
  });
  const byNode = new Map<string, string[]>();
  for (const a of arts) if (a.nodeId) byNode.set(a.nodeId, [...(byNode.get(a.nodeId) ?? []), a.number]);
  return nodes.map((n) => {
    const list = byNode.get(n.id) ?? [];
    return {
      id: n.id, parentId: n.parentId, level: n.level, heading: n.headingAr ?? "", position: n.position,
      page: n.page, articleCount: list.length, firstArticle: list[0] ?? null, lastArticle: list[list.length - 1] ?? null,
    };
  });
}

export type CitedArticle = { number: string; text: string; page: number | null };

/** Arabic text of a range of articles, for showing the exact article a tool relied on. */
export async function getV2ArticleRange(code: string, from: number, to: number) {
  const v2 = await getV2Law(code);
  if (!v2) return null;
  const arts = await prisma.article.findMany({
    where: { versionId: v2.version.id, numberSort: { gte: from, lte: to } },
    include: { texts: { where: { language: "ar" } } },
    orderBy: { position: "asc" },
  });
  const articles: Record<string, CitedArticle> = {};
  for (const a of arts) {
    const t = a.texts[0];
    if (t) articles[a.number] = { number: a.number, text: t.text, page: t.pageStart };
  }
  return { articles, officialUrl: v2.source?.officialUrl ?? null, verified: v2.verified };
}

/** Show paragraph breaks: the extractor stores each article as one line. */
export function paragraphs(text: string): string[] {
  return text
    .replace(/\s+([.،:؛])/g, "$1")
    .split(/(?<=[.:؛])\s+(?=\S)/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export const V2_LABELS = {
  linkedPages: {
    ar: "كل مادة مرتبطة بصفحتها في النص الرسمي.",
    fr: "Chaque article renvoie à sa page dans le texte officiel (en arabe).",
    en: "Each article links to its page in the official text (in Arabic).",
  },
  underReview: {
    ar: "قيد التحقق: جميع مواد هذا القانون منقولة من الصيغة الرسمية المحينة، ولم تكتمل بعد مراجعتها. للتأكد من أي مادة، اضغط على رابط «النص الرسمي» بجانبها لفتح صفحتها في الوثيقة الرسمية.",
    fr: "En cours de vérification : tous les articles de ce texte sont repris de la version officielle consolidée, mais leur vérification n'est pas terminée. Pour vérifier un article, ouvrez le lien « Texte officiel » à côté de celui-ci.",
    en: "Under verification: every article of this law is taken from the official consolidated version, but its verification is not finished. To check an article, open the “Official text” link next to it.",
  },
  verified: {
    ar: "نص تم التحقق منه.",
    fr: "Texte vérifié.",
    en: "Verified text.",
  },
  officialText: { ar: "النص الرسمي (PDF)", fr: "Texte officiel (PDF)", en: "Official text (PDF)" },
  versionOf: { ar: "الصيغة", fr: "Version", en: "Version" },
  articles: { ar: "المواد", fr: "Articles", en: "Articles" },
  article: { ar: "المادة", fr: "Article", en: "Article" },
  page: { ar: "ص.", fr: "p.", en: "p." },
  contents: { ar: "الفهرس", fr: "Sommaire", en: "Contents" },
  search: { ar: "البحث في هذا القانون", fr: "Rechercher dans ce texte", en: "Search this law" },
  previous: { ar: "السابق", fr: "Précédent", en: "Previous" },
  next: { ar: "التالي", fr: "Suivant", en: "Next" },
};
export type UiLang = "ar" | "fr" | "en";
export const uiLang = (l: string): UiLang => (l === "ar" || l === "fr" || l === "en" ? l : "fr");
