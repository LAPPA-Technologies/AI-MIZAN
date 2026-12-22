import Link from "next/link";
import Container from "../../components/Container";
import Footer from "../../components/Footer";
import { getDictionary, getLocale } from "../../lib/i18n";
import { pageMetadata } from "../../lib/seo";

export const generateMetadata = () => pageMetadata("/services");

// All page content carries its own AR/FR/EN strings so an Arabic page never
// falls back to French or English text.
type Lang = "ar" | "fr" | "en";
type T = Record<Lang, string>;

const CITY: Record<string, T> = {
  casablanca: { ar: "الدار البيضاء", fr: "Casablanca", en: "Casablanca" },
  rabat: { ar: "الرباط", fr: "Rabat", en: "Rabat" },
  marrakech: { ar: "مراكش", fr: "Marrakech", en: "Marrakesh" },
  fes: { ar: "فاس", fr: "Fès", en: "Fez" },
  tanger: { ar: "طنجة", fr: "Tanger", en: "Tangier" },
  agadir: { ar: "أكادير", fr: "Agadir", en: "Agadir" },
  oujda: { ar: "وجدة", fr: "Oujda", en: "Oujda" },
  meknes: { ar: "مكناس", fr: "Meknès", en: "Meknes" },
};

const COURTS: { name: T; description: T; icon: string; cities: string[]; some?: boolean }[] = [
  {
    name: { ar: "المحاكم الابتدائية", fr: "Tribunaux de première instance", en: "Courts of first instance" },
    description: {
      ar: "تنظر في القضايا المدنية والتجارية والزجرية والاجتماعية في الدرجة الأولى. توجد في أغلب المدن.",
      fr: "Jugent en premier ressort les affaires civiles, pénales, sociales et de statut personnel. Présents dans la plupart des villes.",
      en: "Hear civil, criminal, labour and family cases at first level. Present in most towns.",
    },
    icon: "🏛️", cities: ["casablanca", "rabat", "marrakech", "fes", "tanger", "agadir", "oujda", "meknes"], some: true,
  },
  {
    name: { ar: "محاكم الاستئناف", fr: "Cours d'appel", en: "Courts of appeal" },
    description: {
      ar: "درجة ثانية للتقاضي، تراجع أحكام المحاكم الابتدائية.",
      fr: "Second degré de juridiction : réexaminent les jugements des tribunaux de première instance.",
      en: "Second level of jurisdiction, reviewing first-instance judgments.",
    },
    icon: "⚖️", cities: ["casablanca", "rabat", "marrakech", "fes", "tanger", "agadir"], some: true,
  },
  {
    name: { ar: "محكمة النقض", fr: "Cour de cassation", en: "Court of Cassation" },
    description: {
      ar: "أعلى محكمة في المملكة. تراقب حسن تطبيق القانون في الأحكام، دون إعادة النظر في الوقائع.",
      fr: "Plus haute juridiction du Royaume. Contrôle l'application du droit par les juridictions, sans rejuger les faits.",
      en: "Highest court in Morocco. Reviews how the law was applied, not the facts.",
    },
    icon: "🏛️", cities: ["rabat"],
  },
  {
    name: { ar: "المحاكم التجارية", fr: "Tribunaux de commerce", en: "Commercial courts" },
    description: {
      ar: "محاكم متخصصة في النزاعات التجارية وصعوبات المقاولة والنزاعات بين التجار.",
      fr: "Juridictions spécialisées dans les litiges commerciaux et les difficultés de l'entreprise.",
      en: "Specialised courts for commercial disputes and business insolvency.",
    },
    icon: "💼", cities: ["casablanca", "rabat", "marrakech", "fes", "tanger", "agadir", "oujda", "meknes"],
  },
  {
    name: { ar: "المحاكم الإدارية", fr: "Tribunaux administratifs", en: "Administrative courts" },
    description: {
      ar: "تنظر في النزاعات بين المواطنين والإدارة، ومنها المنازعات الضريبية.",
      fr: "Jugent les litiges entre les citoyens et l'administration, dont le contentieux fiscal.",
      en: "Hear disputes between citizens and public administration, including tax disputes.",
    },
    icon: "📋", cities: ["rabat", "casablanca", "marrakech", "fes", "agadir", "oujda", "meknes"],
  },
];

