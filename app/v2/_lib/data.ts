/**
 * Static sample content for the /v2 test section.
 * No database reads or writes. Replace with Prisma queries when /v2 is adopted.
 * Items marked TODO(verify) must be checked against the official text before launch.
 */
import type { IconName } from "../_components/Icon";

export type Tone = "emerald" | "saffron" | "clay" | "blue" | "violet" | "slate";

export const tones: Record<Tone, { soft: string; ink: string; text: string }> = {
  emerald: { soft: "bg-[#E3F1EB]", ink: "text-[#0A6B4F]", text: "text-[#064A37]" },
  saffron: { soft: "bg-[#FBF1D9]", ink: "text-[#A8740A]", text: "text-[#6A4A06]" },
  clay: { soft: "bg-[#F8E5DC]", ink: "text-[#C4532D]", text: "text-[#7A2E14]" },
  blue: { soft: "bg-[#E2ECF8]", ink: "text-[#1F5FA8]", text: "text-[#163F73]" },
  violet: { soft: "bg-[#ECE6F6]", ink: "text-[#6B4FA8]", text: "text-[#45307A]" },
  slate: { soft: "bg-[#E6EEF0]", ink: "text-[#2D5560]", text: "text-[#1F3D45]" },
};

export type Situation = {
  slug: string;
  title: string;
  intro: string;
  icon: IconName;
  tone: Tone;
  tools: string[]; // tool slugs
  guides: string[]; // guide slugs
  articles: { code: string; article: string; label: string }[];
  /** Everyday words people type, incl. Darija, used by search. */
  keywords: string[];
};

export const situations: Situation[] = [
  {
    slug: "perte-emploi",
    title: "فقدت عملي",
    intro: "الفصل، الاستقالة، نهاية العقد: حقوقك وما يجب فعله بسرعة.",
    icon: "briefcase",
    tone: "emerald",
    tools: ["indemnite-licenciement"],
    guides: ["licenciement"],
    articles: [
      { code: "code-travail", article: "article-53", label: "المادة 53: تعويض الفصل" },
    ],
    keywords: ["طردوني", "طرد", "الخدمة", "فصل", "licenciement", "renvoyé", "chômage"],
  },
  {
    slug: "heritage",
    title: "وفاة وإرث",
    intro: "كيف تُقسم التركة، الوثائق، ومن يرث.",
    icon: "family",
    tone: "violet",
    tools: [],
    guides: [],
    articles: [],
    keywords: ["ورث", "الورث", "تركة", "héritage", "succession"],
  },
  {
    slug: "logement",
    title: "الكراء والسكن",
    intro: "زيادة الكراء، الضمانة، الإفراغ.",
    icon: "key",
    tone: "saffron",
    tools: [],
    guides: [],
    articles: [],
    keywords: ["كرا", "الكراء", "مول الدار", "loyer", "bail"],
  },
  {
    slug: "famille",
    title: "الزواج والطلاق",
    intro: "الزواج، الطلاق، النفقة والحضانة.",
    icon: "heart",
    tone: "clay",
    tools: [],
    guides: [],
    articles: [{ code: "code-famille", article: "article-4", label: "المادة 4: تعريف الزواج" }],
    keywords: ["زواج", "طلاق", "نفقة", "mariage", "divorce"],
  },
  {
    slug: "conduite",
    title: "السياقة والمخالفات",
    intro: "الرخصة، النقط، المخالفات والحوادث.",
    icon: "car",
    tone: "blue",
    tools: [],
    guides: [],
    articles: [],
    keywords: ["رادار", "بيرمي", "مخالفة", "permis", "amende"],
  },
  {
    slug: "immobilier",
    title: "شراء عقار",
    intro: "مصاريف التسجيل والتحفيظ، والوثائق.",
    icon: "home",
    tone: "slate",
    tools: [],
    guides: [],
    articles: [],
    keywords: ["شقة", "دار", "عقار", "achat", "immobilier"],
  },
];

export type Tool = { slug: string; title: string; minutes: number; tone: Tone; ready: boolean };

