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

export const COMMON_SITUATIONS: AreaLink[] = [
  { href: "/simulateurs/licenciement", label: { ar: "فُصلت من العمل", fr: "J'ai été licencié", en: "I was dismissed" } },
  { href: "/guides/procedure-divorce-maroc", label: { ar: "مسطرة الطلاق", fr: "Procédure de divorce", en: "Divorce procedure" } },
  { href: "/simulateurs/heritage", label: { ar: "قسمة الإرث", fr: "Partage de succession", en: "Sharing an inheritance" } },
  { href: "/simulateurs/loyer", label: { ar: "زيادة الكراء", fr: "Hausse du loyer", en: "Rent increase" } },
  { href: "/guides/demission-maroc", label: { ar: "الاستقالة", fr: "Démission", en: "Resigning" } },
  { href: "/conduite", label: { ar: "مخالفة سير", fr: "Amende routière", en: "Traffic fine" } },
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
