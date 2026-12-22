import Link from "next/link";
import type { ReactNode } from "react";
import Footer from "../components/Footer";
import SubmitProgress from "../components/ui/SubmitProgress";
import { prisma } from "../lib/prisma";
import { cachedRead } from "../lib/cachedRead";
import { getDictionary, getLocale } from "../lib/i18n";
import { getLawMetadata } from "../lib/lawMetadata";
import { outdatedCodes } from "../lib/lawCatalogue";
import { abusiveDamages, noticeIndemnity, severance } from "../lib/calculators/rules";
import { jsonLd, pageMetadata, SITE_URL } from "../lib/seo";

export const generateMetadata = () => pageMetadata("/");

// Home page, problem first: a search and the most common situations, then
// life areas, calculators, a worked example, guides, documents and the library.
// Everything shown links to a page that exists today. No AI chat is promised,
// and nothing claims to be official or verified unless it is.

type Lang = "ar" | "fr" | "en";
type T = Record<Lang, string>;

const L = {
  eyebrow: { ar: "مرجع قانوني مجاني للمواطن", fr: "Repère juridique gratuit pour les citoyens", en: "Free legal reference for citizens" },
  title: { ar: "ما هي مشكلتك القانونية؟", fr: "Quelle est votre situation ?", en: "What is your legal situation?" },
  subtitle: {
    ar: "ابحث عن وضعيتك لتجد الدليل والحاسبة والوثيقة المناسبة، مع المادة القانونية التي يستند إليها كل جواب.",
    fr: "Cherchez votre situation pour trouver le guide, le calculateur et le modèle qui conviennent, avec l'article de loi derrière chaque réponse.",
    en: "Search for your situation to find the right guide, calculator and template, with the article of law behind each answer.",
  },
  searchPlaceholder: { ar: "مثال: فُصلت من العمل، زيادة الكراء، الإرث…", fr: "Ex. : licenciement, hausse du loyer, succession…", en: "E.g. dismissal, rent increase, inheritance…" },
  search: { ar: "بحث", fr: "Rechercher", en: "Search" },
  common: { ar: "الأكثر طلبا", fr: "Les plus demandés", en: "Most asked" },
  trustFree: { ar: "مجاني ودون تسجيل", fr: "Gratuit, sans inscription", en: "Free, no sign-up" },
  trustSource: { ar: "كل جواب مع مادته القانونية", fr: "Chaque réponse cite son article", en: "Every answer cites its article" },
  trustEstimate: { ar: "نتائج تقديرية بحساب مفصل", fr: "Estimations détaillées pas à pas", en: "Step-by-step estimates" },
  stepsTitle: { ar: "كيف يعمل", fr: "Comment ça marche", en: "How it works" },
  step1: { ar: "صف وضعيتك أو اختر المجال", fr: "Décrivez votre situation ou choisissez un domaine", en: "Describe your situation or pick an area" },
  step1d: { ar: "بكلماتك العادية، دون معرفة اسم القانون.", fr: "Avec vos mots, sans connaître le nom de la loi.", en: "In your own words, no need to know the law's name." },
  step2: { ar: "افهم حقوقك واحسبها", fr: "Comprenez et calculez vos droits", en: "Understand and calculate your rights" },
  step2d: { ar: "دليل مبسط وحاسبة مع المواد المطبقة.", fr: "Un guide clair et un calcul avec les articles appliqués.", en: "A plain guide and a calculation with the articles applied." },
  step3: { ar: "حضّر وثيقتك", fr: "Préparez votre document", en: "Prepare your document" },
  step3d: { ar: "نموذج PDF منسق تراجعه قبل التوقيع.", fr: "Un modèle PDF mis en page, à relire avant de signer.", en: "A formatted PDF template to check before signing." },
  areasTitle: { ar: "اختر المجال", fr: "Choisissez un domaine", en: "Choose an area" },
  areasSub: { ar: "لا حاجة لمعرفة اسم القانون: اختر المجال الذي تتعلق به وضعيتك.", fr: "Inutile de connaître le nom de la loi : choisissez le domaine de votre situation.", en: "No need to know the name of the law: pick the area your situation falls under." },
  exampleTitle: { ar: "هكذا يبدو الجواب", fr: "À quoi ressemble une réponse", en: "What an answer looks like" },
  exampleSub: {
    ar: "مثال محسوب بنفس قواعد حاسبة تعويضات الفصل: كل مبلغ مع طريقة حسابه ومادته.",
    fr: "Exemple calculé avec les règles du calculateur d'indemnités : chaque montant avec son calcul et son article.",
    en: "An example worked out with the dismissal calculator's rules: each amount with its method and article.",
  },
  exampleTag: { ar: "مثال · تقدير", fr: "Exemple · estimation", en: "Example · estimate" },
  exampleCase: {
    ar: "مستخدم، 6 سنوات أقدمية، أجر شهري 8,000 درهم، فُصل دون إخطار.",
    fr: "Employé, 6 ans d'ancienneté, salaire de 8 000 DH, licencié sans préavis.",
    en: "Employee, 6 years' service, 8,000 DH monthly wage, dismissed without notice.",
  },
  exSeverance: { ar: "تعويض الفصل", fr: "Indemnité de licenciement", en: "Severance pay" },
  exSeveranceHow: { ar: "{h} ساعة × الأجر عن الساعة", fr: "{h} heures × salaire horaire", en: "{h} hours × hourly wage" },
  exNotice: { ar: "تعويض عن مهلة الإخطار", fr: "Indemnité de préavis", en: "Notice pay" },
  exNoticeHow: { ar: "شهران من الأجر", fr: "Deux mois de salaire", en: "Two months' wages" },
  exDamages: { ar: "التعويض عن الضرر", fr: "Dommages-intérêts", en: "Damages" },
  exDamagesHow: { ar: "إذا اعتبرت المحكمة الفصل تعسفيا: شهر ونصف عن كل سنة", fr: "Si le tribunal juge le licenciement abusif : 1,5 mois par année", en: "If the court finds the dismissal unfair: 1.5 months per year" },
  upTo: { ar: "حتى", fr: "jusqu'à", en: "up to" },
  dh: { ar: "درهم", fr: "DH", en: "DH" },
  exDeadline: {
    ar: "الأجل: ترفع دعوى الفصل داخل 90 يوما من تاريخ التوصل بقرار الفصل، وإلا سقط الحق فيها (المادة 65).",
    fr: "Délai : l'action doit être introduite dans les 90 jours suivant la réception de la décision de licenciement, sous peine de forclusion (art. 65).",
    en: "Deadline: the claim must be filed within 90 days of receiving the dismissal decision, or the right is lost (art. 65).",
  },
  exSource: { ar: "المصدر: مدونة الشغل، المواد 41 و51 و52 و53 و65، والمرسوم 2.04.469.", fr: "Source : Code du travail, art. 41, 51, 52, 53 et 65, et décret 2-04-469.", en: "Source: Labour Code, arts. 41, 51, 52, 53 and 65, and decree 2-04-469." },
  exCta: { ar: "احسب وضعيتك", fr: "Calculer ma situation", en: "Calculate my case" },
  exGuide: { ar: "اقرأ الدليل", fr: "Lire le guide", en: "Read the guide" },
  toolsTitle: { ar: "الحاسبات", fr: "Calculateurs", en: "Calculators" },
  toolsSub: { ar: "أدخل أرقامك لتحصل على تقدير مفصل، مع المواد التي طُبقت.", fr: "Saisissez vos chiffres pour une estimation détaillée, avec les articles appliqués.", en: "Enter your figures for a detailed estimate, with the articles applied." },
  guidesTitle: { ar: "الأدلة العملية", fr: "Guides pratiques", en: "Practical guides" },
  guidesSub: { ar: "حقوقك، الخطوات بالترتيب، الوثائق المطلوبة والآجال.", fr: "Vos droits, les étapes dans l'ordre, les pièces et les délais.", en: "Your rights, the steps in order, the papers and the deadlines." },
  docsTitle: { ar: "نماذج الوثائق", fr: "Modèles de documents", en: "Document templates" },
  docsSub: { ar: "أدخل معلوماتك واحصل على نموذج PDF منسق. راجعه جيدا قبل التوقيع.", fr: "Saisissez vos informations et obtenez un modèle PDF mis en page. Relisez-le avant de signer.", en: "Enter your details and get a formatted PDF template. Check it carefully before signing." },
  libraryTitle: { ar: "المكتبة القانونية", fr: "Bibliothèque juridique", en: "Legal library" },
  underReview: { ar: "قيد التحقق", fr: "En vérification", en: "Under verification" },
  verified: { ar: "تم التحقق", fr: "Vérifié", en: "Verified" },
  updating: { ar: "التحيين جار", fr: "Mise à jour en cours", en: "Update in progress" },
  servicesTitle: { ar: "خدمات أخرى", fr: "Autres services", en: "Other services" },
  seeAll: { ar: "عرض الكل", fr: "Tout voir", en: "See all" },
  noticeTitle: { ar: "تنبيه", fr: "À savoir", en: "Please note" },
  notice: {
    ar: "يقدم AI-Mizan معلومات قانونية عامة ونتائج تقديرية، ولا يعوض استشارة مهني قانوني. القانون قد يتغير: تحقق من النص الرسمي في الجريدة الرسمية قبل أي قرار مهم.",
    fr: "AI-Mizan fournit une information juridique générale et des estimations. Il ne remplace pas l'avis d'un professionnel du droit. La loi peut changer : vérifiez le texte au Bulletin officiel avant toute décision importante.",
    en: "AI-Mizan provides general legal information and estimates. It does not replace advice from a legal professional. The law can change: check the text in the Official Bulletin before any important decision.",
  },
} satisfies Record<string, T>;

