// Amounts and percentages, written the way each language expects:
//   ar 9 346,35 درهم   fr 9 346,35 DH   en 9,346.35 DH
// Digit grouping is done by hand so the server and every browser print the same thing.

const SEPARATORS: Record<string, [group: string, decimal: string]> = {
  ar: ["\u00a0", ","],
  fr: ["\u00a0", ","],
  en: [",", "."],
};

function formatNumber(n: number, lang: string, decimals: number) {
  const [group, decimal] = SEPARATORS[lang] ?? SEPARATORS.fr;
  const [whole, fraction] = Math.abs(n).toFixed(decimals).split(".");
  return `${n < 0 ? "−" : ""}${whole.replace(/\B(?=(\d{3})+$)/g, group)}${fraction ? decimal + fraction : ""}`;
}

export const formatMoney = (n: number, lang: string) => `${formatNumber(n, lang, 2)}\u00a0${lang === "ar" ? "درهم" : "DH"}`;

/** rate 0.005 -> 0,5% ; at most two decimals. */
export function formatPercent(rate: number, lang: string) {
  const decimals = (String(+(rate * 100).toFixed(2)).split(".")[1] ?? "").length;
  return `${formatNumber(rate * 100, lang, decimals)}${lang === "fr" ? "\u00a0" : ""}%`;
}

// Calculators build their texts before the language is known. They write these marks,
// and fillUnits() turns them into text when the language is picked.
export const moneyMark = (n: number) => `⟦dh:${n}⟧`;
export const percentMark = (rate: number) => `⟦pct:${rate}⟧`;

export const fillUnits = (s: string, lang: string) =>
  s.replace(/⟦(dh|pct):([^⟧]+)⟧/g, (_, kind, n) => (kind === "dh" ? formatMoney(+n, lang) : formatPercent(+n, lang)));
