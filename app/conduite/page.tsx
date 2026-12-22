import Link from "next/link";
import { buildMetadata } from "../../lib/seo";
import Container from "../../components/Container";
import Footer from "../../components/Footer";
import { getDictionary, getLocale } from "../../lib/i18n";

// Driving licence, points and traffic fines.
// Every legal figure below was read in the official consolidated Arabic text of
// law 52-05 (Code de la route) as amended by law 116.14, published on adala.justice.gov.ma.
// Figures that are NOT in that law (theory test pass mark, driving school prices) are
// labelled as such on the page.

type Lang = "ar" | "fr" | "en";
type T = [string, string, string];
const I: Record<Lang, 0 | 1 | 2> = { ar: 0, fr: 1, en: 2 };

const OFFICIAL_PDF =
  "https://adala.justice.gov.ma/api/uploads/2024/02/07/%D9%85%D8%AF%D9%88%D9%86%D8%A9%20%D8%A7%D9%84%D8%B3%D9%8A%D8%B1%20%D8%B9%D9%84%D9%89%20%D8%A7%D9%84%D8%B7%D8%B1%D9%82_compressed%20(1)-1707298759783.pdf";

const art = (n: string): T => [`المادة ${n}`, `art. ${n}`, `art. ${n}`];

const S: Record<string, T> = {
  metaTitle: ["رخصة السياقة والنقط والمخالفات", "Permis de conduire, points et amendes", "Driving licence, points and fines"],
  metaDesc: [
    "كل ما يجب معرفته عن رخصة السياقة بالنقط والغرامات وما يجب فعله بعد مخالفة أو حادثة، وفق مدونة السير 52.05.",
    "Permis à points, amendes et démarches après une infraction ou un accident, selon le Code de la route (loi 52-05).",
    "Points licence, fines and what to do after a ticket or an accident, under Morocco's Road Code (law 52-05).",
  ],
  badge: ["🚗 السياقة والطريق", "🚗 Conduite et route", "🚗 Driving and the road"],
  title: ["رخصة السياقة والمخالفات", "Permis de conduire et infractions", "Driving licence and offences"],
  subtitle: [
    "النقط، الغرامات، وما يجب فعله بعد مخالفة أو حادثة. ملخص مبسط لمدونة السير مع رقم كل مادة.",
    "Points, amendes et démarches après une infraction ou un accident. Résumé simple du Code de la route, avec chaque article.",
    "Points, fines and what to do after a ticket or an accident. A plain summary of the Road Code, with every article.",
  ],
  navLicence: ["الحصول على الرخصة", "Obtenir le permis", "Getting a licence"],
  navPoints: ["النقط", "Les points", "Points"],
  navFines: ["الغرامات", "Les amendes", "Fines"],
  navSerious: ["الجنح الخطيرة", "Délits graves", "Serious offences"],
  navTicket: ["بعد مخالفة", "Après une amende", "After a ticket"],
  navAccident: ["بعد حادثة", "Après un accident", "After an accident"],
  navSchools: ["مدارس تعليم السياقة", "Auto-écoles", "Driving schools"],
  schoolsSoon: ["قريبا", "Bientôt", "Coming soon"],
  schoolsBody: [
    "دليل لمدارس تعليم السياقة حسب المدينة: العنوان، الهاتف، وأنواع الرخص. نعمل عليه حاليا.",
    "Un annuaire des auto-écoles par ville : adresse, téléphone et catégories de permis. Il est en préparation.",
    "A directory of driving schools by city: address, phone and licence categories. We are working on it.",
  ],
  schoolsTip: [
    "في انتظار ذلك: اطلب من المدرسة أن تريك رخصة الاستغلال الخاصة بها، واتفق كتابيا على الثمن وعدد الحصص قبل الأداء.",
    "En attendant : demandez à l'auto-école son autorisation d'exploitation, et mettez le prix et le nombre de séances par écrit avant de payer.",
    "Meanwhile: ask the school to show its operating licence, and get the price and number of lessons in writing before paying.",
  ],
  notInLaw: ["ليس في مدونة السير", "Hors Code de la route", "Not in the Road Code"],
  source: ["المصدر", "Source", "Source"],
};

