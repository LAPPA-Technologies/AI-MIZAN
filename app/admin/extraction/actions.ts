"use server";
// Server actions for the law review tool. Every action re-checks the
// signed-in user's role and writes an audit log entry.
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { Prisma } from "@prisma/client";
import { prisma } from "../../../lib/prisma";
import { checkRateLimit } from "../../../lib/rateLimit";
import {
  REVIEW_COOKIE, can, createSessionToken, getReviewUser, verifyPassword,
} from "../../../lib/reviewAuth";

const BASE = "/admin/extraction";

async function requireUser() {
  const user = await getReviewUser();
  if (!user) redirect(`${BASE}/login`);
  return user;
}

async function audit(userId: string, action: string, entity: string, entityId: string,
  before?: Prisma.InputJsonValue, after?: Prisma.InputJsonValue) {
  await prisma.auditLog.create({ data: { userId, action, entity, entityId, before, after } });
}

// ── Login ────────────────────────────────────────────────────────────────────

export async function login(form: FormData) {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  // At most 5 attempts per minute per account, to stop password guessing.
  if (!(await checkRateLimit(`review-login:${email}`))) redirect(`${BASE}/login?error=1`);
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.active || !(await verifyPassword(password, user.passwordHash))) {
    redirect(`${BASE}/login?error=1`);
  }
  const { token, maxAge } = createSessionToken(user.id);
  (await cookies()).set(REVIEW_COOKIE, token, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
    path: "/", maxAge,
  });
  await audit(user.id, "login", "User", user.id);
  redirect(BASE);
}

export async function logout() {
  (await cookies()).delete(REVIEW_COOKIE);
  redirect(`${BASE}/login`);
}

// ── Article texts ────────────────────────────────────────────────────────────

async function loadText(id: string) {
  const t = await prisma.articleText.findUnique({
    where: { id }, include: { article: { include: { version: true } } },
  });
  if (!t) throw new Error("Texte introuvable");
  const vs = t.article.version.status;
  if (vs !== "DRAFT" && vs !== "IN_REVIEW") throw new Error("Cette version est verrouillée");
  return t;
}

function back(t: { article: { versionId: string; id: string }; language: string }) {
  revalidatePath(`${BASE}/${t.article.versionId}`);
  return `${BASE}/${t.article.versionId}/${t.article.id}?lang=${t.language}`;
}

/** Editor saves a corrected text. Any edit sends it back to "extracted". */
export async function saveText(form: FormData) {
  const user = await requireUser();
  if (!can.edit(user.role)) throw new Error("Action réservée à l'éditeur");
  const t = await loadText(String(form.get("id")));
  if (t.status === "APPROVED") throw new Error("Texte déjà approuvé : le relecteur doit d'abord le renvoyer");
  const text = String(form.get("text") ?? "").replace(/\r\n/g, "\n").trim();
  if (!text) throw new Error("Le texte est vide");
  if (text !== t.text) {
    await prisma.articleText.update({
      where: { id: t.id },
      data: { text, status: "EXTRACTED", checkedById: null, checkedAt: null },
    });
    await audit(user.id, "edit_text", "ArticleText", t.id, { text: t.text }, { text });
  }
  if (form.get("andCheck") === "1") await doCheck(user.id, t.id);
  redirect(back(t));
}

async function doCheck(userId: string, id: string) {
  const t = await prisma.articleText.findUniqueOrThrow({ where: { id } });
  if (t.status === "APPROVED") return;
  await prisma.articleText.update({
    where: { id }, data: { status: "CHECKED", checkedById: userId, checkedAt: new Date() },
  });
  await prisma.reviewComment.updateMany({
    where: { articleTextId: id, resolvedAt: null }, data: { resolvedAt: new Date() },
  });
  await audit(userId, "check", "ArticleText", id, { status: t.status }, { status: "CHECKED" });
}

/** Stage 1: the editor confirms the text matches the PDF. */
export async function checkText(form: FormData) {
  const user = await requireUser();
  if (!can.check(user.role)) throw new Error("Action réservée à l'éditeur");
  const t = await loadText(String(form.get("id")));
  await doCheck(user.id, t.id);
  redirect(String(form.get("next") || back(t)));
}

/** Stage 2: a different person confirms the text matches the PDF. */
export async function approveText(form: FormData) {
  const user = await requireUser();
  if (!can.approve(user.role)) throw new Error("Action réservée au relecteur");
  const t = await loadText(String(form.get("id")));
  if (t.status !== "CHECKED") throw new Error("Le texte doit d'abord être vérifié par l'éditeur");
  if (t.checkedById === user.id) throw new Error("La même personne ne peut pas vérifier et approuver");
  await prisma.articleText.update({
    where: { id: t.id }, data: { status: "APPROVED", approvedById: user.id, approvedAt: new Date() },
  });
  await audit(user.id, "approve", "ArticleText", t.id, { status: t.status }, { status: "APPROVED" });
  redirect(String(form.get("next") || back(t)));
}

/** The reviewer found a problem: back to the editor, with a comment. */
export async function sendBack(form: FormData) {
  const user = await requireUser();
  if (!can.approve(user.role)) throw new Error("Action réservée au relecteur");
  const t = await loadText(String(form.get("id")));
  const body = String(form.get("comment") ?? "").trim();
  if (!body) throw new Error("Expliquez ce qui ne va pas");
  await prisma.reviewComment.create({ data: { articleTextId: t.id, authorId: user.id, body } });
  await prisma.articleText.update({
    where: { id: t.id },
    data: { status: "SENT_BACK", approvedById: null, approvedAt: null },
  });
  await audit(user.id, "send_back", "ArticleText", t.id, { status: t.status }, { status: "SENT_BACK", comment: body });
  redirect(back(t));
}

