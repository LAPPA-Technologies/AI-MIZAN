import { GUIDES } from "./guidesData";
import { SPECS, SPEC_ORDER } from "./calculators/specs";
import { lawMetadata } from "./lawMetadata";
import { officialPdfUrl, plannedLaws } from "./lawCatalogue";
import { officialPdfFor } from "./lawSafety";

// Site search over calculators, guides and law names. Article text is left out until
// each law has been checked against its official version.

type Lang = "ar" | "fr" | "en";
type Kind = "tool" | "guide" | "law";
export type SearchHit = { kind: Kind; href: string; title: string; description: string };
type Entry = { kind: Kind; href: string; title: Record<Lang, string>; description: Record<Lang, string>; keywords: string };

export const SEARCH_PLACEHOLDER: Record<Lang, string> = {
  ar: "ابحث عن حاسبة أو دليل أو قانون",
  fr: "Chercher un calculateur, un guide ou une loi",
  en: "Find a calculator, guide or law",
};

// Everyday words people type that are missing from the titles.
const KEYWORDS: Record<string, string> = {
  salaire: "راتب أجرة خلصة الخلاص صافي خام ضريبة الدخل paie brut impôt IR CNSS AMO wage pay tax payslip",
  licenciement: "طرد طردني طردوني مطرود جراو جرا فصل فصلني تعسفي تعويض إخطار الباطرون المشغل renvoi renvoyé viré virer licencié patron abusif préavis indemnité fired sacked dismissed boss severance notice",
  conges: "عطلة إجازة vacances leave holiday",
  "heures-supplementaires": "ساعات إضافية overtime",
  "prime-anciennete": "أقدمية علاوة seniority",
  loyer: "كراء كرا إيجار مكري مكتري مول الدار زاد زيادة bail locataire propriétaire hausse augmentation tenant landlord rent increase",
  notaire: "موثق عقار شقة تسجيل maison appartement immobilier property house",
  "auto-entrepreneur": "مقاول ذاتي freelance self-employed",
  delais: "أجل آجال استئناف طعن تقادم عدة نفقة appel recours prescription deadline appeal",
  heritage: "إرث ورث ميراث تركة ورثة وصية مات توفي الوالد الأب héritage hériter succession héritiers décès inheritance inherit heirs will died",
  family_code: "طلاق طلق تطليق زواج حضانة نفقة إرث خلع divorce mariage garde pension marriage custody alimony",
  labor_code: "شغل عمل أجير مشغل طرد عطلة travail salarié employeur licenciement work employee dismissal",
  obligations_contracts: "عقد عقود دين contrat dette contract debt",
  penal_code: "جريمة سرقة عقوبة سجن crime vol peine prison theft penalty",
  criminal_procedure: "شكاية اعتقال حراسة نظرية نيابة plainte garde à vue arrest complaint",
  civil_procedure: "دعوى محكمة استئناف تبليغ procès tribunal appel lawsuit court",
  commerce_code: "شيك كمبيالة تجارة شركة chèque lettre de change commerce cheque trade",
  urbanism_code: "تعمير بناء رخصة permis de construire building permit",
};

// Guides share the everyday words of their topic.
const GUIDE_KEYWORDS: Record<string, string> = {
  "droits-licenciement-maroc": KEYWORDS.licenciement,
  "demission-maroc": "استقالة استقلت نخرج نستاقل démission démissionner quitter resign quit",
  "procedure-divorce-maroc": "طلاق طلق تطليق خلع divorce divorcer",
  "garde-enfants-pension-maroc": "حضانة نفقة الأولاد الأطفال garde pension enfants custody alimony children",
  "calcul-heritage-maroc": KEYWORDS.heritage,
  "augmentation-loyer-maroc": KEYWORDS.loyer,
  "caution-locative-maroc": "ضمان كراء كرا مول الدار caution dépôt garantie loyer deposit rent landlord",
  "conge-annuel-maroc": KEYWORDS.conges,
  "solde-tout-compte-certificat-travail": "شهادة العمل تصفية الحساب certificat travail solde tout compte work certificate final pay",
  "periode-essai-maroc": "فترة الاختبار essai trial probation",
  "suivi-plainte-proces-verbal-maroc": "شكاية محضر الشرطة plainte police PV complaint report",
};