const RESOURCES: { title: T; description: T; icon: string; link: string }[] = [
  {
    title: { ar: "هيئات المحامين بالمغرب", fr: "Barreaux du Maroc", en: "Moroccan bar associations" },
    description: {
      ar: "موقع هيئات المحامين. كل محام ممارس مسجل في جدول إحدى الهيئات.",
      fr: "Site des barreaux. Tout avocat en exercice est inscrit au tableau d'un barreau.",
      en: "Website of the bar associations. Every practising lawyer is registered with one.",
    },
    icon: "👨‍⚖️", link: "https://www.barreaumaroc.ma",
  },
  {
    title: { ar: "الجريدة الرسمية", fr: "Bulletin officiel", en: "Official Bulletin" },
    description: {
      ar: "تنشر فيها جميع القوانين والمراسيم والقرارات المغربية.",
      fr: "Journal officiel où sont publiés les lois, décrets et arrêtés marocains.",
      en: "Official gazette where Moroccan laws, decrees and orders are published.",
    },
    icon: "📰", link: "http://www.sgg.gov.ma/BulletinOfficiel.aspx",
  },
  {
    title: { ar: "وزارة العدل", fr: "Ministère de la Justice", en: "Ministry of Justice" },
    description: {
      ar: "البوابة الرسمية للخدمات القضائية ومعلومات المحاكم والمساعدة القضائية.",
      fr: "Portail officiel des services de la justice, des juridictions et de l'assistance judiciaire.",
      en: "Official portal for justice services, court information and legal aid.",
    },
    icon: "🏛️", link: "https://www.justice.gov.ma",
  },
  {
    title: { ar: "بوابة عدالة", fr: "Portail Adala", en: "Adala portal" },
    description: {
      ar: "منصة رقمية للاطلاع على التشريع المغربي والاجتهاد القضائي.",
      fr: "Plateforme d'accès à la législation marocaine et à la jurisprudence.",
      en: "Online access to Moroccan legislation and case law.",
    },
    icon: "📚", link: "http://adala.justice.gov.ma",
  },
  {
    title: { ar: "المجلس الوطني لحقوق الإنسان", fr: "CNDH", en: "CNDH (human rights council)" },
    description: {
      ar: "مؤسسة دستورية لحماية حقوق الإنسان والنهوض بها، تتلقى الشكايات.",
      fr: "Conseil national des droits de l'Homme : protège et promeut les droits humains, reçoit les plaintes.",
      en: "National Human Rights Council: protects and promotes human rights and receives complaints.",
    },
    icon: "🤝", link: "https://www.cndh.ma",
  },
  {
    title: { ar: "مؤسسة الوسيط", fr: "Médiateur du Royaume", en: "Ombudsman of the Kingdom" },
    description: {
      ar: "مؤسسة مستقلة تتلقى شكايات المواطنين ضد الإدارة.",
      fr: "Institution indépendante qui traite les plaintes contre l'administration.",
      en: "Independent institution handling complaints against public administration.",
    },
    icon: "🕊️", link: "https://www.mediateur.ma",
  },
];

// Checked Dec. 2026 against press and helpline directories (L'Economiste, findahelpline,
// ICMEC 2025 report, Le Matin 2025, Medias24 Apr. 2026).
const CONTACTS_CHECKED: T = {
  ar: "تم التحقق من هذه الأرقام في 21 دجنبر 2026 من مصادر عمومية. في حالة الخطر، اتصل بالشرطة (19) أو الدرك (177).",
  fr: "Numéros vérifiés le 21 décembre 2026 auprès de sources publiques. En cas de danger, appelez la police (19) ou la gendarmerie (177).",
  en: "Numbers checked on 21 December 2026 against public sources. In danger, call the police (19) or the gendarmerie (177).",
};
const CONTACTS: { name: T; number: string; icon: string }[] = [
  { name: { ar: "الشرطة", fr: "Police", en: "Police" }, number: "19", icon: "🚔" },
  { name: { ar: "الدرك الملكي", fr: "Gendarmerie royale", en: "Royal Gendarmerie" }, number: "177", icon: "🛡️" },
  { name: { ar: "الوقاية المدنية", fr: "Protection civile (pompiers)", en: "Civil protection (fire)" }, number: "15", icon: "🚒" },
  { name: { ar: "الإسعاف الطبي المستعجل", fr: "SAMU", en: "Medical emergency (SAMU)" }, number: "141", icon: "🚑" },
  { name: { ar: "النساء ضحايا العنف (الاتحاد الوطني لنساء المغرب، 24/24)", fr: "Femmes victimes de violence (UNFM, 24h/24)", en: "Women facing violence (UNFM, 24/7)" }, number: "8350", icon: "📞" },
  { name: { ar: "الأطفال ضحايا العنف (المرصد الوطني لحقوق الطفل)", fr: "Enfants victimes de violence (ONDE)", en: "Children facing violence (ONDE)" }, number: "2511", icon: "👶" },
  { name: { ar: "التبليغ عن الرشوة (النيابة العامة)", fr: "Signaler la corruption (ministère public)", en: "Report bribery (public prosecution)" }, number: "0537 71 88 88", icon: "🔍" },
  { name: { ar: "التبليغ عن الرشوة (هيئة النزاهة)", fr: "Signaler la corruption (INPPLC)", en: "Report corruption (INPPLC)" }, number: "3003", icon: "⚖️" },
];