export const tools: Tool[] = [
  { slug: "salaire-net", title: "الأجر الصافي 2026", minutes: 1, tone: "saffron", ready: false },
  { slug: "indemnite-licenciement", title: "تعويض الفصل", minutes: 1, tone: "emerald", ready: true },
  { slug: "heritage", title: "تقدير الإرث", minutes: 2, tone: "violet", ready: false },
  { slug: "augmentation-loyer", title: "زيادة الكراء", minutes: 1, tone: "blue", ready: false },
  { slug: "conges-payes", title: "العطلة السنوية", minutes: 1, tone: "clay", ready: false },
];

export type GuideStep = { title: string; body: string; cite?: string; kind?: "tool" | "deadline" | "checklist"; items?: string[] };

export type Guide = {
  slug: string;
  title: string;
  minutes: number;
  source: string;
  reviewed: string;
  summary: string[];
  steps: GuideStep[];
  faq: { q: string; a: string }[];
};

export const guides: Guide[] = [
  {
    slug: "licenciement",
    title: "طُردت من عملك؟ 5 خطوات تحمي حقوقك",
    minutes: 6,
    source: "مدونة الشغل",
    reviewed: "دجنبر 2026", // sample date
    summary: [
      "اطلب قرار الفصل مكتوباً واحتفظ به.",
      "قد يحق لك تعويض عن الفصل، وتعويض عن الضرر إذا كان الفصل تعسفياً.",
      "لديك 90 يوماً من تاريخ توصلك بالقرار لرفع دعوى.",
    ],
    // TODO(verify): article numbers and wording against the official Labour Code.
    steps: [
      { title: "تأكد أن قرار الفصل مكتوب", body: "يُسلَّم قرار الفصل إلى الأجير كتابة، ويذكر الأسباب وتاريخ الفصل. لا توقّع على أي وثيقة لا تفهمها.", cite: "المادة 63" },
      { title: "اجمع وثائقك", body: "احتفظ بنسخ من كل ما يثبت علاقة الشغل.", cite: "المادة 72", kind: "checklist", items: ["عقد الشغل", "آخر أوراق الأداء", "شهادة العمل", "قرار الفصل والرسائل المتبادلة"] },
      { title: "احسب حقوقك التقديرية", body: "تعويض الفصل يعتمد على أجرك وأقدميتك.", kind: "tool" },
      { title: "جرّب الصلح أمام مفتش الشغل", body: "يمكنك اللجوء إلى مفتشية الشغل لمحاولة صلح تمهيدي. يُوقَّع الاتفاق في محضر.", cite: "المادة 41" },
      { title: "ارفع الدعوى داخل 90 يوماً", body: "بعد هذا الأجل قد تفقد حقك في المطالبة. احسب الأجل انطلاقاً من تاريخ توصلك بالقرار.", cite: "المادة 65", kind: "deadline" },
    ],
    faq: [
      { q: "هل يمكن فصلي بدون إنذار؟", a: "ملخص غير رسمي: في حالة الخطأ الجسيم فقط. في غير ذلك يجب احترام أجل الإخطار. اقرأ المواد 43 و61." },
      { q: "هل أحتاج إلى محامٍ؟", a: "ملخص غير رسمي: يمكنك الاستعلام لدى مفتشية الشغل أو هيئة المحامين بمدينتك." },
    ],
  },
];

export type LawArticle = {
  number: string;
  slug: string;
  path: string[]; // book / title / chapter
  textAr: string;
  textFr?: string;
  status: "in_force" | "amended" | "update_in_progress";
  lastChecked: string;
  official: { label: string; pdfUrl: string; page?: number };
  version: string;
  related: { href: string; label: string; kind: "guide" | "article" | "tool" }[];
};

export type Law = { code: string; title: string; titleFr: string; articles: LawArticle[] };

