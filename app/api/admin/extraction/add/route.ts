// POST from the "Ajouter une loi" form (multipart, with the PDF). A route
// handler rather than a server action, so a large PDF is not held to the
// small server-action size limit. Work computer only, administrators only.
import { execFile } from "child_process";
import { copyFileSync, existsSync, mkdirSync, readFileSync, unlinkSync, writeFileSync } from "fs";
import path from "path";
import { promisify } from "util";
import { getReviewUser } from "../../../../../lib/reviewAuth";
import { DRAFTS_DIR, LAWS_DIR, ROOT, isWorkComputer, slugify } from "../../../../../lib/lawWorkshop";

export const runtime = "nodejs";

const run = promisify(execFile);
const BASE = "/admin/extraction";

const STRUCTURE = {
  ar: [["book", ["الكتاب", "كتاب"]], ["part", ["القسم", "قسم", "الجزء", "جزء"]], ["title", ["الباب", "باب"]],
    ["chapter", ["الفصل", "فصل"]], ["section", ["الفرع", "فرع"]]],
  fr: [["book", ["Livre"]], ["part", ["Partie"]], ["title", ["Titre"]], ["chapter", ["Chapitre"]], ["section", ["Section"]]],
} as const;

type Report = { articles: number; expected: number | null; missingNumbers: string[]; duplicateNumbers: string[]; flagged: number };

async function extractOnce(slug: string, lang: string, ai: boolean): Promise<Report> {
  const args = ["-P", "-E", "tools/law-extractor/pipeline.py", "extract", slug, "--lang", lang, "--force"];
  if (ai) args.push("--ai", "--budget", "1");
  await run("python", args, { cwd: ROOT, timeout: 30 * 60_000, maxBuffer: 50 * 1024 * 1024, env: { ...process.env, PYTHONIOENCODING: "utf-8" } });
  const cfg = JSON.parse(readFileSync(path.join(LAWS_DIR, `${slug}.json`), "utf-8"));
  const draft = JSON.parse(readFileSync(path.join(DRAFTS_DIR, slug, cfg.version.label, `${lang}.json`), "utf-8"));
  return draft.report as Report;
}

// Fewer missing and duplicate numbers wins, then fewer alerts.
const score = (r: Report) => (r.missingNumbers.length + r.duplicateNumbers.length) * 1000 + Math.abs((r.expected ?? r.articles) - r.articles) * 10 + r.flagged;

/** Run the extractor; with reader "auto", try both PDF readers and keep the better draft. */
async function extractBest(slug: string, lang: string, reader: string, ai: boolean): Promise<{ report: Report; reader: string }> {
  const cfgFile = path.join(LAWS_DIR, `${slug}.json`);
  const setReader = (r: string) => {
    const c = JSON.parse(readFileSync(cfgFile, "utf-8"));
    if (r === "pypdf") c.sources[lang].reader = "pypdf"; else delete c.sources[lang].reader;
    writeFileSync(cfgFile, JSON.stringify(c, null, 2) + "\n", "utf-8");
    return c.version.label as string;
  };
  if (reader !== "auto") { setReader(reader); return { report: await extractOnce(slug, lang, ai), reader }; }

  // Free extraction twice, then (if asked) the paid repair once, on the winner only.
  const label = setReader("pymupdf");
  const draftFile = path.join(DRAFTS_DIR, slug, label, `${lang}.json`);
  const a = await extractOnce(slug, lang, false);
  const keep = draftFile + ".pymupdf";
  copyFileSync(draftFile, keep);
  setReader("pypdf");
  const b = await extractOnce(slug, lang, false);
  let winner = "pypdf";
  if (score(a) <= score(b)) { copyFileSync(keep, draftFile); setReader("pymupdf"); winner = "pymupdf"; }
  try { unlinkSync(keep); } catch { /* already gone */ }
  if (ai) return { report: await extractOnce(slug, lang, true), reader: winner };
  return { report: winner === "pymupdf" ? a : b, reader: winner };
}


