// Checks that each language stays clean: every text exists in Arabic, French and English,
// Arabic texts hold no stray Latin words, and French and English texts hold no Arabic.
//   npx tsx scripts/test-languages.ts
import fs from "fs";
import path from "path";
import { dictionaries } from "../lib/i18nData";
import { SPECS } from "../lib/calculators/specs";
import { SOURCE_NAMES, STATIC_TEXTS, tr } from "../lib/calculators/sources";
import { plannedLaws } from "../lib/lawCatalogue";
import { lawMetadata } from "../lib/lawMetadata";
import { gazetteLabel, lawNumberLabel } from "../lib/lawLabels";
import { formatMoney, formatPercent } from "../lib/units";

const LANGS = ["ar", "fr", "en"] as const;
type Lang = (typeof LANGS)[number];

// Latin text that is fine inside Arabic: our name, file formats, addresses, and article
// numbers such as 11-II, which the official Arabic text also writes this way.
const ALLOWED = /AI-Mizan|\bPDF\b|[\w.]+@[\w.-]+|\{\w+\}|\b\d+-[IVX]+\b/g;
const LATIN = /[A-Za-zÀ-ÿ]{2,}/;
const ARABIC = /[\u0600-\u06FF]/;

const problems = new Set<string>();
function check(where: string, text: string, lang: Lang) {
  if (!text.trim()) problems.add(`${where} [${lang}]: empty`);
  else if (lang === "ar" ? LATIN.test(text.replace(ALLOWED, "")) : ARABIC.test(text)) problems.add(`${where} [${lang}]: ${text.slice(0, 120)}`);
  if (/⟦|⟧/.test(text)) problems.add(`${where} [${lang}]: unit mark left in text`);
}

/* Dictionary: same keys everywhere */
const keys = new Set(LANGS.flatMap((l) => Object.keys(dictionaries[l])));
for (const key of keys)
  for (const l of LANGS) {
    const text = dictionaries[l][key];
    if (text === undefined) problems.add(`dictionary.${key} [${l}]: missing`);
    // File name for the exported chat, not shown as text.
    else if (key !== "chatExportFilenamePrefix") check(`dictionary.${key}`, text, l);
  }

/* Every key the pages ask for exists, so no hard-coded fallback shows */
const files = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(dir, e.name);
    return e.isDirectory() ? files(p) : /\.tsx?$/.test(p) ? [p] : [];
  });
for (const f of [...files("app"), ...files("components")])
  for (const m of fs.readFileSync(f, "utf8").matchAll(/\b(?:dict|labels)\.([a-zA-Z]\w*)/g))
    if (!["language", ...LANGS].includes(m[1]) && !keys.has(m[1])) problems.add(`${f}: dict.${m[1]} is in no dictionary`);

/* Calculators: labels and the results of many inputs */
const isTri = (x: unknown): x is [string, string, string] => Array.isArray(x) && x.length === 3 && x.every((s) => typeof s === "string");
function walk(where: string, x: unknown) {
  if (isTri(x)) LANGS.forEach((l) => check(where, tr(x, l), l));
  else if (x && typeof x === "object") for (const v of Object.values(x)) walk(where, v);
}
for (const [slug, spec] of Object.entries(SPECS)) {
  const { related: _related, compute, ...texts } = spec;
  walk(slug, texts);
  let cases: Record<string, string>[] = [{}];
  for (const f of spec.fields) if (f.options) cases = cases.flatMap((c) => f.options!.map((o) => ({ ...c, [f.id]: o.value })));
  for (const c of cases)
    for (const n of ["0", "1", "5", "9", "30", "400", "5000", "900000"]) {
      const input = { ...c };
      for (const f of spec.fields) if (f.kind !== "select") input[f.id] = f.kind === "date" ? "2026-12-01" : n;
      walk(`${slug} result`, compute(input));
    }
}
walk("sources", STATIC_TEXTS);
walk("sources", SOURCE_NAMES);

/* Law list */
for (const law of plannedLaws)
  for (const l of LANGS) [lawNumberLabel(law.number, l), law.name[l], law.why[l]].forEach((s) => check(`law ${law.slug}`, s, l));
for (const [code, m] of Object.entries(lawMetadata))
  for (const l of LANGS) [gazetteLabel(m.source, l), m.name[l], m.shortName[l], m.description?.[l] ?? "-"].forEach((s) => check(`law ${code}`, s, l));

/* Number formats */
const eq = (got: string, want: string) => { if (got.replace(/\u00a0/g, " ") !== want) problems.add(`format: got ${got}, want ${want}`); };
eq(formatMoney(1234567.5, "ar"), "1.234.567,50 درهم");
eq(formatMoney(9346.35, "fr"), "9 346,35 DH");
eq(formatMoney(9346.35, "en"), "9,346.35 DH");
eq(formatPercent(0.005, "ar"), "0,5%");
eq(formatPercent(0.07, "fr"), "7 %");
eq(formatPercent(0.0226, "en"), "2.26%");

for (const p of problems) console.log(`FAIL ${p}`);
console.log(problems.size ? `\n${problems.size} problems` : `all passed (${keys.size} texts in 3 languages, ${Object.keys(SPECS).length} calculators, ${plannedLaws.length + Object.keys(lawMetadata).length} laws)`);
process.exit(problems.size ? 1 : 0);