const STATS: { value: string; label: T; ref: T; color: string }[] = [
  { value: "20", label: ["نقطة للرخصة الجديدة، لمدة سنتين اختباريتين", "points pour un nouveau permis, pendant 2 ans de période probatoire", "points on a new licence, for a 2-year probation"], ref: art("23"), color: "from-amber-400 to-orange-500" },
  { value: "30", label: ["نقطة بعد انتهاء الفترة الاختبارية", "points après la période probatoire", "points after probation"], ref: art("27"), color: "from-emerald-400 to-green-600" },
  { value: "3", label: ["سنوات بدون مخالفة تعيد لك الرصيد كاملا", "ans sans infraction rendent le capital complet", "years without an offence restore your full balance"], ref: art("35"), color: "from-sky-400 to-blue-600" },
];

const LICENCE: { icon: string; title: T; body: T; ref?: T; outside?: boolean }[] = [
  {
    icon: "🎓",
    title: ["الفترة الاختبارية", "La période probatoire", "Probation period"],
    body: [
      "كل من حصل على رخصة من صنف A1 أو A أو B يخضع لفترة اختبارية مدتها سنتان، برصيد 20 نقطة. إذا فقد كل النقط خلالها تلغى الرخصة.",
      "Tout nouveau titulaire d'un permis A1, A ou B passe 2 ans en période probatoire avec 20 points. S'il perd tous ses points, le permis est annulé.",
      "Every new A1, A or B licence holder goes through a 2-year probation with 20 points. Losing all of them cancels the licence.",
    ],
    ref: ["المادتان 23 و24", "art. 23 et 24", "arts. 23 and 24"],
  },
  {
    icon: "📝",
    title: ["الامتحان النظري", "L'examen théorique", "Theory test"],
    body: [
      "40 سؤالا، وتحتاج 32 جوابا صحيحا على الأقل للنجاح. هذا الرقم تحدده الإدارة (نارسا) وليس مدونة السير، وقد يتغير.",
      "40 questions, il faut au moins 32 bonnes réponses. Ce seuil est fixé par l'administration (NARSA), pas par le Code de la route, et peut changer.",
      "40 questions, and you need at least 32 right answers. This is set by the administration (NARSA), not by the Road Code, and may change.",
    ],
    outside: true,
  },
  {
    icon: "💰",
    title: ["ثمن مدرسة السياقة", "Prix de l'auto-école", "Driving school price"],
    body: [
      "الثمن حر ويختلف حسب المدينة والمدرسة. في السوق يتراوح غالبا بين 2.000 و4.500 درهم لرخصة B. هذا تقدير وليس ثمنا رسميا، فاطلب ثمنا مكتوبا قبل التسجيل.",
      "Le prix est libre et varie selon la ville et l'école : souvent entre 2 000 et 4 500 DH pour le permis B. C'est une estimation, pas un tarif officiel : demandez un prix écrit avant de vous inscrire.",
      "Prices are free and vary by city and school, often 2,000 to 4,500 DH for a B licence. This is an estimate, not an official rate, so ask for a written price before signing up.",
    ],
    outside: true,
  },
];

