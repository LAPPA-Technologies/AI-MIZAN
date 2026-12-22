import Container from "./Container";
import Footer from "./Footer";
import { getDictionary, getLocale } from "../lib/i18n";
import type { LegalPageText } from "../lib/legalPages";

/** Plain text page: a title, an introduction and short sections. */
export default async function LegalPage({ page }: { page: LegalPageText }) {
  const locale = await getLocale();
  const i = locale === "ar" ? 0 : locale === "fr" ? 1 : 2;
  return (
    <>
      <Container>
        <div className="section mx-auto max-w-3xl space-y-8">
          <header className="space-y-3">
            <h1 className="text-3xl font-bold text-slate-900">{page.title[i]}</h1>
            <p className="text-lg leading-8 text-slate-700">{page.intro[i]}</p>
          </header>
          {page.sections.map((s) => (
            <section key={s.title[1]} className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">{s.title[i]}</h2>
              <p className="leading-8 text-slate-700">{s.body[i]}</p>
            </section>
          ))}
          <p className="text-sm text-slate-500">{["آخر تحديث: 20 دجنبر 2026", "Dernière mise à jour : 20 décembre 2026", "Last updated: 20 December 2026"][i]}</p>
        </div>
      </Container>
      <Footer labels={getDictionary(locale)} />
    </>
  );
}