const ENTRIES: Entry[] = [
  {
    kind: "tool",
    href: "/simulateurs/heritage",
    title: { ar: "تقدير حصص الإرث", fr: "Estimation des parts d'héritage", en: "Inheritance share estimate" },
    description: { ar: "تقدير أنصبة الورثة وفق مدونة الأسرة.", fr: "Estimation des parts des héritiers selon le Code de la famille.", en: "Estimate of heirs' shares under the Family Code." },
    keywords: KEYWORDS.heritage,
  },
  ...SPEC_ORDER.map((slug): Entry => {
    const { title, description } = SPECS[slug];
    return {
      kind: "tool",
      href: `/simulateurs/${slug}`,
      title: { ar: title[0], fr: title[1], en: title[2] },
      description: { ar: description[0], fr: description[1], en: description[2] },
      keywords: KEYWORDS[slug] ?? "",
    };
  }),
  ...GUIDES.map((g): Entry => ({
    kind: "guide",
    href: `/guides/${g.slug}`,
    title: { ar: g.titleAr, fr: g.titleFr, en: g.titleEn },
    description: { ar: g.descriptionAr, fr: g.descriptionFr, en: g.descriptionEn },
    keywords: GUIDE_KEYWORDS[g.slug] ?? "",
  })),
  ...Object.keys(KEYWORDS).filter((code) => lawMetadata[code]).map((code): Entry => ({
    kind: "law",
    href: officialPdfFor(code),
    title: lawMetadata[code].name,
    description: { ar: "", fr: "", en: "" },
    keywords: `${Object.values(lawMetadata[code].shortName).join(" ")} ${KEYWORDS[code]}`,
  })),
  ...plannedLaws.filter((law) => law.pdfs.length > 0).map((law): Entry => ({
    kind: "law",
    href: officialPdfUrl(law.pdfs[0].path),
    title: law.name,
    description: law.why,
    keywords: law.number,
  })),
];

// Filler words people type around the words that matter ("my boss fired me").
const STOP = new Set([
  "de", "des", "du", "la", "le", "les", "et", "en", "au", "aux", "un", "une", "je", "j", "me", "m", "mon", "ma", "mes", "moi", "il", "elle", "on", "nous",
  "vous", "est", "ai", "fait", "fais", "a", "été", "ete", "suis", "pour", "par", "avec", "sans", "que", "qui", "quoi", "comment", "quel", "quelle", "après", "apres", "avant",
  "ce", "cette", "mais", "ou", "pas", "ne", "plus", "dans", "sur", "faire", "veux", "dois", "peux", "ans", "an", "mois",
  "the", "of", "and", "in", "my", "to", "i", "me", "a", "an", "is", "am", "was", "were", "be", "been", "have", "has", "had", "do", "did", "after", "before",
  "for", "with", "without", "what", "how", "can", "should", "it", "he", "she", "they", "we", "you", "your", "his", "her", "their", "on", "at", "from", "years", "year", "months",
  "في", "من", "على", "عن", "الى", "إلى", "او", "أو", "انا", "أنا", "لي", "ليا", "عندي", "عندو", "ديال", "ديالي", "ديالو", "هاد", "هذا", "هذه", "واش", "كيفاش",
  "شنو", "اش", "بغيت", "ماذا", "كيف", "هل", "ما", "لا", "مع", "بعد", "قبل", "حتى", "كان", "كانت", "سنوات", "سنة", "عام", "شهر", "راه", "ولكن", "لكن",
]);

/** Split into comparable words: no accents or diacritics, Arabic letter variants merged. */
export function words(text: string): string[] {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f\u0610-\u061a\u0640\u064b-\u065f\u0670]/g, "")
    .toLowerCase()
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .split(/[^\p{L}\p{N}.]+/u)
    .map((w) => w.replace(/^\.+|\.+$/g, "").replace(/^(?:وال|بال|فال|كال|لل|ال)(?=.{3})/, ""))
    .filter((w) => w && !STOP.has(w) && !/^\d+([.,]\d+)?$/.test(w));
}

/** At most one letter added, removed or changed (a typo). */
function oneEdit(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  return a.slice(i + 1) === b.slice(i + 1) || a.slice(i) === b.slice(i + 1) || a.slice(i + 1) === b.slice(i);
}

/** Whole words, a longer or shorter form of the same word ("salaire", "salaires"), or a typo in a long word. */
const matches = (word: string, q: string) =>
  word === q ||
  (q.length >= 4 && word.startsWith(q)) ||
  (word.length >= 4 && q.startsWith(word)) ||
  (q.length >= 5 && word.length >= 5 && oneEdit(word, q));

const INDEX = ENTRIES.map((entry) => ({
  entry,
  title: words(Object.values(entry.title).join(" ")),
  rest: words(`${Object.values(entry.description).join(" ")} ${entry.keywords}`),
}));

export function searchSite(query: string, lang: Lang): SearchHit[] {
  const terms = words(query);
  if (!terms.length) return [];
  return INDEX.map(({ entry, title, rest }) => {
    const scores = terms.map((q) => (title.some((w) => matches(w, q)) ? 3 : rest.some((w) => matches(w, q)) ? 1 : 0));
    const found = scores.filter(Boolean).length;
    return { entry, score: found * 10 + scores.reduce<number>((a, b) => a + b, 0), found };
  })
    .filter((r) => r.found > 0 && r.found >= Math.ceil(terms.length / 3))
    .sort((a, b) => b.score - a.score)
    .slice(0, 30)
    .map(({ entry }) => ({ kind: entry.kind, href: entry.href, title: entry.title[lang], description: entry.description[lang] }));
}
