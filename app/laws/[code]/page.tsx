import Link from "next/link";
import Container from "../../../components/Container";
import { prisma } from "../../../lib/prisma";
import { getDictionary, getLocale } from "../../../lib/i18n";
import { getLawMetadata } from "../../../lib/lawMetadata";
import { gazetteLabel } from "../../../lib/lawLabels";
import { localeDateMap } from "../../../lib/i18nData";
import LawsLanguageSelector from "./LawsLanguageSelector";
import { NONE, sectionHref } from "../../../lib/lawSections";
import { getV2Law, uiLang } from "../../../lib/lawV2";
import V2Contents from "./V2Contents";
import UncheckedLawNotice from "../../../components/UncheckedLawNotice";
import { hiddenText, keepSafe } from "../../../lib/lawSafety";

const LawChaptersPage = async ({
  params,
  searchParams
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ lang?: string }>;
}) => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const { code } = await params;
  const searchParamsResolved = await searchParams;
  // Map 'en' → 'fr' since articles only exist in ar/fr
  const rawLang = searchParamsResolved.lang || locale;
  const selectedLang = rawLang === 'en' ? 'fr' : rawLang;

  // Laws rebuilt from the official PDF are shown from the new tables (Arabic for now).
  const v2 = selectedLang === "ar" ? await getV2Law(code) : null;
  if (v2) {
    const meta = getLawMetadata(code);
    const ui = uiLang(locale);
    return (
      <V2Contents code={code} ui={ui} v2={v2}
        lawTitle={v2.law.titleAr ?? meta?.name.ar ?? code}
        subtitle={meta?.description?.ar ?? ""} />
    );
  }

  // Get language counts for this code
  const languageCounts = await prisma.lawArticle.groupBy({
    by: ['language'],
    where: { code },
    _count: { id: true }
  });

  // Get hierarchical structure: books -> titles -> chapters
  const hierarchyRaw = hiddenText(code, selectedLang) ? [] : await prisma.lawArticle.findMany({
    where: { 
      code,
      language: selectedLang
    },
    select: { 
      book: true, 
      bookOrder: true,
      title: true, 
      chapter: true,
      articleNumber: true
    },
    orderBy: [
      { bookOrder: "asc" },
      { title: "asc" }, 
      { chapter: "asc" },
      { articleNumber: "asc" }
    ]
  });

  const hierarchy = keepSafe(hierarchyRaw, code);

  // Separate preliminary articles (no book) from regular books
  const preliminaryArticles = hierarchy.filter(article => !article.book);
  const regularArticles = hierarchy.filter(article => article.book);

  // Group regular articles by book -> title -> chapter
  const groupedHierarchy = regularArticles.reduce((acc, article) => {
    const book = article.book!;
    const title = article.title || 'No Title';
    const chapter = article.chapter || NONE;

    if (!acc[book]) acc[book] = {};
    if (!acc[book][title]) acc[book][title] = {};
    if (!acc[book][title][chapter]) acc[book][title][chapter] = [];

    acc[book][title][chapter].push(article.articleNumber);
    return acc;
  }, {} as Record<string, Record<string, Record<string, string[]>>>);

  // Group preliminary articles by chapter
  const preliminaryChapters = preliminaryArticles.reduce((acc, article) => {
    const chapter = article.chapter || NONE;
    if (!acc[chapter]) acc[chapter] = [];
    acc[chapter].push(article.articleNumber);
    return acc;
  }, {} as Record<string, string[]>);

  const lawMetadata = getLawMetadata(code);

  return (
    <Container>
      <div className="section space-y-8">
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-3xl font-semibold">
              {lawMetadata ? lawMetadata.name[locale as keyof typeof lawMetadata.name] || lawMetadata.name.fr : code.toUpperCase()}
            </h1>
            {lawMetadata && (
              <div className="text-sm text-slate-600 space-y-1 mt-2">
                <p className="font-medium">{lawMetadata.shortName[locale as keyof typeof lawMetadata.shortName] || lawMetadata.shortName.fr}</p>
                {lawMetadata.description && (
                  <p>{lawMetadata.description[locale as keyof typeof lawMetadata.description] || lawMetadata.description.fr}</p>
                )}
                <p>
                  {dict.effectiveDate}: {new Date(lawMetadata.effectiveDate).toLocaleDateString(localeDateMap[locale])} •
                  {dict.version}: {lawMetadata.version} •
                  {dict.source}: {gazetteLabel(lawMetadata.source, locale)}
                </p>
              </div>
            )}
            <p className="text-slate-600 mt-2">{dict.chaptersSubtitle}</p>
            <Link href={`/laws/${code}/articles?lang=${selectedLang}`} className="btn-outline text-sm inline-flex mt-3">
              {{ ar: "البحث في هذا القانون", fr: "Rechercher dans ce texte", en: "Search this law" }[locale as "ar" | "fr" | "en"] ?? "Rechercher dans ce texte"}
            </Link>
          </div>
          <LawsLanguageSelector code={code} selectedLang={selectedLang} languageCounts={languageCounts} />
        </div>
      </div>

      <UncheckedLawNotice code={code} language={selectedLang} ui={uiLang(locale)} />

      <div className="space-y-6">
        {/* Preliminary Articles Section */}
        {Object.keys(preliminaryChapters).length > 0 && (
          <div className="surface">
            <h2 className="text-xl font-semibold mb-4 text-green-800">
              {dict.preliminaryChapter || 'Dispositions Préliminaires'}
            </h2>
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {Object.entries(preliminaryChapters).map(([chapter, articles]) => (
                <div key={chapter} className="card">
                  <h4 className="font-medium text-slate-900 mb-2">{chapter === NONE ? dict.generalProvisions : chapter}</h4>
                  <div className="text-sm text-slate-600 mb-3">
                    {articles.length} {dict.articlesLower}
                  </div>
                  <Link
                    href={sectionHref(code, selectedLang, NONE, undefined, chapter)}
                    className="text-sm font-medium text-green-700 hover:text-green-800"
                  >
                    {dict.viewArticles}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Regular Books */}
        {Object.entries(groupedHierarchy).map(([book, titles]) => (
          <div key={book} className="surface">
            <h2 className="text-xl font-semibold mb-4 text-green-800">{book}</h2>
            <div className="space-y-4">
              {Object.keys(titles).length === 1 && Object.keys(titles)[0] === 'No Title' ? (
                // If only "No Title", show chapters directly
                <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                  {Object.entries(Object.values(titles)[0]).map(([chapter, articles]) => (
                    <div key={chapter} className="card">
                      <h4 className="font-medium text-slate-900 mb-2">{chapter === NONE ? dict.generalProvisions : chapter}</h4>
                      <div className="text-sm text-slate-600 mb-3">
                        {articles.length} {dict.articlesLower}
                      </div>
                      <Link
                        href={sectionHref(code, selectedLang, book, NONE, chapter)}
                        className="text-sm font-medium text-green-700 hover:text-green-800"
                      >
                        {dict.viewArticles}
                      </Link>
                    </div>
                  ))}
                </div>
              ) : (
                // Show titles with chapters
                Object.entries(titles).map(([title, chapters]) => (
                  <div key={title} className="ltr:ml-4 rtl:mr-4">
                    {title !== 'No Title' && (
                      <h3 className="text-lg font-medium mb-2 text-slate-700">{title}</h3>
                    )}
                    <div className={`${title !== 'No Title' ? 'ltr:ml-4 rtl:mr-4' : ''} grid gap-3 md:grid-cols-2 lg:grid-cols-3`}>
                      {Object.entries(chapters).map(([chapter, articles]) => (
                        <div key={chapter} className="card">
                          <h4 className="font-medium text-slate-900 mb-2">{chapter === NONE ? dict.generalProvisions : chapter}</h4>
                          <div className="text-sm text-slate-600 mb-3">
                            {articles.length} {dict.articlesLower}
                          </div>
                          <Link
                            href={sectionHref(code, selectedLang, book, title === "No Title" ? NONE : title, chapter)}
                            className="text-sm font-medium text-green-700 hover:text-green-800"
                          >
                            {dict.viewArticles}
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
    </Container>
  );
};

export default LawChaptersPage;
