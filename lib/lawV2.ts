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

/** Show paragraph breaks: the extractor stores each article as one line. */
export function paragraphs(text: string): string[] {
  return text
    .replace(/\s+([.،:؛])/g, "$1")
    .split(/(?<=[.:؛])\s+(?=\S)/)
    .map((p) => p.trim())
    .filter(Boolean);
}

export const V2_LABELS = {
  underReview: {
    ar: "قيد التحقق: جميع مواد هذا القانون منقولة من الصيغة الرسمية المحينة، ولم تكتمل بعد مراجعتها من طرف مراجعَين اثنين. للتأكد من أي مادة، اضغط على رابط «النص الرسمي» بجانبها لفتح صفحتها في الوثيقة الرسمية.",
    fr: "En cours de vérification : tous les articles de ce texte sont repris de la version officielle consolidée, mais leur double relecture n'est pas terminée. Pour vérifier un article, ouvrez le lien « Texte officiel » à côté de celui-ci.",
    en: "Under verification: every article of this law is taken from the official consolidated version, but its review by two people is not finished. To check an article, open the “Official text” link next to it.",
  },
  verified: {
    ar: "تمت مطابقة هذا النص مع الصيغة الرسمية من طرف مراجعين اثنين.",
    fr: "Texte vérifié par deux relecteurs contre la version officielle.",
    en: "Checked against the official version by two reviewers.",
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
