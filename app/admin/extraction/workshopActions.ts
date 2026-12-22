"use server";
// Adding a law to the review tool: save the official PDF, write the
// extractor config, run the extractor, then import the draft into the
// database for the two-person review. Work computer only, administrators only.
import { execFile } from "child_process";
import { existsSync } from "fs";
import path from "path";
import { promisify } from "util";
import { redirect } from "next/navigation";
import { revalidatePath, updateTag } from "next/cache";
import { getReviewUser } from "../../../lib/reviewAuth";
import { LAWS_TAG } from "../../../lib/cachedRead";
import { ROOT, isWorkComputer } from "../../../lib/lawWorkshop";

const run = promisify(execFile);
const BASE = "/admin/extraction";

async function requireAdminHere() {
  const user = await getReviewUser();
  if (!user) redirect(`${BASE}/login`);
  if (user.role !== "ADMIN") throw new Error("Réservé à l'administrateur");
  if (!isWorkComputer) throw new Error("L'extraction ne tourne que sur l'ordinateur de travail (npm run dev)");
  return user;
}

/** Load a draft into the database as a version to review. */
export async function importDraft(form: FormData) {
  await requireAdminHere();
  const file = String(form.get("file") ?? "");
  if (!/^data\/laws-v2\/[a-z0-9-]+\/[a-z0-9.-]+\/(ar|fr)\.json$/.test(file) || !existsSync(path.join(ROOT, file))) {
    throw new Error("Brouillon introuvable");
  }
  let error = "";
  try {
    await run("npx", ["tsx", "scripts/laws/import-draft.ts", file],
      { cwd: ROOT, timeout: 15 * 60_000, maxBuffer: 20 * 1024 * 1024, shell: process.platform === "win32" });
  } catch (e) {
    error = (e as { stderr?: string }).stderr?.trim().split("\n").slice(-2).join(" ") || (e as Error).message;
  }
  revalidatePath(BASE);
  updateTag(LAWS_TAG);
  redirect(error ? `${BASE}?error=${encodeURIComponent(error.slice(0, 400))}` : `${BASE}?imported=${encodeURIComponent(file)}`);
}