// Line icons, drawn once.
const icon = (d: string) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const I = {
  family: icon("M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM17 11a2.5 2.5 0 1 0 0-5M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 14.5c2.9.2 5 2.6 5 5.5"),
  work: icon("M4 8h16v11H4zM9 8V5h6v3M4 13h16"),
  home: icon("M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6"),
  scale: icon("M12 4v16M6 20h12M4 8h16M7 8l-3 6a3 3 0 0 0 6 0zM17 8l-3 6a3 3 0 0 0 6 0z"),
  shop: icon("M4 9l1.5-5h13L20 9M4 9h16v11H4zM9 20v-6h6v6"),
  court: icon("M3 21h18M5 18h14M6 10v8M10 10v8M14 10v8M18 10v8M3 10l9-6 9 6z"),
  wallet: icon("M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4zM4 7l11-3v3M16 13h2"),
  doc: icon("M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"),
  key: icon("M14 7a4 4 0 1 1-3.5 6L4 19v2h3v-2h2v-2h2l1.5-1.5A4 4 0 0 1 14 7z"),
  stamp: icon("M9 3h6v5l2 3H7l2-3zM5 14h14v3H5zM5 21h14"),
  book: icon("M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"),
  search: icon("M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"),
  clock: icon("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2"),
  hourglass: icon("M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"),
  calendar: icon("M6 4v3M18 4v3M4 8h16v12H4zM4 12h16"),
  chart: icon("M4 19V9M10 19V5M16 19v-7M21 19H3"),
  check: icon("M5 12l4 4L19 6"),
  car: icon("M5 17h14M6 17l1.5-6h9L18 17M7 17v2M17 17v2M8 14h.01M16 14h.01"),
  phone: icon("M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"),
  arrow: icon("M5 12h14M13 6l6 6-6 6"),
  pen: icon("M4 20h4L19 9l-4-4L4 16zM13 7l4 4"),
};