async function addLaw(form: FormData): Promise<string> {
  const titleFr = String(form.get("titleFr") ?? "").trim();
  const titleAr = String(form.get("titleAr") ?? "").trim();
  const lang = form.get("lang") === "fr" ? "fr" : "ar";
  const pdf = form.get("pdf") as File | null;
  if (!titleFr || !titleAr) throw new Error("Le titre en français et en arabe sont obligatoires");
  if (!pdf || pdf.size === 0) throw new Error("Ajoutez le PDF officiel");
  const bytes = Buffer.from(await pdf.arrayBuffer());
  if (bytes.subarray(0, 4).toString() !== "%PDF") throw new Error("Ce fichier n'est pas un PDF");

  const slug = slugify(String(form.get("slug") || "") || titleFr);
  const kind = String(form.get("versionKind") || "consolide");
  const date = String(form.get("versionDate") || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("Date de la version au format AAAA-MM-JJ");
  const label = `${kind}-${date}`;
  const draftFile = path.join(DRAFTS_DIR, slug, label, `${lang}.json`);
  if (existsSync(draftFile) && form.get("replace") !== "1") {
    throw new Error(`Un brouillon existe déjà pour ${slug} (${label}, ${lang}). Cochez « remplacer » pour le refaire.`);
  }

  // The official PDF, kept on the work computer (data/Moroccan_Laws_PDF is not in git).
  const pdfRel = `data/Moroccan_Laws_PDF/${lang === "ar" ? "arabic" : "french"}/${slug}/${slug}_${lang}_${label}.pdf`;
  mkdirSync(path.dirname(path.join(ROOT, pdfRel)), { recursive: true });
  writeFileSync(path.join(ROOT, pdfRel), bytes);

  // The extractor config: kept if it exists (it may hold tuning), else created.
  const cfgFile = path.join(LAWS_DIR, `${slug}.json`);
  const old = existsSync(cfgFile) ? JSON.parse(readFileSync(cfgFile, "utf-8")) : null;
  const words = String(form.get("articleWord") || (lang === "ar" ? "المادة" : "Article"));
  const expected = Number(form.get("expected")) || null;
  const cfg = {
    slug, legacyCode: String(form.get("legacyCode") || "") || old?.legacyCode || null,
    kind: String(form.get("kind") || "loi"), number: String(form.get("number") || "") || null,
    titleAr, titleFr, titleEn: String(form.get("titleEn") || "") || old?.titleEn || null,
    domain: old?.domain ?? null, dahirRef: old?.dahirRef ?? null, boRef: old?.boRef ?? null,
    version: {
      label, effectiveFrom: old?.version?.effectiveFrom ?? null,
      consolidatedTo: kind === "consolide" ? date : null,
      checkedLatestOn: new Date().toISOString().slice(0, 10),
      amendedBy: String(form.get("amendedBy") || "") || null,
    },
    expectedArticles: expected,
    sources: {
      ...(old?.version?.label === label ? old.sources : {}),
      [lang]: {
        ...(old?.version?.label === label ? old.sources?.[lang] : {}),
        file: pdfRel,
        officialUrl: String(form.get("officialUrl") || "") || null,
        kind: kind === "consolide" ? "consolidated" : "original",
        title: lang === "ar" ? titleAr : titleFr,
        startPage: Number(form.get("startPage")) || 1,
        articleWords: [words],
        structure: words === "الفصل" ? STRUCTURE.ar.filter(([lvl]) => lvl !== "chapter") : STRUCTURE[lang],
        footnoteDigits: true,
      },
    },
  };
  mkdirSync(LAWS_DIR, { recursive: true });
  writeFileSync(cfgFile, JSON.stringify(cfg, null, 2) + "\n", "utf-8");

  const ai = form.get("ai") === "1" && lang === "ar";
  if (ai && !process.env.ANTHROPIC_API_KEY) throw new Error("La réparation IA demande une clé ANTHROPIC_API_KEY dans .env");
  const { reader } = await extractBest(slug, lang, String(form.get("reader") || "auto"), ai);
  return `${BASE}/nouvelle?slug=${slug}&label=${label}&lang=${lang}&reader=${reader}`;

}

export async function POST(req: Request) {
  const back = (to: string) => new Response(null, { status: 303, headers: { Location: to } });
  const user = await getReviewUser();
  if (!user) return back(`${BASE}/login`);
  if (user.role !== "ADMIN") return back(`${BASE}/nouvelle?error=${encodeURIComponent("Réservé à l'administrateur")}`);
  if (!isWorkComputer) return back(`${BASE}/nouvelle`);
  try {
    return back(await addLaw(await req.formData()));
  } catch (e) {
    const msg = e instanceof Error ? e.message.split("\n").slice(-3).join(" ").slice(0, 400) : "Erreur";
    return back(`${BASE}/nouvelle?error=${encodeURIComponent(msg)}`);
  }
}
