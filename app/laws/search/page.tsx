import Link from "next/link";
import SubmitProgress from "../../../components/ui/SubmitProgress";
import MicButton from "../../../components/ui/MicButton";
import { buildMetadata } from "../../../lib/seo";
import Container from "../../../components/Container";
import Footer from "../../../components/Footer";
import { getDictionary, getLocale } from "../../../lib/i18n";
import { SEARCH_PLACEHOLDER, searchSite, type SearchHit } from "../../../lib/siteSearch";
import { AREAS, AREA_STYLE } from "../../../lib/lifeAreas";

type Lang = "ar" | "fr" | "en";
type T = Record<Lang, string>;

const L = {
  title: { ar: "البحث في الموقع", fr: "Rechercher sur le site", en: "Search the site" },
  tool: { ar: "الحاسبات", fr: "Calculateurs", en: "Calculators" },
  guide: { ar: "الأدلة", fr: "Guides", en: "Guides" },
  law: { ar: "القوانين: النص الرسمي (PDF)", fr: "Lois : texte officiel (PDF)", en: "Laws: official text (PDF)" },
  none: { ar: "لم نجد صفحة تطابق بحثك. جرب كلمة أخرى، أو اختر المجال الذي تتعلق به وضعيتك:", fr: "Aucune page ne correspond. Essayez un autre mot, ou choisissez le domaine de votre situation :", en: "No page matches your search. Try another word, or choose the area your situation falls under:" },
  best: { ar: "الأقرب إلى وضعيتك", fr: "Le plus proche de votre situation", en: "Closest to your situation" },
  more: { ar: "نتائج أخرى", fr: "Autres résultats", en: "Other results" },
  open: { ar: "افتح", fr: "Ouvrir", en: "Open" },
  scope: {
    ar: "يشمل البحث الحاسبات والأدلة وأسماء القوانين. لا يشمل نصوص المواد في انتظار مراجعتها.",
    fr: "La recherche couvre les calculateurs, les guides et les noms des lois. Le texte des articles n'est pas inclus tant qu'il n'est pas vérifié.",
    en: "Search covers calculators, guides and law names. Article text is left out until it has been checked.",
  },
} satisfies Record<string, T>;

type Props = { searchParams: Promise<{ q?: string | string[]; alt?: string | string[] }> };

export async function generateMetadata() {
  const dict = getDictionary(await getLocale());
  return buildMetadata({ path: "/laws/search", title: dict.lawsTitle, description: dict.lawsSubtitle, index: false });
}

const SearchPage = async ({ searchParams }: Props) => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const lang = locale as Lang;
  const { q, alt } = await searchParams;
  const query = (Array.isArray(q) ? q[0] : q ?? "").trim().slice(0, 100);
  // Voice search also sends the recogniser's other guesses; they only help matching.
  const guesses = (Array.isArray(alt) ? alt[0] : alt ?? "").trim().slice(0, 300);
  const hits = searchSite(guesses ? `${query} ${guesses}` : query, lang);
  const [top, ...rest] = hits;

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
          <form className="relative flex gap-2 rounded-xl">
            <input name="q" defaultValue={query} required placeholder={SEARCH_PLACEHOLDER[lang]} aria-label={SEARCH_PLACEHOLDER[lang]} className="input-shell min-w-0 flex-1" />
            <MicButton lang={lang} className="self-center" />
            <SubmitProgress mode="navigate" className="btn-primary shrink-0">{dict.searchButton}</SubmitProgress>
          </form>
          {top && (
            <section className="space-y-2">
              <h2 className="text-sm font-semibold text-emerald-800">{L.best[lang]}</h2>
              {(() => {
                const className = "block rounded-2xl border-2 border-emerald-700/30 bg-emerald-50/60 p-5 transition-colors hover:border-emerald-700/60";
                const body = (
                  <>
                    <span className="text-xs font-semibold text-emerald-800">{L[top.kind][lang]}</span>
                    <span className="mt-1 block text-lg font-bold text-slate-900">{top.title}</span>
                    {top.description && <span className="mt-1 block text-sm leading-6 text-slate-600">{top.description}</span>}
                    <span className="mt-3 inline-block rounded-lg bg-emerald-800 px-4 py-2 text-sm font-semibold text-white">{L.open[lang]}</span>
                  </>
                );
                return top.kind === "law"
                  ? <a href={top.href} target="_blank" rel="noopener noreferrer" className={className}>{body}</a>
                  : <Link href={top.href} className={className}>{body}</Link>;
              })()}
            </section>
          )}
          {rest.length > 0 && <h2 className="pt-2 text-sm font-semibold text-slate-500">{L.more[lang]}</h2>}
          {(["tool", "guide", "law"] as const).map((kind) => {
            const group = rest.filter((h) => h.kind === kind);
            return group.length > 0 && (
              <section key={kind} className="space-y-3">
                <h2 className="text-lg font-bold text-slate-900">{L[kind][lang]}</h2>
                <div className="grid gap-3">{group.map(row)}</div>
              </section>
            );
          })}
          {query && hits.length === 0 && (
            <section className="space-y-4">
              <p className="text-slate-700">{L.none[lang]}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {AREAS.map((a) => (
                  <div key={a.key} className="rounded-xl border border-slate-200 bg-white p-4">
                    <h3 className="flex items-center gap-2 font-bold text-slate-900"><span className={`h-2.5 w-2.5 rounded-full ${AREA_STYLE[a.key].bar}`} />{a.title[lang]}</h3>
                    <ul className="mt-2 space-y-1">
                      {[...a.tools, ...a.guides].map((l) => (
                        <li key={l.href}><Link href={l.href} className="text-sm text-slate-700 hover:text-emerald-800 hover:underline">{l.label[lang]}</Link></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>
          )}
          <p className="text-sm leading-6 text-slate-500">{L.scope[lang]}</p>
        </div>
      </Container>
      <Footer labels={dict} />
    </>
  );
};

export default SearchPage;
