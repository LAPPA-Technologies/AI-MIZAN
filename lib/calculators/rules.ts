// Pure calculation rules for the simulators. Every figure here comes from a legal text;
// the comment next to it names the text. Rates that change with each finance law are
// grouped in TAX_RULES, one entry per income year.

export type TaxYear = 2026 | 2027;

type TaxRules = {
  irScale: { upTo: number; rate: number; deduct: number }[];
  /** lowRate up to lowLimit of annual gross, highRate above; never more than cap. */
  profExpense: { lowRate: number; lowLimit: number; highRate: number; cap: number };
  familyReduction: { perPerson: number; max: number };
  /** Auto-entrepreneur services billed to one client: what exceeds the limit is withheld at source. */
  aeClient: { limit: number; withholding: number };
};

const RULES_2026: TaxRules = {
  // CGI art. 73-I, scale from the 2025 finance law, unchanged by the 2026 finance law (n° 50-25).
  irScale: [
    { upTo: 40000, rate: 0, deduct: 0 },
    { upTo: 60000, rate: 0.1, deduct: 4000 },
    { upTo: 80000, rate: 0.2, deduct: 10000 },
    { upTo: 100000, rate: 0.3, deduct: 18000 },
    { upTo: 180000, rate: 0.34, deduct: 22000 },
    { upTo: Infinity, rate: 0.37, deduct: 27400 },
  ],
  // CGI art. 59-I: flat professional-expense deduction on gross taxable salary.
  profExpense: { lowRate: 0.35, lowLimit: 78000, highRate: 0.25, cap: 35000 },
  // CGI art. 74-I as amended by the 2026 finance law: per dependent, capped.
  familyReduction: { perPerson: 600, max: 3600 },
  // CGI art. 42 bis and 73-II-G-8°.
  aeClient: { limit: 80000, withholding: 0.3 },
};

// Finance law n° 60-26 for 2027 (Bulletin officiel n° 7568 bis, 11 Dec. 2026), income from 1 Jan. 2027.
const RULES_2027: TaxRules = {
  // CGI art. 247-XXXXVII-1: transitional scale for 2027 only; lower scales follow in 2028, 2029, 2030 and 2031.
  irScale: [
    { upTo: 60000, rate: 0, deduct: 0 },
    { upTo: 80000, rate: 0.1, deduct: 6000 },
    { upTo: 100000, rate: 0.2, deduct: 14000 },
    { upTo: 180000, rate: 0.34, deduct: 28000 },
    { upTo: Infinity, rate: 0.37, deduct: 33400 },
  ],
  // CGI art. 59-I-A: one 45% rate, the former second rate is repealed.
  profExpense: { lowRate: 0.45, lowLimit: Infinity, highRate: 0.45, cap: 35000 },
  // CGI art. 74-I.
  familyReduction: { perPerson: 700, max: 4200 },
  // CGI art. 42 bis, 45 bis-II and 73-II-F-17°.
  aeClient: { limit: 100000, withholding: 0.2 },
};

export const TAX_RULES: Record<TaxYear, TaxRules> = { 2026: RULES_2026, 2027: RULES_2027 };

/** The year whose rules apply on a given day, limited to the years we have. */
export const taxYearOn = (d: Date): TaxYear => (d.getFullYear() >= 2027 ? 2027 : 2026);

export const RATES = {
  // Employee shares: CNSS 4.48% on salary capped at 6,000 DH/month; AMO 2.26% uncapped.
  cnss: { rate: 0.0448, ceiling: 6000 },
  amo: { rate: 0.0226 },
  // Decree n° 2.25.983 (29 Dec. 2025): non-agricultural minimum wage from 1 Jan. 2026.
  smigHourly: 17.92,
};

// Labour Code art. 184: 2,288 hours a year (44 h a week) ≈ 191 hours a month.
export const HOURS_PER_MONTH = 191;
// Working days in a month, used to turn a notice of 8 days into wages (6-day week).
export const WORK_DAYS_PER_MONTH = 26;

