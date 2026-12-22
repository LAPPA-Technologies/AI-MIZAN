/**
 * Turns a filled form into structured blocks, the single source for the
 * on-screen preview, the PDF and the plain-text export.
 *
 * Template wording is never rewritten here. Only the one-line template footer
 * is left out, because the full legal notice replaces it. Never add state or
 * court letterhead: these documents are not issued by an authority.
 */
import { renderDocumentText } from "./documentTemplates";
import { courtTypes, moroccanCities } from "./geodata";
import type { DocumentFormConfig, FormField, Locale } from "./types";

export type Block =
  | { type: "addressee"; lines: string[] }
  | { type: "section"; text: string }
  | { type: "row"; label: string; value: string }
  | { type: "item"; marker: string; text: string }
  | { type: "p"; text: string }
  | { type: "place"; text: string }
  | { type: "signatures"; labels: string[] };

export interface StructuredDocument {
  title: string;
  refNumber: string;
  date: string;
  blocks: Block[];
}

export const BLANK = "___________";

const TO_LINE = /^(إلى|À|To)\s*: /;
const REF_LINE = /^(Réf|Ref|المرجع)\s*:/;
const DATE_LINE = /^(Date|التاريخ)\s*:\s*/;
const SIGNATURE = /_{15,}/;
const PLACE_LINE = /^(Fait à|Done at|حرر في) |^.{2,40}، في /;

// Documents with a written template; any other uses the form's labels and answers.
const DEDICATED = new Set(["custody-request", "lease-contract", "power-of-attorney", "divorce-petition"]);

export function buildDocument(
  config: DocumentFormConfig, locale: Locale, data: Record<string, unknown>, refNumber: string,
): StructuredDocument {
  return DEDICATED.has(config.id)
    ? parseTemplate(config, locale, data, refNumber)
    : fromForm(config, locale, data, refNumber);
}

/* ─── Documents that have a written template ─────────────────── */

function parseTemplate(
  config: DocumentFormConfig, locale: Locale, data: Record<string, unknown>, refNumber: string,
): StructuredDocument {
  const all = renderDocumentText(config.id, locale, data, refNumber)
    .replace(/Invalid Date/g, BLANK) // empty date fields
    .split("\n").map((l) => l.trim());
  const lines = all.slice(0, all.lastIndexOf("---"));

  const refAt = lines.findIndex((l) => REF_LINE.test(l));
  const beforeRef = lines.slice(0, refAt).filter(Boolean);
  const rest = lines.slice(refAt + 1);
  const date = rest[0].replace(DATE_LINE, "");
  let body = rest.slice(1);

  const blocks: Block[] = [];
  let title = beforeRef.join(" ");
  if (TO_LINE.test(beforeRef[0])) {
    // Court request: the lines above the reference name the court, the title follows.
    // Skip a line the previous one already says ("Family Section of X" / "Family Section").
    const to = beforeRef.map((l) => l.replace(TO_LINE, ""));
    blocks.push({ type: "addressee", lines: to.filter((l, i) => i === 0 || !to[i - 1].includes(l)) });
    const at = body.findIndex(Boolean);
    title = body[at];
    body = body.slice(at + 1);
  }

  for (const line of body) {
    if (!line) continue;
    if (SIGNATURE.test(line)) {
      const labels = line.split(/_{15,}/).map((s) => s.replace(/:\s*$/, "").trim()).filter(Boolean);
      blocks.push({ type: "signatures", labels });
    } else if (PLACE_LINE.test(line)) {
      blocks.push({ type: "place", text: line });
    } else if (/^(Article|المادة) \d+ — /.test(line) || (/:$/.test(line) && line.length < 60)) {
      blocks.push({ type: "section", text: line.replace(/\s*:$/, "") });
    } else if (/^(-|\d+\.) /.test(line)) {
      const [, marker, text] = line.match(/^(-|\d+\.) (.*)$/)!;
      const row = marker === "-" ? asRow(text) : null;
      blocks.push(row ?? { type: "item", marker: marker === "-" ? "–" : marker, text });
    } else {
      blocks.push(asRow(line) ?? { type: "p", text: line });
    }
  }
  return { title, refNumber, date, blocks };
}

function asRow(line: string): Block | null {
  const m = line.match(/^([^:]{2,32}?)\s*: (.+)$/);
  return m ? { type: "row", label: m[1], value: m[2] } : null;
}

/* ─── Documents without one: the form's own labels and answers ── */

function fromForm(
  config: DocumentFormConfig, locale: Locale, data: Record<string, unknown>, refNumber: string,
): StructuredDocument {
  const blocks: Block[] = [];
  for (const step of config.steps) {
    const rows: Block[] = [];
    for (const f of step.fields) {
      const value = fieldValue(f, data[f.name], locale);
      if (value || f.required) rows.push({ type: "row", label: f.label[locale], value: value || BLANK });
    }
    if (rows.length) blocks.push({ type: "section", text: step.title[locale] }, ...rows);
  }
  blocks.push({ type: "signatures", labels: [{ ar: "التوقيع", fr: "Signature", en: "Signature" }[locale]] });
  return { title: config.title[locale], refNumber, date: formatDay(new Date(), locale), blocks };
}

