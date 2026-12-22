import { getDictionary, getLocale } from "../../lib/i18n";
import Container from "../../components/Container";
import Footer from "../../components/Footer";
import { pageMetadata } from "../../lib/seo";

type T3 = { ar: string; fr: string; en: string };
const HOW_WE_CHECK: { title: T3; steps: T3[] } = {
  title: { ar: "كيف نتحقق من المعلومات", fr: "Comment nous vérifions", en: "How we check" },
  steps: [
    {
      ar: "نعتمد فقط على النصوص الرسمية: الجريدة الرسمية وبوابة وزارة العدل (adala.justice.gov.ma). كل حاسبة ودليل يذكر المواد التي يستند إليها مع رابط النص.",
      fr: "Nous partons uniquement des textes officiels : Bulletin officiel et portail du ministère de la Justice (adala.justice.gov.ma). Chaque calculateur et chaque guide cite ses articles, avec le lien vers le texte.",
      en: "We start only from official texts: the Official Bulletin and the Ministry of Justice portal (adala.justice.gov.ma). Every calculator and guide names the articles it relies on, with a link to the text.",
    },
    {
      ar: "نصوص القوانين تعرض أولا كملف PDF رسمي. نسختنا المكتوبة لا تعتبر موثوقة إلا بعد مقارنتها بالنص الرسمي، وقبل ذلك تحمل عبارة «غير مراجع بعد».",
      fr: "Les lois sont d'abord proposées en PDF officiel. Notre version texte n'est présentée comme fiable qu'après comparaison avec le texte officiel ; avant, elle porte la mention « non encore vérifié ».",
      en: "Laws are offered first as the official PDF. Our text version is only presented as reliable once it has been compared with the official text; until then it is marked “not yet checked”.",
    },
    {
      ar: "الحاسبات تعطي تقديرا، وتذكر السنة والقواعد المطبقة (مثلا قانون المالية). القرار النهائي يعود دائما للإدارة أو المحكمة المختصة.",
      fr: "Les calculateurs donnent une estimation et indiquent l'année et les règles appliquées (par exemple la loi de finances). La décision finale revient toujours à l'administration ou au tribunal compétent.",
      en: "Calculators give an estimate and state the year and rules applied (for example the finance law). The final decision always rests with the administration or the competent court.",
    },
    {
      ar: "في كل صفحة رابط للإبلاغ عن خطأ. نصحح ما يصلنا ونؤرخ التغييرات.",
      fr: "Chaque page a un lien pour signaler une erreur. Nous corrigeons ce qui nous est signalé et datons les changements.",
      en: "Every page has a link to report an error. We fix what is reported and date the changes.",
    },
  ],
};

export const generateMetadata = () => pageMetadata("/about");

const AboutPage = async () => {
  const lang = await getLocale();
  const dict = getDictionary(lang);

  return (
    <>
    <Container>
      <div className="section space-y-10 max-w-4xl mx-auto">
      {/* Page header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-green-50 border border-green-200 px-4 py-1.5 text-xs font-semibold text-green-700">
          ⚖️ AI-Mizan
        </div>
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900">{dict.aboutTitle}</h1>
        <p className="text-lg text-slate-600 max-w-2xl mx-auto">{dict.aboutSubtitle}</p>
      </div>

      {/* Three pillars */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="card text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold">{dict.aboutMissionTitle}</h2>
          <p className="text-sm text-slate-600">{dict.aboutMissionBody}</p>
        </div>
        <div className="card text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-blue-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold">{dict.aboutSourcesTitle}</h2>
          <p className="text-sm text-slate-600">{dict.aboutSourcesBody}</p>
        </div>
        <div className="card text-center space-y-3">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-amber-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold">{dict.aboutTransparencyTitle}</h2>
          <p className="text-sm text-slate-600">{dict.aboutTransparencyBody}</p>
        </div>
      </div>

      {/* How we check */}
      <section className="card space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">{HOW_WE_CHECK.title[lang]}</h2>
        <ol className="list-decimal space-y-2 ps-5 text-sm text-slate-600">
          {HOW_WE_CHECK.steps.map((s, i) => <li key={i}>{s[lang]}</li>)}
        </ol>
      </section>

      {/* Disclaimer banner */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center">
        <p className="text-sm text-slate-600 font-medium">{dict.disclaimer}</p>
      </div>
    </div>
    </Container>
    <Footer labels={dict} />
    </>
  );
};

export default AboutPage;
