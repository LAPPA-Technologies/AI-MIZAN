import type { Locale } from "./types";

// legalBasis is stored in French in ./formConfigs.ts; render it in the page language.
const BASIS: Record<string, { ar: string; en: string }> = {
  "Moudawana Art. 163-186": { ar: "مدونة الأسرة، المواد 163-186", en: "Family Code, arts. 163-186" },
  "Moudawana Art. 94-114": { ar: "مدونة الأسرة، المواد 94-114", en: "Family Code, arts. 94-114" },
  "Moudawana Art. 187-205": { ar: "مدونة الأسرة، المواد 187-205", en: "Family Code, arts. 187-205" },
  "Moudawana Art. 16": { ar: "مدونة الأسرة، المادة 16", en: "Family Code, art. 16" },
  "Loi 67.12": { ar: "القانون 67.12", en: "Law 67.12" },
  "Loi 67.12 Art. 8": { ar: "القانون 67.12، المادة 8", en: "Law 67.12, art. 8" },
  "Loi 41-90": { ar: "القانون 41.90", en: "Law 41-90" },
  "DOC Art. 879-943": { ar: "قانون الالتزامات والعقود، الفصول 879-943", en: "Obligations and Contracts Code, arts. 879-943" },
  "DOC Art. 478-618": { ar: "قانون الالتزامات والعقود، الفصول 478-618", en: "Obligations and Contracts Code, arts. 478-618" },
  "DOC Art. 254-255": { ar: "قانون الالتزامات والعقود، الفصلان 254-255", en: "Obligations and Contracts Code, arts. 254-255" },
  "DOC Art. 856-878": { ar: "قانون الالتزامات والعقود، الفصول 856-878", en: "Obligations and Contracts Code, arts. 856-878" },
  "DOC Art. 443": { ar: "قانون الالتزامات والعقود، الفصل 443", en: "Obligations and Contracts Code, art. 443" },
  "DOC Art. 723-780": { ar: "قانون الالتزامات والعقود، الفصول 723-780", en: "Obligations and Contracts Code, arts. 723-780" },
  "Code du Travail Art. 72": { ar: "مدونة الشغل، المادة 72", en: "Labour Code, art. 72" },
  "Code Pénal / CPC Art. 40": { ar: "القانون الجنائي / المسطرة الجنائية، المادة 40", en: "Penal Code / Criminal Procedure, art. 40" },
  "Dahir du 29/02/1956": { ar: "ظهير 29 فبراير 1956", en: "Dahir of 29 February 1956" },
};

export function localizeBasis(basis: string, locale: Locale): string {
  if (locale === "fr") return basis;
  return BASIS[basis]?.[locale] ?? basis;
}
