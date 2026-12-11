import Link from "next/link";
import type { ReactNode } from "react";
import Container from "../components/Container";
import Footer from "../components/Footer";
import { prisma } from "../lib/prisma";
import { getDictionary, getLocale } from "../lib/i18n";
import { getLawMetadata } from "../lib/lawMetadata";
import { outdatedCodes } from "../lib/lawCatalogue";

// Home page: sober and Arabic-first. Search first, then entry points by
// situation, the main calculators, the library with each code's status, and
// recent legislative changes. "Free" is said once, in the closing line.

type Lang = "ar" | "fr" | "en";
type T = Record<Lang, string>;

const L = {
  eyebrow: { ar: "الميزان", fr: "Al-Mizan", en: "Al-Mizan" },
  title: { ar: "القانون المغربي بلغة واضحة", fr: "Le droit marocain, clair et vérifié", en: "Moroccan law, clear and verified" },
  subtitle: {
    ar: "النصوص القانونية الرسمية، أدوات حساب، وأدلة عملية لفهم حقوقك والتزاماتك.",
    fr: "Les textes officiels, des outils de calcul et des guides pratiques pour comprendre vos droits et obligations.",
    en: "Official legal texts, calculators and practical guides to understand your rights and obligations.",
  },
  searchPlaceholder: { ar: "ابحث عن مادة أو موضوع…", fr: "Rechercher un article ou un sujet…", en: "Search an article or a topic…" },
  search: { ar: "بحث", fr: "Rechercher", en: "Search" },
  examples: { ar: "أمثلة:", fr: "Exemples :", en: "Examples:" },
  situationsTitle: { ar: "ما هو وضعك؟", fr: "Quelle est votre situation ?", en: "What is your situation?" },
  toolsTitle: { ar: "أدوات الحساب", fr: "Outils de calcul", en: "Calculators" },
  allTools: { ar: "جميع الأدوات", fr: "Tous les outils", en: "All tools" },
  libraryTitle: { ar: "المكتبة القانونية", fr: "Bibliothèque juridique", en: "Legal library" },
  allLaws: { ar: "جميع القوانين", fr: "Tous les textes", en: "All laws" },
  underReview: { ar: "قيد التحقق", fr: "En vérification", en: "Under verification" },
  verified: { ar: "تم التحقق", fr: "Vérifié", en: "Verified" },
  updating: { ar: "التحيين جار", fr: "Mise à jour en cours", en: "Update in progress" },
  changesTitle: { ar: "مستجدات تشريعية", fr: "Changements législatifs récents", en: "Recent legal changes" },
  disclaimer: {
    ar: "الميزان منصة للمعلومة القانونية، ولا تعوض استشارة محام أو مهني مختص.",
    fr: "Al-Mizan fournit une information juridique et ne remplace pas le conseil d'un avocat ou d'un professionnel.",
    en: "Al-Mizan provides legal information and does not replace advice from a lawyer or qualified professional.",
  },
  access: { ar: "ولوج مجاني، دون تسجيل.", fr: "Accès libre, sans inscription.", en: "Free access, no sign-up." },
} satisfies Record<string, T>;

const EXAMPLES: Record<Lang, string[]> = {
  ar: ["النفقة", "الحضانة", "التعويض عن الفصل", "الإرث"],
  fr: ["pension alimentaire", "garde des enfants", "licenciement", "succession"],
  en: ["alimony", "child custody", "dismissal", "inheritance"],
};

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
  calc: icon("M6 3h12v18H6zM9 7h6M9 11h1M12 11h0M15 11h0M9 15h1M12 15h0M15 15h0"),
  book: icon("M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"),
  arrow: icon("M5 12h14M13 6l6 6-6 6"),
};

