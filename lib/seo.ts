// Page titles, descriptions, canonical URLs and language alternates.
//
// Each language has its own address, so search engines can index all three:
//   Arabic (default): /simulateurs    French: /fr/simulateurs    English: /en/simulateurs
// proxy.ts serves the prefixed addresses; pages themselves live at the plain path.
import type { Metadata } from "next";
import { getLocale, getUrlLocale } from "./i18n";
import type { Locale } from "./i18nData";

export type Text = Record<Locale, string>;

/** Public address of the site. Set NEXT_PUBLIC_SITE_URL once the domain is live. */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL && `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`) ||
  "http://localhost:3000"
).replace(/\/$/, "");

export const localizedPath = (path: string, locale: Locale) =>
  locale === "ar" ? path : `/${locale}${path === "/" ? "" : path}`;

/** hreflang map. Arabic is also the fallback for every other language. */
export const languageAlternates = (path: string, base = "") => ({
  ar: base + localizedPath(path, "ar"),
  fr: base + localizedPath(path, "fr"),
  en: base + localizedPath(path, "en"),
  "x-default": base + localizedPath(path, "ar"),
});

const OG_LOCALE: Text = { ar: "ar_MA", fr: "fr_MA", en: "en_US" };

export const NOINDEX: Metadata["robots"] = { index: false, follow: true };

/** A picture made for this exact address (a shared result); the logo otherwise. */
type SeoImage = { url: string; width: number; height: number; alt: string };
type PageSeo = { path: string; title: string; description: string; index?: boolean; image?: SeoImage };

export async function buildMetadata({ path, title, description, index = true, image }: PageSeo): Promise<Metadata> {
  const urlLocale = await getUrlLocale();
  const url = localizedPath(path, urlLocale);
  const fullTitle = title.includes("AI-Mizan") ? title : `${title} — AI-Mizan`;
  return {
    title: fullTitle,
    description,
    ...(index ? { alternates: { canonical: url, languages: languageAlternates(path) } } : { robots: NOINDEX }),
    openGraph: {
      title: fullTitle,
      description,
      url,
      siteName: "AI-Mizan",
      type: "website",
      locale: OG_LOCALE[urlLocale],
      images: [image ?? { url: "/ai-mizan-logo.png", width: 1024, height: 1024, alt: "AI-Mizan" }],
    },
    twitter: image
      ? { card: "summary_large_image", title: fullTitle, description, images: [image.url] }
      : { card: "summary", title: fullTitle, description, images: ["/ai-mizan-logo.png"] },
  };
}

/** Pages whose title and description are fixed. */
const PAGES: Record<string, { title: Text; description: Text }> = {
  "/": {
    title: {
      ar: "AI-Mizan — القانون المغربي ببساطة: حاسبات وأدلة ونصوص رسمية",
      fr: "AI-Mizan — Le droit marocain simplement : simulateurs, guides et textes officiels",
      en: "AI-Mizan — Moroccan law made simple: calculators, guides and official texts",
    },
    description: {
      ar: "احسب الأجر الصافي والإرث وتعويضات الفصل والزيادة في الكراء، واقرأ أدلة مبسطة حول القانون المغربي مع روابط النصوص الرسمية.",
      fr: "Calculez salaire net, héritage, indemnités de licenciement et révision du loyer, et lisez des guides clairs sur le droit marocain, avec les textes officiels.",
      en: "Work out net salary, inheritance, dismissal compensation and rent increases, and read clear guides to Moroccan law with links to the official texts.",
    },
  },
  "/about": {
    title: { ar: "حول AI-Mizan", fr: "À propos d'AI-Mizan", en: "About AI-Mizan" },
    description: {
      ar: "من نحن، ومن أين تأتي معلوماتنا حول القانون المغربي، وحدود ما يقدمه الموقع.",
      fr: "Qui nous sommes, d'où viennent nos informations sur le droit marocain, et les limites du site.",
      en: "Who we are, where our information on Moroccan law comes from, and the limits of this site.",
    },
  },
  "/guides": {
    title: { ar: "أدلة قانونية مبسطة", fr: "Guides juridiques pratiques au Maroc", en: "Practical legal guides for Morocco" },
    description: {
      ar: "أدلة خطوة بخطوة حول الإرث والفصل من العمل والكراء في المغرب، مع المواد القانونية المعتمدة.",
      fr: "Héritage, licenciement, location : des guides pas à pas pour le Maroc, avec les articles de loi.",
      en: "Inheritance, dismissal and renting in Morocco: step-by-step guides with the articles of law.",
    },
  },
  "/laws": {
    title: { ar: "القوانين المغربية والنصوص الرسمية", fr: "Lois marocaines et textes officiels", en: "Moroccan laws and official texts" },
    description: {
      ar: "مدونة الأسرة، مدونة الشغل، قانون الالتزامات والعقود وأهم القوانين المغربية، مع روابط النصوص الرسمية.",
      fr: "Code de la famille, Code du travail, DOC et principales lois marocaines, avec les liens vers les textes officiels.",
      en: "Family Code, Labour Code, Obligations and Contracts and other key Moroccan laws, with links to the official texts.",
    },
  },
  "/services": {
    title: { ar: "المحاكم والأرقام والمواقع الرسمية", fr: "Tribunaux, numéros utiles et sites officiels", en: "Courts, useful numbers and official sites" },
    description: {
      ar: "أنواع المحاكم في المغرب، أرقام الطوارئ وخطوط الاستماع، وروابط المؤسسات الرسمية.",
      fr: "Les juridictions du Maroc, les numéros d'urgence et d'écoute, et les liens des institutions officielles.",
      en: "Types of court in Morocco, emergency numbers and helplines, and links to official institutions.",
    },
  },
  "/services/courts": {
    title: { ar: "دليل المحاكم بالمغرب", fr: "Annuaire des tribunaux du Maroc", en: "Directory of courts in Morocco" },
    description: {
      ar: "ابحث عن محكمة في المغرب حسب المدينة أو النوع: العنوان ومعلومات الاتصال.",
      fr: "Trouvez un tribunal au Maroc par ville ou par type : adresse et coordonnées.",
      en: "Find a court in Morocco by city or type: address and contact details.",
    },
  },
};

export async function pageMetadata(path: string, { index = true } = {}): Promise<Metadata> {
  const locale = await getLocale();
  const { title, description } = PAGES[path];
  return buildMetadata({ path, title: title[locale], description: description[locale], index });
}

/** JSON for a <script type="application/ld+json">, safe to place in HTML. */
export const jsonLd = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });
