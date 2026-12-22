// The everyday situations and life areas shown on the home page, and again on the
// search page when a search finds nothing. Every link points to a page that exists.

type Lang = "ar" | "fr" | "en";
type T = Record<Lang, string>;

export type AreaLink = { href: string; label: T };
export type Area = {
  key: "work" | "family" | "inheritance" | "housing" | "money" | "courts";
  title: T;
  desc: T;
  tools: AreaLink[];
  guides: AreaLink[];
};

// The home page's first question, "What happened to you?", answered in the
// visitor's own words. Each sentence opens the page that deals with it.
export const SITUATIONS: (AreaLink & { area: Area["key"] })[] = [
  { area: "work", href: "/simulateurs/licenciement", label: { ar: "طردني صاحب العمل", fr: "Mon employeur m'a licencié", en: "My employer fired me" } },
  { area: "work", href: "/guides/demission-maroc", label: { ar: "أريد أن أستقيل من عملي", fr: "Je veux démissionner", en: "I want to resign" } },
  { area: "money", href: "/simulateurs/salaire", label: { ar: "أريد أن أعرف أجري الصافي", fr: "Je veux connaître mon salaire net", en: "I want to know my net pay" } },
  { area: "work", href: "/simulateurs/conges", label: { ar: "كم يوما من العطلة أستحق؟", fr: "Combien de jours de congé ai-je ?", en: "How many days of leave am I owed?" } },
  { area: "family", href: "/guides/procedure-divorce-maroc", label: { ar: "أريد الطلاق", fr: "Je veux divorcer", en: "I want a divorce" } },
  { area: "family", href: "/guides/garde-enfants-pension-maroc", label: { ar: "حضانة أطفالي ونفقتهم", fr: "La garde et la pension de mes enfants", en: "Custody and support for my children" } },
  { area: "inheritance", href: "/simulateurs/heritage", label: { ar: "توفي قريب لي ونريد قسمة التركة", fr: "Un proche est décédé, nous voulons partager", en: "A relative died and we need to share the estate" } },
  { area: "housing", href: "/simulateurs/loyer", label: { ar: "المالك يريد الزيادة في الكراء", fr: "Mon propriétaire veut augmenter le loyer", en: "My landlord wants to raise the rent" } },
  { area: "housing", href: "/guides/caution-locative-maroc", label: { ar: "المالك لا يريد إرجاع الضمان", fr: "Mon propriétaire ne rend pas la caution", en: "My landlord won't return the deposit" } },
  { area: "housing", href: "/simulateurs/notaire", label: { ar: "سأشتري عقارا: كم ستكلف المصاريف؟", fr: "J'achète un bien : combien de frais ?", en: "I'm buying property: what will it cost?" } },
  { area: "money", href: "/simulateurs/auto-entrepreneur", label: { ar: "أعمل لحسابي الخاص", fr: "Je travaille à mon compte", en: "I work for myself" } },
  { area: "courts", href: "/guides/suivi-plainte-proces-verbal-maroc", label: { ar: "قدمت شكاية وأريد تتبعها", fr: "J'ai porté plainte et je veux la suivre", en: "I filed a complaint and want to follow it" } },
  { area: "courts", href: "/simulateurs/delais", label: { ar: "هل ما زال لدي الوقت للطعن؟", fr: "Suis-je encore dans les délais ?", en: "Am I still within the deadline?" } },
  { area: "courts", href: "/conduite", label: { ar: "توصلت بمخالفة سير", fr: "J'ai reçu une amende routière", en: "I got a traffic fine" } },
];

