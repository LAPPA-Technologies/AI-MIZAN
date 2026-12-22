import Link from "next/link";
import SubmitProgress from "../components/ui/SubmitProgress";
import type { ReactNode } from "react";
import Container from "../components/Container";
import Footer from "../components/Footer";
import { prisma } from "../lib/prisma";
import { cachedRead } from "../lib/cachedRead";
import { getDictionary, getLocale } from "../lib/i18n";
import { getLawMetadata } from "../lib/lawMetadata";
import { outdatedCodes } from "../lib/lawCatalogue";
import { LEGAL_CHANGES } from "../lib/legalChanges";
import { jsonLd, pageMetadata, SITE_URL } from "../lib/seo";

export const generateMetadata = () => pageMetadata("/");

// Home page, tools first: the header leads to the calculators, then entry
// points by situation, all tools, legal news, and the library last.
// "Free" is said once, in the closing line.

type Lang = "ar" | "fr" | "en";
type T = Record<Lang, string>;

const L = {
  quickTitle: { ar: "وصول سريع", fr: "Accès rapide", en: "Quick access" },
  moreLaws: { ar: "+ قوانين أخرى قريبا", fr: "+ autres lois bientôt", en: "+ more laws coming" },
  eyebrow: { ar: "AI-Mizan", fr: "AI-Mizan", en: "AI-Mizan" },
  title: { ar: "اعرف حقوقك، واحسبها في دقائق", fr: "Vos droits, calculés et expliqués", en: "Your rights, calculated and explained" },
  subtitle: {
    ar: "حاسبات قانونية، أدلة عملية، والنصوص الرسمية للقانون المغربي، في مكان واحد.",
    fr: "Calculateurs juridiques, guides pratiques et textes officiels du droit marocain, au même endroit.",
    en: "Legal calculators, practical guides and the official texts of Moroccan law, in one place.",
  },
  searchPlaceholder: { ar: "ابحث عن حاسبة أو دليل أو قانون", fr: "Chercher un calculateur, un guide ou une loi", en: "Find a calculator, guide or law" },
  search: { ar: "بحث", fr: "Rechercher", en: "Search" },
  situationsTitle: { ar: "تصفح حسب المجال", fr: "Parcourir par domaine", en: "Browse by topic" },
  toolsTitle: { ar: "جميع الحاسبات", fr: "Tous les calculateurs", en: "All calculators" },
  allTools: { ar: "عرض الكل", fr: "Tout voir", en: "See all" },
  servicesTitle: { ar: "خدمات عملية", fr: "Services pratiques", en: "Practical services" },
  libraryTitle: { ar: "المكتبة القانونية", fr: "Bibliothèque juridique", en: "Legal library" },
  allLaws: { ar: "جميع القوانين", fr: "Tous les textes", en: "All laws" },
  underReview: { ar: "قيد التحقق", fr: "En vérification", en: "Under verification" },
  verified: { ar: "تم التحقق", fr: "Vérifié", en: "Verified" },
  updating: { ar: "التحيين جار", fr: "Mise à jour en cours", en: "Update in progress" },
  changesTitle: { ar: "مستجدات تشريعية", fr: "Changements législatifs récents", en: "Recent legal changes" },
  disclaimer: {
    ar: "يقدم AI-Mizan معلومات قانونية عامة ونتائج تقديرية، ولا يعوض استشارة محام.",
    fr: "AI-Mizan fournit une information juridique générale et des estimations. Il ne remplace pas la consultation d'un avocat.",
    en: "AI-Mizan provides general legal information and estimates. It does not replace advice from a lawyer.",
  },
  access: { ar: "ولوج مجاني، دون تسجيل.", fr: "Accès libre, sans inscription.", en: "Free access, no sign-up." },
} satisfies Record<string, T>;

// Simple line icons (no emoji, no external images).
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
};

