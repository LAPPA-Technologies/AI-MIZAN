import Container from "../../components/Container";
import { buildMetadata } from "../../lib/seo";
import Footer from "../../components/Footer";
import InstitutionsView from "../../components/InstitutionsView";
import { getDictionary, getLocale } from "../../lib/i18n";

// Parliament and Government: who sits where, from public sources (see lib/institutions.ts).

type Lang = "ar" | "fr" | "en";

const S = {
  metaTitle: { ar: "البرلمان والحكومة", fr: "Parlement et gouvernement", en: "Parliament and Government" },
  metaDesc: {
    ar: "توزيع مقاعد مجلس النواب بعد انتخابات 2026، رئيس المجلس، وأعضاء حكومة فاطمة الزهراء المنصوري ومهامهم.",
    fr: "Répartition des sièges de la Chambre des représentants après 2026, son président, et les membres du gouvernement Mansouri avec leurs fonctions.",
    en: "Seats in the House of Representatives after the 2026 election, its Speaker, and the members of the Mansouri government with their roles.",
  },
  badge: { ar: "🏛️ المؤسسات", fr: "🏛️ Institutions", en: "🏛️ Institutions" },
  title: { ar: "من يصنع القوانين؟", fr: "Qui fait les lois ?", en: "Who makes the laws?" },
  subtitle: {
    ar: "البرلمان يصوت على القوانين، والحكومة تقترح أغلبها وتنفذها. هذه تشكيلتهما الحالية.",
    fr: "Le Parlement vote les lois, le gouvernement en propose la plupart et les applique. Voici leur composition actuelle.",
    en: "Parliament votes the laws; the Government proposes most of them and carries them out. Here is who sits in each today.",
  },
};

function pickLang(locale: string): Lang {
  return locale === "ar" || locale === "fr" || locale === "en" ? locale : "ar";
}

export async function generateMetadata() {
  const lang = pickLang(await getLocale());
  return buildMetadata({ path: "/parlement", title: S.metaTitle[lang], description: S.metaDesc[lang] });
}

export default async function ParliamentPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const lang = pickLang(locale);

  return (
    <>
      <Container>
        <div className="section space-y-8">
          <div className="space-y-3 text-center">
            <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">{S.badge[lang]}</span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900">{S.title[lang]}</h1>
            <p className="mx-auto max-w-2xl text-base text-slate-600">{S.subtitle[lang]}</p>
          </div>
          <InstitutionsView lang={lang} />
        </div>
      </Container>
      <Footer labels={dict} />
    </>
  );
}
