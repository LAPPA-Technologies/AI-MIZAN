import Link from "next/link";
import SubmitProgress from "../../../components/ui/SubmitProgress";
import { buildMetadata } from "../../../lib/seo";
import Container from "../../../components/Container";
import Footer from "../../../components/Footer";
import { getDictionary, getLocale } from "../../../lib/i18n";
import { SEARCH_PLACEHOLDER, searchSite, type SearchHit } from "../../../lib/siteSearch";

type Lang = "ar" | "fr" | "en";
type T = Record<Lang, string>;

const L = {
  title: { ar: "البحث في الموقع", fr: "Rechercher sur le site", en: "Search the site" },
  tool: { ar: "الحاسبات", fr: "Calculateurs", en: "Calculators" },
  guide: { ar: "الأدلة", fr: "Guides", en: "Guides" },
  law: { ar: "القوانين: النص الرسمي (PDF)", fr: "Lois : texte officiel (PDF)", en: "Laws: official text (PDF)" },
  none: { ar: "لا توجد نتائج. جرب كلمة أخرى.", fr: "Aucun résultat. Essayez un autre mot.", en: "No results. Try another word." },
  scope: {
    ar: "يشمل البحث الحاسبات والأدلة وأسماء القوانين. لا يشمل نصوص المواد في انتظار مراجعتها.",
    fr: "La recherche couvre les calculateurs, les guides et les noms des lois. Le texte des articles n'est pas inclus tant qu'il n'est pas vérifié.",
    en: "Search covers calculators, guides and law names. Article text is left out until it has been checked.",
  },
} satisfies Record<string, T>;

type Props = { searchParams: Promise<{ q?: string | string[] }> };

export async function generateMetadata() {
  const dict = getDictionary(await getLocale());
  return buildMetadata({ path: "/laws/search", title: dict.lawsTitle, description: dict.lawsSubtitle, index: false });
}

const SearchPage = async ({ searchParams }: Props) => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const lang = locale as Lang;
  const { q } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q ?? "").trim().slice(0, 100);
  const hits = searchSite(query, lang);

  const row = (hit: SearchHit) => {
    const className = "block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition-colors hover:border-green-300";
    const body = (
      <>
        <span className="block font-semibold text-slate-900">{hit.title}</span>
        {hit.description && <span className="mt-1 block text-sm leading-6 text-slate-600">{hit.description}</span>}
      </>
    );
    return hit.kind === "law" ? (
      <a key={hit.href} href={hit.href} target="_blank" rel="noopener noreferrer" className={className}>{body}</a>
    ) : (
      <Link key={hit.href} href={hit.href} className={className}>{body}</Link>
    );
  };

  return (
    <>
      <Container>
        <div className="section mx-auto max-w-3xl space-y-6">
          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">{L.title[lang]}</h1>
          <form className="flex gap-2">
            <input name="q" defaultValue={query} required placeholder={SEARCH_PLACEHOLDER[lang]} aria-label={SEARCH_PLACEHOLDER[lang]} className="input-shell min-w-0 flex-1" />
            <SubmitProgress mode="navigate" className="btn-primary shrink-0">{dict.searchButton}</SubmitProgress>
          </form>
          {(["tool", "guide", "law"] as const).map((kind) => {
            const group = hits.filter((h) => h.kind === kind);
            return group.length > 0 && (
              <section key={kind} className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">{L[kind][lang]}</h2>
                <div className="grid gap-3">{group.map(row)}</div>
              </section>
            );
          })}
          {query && hits.length === 0 && <p className="text-slate-700">{L.none[lang]}</p>}
          <p className="text-sm leading-6 text-slate-500">{L.scope[lang]}</p>
        </div>
      </Container>
      <Footer labels={dict} />
    </>
  );
};

export default SearchPage;