const TOOLS: { icon: ReactNode; href: string; tint: string; title: T; desc: T }[] = [
  { icon: I.scale, href: "/simulateurs/heritage", tint: "from-emerald-500 to-green-700",
    title: { ar: "تقدير الإرث", fr: "Succession", en: "Inheritance" },
    desc: { ar: "تقدير أنصبة الورثة وفق مدونة الأسرة", fr: "Estimation des parts selon le Code de la famille", en: "Estimated heirs' shares under the Family Code" } },
  { icon: I.wallet, href: "/simulateurs/salaire", tint: "from-sky-500 to-blue-700",
    title: { ar: "الأجر الصافي", fr: "Salaire net", en: "Net salary" },
    desc: { ar: "الضمان الاجتماعي، التأمين عن المرض والضريبة", fr: "CNSS, AMO et impôt sur le revenu", en: "CNSS, AMO and income tax" } },
  { icon: I.doc, href: "/simulateurs/licenciement", tint: "from-rose-500 to-pink-600",
    title: { ar: "تعويضات الفصل", fr: "Indemnités de licenciement", en: "Dismissal compensation" },
    desc: { ar: "الفصل، الإخطار، والفصل التعسفي", fr: "Licenciement, préavis et licenciement abusif", en: "Severance, notice and unfair dismissal" } },
  { icon: icon("M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9"), href: "/simulateurs/delais", tint: "from-teal-500 to-cyan-700",
    title: { ar: "الآجال القانونية", fr: "Délais légaux", en: "Legal deadlines" },
    desc: { ar: "آخر أجل للطعن، العدة وتقادم الديون", fr: "Recours, viduité et prescription des dettes", en: "Appeals, waiting periods and debt time limits" } },
  { icon: I.key, href: "/simulateurs/loyer", tint: "from-amber-400 to-orange-600",
    title: { ar: "الزيادة في الكراء", fr: "Révision du loyer", en: "Rent increase" },
    desc: { ar: "متى وبكم يمكن رفع الكراء", fr: "Quand et de combien le loyer peut augmenter", en: "When and by how much rent can rise" } },
  { icon: I.stamp, href: "/simulateurs/notaire", tint: "from-slate-500 to-slate-700",
    title: { ar: "مصاريف شراء عقار", fr: "Frais d'achat immobilier", en: "Property purchase costs" },
    desc: { ar: "التسجيل، المحافظة العقارية وأتعاب الموثق", fr: "Enregistrement, conservation foncière et notaire", en: "Registration, land registry and notary" } },
  { icon: I.shop, href: "/simulateurs/auto-entrepreneur", tint: "from-violet-500 to-indigo-700",
    title: { ar: "المقاول الذاتي", fr: "Auto-entrepreneur", en: "Self-employed" },
    desc: { ar: "الضريبة وسقوف رقم المعاملات", fr: "Impôt et plafonds de chiffre d'affaires", en: "Tax and turnover ceilings" } },
  { icon: icon("M6 4v3M18 4v3M4 8h16v12H4zM4 12h16"), href: "/simulateurs/conges", tint: "from-emerald-500 to-teal-700",
    title: { ar: "العطلة السنوية", fr: "Congés payés", en: "Paid leave" },
    desc: { ar: "عدد أيام العطلة المستحقة", fr: "Nombre de jours de congé dus", en: "Days of leave you are owed" } },
  { icon: icon("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2"), href: "/simulateurs/heures-supplementaires", tint: "from-blue-500 to-indigo-700",
    title: { ar: "الساعات الإضافية", fr: "Heures supplémentaires", en: "Overtime" },
    desc: { ar: "تقدير أجر الساعات الإضافية", fr: "Estimation de la majoration", en: "Estimated overtime pay" } },
  { icon: icon("M4 19V9M10 19V5M16 19v-7M21 19H3"), href: "/simulateurs/prime-anciennete", tint: "from-orange-500 to-amber-700",
    title: { ar: "علاوة الأقدمية", fr: "Prime d'ancienneté", en: "Seniority bonus" },
    desc: { ar: "النسبة حسب سنوات العمل", fr: "Taux selon les années de travail", en: "Rate by years of work" } },
];

