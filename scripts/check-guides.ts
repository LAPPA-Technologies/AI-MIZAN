// Run: npx tsx scripts/check-guides.ts
// Checks the practical guides against the official texts in data/laws-v2.
import { readFileSync } from "fs";
import { GUIDES } from "../lib/guidesData";
import { ARTICLE_PAGES, PRACTICAL_GUIDES } from "../lib/guidesPractical";

const TEXTS = {
  labor_code: "data/laws-v2/code-du-travail/consolide-2026-07-16/ar.json",
  family_code: "data/laws-v2/code-de-la-famille/consolide-2021-07-29/ar.json",
} as const;
const errors: string[] = [];
let links = 0;

for (const [code, path] of Object.entries(TEXTS)) {
  const law = JSON.parse(readFileSync(path, "utf8"));
  const pages = new Map<string, number>(law.articles.map((a: { number: string; pageStart: string }) => [a.number, Number(a.pageStart)]));
  for (const [n, page] of Object.entries(ARTICLE_PAGES[code as keyof typeof TEXTS])) {
    if (pages.get(n) !== page) errors.push(`${code} art. ${n}: page ${page}, official ${pages.get(n)}`);
  }
  for (const g of PRACTICAL_GUIDES) for (const s of g.sections) for (const r of s.articleRefs ?? []) {
    if (r.code !== code) continue;
    links++;
    if (!r.url!.startsWith(law.source.officialUrl)) errors.push(`${g.slug}/${s.id}: not the official PDF of ${code}`);
    if (r.url!.includes("undefined")) errors.push(`${g.slug}/${s.id}: no page for art. ${r.number}`);
  }
}

// Every article named in a section, in any language, must be linked under it.
for (const g of PRACTICAL_GUIDES) for (const s of g.sections) {
  const linked = new Set((s.articleRefs ?? []).map((r) => r.number));
  const cited = {
    ar: [...s.contentAr.matchAll(/(?:المادة|المادتان|المواد) (\d+(?: و\d+)*)/g)],
    fr: [...s.contentFr.matchAll(/\barts?\. (\d+(?:(?:, | et )\d+)*)/g)],
    en: [...s.contentEn.matchAll(/\barts?\. (\d+(?:(?:, | and )\d+)*)/g)],
  };
  for (const [lang, found] of Object.entries(cited)) {
    for (const n of found.flatMap((m) => m[1].match(/\d+/g) ?? [])) {
      if (!linked.has(n)) errors.push(`${g.slug}/${s.id} (${lang}): art. ${n} not linked`);
    }
  }
  for (const t of [s.titleAr, s.titleFr, s.titleEn, s.contentAr, s.contentFr, s.contentEn]) {
    if (!t.trim()) errors.push(`${g.slug}/${s.id}: empty text`);
  }
}

const slugs = GUIDES.map((g) => g.slug);
if (new Set(slugs).size !== slugs.length) errors.push("duplicate slug");

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`${PRACTICAL_GUIDES.length} practical guides, ${links} article links checked, ${slugs.length} guides in all`);
