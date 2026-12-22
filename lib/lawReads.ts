// Cached reads of the legacy law_articles table, shared by the law pages.
// Callers still pass the rows through lib/lawSafety.ts.
import { prisma } from "./prisma";
import { cachedRead } from "./cachedRead";

export const getLanguageCounts = cachedRead("language-counts", (code: string) =>
  prisma.lawArticle.groupBy({ by: ["language"], where: { code }, _count: { id: true } }));

/** Headings and number of every article of a law, without the texts. */
export const getHierarchy = cachedRead("hierarchy", (code: string, language: string) =>
  prisma.lawArticle.findMany({
    where: { code, language },
    select: { book: true, bookOrder: true, title: true, chapter: true, articleNumber: true },
    orderBy: [{ bookOrder: "asc" }, { title: "asc" }, { chapter: "asc" }, { articleNumber: "asc" }],
  }));

export const getChapters = cachedRead("chapters", (code: string, language: string) =>
  prisma.lawArticle.findMany({
    where: { code, language }, select: { chapter: true }, distinct: ["chapter"], orderBy: { chapter: "asc" },
  }));

/** One article in every language. */
export const getArticle = cachedRead("article", (code: string, articleNumber: string) =>
  prisma.lawArticle.findMany({
    where: { code, articleNumber }, orderBy: { language: "asc" },
    select: { id: true, language: true, book: true, part: true, title: true, chapter: true, section: true, text: true, source: true, articleNumber: true },
  }));

/** Article numbers of a law, or of one of its chapters. */
export const getArticleNumbers = cachedRead("article-numbers", (code: string, language: string, chapter: string | null) =>
  prisma.lawArticle.findMany({
    where: { code, language, ...(chapter ? { chapter } : {}) },
    select: { id: true, articleNumber: true, chapter: true },
    distinct: ["articleNumber"],
  }));