const SITUATIONS: { icon: ReactNode; href: string; tint: string; title: T }[] = [
  { icon: I.family, href: "/laws/family_code", tint: "text-rose-600 bg-rose-50", title: { ar: "الأسرة", fr: "Famille", en: "Family" } },
  { icon: I.scale, href: "/simulateurs/heritage", tint: "text-emerald-700 bg-emerald-50", title: { ar: "الإرث", fr: "Succession", en: "Inheritance" } },
  { icon: I.work, href: "/laws/labor_code", tint: "text-sky-700 bg-sky-50", title: { ar: "الشغل", fr: "Travail", en: "Work" } },
  { icon: I.home, href: "/simulateurs/loyer", tint: "text-amber-700 bg-amber-50", title: { ar: "السكن", fr: "Logement", en: "Housing" } },
  { icon: I.shop, href: "/simulateurs/auto-entrepreneur", tint: "text-violet-700 bg-violet-50", title: { ar: "المقاولة", fr: "Entreprise", en: "Business" } },
  { icon: I.court, href: "/services#courts", tint: "text-slate-700 bg-slate-100", title: { ar: "المحاكم", fr: "Tribunaux", en: "Courts" } },
];

const SERVICES: { icon: ReactNode; href: string; tint: string; title: T; desc: T }[] = [
  { icon: icon("M5 17h14M6 17l1.5-6h9L18 17M7 17v2M17 17v2M8 14h.01M16 14h.01"), href: "/conduite", tint: "text-amber-700 bg-amber-50",
    title: { ar: "رخصة السياقة والمخالفات", fr: "Permis et amendes", en: "Driving licence and fines" },
    desc: { ar: "النقط، الغرامات، وما تفعله بعد مخالفة أو حادثة", fr: "Points, amendes, démarches après une infraction ou un accident", en: "Points, fines, what to do after a ticket or accident" } },
  { icon: icon("M3 21h18M4 10h16M12 3l8 5H4l8-5M6 10v8M10 10v8M14 10v8M18 10v8"), href: "/parlement", tint: "text-emerald-700 bg-emerald-50",
    title: { ar: "البرلمان والحكومة", fr: "Parlement et gouvernement", en: "Parliament and Government" },
    desc: { ar: "مقاعد مجلس النواب وأعضاء الحكومة", fr: "Sièges de la Chambre et membres du gouvernement", en: "House seats and Government members" } },
  { icon: I.court, href: "/services#courts", tint: "text-slate-700 bg-slate-100",
    title: { ar: "المحاكم", fr: "Tribunaux", en: "Courts" },
    desc: { ar: "أنواع المحاكم واختصاصاتها", fr: "Types de tribunaux et compétences", en: "Types of courts and what they handle" } },
  { icon: icon("M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"), href: "/services#contacts", tint: "text-rose-600 bg-rose-50",
    title: { ar: "أرقام الطوارئ", fr: "Numéros d'urgence", en: "Emergency numbers" },
    desc: { ar: "الشرطة، الدرك، الإسعاف، خطوط الاستماع", fr: "Police, gendarmerie, secours, lignes d'écoute", en: "Police, gendarmerie, ambulance, helplines" } },
  { icon: I.book, href: "/services#resources", tint: "text-sky-700 bg-sky-50",
    title: { ar: "مؤسسات ومواقع رسمية", fr: "Institutions et sites officiels", en: "Official institutions" },
    desc: { ar: "الجريدة الرسمية، وزارة العدل، الوسيط", fr: "Bulletin officiel, ministère de la Justice, Médiateur", en: "Official Bulletin, Ministry of Justice, Ombudsman" } },
];

