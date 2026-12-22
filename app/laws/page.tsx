import Link from "next/link";
import Container from "../../components/Container";
import Footer from "../../components/Footer";
import SubmitProgress from "../../components/ui/SubmitProgress";
import { getDictionary, getLocale } from "../../lib/i18n";
import { gazetteLabel, lawNumberLabel } from "../../lib/lawLabels";
import { getLawName, getLawShortName, getLawMetadata } from "../../lib/lawMetadata";
import { SAFETY_LABELS, officialPdfFor } from "../../lib/lawSafety";
import { SEARCH_PLACEHOLDER } from "../../lib/siteSearch";
import { catalogueLabels, officialPdfUrl, outdatedCodes, plannedLaws, type Domain } from "../../lib/lawCatalogue";
import { pageMetadata } from "../../lib/seo";

export const generateMetadata = () => pageMetadata("/laws");

const DOMAIN_ORDER: Domain[] = ["personal", "work", "property", "daily", "social", "justice", "rights", "business"];

const codeIcons: Record<string, string> = {
  family_code: "👨‍👩‍👧‍👦",
  penal_code: "⚖️",
  obligations_contracts: "📜",
  civil_procedure: "🏛️",
  commerce_code: "🏪",
  criminal_procedure: "🔍",
  labor_code: "👷",
  urbanism_code: "🏗️",
};

const CODES = ["family_code", "labor_code", "obligations_contracts", "penal_code", "criminal_procedure", "civil_procedure", "commerce_code", "urbanism_code"];

type T = Record<"ar" | "fr" | "en", string>;
const INTRO: T = {
  ar: "النصوص الرسمية للقوانين المغربية، كما نشرتها وزارة العدل.",
  fr: "Les textes officiels des lois marocaines, publiés par le ministère de la Justice.",
  en: "The official texts of Moroccan laws, published by the Ministry of Justice.",
};
const BROWSE: T = {
  ar: "تصفح النص (غير مراجع بعد)",
  fr: "Parcourir le texte (non encore vérifié)",
  en: "Browse the French text (no official English; not yet checked)",
};
const DETAILS: T = { ar: "مراجع النص", fr: "Références du texte", en: "Legal reference" };

const LawsPage = async () => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  // Content language: map 'en' → 'fr' since articles only exist in ar/fr
  const contentLang = locale === 'en' ? 'fr' : locale;
  const L = (["fr", "ar", "en"].includes(locale) ? locale : "fr") as "fr" | "ar" | "en";

  return (
    <>
    <Container>
      <div className="handoff section space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">{dict.lawsTitle}</h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-3xl mx-auto">{INTRO[L]}</p>
        </div>

        {/* Search */}
        <div className="surface">
          <form action="/laws/search" className="flex flex-col sm:flex-row gap-3">
            <input
              name="q"
              placeholder={SEARCH_PLACEHOLDER[L]}
              aria-label={SEARCH_PLACEHOLDER[L]}
              className="input-shell flex-1"
              required
            />
            <SubmitProgress mode="navigate" className="btn-primary whitespace-nowrap">{dict.searchButton}</SubmitProgress>
          </form>
        </div>

        {/* Code Cards — equal grid */}
        <div className="grid gap-4 sm:grid-cols-2">
          {CODES.map((code) => {
            const meta = getLawMetadata(code);
            const name = getLawName(code, locale);
            const shortName = getLawShortName(code, locale);
            const description = meta?.description?.[locale as "fr" | "ar" | "en"] || "";
            const icon = codeIcons[code] || "📄";

            return (
              <div key={code} className="card flex flex-col h-full space-y-3 hover:border-green-200 hover:shadow-md transition-all">
                {/* Top: Icon + Name + Version */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-50 text-xl shrink-0">{icon}</span>
                    <div className="min-w-0">
                      <h3 className="text-base font-bold text-slate-900 leading-tight">{shortName}</h3>
                      <p className="text-sm text-slate-600 leading-snug">{name}</p>
                    </div>
                  </div>
                </div>

                {/* Description — the full legal reference */}
                {description && (
                  <details className="text-xs text-slate-500 leading-relaxed">
                    <summary className="cursor-pointer py-1.5 font-medium text-slate-600">{DETAILS[L]}</summary>
                    {description}
                  </details>
                )}

                {outdatedCodes[code] && (
                  <div className="text-xs bg-amber-50 text-amber-800 border border-amber-200 rounded-lg px-3 py-2">
                    {outdatedCodes[code].note[L]}
                    {" · "}
                    <a href={officialPdfUrl(outdatedCodes[code].pdf)} target="_blank" rel="noopener noreferrer" className="underline font-semibold">
                      {catalogueLabels.latestOfficial[L]}
                    </a>
                  </div>
                )}

                <div className="mt-auto space-y-1 pt-2">
                  <a href={officialPdfFor(code)} target="_blank" rel="noopener noreferrer" className="btn-primary block py-2.5 text-center text-sm">
                    {SAFETY_LABELS.officialPdf[L]}
                  </a>
                  <Link href={`/laws/${code}?lang=${contentLang}`} className="block py-2 text-center text-sm text-slate-600 underline hover:text-green-700">
                    {BROWSE[L]}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Laws announced but not yet extracted and reviewed */}
        <div id="bientot" className="space-y-4 pt-4 scroll-mt-24">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-slate-900">{catalogueLabels.comingTitle[L]}</h2>
            <p className="text-sm text-slate-600">{catalogueLabels.comingSubtitle[L]}</p>
          </div>
          {DOMAIN_ORDER.filter((domain) => plannedLaws.some((law) => law.domain === domain)).map((domain) => (
            <section key={domain} className="space-y-2">
              <h3 className="text-base font-bold text-slate-800">{catalogueLabels.domains[domain][L]}</h3>
              <div className="grid gap-3 sm:grid-cols-2">
                {plannedLaws.filter((law) => law.domain === domain).map((law) => (
                  <div key={law.slug} className="card flex flex-col gap-2 border-dashed">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="text-sm font-bold text-slate-900 leading-snug">{law.name[L]}</h4>
                      <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full shrink-0 font-semibold">
                        {lawNumberLabel(law.number, locale)}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500">{law.why[L]}</p>
                    <div className="flex flex-wrap gap-3 text-xs mt-auto pt-1">
                      {law.pdfs.length === 0 && <span className="text-slate-400">{catalogueLabels.noPdfYet[L]}</span>}
                      {law.pdfs.map((p) => (
                        <a key={p.path} href={officialPdfUrl(p.path)} target="_blank" rel="noopener noreferrer" className="text-green-700 underline font-medium">
                          {catalogueLabels.officialPdf[L]} · {p.lang === "ar" ? dict.languageArabic : dict.languageFrench}
                        </a>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>
    </Container>
    <Footer labels={dict} />
    </>
  );
};

export default LawsPage;