export const laws: Law[] = [
  {
    code: "code-famille",
    title: "مدونة الأسرة",
    titleFr: "Code de la famille",
    articles: [
      {
        number: "4",
        slug: "article-4",
        path: ["الكتاب الأول: الزواج"],
        textAr:
          "الزواج ميثاق تراض وترابط شرعي بين رجل وامرأة على وجه الدوام، غايته الإحصان والعفاف وإنشاء أسرة مستقرة، برعاية الزوجين طبقا لأحكام هذه المدونة.",
        textFr:
          "Le mariage est un pacte fondé sur le consentement mutuel en vue d’établir une union légale et durable, entre un homme et une femme. Il a pour but la vie dans la fidélité réciproque, la pureté et la fondation d’une famille stable sous la direction des deux époux, conformément aux dispositions du présent Code.",
        status: "in_force",
        lastChecked: "11 دجنبر 2026", // sample date
        official: { label: "الجريدة الرسمية عدد 5184 · 5 فبراير 2004", pdfUrl: "#", page: undefined }, // TODO: real PDF + page from DB
        version: "ظهير شريف رقم 1.04.22 · 3 فبراير 2004",
        related: [
          { href: "/v2/situations/famille", label: "الزواج والطلاق: كل ما يهمك", kind: "guide" },
        ],
      },
    ],
  },
  {
    code: "code-travail",
    title: "مدونة الشغل",
    titleFr: "Code du travail",
    articles: [
      {
        number: "53",
        slug: "article-53",
        path: ["الكتاب الأول", "القسم الخامس: إنهاء عقد الشغل"], // TODO(verify) structure
        textAr: "[نص المادة 53 كما في النص الرسمي: يُملأ من قاعدة البيانات بعد المراجعة]",
        status: "update_in_progress",
        lastChecked: "—",
        official: { label: "الجريدة الرسمية · مدونة الشغل (القانون 65.99)", pdfUrl: "#" },
        version: "القانون رقم 65.99 · مع تعديل يوليوز 2026 (قيد التحديث)",
        related: [
          { href: "/v2/outils/indemnite-licenciement", label: "أداة: تقدير تعويض الفصل", kind: "tool" },
          { href: "/v2/guides/licenciement", label: "دليل: طُردت من عملك؟", kind: "guide" },
        ],
      },
    ],
  },
];

export type Place = { name: string; detail: string; phone?: string; tone: Tone };

export const emergency = [
  { number: "19", label: "الشرطة" },
  { number: "177", label: "الدرك الملكي" },
  { number: "15", label: "الوقاية المدنية" },
]; // TODO(verify)

export const places: Record<"courts" | "admin" | "help", Place[]> = {
  courts: [
    { name: "المحكمة الابتدائية الاجتماعية", detail: "نزاعات الشغل · [العنوان]", tone: "blue" },
    { name: "المحكمة الابتدائية المدنية", detail: "الكراء، الديون، العقود · [العنوان]", tone: "blue" },
    { name: "قسم قضاء الأسرة", detail: "الزواج، الطلاق، النفقة، الإرث · [العنوان]", tone: "violet" },
    { name: "المحكمة التجارية", detail: "الشركات والتجار · [العنوان]", tone: "saffron" },
  ],
  admin: [
    { name: "المندوبية الإقليمية للشغل", detail: "مفتشية الشغل · [العنوان]", tone: "emerald" },
    { name: "المحافظة العقارية", detail: "الرسوم العقارية · [العنوان]", tone: "slate" },
    { name: "مديرية الضرائب", detail: "التسجيل والتنبر · [العنوان]", tone: "saffron" },
  ],
  help: [
    { name: "مكتب المساعدة القضائية", detail: "داخل المحكمة الابتدائية · [الساعات]", tone: "emerald" },
    { name: "هيئة المحامين", detail: "الاستعلام عن المحامين المسجلين · [العنوان]", tone: "blue" },
  ],
};

export const news = [
  { title: "قانون المسطرة المدنية 58.25 دخل حيز التنفيذ", meta: "24 غشت 2026 · تحديث المكتبة جارٍ", tone: "clay" as Tone },
  { title: "قانون المسطرة الجنائية 03.23 ساري المفعول", meta: "8 دجنبر 2025", tone: "blue" as Tone },
];

export function findArticle(code: string, slug: string) {
  const law = laws.find((l) => l.code === code);
  const article = law?.articles.find((a) => a.slug === slug);
  return law && article ? { law, article } : null;
}

/** Tiny keyword search across situations, used by the home search box. */
export function matchSituation(query: string): Situation | undefined {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return undefined;
  return situations.find((s) => s.keywords.some((k) => q.includes(k.toLowerCase())) || s.title.includes(q));
}