const QUICK: { href: string; emoji: string; label: T }[] = [
  { href: "/conduite", emoji: "🚗", label: { ar: "السياقة", fr: "Conduite", en: "Driving" } },
  { href: "/laws", emoji: "📚", label: { ar: "القوانين", fr: "Les lois", en: "Laws" } },
  { href: "/parlement", emoji: "🏛️", label: { ar: "البرلمان والحكومة", fr: "Parlement", en: "Parliament" } },
  { href: "/services#contacts", emoji: "🚨", label: { ar: "الطوارئ", fr: "Urgences", en: "Emergency" } },
];

const LIBRARY = ["family_code", "labor_code", "obligations_contracts", "penal_code", "criminal_procedure", "civil_procedure", "commerce_code", "urbanism_code"];

// Codes rebuilt from the official PDF carry a review status.
const getReviewStatuses = cachedRead("home-review-status", () =>
  prisma.law.findMany({
    where: { legacyCode: { in: LIBRARY } },
    select: { legacyCode: true, versions: { select: { status: true }, orderBy: { createdAt: "desc" }, take: 1 } },
  }));

const HomePage = async () => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const lang: Lang = locale === "ar" || locale === "fr" || locale === "en" ? locale : "fr";
  const contentLang = lang === "en" ? "fr" : lang;

  const v2 = await getReviewStatuses();
  const v2ByCode = new Map(v2.map((l) => [l.legacyCode!, l.versions[0]]));
  const big = TOOLS.slice(0, 4);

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
      <Container>
        <div className="section space-y-10">
          {/* Header: the calculators come first */}
          <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-green-700 via-emerald-700 to-emerald-900 px-4 py-7 sm:px-10 sm:py-12 text-white shadow-lg">
            <div className="pointer-events-none absolute -top-24 -end-24 h-64 w-64 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-24 -start-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="relative space-y-6">
              <div className="text-center space-y-3 max-w-2xl mx-auto">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1 text-sm font-semibold">
                  {I.scale}{L.eyebrow[lang]}
                </span>
                <h1 className="text-3xl sm:text-5xl font-bold leading-tight">{L.title[lang]}</h1>
                <p className="text-base sm:text-lg text-green-50/90">{L.subtitle[lang]}</p>
              </div>
              <nav aria-label={L.quickTitle[lang]} className="flex flex-wrap justify-center gap-2">
                {QUICK.map((q) => (
                  <Link key={q.href} href={q.href}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/15 px-3.5 py-1.5 text-sm font-semibold text-white hover:bg-white/25 transition-colors">
                    <span aria-hidden>{q.emoji}</span>{q.label[lang]}
                  </Link>
                ))}
              </nav>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {big.map((t) => (
                  <Link key={t.href} href={t.href}
                    className="group rounded-2xl bg-white p-4 text-slate-900 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all">
                    <span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${t.tint} text-white shadow [&_svg]:h-6 [&_svg]:w-6`}>{t.icon}</span>
                    <span className="mt-3 block text-[15px] font-bold leading-tight">{t.title[lang]}</span>
                    <span className="mt-1 block text-xs leading-snug text-slate-500">{t.desc[lang]}</span>
                  </Link>
                ))}
              </div>
            </div>
          </section>

          {/* Situations */}
          <section className="space-y-4">
            <h2 className="section-title">{L.situationsTitle[lang]}</h2>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
              {SITUATIONS.map((s) => (
                <Link key={s.href + s.title.en} href={s.href}
                  className="flex flex-col items-center gap-2 rounded-2xl border border-slate-200 bg-white py-4 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-full ${s.tint} [&_svg]:h-6 [&_svg]:w-6`}>{s.icon}</span>
                  <span className="text-sm font-semibold text-slate-900">{s.title[lang]}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* All calculators */}
          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="section-title">{L.toolsTitle[lang]}</h2>
              <Link href="/simulateurs" className="text-sm font-semibold text-green-700 hover:text-green-800">{L.allTools[lang]}</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {TOOLS.map((t) => (
                <Link key={t.href} href={t.href}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-green-200 transition-all">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${t.tint} text-white [&_svg]:h-6 [&_svg]:w-6`}>{t.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold text-slate-900">{t.title[lang]}</span>
                    <span className="block text-xs text-slate-500">{t.desc[lang]}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Practical services */}
          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="section-title">{L.servicesTitle[lang]}</h2>
              <Link href="/services" className="text-sm font-semibold text-green-700 hover:text-green-800">{L.allTools[lang]}</Link>
            </div>
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-5">
              {SERVICES.map((s, n) => (
                <Link key={s.href} href={s.href}
                  className={`${n === 0 ? "col-span-2 lg:col-span-1 " : ""}rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:shadow-md hover:border-green-200 transition-all`}>
                  <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${s.tint} [&_svg]:h-5 [&_svg]:w-5`}>{s.icon}</span>
                  <span className="mt-3 block text-sm font-semibold text-slate-900 leading-tight">{s.title[lang]}</span>
                  <span className="mt-1 block text-xs leading-snug text-slate-500">{s.desc[lang]}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Legal news */}
          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="section-title">{L.changesTitle[lang]}</h2>
              <Link href="/updates" className="text-sm font-semibold text-green-700 hover:text-green-800">{L.allTools[lang]}</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {LEGAL_CHANGES.map(({ code, text }) => {
                const meta = getLawMetadata(code);
                if (!meta) return null;
                return (
                  <Link key={code} href={`/laws/${code}?lang=${contentLang}`}
                    className="block rounded-2xl border border-slate-200 border-s-4 border-s-amber-400 bg-white p-4 shadow-sm hover:shadow-md transition-all space-y-1">
                    <span className="block text-xs font-semibold text-amber-700">{meta.name[lang]}</span>
                    <span className="block text-sm font-medium text-slate-800 leading-relaxed">{text[lang]}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Library, compact */}
          <section className="space-y-4">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="section-title">{L.libraryTitle[lang]}</h2>
              <Link href="/laws" className="text-sm font-semibold text-green-700 hover:text-green-800">{L.allLaws[lang]}</Link>
            </div>
            <form action="/laws/search" className="flex gap-2 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
              <span className="flex items-center ps-2 text-slate-400">{I.search}</span>
              <input name="q" required placeholder={L.searchPlaceholder[lang]} aria-label={L.search[lang]}
                className="flex-1 min-w-0 bg-transparent px-1 py-2 text-sm text-slate-900 placeholder-slate-400 outline-none" />
              <SubmitProgress mode="navigate" className="rounded-lg bg-green-700 px-4 text-sm font-semibold text-white hover:bg-green-800">{L.search[lang]}</SubmitProgress>
            </form>
            <div className="flex flex-wrap gap-2">
              {LIBRARY.map((code) => {
                const meta = getLawMetadata(code);
                if (!meta) return null;
                const v = v2ByCode.get(code);
                const status = v ? (v.status === "PUBLISHED" ? L.verified[lang] : L.underReview[lang]) : outdatedCodes[code] ? L.updating[lang] : null;
                return (
                  <Link key={code} href={`/laws/${code}?lang=${contentLang}`}
                    className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-800 shadow-sm hover:border-green-300">
                    <span className="text-green-700 [&_svg]:h-4 [&_svg]:w-4">{I.book}</span>
                    {meta.shortName[lang].length > 6 ? meta.shortName[lang] : meta.name[lang]}
                    {status && <span className="text-[11px] text-slate-500">· {status}</span>}
                  </Link>
                );
              })}
              <Link href="/laws#bientot"
                className="inline-flex items-center rounded-full border border-dashed border-green-300 bg-green-50 px-3.5 py-2 text-sm font-semibold text-green-700 hover:bg-green-100">
                {L.moreLaws[lang]}
              </Link>
            </div>
          </section>

          {/* Closing line */}
          <p className="text-center text-sm text-slate-500">{L.disclaimer[lang]} {L.access[lang]}</p>
        </div>
      </Container>
      <Footer labels={dict} />
    </>
  );
};

export default HomePage;