const POINTS: { icon: string; text: T; ref: T }[] = [
  {
    icon: "➖",
    text: [
      "تخصم النقط بقوة القانون عندما تؤدي الغرامة التصالحية أو تدان بحكم نهائي. أداء الغرامة يعد اعترافا بالمخالفة.",
      "Les points sont retirés d'office quand vous payez l'amende transactionnelle ou êtes condamné définitivement. Payer l'amende vaut reconnaissance de l'infraction.",
      "Points are removed automatically when you pay the settlement fine or receive a final conviction. Paying the fine counts as admitting the offence.",
    ],
    ref: ["المادتان 22 و28", "art. 22 et 28", "arts. 22 and 28"],
  },
  {
    icon: "⚠️",
    text: [
      "إذا فقدت أكثر من ثلثي نقطك خلال الفترة الاختبارية، يجب عليك متابعة دورة في التربية على السلامة الطرقية.",
      "Si vous perdez plus des deux tiers de vos points pendant la période probatoire, un stage de sensibilisation à la sécurité routière est obligatoire.",
      "If you lose more than two thirds of your points during probation, a road safety course becomes mandatory.",
    ],
    ref: art("26"),
  },
  {
    icon: "➕",
    text: [
      "يمكن استرجاع 4 نقط بمتابعة دورة في التربية على السلامة الطرقية، مرة واحدة، دون تجاوز الحد الأقصى.",
      "Vous pouvez récupérer 4 points en suivant un stage de sécurité routière, une fois, sans dépasser le maximum.",
      "You can win back 4 points by taking a road safety course, once, without going over the maximum.",
    ],
    ref: ["المادتان 33 و35", "art. 33 et 35", "arts. 33 and 35"],
  },
  {
    icon: "⏳",
    text: [
      "بدون مخالفة جديدة: بعد سنة تسترجع 4 نقط. بعد سنتين، إذا كان رصيدك أقل من 8، يرفع إلى 12. بعد 3 سنوات يعود رصيدك كاملا (30).",
      "Sans nouvelle infraction : après 1 an, +4 points. Après 2 ans, un solde inférieur à 8 remonte à 12. Après 3 ans, le capital complet (30) revient.",
      "With no new offence: after 1 year you get 4 points back. After 2 years, a balance under 8 goes up to 12. After 3 years your full 30 points return.",
    ],
    ref: art("35"),
  },
  {
    icon: "🚫",
    text: [
      "إذا فقدت كل النقط بعد الفترة الاختبارية، لا يمكنك إعادة الامتحان إلا بعد 6 أشهر ومتابعة دورة على نفقتك. تصبح المدة سنتين إذا تكرر ذلك داخل 5 سنوات.",
      "Si vous perdez tous vos points après la période probatoire, vous ne pouvez repasser l'examen qu'après 6 mois et un stage à vos frais. Ce délai passe à 2 ans si cela se répète dans les 5 ans.",
      "If you lose all your points after probation, you can only retake the test after 6 months and a course at your own cost. That becomes 2 years if it happens again within 5 years.",
    ],
    ref: art("34"),
  },
];

const POINT_EXAMPLES: { offence: T; points: number }[] = [
  { offence: ["السياقة تحت تأثير الكحول أو المخدرات، أو رفض الفحص", "Conduite sous l'effet de l'alcool ou de stupéfiants, ou refus du contrôle", "Driving under alcohol or drugs, or refusing the test"], points: 6 },
  { offence: ["رفض الامتثال لأمر التوقف", "Refus d'obtempérer à l'ordre de s'arrêter", "Refusing an order to stop"], points: 2 },
  { offence: ["عدم وضع حزام السلامة", "Non-port de la ceinture de sécurité", "Not wearing a seatbelt"], points: 1 },
  { offence: ["استعمال الهاتف باليد أثناء السياقة", "Téléphone tenu en main en conduisant", "Using a hand-held phone while driving"], points: 1 },
];

const FINE_CLASSES: { label: T; range: string; ref: T; tone: string; examples: T[] }[] = [
  {
    label: ["الدرجة الأولى", "1re classe", "1st class"],
    range: "700 – 1.400",
    ref: art("184"),
    tone: "border-red-200 bg-red-50 text-red-700",
    examples: [
      ["تجاوز السرعة القصوى بـ 30 إلى أقل من 50 كلم/س", "Excès de vitesse de 30 à moins de 50 km/h", "Speeding by 30 to under 50 km/h"],
      ["عدم احترام الوقوف عند علامة قف أو الضوء الأحمر", "Non-respect du stop ou du feu rouge", "Running a stop sign or red light"],
      ["قطع الخط المتصل", "Franchissement d'une ligne continue", "Crossing a solid line"],
      ["السير في الاتجاه الممنوع", "Circulation en sens interdit", "Driving the wrong way"],
      ["التجاوز المعيب", "Dépassement dangereux", "Unsafe overtaking"],
      ["عدم الخضوع للفحص التقني", "Défaut de contrôle technique", "No technical inspection"],
    ],
  },
  {
    label: ["الدرجة الثانية", "2e classe", "2nd class"],
    range: "500 – 1.000",
    ref: art("185"),
    tone: "border-amber-200 bg-amber-50 text-amber-700",
    examples: [
      ["تجاوز السرعة القصوى بـ 20 إلى أقل من 30 كلم/س", "Excès de vitesse de 20 à moins de 30 km/h", "Speeding by 20 to under 30 km/h"],
      ["عدم احترام حق الأسبقية", "Non-respect de la priorité", "Failing to give way"],
      ["الهاتف باليد أثناء السياقة", "Téléphone tenu en main", "Hand-held phone"],
      ["عدم وضع حزام السلامة (السائق أو الراكب)", "Ceinture non attachée (conducteur ou passager)", "No seatbelt (driver or passenger)"],
      ["طفل أقل من 10 سنوات في المقعد الأمامي", "Enfant de moins de 10 ans à l'avant", "Child under 10 in the front seat"],
      ["عدم احترام أسبقية الراجلين", "Non-respect de la priorité des piétons", "Not giving way to pedestrians"],
      ["الوقوف على الرصيف أو ممر الراجلين", "Stationnement sur le trottoir ou le passage piéton", "Parking on the pavement or a crossing"],
    ],
  },
  {
    label: ["الدرجة الثالثة", "3e classe", "3rd class"],
    range: "300 – 600",
    ref: art("186"),
    tone: "border-sky-200 bg-sky-50 text-sky-700",
    examples: [
      ["مخالفات أخرى لقواعد السير تحددها المادة 186", "Autres infractions aux règles de circulation visées à l'article 186", "Other traffic rule breaches listed in article 186"],
    ],
  },
];

