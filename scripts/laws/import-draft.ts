/**
 * Load an extraction draft (JSON from tools/law-extractor/pipeline.py) into
 * the law database v2 as a DRAFT version, ready for the two-person review.
 *
 *   npx tsx scripts/laws/import-draft.ts data/laws-v2/<slug>/<version>/ar.json
 *
 * Safe to re-run: texts already checked or approved by a person are never
 * overwritten; untouched texts are refreshed from the new extraction.
 * Refuses to touch a version that is signed off or published.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync } from "fs";
import { createHash } from "crypto";
import { dirname } from "path";
import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

type Draft = {
  schema: number;
  law: {
    slug: string; legacyCode?: string; kind: string; number?: string;
    titleAr: string; titleFr: string; titleEn?: string; domain?: string;
    dahirRef?: string; boRef?: string;
  };
  version: { label: string; effectiveFrom?: string; amendedBy?: string };
  language: "ar" | "fr";
  source: {
    file: string; officialUrl?: string; kind: string; title?: string;
    sha256: string; pageCount: number; isScanned: boolean; extractedAt: string;
  };
  structure: { key: string; parentKey: string | null; level: string; heading: string; position: number; page?: number }[];
  articles: {
    number: string; numberSort: number; suffixSort: number; position: number;
    nodeKey: string | null; pageStart: number; pageEnd: number;
    text: string; rawText: string; flags: string[]; aiChanges?: [string, string][];
  }[];
};

async function main() {
  const file = process.argv[2];
  if (!file) throw new Error("usage: import-draft.ts <draft.json>");
  const d: Draft = JSON.parse(readFileSync(file, "utf8"));
  if (d.schema !== 1) throw new Error(`unsupported draft schema ${d.schema}`);
  const lang = d.language;

  const law = await prisma.law.upsert({
    where: { slug: d.law.slug },
    create: { ...d.law },
    update: { ...d.law },
  });

  let version = await prisma.lawVersion.findUnique({
    where: { lawId_label: { lawId: law.id, label: d.version.label } },
  });
  if (version && version.status !== "DRAFT" && version.status !== "IN_REVIEW") {
    throw new Error(`version ${d.version.label} is ${version.status}; create a new version instead`);
  }
  if (!version) {
    version = await prisma.lawVersion.create({
      data: {
        lawId: law.id,
        label: d.version.label,
        effectiveFrom: d.version.effectiveFrom ? new Date(d.version.effectiveFrom) : null,
        amendedBy: d.version.amendedBy ?? null,
      },
    });
  }

  // Keep our own copy of the official PDF in a tracked folder, so the
  // deployed site can show it to reviewers (data/Moroccan_Laws_PDF is not in git).
  const storageUrl = `data/sources/${d.law.slug}/${d.version.label}/${lang}.pdf`;
  if (!existsSync(storageUrl)) {
    const bytes = readFileSync(d.source.file);
    if (createHash("sha256").update(bytes).digest("hex") !== d.source.sha256) {
      throw new Error(`${d.source.file} changed since it was extracted; re-run the extraction`);
    }
    mkdirSync(dirname(storageUrl), { recursive: true });
    copyFileSync(d.source.file, storageUrl);
  }

  // Source document: one per language and file hash.
  let source = await prisma.sourceDocument.findFirst({
    where: { versionId: version.id, language: lang, sha256: d.source.sha256 },
  });
  if (!source) {
    source = await prisma.sourceDocument.create({
      data: {
        versionId: version.id, language: lang, kind: d.source.kind, title: d.source.title,
        officialUrl: d.source.officialUrl, storageUrl, sha256: d.source.sha256,
        pageCount: d.source.pageCount, isScanned: d.source.isScanned,
        fetchedAt: new Date(d.source.extractedAt),
      },
    });
  } else if (source.storageUrl !== storageUrl) {
    source = await prisma.sourceDocument.update({ where: { id: source.id }, data: { storageUrl } });
  }

  // Structure: the Arabic draft creates the tree; a French draft only fills
  // headingFr on nodes matched by position (same order in both PDFs).
  const nodeIds = new Map<string, string>();
  const existing = await prisma.structureNode.findMany({
    where: { versionId: version.id }, orderBy: { position: "asc" },
  });
  if (existing.length === 0) {
    for (const n of d.structure) {
      const created = await prisma.structureNode.create({
        data: {
          versionId: version.id, level: n.level, position: n.position,
          parentId: n.parentKey ? nodeIds.get(n.parentKey) ?? null : null,
          ...(lang === "ar" ? { headingAr: n.heading, page: n.page ?? null } : { headingFr: n.heading }),
        },
      });
      nodeIds.set(n.key, created.id);
    }
  } else {
    d.structure.forEach((n, i) => existing[i] && nodeIds.set(n.key, existing[i].id));
    if (existing.length === d.structure.length) {
      for (const [i, n] of d.structure.entries()) {
        // Like article texts: never overwrite a heading someone has already checked.
        if (existing[i].status !== "EXTRACTED") continue;
        await prisma.structureNode.update({
          where: { id: nodeIds.get(n.key)! },
          data: lang === "ar" ? { headingAr: n.heading, page: n.page ?? null } : { headingFr: n.heading },
        });
      }
    } else {
      console.warn(`structure differs (${existing.length} stored, ${d.structure.length} in draft): headings not updated`);
    }
  }

  let created = 0, refreshed = 0, kept = 0;
  for (const a of d.articles) {
    const article = await prisma.article.upsert({
      where: { versionId_number: { versionId: version.id, number: a.number } },
      create: {
        versionId: version.id, number: a.number, numberSort: a.numberSort,
        suffixSort: a.suffixSort, position: a.position,
        nodeId: a.nodeKey ? nodeIds.get(a.nodeKey) ?? null : null,
      },
      update: lang === "ar"
        ? { position: a.position, nodeId: a.nodeKey ? nodeIds.get(a.nodeKey) ?? null : null }
        : {},
    });
    const flags = { checks: a.flags, aiChanges: a.aiChanges ?? [] } as Prisma.InputJsonValue;
    const current = await prisma.articleText.findUnique({
      where: { articleId_language: { articleId: article.id, language: lang } },
    });
    const data = {
      text: a.text, rawText: a.rawText, sourceDocumentId: source.id,
      pageStart: a.pageStart, pageEnd: a.pageEnd, flags,
    };
    if (!current) {
      await prisma.articleText.create({ data: { articleId: article.id, language: lang, ...data } });
      created++;
    } else if (current.status === "EXTRACTED") {
      await prisma.articleText.update({ where: { id: current.id }, data });
      refreshed++;
    } else {
      kept++;
    }
  }

  await prisma.auditLog.create({
    data: {
      action: "import_draft", entity: "LawVersion", entityId: version.id,
      after: { file, lang, sha256: d.source.sha256, created, refreshed, kept },
    },
  });
  console.log(`${law.slug} / ${version.label} / ${lang}: ${created} created, ${refreshed} refreshed, ${kept} kept (already reviewed)`);
}

main()
  .catch((e) => { console.error(e); process.exitCode = 1; })
  .finally(() => prisma.$disconnect());