export const round2 = (n: number) => Math.round(n * 100) / 100;

/* ---------------- Salary ---------------- */

export function irFromScale(annualNet: number, year: TaxYear) {
  for (const b of TAX_RULES[year].irScale) {
    if (annualNet <= b.upTo) return { tax: Math.max(0, annualNet * b.rate - b.deduct), rate: b.rate };
  }
  return { tax: 0, rate: 0 };
}

export function salary(grossMonthly: number, dependents: number, year: TaxYear) {
  const rules = TAX_RULES[year];
  const g = grossMonthly;
  const cnss = Math.min(g, RATES.cnss.ceiling) * RATES.cnss.rate;
  const amo = g * RATES.amo.rate;
  const annualGross = g * 12;
  const p = rules.profExpense;
  const profAnnual = Math.min(annualGross * (annualGross <= p.lowLimit ? p.lowRate : p.highRate), p.cap);
  const netTaxableAnnual = Math.max(0, annualGross - profAnnual - (cnss + amo) * 12);
  const { tax, rate } = irFromScale(netTaxableAnnual, year);
  const family = Math.min(Math.max(0, Math.floor(dependents)) * rules.familyReduction.perPerson, rules.familyReduction.max);
  const irAnnual = Math.max(0, tax - family);
  const ir = irAnnual / 12;
  const smigMonthly = RATES.smigHourly * HOURS_PER_MONTH;
  return {
    cnss: round2(cnss), amo: round2(amo), prof: round2(profAnnual / 12),
    netTaxable: round2(netTaxableAnnual / 12), irBeforeFamily: round2(tax / 12), family: round2(Math.min(family, tax) / 12),
    ir: round2(ir), marginalRate: rate, net: round2(g - cnss - amo - ir),
    belowSmig: g < smigMonthly, smigMonthly: round2(smigMonthly),
  };
}

/* ---------------- End of employment contract ---------------- */

// Labour Code art. 53: hours of wages per year of service, by seniority band.
const SEVERANCE_BANDS = [
  { from: 0, to: 5, hours: 96 },
  { from: 5, to: 10, hours: 144 },
  { from: 10, to: 15, hours: 192 },
  { from: 15, to: Infinity, hours: 240 },
];

/** Art. 52-55. Part of a year is counted pro rata. */
export function severance(avgMonthly: number, years: number) {
  const eligible = years >= 0.5; // art. 52: six months in the same company
  const hourly = avgMonthly / HOURS_PER_MONTH;
  const bands = SEVERANCE_BANDS.filter((b) => years > b.from).map((b) => {
    const y = Math.min(years, b.to) - b.from;
    return { from: b.from, to: Math.min(years, b.to), hoursPerYear: b.hours, hours: y * b.hours };
  });
  const hours = bands.reduce((s, b) => s + b.hours, 0);
  return { eligible, hourly: round2(hourly), bands, hours: round2(hours), amount: eligible ? round2(hours * hourly) : 0 };
}

export type StaffCategory = "cadre" | "employe";

/** Decree n° 2-04-469 (29 Dec. 2004), taken under art. 43: minimum notice periods. */
export function noticePeriod(category: StaffCategory, years: number): { months: number; days: number } {
  if (category === "cadre") return { months: years < 1 ? 1 : years <= 5 ? 2 : 3, days: 0 };
  return years < 1 ? { months: 0, days: 8 } : { months: years <= 5 ? 1 : 2, days: 0 };
}

/** Art. 51: notice indemnity = the wages of the notice not given. */
export function noticeIndemnity(monthly: number, category: StaffCategory, years: number) {
  const p = noticePeriod(category, years);
  return { ...p, amount: round2(p.months * monthly + (p.days * monthly) / WORK_DAYS_PER_MONTH) };
}

/** Art. 41: damages for abusive dismissal, 1.5 months' wages per year (part of a year pro rata), max 36 months. */
export function abusiveDamages(monthly: number, years: number) {
  const months = Math.min(1.5 * years, 36);
  return { months: round2(months), capped: 1.5 * years > 36, amount: round2(months * monthly) };
}

