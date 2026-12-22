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
  salaire: "راتب أجرة خلصة الخلاص صافي خام ضريبة الدخل paie brut impôt IR CNSS AMO wage pay tax payslip أجر الأجر خلصوني الخلصة ناقصة سميك الحد الأدنى للأجور بقيت ماخلصونيش net salaire combien je touche salary how much",
  licenciement: "طرد طردني طردوني مطرود جراو جرا فصل فصلني تعسفي تعويض إخطار الباطرون المشغل renvoi renvoyé viré virer licencié patron abusif préavis indemnité fired sacked dismissed boss severance notice صاحب العمل رب العمل المعمل الشركة الخدمة الخدام خرجوني سرحوني وقفوني توقيف حيدوني طردتني الطرد مطرودة طردوه licenciée licencier renvoyée mis porte employeur viré chassé let go laid off terminated جرى جرات جراو عليا جرا عليا مول الخدمة الخدمه خدمة خدامة خدام خدمتي الخدامه الحدمة",
  conges: "عطلة إجازة vacances leave holiday كونجي العطلة السنوية عطلتي congé congés payés jours repos annual paid days off",
  "heures-supplementaires": "ساعات إضافية overtime الساعات الإضافية زايدة نخدم بزاف heures supplémentaires sup extra hours",
  "prime-anciennete": "أقدمية علاوة seniority الأقدمية سنوات الخدمة ancienneté prime bonus",
  loyer: "كراء كرا إيجار مكري مكتري مول الدار زاد زيادة bail locataire propriétaire hausse augmentation tenant landlord rent increase المالك صاحب الدار الكراء الشقة المنزل الدار البيت السومة loyer augmenter augmente propriétaire appartement maison bailleur raise rent",
  notaire: "موثق عقار شقة تسجيل maison appartement immobilier property house شريت نشري شراء دار مصاريف التوثيق acheter achat frais notaire buy buying purchase",
  "auto-entrepreneur": "مقاول ذاتي freelance self-employed مقاول ذاتي فريلانس الضريبة impôt auto entrepreneur indépendant tax",
  delais: "أجل آجال استئناف طعن تقادم عدة نفقة appel recours prescription deadline appeal المدة الآجال كم من يوم délai combien jours limite how long time limit",
  heritage: "إرث ورث ميراث تركة ورثة وصية مات توفي الوالد الأب héritage hériter succession héritiers décès inheritance inherit heirs will died ماتت توفيت الوالدة الأم الأب الزوج الزوجة الإرث الورث نقسمو القسمة الورثة مات بابا ماما décédé décédée mort mère père partage parts father mother passed away share",
  family_code: "طلاق طلق تطليق زواج حضانة نفقة إرث خلع divorce mariage garde pension marriage custody alimony طلقني طلقتها بغيت نطلق التطليق الشقاق زوجي زوجتي مرتي راجلي divorcer mari femme époux épouse husband wife",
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
  "demission-maroc": "استقالة استقلت نستقيل نخرج نستاقل نخلي الخدمة بغيت نخرج من الخدمة démission démissionner démissionne quitter partir resign quit leave job",
  "procedure-divorce-maroc": "طلاق طلق طلقني تطليق الشقاق خلع زوجي زوجتي مرتي راجلي بغيت نطلق divorce divorcer mari femme époux épouse husband wife",
  "garde-enfants-pension-maroc": "حضانة الحضانة نفقة النفقة الأولاد الأطفال ولادي الدراري ولدي بنتي garde pension alimentaire enfants enfant custody alimony children child support",
  "calcul-heritage-maroc": KEYWORDS.heritage,
  "augmentation-loyer-maroc": KEYWORDS.loyer,
  "caution-locative-maroc": "ضمان الضمانة الكاسيون كراء كرا مول الدار المالك يرجع رجع caution dépôt garantie rendre loyer deposit rent landlord return",
  "conge-annuel-maroc": KEYWORDS.conges,
  "solde-tout-compte-certificat-travail": "شهادة العمل تصفية الحساب certificat travail solde tout compte work certificate final pay",
  "periode-essai-maroc": "فترة الاختبار essai trial probation",
  "suivi-plainte-proces-verbal-maroc": "شكاية شكوى دعوى محضر الشرطة البوليس الدرك النيابة سرقوني ضربني اعتداء plainte porter police gendarmerie PV volé agressé complaint report police stolen assaulted",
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
  "شنو", "شحال", "بلا", "السلام", "سلام", "عليكم", "مرحبا", "شكرا", "صباح", "مساء", "الخير", "زوين", "اليوم", "يوم", "الجو", "واحد", "شي", "اش", "بغيت", "ماذا", "كيف", "هل", "ما", "لا", "مع", "بعد", "قبل", "حتى", "كان", "كانت", "سنوات", "سنة", "عام", "شهر", "راه", "ولكن", "لكن",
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

/** Arabic word without an attached pronoun ("طردني", "طردوني", "طردوه" all give "طرد"). */
const arStem = (w: string) => {
  if (!/[\u0600-\u06ff]/.test(w)) return w;
  const s = w.replace(/(?:وني|ونا|وها|وهم|وه|ني|نا|ها|هم|كم|ه|ك|وا|و|ت|ي)$/, "");
  return s.length >= 3 ? s : w;
};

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
  (q.length >= 5 && word.length >= 5 && oneEdit(word, q)) ||
  (arStem(word).length >= 3 && arStem(word) === arStem(q));

const INDEX = ENTRIES.map((entry) => ({
  entry,
  title: words(Object.values(entry.title).join(" ")),
  rest: words(`${Object.values(entry.description).join(" ")} ${entry.keywords}`),
}));

export function searchSite(query: string, lang: Lang): SearchHit[] {
  const terms = words(query);
  if (!terms.length) return [];
  // A spoken sentence has many words the site doesn't know, so keep whatever matches
  // and drop only results far weaker than the best one.
  const ranked = INDEX.map(({ entry, title, rest }) => {
    const scores = terms.map((q) => (title.some((w) => matches(w, q)) ? 3 : rest.some((w) => matches(w, q)) ? 1 : 0));
    const found = scores.filter(Boolean).length;
    return { entry, score: found * 10 + scores.reduce<number>((a, b) => a + b, 0), found };
  })
    .filter((r) => r.found > 0)
    .sort((a, b) => b.score - a.score);
  const best = ranked[0]?.score ?? 0;
  return ranked
    .filter((r) => r.score >= best / 2)
    .slice(0, 30)
    .map(({ entry }) => ({ kind: entry.kind, href: entry.href, title: entry.title[lang], description: entry.description[lang] }));
}
