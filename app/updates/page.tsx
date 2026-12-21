import Link from "next/link";
import { buildMetadata } from "../../lib/seo";
import Container from "../../components/Container";
import Footer from "../../components/Footer";
import { getDictionary, getLocale } from "../../lib/i18n";
import { officialPdfUrl, outdatedCodes } from "../../lib/lawCatalogue";
import { getLawMetadata } from "../../lib/lawMetadata";
import { LEGAL_CHANGES } from "../../lib/legalChanges";

export async function generateMetadata() {
  const dict = getDictionary(await getLocale());
  return buildMetadata({ path: "/updates", title: dict.updatesTitle, description: dict.updatesSubtitle });
}

// A short, hand-checked list of changes in the law. It reads no database.
const UpdatesPage = async () => {
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <>
      <Container>
        <div className="section mx-auto max-w-3xl space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="text-3xl font-bold text-slate-900">{dict.updatesTitle}</h1>
            <p className="text-slate-600">{dict.updatesSubtitle}</p>
          </div>
          <ul className="space-y-3">
            {LEGAL_CHANGES.map(({ code, text }) => {
              const meta = getLawMetadata(code);
              const pdf = outdatedCodes[code]?.pdf;
              if (!meta) return null;
              return (
                <li key={code} className="card space-y-2">
                  <h2 className="text-sm font-semibold text-amber-700">{meta.name[locale]}</h2>
                  <p className="font-medium leading-relaxed text-slate-800">{text[locale]}</p>
                  {pdf && (
                    <a href={officialPdfUrl(pdf)} target="_blank" rel="noopener noreferrer" className="inline-block text-sm font-semibold text-green-700 hover:underline">
                      {dict.updatesOfficialText} (PDF)
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
          <p className="text-center text-sm text-slate-500">
            {dict.disclaimer} <Link href="/laws" className="font-semibold text-green-700 hover:underline">{dict.lawsTitle}</Link>
          </p>
        </div>
      </Container>
      <Footer labels={dict} />
    </>
  );
};

export default UpdatesPage;