/* ---------------- Working time and leave ---------------- */

/** Art. 231-232: paid annual leave for 12 months of work. */
export function annualLeave(years: number, under18: boolean, monthsWorked = 12) {
  const eligible = years >= 0.5; // six continuous months
  const base = (under18 ? 2 : 1.5) * Math.min(12, Math.max(0, monthsWorked));
  const periods = Math.floor(years / 5);
  const extra = periods * 1.5;
  const total = Math.min(base + extra, 30);
  return { eligible, base, periods, extra, total, capped: base + extra > 30 };
}

export type OvertimeKind = "day" | "night" | "restDay" | "restNight";
// Art. 201: +25% (06:00-21:00), +50% (21:00-06:00); on the weekly rest day +50% and +100%.
export const OVERTIME_RATE: Record<OvertimeKind, number> = { day: 0.25, night: 0.5, restDay: 0.5, restNight: 1 };

export function overtime(monthly: number, hours: Record<OvertimeKind, number>) {
  const hourly = monthly / HOURS_PER_MONTH;
  const rows = (Object.keys(OVERTIME_RATE) as OvertimeKind[]).map((k) => {
    const h = Math.max(0, hours[k] || 0);
    return { kind: k, hours: h, rate: OVERTIME_RATE[k], pay: round2(h * hourly * (1 + OVERTIME_RATE[k])), premium: round2(h * hourly * OVERTIME_RATE[k]) };
  });
  return { hourly: round2(hourly), rows, total: round2(rows.reduce((s, r) => s + r.pay, 0)), premium: round2(rows.reduce((s, r) => s + r.premium, 0)) };
}

/** Art. 350: seniority bonus as a share of the wage. */
export function seniorityBonus(monthly: number, years: number) {
  const steps = [[25, 0.25], [20, 0.2], [12, 0.15], [5, 0.1], [2, 0.05]] as const;
  const step = steps.find(([y]) => years >= y);
  const rate = step ? step[1] : 0;
  const next = [...steps].reverse().find(([y]) => years < y);
  return { rate, amount: round2(monthly * rate), nextAt: next ? next[0] : null, nextRate: next ? next[1] : null };
}

/* ---------------- Rent ---------------- */

/** Law 07-03 arts. 2-5: revision at most every three years, capped at 8% (housing) or 10% (other premises). */
export function rentRevision(rent: number, use: "habitation" | "autre", yearsSince: number) {
  const rate = use === "habitation" ? 0.08 : 0.1;
  const allowed = yearsSince >= 3;
  const lowRent = rent <= 400; // art. 5: the court may go up to 50%
  return { rate, allowed, lowRent, increase: round2(rent * rate), newRent: round2(rent * (1 + rate)), lowRentMax: round2(rent * 1.5) };
}

/* ---------------- Property purchase ---------------- */

export type PropertyKind = "built" | "land" | "social";
// CGI art. 133: 4% built property, 5% bare land, 3% first sale of social / low-value housing.
const REGISTRATION: Record<PropertyKind, number> = { built: 0.04, land: 0.05, social: 0.03 };

/**
 * `untraceable`: the part of the price not paid by a means listed in CGI art. 11-II
 * (bank transfer, crossed non-endorsable cheque, bill of exchange, card or electronic
 * payment). From 1 July 2026, CGI art. 133-III (finance law n° 50-25) adds 2% on that
 * part when the price exceeds 300,000 DH.
 */
export function purchaseCosts(price: number, kind: PropertyKind, untraceable = 0) {
  const registration = Math.max(100, price * REGISTRATION[kind]); // art. 133-II: minimum 100 DH
  // Land registry (ANCFCC) tariff, decree n° 2-16-375: 1.5% + 100 DH fixed fee per title,
  // 500 DH minimum.
  const landRegistry = Math.max(500, price * 0.015 + 100);
  const cashBase = price > 300000 ? Math.min(Math.max(0, untraceable), price) : 0;
  const cashSurtax = cashBase * 0.02;
  return {
    registrationRate: REGISTRATION[kind], registration: round2(registration),
    landRegistry: round2(landRegistry), cashBase: round2(cashBase), cashSurtax: round2(cashSurtax),
    total: round2(registration + landRegistry + cashSurtax),
  };
}