const SETTLEMENT: { label: T; now: number; days15: number; normal: number }[] = [
  { label: ["الدرجة الأولى", "1re classe", "1st class"], now: 400, days15: 500, normal: 700 },
  { label: ["الدرجة الثانية", "2e classe", "2nd class"], now: 300, days15: 350, normal: 500 },
  { label: ["الدرجة الثالثة", "3e classe", "3rd class"], now: 150, days15: 200, normal: 300 },
];

const SERIOUS: { icon: string; title: T; body: T; ref: T }[] = [
  {
    icon: "🍷",
    title: ["السياقة في حالة سكر أو تحت تأثير المخدرات", "Conduite en état d'ivresse ou sous stupéfiants", "Drunk or drugged driving"],
    body: [
      "الحبس من 6 أشهر إلى سنة وغرامة من 5.000 إلى 10.000 درهم أو إحداهما، وتوقيف الرخصة من 6 أشهر إلى سنة. تضاعف العقوبة في حالة العود داخل 5 سنوات. نفس العقوبة لمن يرفض الفحص.",
      "6 mois à 1 an de prison et 5 000 à 10 000 DH d'amende, ou l'une des deux, plus 6 mois à 1 an de suspension du permis. Doublé en cas de récidive dans les 5 ans. Même peine pour le refus du contrôle.",
      "6 months to 1 year in prison and a 5,000–10,000 DH fine, or one of them, plus a 6-month to 1-year licence suspension. Doubled for a repeat within 5 years. Same penalty for refusing the test.",
    ],
    ref: art("183"),
  },
  {
    icon: "🏃",
    title: ["الفرار بعد حادثة", "Délit de fuite après un accident", "Leaving the scene of an accident"],
    body: [
      "السائق الذي تسبب في حادثة ولم يتوقف أو حاول التملص من المسؤولية: الحبس من شهر إلى 6 أشهر وغرامة من 2.000 إلى 10.000 درهم أو إحداهما، وتوقيف الرخصة من سنة إلى سنتين.",
      "Le conducteur qui cause un accident et ne s'arrête pas ou tente d'échapper à sa responsabilité : 1 à 6 mois de prison et 2 000 à 10 000 DH, ou l'une des deux, plus 1 à 2 ans de suspension du permis.",
      "A driver who causes an accident and doesn't stop, or tries to escape responsibility: 1 to 6 months in prison and a 2,000–10,000 DH fine, or one of them, plus a 1 to 2-year licence suspension.",
    ],
    ref: art("182"),
  },
  {
    icon: "✋",
    title: ["رفض الامتثال لأمر التوقف", "Refus d'obtempérer", "Refusing to stop"],
    body: [
      "غرامة من 1.200 إلى 2.000 درهم لمن يرفض عمدا التوقف بأمر من عون مختص يحمل شارة ظاهرة.",
      "Amende de 1 200 à 2 000 DH pour qui refuse volontairement de s'arrêter sur ordre d'un agent identifiable.",
      "A 1,200–2,000 DH fine for deliberately refusing to stop when ordered by an identifiable officer.",
    ],
    ref: art("181"),
  },
];

