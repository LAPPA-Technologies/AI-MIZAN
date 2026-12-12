// Laws we plan to publish but have not yet extracted and reviewed, plus codes
// on the site whose text is older than the latest official version.
// Source: research of 11 Dec 2026 on adala.justice.gov.ma (Ministry of Justice).
// Links point to the official PDFs; paths are stored raw and URL-encoded at render.

type T = { fr: string; ar: string; en: string };

export interface PlannedLaw {
  slug: string;
  number: string;
  name: T;
  why: T;
  priority: "high" | "medium";
  pdfs: { lang: "ar" | "fr"; path: string }[];
}

const ADALA = "https://adala.justice.gov.ma/api/uploads/";

export function officialPdfUrl(path: string): string {
  const url = path.startsWith("http") ? path : ADALA + path;
  return url.includes("%") ? url : encodeURI(url);
}

export const plannedLaws: PlannedLaw[] = [
  {
    slug: "baux-habitation", number: "Loi 67.12", priority: "high",
    name: { fr: "Baux d'habitation et à usage professionnel", ar: "العلاقات التعاقدية بين المكري والمكتري للمحلات المعدة للسكنى أو للاستعمال المهني", en: "Residential and professional leases" },
    why: { fr: "Loyer, augmentation, expulsion, caution", ar: "الكراء، الزيادة في السومة، الإفراغ، الضمانة", en: "Rent, increases, eviction, deposit" },
    pdfs: [{ lang: "ar", path: "2026/04/15/ظهير شريف رقم 1.13.111 صادر في-1776242288111.pdf" }],
  },
  {
    slug: "droits-reels", number: "Loi 39.08", priority: "high",
    name: { fr: "Code des droits réels", ar: "مدونة الحقوق العينية", en: "Real Rights Code" },
    why: { fr: "Propriété, terrains, donations, préemption", ar: "الملكية، العقارات، الهبة، الشفعة", en: "Property, land, gifts, pre-emption" },
    pdfs: [{ lang: "ar", path: "2026/07/28/ظهير شريف رقم 1.11.178  39.08 المتعلق بمدونة الحقوق العينية-1785250244908.pdf" }],
  },
  {
    slug: "protection-consommateur", number: "Loi 31.08", priority: "high",
    name: { fr: "Protection du consommateur", ar: "تدابير لحماية المستهلك", en: "Consumer protection" },
    why: { fr: "Remboursement, garantie, clauses abusives, achats en ligne", ar: "الاسترجاع، الضمان، الشروط التعسفية، الشراء عبر الإنترنت", en: "Refunds, guarantees, unfair terms, online purchases" },
    pdfs: [{ lang: "fr", path: "2024/03/01/protection de consommateur-1709283839988.pdf" }],
  },
  {
    slug: "etat-civil", number: "Loi 36.21", priority: "high",
    name: { fr: "État civil", ar: "الحالة المدنية", en: "Civil status" },
    why: { fr: "Naissance, mariage, décès, prénoms, rectifications", ar: "الولادة، الزواج، الوفاة، الأسماء، التصحيح", en: "Birth, marriage, death records, names, corrections" },
    pdfs: [{ lang: "ar", path: "2026/04/16/ظهير شريف رقم 1.21.81 بتنفيذ القانون رقم 36.21 المتعلق بالحالة المدنية (1)-1776328405081.pdf" }],
  },
  {
    slug: "violences-femmes", number: "Loi 103.13", priority: "high",
    name: { fr: "Lutte contre les violences faites aux femmes", ar: "محاربة العنف ضد النساء", en: "Combating violence against women" },
    why: { fr: "Ordonnances de protection, harcèlement, violences conjugales", ar: "تدابير الحماية، التحرش، العنف الزوجي", en: "Protection orders, harassment, domestic violence" },
    pdfs: [
      { lang: "ar", path: "2024/08/29/محاربة العنف ضد النساء صيغة أخيرة-1724923983098.pdf" },
      { lang: "fr", path: "2024/02/29/lutte contre les violences faites aux femmes-1709213422103.pdf" },
    ],
  },
  {
    slug: "code-route", number: "Loi 52.05", priority: "high",
    name: { fr: "Code de la route", ar: "مدونة السير على الطرق", en: "Highway Code" },
    why: { fr: "Amendes, permis à points, accidents", ar: "الغرامات، رخصة السياقة بالنقط، الحوادث", en: "Fines, licence points, accidents" },
    pdfs: [{ lang: "ar", path: "2025/06/11/ظهير شريف 1.10.07 بتنفيذ القانون رقم 52.05 المتعلق بمدونة السير على الطرق -1749642259749.pdf" }],
  },
  {
    slug: "code-general-impots", number: "CGI 2026", priority: "high",
    name: { fr: "Code général des impôts 2026", ar: "المدونة العامة للضرائب 2026", en: "General Tax Code 2026" },
    why: { fr: "Barème de l'IR, impôts des particuliers", ar: "جدول الضريبة على الدخل، ضرائب الأفراد", en: "Income tax scale, personal taxes" },
    pdfs: [],
  },
  {
    slug: "nationalite", number: "Dahir 1.58.250", priority: "medium",
    name: { fr: "Code de la nationalité marocaine", ar: "قانون الجنسية المغربية", en: "Moroccan Nationality Code" },
    why: { fr: "Transmission de la nationalité, naturalisation", ar: "نقل الجنسية للأبناء، التجنيس", en: "Passing nationality to children, naturalisation" },
    pdfs: [
      { lang: "ar", path: "2025/12/18/ظهير شريف رقم 1.58.250 بسن قانون الجنسية المغربية صيغة مراجعة-1766047195269.pdf" },
      { lang: "fr", path: "2024/10/17/Code la nationalité marocaine-1729173321512.pdf" },
    ],
  },
  {
    slug: "kafala", number: "Loi 15.01", priority: "medium",
    name: { fr: "Kafala des enfants abandonnés", ar: "كفالة الأطفال المهملين", en: "Kafala of abandoned children" },
    why: { fr: "Prise en charge d'un enfant", ar: "التكفل بطفل", en: "Taking in a child" },
    pdfs: [
      { lang: "ar", path: "2025/03/21/ظهير شريف رقم 1.02.172 بتنفيذ القانون رقم 15.01 المتعلق بكفالة الأطفال المهملين-1742555923031.pdf" },
      { lang: "fr", path: "2024/02/29/enfants abondonne-1709214728821.pdf" },
    ],
  },
  {
    slug: "copropriete", number: "Loi 18.00", priority: "medium",
    name: { fr: "Copropriété des immeubles bâtis", ar: "نظام الملكية المشتركة للعقارات المبنية", en: "Co-ownership of buildings" },
    why: { fr: "Syndic, charges, assemblées générales", ar: "السنديك، التكاليف، الجمع العام", en: "Building manager, charges, general meetings" },
    pdfs: [{ lang: "ar", path: "2025/12/03/ظهير شريف رقم  1.02.298بتنفيذ القانون رقم 18.00 المتعلق-1764773348993.pdf" }],
  },
  {
    slug: "baux-commerciaux", number: "Loi 49.16", priority: "medium",
    name: { fr: "Baux commerciaux", ar: "كراء العقارات أو المحلات المخصصة للاستعمال التجاري أو الصناعي أو الحرفي", en: "Commercial leases" },
    why: { fr: "Location de local commercial, indemnité d'éviction", ar: "كراء المحلات التجارية، التعويض عن الإفراغ", en: "Shop rentals, eviction compensation" },
    pdfs: [
      { lang: "ar", path: "2024/02/07/كراء العقارات والمحلات المخصصة للاستعمال التجاري أو الصناعي أو الحرفي-1707314492701.pdf" },
      { lang: "fr", path: "2024/03/05/Baux des immeubles ou des locaux loués à usage commercial-1709645781229.pdf" },
    ],
  },
  {
    slug: "auto-entrepreneur", number: "Loi 114.13", priority: "medium",
    name: { fr: "Statut de l'auto-entrepreneur", ar: "نظام المقاول الذاتي", en: "Self-employed (auto-entrepreneur) status" },
    why: { fr: "Statut, impôt, couverture sociale", ar: "النظام، الضريبة، التغطية الاجتماعية", en: "Status, tax, social cover" },
    pdfs: [
      { lang: "ar", path: "2024/07/09/ظهير شريف بتنفيذ القانون رقم 114.13 المتعلق بنظام المقاول الذاتي-1720535300284.pdf" },
      { lang: "fr", path: "2024/05/07/Loi Relative au statut de l’auto-entrepreneur-1715071318209.pdf" },
    ],
  },
  {
    slug: "droit-greve", number: "Loi organique 97.15", priority: "medium",
    name: { fr: "Droit de grève", ar: "القانون التنظيمي لممارسة حق الإضراب", en: "Right to strike" },
    why: { fr: "Préavis et procédure de grève", ar: "الإشعار بالإضراب ومسطرته", en: "Strike notice and procedure" },
    pdfs: [{ lang: "ar", path: "2025/03/26/بتحديد شروط وكيفيات ممارسة حق الإضراب-1743000731220.pdf" }],
  },
  {
    slug: "donnees-personnelles", number: "Loi 09.08", priority: "medium",
    name: { fr: "Protection des données personnelles", ar: "حماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي", en: "Personal data protection" },
    why: { fr: "Vos droits sur vos données", ar: "حقوقك في معطياتك الشخصية", en: "Your rights over your data" },
    pdfs: [{ lang: "ar", path: "2024/09/05/ظهير شريف رقم 1.09.15 بتنفيذ القانون رقم 09.08 المتعلق بحماية الأشخاص ال.._-1725534598486.pdf" }],
  },
];

// Codes already on the site whose text is older than the latest official version.
export const outdatedCodes: Record<string, { note: T; pdf: string }> = {
  penal_code: {
    note: { fr: "Mise à jour en cours (peines alternatives, loi 43.22)", ar: "التحيين جار (العقوبات البديلة، القانون 43.22)", en: "Update in progress (alternative sanctions, law 43.22)" },
    pdf: "2025/03/14/ظـهير شـريف رقم 1.59.413 بالمصادقة على مجموعة القانون الجنائي-1741952873602.pdf",
  },
  criminal_procedure: {
    note: { fr: "Mise à jour en cours (loi 03.23, en vigueur le 8 déc. 2025)", ar: "التحيين جار (القانون 03.23، دخل حيز التنفيذ في 8 دجنبر 2025)", en: "Update in progress (law 03.23, in force 8 Dec 2025)" },
    pdf: "https://adala.justice.gov.ma/api/uploads/2026/09/09/%D8%B8%D9%87%D9%8A%D8%B1%20%D8%B4%D8%B1%D9%8A%D9%81%20%D8%B1%D9%82%D9%85%201.02.255%20%D8%A8%D8%AA%D9%86%D9%81%D9%8A%D8%B0%20%D8%A7%D9%84%D9%82%D8%A7%D9%86%D9%88%D9%86%20%D8%B1%D9%82%D9%85%2022.01%20%D8%A7%D9%84%D9%85%D8%AA%D8%B9%D9%84%D9%82%20%D8%A8%D8%A7%D9%84%D9%85)-1788960852357.pdf",
  },
  civil_procedure: {
    note: { fr: "Remplacé par la loi 58.25 (en vigueur le 24 août 2026) : mise à jour en cours", ar: "عوض بالقانون 58.25 (دخل حيز التنفيذ في 24 غشت 2026): التحيين جار", en: "Replaced by law 58.25 (in force 24 Aug 2026): update in progress" },
    pdf: "2026/03/10/قانون المسطرة المدنية - مراجعة شاملة (2) (2)-1773153826418.pdf",
  },
  labor_code: {
    note: { fr: "Mise à jour en cours (version consolidée du 16 juillet 2026)", ar: "التحيين جار (صيغة محينة بتاريخ 16 يوليوز 2026)", en: "Update in progress (consolidated 16 July 2026)" },
    pdf: "2026/07/28/ظهير شريف رقم 1.03.194 بتنفيذ القانون رقم 65.99 المتعلق بمدونة الشغل -1785240385771.pdf",
  },
};

export const catalogueLabels = {
  comingTitle: { fr: "Bientôt disponibles", ar: "قريبا", en: "Coming soon" },
  comingSubtitle: {
    fr: "Ces lois sont en cours d'extraction et de vérification. En attendant, consultez le texte officiel.",
    ar: "هذه القوانين في طور الاستخراج والمراجعة. في انتظار ذلك، يمكنكم الاطلاع على النص الرسمي.",
    en: "These laws are being extracted and checked. Meanwhile, read the official text.",
  },
  officialPdf: { fr: "Texte officiel (PDF)", ar: "النص الرسمي (PDF)", en: "Official text (PDF)" },
  noPdfYet: { fr: "Source officielle à venir", ar: "المصدر الرسمي قريبا", en: "Official source to come" },
  latestOfficial: { fr: "Dernière version officielle", ar: "آخر صيغة رسمية", en: "Latest official version" },
};
