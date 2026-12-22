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
import { distribute, fracStr, HEIR_LABELS } from "../lib/inheritance";
import { AREAS, AREA_STYLE, SITUATIONS, type Area } from "../lib/lifeAreas";
import { jsonLd, pageMetadata, SITE_URL } from "../lib/seo";

export const generateMetadata = () => pageMetadata("/");

// Home page, problem first: search and common situations, the six life areas with
// their calculators and guides, two worked examples, then documents and the library.
// Each item appears once. Everything links to a page that exists today; no AI chat is
// promised and nothing is called official or verified unless it is.

type Lang = "ar" | "fr" | "en";
type T = Record<Lang, string>;

const L = {
  eyebrow: { ar: "مرجع قانوني مجاني للمواطن", fr: "Repère juridique gratuit pour les citoyens", en: "Free legal reference for citizens" },
  title: { ar: "ماذا وقع لك؟", fr: "Que vous arrive-t-il ?", en: "What happened to you?" },
  subtitle: {
    ar: "اختر الجملة الأقرب إلى وضعيتك، وسنريك حقوقك والمادة القانونية التي تستند إليها.",
    fr: "Choisissez la phrase la plus proche de votre situation : nous vous montrons vos droits et l'article de loi derrière.",
    en: "Pick the sentence closest to your situation: we show you your rights and the article of law behind them.",
  },
  notHere: { ar: "وضعيتي ليست هنا: تصفح كل المجالات", fr: "Ma situation n'est pas là : voir tous les domaines", en: "My situation isn't here: see every area" },
  orType: { ar: "أو اكتب وضعيتك بكلماتك", fr: "Ou décrivez-la avec vos mots", en: "Or describe it in your own words" },
  searchPlaceholder: { ar: "مثال: طُردت من العمل، زيادة الكراء، الإرث…", fr: "Ex. : licencié, hausse du loyer, succession…", en: "E.g. fired from work, rent increase, inheritance…" },
  search: { ar: "بحث", fr: "Rechercher", en: "Search" },
  trustFree: { ar: "مجاني ودون تسجيل", fr: "Gratuit, sans inscription", en: "Free, no sign-up" },
  trustSource: { ar: "كل جواب مع مادته القانونية", fr: "Chaque réponse cite son article", en: "Every answer cites its article" },
  trustEstimate: { ar: "نتائج تقديرية بحساب مفصل", fr: "Estimations détaillées pas à pas", en: "Step-by-step estimates" },
  areasTitle: { ar: "كل المجالات", fr: "Tous les domaines", en: "Every area" },
  areasSub: { ar: "لا حاجة لمعرفة اسم القانون: اختر المجال، ستجد فيه الحاسبات والأدلة المناسبة.", fr: "Inutile de connaître la loi : choisissez un domaine, vous y trouverez calculateurs et guides.", en: "No need to know the law: pick an area to find its calculators and guides." },
  calculate: { ar: "احسب", fr: "Calculer", en: "Calculate" },
  understand: { ar: "افهم", fr: "Comprendre", en: "Understand" },
  examplesTitle: { ar: "هكذا يبدو الجواب", fr: "À quoi ressemble une réponse", en: "What an answer looks like" },
  examplesSub: {
    ar: "مثالان محسوبان بنفس قواعد الحاسبات: كل مبلغ مع طريقة حسابه ومادته.",
    fr: "Deux exemples calculés avec les règles des calculateurs : chaque montant avec son calcul et son article.",
    en: "Two examples worked out with the calculators' own rules: each amount with its method and article.",
  },
  exampleTag: { ar: "مثال · تقدير", fr: "Exemple · estimation", en: "Example · estimate" },
  dh: { ar: "درهم", fr: "DH", en: "DH" },
  upTo: { ar: "حتى", fr: "jusqu'à", en: "up to" },
  // Dismissal
  exWork: { ar: "الفصل من العمل", fr: "Licenciement", en: "Dismissal" },
  exWorkCase: {
    ar: "مستخدم، 6 سنوات أقدمية، أجر شهري 8,000 درهم، فُصل دون إخطار.",
    fr: "Employé, 6 ans d'ancienneté, salaire de 8 000 DH, licencié sans préavis.",
    en: "Employee, 6 years' service, 8,000 DH monthly wage, dismissed without notice.",
  },
  exSeverance: { ar: "تعويض الفصل", fr: "Indemnité de licenciement", en: "Severance pay" },
  exSeveranceHow: { ar: "{h} ساعة × الأجر عن الساعة", fr: "{h} heures × salaire horaire", en: "{h} hours × hourly wage" },
  exNotice: { ar: "تعويض عن مهلة الإخطار", fr: "Indemnité de préavis", en: "Notice pay" },
  exNoticeHow: { ar: "شهران من الأجر", fr: "Deux mois de salaire", en: "Two months' wages" },
  exDamages: { ar: "التعويض عن الضرر", fr: "Dommages-intérêts", en: "Damages" },
  exDamagesHow: { ar: "إذا اعتبرت المحكمة الفصل تعسفيا", fr: "Si le tribunal juge le licenciement abusif", en: "If the court finds the dismissal unfair" },
  exWorkNote: {
    ar: "الأجل: ترفع الدعوى داخل 90 يوما من التوصل بقرار الفصل، وإلا سقط الحق فيها (المادة 65).",
    fr: "Délai : action dans les 90 jours suivant la réception de la décision, sous peine de forclusion (art. 65).",
    en: "Deadline: file within 90 days of receiving the decision, or the right is lost (art. 65).",
  },
  exWorkSource: { ar: "مدونة الشغل، المواد 41 و51 و52 و53 و65، والمرسوم 2.04.469", fr: "Code du travail, art. 41, 51, 52, 53, 65 et décret 2-04-469", en: "Labour Code, arts. 41, 51, 52, 53, 65 and decree 2-04-469" },
  // Inheritance
  exHeir: { ar: "قسمة الإرث", fr: "Succession", en: "Inheritance" },
  exHeirCase: {
    ar: "توفي رجل وترك زوجة وابنا وبنتا. التركة بعد المصاريف والديون: 600,000 درهم.",
    fr: "Un homme décède et laisse une épouse, un fils et une fille. Succession après frais et dettes : 600 000 DH.",
    en: "A man dies leaving a wife, a son and a daughter. Estate after costs and debts: 600,000 DH.",
  },
  fard: { ar: "فرض مقدر", fr: "Part fixe", en: "Fixed share" },
  asaba: { ar: "تعصيب: للذكر مثل حظ الأنثيين", fr: "Reste : le fils reçoit le double de la fille", en: "Residue: a son takes twice a daughter's share" },
  exHeirNote: {
    ar: "قبل القسمة تُؤدى مصاريف الجنازة والديون، ثم الوصية في حدود الثلث.",
    fr: "Avant le partage : frais funéraires et dettes, puis le legs dans la limite du tiers.",
    en: "Before sharing: funeral costs and debts, then any bequest up to one third.",
  },
  exHeirSource: { ar: "مدونة الأسرة، المادتان 344 و351", fr: "Code de la famille, art. 344 et 351", en: "Family Code, arts. 344 and 351" },
  source: { ar: "المصدر: ", fr: "Source : ", en: "Source: " },
  tryIt: { ar: "احسب وضعيتك", fr: "Calculer mon cas", en: "Calculate my case" },
  docsTitle: { ar: "نماذج الوثائق", fr: "Modèles de documents", en: "Document templates" },
  docsSub: { ar: "أدخل معلوماتك واحصل على نموذج PDF منسق. راجعه جيدا قبل التوقيع.", fr: "Saisissez vos informations et obtenez un PDF mis en page. Relisez-le avant de signer.", en: "Enter your details and get a formatted PDF. Check it carefully before signing." },
  libraryTitle: { ar: "المكتبة القانونية", fr: "Bibliothèque juridique", en: "Legal library" },
  librarySub: { ar: "النصوص الكاملة للقوانين، مع حالة مراجعتها.", fr: "Les textes complets, avec leur état de vérification.", en: "The full texts, with their review status." },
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
  court: icon("M3 21h18M5 18h14M6 10v8M10 10v8M14 10v8M18 10v8M3 10l9-6 9 6z"),
  wallet: icon("M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4zM4 7l11-3v3M16 13h2"),
  doc: icon("M7 3h7l4 4v14H7zM14 3v4h4M10 12h5M10 16h5"),
  key: icon("M14 7a4 4 0 1 1-3.5 6L4 19v2h3v-2h2v-2h2l1.5-1.5A4 4 0 0 1 14 7z"),
  book: icon("M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10"),
  search: icon("M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4"),
  clock: icon("M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2"),
  calc: icon("M6 3h12v18H6zM9 7h6M9 11h.01M12 11h.01M15 11h.01M9 14h.01M12 14h.01M15 14h.01M9 17h.01M12 17h3"),
  check: icon("M5 12l4 4L19 6"),
  car: icon("M5 17h14M6 17l1.5-6h9L18 17M7 17v2M17 17v2M8 14h.01M16 14h.01"),
  phone: icon("M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"),
  arrow: icon("M5 12h14M13 6l6 6-6 6"),
  pen: icon("M4 20h4L19 9l-4-4L4 16zM13 7l4 4"),
};