type LinkItem = { href: string; label: T };

const COMMON: LinkItem[] = [
  { href: "/simulateurs/licenciement", label: { ar: "فُصلت من العمل", fr: "J'ai été licencié", en: "I was dismissed" } },
  { href: "/guides/procedure-divorce-maroc", label: { ar: "مسطرة الطلاق", fr: "Procédure de divorce", en: "Divorce procedure" } },
  { href: "/simulateurs/heritage", label: { ar: "قسمة الإرث", fr: "Partage de succession", en: "Sharing an inheritance" } },
  { href: "/simulateurs/loyer", label: { ar: "زيادة الكراء", fr: "Hausse du loyer", en: "Rent increase" } },
  { href: "/guides/demission-maroc", label: { ar: "الاستقالة", fr: "Démission", en: "Resigning" } },
  { href: "/conduite", label: { ar: "مخالفة سير", fr: "Amende routière", en: "Traffic fine" } },
];

const AREAS: { icon: ReactNode; title: T; desc: T; links: LinkItem[] }[] = [
  { icon: I.work, title: { ar: "الشغل", fr: "Travail", en: "Work" },
    desc: { ar: "الفصل، الاستقالة، الأجر، العطلة", fr: "Licenciement, démission, salaire, congés", en: "Dismissal, resigning, pay, leave" },
    links: [
      { href: "/simulateurs/licenciement", label: { ar: "تعويضات الفصل", fr: "Indemnités de licenciement", en: "Dismissal compensation" } },
      { href: "/guides/droits-licenciement-maroc", label: { ar: "حقوقك عند الفصل", fr: "Vos droits en cas de licenciement", en: "Your rights when dismissed" } },
      { href: "/guides/demission-maroc", label: { ar: "الاستقالة", fr: "Démission", en: "Resigning" } },
    ] },
  { icon: I.family, title: { ar: "الأسرة", fr: "Famille", en: "Family" },
    desc: { ar: "الطلاق، الحضانة، النفقة", fr: "Divorce, garde, pension", en: "Divorce, custody, support" },
    links: [
      { href: "/guides/procedure-divorce-maroc", label: { ar: "الطلاق خطوة بخطوة", fr: "Le divorce pas à pas", en: "Divorce step by step" } },
      { href: "/guides/garde-enfants-pension-maroc", label: { ar: "الحضانة والنفقة", fr: "Garde et pension", en: "Custody and support" } },
      { href: "/simulateurs/divorce", label: { ar: "مستحقات الطلاق", fr: "Droits au divorce", en: "Divorce entitlements" } },
    ] },
  { icon: I.scale, title: { ar: "الإرث", fr: "Succession", en: "Inheritance" },
    desc: { ar: "الورثة، الأنصبة، قبل القسمة", fr: "Héritiers, parts, avant le partage", en: "Heirs, shares, before sharing" },
    links: [
      { href: "/simulateurs/heritage", label: { ar: "تقدير الأنصبة", fr: "Estimer les parts", en: "Estimate the shares" } },
      { href: "/guides/calcul-heritage-maroc", label: { ar: "دليل الإرث", fr: "Guide de la succession", en: "Inheritance guide" } },
    ] },
  { icon: I.home, title: { ar: "السكن", fr: "Logement", en: "Housing" },
    desc: { ar: "الكراء، الضمان، شراء عقار", fr: "Location, caution, achat", en: "Renting, deposit, buying" },
    links: [
      { href: "/simulateurs/loyer", label: { ar: "الزيادة في الكراء", fr: "Révision du loyer", en: "Rent increase" } },
      { href: "/guides/caution-locative-maroc", label: { ar: "الضمان الكرائي", fr: "Caution locative", en: "Rent deposit" } },
      { href: "/simulateurs/notaire", label: { ar: "مصاريف شراء عقار", fr: "Frais d'achat immobilier", en: "Property purchase costs" } },
    ] },
  { icon: I.shop, title: { ar: "المقاولة والضريبة", fr: "Activité et impôts", en: "Business and tax" },
    desc: { ar: "المقاول الذاتي، الأجر الصافي", fr: "Auto-entrepreneur, salaire net", en: "Self-employed, net pay" },
    links: [
      { href: "/simulateurs/auto-entrepreneur", label: { ar: "المقاول الذاتي", fr: "Auto-entrepreneur", en: "Self-employed" } },
      { href: "/simulateurs/salaire", label: { ar: "الأجر الصافي", fr: "Salaire net", en: "Net salary" } },
    ] },
  { icon: I.court, title: { ar: "الشكايات والمحاكم", fr: "Plaintes et tribunaux", en: "Complaints and courts" },
    desc: { ar: "الشكاية، الآجال، المحاكم", fr: "Plainte, délais, tribunaux", en: "Complaints, deadlines, courts" },
    links: [
      { href: "/guides/suivi-plainte-proces-verbal-maroc", label: { ar: "تتبع شكاية أو محضر", fr: "Suivre une plainte", en: "Follow up a complaint" } },
      { href: "/simulateurs/delais", label: { ar: "الآجال القانونية", fr: "Délais légaux", en: "Legal deadlines" } },
      { href: "/services#courts", label: { ar: "المحاكم", fr: "Tribunaux", en: "Courts" } },
    ] },
];