function fieldValue(f: FormField, v: unknown, locale: Locale): string {
  if (v === undefined || v === null || v === "") return "";
  if (Array.isArray(v)) return v.filter(Boolean).join(locale === "ar" ? "، " : ", ");
  const s = String(v);
  switch (f.type) {
    case "select": return f.options?.find((o) => o.value === s)?.label[locale] ?? s;
    case "city": return moroccanCities.find((c) => c.value === s)?.label[locale] ?? s;
    case "court": return courtTypes.find((c) => c.value === s)?.label[locale] ?? s;
    case "date": return formatDay(new Date(s), locale) || s;
    case "number": return Number.isFinite(Number(s)) ? Number(s).toLocaleString(locale === "fr" ? "fr-FR" : "en-US") : s;
    default: return s;
  }
}

function formatDay(d: Date, locale: Locale): string {
  if (isNaN(d.getTime())) return "";
  return d.toLocaleDateString(locale === "ar" ? "ar-MA" : locale === "fr" ? "fr-FR" : "en-GB", {
    year: "numeric", month: "long", day: "numeric",
  });
}

/* ─── Fixed wording of the layout ────────────────────────────── */

export const layoutText = {
  ar: {
    tag: "نموذج للاستئناس — وثيقة غير رسمية",
    ref: "رقم النموذج", date: "التاريخ", to: "إلى", page: "صفحة {n} من {total}",
    noticeTitle: "تنبيه قانوني",
    notice: [
      "هذه الوثيقة نموذج أُنشئ عبر موقع AI-Mizan انطلاقاً من المعلومات التي أدخلها المستعمل، وهي مقدمة لأغراض إعلامية فقط. وليست وثيقة رسمية، ولا صادرة عن أي إدارة أو محكمة أو مصادقاً عليها منها.",
      "قبل التوقيع أو الاستعمال، تحقق من صحة جميع البيانات ومن ملاءمة الوثيقة لوضعيتك وللقانون الجاري به العمل، ومما إذا كانت تستلزم شكلاً خاصاً (تصحيح الإمضاء، التسجيل، أو التحرير من طرف مهني مختص).",
      "لا تشكل هذه الوثيقة استشارة قانونية، ولا يقدم AI-Mizan أي ضمان بشأن صحتها أو قبولها أو آثارها. وعند الشك، استشر مهنياً قانونياً مؤهلاً.",
    ],
  },
  fr: {
    tag: "Modèle indicatif — document non officiel",
    ref: "N° du modèle", date: "Date", to: "À l'attention de", page: "Page {n} sur {total}",
    noticeTitle: "Avertissement juridique",
    notice: [
      "Ce document est un modèle généré sur AI-Mizan à partir des informations saisies par l'utilisateur, à titre purement informatif. Ce n'est pas un document officiel : il n'est ni émis ni validé par une administration ou une juridiction.",
      "Avant de le signer ou de l'utiliser, vérifiez l'exactitude de toutes les informations, son adéquation à votre situation et au droit en vigueur, et si une forme particulière est exigée (légalisation des signatures, enregistrement, rédaction par un professionnel habilité).",
      "Ce document ne constitue pas un conseil juridique. AI-Mizan ne garantit ni son exactitude, ni son acceptation, ni ses effets. En cas de doute, consultez un professionnel du droit qualifié.",
    ],
  },
  en: {
    tag: "Model for information — not an official document",
    ref: "Model no.", date: "Date", to: "To", page: "Page {n} of {total}",
    noticeTitle: "Legal notice",
    notice: [
      "This document is a model generated on AI-Mizan from information entered by the user, for information only. It is not an official document and has not been issued or approved by any authority or court.",
      "Before signing or using it, check that every detail is correct, that it suits your situation and the law in force, and whether a specific form is required (certified signatures, registration, or drafting by an authorised professional).",
      "This document is not legal advice. AI-Mizan gives no guarantee as to its accuracy, acceptance or effects. If in doubt, consult a qualified legal professional.",
    ],
  },
} satisfies Record<Locale, unknown>;

/* ─── Plain text (TXT download, copy, WhatsApp) ──────────────── */

export function documentToText(doc: StructuredDocument, locale: Locale): string {
  const L = layoutText[locale];
  const out = [`AI-Mizan — ${L.tag}`, "", doc.title, "", `${L.ref}: ${doc.refNumber}`, `${L.date}: ${doc.date}`];
  for (const b of doc.blocks) {
    switch (b.type) {
      case "addressee": out.push("", `${L.to}: ${b.lines.join(" — ")}`); break;
      case "section": out.push("", b.text); break;
      case "row": out.push(`${b.label}: ${b.value}`); break;
      case "item": out.push(`${b.marker} ${b.text}`); break;
      case "p": case "place": out.push("", b.text); break;
      case "signatures": out.push("", ...b.labels.map((l) => `${l}: ____________________`)); break;
    }
  }
  return [...out, "", "---", L.noticeTitle, ...L.notice].join("\n");
}
