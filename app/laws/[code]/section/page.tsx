import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "../../../../components/Container";
import { prisma } from "../../../../lib/prisma";
import { getHierarchy } from "../../../../lib/lawReads";
import { getDictionary, getLocale } from "../../../../lib/i18n";
import { getLawMetadata } from "../../../../lib/lawMetadata";
import { outdatedCodes, officialPdfUrl, catalogueLabels } from "../../../../lib/lawCatalogue";
import { NONE, compareArticleNumbers, sectionFilter, sectionHref } from "../../../../lib/lawSections";
import { getV2Law } from "../../../../lib/lawV2";
import V2Section from "./V2Section";
import UncheckedLawNotice from "../../../../components/UncheckedLawNotice";
import { hiddenText, keepSafe } from "../../../../lib/lawSafety";

// Reading view: one section of a law (book / title / chapter), every article in
// full and in order, with links to the previous and next section.

const L10N = {
  backToContents: { ar: "فهرس القانون", fr: "Sommaire du texte", en: "Table of contents" },
  searchInLaw: { ar: "البحث في هذا القانون", fr: "Rechercher dans ce texte", en: "Search this law" },
  previous: { ar: "القسم السابق", fr: "Section précédente", en: "Previous section" },
  next: { ar: "القسم التالي", fr: "Section suivante", en: "Next section" },
  articlesCount: { ar: "مادة", fr: "articles", en: "articles" },
};

type Props = {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ book?: string; title?: string; chapter?: string; lang?: string; node?: string }>;
};

type Row = { book: string | null; title: string | null; chapter: string | null; articleNumber: string };
const keyOf = (r: Row) => [r.book ?? NONE, r.title ?? NONE, r.chapter ?? NONE].join("\u0001");

const SectionPage = async ({ params, searchParams }: Props) => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { code } = await params;
  const sp = await searchParams;
  const lang = (sp.lang || locale) === "ar" ? "ar" : "fr";
  const ui = (locale === "ar" || locale === "fr" || locale === "en" ? locale : "fr") as "ar" | "fr" | "en";

  if (sp.node) {
    const v2 = await getV2Law(code);
    if (!v2) notFound();
    return <V2Section code={code} nodeId={sp.node} ui={ui} v2={v2}
      lawTitle={v2.law.titleAr ?? getLawMetadata(code)?.name.ar ?? code} />;
  }

  // All sections of this law, ordered by their first article.
  if (hiddenText(code, lang)) notFound();
  const where = {
    code, language: lang,
    ...(sectionFilter(sp.book) !== undefined ? { book: sectionFilter(sp.book) } : {}),
    ...(sectionFilter(sp.title) !== undefined ? { title: sectionFilter(sp.title) } : {}),
    ...(sectionFilter(sp.chapter) !== undefined ? { chapter: sectionFilter(sp.chapter) } : {}),
  };
  const [allRows, sectionRows] = await Promise.all([
    getHierarchy(code, lang),
    prisma.lawArticle.findMany({ where }),
  ]);
  const rows: Row[] = keepSafe(allRows, code);
  if (rows.length === 0) notFound();
  rows.sort((a, b) => compareArticleNumbers(a.articleNumber, b.articleNumber));
  const order: Row[] = [];
  const seen = new Set<string>();
  for (const r of rows) {
    const k = keyOf(r);
    if (!seen.has(k)) { seen.add(k); order.push(r); }
  }

  const articles = keepSafe(sectionRows, code)
    .sort((a, b) => compareArticleNumbers(a.articleNumber, b.articleNumber));
  if (articles.length === 0) notFound();

  const here = order.findIndex((r) => keyOf(r) === keyOf(articles[0]));
  const link = (r: Row) => sectionHref(code, lang, r.book ?? NONE, r.title ?? NONE, r.chapter ?? NONE);
  const prev = here > 0 ? order[here - 1] : null;
  const next = here >= 0 && here < order.length - 1 ? order[here + 1] : null;
  const label = (r: Row) => r.chapter ?? r.title ?? r.book ?? dict.generalProvisions;

  const meta = getLawMetadata(code);
  const lawName = meta ? meta.name[ui] || meta.name.fr : code;
  const first = articles[0];
  const isRtl = lang === "ar";
  const outdated = outdatedCodes[code];

  return (
    <Container>
      <div className="section max-w-3xl mx-auto space-y-6" dir={isRtl ? "rtl" : "ltr"} lang={lang}>
        <nav className="flex flex-wrap items-center gap-2 text-sm">
          <Link href={`/laws/${code}?lang=${lang}`} className="btn-secondary text-sm">{L10N.backToContents[ui]}</Link>
          <Link href={`/laws/${code}/articles?lang=${lang}`} className="btn-outline text-sm">{L10N.searchInLaw[ui]}</Link>
        </nav>

        <header className="space-y-1">
          <p className="text-sm text-slate-500">{lawName}</p>
          {first.book && <p className="text-base font-semibold text-green-800">{first.book}</p>}
          {first.title && <p className="text-base font-medium text-slate-700">{first.title}</p>}
          <h1 className="text-2xl font-bold text-slate-900">{first.chapter ?? dict.generalProvisions}</h1>
          <p className="text-xs text-slate-500">{articles.length} {L10N.articlesCount[ui]}</p>
        </header>

        <UncheckedLawNotice code={code} language={lang} ui={ui} />

        {outdated && (
          <div className="text-sm bg-amber-50 text-amber-800 border border-amber-200 rounded-lg px-3 py-2">
            {outdated.note[ui]}{" · "}
            <a href={officialPdfUrl(outdated.pdf)} target="_blank" rel="noopener noreferrer" className="underline font-semibold">
              {catalogueLabels.latestOfficial[ui]}
            </a>
          </div>
        )}

        <div className="space-y-4">
          {articles.map((a) => (
            <article key={a.id} id={`article-${a.articleNumber}`} className="card space-y-2">
              <h2 className="font-semibold text-green-800">
                <Link href={`/laws/${code}/articles/${a.articleNumber}?lang=${lang}`} className="hover:underline">
                  {dict.articleLabel} {a.articleNumber}
                </Link>
              </h2>
              {/* Keep only real paragraph breaks (numbered or dashed items), not PDF line wraps. */}
              <p className="whitespace-pre-line leading-loose text-slate-800">
                {a.text.replace(/\n(?!\s*(\d+\s*[-–.)]|[-–•]))/g, " ").replace(/ {2,}/g, " ")}
              </p>
            </article>
          ))}
        </div>

        <nav className="grid grid-cols-2 gap-3 pt-2">
          {prev ? (
            <Link href={link(prev)} className="card text-sm hover:border-green-200">
              <span className="block text-xs text-slate-500">{L10N.previous[ui]}</span>
              {label(prev)}
            </Link>
          ) : <span />}
          {next ? (
            <Link href={link(next)} className="card text-sm hover:border-green-200 text-end">
              <span className="block text-xs text-slate-500">{L10N.next[ui]}</span>
              {label(next)}
            </Link>
          ) : <span />}
        </nav>
      </div>
    </Container>
  );
};

export default SectionPage;
