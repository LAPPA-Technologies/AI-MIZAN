// Applies manual text corrections (data/laws/<code>/corrections_<lang>.json) to the
// draft version of a law. Each pair [from, to] must match exactly once in the
// article text, or nothing is written. raw_text (the extractor output) is never
// touched, edited texts go back to EXTRACTED like an editor's save, and every
// change is written to the audit log.
//
//   npx tsx scripts/laws/apply-corrections.ts family_code ar          (dry run)
//   npx tsx scripts/laws/apply-corrections.ts family_code ar --apply
import { readFileSync } from "fs";
import { join } from "path";
import { prisma } from "../../lib/prisma";

async function main() {
  const [code, lang, flag] = process.argv.slice(2);
  if (!code || !lang) throw new Error("usage: apply-corrections.ts <code> <lang> [--apply]");
  const apply = flag === "--apply";
  const file = join(process.cwd(), "data", "laws", code, `corrections_${lang}.json`);
  const corrections: Record<string, [string, string][]> = JSON.parse(readFileSync(file, "utf8"));

  const law = await prisma.law.findFirst({ where: { legacyCode: code } });
  if (!law) throw new Error(`No law ${code}`);
  const version = await prisma.lawVersion.findFirst({
    where: { lawId: law.id, status: { in: ["DRAFT", "IN_REVIEW"] } },
    orderBy: { createdAt: "desc" },
  });
  if (!version) throw new Error("No editable version (DRAFT or IN_REVIEW)");

  const errors: string[] = [];
  const updates: { id: string; number: string; before: string; after: string }[] = [];
  for (const [number, pairs] of Object.entries(corrections)) {
    if (number.startsWith("_")) continue;
    const t = await prisma.articleText.findFirst({
      where: { language: lang, article: { versionId: version.id, number } },
    });
    if (!t) { errors.push(`${number}: article not found`); continue; }
    if (t.status === "APPROVED") { errors.push(`${number}: already approved, skipped`); continue; }
    let text = t.text;
    for (const [from, to] of pairs) {
      const n = text.split(from).length - 1;
      if (n !== 1) { errors.push(`${number}: "${from}" found ${n} times`); continue; }
      text = text.replace(from, to);
    }
    if (text !== t.text) updates.push({ id: t.id, number, before: t.text, after: text });
  }

  for (const e of errors) console.log("ERROR", e);
  console.log(`${updates.length} articles to correct, ${errors.length} errors`);
  if (errors.length) process.exit(1);
  if (!apply) { console.log("Dry run: pass --apply to write."); return; }

  for (const u of updates) {
    await prisma.$transaction([
      prisma.articleText.update({
        where: { id: u.id },
        data: { text: u.after, status: "EXTRACTED", checkedById: null, checkedAt: null },
      }),
      prisma.auditLog.create({
        data: {
          action: "edit_text", entity: "ArticleText", entityId: u.id,
          before: { text: u.before }, after: { text: u.after, source: `corrections_${lang}.json` },
        },
      }),
    ]);
  }
  console.log(`Applied ${updates.length} corrections.`);
}

main().then(() => process.exit(0), (e) => { console.error(e); process.exit(1); });
