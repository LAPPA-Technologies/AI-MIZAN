import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getDictionary, getLocale } from "../../../lib/i18n";
import { getGuide, GUIDES, type Guide } from "../../../lib/guidesData";
import type { Locale } from "../../../lib/i18nData";
import { buildMetadata, jsonLd, localizedPath, SITE_URL } from "../../../lib/seo";
import GuideArticle from "../../../components/guides/GuideArticle";
import Container from "../../../components/Container";
import Footer from "../../../components/Footer";

export async function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) return {};

  const text = guideText(guide, await getLocale());
  const base = await buildMetadata({ path: `/guides/${guide.slug}`, title: text.title, description: text.description });
  return {
    ...base,
    openGraph: { ...base.openGraph, type: "article", publishedTime: guide.publishedAt, modifiedTime: guide.updatedAt },
  };
}

const CRUMBS: Record<Locale, [string, string]> = {
  ar: ["الرئيسية", "الأدلة القانونية"],
  fr: ["Accueil", "Guides juridiques"],
  en: ["Home", "Legal guides"],
};

/** The guide's title, description and questions in one language. */
function guideText(guide: Guide, locale: Locale) {
  const pick = (ar: string, fr: string, en: string) => ({ ar, fr, en })[locale];
  return {
    title: pick(guide.titleAr, guide.titleFr, guide.titleEn),
    description: pick(guide.descriptionAr, guide.descriptionFr, guide.descriptionEn),
    faqs: guide.faqs.map((f) => ({
      q: pick(f.questionAr, f.questionFr, f.questionEn),
      a: pick(f.answerAr, f.answerFr, f.answerEn),
    })),
  };
}

function buildJsonLd(guide: Guide, locale: Locale) {
  const text = guideText(guide, locale);
  const url = (path: string) => SITE_URL + localizedPath(path, locale);
  const [home, guides] = CRUMBS[locale];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: text.title,
        description: text.description,
        datePublished: guide.publishedAt,
        dateModified: guide.updatedAt,
        inLanguage: locale,
        url: url(`/guides/${guide.slug}`),
        publisher: { "@type": "Organization", name: "AI-Mizan", url: SITE_URL },
      },
      {
        "@type": "FAQPage",
        mainEntity: text.faqs.map(({ q, a }) => ({
          "@type": "Question",
          name: q,
          acceptedAnswer: { "@type": "Answer", text: a },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: home, item: url("/") },
          { "@type": "ListItem", position: 2, name: guides, item: url("/guides") },
          { "@type": "ListItem", position: 3, name: text.title, item: url(`/guides/${guide.slug}`) },
        ],
      },
    ],
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = getGuide(slug);
  if (!guide) notFound();

  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(buildJsonLd(guide, locale))} />
      <Container>
        <GuideArticle guide={guide} lang={locale} dict={dict} />
      </Container>
      <Footer labels={dict} />
    </>
  );
}