export const AREAS: Area[] = [
  {
    key: "work",
    title: { ar: "الشغل", fr: "Travail", en: "Work" },
    desc: { ar: "الفصل، الاستقالة والعطلة", fr: "Licenciement, démission, congés", en: "Dismissal, resigning, leave" },
    tools: [
      { href: "/simulateurs/licenciement", label: { ar: "تعويضات الفصل", fr: "Indemnités de licenciement", en: "Dismissal compensation" } },
      { href: "/simulateurs/conges", label: { ar: "العطلة السنوية", fr: "Congés payés", en: "Paid leave" } },
    ],
    guides: [
      { href: "/guides/droits-licenciement-maroc", label: { ar: "حقوقك عند الفصل", fr: "Vos droits en cas de licenciement", en: "Your rights when dismissed" } },
      { href: "/guides/demission-maroc", label: { ar: "الاستقالة", fr: "La démission", en: "Resigning" } },
      { href: "/guides/periode-essai-maroc", label: { ar: "فترة الاختبار", fr: "La période d'essai", en: "The trial period" } },
      { href: "/guides/solde-tout-compte-certificat-travail", label: { ar: "تصفية الحساب وشهادة العمل", fr: "Solde de tout compte et certificat", en: "Final pay and work certificate" } },
    ],
  },
  {
    key: "family",
    title: { ar: "الأسرة", fr: "Famille", en: "Family" },
    desc: { ar: "الطلاق، الحضانة والنفقة", fr: "Divorce, garde et pension", en: "Divorce, custody and support" },
    tools: [
      { href: "/simulateurs/divorce", label: { ar: "مستحقات الطلاق", fr: "Droits au divorce", en: "Divorce entitlements" } },
    ],
    guides: [
      { href: "/guides/procedure-divorce-maroc", label: { ar: "الطلاق خطوة بخطوة", fr: "Le divorce pas à pas", en: "Divorce step by step" } },
      { href: "/guides/garde-enfants-pension-maroc", label: { ar: "الحضانة والنفقة", fr: "Garde et pension", en: "Custody and child support" } },
    ],
  },
  {
    key: "inheritance",
    title: { ar: "الإرث", fr: "Succession", en: "Inheritance" },
    desc: { ar: "الورثة، الأنصبة وما قبل القسمة", fr: "Héritiers, parts, avant le partage", en: "Heirs, shares, before sharing" },
    tools: [
      { href: "/simulateurs/heritage", label: { ar: "تقدير أنصبة الورثة", fr: "Estimer les parts", en: "Estimate the shares" } },
    ],
    guides: [
      { href: "/guides/calcul-heritage-maroc", label: { ar: "دليل الإرث والفرائض", fr: "Guide de la succession", en: "Inheritance guide" } },
    ],
  },
  {
    key: "housing",
    title: { ar: "السكن", fr: "Logement", en: "Housing" },
    desc: { ar: "الكراء، الضمان وشراء عقار", fr: "Location, caution, achat", en: "Renting, deposit, buying" },
    tools: [
      { href: "/simulateurs/loyer", label: { ar: "الزيادة في الكراء", fr: "Révision du loyer", en: "Rent increase" } },
      { href: "/simulateurs/notaire", label: { ar: "مصاريف شراء عقار", fr: "Frais d'achat immobilier", en: "Property purchase costs" } },
    ],
    guides: [
      { href: "/guides/augmentation-loyer-maroc", label: { ar: "الزيادة في الكراء: متى وبكم؟", fr: "Hausse du loyer : quand et combien ?", en: "Rent increase: when and how much?" } },
      { href: "/guides/caution-locative-maroc", label: { ar: "الضمان الكرائي", fr: "La caution locative", en: "The rent deposit" } },
    ],
  },
  {
    key: "money",
    title: { ar: "الأجر والضريبة", fr: "Salaire et impôts", en: "Pay and tax" },
    desc: { ar: "الأجر الصافي، الساعات الإضافية والأقدمية", fr: "Salaire net, heures sup., ancienneté", en: "Net pay, overtime, seniority" },
    tools: [
      { href: "/simulateurs/salaire", label: { ar: "الأجر الصافي", fr: "Salaire net", en: "Net salary" } },
      { href: "/simulateurs/auto-entrepreneur", label: { ar: "ضريبة المقاول الذاتي", fr: "Impôt auto-entrepreneur", en: "Self-employed tax" } },
      { href: "/simulateurs/heures-supplementaires", label: { ar: "الساعات الإضافية", fr: "Heures supplémentaires", en: "Overtime pay" } },
      { href: "/simulateurs/prime-anciennete", label: { ar: "علاوة الأقدمية", fr: "Prime d'ancienneté", en: "Seniority bonus" } },
    ],
    guides: [
      { href: "/guides/conge-annuel-maroc", label: { ar: "العطلة السنوية المؤدى عنها", fr: "Le congé annuel payé", en: "Paid annual leave" } },
    ],
  },
  {
    key: "courts",
    title: { ar: "الشكايات والمحاكم", fr: "Plaintes et tribunaux", en: "Complaints and courts" },
    desc: { ar: "الشكاية، الآجال والمحاكم", fr: "Plainte, délais, tribunaux", en: "Complaints, deadlines, courts" },
    tools: [
      { href: "/simulateurs/delais", label: { ar: "حساب الآجال القانونية", fr: "Calcul des délais légaux", en: "Legal deadlines" } },
    ],
    guides: [
      { href: "/guides/suivi-plainte-proces-verbal-maroc", label: { ar: "تتبع شكاية أو محضر", fr: "Suivre une plainte ou un PV", en: "Follow up a complaint" } },
      { href: "/services#courts", label: { ar: "دليل المحاكم", fr: "Annuaire des tribunaux", en: "Court directory" } },
    ],
  },
];

// Tailwind needs whole class names, so each colour is spelled out.
export const AREA_STYLE: Record<Area["key"], { tile: string; bar: string; text: string; soft: string }> = {
  work: { tile: "bg-sky-100 text-sky-700", bar: "bg-sky-500", text: "text-sky-700", soft: "hover:bg-sky-50" },
  family: { tile: "bg-rose-100 text-rose-700", bar: "bg-rose-500", text: "text-rose-700", soft: "hover:bg-rose-50" },
  inheritance: { tile: "bg-amber-100 text-amber-700", bar: "bg-amber-500", text: "text-amber-700", soft: "hover:bg-amber-50" },
  housing: { tile: "bg-teal-100 text-teal-700", bar: "bg-teal-500", text: "text-teal-700", soft: "hover:bg-teal-50" },
  money: { tile: "bg-violet-100 text-violet-700", bar: "bg-violet-500", text: "text-violet-700", soft: "hover:bg-violet-50" },
  courts: { tile: "bg-slate-200 text-slate-700", bar: "bg-slate-500", text: "text-slate-700", soft: "hover:bg-slate-50" },
};