const S = {
  officialSite: { ar: "الموقع الرسمي", fr: "Site officiel", en: "Official site" },
  someCities: { ar: "من بينها:", fr: "Notamment :", en: "Including:" },
  deadlineTitle: { ar: "حساب الآجال القانونية", fr: "Calculer un délai légal", en: "Calculate a legal deadline" },
  drivingTitle: { ar: "رخصة السياقة والمخالفات", fr: "Permis de conduire et amendes", en: "Driving licence and fines" },
  drivingDesc: { ar: "النقط، الغرامات، وما تفعله بعد مخالفة أو حادثة، مع رقم كل مادة.", fr: "Points, amendes, démarches après une infraction ou un accident, avec chaque article.", en: "Points, fines, and what to do after a ticket or accident, with every article." },
  institutionsTitle: { ar: "البرلمان والحكومة", fr: "Parlement et gouvernement", en: "Parliament and Government" },
  institutionsDesc: { ar: "من يجلس في مجلس النواب، ومن هم أعضاء الحكومة ومهامهم.", fr: "Qui siège à la Chambre des représentants, et qui sont les membres du gouvernement.", en: "Who sits in the House of Representatives, and who the Government members are." },
  deadlineDesc: { ar: "آخر أجل للطعن في الفصل، مدة العدة، تقادم الديون والأجور، مع نص المادة.", fr: "Contester un licenciement, délai de viduité, prescription des dettes et salaires, avec le texte de l'article.", en: "Challenging a dismissal, waiting periods, time limits on debts and wages, with the article text." },
} satisfies Record<string, T>;