const AREA_ICON: Record<Area["key"], ReactNode> = {
  work: I.work, family: I.family, inheritance: I.scale, housing: I.home, money: I.wallet, courts: I.court,
};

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
const art = (lang: Lang, nums: string) => (lang === "ar" ? `المادة ${nums}` : `art. ${nums}`);

// Eight-point star lattice (zellige), in gold on the green hero.
const ZELLIGE = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><g fill="none" stroke="#e2b65e" stroke-opacity=".16" stroke-width="1.1"><path d="M32 8l7 17 17 7-17 7-7 17-7-17-17-7 17-7z"/><rect x="20" y="20" width="24" height="24" transform="rotate(45 32 32)"/></g></svg>',
)}")`;

function SectionHead({ title, sub, href, more }: { title: string; sub?: string; href?: string; more?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="space-y-1.5">
        <h2 className="text-2xl sm:text-[30px] font-extrabold text-[#0c2b20]">{title}</h2>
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

type ExRow = { label: string; how: string; art: string; amount: string; upTo?: boolean };

function ExampleCard({ lang, title, accent, caseText, rows, note, noteIcon, source, href }: {
  lang: Lang; title: string; accent: string; caseText: string; rows: ExRow[]; note: string; noteIcon: ReactNode; source: string; href: string;
}) {
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_10px_30px_-12px_rgba(12,43,32,.18)]">
      <header className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <span className="inline-flex items-center gap-2 font-bold text-slate-900"><span className={`h-2.5 w-2.5 rounded-full ${accent}`} />{title}</span>
        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800 ring-1 ring-amber-600/20">{L.exampleTag[lang]}</span>
      </header>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <p className="rounded-xl bg-slate-50 px-4 py-3 text-[15px] leading-relaxed text-slate-700">{caseText}</p>
        <dl className="divide-y divide-slate-100">
          {rows.map((r) => (
            <div key={r.label} className="flex items-start justify-between gap-4 py-3">
              <div className="min-w-0">
                <dt className="font-semibold text-slate-900">{r.label}</dt>
                <dd className="mt-0.5 text-[13px] text-slate-500">{r.how} · <span className="font-medium text-emerald-800">{r.art}</span></dd>
              </div>
              <dd className="shrink-0 text-end">
                {r.upTo && <span className="block text-[11px] text-slate-500">{L.upTo[lang]}</span>}
                <bdi className="text-lg font-extrabold tabular-nums text-[#0c2b20]">{r.amount}</bdi> <span className="text-xs text-slate-500">{L.dh[lang]}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="flex gap-2.5 rounded-xl bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-950">
          <span className="mt-0.5 shrink-0 text-amber-700 [&_svg]:h-4 [&_svg]:w-4">{noteIcon}</span>{note}
        </p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-[13px] text-slate-500">{L.source[lang]}{source}</p>
          <Link href={href} className="inline-flex items-center gap-1.5 rounded-xl bg-[#0f4c36] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0c3d2b]">
            {L.tryIt[lang]}<span className="rtl:rotate-180 [&_svg]:h-4 [&_svg]:w-4">{I.arrow}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}

const HomePage = async () => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const lang: Lang = locale === "ar" || locale === "fr" || locale === "en" ? locale : "fr";
  const contentLang = lang === "en" ? "fr" : lang;

  const v2 = await getReviewStatuses();
  const v2ByCode = new Map(v2.map((l) => [l.legacyCode!, l.versions[0]]));

  // Both examples use the calculators' own rules, so the page and the tools never disagree.
  const sev = severance(8000, 6);
  const notice = noticeIndemnity(8000, "employe", 6);
  const damages = abusiveDamages(8000, 6);
  const workRows: ExRow[] = [
    { label: L.exSeverance[lang], how: L.exSeveranceHow[lang].replace("{h}", fmt(sev.hours, lang)), art: art(lang, "52-53"), amount: fmt(sev.amount, lang) },
    { label: L.exNotice[lang], how: L.exNoticeHow[lang], art: art(lang, "51"), amount: fmt(notice.amount, lang) },
    { label: L.exDamages[lang], how: L.exDamagesHow[lang], art: art(lang, "41"), amount: fmt(damages.amount, lang), upTo: true },
  ];
  const estate = 600000;
  const heirRows: ExRow[] = distribute({ wife: 1, son: 1, daughter: 1 }).rows.map((r) => ({
    label: HEIR_LABELS[r.key][lang],
    how: `${fracStr(r.share)} · ${r.basis === "fard" ? L.fard[lang] : L.asaba[lang]}`,
    art: art(lang, r.article),
    amount: fmt((estate * r.share.n) / r.share.d, lang),
  }));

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

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-[#0b2a1f] text-white">
        <div className="pointer-events-none absolute inset-0" style={{ backgroundImage: ZELLIGE }} aria-hidden />
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(18,81,58,.95),transparent_70%)]" aria-hidden />
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 pt-10 pb-12 sm:pt-20 sm:pb-20 text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#e2b65e]/40 bg-[#e2b65e]/10 px-3.5 py-1 text-[13px] font-semibold text-[#f3d79c]">
            <span className="[&_svg]:h-4 [&_svg]:w-4">{I.scale}</span>{L.eyebrow[lang]}
          </span>
          <h1 className="mt-5 text-[34px] leading-[1.2] sm:text-[54px] sm:leading-[1.1] font-extrabold tracking-tight">{L.title[lang]}</h1>
          <p className="mx-auto mt-3 max-w-2xl text-base sm:text-lg leading-relaxed text-emerald-50/80">{L.subtitle[lang]}</p>

          {/* The visitor's own sentences: a short list to tap, not a grid of cards. */}
          <nav aria-label={L.title[lang]} className="mx-auto mt-7 max-w-3xl overflow-hidden rounded-2xl bg-white text-start shadow-[0_20px_50px_-10px_rgba(0,0,0,.5)]">
            <ul className="grid sm:grid-cols-2 sm:divide-x sm:divide-x-reverse divide-slate-100">
              {[SITUATIONS.slice(0, Math.ceil(SITUATIONS.length / 2)), SITUATIONS.slice(Math.ceil(SITUATIONS.length / 2))].map((col, c) => (
                <li key={c}>
                  <ul className="divide-y divide-slate-100">
                    {col.map((s) => (
                      <li key={s.href + s.label.en}>
                        <Link href={s.href} className="group flex items-center gap-3 px-4 py-3 text-[15px] sm:text-base text-slate-800 hover:bg-emerald-50/70">
                          <span className={`h-2 w-2 shrink-0 rounded-full ${AREA_STYLE[s.area].bar}`} aria-hidden />
                          <span className="min-w-0 flex-1 font-medium group-hover:text-emerald-900">{s.label[lang]}</span>
                          <span className="shrink-0 text-slate-300 group-hover:text-emerald-700 rtl:rotate-180 [&_svg]:h-4 [&_svg]:w-4">{I.arrow}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
            <a href="#areas" className="flex items-center justify-center gap-2 border-t border-slate-100 bg-slate-50 px-4 py-3 text-sm font-semibold text-emerald-800 hover:bg-emerald-50">
              {L.notHere[lang]}<span className="rotate-90 [&_svg]:h-4 [&_svg]:w-4">{I.arrow}</span>
            </a>
          </nav>

          <form action="/laws/search" role="search" className="mx-auto mt-5 max-w-3xl text-start">
            <label htmlFor="home-q" className="mb-2 block text-center text-sm text-emerald-50/75">{L.orType[lang]}</label>
            <div className="flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 p-1 focus-within:border-[#e2b65e]/70 focus-within:bg-white/15">
              <span className="ps-2.5 text-emerald-50/60">{I.search}</span>
              <input id="home-q" name="q" required placeholder={L.searchPlaceholder[lang]} autoComplete="off"
                className="min-w-0 flex-1 bg-transparent py-2.5 text-[15px] text-white placeholder-emerald-50/50 outline-none" />
              <SubmitProgress mode="navigate" className="shrink-0 rounded-lg bg-[#d9a94e] px-4 py-2 text-sm font-bold text-[#0b2a1f] hover:bg-[#e8bd66]">{L.search[lang]}</SubmitProgress>
            </div>
          </form>

          <ul className="mt-6 flex flex-wrap justify-center gap-x-6 gap-y-2 text-[13px] sm:text-sm text-emerald-50/75">
            {[L.trustFree, L.trustSource, L.trustEstimate].map((t) => (
              <li key={t.en} className="inline-flex items-center gap-1.5">
                <span className="text-[#e2b65e] [&_svg]:h-4 [&_svg]:w-4">{I.check}</span>{t[lang]}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="bg-gradient-to-b from-[#f4f7f5] to-white">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 py-12 sm:py-16 space-y-16 sm:space-y-20">
          {/* ── Life areas with their calculators and guides ── */}
          <section id="areas" className="scroll-mt-20 space-y-7">
            <SectionHead title={L.areasTitle[lang]} sub={L.areasSub[lang]} />
            <div className="gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5 [&>*]:break-inside-avoid">
              {AREAS.map((a) => {
                const st = AREA_STYLE[a.key];
                const links = [...a.tools.map((l) => ({ ...l, tool: true })), ...a.guides.map((l) => ({ ...l, tool: false }))];
                return (
                  <div key={a.key} className="relative flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,.05)]">
                    <span className={`absolute inset-x-0 top-0 h-1 ${st.bar}`} aria-hidden />
                    <div className="flex items-center gap-3.5 px-5 pt-6 pb-3">
                      {/* Arch-shaped tile, a nod to Moroccan doorways. */}
                      <span className={`flex h-12 w-11 shrink-0 items-center justify-center rounded-t-full rounded-b-lg ${st.tile} [&_svg]:h-[22px] [&_svg]:w-[22px]`}>{AREA_ICON[a.key]}</span>
                      <div className="min-w-0">
                        <h3 className="text-lg font-extrabold text-slate-900">{a.title[lang]}</h3>
                        <p className="text-[13px] text-slate-500">{a.desc[lang]}</p>
                      </div>
                    </div>
                    <ul className="flex-1 space-y-0.5 px-3 pb-3">
                      {links.map((l) => (
                        <li key={l.href}>
                          <Link href={l.href} className={`group flex items-center gap-3 rounded-xl px-2.5 py-2 text-[15px] text-slate-700 ${st.soft}`}>
                            <span className={`shrink-0 [&_svg]:h-[18px] [&_svg]:w-[18px] ${l.tool ? st.text : "text-slate-400"}`}>{l.tool ? I.calc : I.book}</span>
                            <span className="min-w-0 flex-1 font-medium group-hover:text-slate-950">{l.label[lang]}</span>
                            <span className="shrink-0 text-[11px] font-semibold text-slate-400">{l.tool ? L.calculate[lang] : L.understand[lang]}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </section>

          {/* ── Worked examples ── */}
          <section className="space-y-7">
            <SectionHead title={L.examplesTitle[lang]} sub={L.examplesSub[lang]} />
            <div className="grid gap-5 lg:grid-cols-2">
              <ExampleCard lang={lang} title={L.exWork[lang]} accent="bg-sky-500" caseText={L.exWorkCase[lang]} rows={workRows}
                note={L.exWorkNote[lang]} noteIcon={I.clock} source={L.exWorkSource[lang]} href="/simulateurs/licenciement" />
              <ExampleCard lang={lang} title={L.exHeir[lang]} accent="bg-amber-500" caseText={L.exHeirCase[lang]} rows={heirRows}
                note={L.exHeirNote[lang]} noteIcon={I.scale} source={L.exHeirSource[lang]} href="/simulateurs/heritage" />
            </div>
          </section>

          {/* ── Documents and library ── */}
          <section className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl bg-[#0f4c36] p-6 text-white space-y-5 shadow-[0_10px_30px_-12px_rgba(12,43,32,.4)]">
              <div className="space-y-1.5">
                <h2 className="text-2xl font-extrabold">{L.docsTitle[lang]}</h2>
                <p className="text-[15px] leading-relaxed text-emerald-50/80">{L.docsSub[lang]}</p>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {DOCS.map((d) => (
                  <Link key={d.href} href={d.href}
                    className="flex items-center gap-2.5 rounded-xl bg-white/10 px-3 py-3.5 text-sm font-semibold text-white ring-1 ring-white/10 hover:bg-white/20">
                    <span className="text-[#e2b65e] [&_svg]:h-[18px] [&_svg]:w-[18px]">{d.icon}</span>{d.title[lang]}
                  </Link>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4">
              <SectionHead title={L.libraryTitle[lang]} sub={L.librarySub[lang]} href="/laws" more={L.seeAll[lang]} />
              <ul>
                {LIBRARY.map((code) => {
                  const meta = getLawMetadata(code);
                  if (!meta) return null;
                  const v = v2ByCode.get(code);
                  const status = v ? (v.status === "PUBLISHED" ? L.verified[lang] : L.underReview[lang]) : outdatedCodes[code] ? L.updating[lang] : null;
                  return (
                    <li key={code} className="border-b border-slate-100">
                      <Link href={`/laws/${code}?lang=${contentLang}`} className="flex items-center justify-between gap-3 py-2.5 text-[15px] text-slate-800 hover:text-emerald-900">
                        <span className="inline-flex min-w-0 items-center gap-2"><span className="shrink-0 text-[#b07d2a] [&_svg]:h-4 [&_svg]:w-4">{I.book}</span><span className="truncate">{meta.name[lang]}</span></span>
                        {status && <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600">{status}</span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>

          {/* ── Other services and notice ── */}
          <section className="space-y-4">
            <h2 className="text-lg font-extrabold text-[#0c2b20]">{L.servicesTitle[lang]}</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {SERVICES.map((s) => (
                <Link key={s.href} href={s.href}
                  className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-3.5 text-[15px] font-semibold text-slate-800 hover:border-emerald-700/30">
                  <span className="text-emerald-800 [&_svg]:h-5 [&_svg]:w-5">{s.icon}</span>{s.title[lang]}
                </Link>
              ))}
            </div>
            <aside className="flex gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 px-5 py-4 text-sm leading-relaxed text-amber-950">
              <span className="mt-0.5 shrink-0 text-amber-700 [&_svg]:h-5 [&_svg]:w-5">{I.scale}</span>
              <p><strong className="font-bold">{L.noticeTitle[lang]}: </strong>{L.notice[lang]}</p>
            </aside>
          </section>
        </div>
      </div>
      <Footer labels={dict} />
    </>
  );
};

export default HomePage;
