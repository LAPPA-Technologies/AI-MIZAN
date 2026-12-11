import { prisma } from "../prisma";
import { refKey, type Ref } from "./sources";

export type CitedText = { ar?: string; fr?: string };

/** Article texts from the law library for the given references (Labour Code for now). */
export async function getCitedTexts(refs: Ref[]): Promise<Record<string, CitedText>> {
  const out: Record<string, CitedText> = {};
  const labor = refs.filter((r) => r.code === "labor_code" && r.n).map((r) => r.n!);
  if (!labor.length) return out;
  try {
    const rows = await prisma.lawArticle.findMany({
      where: { code: "labor_code", articleNumber: { in: labor } },
      orderBy: { version: "desc" },
      select: { articleNumber: true, language: true, text: true },
    });
    for (const r of rows) {
      const k = refKey({ code: "labor_code", n: r.articleNumber });
      out[k] ??= {};
      const lang = r.language as "ar" | "fr";
      if (!out[k][lang]) out[k][lang] = r.text
        // The source wraps lines mid-sentence: keep breaks only before list items.
        .replace(/\s*\n\s*(?![-–•]|\d+\s*[-–])/g, " ").replace(/\s+([.،:؛;])/g, "$1").trim();
    }
  } catch {
    // The page still works without the texts; references are listed without them.
  }
  return out;
}
