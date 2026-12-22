// What a shared result shows: the calculator's inputs come back from the link, the
// result is computed again with the same rules as the page, and the main figures are
// picked for the preview image and the link title. Nothing is stored anywhere.
import { SPECS } from "../calculators/specs";
import { tr, type Tri } from "../calculators/sources";
import { fillUnits, formatMoney } from "../units";
import { distribute, fracStr, HEIR_KEYS, HEIR_LABELS, type Heirs } from "../inheritance";

export type SummaryLine = { label: string; value: string; tone?: "minus" | "plus" };
export type ResultSummary = { tool: string; label: string; value: string; lines: SummaryLine[] };

type Params = Record<string, string | string[] | undefined>;

const one = (v: string | string[] | undefined) => (typeof v === "string" && v.length <= 20 ? v : undefined);

/* ---------------- Inheritance ---------------- */

// Short keys keep inheritance links readable: g=m|f, e=estate, dt=debts, bq=bequest, then heir counts.
export const HERITAGE_MONEY = ["e", "dt", "bq"] as const;
const HERITAGE_TITLE: Tri = ["تقدير حصص الإرث", "Estimation des parts d'héritage", "Inheritance share estimate"];

export type HeritageInputs = { gender: "male" | "female"; estate: number; debts: number; bequest: number; heirs: Heirs };

export function heritageInputs(params: Params): HeritageInputs | null {
  const g = one(params.g);
  if (g !== "m" && g !== "f") return null;
  const n = (k: string) => {
    const x = parseFloat(one(params[k]) ?? "");
    return Number.isFinite(x) && x > 0 ? x : 0;
  };
  const heirs = {} as Heirs;
  for (const k of HEIR_KEYS) heirs[k] = Math.min(Math.floor(n(k)), k === "wife" ? 4 : 20);
  if (g === "m") heirs.husband = 0;
  else heirs.wife = 0;
  const estate = n("e");
  if (!(estate > 0) || !Object.values(heirs).some((v) => v > 0)) return null;
  return { gender: g === "m" ? "male" : "female", estate, debts: n("dt"), bequest: n("bq"), heirs };
}

/** The URL form of the inheritance inputs (only what was filled in). */
export function heritageParams(x: HeritageInputs): Record<string, string> {
  const p: Record<string, string> = { g: x.gender === "male" ? "m" : "f", e: String(x.estate) };
  if (x.debts) p.dt = String(x.debts);
  if (x.bequest) p.bq = String(x.bequest);
  for (const k of HEIR_KEYS) if (x.heirs[k] > 0) p[k] = String(x.heirs[k]);
  return p;
}

function heritageSummary(params: Params, lang: string): ResultSummary | null {
  const x = heritageInputs(params);
  if (!x) return null;
  const net = x.estate - x.debts - x.bequest;
  if (!(net > 0) || x.bequest > x.estate / 3) return null;
  const rows = distribute(x.heirs)
    .rows.filter((r) => r.basis !== "blocked" && r.share.n > 0)
    .map((r) => ({ r, amount: Math.round((net * r.share.n) / r.share.d) }))
    .sort((a, b) => b.amount - a.amount);
  const pick = (t: { ar: string; fr: string; en: string }) => (lang === "ar" ? t.ar : lang === "fr" ? t.fr : t.en);
  const lines = rows.map(({ r, amount }) => ({
    label: `${pick(HEIR_LABELS[r.key])}${r.count > 1 ? ` ×${r.count}` : ""} · ${fracStr(r.share)}`,
    value: formatMoney(amount, lang),
  }));
  return {
    tool: tr(HERITAGE_TITLE, lang),
    label: tr(["صافي التركة الموزعة", "Succession nette répartie", "Net estate distributed"], lang),
    value: formatMoney(net, lang),
    lines,
  };
}

/* ---------------- The other calculators ---------------- */

/** The inputs of a calculator found in a link, limited to its own fields. */
export function calculatorParams(slug: string, params: Params): Record<string, string> {
  const out: Record<string, string> = {};
  if (slug === "heritage") {
    const x = heritageInputs(params);
    return x ? heritageParams(x) : out;
  }
  const spec = SPECS[slug];
  if (!spec) return out;
  for (const f of spec.fields) {
    const v = one(params[f.id]);
    if (v) out[f.id] = v;
  }
  return out;
}

export function resultSummary(slug: string, params: Params, lang: string): ResultSummary | null {
  if (slug === "heritage") return heritageSummary(params, lang);
  const spec = SPECS[slug];
  if (!spec) return null;
  const values = calculatorParams(slug, params);
  // A link with only the default choices is the empty tool, not a result.
  if (!spec.fields.some((f) => f.kind !== "select" && values[f.id])) return null;
  for (const f of spec.fields) values[f.id] ??= f.defaultValue ?? "";
  let out;
  try {
    out = spec.compute(values);
  } catch {
    return null;
  }
  if (!out.ok) return null;
  const text = (x: string | Tri) => (typeof x === "string" ? fillUnits(x, lang) : tr(x, lang));
  const value = text(out.headline.value);
  const lines = out.lines
    .filter((l) => l.tone !== "muted" && !(l.tone === "main" && text(l.value) === value))
    .map((l) => ({ label: text(l.label), value: text(l.value), tone: l.tone === "minus" || l.tone === "plus" ? l.tone : undefined }));
  return { tool: tr(spec.title, lang), label: text(out.headline.label), value, lines };
}