const AFTER_TICKET: { title: T; body: T; ref: T }[] = [
  {
    title: ["اعرف ما يعنيه الأداء", "Sachez ce que vaut le paiement", "Know what paying means"],
    body: [
      "أداء الغرامة التصالحية يعد اعترافا بالمخالفة، وتخصم النقط المقابلة لها من رخصتك.",
      "Payer l'amende transactionnelle vaut reconnaissance de l'infraction, et les points correspondants sont retirés.",
      "Paying the settlement fine counts as admitting the offence, and the matching points are removed from your licence.",
    ],
    ref: art("28"),
  },
  {
    title: ["أد بسرعة لتؤدي أقل", "Payez vite pour payer moins", "Pay early to pay less"],
    body: [
      "الأداء الفوري أو داخل 24 ساعة يعطي أقل مبلغ، ثم داخل 15 يوما. يمكن الأداء للعون مباشرة، أو داخل 30 يوما في أماكن الأداء التي تحددها الإدارة.",
      "Le paiement immédiat ou sous 24 h donne le montant le plus bas, puis sous 15 jours. On peut payer à l'agent, ou sous 30 jours aux points de paiement fixés par l'administration.",
      "Paying on the spot or within 24 hours costs least, then within 15 days. You can pay the officer directly, or within 30 days at the payment points set by the administration.",
    ],
    ref: ["المادتان 219 و221", "art. 219 et 221", "arts. 219 and 221"],
  },
  {
    title: ["متى لا يمكن الأداء التصالحي", "Quand la transaction est exclue", "When you can't settle"],
    body: [
      "في حالة العود بالنسبة لمخالفات الدرجة الأولى، أو إذا كانت المخالفة مرتبطة بجنحة، أو إذا كانت ضمن عدة مخالفات من بينها واحدة لا تقبل المصالحة.",
      "En cas de récidive pour une infraction de 1re classe, si l'infraction accompagne un délit, ou si elle fait partie de plusieurs infractions dont une ne peut être transigée.",
      "For a repeat 1st-class offence, when the offence comes with a criminal offence, or when it is one of several offences and one of them cannot be settled.",
    ],
    ref: art("219"),
  },
  {
    title: ["تابع رسائل الإدارة", "Surveillez les courriers", "Watch for letters"],
    body: [
      "تتوصل برسالة مضمونة عند أول خصم للنقط، وعند كل خصم يفقدك نصف رصيدك أو أكثر. إذا فقدت كل النقط، يجب تسليم الرخصة داخل شهر من التوصل بالرسالة.",
      "Vous recevez une lettre recommandée au premier retrait de points et à chaque retrait qui vous fait perdre la moitié du capital ou plus. Si vous perdez tous vos points, le permis doit être rendu dans le mois suivant la lettre.",
      "You get a registered letter at the first points deduction and at every deduction that costs you half your balance or more. If you lose all your points, you must hand in the licence within a month of the letter.",
    ],
    ref: ["المادتان 30 و32", "art. 30 et 32", "arts. 30 and 32"],
  },
];

const AFTER_ACCIDENT: { title: T; body: T; ref?: T }[] = [
  {
    title: ["توقف دائما", "Arrêtez-vous toujours", "Always stop"],
    body: [
      "عدم التوقف بعد حادثة، أو تغيير حالة مكانها، جنحة يعاقب عليها بالحبس وتوقيف الرخصة.",
      "Ne pas s'arrêter après un accident, ou modifier les lieux, est un délit puni de prison et de suspension du permis.",
      "Not stopping after an accident, or changing the scene, is a criminal offence punished by prison and licence suspension.",
    ],
    ref: art("182"),
  },
  {
    title: ["اطلب المساعدة", "Appelez les secours", "Call for help"],
    body: [
      "الشرطة 19، الدرك الملكي 177 خارج المدن، الوقاية المدنية 15، الإسعاف 141.",
      "Police 19, Gendarmerie royale 177 hors des villes, Protection civile 15, SAMU 141.",
      "Police 19, Royal Gendarmerie 177 outside towns, Civil protection 15, ambulance 141.",
    ],
  },
  {
    title: ["احتفظ بالوثائق", "Gardez vos documents", "Keep your documents"],
    body: [
      "رخصة السياقة وشهادة التسجيل وشهادة التأمين يجب أن تكون معك. عدم الإدلاء بها يؤدي إلى توقيف المركبة.",
      "Permis, carte grise et attestation d'assurance doivent être sur vous. Ne pas les présenter entraîne l'immobilisation du véhicule.",
      "Keep your licence, registration and insurance certificate with you. Not showing them gets the vehicle immobilised.",
    ],
    ref: art("103"),
  },
];