const SITUATIONS: { icon: ReactNode; href: string; title: T; desc: T }[] = [
  { icon: I.family, href: "/laws/family_code", title: { ar: "الأسرة", fr: "Famille", en: "Family" },
    desc: { ar: "الزواج، الطلاق، النفقة، الحضانة", fr: "Mariage, divorce, pension, garde", en: "Marriage, divorce, alimony, custody" } },
  { icon: I.scale, href: "/simulateurs/heritage", title: { ar: "الإرث", fr: "Succession", en: "Inheritance" },
    desc: { ar: "الورثة والأنصبة وتقسيم التركة", fr: "Héritiers, parts et partage", en: "Heirs, shares and division" } },
  { icon: I.work, href: "/laws/labor_code", title: { ar: "الشغل", fr: "Travail", en: "Work" },
    desc: { ar: "عقد الشغل، الأجر، الفصل", fr: "Contrat, salaire, licenciement", en: "Contract, salary, dismissal" } },
  { icon: I.home, href: "/simulateurs/loyer", title: { ar: "السكن والكراء", fr: "Logement et location", en: "Housing and rent" },
    desc: { ar: "عقد الكراء، الضمانة، الإفراغ", fr: "Bail, caution, expulsion", en: "Lease, deposit, eviction" } },
  { icon: I.shop, href: "/simulateurs/auto-entrepreneur", title: { ar: "المقاولة", fr: "Entreprise", en: "Business" },
    desc: { ar: "المقاول الذاتي، الضرائب، التجارة", fr: "Auto-entrepreneur, impôts, commerce", en: "Self-employed, taxes, trade" } },
  { icon: I.court, href: "/services#courts", title: { ar: "المحاكم والمساطر", fr: "Tribunaux et procédures", en: "Courts and procedures" },
    desc: { ar: "المحكمة المختصة والإجراءات", fr: "Tribunal compétent et démarches", en: "Competent court and steps" } },
];

const TOOLS: { href: string; title: T; desc: T }[] = [
  { href: "/simulateurs/heritage", title: { ar: "حساب الإرث", fr: "Calcul de la succession", en: "Inheritance calculator" },
    desc: { ar: "أنصبة الورثة وفق مدونة الأسرة", fr: "Parts des héritiers selon le Code de la famille", en: "Heirs' shares under the Family Code" } },
  { href: "/simulateurs/salaire", title: { ar: "الأجر الصافي", fr: "Salaire net", en: "Net salary" },
    desc: { ar: "الضمان الاجتماعي، التأمين الإجباري عن المرض، الضريبة على الدخل", fr: "CNSS, AMO et impôt sur le revenu", en: "CNSS, AMO and income tax" } },
  { href: "/simulateurs/licenciement", title: { ar: "تعويض الفصل", fr: "Indemnité de licenciement", en: "Severance pay" },
    desc: { ar: "حسب الأقدمية والأجر", fr: "Selon l'ancienneté et le salaire", en: "Based on seniority and salary" } },
];

