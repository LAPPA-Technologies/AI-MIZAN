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
  salaire: "راتب أجرة صافي خام ضريبة الدخل paie brut impôt IR CNSS AMO wage pay tax",
  licenciement: "طرد فصل تعسفي تعويض إخطار renvoi abusif préavis indemnité fired severance notice",
  conges: "عطلة إجازة vacances leave holiday",
  "heures-supplementaires": "ساعات إضافية overtime",
  "prime-anciennete": "أقدمية علاوة seniority",
  loyer: "كراء إيجار مكري مكتري bail locataire propriétaire tenant landlord rent",
  notaire: "موثق عقار شقة تسجيل maison appartement immobilier property house",
  "auto-entrepreneur": "مقاول ذاتي freelance self-employed",
  delais: "أجل آجال استئناف طعن تقادم عدة نفقة appel recours prescription deadline appeal",
  heritage: "إرث ميراث تركة ورثة وصية héritage succession héritiers inheritance heirs will",
  family_code: "طلاق زواج حضانة نفقة إرث خلع divorce mariage garde pension marriage custody alimony",
  labor_code: "شغل عمل أجير مشغل طرد عطلة travail salarié employeur licenciement work employee dismissal",
  obligations_contracts: "عقد عقود دين contrat dette contract debt",
  penal_code: "جريمة سرقة عقوبة سجن crime vol peine prison theft penalty",
  criminal_procedure: "شكاية اعتقال حراسة نظرية نيابة plainte garde à vue arrest complaint",
  civil_procedure: "دعوى محكمة استئناف تبليغ procès tribunal appel lawsuit court",
  commerce_code: "شيك كمبيالة تجارة شركة chèque lettre de change commerce cheque trade",
  urbanism_code: "تعمير بناء رخصة permis de construire building permit",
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
    keywords: "",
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

const STOP = new Set(["de", "des", "du", "la", "le", "les", "et", "en", "au", "aux", "un", "une", "the", "of", "and", "in", "my", "to", "في", "من", "على", "عن", "الى", "او"]);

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
    .filter((w) => w && !STOP.has(w));
}

/** Whole words only; a longer word may extend the query ("salaire" finds "salaires"). */
const matches = (word: string, q: string) => word === q || (q.length >= 4 && word.startsWith(q));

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
    .filter((r) => r.found > 0 && r.found >= Math.ceil(terms.length / 2))
    .sort((a, b) => b.score - a.score)
    .slice(0, 30)
    .map(({ entry }) => ({ kind: entry.kind, href: entry.href, title: entry.title[lang], description: entry.description[lang] }));
}