const TOOLS: { icon: ReactNode; href: string; title: T; desc: T }[] = [
  { icon: I.doc, href: "/simulateurs/licenciement", title: { ar: "تعويضات الفصل", fr: "Indemnités de licenciement", en: "Dismissal compensation" },
    desc: { ar: "الفصل، الإخطار والضرر", fr: "Licenciement, préavis, dommages", en: "Severance, notice, damages" } },
  { icon: I.wallet, href: "/simulateurs/salaire", title: { ar: "الأجر الصافي", fr: "Salaire net", en: "Net salary" },
    desc: { ar: "الضمان الاجتماعي والضريبة", fr: "CNSS, AMO et IR", en: "CNSS, AMO and income tax" } },
  { icon: I.scale, href: "/simulateurs/heritage", title: { ar: "تقدير الإرث", fr: "Succession", en: "Inheritance" },
    desc: { ar: "أنصبة الورثة", fr: "Parts des héritiers", en: "Heirs' shares" } },
  { icon: I.hourglass, href: "/simulateurs/delais", title: { ar: "الآجال القانونية", fr: "Délais légaux", en: "Legal deadlines" },
    desc: { ar: "آخر أجل لحقك", fr: "La date limite de votre droit", en: "The last day for your right" } },
  { icon: I.key, href: "/simulateurs/loyer", title: { ar: "الزيادة في الكراء", fr: "Révision du loyer", en: "Rent increase" },
    desc: { ar: "متى وبكم", fr: "Quand et de combien", en: "When and how much" } },
  { icon: I.stamp, href: "/simulateurs/notaire", title: { ar: "مصاريف شراء عقار", fr: "Frais d'achat immobilier", en: "Property purchase costs" },
    desc: { ar: "التسجيل والمحافظة العقارية", fr: "Enregistrement, conservation", en: "Registration, land registry" } },
  { icon: I.shop, href: "/simulateurs/auto-entrepreneur", title: { ar: "المقاول الذاتي", fr: "Auto-entrepreneur", en: "Self-employed" },
    desc: { ar: "الضريبة والسقوف", fr: "Impôt et plafonds", en: "Tax and ceilings" } },
  { icon: I.calendar, href: "/simulateurs/conges", title: { ar: "العطلة السنوية", fr: "Congés payés", en: "Paid leave" },
    desc: { ar: "الأيام المستحقة", fr: "Jours dus", en: "Days owed" } },
];

