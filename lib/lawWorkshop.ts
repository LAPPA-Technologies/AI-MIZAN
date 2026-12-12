// Law workshop: what the review tool knows about laws that are not in the
// database yet (extraction drafts in data/laws-v2, extractor configs in
// tools/law-extractor/laws). Extraction and import run only on the work
// computer, where Python and the official PDFs are: never on Vercel.
import { existsSync, readdirSync, readFileSync } from "fs";
import path from "path";

export const isWorkComputer = !process.env.VERCEL;
export const ROOT = process.cwd();
export const LAWS_DIR = path.join(ROOT, "tools", "law-extractor", "laws");
export const DRAFTS_DIR = path.join(ROOT, "data", "laws-v2");

export type DraftReport = {
  articles: number; expected: number | null; missingNumbers: string[]; duplicateNumbers: string[];
  flagged: number; structureNodes?: number;
};
export type DraftInfo = {
  slug: string; label: string; lang: string; file: string;
  titleFr: string; titleAr: string; report: DraftReport;
};
export type ConfigInfo = { slug: string; titleFr: string; titleAr: string; label: string; langs: string[] };

function readJson<T>(file: string): T | null {
  try { return JSON.parse(readFileSync(file, "utf-8")) as T; } catch { return null; }
}

/** Every extraction draft on disk (data/laws-v2/<slug>/<label>/<lang>.json). */
export function listDrafts(): DraftInfo[] {
  if (!existsSync(DRAFTS_DIR)) return [];
  const out: DraftInfo[] = [];
  for (const slug of readdirSync(DRAFTS_DIR)) {
    const sdir = path.join(DRAFTS_DIR, slug);
    for (const label of safeDirs(sdir)) {
      for (const f of readdirSync(path.join(sdir, label))) {
        const m = f.match(/^(ar|fr)\.json$/);
        if (!m) continue;
        const file = path.join(sdir, label, f);
        const d = readJson<{ law: { titleFr: string; titleAr: string }; report: DraftReport }>(file);
        if (!d) continue;
        out.push({ slug, label, lang: m[1], file: path.relative(ROOT, file).replace(/\\/g, "/"),
          titleFr: d.law.titleFr, titleAr: d.law.titleAr, report: d.report });
      }
    }
  }
  return out;
}

/** Every extractor config (tools/law-extractor/laws/<slug>.json). */
export function listConfigs(): ConfigInfo[] {
  if (!existsSync(LAWS_DIR)) return [];
  return readdirSync(LAWS_DIR).filter((f) => f.endsWith(".json")).flatMap((f) => {
    const c = readJson<{ slug: string; titleFr: string; titleAr: string; version: { label: string }; sources: Record<string, unknown> }>(path.join(LAWS_DIR, f));
    return c ? [{ slug: c.slug, titleFr: c.titleFr, titleAr: c.titleAr, label: c.version.label, langs: Object.keys(c.sources) }] : [];
  });
}

export function readDraftReport(slug: string, label: string, lang: string): DraftInfo | null {
  return listDrafts().find((d) => d.slug === slug && d.label === label && d.lang === lang) ?? null;
}

function safeDirs(dir: string): string[] {
  try { return readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name); } catch { return []; }
}

/** "Code de la famille" -> "code-de-la-famille" */
export function slugify(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60);
}
