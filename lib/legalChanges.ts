type T = Record<"ar" | "fr" | "en", string>;

export type LegalChange = { code: string; text: T };

// Shown on the home page and on /updates.
// Facts as recorded in lib/lawCatalogue.ts (checked against adala.justice.gov.ma).
export const LEGAL_CHANGES: LegalChange[] = [
  { code: "criminal_procedure", text: {
    ar: "القانون 03.23 المغير لقانون المسطرة الجنائية دخل حيز التنفيذ في 8 دجنبر 2025.",
    fr: "La loi 03.23 modifiant la procédure pénale est entrée en vigueur le 8 décembre 2025.",
    en: "Law 03.23 amending criminal procedure came into force on 8 December 2025." } },
  { code: "civil_procedure", text: {
    ar: "قانون المسطرة المدنية الجديد 58.25 دخل حيز التنفيذ في 24 غشت 2026.",
    fr: "Le nouveau code de procédure civile (loi 58.25) est entré en vigueur le 24 août 2026.",
    en: "The new civil procedure law (58.25) came into force on 24 August 2026." } },
  { code: "labor_code", text: {
    ar: "صيغة محينة جديدة لمدونة الشغل بتاريخ 16 يوليوز 2026.",
    fr: "Nouvelle version consolidée du Code du travail au 16 juillet 2026.",
    en: "New consolidated version of the Labour Code, 16 July 2026." } },
  { code: "penal_code", text: {
    ar: "إدراج العقوبات البديلة في القانون الجنائي (القانون 43.22).",
    fr: "Introduction des peines alternatives dans le Code pénal (loi 43.22).",
    en: "Alternative sanctions added to the Penal Code (law 43.22)." } },
];
