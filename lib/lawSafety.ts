// Guards for the legacy law_articles table, which was filled by an early automatic
// extraction that was never checked against the official texts. Until each law is
// rebuilt and reviewed (lib/lawV2.ts), the public pages:
//  - show a notice that the text is unchecked, with a link to the official PDF;
//  - hide whole texts known to be wrong (e.g. the Arabic "penal code" rows actually
//    hold the code of criminal procedure);
//  - hide articles whose number cannot exist in that law (extraction merged page
//    numbers or footnotes into the article number, e.g. "1204377" or "2-6648");
//  - hide rows holding test text.
// Audit of 12 Dec 2026 (read-only query on law_articles).

import { officialPdfUrl, outdatedCodes } from "./lawCatalogue";

type Lang = "ar" | "fr" | "en";
type T = Record<Lang, string>;

/** (code, language) pairs whose rows are not the law they claim to be. */
export const HIDDEN_TEXTS: { code: string; language: string; reason: T }[] = [
  {
    code: "penal_code",
    language: "ar",
    reason: {
      ar: "النص العربي للقانون الجنائي غير متوفر حاليا: النص الذي كان معروضا لم يكن هو القانون الجنائي. يمكنكم قراءة النص الفرنسي أو النص الرسمي.",
      fr: "Le texte arabe du Code pénal n'est pas disponible pour l'instant : le texte affiché n'était pas le Code pénal. Consultez la version française ou le texte officiel.",
      en: "The Arabic Penal Code is not available for now: the text shown was not the Penal Code. Read the French version or the official text.",
    },
  },
];

/** Highest article number that exists in each law (official texts). */
const ARTICLE_CAP: Record<string, number> = {
  family_code: 400,
  labor_code: 589,
  obligations_contracts: 1250,
  civil_procedure: 528,
  criminal_procedure: 757,
  penal_code: 612,
  commerce_code: 800,
  urbanism_code: 93,
};

const TEST_MARKERS = [/MAMAMIYA/i];

/** Official text per law, used when the law has no reviewed version yet. */
const ADALA = "https://adala.justice.gov.ma/api/uploads/";
const OFFICIAL_PDF: Record<string, string> = {
  family_code: ADALA + "2024/07/22/%D9%85%D8%AF%D9%88%D9%86%D8%A9%20%D8%A7%D9%84%D8%A3%D8%B3%D8%B1%D8%A9-1721646687560.pdf",
  labor_code: ADALA + "2024/09/05/%D9%85%D8%AF%D9%88%D9%86%D8%A9%20%D8%A7%D9%84%D8%B4%D8%BA%D9%84%20%D8%B5%D9%8A%D8%BA%D8%A9%202021-1725527879588.pdf",
  obligations_contracts: ADALA + "2024/10/24/%D8%B8%D9%87%D9%8A%D8%B1%20%D8%A8%D9%85%D8%AB%D8%A7%D8%A8%D8%A9%20%D9%82%D8%A7%D9%86%D9%88%D9%86%20%D8%A7%D9%84%D8%A7%D9%84%D8%AA%D8%B2%D8%A7%D9%85%D8%A7%D8%AA%20%D9%88%D8%A7%D9%84%D8%B9%D9%82%D9%88%D8%AF-1729777400387.pdf",
  commerce_code: ADALA + "2024/03/01/Code%20de%20commerce_compressed-1709282723074.pdf",
  civil_procedure: ADALA + "2024/02/28/Code%20de%20proc%C3%A9dure%20civile-1709129409071.pdf",
  criminal_procedure: ADALA + "2025/12/03/%D8%B8%D9%87%D9%8A%D8%B1%20%D8%B4%D8%B1%D9%8A%D9%81%20%D8%B1%D9%82%D9%85%201.02.255%20%D8%A8%D8%AA%D9%86%D9%81%D9%8A%D8%B0%20%D8%A7%D9%84%D9%82%D8%A7%D9%86%D9%88%D9%86%20%D8%B1%D9%82%D9%85%2022.01%20%D8%A7%D9%84%D9%85%D8%AA%D8%B9%D9%84%D9%82%20%D8%A8%D8%A7%D9%84%D9%85%D8%B3%D8%B7%D8%B1%D8%A9%20%D8%A7%D9%84%D8%AC%D9%86%D8%A7%D8%A6%D9%8A%D8%A9-1764773243438.pdf",
  penal_code: ADALA + "2025/04/03/Dahir%20n%C2%B0%201-59-413%20portant%20approbation%20du%20texte%20du%20code%20penal-1743685280109.pdf",
  urbanism_code: ADALA + "2024/06/26/%D8%A7%D9%84%D8%AA%D8%B9%D9%85%D9%8A%D8%B1-1719398558186.pdf",
};

export function officialPdfFor(code: string): string {
  // A newer official version listed in the catalogue wins over the older text.
  if (outdatedCodes[code]) return officialPdfUrl(outdatedCodes[code].pdf);
  return OFFICIAL_PDF[code] ?? "https://adala.justice.gov.ma";
}

export function hiddenText(code: string, language: string) {
  return HIDDEN_TEXTS.find((h) => h.code === code && h.language === language) ?? null;
}

/** Prisma filter excluding the hidden (code, language) pairs; combine with AND. */
export const notHiddenWhere = {
  NOT: HIDDEN_TEXTS.map((h) => ({ code: h.code, language: h.language })),
};

export function isPlausibleArticle(code: string, articleNumber: string): boolean {
  const cap = ARTICLE_CAP[code] ?? 2000;
  const parts = articleNumber.match(/\d+/g);
  if (!parts) return true;
  return parts.every((p) => Number(p) <= cap);
}

type Row = { code?: string; language?: string; articleNumber: string; text?: string | null };

/** Keep only rows safe to show: real law, plausible number, no test text. */
export function keepSafe<R extends Row>(rows: R[], code?: string): R[] {
  return rows.filter((r) => {
    const c = r.code ?? code ?? "";
    if (r.language && hiddenText(c, r.language)) return false;
    if (!isPlausibleArticle(c, r.articleNumber)) return false;
    if (r.text && TEST_MARKERS.some((m) => m.test(r.text!))) return false;
    return true;
  });
}

export const SAFETY_LABELS = {
  uncheckedTitle: {
    ar: "نص غير مراجع بعد",
    fr: "Texte non encore vérifié",
    en: "Not yet checked",
  },
  uncheckedBody: {
    ar: "استخرج هذا النص آليا ولم تتم مقارنته بعد بالنسخة الرسمية، وقد يتضمن أخطاء أو يكون غير محين. اعتمد دائما على النص الرسمي.",
    fr: "Ce texte a été extrait automatiquement et n'a pas encore été comparé à la version officielle : il peut contenir des erreurs ou ne pas être à jour. Fiez-vous toujours au texte officiel.",
    en: "This text was extracted automatically and has not yet been compared with the official version. It may contain errors or be out of date. Always rely on the official text.",
  },
  officialPdf: { ar: "النص الرسمي (PDF)", fr: "Texte officiel (PDF)", en: "Official text (PDF)" },
  readFrench: { ar: "قراءة النص الفرنسي", fr: "Lire la version française", en: "Read the French version" },
} satisfies Record<string, T>;