const GUIDES: { href: string; area: T; title: T }[] = [
  { href: "/guides/droits-licenciement-maroc", area: { ar: "الشغل", fr: "Travail", en: "Work" },
    title: { ar: "حقوقك عند الفصل التعسفي", fr: "Vos droits en cas de licenciement abusif", en: "Your rights after an unfair dismissal" } },
  { href: "/guides/procedure-divorce-maroc", area: { ar: "الأسرة", fr: "Famille", en: "Family" },
    title: { ar: "الطلاق والتطليق: المسطرة خطوة بخطوة", fr: "Divorce : la procédure pas à pas", en: "Divorce: the procedure step by step" } },
  { href: "/guides/calcul-heritage-maroc", area: { ar: "الإرث", fr: "Succession", en: "Inheritance" },
    title: { ar: "دليل الإرث والفرائض", fr: "Guide de la succession", en: "Inheritance guide" } },
  { href: "/guides/augmentation-loyer-maroc", area: { ar: "السكن", fr: "Logement", en: "Housing" },
    title: { ar: "الزيادة في الكراء: متى وبكم؟", fr: "Hausse du loyer : quand et de combien ?", en: "Rent increase: when and by how much?" } },
  { href: "/guides/demission-maroc", area: { ar: "الشغل", fr: "Travail", en: "Work" },
    title: { ar: "الاستقالة: الخطوات والحقوق", fr: "Démission : étapes et droits", en: "Resigning: steps and rights" } },
  { href: "/guides/garde-enfants-pension-maroc", area: { ar: "الأسرة", fr: "Famille", en: "Family" },
    title: { ar: "الحضانة ونفقة الأطفال بعد الطلاق", fr: "Garde et pension après le divorce", en: "Custody and child support after divorce" } },
];

const DOCS: { href: string; icon: ReactNode; title: T }[] = [
  { href: "/services/documents/lease-contract", icon: I.key, title: { ar: "عقد الكراء", fr: "Contrat de location", en: "Lease contract" } },
  { href: "/services/documents/power-of-attorney", icon: I.pen, title: { ar: "توكيل", fr: "Procuration", en: "Power of attorney" } },
  { href: "/services/documents/custody-request", icon: I.family, title: { ar: "طلب حضانة", fr: "Demande de garde", en: "Custody request" } },
  { href: "/services/documents/divorce-petition", icon: I.doc, title: { ar: "طلب تطليق", fr: "Requête de divorce", en: "Divorce petition" } },
];

const SERVICES: { href: string; icon: ReactNode; title: T }[] = [
  { href: "/conduite", icon: I.car, title: { ar: "رخصة السياقة والمخالفات", fr: "Permis et amendes", en: "Driving licence and fines" } },
  { href: "/parlement", icon: I.court, title: { ar: "البرلمان والحكومة", fr: "Parlement et gouvernement", en: "Parliament and Government" } },
  { href: "/services#contacts", icon: I.phone, title: { ar: "أرقام الطوارئ", fr: "Numéros d'urgence", en: "Emergency numbers" } },
];

const LIBRARY = ["family_code", "labor_code", "obligations_contracts", "penal_code", "criminal_procedure", "commerce_code"];

// Codes rebuilt from the official PDF carry a review status.
const getReviewStatuses = cachedRead("home-review-status", () =>
  prisma.law.findMany({
    where: { legacyCode: { in: LIBRARY } },
    select: { legacyCode: true, versions: { select: { status: true }, orderBy: { createdAt: "desc" }, take: 1 } },
  }));

