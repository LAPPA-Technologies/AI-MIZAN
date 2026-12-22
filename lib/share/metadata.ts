// Page metadata for calculator pages. When the address carries a result's inputs (a
// shared result), the link preview gets the result's picture and figure as its title,
// so WhatsApp and others show a card instead of the site logo.
import { buildMetadata } from "../seo";
import { getUrlLocale } from "../i18n";
import { tr } from "../calculators/sources";
import { calculatorParams, resultSummary } from "./resultSummary";

type SearchParams = Promise<Record<string, string | string[] | undefined>> | undefined;

/** Today in Morocco, as YYYY-MM-DD. */
export const todayInMorocco = () => new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Casablanca" });

export function shareCardUrl(slug: string, lang: string, inputs: Record<string, string>, date = todayInMorocco()) {
  return `/api/share-card/${slug}?${new URLSearchParams({ lang, d: date, ...inputs })}`;
}

export async function calculatorMetadata(slug: string, page: { title: string; description: string }, searchParams: SearchParams) {
  const path = `/simulateurs/${slug}`;
  const params = (await searchParams) ?? {};
  // Link previews are fetched without cookies, so the address decides the language.
  const lang = await getUrlLocale();
  const summary = resultSummary(slug, params, lang);
  if (!summary) return buildMetadata({ path, ...page });

  const colon = lang === "fr" ? " : " : ": ";
  return buildMetadata({
    path,
    title: `${summary.label}${colon}${summary.value}`,
    description: tr(
      [
        `${summary.tool}: حساب تقديري مبني على النصوص القانونية. افتح الرابط لرؤية التفاصيل وإعادة الحساب.`,
        `${summary.tool} : calcul indicatif fondé sur les textes de loi. Ouvrez le lien pour voir le détail et refaire le calcul.`,
        `${summary.tool}: an indicative calculation based on the legal texts. Open the link to see the details and redo the calculation.`,
      ],
      lang,
    ),
    image: { url: shareCardUrl(slug, lang, calculatorParams(slug, params)), width: 1200, height: 630, alt: `${summary.label}${colon}${summary.value}` },
  });
}
