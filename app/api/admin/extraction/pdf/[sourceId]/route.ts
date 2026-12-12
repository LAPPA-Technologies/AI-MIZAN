// Serves the official PDF a text was extracted from, to signed-in reviewers.
// The copy lives in the repository (data/Moroccan_Laws_PDF); its hash is
// checked so reviewers always see the exact file that was extracted.
import { createHash } from "crypto";
import { readFile } from "fs/promises";
import path from "path";
import { prisma } from "../../../../../../lib/prisma";
import { getReviewUser } from "../../../../../../lib/reviewAuth";

export const runtime = "nodejs";

export async function GET(_: Request, { params }: { params: Promise<{ sourceId: string }> }) {
  if (!(await getReviewUser())) return new Response("Unauthorized", { status: 401 });
  const { sourceId } = await params;
  const doc = await prisma.sourceDocument.findUnique({ where: { id: sourceId } });
  if (!doc?.storageUrl) return new Response("Not found", { status: 404 });

  const root = process.cwd();
  const file = path.resolve(root, doc.storageUrl);
  if (!file.startsWith(path.resolve(root, "data") + path.sep)) return new Response("Forbidden", { status: 403 });

  let bytes: Buffer;
  try {
    bytes = await readFile(file);
  } catch {
    return new Response("PDF not available on this server", { status: 404 });
  }
  if (createHash("sha256").update(bytes).digest("hex") !== doc.sha256) {
    return new Response("PDF on disk differs from the extracted one", { status: 409 });
  }
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": "inline",
      "Cache-Control": "private, max-age=3600",
    },
  });
}