const fmt = (n: number, lang: Lang) => Math.round(n).toLocaleString(lang === "fr" ? "fr-FR" : "en-US");

// A faint eight-point star lattice, the only ornament on the page.
const PATTERN = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56" viewBox="0 0 56 56"><path d="M28 6l6 16 16 6-16 6-6 16-6-16-16-6 16-6z" fill="none" stroke="#ffffff" stroke-opacity=".06" stroke-width="1"/></svg>',
)}")`;

function SectionHead({ title, sub, href, more }: { title: string; sub?: string; href?: string; more?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-[28px] font-bold text-slate-900">{title}</h2>
        {sub && <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600">{sub}</p>}
      </div>
      {href && more && (
        <Link href={href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-800 hover:text-emerald-950">
          {more}<span className="rtl:rotate-180 [&_svg]:h-4 [&_svg]:w-4">{I.arrow}</span>
        </Link>
      )}
    </div>
  );
}

const HomePage = async () => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const lang: Lang = locale === "ar" || locale === "fr" || locale === "en" ? locale : "fr";
  const contentLang = lang === "en" ? "fr" : lang;

  const v2 = await getReviewStatuses();
  const v2ByCode = new Map(v2.map((l) => [l.legacyCode!, l.versions[0]]));

  // The worked example uses the calculator's own rules, so the two never disagree.
  const ex = { wage: 8000, years: 6 };
  const sev = severance(ex.wage, ex.years);
  const notice = noticeIndemnity(ex.wage, "employe", ex.years);
  const damages = abusiveDamages(ex.wage, ex.years);
  const rows = [
    { label: L.exSeverance[lang], how: L.exSeveranceHow[lang].replace("{h}", fmt(sev.hours, lang)), art: lang === "ar" ? "المادتان 52 و53" : "art. 52-53", amount: fmt(sev.amount, lang), upTo: false },
    { label: L.exNotice[lang], how: L.exNoticeHow[lang], art: lang === "ar" ? "المادة 51" : "art. 51", amount: fmt(notice.amount, lang), upTo: false },
    { label: L.exDamages[lang], how: L.exDamagesHow[lang], art: lang === "ar" ? "المادة 41" : "art. 41", amount: fmt(damages.amount, lang), upTo: true },
  ];

  const card = "rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.04)]";

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@context": "https://schema.org",
          "@graph": [
            { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: "AI-Mizan", url: SITE_URL, logo: `${SITE_URL}/ai-mizan-logo.png` },
            { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: "AI-Mizan", url: SITE_URL, inLanguage: ["ar", "fr", "en"], publisher: { "@id": `${SITE_URL}/#org` } },
          ],
        })}
      />

      {/* ── Hero: the problem first ── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#0b2a1f] via-[#0f3f2e] to-[#12513a] text-white">
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: PATTERN }} aria-hidden />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 sm:px-6 pt-10 pb-12 sm:pt-16 sm:pb-16 lg:grid-cols-[1.6fr_1fr] lg:items-center">
          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-[13px] font-semibold text-emerald-50">
              <span className="text-[#e2b65e] [&_svg]:h-4 [&_svg]:w-4">{I.scale}</span>{L.eyebrow[lang]}
            </span>
            <h1 className="text-[34px] leading-[1.15] sm:text-5xl sm:leading-[1.1] font-extrabold tracking-tight text-white">{L.title[lang]}</h1>
            <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-emerald-50/85">{L.subtitle[lang]}</p>

            <form action="/laws/search" role="search"
              className="flex items-center gap-2 rounded-2xl bg-white p-1.5 shadow-[0_12px_40px_rgba(0,0,0,.25)] focus-within:ring-4 focus-within:ring-[#e2b65e]/40">
              <span className="ps-2.5 text-slate-400">{I.search}</span>
              <input name="q" required placeholder={L.searchPlaceholder[lang]} aria-label={L.search[lang]} autoComplete="off"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-slate-900 placeholder-slate-400 outline-none" />
              <SubmitProgress mode="navigate" className="shrink-0 rounded-xl bg-[#d9a94e] px-5 py-2.5 text-sm font-bold text-[#0b2a1f] hover:bg-[#e2b65e]">{L.search[lang]}</SubmitProgress>
            </form>

            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-100/70">{L.common[lang]}</p>
              <nav aria-label={L.common[lang]} className="flex flex-wrap gap-2">
                {COMMON.map((c) => (
                  <Link key={c.href} href={c.href}
                    className="rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-white/20 transition-colors">
                    {c.label[lang]}
                  </Link>
                ))}
              </nav>
            </div>

            <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-1 text-sm text-emerald-50/85">
              {[L.trustFree, L.trustSource, L.trustEstimate].map((t) => (
                <li key={t.en} className="inline-flex items-center gap-1.5">
                  <span className="text-[#e2b65e] [&_svg]:h-4 [&_svg]:w-4">{I.check}</span>{t[lang]}
                </li>
              ))}
            </ul>
          </div>

          <ol aria-label={L.stepsTitle[lang]} className="hidden lg:block space-y-3 rounded-2xl border border-white/15 bg-white/[.06] p-5 backdrop-blur-sm">
            <li className="pb-1 text-xs font-semibold uppercase tracking-wide text-emerald-100/70">{L.stepsTitle[lang]}</li>
            {[[L.step1, L.step1d], [L.step2, L.step2d], [L.step3, L.step3d]].map(([t, d], n) => (
              <li key={t.en} className="flex gap-3 rounded-xl bg-white/[.06] p-3.5">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#d9a94e] text-sm font-bold text-[#0b2a1f]">{n + 1}</span>
                <span>
                  <span className="block font-semibold text-white">{t[lang]}</span>
                  <span className="mt-0.5 block text-[13px] leading-snug text-emerald-50/75">{d[lang]}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 space-y-16 sm:space-y-20">
        {/* ── Life areas ── */}
        <section className="space-y-6">
          <SectionHead title={L.areasTitle[lang]} sub={L.areasSub[lang]} />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AREAS.map((a) => (
              <div key={a.title.en} className={`${card} p-5 space-y-4`}>
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800 ring-1 ring-emerald-900/10 [&_svg]:h-[22px] [&_svg]:w-[22px]">{a.icon}</span>
                  <div className="min-w-0">
                    <h3 className="text-lg font-bold text-slate-900">{a.title[lang]}</h3>
                    <p className="text-[13px] text-slate-500">{a.desc[lang]}</p>
                  </div>
                </div>
                <ul className="divide-y divide-slate-100 border-t border-slate-100">
                  {a.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="group flex items-center justify-between gap-3 py-2.5 text-[15px] font-medium text-slate-700 hover:text-emerald-900">
                        {l.label[lang]}
                        <span className="text-slate-300 group-hover:text-emerald-700 rtl:rotate-180 [&_svg]:h-4 [&_svg]:w-4">{I.arrow}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ── Worked example ── */}
        <section className="grid gap-8 lg:grid-cols-[1fr_1.35fr] lg:items-start">
          <div className="space-y-4 lg:pt-4">
            <SectionHead title={L.exampleTitle[lang]} sub={L.exampleSub[lang]} />
            <div className="flex flex-wrap gap-2 pt-1">
              <Link href="/simulateurs/licenciement" className="inline-flex items-center gap-2 rounded-xl bg-[#0f4c36] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0c3d2b]">
                {L.exCta[lang]}<span className="rtl:rotate-180 [&_svg]:h-4 [&_svg]:w-4">{I.arrow}</span>
              </Link>
              <Link href="/guides/droits-licenciement-maroc" className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">
                {L.exGuide[lang]}
              </Link>
            </div>
          </div>

          <article className={`${card} overflow-hidden`}>
            <header className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-5 py-3">
              <span className="text-sm font-bold text-slate-900">{L.exSeverance[lang]} · {lang === "ar" ? "مدونة الشغل" : lang === "fr" ? "Code du travail" : "Labour Code"}</span>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-600/20">{L.exampleTag[lang]}</span>
            </header>
            <div className="space-y-4 p-5">
              <p className="rounded-xl bg-slate-50 px-4 py-3 text-[15px] text-slate-700">{L.exampleCase[lang]}</p>
              <dl className="divide-y divide-slate-100">
                {rows.map((r) => (
                  <div key={r.label} className="flex items-start justify-between gap-4 py-3">
                    <div className="min-w-0">
                      <dt className="font-semibold text-slate-900">{r.label}</dt>
                      <dd className="mt-0.5 text-[13px] text-slate-500">{r.how} · <span className="text-emerald-800">{r.art}</span></dd>
                    </div>
                    <dd className="shrink-0 text-end">
                      {r.upTo && <span className="block text-[11px] text-slate-500">{L.upTo[lang]}</span>}
                      <bdi className="text-lg font-bold tabular-nums text-[#0c2b20]">{r.amount}</bdi> <span className="text-xs text-slate-500">{L.dh[lang]}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="flex gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm leading-relaxed text-rose-900">
                <span className="mt-0.5 shrink-0 [&_svg]:h-4 [&_svg]:w-4">{I.clock}</span>{L.exDeadline[lang]}
              </p>
              <p className="flex gap-2.5 text-[13px] leading-relaxed text-slate-500">
                <span className="mt-0.5 shrink-0 text-[#b07d2a] [&_svg]:h-4 [&_svg]:w-4">{I.book}</span>{L.exSource[lang]}
              </p>
            </div>
          </article>
        </section>

        {/* ── Calculators ── */}
        <section className="space-y-6">
          <SectionHead title={L.toolsTitle[lang]} sub={L.toolsSub[lang]} href="/simulateurs" more={L.seeAll[lang]} />
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {TOOLS.map((t) => (
              <Link key={t.href} href={t.href}
                className={`${card} group p-4 transition-all hover:-translate-y-0.5 hover:border-emerald-700/30 hover:shadow-md`}>
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0f4c36] text-white [&_svg]:h-5 [&_svg]:w-5">{t.icon}</span>
                <span className="mt-3 block font-bold leading-snug text-slate-900">{t.title[lang]}</span>
                <span className="mt-1 block text-[13px] leading-snug text-slate-500">{t.desc[lang]}</span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Guides ── */}
        <section className="space-y-6">
          <SectionHead title={L.guidesTitle[lang]} sub={L.guidesSub[lang]} href="/guides" more={L.seeAll[lang]} />
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {GUIDES.map((g) => (
              <Link key={g.href} href={g.href}
                className={`${card} group flex items-start gap-3 p-4 transition-colors hover:border-emerald-700/30`}>
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-[#b07d2a] [&_svg]:h-[18px] [&_svg]:w-[18px]">{I.book}</span>
                <span className="min-w-0">
                  <span className="block text-xs font-semibold text-emerald-800">{g.area[lang]}</span>
                  <span className="mt-0.5 block font-semibold leading-snug text-slate-900 group-hover:text-emerald-900">{g.title[lang]}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ── Documents and library ── */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className={`${card} p-6 space-y-5`}>
            <SectionHead title={L.docsTitle[lang]} sub={L.docsSub[lang]} href="/services/documents" more={L.seeAll[lang]} />
            <div className="grid grid-cols-2 gap-2.5">
              {DOCS.map((d) => (
                <Link key={d.href} href={d.href}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-800 hover:border-emerald-700/30 hover:bg-emerald-50/40">
                  <span className="text-emerald-800 [&_svg]:h-[18px] [&_svg]:w-[18px]">{d.icon}</span>{d.title[lang]}
                </Link>
              ))}
            </div>
          </div>
          <div className={`${card} p-6 space-y-5`}>
            <SectionHead title={L.libraryTitle[lang]} href="/laws" more={L.seeAll[lang]} />
            <ul className="divide-y divide-slate-100">
              {LIBRARY.map((code) => {
                const meta = getLawMetadata(code);
                if (!meta) return null;
                const v = v2ByCode.get(code);
                const status = v ? (v.status === "PUBLISHED" ? L.verified[lang] : L.underReview[lang]) : outdatedCodes[code] ? L.updating[lang] : null;
                return (
                  <li key={code}>
                    <Link href={`/laws/${code}?lang=${contentLang}`} className="flex items-center justify-between gap-3 py-2.5 text-[15px] text-slate-800 hover:text-emerald-900">
                      <span className="inline-flex items-center gap-2.5"><span className="text-[#b07d2a] [&_svg]:h-4 [&_svg]:w-4">{I.book}</span>{meta.name[lang]}</span>
                      {status && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{status}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── Other services ── */}
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900">{L.servicesTitle[lang]}</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {SERVICES.map((s) => (
              <Link key={s.href} href={s.href}
                className={`${card} flex items-center gap-3 px-4 py-3.5 text-[15px] font-semibold text-slate-800 hover:border-emerald-700/30`}>
                <span className="text-emerald-800 [&_svg]:h-5 [&_svg]:w-5">{s.icon}</span>{s.title[lang]}
              </Link>
            ))}
          </div>
        </section>

        {/* ── Notice ── */}
        <aside className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50/60 px-5 py-4 text-sm leading-relaxed text-amber-950">
          <span className="mt-0.5 shrink-0 text-amber-700 [&_svg]:h-5 [&_svg]:w-5">{I.scale}</span>
          <p><strong className="font-bold">{L.noticeTitle[lang]}: </strong>{L.notice[lang]}</p>
        </aside>
      </div>
      <Footer labels={dict} />
    </>
  );
};

export default HomePage;