const LIBRARY = ["family_code", "labor_code", "obligations_contracts", "penal_code", "criminal_procedure", "civil_procedure", "commerce_code", "urbanism_code"];
// Facts as recorded in lib/lawCatalogue.ts (checked against adala.justice.gov.ma).
const CHANGES: { code: string; text: T }[] = [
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

const HomePage = async () => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const lang: Lang = locale === "ar" || locale === "fr" || locale === "en" ? locale : "fr";
  const contentLang = lang === "en" ? "fr" : lang;

  // Codes rebuilt from the official PDF carry a review status.
  const v2 = await prisma.law.findMany({
    where: { legacyCode: { in: LIBRARY } },
    select: { legacyCode: true, versions: { select: { status: true }, orderBy: { createdAt: "desc" }, take: 1 } },
  });
  const v2ByCode = new Map(v2.map((l) => [l.legacyCode!, l.versions[0]]));

  return (
    <>
      <Container>
        <div className="section space-y-14">
          {/* Search */}
          <section className="pt-4 sm:pt-10 max-w-3xl mx-auto text-center space-y-5">
            <p className="text-sm font-semibold tracking-wide text-green-700">{L.eyebrow[lang]}</p>
            <h1 className="text-3xl sm:text-5xl font-bold leading-tight text-slate-900">{L.title[lang]}</h1>
            <p className="text-base sm:text-lg text-slate-600">{L.subtitle[lang]}</p>
            <form action="/laws/search" className="flex gap-2 rounded-xl border border-slate-300 bg-white p-1.5 shadow-sm focus-within:border-green-600">
              <input name="q" required placeholder={L.searchPlaceholder[lang]} aria-label={L.search[lang]}
                className="flex-1 min-w-0 bg-transparent px-3 py-2.5 text-base text-slate-900 placeholder-slate-400 outline-none" />
              <input type="hidden" name="lang" value={contentLang} />
              <button type="submit" className="rounded-lg bg-green-700 px-5 text-sm font-semibold text-white hover:bg-green-800">{L.search[lang]}</button>
            </form>
            <div className="flex flex-wrap justify-center items-center gap-2 text-sm">
              <span className="text-slate-500">{L.examples[lang]}</span>
              {EXAMPLES[lang].map((q) => (
                <Link key={q} href={`/laws/search?q=${encodeURIComponent(q)}&lang=${contentLang}`}
                  className="rounded-full border border-slate-200 px-3 py-1 text-slate-700 hover:border-green-300 hover:text-green-800">{q}</Link>
              ))}
            </div>
          </section>

          {/* Situations */}
          <section className="space-y-5">
            <h2 className="section-title">{L.situationsTitle[lang]}</h2>
            <div className="grid gap-3 grid-cols-2 lg:grid-cols-3">
              {SITUATIONS.map((s) => (
                <Link key={s.href} href={s.href} className="card group flex flex-col gap-2 hover:border-green-300 transition-colors">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-green-50 text-green-800">{s.icon}</span>
                  <span className="text-[15px] font-semibold text-slate-900 group-hover:text-green-800">{s.title[lang]}</span>
                  <span className="text-xs leading-relaxed text-slate-500">{s.desc[lang]}</span>
                </Link>
              ))}
            </div>
          </section>

          {/* Calculators */}
          <section className="space-y-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="section-title">{L.toolsTitle[lang]}</h2>
              <Link href="/simulateurs" className="text-sm font-semibold text-green-700 hover:text-green-800">{L.allTools[lang]}</Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {TOOLS.map((t) => (
                <Link key={t.href} href={t.href} className="card group flex items-start gap-3 hover:border-green-300 transition-colors">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">{I.calc}</span>
                  <span className="space-y-1">
                    <span className="block text-[15px] font-semibold text-slate-900 group-hover:text-green-800">{t.title[lang]}</span>
                    <span className="block text-xs text-slate-500">{t.desc[lang]}</span>
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* Library */}
          <section className="space-y-5">
            <div className="flex items-baseline justify-between gap-3">
              <h2 className="section-title">{L.libraryTitle[lang]}</h2>
              <Link href="/laws" className="text-sm font-semibold text-green-700 hover:text-green-800">{L.allLaws[lang]}</Link>
            </div>
            <ul className="surface divide-y divide-slate-100 p-0">
              {LIBRARY.map((code) => {
                const meta = getLawMetadata(code);
                if (!meta) return null;
                const v = v2ByCode.get(code);
                const badge = v
                  ? v.status === "PUBLISHED"
                    ? { text: L.verified[lang], cls: "bg-green-50 text-green-800 border-green-200" }
                    : { text: L.underReview[lang], cls: "bg-amber-50 text-amber-800 border-amber-200" }
                  : outdatedCodes[code] ? { text: L.updating[lang], cls: "bg-slate-50 text-slate-600 border-slate-200" } : null;
                return (
                  <li key={code}>
                    <Link href={`/laws/${code}?lang=${contentLang}`} className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50">
                      <span className="text-slate-500">{I.book}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-[15px] font-medium text-slate-900">{meta.name[lang]}</span>
                      </span>
                      {badge && <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge.cls}`}>{badge.text}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Recent legal changes */}
          <section className="space-y-5">
            <h2 className="section-title">{L.changesTitle[lang]}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {CHANGES.map(({ code, text }) => {
                const meta = getLawMetadata(code);
                if (!meta) return null;
                return (
                  <Link key={code} href={`/laws/${code}?lang=${contentLang}`} className="card group hover:border-green-300 transition-colors space-y-1">
                    <span className="block text-xs font-medium text-green-700">{meta.name[lang]}</span>
                    <span className="block text-sm text-slate-800">{text[lang]}</span>
                  </Link>
                );
              })}
            </div>
          </section>

          {/* Closing line */}
          <section className="border-t border-slate-200 pt-6 text-center space-y-1">
            <p className="text-sm text-slate-600">{L.disclaimer[lang]}</p>
            <p className="text-sm text-slate-500">{L.access[lang]}</p>
          </section>
        </div>
      </Container>
      <Footer labels={dict} />
    </>
  );
};

export default HomePage;
