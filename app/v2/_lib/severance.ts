/**
 * Dismissal severance estimate (indemnité de licenciement), Moroccan Labour Code.
 * ASSUMPTION, to verify against the official text before launch:
 *  - Art. 53: hours of wage per year of service: 96 h (years 1-5), 144 h (6-10),
 *    192 h (11-15), 240 h (beyond 15).
 *  - Hourly wage for a monthly-paid employee = monthly gross / 191.
 *  - Art. 52: requires at least 6 months in the same company.
 *  - Art. 41: damages for abusive dismissal = 1.5 month per year, capped at 36 months.
 * Pure function: no network, no database.
 */
export const HOURS_PER_MONTH = 191;

export const BANDS = [
  { from: 0, to: 5, hours: 96, label: "السنوات 1 إلى 5" },
  { from: 5, to: 10, hours: 144, label: "السنوات 6 إلى 10" },
  { from: 10, to: 15, hours: 192, label: "السنوات 11 إلى 15" },
  { from: 15, to: Infinity, hours: 240, label: "ما فوق 15 سنة" },
] as const;

export type SeveranceInput = {
  monthlyGross: number;
  years: number;
  seriousMisconduct: boolean;
};

export type SeveranceLine = { label: string; years: number; hours: number; amount: number };

export type SeveranceResult = {
  eligible: boolean;
  reason?: "misconduct" | "tooShort";
  hourly: number;
  lines: SeveranceLine[];
  severance: number;
  damagesMax: number;
};

export function estimateSeverance({ monthlyGross, years, seriousMisconduct }: SeveranceInput): SeveranceResult {
  const salary = Math.max(0, monthlyGross || 0);
  const y = Math.max(0, years || 0);
  const hourly = salary / HOURS_PER_MONTH;

  if (seriousMisconduct) {
    return { eligible: false, reason: "misconduct", hourly, lines: [], severance: 0, damagesMax: 0 };
  }
  if (y < 0.5) {
    return { eligible: false, reason: "tooShort", hourly, lines: [], severance: 0, damagesMax: 0 };
  }

  const lines: SeveranceLine[] = [];
  for (const b of BANDS) {
    const inBand = Math.min(Math.max(y - b.from, 0), b.to - b.from);
    if (inBand > 0) {
      lines.push({ label: b.label, years: inBand, hours: inBand * b.hours, amount: inBand * b.hours * hourly });
    }
  }
  const severance = lines.reduce((sum, l) => sum + l.amount, 0);
  const damagesMax = Math.min(1.5 * salary * y, 36 * salary);
  return { eligible: true, hourly, lines, severance, damagesMax };
}