export async function generateMetadata() {
  const locale = await getLocale();
  const i = I[(["ar", "fr", "en"].includes(locale) ? locale : "fr") as Lang];
  return buildMetadata({ path: "/conduite", title: S.metaTitle[i], description: S.metaDesc[i] });
}

function Ref({ r, i }: { r: T; i: 0 | 1 | 2 }) {
  return (
    <span className="inline-block rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600">
      {r[i]}
    </span>
  );
}

function SectionTitle({ id, icon, children }: { id: string; icon: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="scroll-mt-24 text-xl font-bold text-slate-900 flex items-center gap-2">
      <span className="text-2xl">{icon}</span>
      {children}
    </h2>
  );
}

export default async function DrivingPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const lang: Lang = locale === "ar" || locale === "fr" || locale === "en" ? locale : "fr";
  const i = I[lang];
  const dh = ["درهم", "DH", "DH"][i];

  const nav: [string, T][] = [
    ["licence", S.navLicence],
    ["points", S.navPoints],
    ["amendes", S.navFines],
    ["delits", S.navSerious],
    ["apres-amende", S.navTicket],
    ["accident", S.navAccident],
    ["auto-ecoles", S.navSchools],
  ];

  return (
    <>
      <Container>
        <div className="section space-y-12">
          {/* Hero */}
          <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-green-600 via-emerald-600 to-teal-700 p-6 sm:p-10 text-white shadow-lg">
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">{S.badge[i]}</span>
            <h1 className="mt-3 text-3xl sm:text-4xl font-bold">{S.title[i]}</h1>
            <p className="mt-2 max-w-2xl text-sm sm:text-base text-white/90">{S.subtitle[i]}</p>
            <div className="mt-6 grid grid-cols-3 gap-2 sm:gap-3">
              {STATS.map((s) => (
                <div key={s.value} className="rounded-2xl bg-white p-3 sm:p-4 text-slate-800 shadow-sm">
                  <div className={`bg-gradient-to-br ${s.color} bg-clip-text text-3xl sm:text-4xl font-extrabold text-transparent`}>{s.value}</div>
                  <p className="mt-1 text-[11px] sm:text-xs leading-snug text-slate-600">{s.label[i]}</p>
                  <div className="mt-2"><Ref r={s.ref} i={i} /></div>
                </div>
              ))}
            </div>
          </div>

          {/* Quick navigation */}
          <nav className="-mt-6 flex gap-2 overflow-x-auto pb-1">
            {nav.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="shrink-0 rounded-full border border-green-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-50">
                {label[i]}
              </a>
            ))}
          </nav>

          {/* Getting a licence */}
          <section className="space-y-4">
            <SectionTitle id="licence" icon="🪪">{S.navLicence[i]}</SectionTitle>
            <div className="grid gap-3 md:grid-cols-3">
              {LICENCE.map((c) => (
                <div key={c.icon} className="card space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{c.icon}</span>
                    <h3 className="text-sm font-bold text-slate-900">{c.title[i]}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">{c.body[i]}</p>
                  {c.ref ? <Ref r={c.ref} i={i} /> : (
                    <span className="inline-block rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-semibold text-amber-800">{S.notInLaw[i]}</span>
                  )}
                </div>
              ))}
            </div>
          </section>

          {/* Points */}
          <section className="space-y-4">
            <SectionTitle id="points" icon="🎯">{S.navPoints[i]}</SectionTitle>
            <div className="grid gap-3 md:grid-cols-2">
              {POINTS.map((p) => (
                <div key={p.icon} className="card flex gap-3">
                  <span className="text-2xl">{p.icon}</span>
                  <div className="space-y-2">
                    <p className="text-sm leading-relaxed text-slate-700">{p.text[i]}</p>
                    <Ref r={p.ref} i={i} />
                  </div>
                </div>
              ))}
            </div>
            <div className="surface space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                {["أمثلة على النقط المخصومة", "Exemples de points retirés", "Examples of points removed"][i]}
              </h3>
              <ul className="divide-y divide-slate-100">
                {POINT_EXAMPLES.map((e) => (
                  <li key={e.offence[1]} className="flex items-center justify-between gap-3 py-2">
                    <span className="text-sm text-slate-700">{e.offence[i]}</span>
                    <span className="shrink-0 rounded-full bg-red-100 px-2.5 py-0.5 text-sm font-bold text-red-700" dir="ltr">−{e.points}</span>
                  </li>
                ))}
              </ul>
              <p className="text-xs text-slate-500">
                {[
                  "مخالفات أخرى تخصم نقطا أيضا؛ اللائحة الكاملة في المادة 99. إذا ارتكبت عدة مخالفات في وقت واحد، لا يخصم أكثر من 8 نقط (المادة 100).",
                  "D'autres infractions retirent aussi des points ; la liste complète est à l'article 99. Pour plusieurs contraventions commises en même temps, 8 points au plus sont retirés (art. 100).",
                  "Other offences also cost points; the full list is in article 99. For several minor offences at once, at most 8 points are removed (art. 100).",
                ][i]}
              </p>
            </div>
          </section>

          {/* Fines */}
          <section className="space-y-4">
            <SectionTitle id="amendes" icon="💸">{S.navFines[i]}</SectionTitle>
            <div className="grid gap-3 md:grid-cols-3">
              {FINE_CLASSES.map((c) => (
                <div key={c.label[1]} className="card space-y-3">
                  <div className={`rounded-xl border px-3 py-2 ${c.tone}`}>
                    <div className="text-xs font-semibold">{c.label[i]}</div>
                    <div className="text-xl font-extrabold" dir="ltr">{c.range} <span className="text-sm font-semibold">{dh}</span></div>
                  </div>
                  <ul className="space-y-1.5">
                    {c.examples.map((e) => (
                      <li key={e[1]} className="flex gap-2 text-sm text-slate-700"><span className="text-slate-400">•</span>{e[i]}</li>
                    ))}
                  </ul>
                  <Ref r={c.ref} i={i} />
                </div>
              ))}
            </div>

            <div className="surface space-y-3">
              <h3 className="text-sm font-bold text-slate-900">
                {["كم تؤدي فعلا؟ الغرامة التصالحية", "Combien payer vraiment ? L'amende transactionnelle", "What you actually pay: the settlement fine"][i]}
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[11px] sm:text-xs text-slate-500 align-bottom">
                      <th className="py-2 text-start font-semibold"></th>
                      <th className="py-2 text-center font-semibold">{["فورا أو داخل 24 ساعة", "Immédiat ou sous 24 h", "On the spot or within 24h"][i]}</th>
                      <th className="py-2 text-center font-semibold">{["داخل 15 يوما", "Sous 15 jours", "Within 15 days"][i]}</th>
                      <th className="py-2 text-center font-semibold">{["المبلغ العادي", "Montant normal", "Standard amount"][i]}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {SETTLEMENT.map((r) => (
                      <tr key={r.label[1]}>
                        <td className="py-2 font-semibold text-slate-800">{r.label[i]}</td>
                        <td className="py-2 text-center"><span className="rounded-full bg-green-100 px-2.5 py-0.5 font-bold text-green-700">{r.now}</span></td>
                        <td className="py-2 text-center font-semibold text-slate-700">{r.days15}</td>
                        <td className="py-2 text-center text-slate-500">{r.normal}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-500">
                {[
                  "المبالغ بالدرهم. لا يمكن الأداء التصالحي في بعض الحالات (انظر أسفله).",
                  "Montants en dirhams. La transaction est exclue dans certains cas (voir plus bas).",
                  "Amounts in dirhams. Settlement isn't possible in some cases (see below).",
                ][i]}{" "}
                <Ref r={art("219")} i={i} />
              </p>
            </div>
          </section>

          {/* Serious offences */}
          <section className="space-y-4">
            <SectionTitle id="delits" icon="⛔">{S.navSerious[i]}</SectionTitle>
            <div className="grid gap-3 md:grid-cols-3">
              {SERIOUS.map((s) => (
                <div key={s.icon} className="card space-y-2 border-red-100">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">{s.icon}</span>
                    <h3 className="text-sm font-bold text-slate-900">{s.title[i]}</h3>
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600">{s.body[i]}</p>
                  <Ref r={s.ref} i={i} />
                </div>
              ))}
            </div>
          </section>

          {/* After a ticket */}
          <section className="space-y-4">
            <SectionTitle id="apres-amende" icon="🧾">{S.navTicket[i]}</SectionTitle>
            <ol className="space-y-3">
              {AFTER_TICKET.map((s, n) => (
                <li key={s.title[1]} className="card flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-green-600 text-sm font-bold text-white">{n + 1}</span>
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-bold text-slate-900">{s.title[i]}</h3>
                    <p className="text-sm leading-relaxed text-slate-600">{s.body[i]}</p>
                    <Ref r={s.ref} i={i} />
                  </div>
                </li>
              ))}
            </ol>
          </section>

          {/* After an accident */}
          <section className="space-y-4">
            <SectionTitle id="accident" icon="🚑">{S.navAccident[i]}</SectionTitle>
            <div className="grid gap-3 md:grid-cols-3">
              {AFTER_ACCIDENT.map((s) => (
                <div key={s.title[1]} className="card space-y-2">
                  <h3 className="text-sm font-bold text-slate-900">{s.title[i]}</h3>
                  <p className="text-sm leading-relaxed text-slate-600">{s.body[i]}</p>
                  {s.ref && <Ref r={s.ref} i={i} />}
                </div>
              ))}
            </div>
            <Link href="/services#contacts" className="inline-flex text-sm font-semibold text-green-700 hover:underline">
              {["كل أرقام الطوارئ ←", "Tous les numéros d'urgence →", "All emergency numbers →"][i]}
            </Link>
          </section>

          {/* Driving schools: placeholder for the coming directory */}
          <section className="space-y-4">
            <SectionTitle id="auto-ecoles" icon="🏫">{S.navSchools[i]}</SectionTitle>
            <div className="rounded-2xl border-2 border-dashed border-amber-300 bg-amber-50 p-5 space-y-2">
              <span className="inline-flex rounded-full bg-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-800">{S.schoolsSoon[i]}</span>
              <p className="text-sm leading-relaxed text-slate-700">{S.schoolsBody[i]}</p>
              <p className="text-xs leading-relaxed text-slate-600">💡 {S.schoolsTip[i]}</p>
            </div>
          </section>

          {/* Source and disclaimer */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-600 space-y-2">
            <p>
              <strong>{S.source[i]}:</strong>{" "}
              {[
                "القانون رقم 52.05 المتعلق بمدونة السير على الطرق، كما تم تغييره وتتميمه بالقانون رقم 116.14 (النسخة المحينة المنشورة على بوابة عدالة).",
                "Loi n° 52-05 portant Code de la route, modifiée et complétée par la loi n° 116-14 (version consolidée publiée sur le portail Adala).",
                "Law 52-05 on the Road Code, as amended by law 116-14 (consolidated version published on the Adala portal).",
              ][i]}{" "}
              <a href={OFFICIAL_PDF} target="_blank" rel="noopener noreferrer" className="font-semibold text-green-700 hover:underline">
                {["النص الرسمي (PDF)", "Texte officiel (PDF)", "Official text (PDF)"][i]}
              </a>
            </p>
            <p>
              {[
                "هذه الصفحة ملخص إعلامي وليست استشارة قانونية. في حالة نزاع، يرجع إلى النص الرسمي أو إلى محام.",
                "Cette page est un résumé informatif, pas un conseil juridique. En cas de litige, référez-vous au texte officiel ou à un avocat.",
                "This page is an information summary, not legal advice. In a dispute, rely on the official text or a lawyer.",
              ][i]}
            </p>
          </div>
        </div>
      </Container>
      <Footer labels={dict} />
    </>
  );
}