/* ---------------- Deadlines ---------------- */

export type Period = { years?: number; months?: number; days?: number };

/** Parse an ISO date (yyyy-mm-dd) as a calendar date in UTC; null if invalid. */
export function parseDate(s: string | undefined): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s ?? "");
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  return d.getUTCMonth() === +m[2] - 1 ? d : null;
}

/**
 * Add a period to a date: years and months on the calendar (31 Jan + 1 month = 28/29 Feb),
 * then days. The starting day is not counted: 1 March + 10 days = 11 March.
 */
export function addPeriod(start: Date, p: Period): Date {
  const y = start.getUTCFullYear() + (p.years ?? 0);
  const mTotal = start.getUTCMonth() + (p.months ?? 0);
  const year = y + Math.floor(mTotal / 12);
  const month = ((mTotal % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const d = new Date(Date.UTC(year, month, Math.min(start.getUTCDate(), lastDay)));
  d.setUTCDate(d.getUTCDate() + (p.days ?? 0));
  return d;
}

export const daysBetween = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 86400000);

/**
 * Indicative notary fee range for a sale, from the scale of decree n° 2.17.481 (law 32-09,
 * art. 15) as approved by the Government Council on 13 Dec. 2018 and reported by the press.
 * The reports do not say whether band rates apply to the whole price or to each slice, and
 * give 1% or 1.25% for 1-5 MDH, so we return the lowest and highest readings. VAT 20% on top:
 * notaries are taxable (CGI art. 89-I-12°) and not on the 10% list, so the normal rate of art. 99 applies. The notary's own statement is the real figure.
 */
export const NOTARY_BANDS = [
  { upTo: 1000000, low: 0.015, high: 0.015 },
  { upTo: 5000000, low: 0.01, high: 0.0125 },
  { upTo: 10000000, low: 0.0075, high: 0.0075 },
  { upTo: Infinity, low: 0.005, high: 0.005 },
];
export const NOTARY_VAT = 0.2;

export function notaryFees(price: number) {
  if (price <= 300000) {
    const fee = 4000;
    return { low: fee, high: fee, lowTtc: round2(fee * (1 + NOTARY_VAT)), highTtc: round2(fee * (1 + NOTARY_VAT)) };
  }
  // Slice reading: 4,000 DH for the first 300,000, then each band's rate on its slice.
  let low = 4000, from = 300000;
  for (const b of NOTARY_BANDS) {
    if (price <= from) break;
    low += (Math.min(price, b.upTo) - from) * b.low;
    from = b.upTo;
  }
  // Whole-price reading: the band's rate on the whole price.
  const band = NOTARY_BANDS.find((b) => price <= b.upTo)!;
  const high = Math.max(low, price * band.high);
  return { low: round2(low), high: round2(high), lowTtc: round2(low * (1 + NOTARY_VAT)), highTtc: round2(high * (1 + NOTARY_VAT)) };
}

/* ---------------- Auto-entrepreneur ---------------- */

export type AeActivity = "commerce" | "services";

/** Flat, final income tax on turnover; services billed to one client above the yearly limit are withheld at source instead. */
export function autoEntrepreneur(turnover: number, activity: AeActivity, topClient: number, year: TaxYear) {
  const client = TAX_RULES[year].aeClient;
  const rate = activity === "commerce" ? 0.005 : 0.01;
  const cap = activity === "commerce" ? 500000 : 200000;
  const excess = activity === "services" ? Math.max(0, Math.min(topClient, turnover) - client.limit) : 0;
  const flat = (turnover - excess) * rate;
  const withholding = excess * client.withholding;
  return {
    rate, cap, overCap: turnover > cap, excess: round2(excess),
    flat: round2(flat), withholding: round2(withholding), total: round2(flat + withholding),
  };
}