export async function addComment(form: FormData) {
  const user = await requireUser();
  const t = await loadText(String(form.get("id")));
  const body = String(form.get("comment") ?? "").trim();
  if (body) await prisma.reviewComment.create({ data: { articleTextId: t.id, authorId: user.id, body } });
  redirect(back(t));
}

// ── Versions ─────────────────────────────────────────────────────────────────

/** The reviewer signs off a language once every article in it is approved. */
export async function signOff(form: FormData) {
  const user = await requireUser();
  if (!can.signOff(user.role)) throw new Error("Action réservée au relecteur");
  const versionId = String(form.get("versionId"));
  const note = String(form.get("note") ?? "").trim() || null;
  const v = await prisma.lawVersion.findUniqueOrThrow({ where: { id: versionId } });
  if (v.status !== "DRAFT" && v.status !== "IN_REVIEW") throw new Error("Version déjà signée");
  const notApproved = await prisma.articleText.count({
    where: { article: { versionId }, status: { not: "APPROVED" } },
  });
  if (notApproved > 0) throw new Error(`${notApproved} textes ne sont pas encore approuvés`);
  await prisma.lawVersion.update({
    where: { id: versionId },
    data: { status: "SIGNED_OFF", signedOffById: user.id, signedOffAt: new Date(), signOffNote: note },
  });
  await audit(user.id, "sign_off", "LawVersion", versionId, { status: v.status }, { status: "SIGNED_OFF", note });
  redirect(`${BASE}/${versionId}`);
}

/**
 * Admin publishes a signed-off version: its texts replace the matching rows
 * of `law_articles`, which the public pages read. Rows of that law with no
 * match in the verified version are left in place and counted, so nothing
 * is deleted without a separate decision.
 */
export async function publish(form: FormData) {
  const user = await requireUser();
  if (!can.publish(user.role)) throw new Error("Action réservée à l'administrateur");
  const versionId = String(form.get("versionId"));
  const v = await prisma.lawVersion.findUniqueOrThrow({
    where: { id: versionId },
    include: {
      law: true,
      nodes: true,
      articles: { include: { texts: { include: { sourceDocument: true, approvedBy: true } } } },
    },
  });
  if (v.status !== "SIGNED_OFF") throw new Error("La version doit être signée avant publication");
  const code = v.law.legacyCode;
  if (!code) throw new Error("Cette loi n'a pas de code pour la bibliothèque actuelle");

  const nodes = new Map(v.nodes.map((n) => [n.id, n]));
  const pathOf = (nodeId: string | null, lang: string) => {
    const h: Record<string, string> = {};
    for (let n = nodeId ? nodes.get(nodeId) : undefined; n; n = n.parentId ? nodes.get(n.parentId) : undefined) {
      const heading = lang === "ar" ? n.headingAr : n.headingFr;
      if (heading && !h[n.level]) h[n.level] = heading;
    }
    return h;
  };

  let written = 0;
  const seen = new Set<string>();
  await prisma.$transaction(async (tx) => {
    for (const a of v.articles) {
      for (const t of a.texts) {
        const h = pathOf(a.nodeId, t.language);
        const data = {
          book: h.book ?? null, part: h.part ?? null, title: h.title ?? null,
          chapter: h.chapter ?? null, section: h.section ?? null,
          text: t.text,
          source: t.sourceDocument?.title ?? v.law.titleFr,
          sourcePage: t.pageStart,
          sourceDocument: t.sourceDocument?.officialUrl ?? null,
          extractionQuality: "verified",
          approvedBy: t.approvedBy?.name ?? null,
          effectiveDate: v.effectiveFrom,
        };
        const existing = await tx.lawArticle.findFirst({
          where: { code, articleNumber: a.number, language: t.language },
          orderBy: { version: "desc" },
        });
        if (existing) await tx.lawArticle.update({ where: { id: existing.id }, data });
        else await tx.lawArticle.create({ data: { ...data, code, articleNumber: a.number, language: t.language, version: 1 } });
        seen.add(`${t.language}:${a.number}`);
        written++;
      }
    }
    await tx.lawVersion.updateMany({
      where: { lawId: v.lawId, status: "PUBLISHED" }, data: { status: "ARCHIVED", effectiveTo: new Date() },
    });
    await tx.lawVersion.update({ where: { id: versionId }, data: { status: "PUBLISHED", publishedAt: new Date() } });
  }, { timeout: 120_000 });

  const languages = [...new Set([...seen].map((k) => k.split(":")[0]))];
  const leftovers = (await prisma.lawArticle.findMany({
    where: { code, language: { in: languages } }, select: { language: true, articleNumber: true },
  })).filter((r) => !seen.has(`${r.language}:${r.articleNumber}`)).length;

  await audit(user.id, "publish", "LawVersion", versionId, { status: "SIGNED_OFF" },
    { status: "PUBLISHED", written, leftoverOldRows: leftovers });
  revalidatePath(`/laws/${code}`);
  redirect(`${BASE}/${versionId}?published=${written}&leftovers=${leftovers}`);
}