const ServicesPage = async () => {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const lang: Lang = locale === "ar" || locale === "fr" || locale === "en" ? locale : "fr";

  return (
    <>
    <Container>
      <div className="section space-y-12">
        {/* Hero */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-green-50 border border-green-200 px-4 py-1.5 text-xs font-semibold text-green-700">
            🏛️ {dict.servicesTitle || "Legal Services"}
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">
            {dict.servicesHeading || "Services Juridiques"}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto">
            {dict.servicesSubtitle || "Courts, lawyers, legal resources, and essential contacts for navigating Moroccan law."}
          </p>
        </div>

        {/* Deadline calculator: the most asked practical question */}
        <Link href="/simulateurs/delais" className="flex items-center gap-4 rounded-2xl border border-teal-200 bg-teal-50 p-4 hover:shadow-md transition-all">
          <span className="text-3xl">⏳</span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-900">{S.deadlineTitle[lang]}</span>
            <span className="block text-xs text-slate-600">{S.deadlineDesc[lang]}</span>
          </span>
        </Link>

        <Link href="/conduite" className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-4 hover:shadow-md transition-all">
          <span className="text-3xl">🚗</span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-900">{S.drivingTitle[lang]}</span>
            <span className="block text-xs text-slate-600">{S.drivingDesc[lang]}</span>
          </span>
        </Link>

        <Link href="/parlement" className="flex items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 hover:shadow-md transition-all">
          <span className="text-3xl">🏛️</span>
          <span className="min-w-0">
            <span className="block text-sm font-bold text-slate-900">{S.institutionsTitle[lang]}</span>
            <span className="block text-xs text-slate-600">{S.institutionsDesc[lang]}</span>
          </span>
        </Link>

        {/* ── Emergency Contacts Strip ── */}
        <section id="contacts" className="scroll-mt-24">
          <h2 className="text-lg font-bold text-slate-900 mb-3 flex items-center gap-2">
            🚨 {dict.emergencyTitle || "Emergency & Legal Contacts"}
          </h2>
          <div className="grid gap-2 grid-cols-2 sm:grid-cols-4">
            {CONTACTS.map((c) => (
              <a key={c.number} href={`tel:${c.number.replace(/\s/g, "")}`} className="card text-center py-3 px-2 space-y-1 hover:border-green-200 transition-colors">
                <span className="text-xl">{c.icon}</span>
                <p className="text-xs font-medium text-slate-700 leading-tight">{c.name[lang]}</p>
                <p className="text-sm font-bold text-green-700 tracking-wide" dir="ltr">{c.number}</p>
              </a>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">{CONTACTS_CHECKED[lang]}</p>
        </section>

        {/* ── Court System ── */}
        <section id="courts" className="space-y-4 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              🏛️ {dict.courtSystemTitle || "Moroccan Court System"}
            </h2>
            <a href="https://www.justice.gov.ma" target="_blank" rel="noopener noreferrer" className="btn-outline text-xs py-1.5 px-4">
              {lang === "ar" ? "موقع وزارة العدل" : lang === "fr" ? "Site du ministère de la Justice" : "Ministry of Justice website"}
            </a>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {COURTS.map((court) => (
              <div key={court.name.fr} className="card space-y-2.5 hover:border-green-200 hover:shadow-md transition-all">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">{court.icon}</span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 leading-tight">{court.name[lang]}</h3>                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{court.description[lang]}</p>
                <div className="flex flex-wrap items-center gap-1">
                  {court.some && <span className="text-[10px] text-slate-500">{S.someCities[lang]}</span>}
                  {court.cities.map((city) => (
                    <span key={city} className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-medium">{CITY[city][lang]}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Court Hierarchy Diagram */}
          <div className="surface bg-slate-50 text-center space-y-2 py-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">{dict.courtHierarchy || "Court Hierarchy"}</p>
            <div className="flex flex-col items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-lg bg-green-600 text-white px-4 py-2 text-sm font-bold shadow-sm">
                🏛️ {COURTS[2].name[lang]}
              </span>
              <span className="text-slate-300">▼</span>
              <span className="inline-flex items-center gap-2 rounded-lg bg-green-500 text-white px-4 py-2 text-sm font-semibold shadow-sm">
                ⚖️ {COURTS[1].name[lang]}
              </span>
              <span className="text-slate-300">▼</span>
              <div className="flex flex-wrap justify-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-lg bg-green-100 text-green-800 px-3 py-1.5 text-xs font-semibold border border-green-200">
                  🏛️ {COURTS[0].name[lang]}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-blue-100 text-blue-800 px-3 py-1.5 text-xs font-semibold border border-blue-200">
                  💼 {COURTS[3].name[lang]}
                </span>
                <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 text-amber-800 px-3 py-1.5 text-xs font-semibold border border-amber-200">
                  📋 {COURTS[4].name[lang]}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Legal Resources ── */}
        <section id="resources" className="space-y-4 scroll-mt-24">
          <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            📚 {dict.resourcesTitle || "Essential Legal Resources"}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {RESOURCES.map((r) => (
              <a
                key={r.link}
                href={r.link}
                target="_blank"
                rel="noopener noreferrer"
                className="card group hover:border-green-200 hover:shadow-md transition-all space-y-2"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{r.icon}</span>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-green-700 transition-colors">{r.title[lang]}</h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{r.description[lang]}</p>
                <div className="flex items-center gap-1 text-xs text-green-700 font-medium" dir="ltr">
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m9.86-2.556a4.5 4.5 0 00-1.242-7.244l-4.5-4.5a4.5 4.5 0 00-6.364 6.364L4.25 8.707" />
                  </svg>
                  {S.officialSite[lang]}
                </div>
              </a>
            ))}
          </div>
        </section>

        {/* ── Document Templates ── */}
        <section id="documents" className="space-y-4 scroll-mt-24">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              📄 {dict.documentsTitle || "Legal Document Templates"}
            </h2>
            <Link href="/services/documents" className="btn-primary text-xs py-1.5 px-4 inline-flex items-center gap-2">
              📝 {dict.documentsBrowse || "Browse & Download Templates"}
              <svg className="w-3.5 h-3.5 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" /></svg>
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {/* Category A: Fillable Forms */}
            <Link href="/services/documents?tab=forms" className="card space-y-2 hover:border-green-200 hover:shadow-md transition-all group p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-100 text-green-700 text-lg">📝</span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-green-700 transition-colors">
                    {dict.categoryFillableForms || "Fillable Forms"}
                  </h3>
                  <span className="text-[10px] bg-green-50 text-green-700 px-1.5 py-0.5 rounded font-semibold">
                    {dict.badgeForm || "Form"} — PDF
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                {dict.fillableFormsBanner || "Fill, preview, and download PDF forms for private agreements. No court filing needed."}
              </p>
            </Link>
            {/* Category B: Procedure Guides */}
            <Link href="/services/documents?tab=guides" className="card space-y-2 hover:border-blue-200 hover:shadow-md transition-all group p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-700 text-lg">📋</span>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-blue-700 transition-colors">
                    {dict.categoryProcedureGuides || "Procedure Guides"}
                  </h3>
                  <span className="text-[10px] bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-semibold">
                    {dict.badgeGuide || "Guide"}
                  </span>
                </div>
              </div>
              <p className="text-xs text-slate-500 leading-relaxed">
                {dict.procedureGuidesBanner || "Prepare documents for court, notary, or administration filing."}
              </p>
            </Link>
          </div>
        </section>

      </div>
    </Container>
    <Footer labels={dict} />
    </>
  );
};

export default ServicesPage;
