import { prisma } from "../prisma";
import { cachedRead } from "../cachedRead";
import { getV2Law } from "../lawV2";
import { refKey, type Ref, type SourceCode } from "./sources";

export type CitedText = { ar?: string; fr?: string };

// The source wraps lines mid-sentence: keep breaks only before list items.
const unwrap = (s: string) =>
  s.replace(/\s*\n\s*(?![-–•]|\d+\s*[-–])/g, " ").replace(/\s+([.،:؛;])/g, "$1").trim();

/** Codes read from the older article table (AR and FR text). */
const LEGACY: SourceCode[] = ["labor_code", "obligations_contracts"];

// Errors are thrown, not remembered: only complete results are cached.
const readCitedTexts = cachedRead("cited-texts", async (refs: Ref[]): Promise<Record<string, CitedText>> => {
  const out: Record<string, CitedText> = {};
  for (const code of LEGACY) {
    const nums = refs.filter((r) => r.code === code && r.n).map((r) => r.n!);
    if (!nums.length) continue;
    const rows = await prisma.lawArticle.findMany({
      where: { code, articleNumber: { in: nums } },
      orderBy: { version: "desc" },
      select: { articleNumber: true, language: true, text: true },
    });
    for (const r of rows) {
      const k = refKey({ code, n: r.articleNumber });
      out[k] ??= {};
      const lang = r.language as "ar" | "fr";
      if (!out[k][lang]) out[k][lang] = unwrap(r.text);
    }
  }

  // The Family Code comes from the rebuilt (v2) database, Arabic only.
  const fam = refs.filter((r) => r.code === "family_code" && r.n).map((r) => r.n!);
  if (fam.length) {
    const v2 = await getV2Law("family_code");
    if (v2) {
      const arts = await prisma.article.findMany({
        where: { versionId: v2.version.id, number: { in: fam } },
        include: { texts: { where: { language: "ar" } } },
      });
      for (const a of arts) if (a.texts[0]) out[refKey({ code: "family_code", n: a.number })] = { ar: a.texts[0].text };
    }
  }
  return out;
});

/** Article texts from the law library for the given references. */
export async function getCitedTexts(refs: Ref[]): Promise<Record<string, CitedText>> {
  try {
    return await readCitedTexts(refs);
  } catch {
    // The page still works without the texts; references are listed without them.
    return {};
  }
}
