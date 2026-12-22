"use client";

import SquashToggle from "../ui/SquashToggle";
import SubmitProgress from "../ui/SubmitProgress";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { formatMoney } from "../../lib/units";
import ShareButtons from "./ShareButtons";
import ArticleModal from "../laws/ArticleModal";
import type { ArticleRef } from "../../lib/calculatorArticles";
import { SPECS } from "../../lib/calculators/specs";
import { tr } from "../../lib/calculators/sources";
import { distribute, fracStr, HEIR_LABELS, NO_HEIRS, type Frac, type Heirs } from "../../lib/inheritance";
import type { CitedArticle } from "../../lib/lawV2";
import { heritageParams, type HeritageInputs } from "../../lib/share/resultSummary";

// The rules live in lib/inheritance.ts (tested by scripts/test-inheritance.ts).
type HeirResult = {
  labelAr: string; labelFr: string; labelEn: string;
  count: number; shareFrac: Frac; perPersonFrac: Frac;
  totalAmount: number; perPersonAmount: number;
  note?: string; article?: string; blocked?: boolean;
};

const BASIS_NOTE: Record<string, { ar: string; fr: string; en: string }> = {
  fard: { ar: "فرض", fr: "Part fixe", en: "Fixed share" },
  asaba: { ar: "تعصيب", fr: "Résidu (ta'sib)", en: "Residue (ta'sib)" },
  "fard+asaba": { ar: "فرض وتعصيب", fr: "Part fixe et résidu", en: "Fixed share and residue" },
  radd: { ar: "فرض ورد", fr: "Part fixe et retour (radd)", en: "Fixed share and return (radd)" },
  treasury: { ar: "لا وارث للباقي", fr: "Aucun héritier pour le reste", en: "No heir for the remainder" },
  blocked: { ar: "محجوب", fr: "Exclu", en: "Excluded" },
};

function calcInheritance(estate: number, heirs: Heirs, lang: string) {
  const r = distribute(heirs);
  const pick = (t: { ar: string; fr: string; en: string }) => (lang === "ar" ? t.ar : lang === "fr" ? t.fr : t.en);
  const results: HeirResult[] = r.rows.map((row) => {
    const label = HEIR_LABELS[row.key];
    const totalAmount = Math.round((estate * row.share.n) / row.share.d);
    return {
      labelAr: label.ar, labelFr: label.fr, labelEn: label.en,
      count: row.count,
      shareFrac: row.share,
      perPersonFrac: { n: row.share.n, d: row.share.d * row.count },
      totalAmount,
      perPersonAmount: Math.round(totalAmount / row.count),
      note: pick(row.note ?? BASIS_NOTE[row.basis]),
      article: row.article,
      blocked: row.basis === "blocked",
    };
  });
  return { results, needsAul: r.awl !== null, totalFixed: r.awl ?? { n: 1, d: 1 }, special: r.special ? pick(r.special) : undefined, notes: r.notes.map(pick) };
}

// ── Component ──

type DeceasedGender = "male" | "female";

interface HeritageCalculatorProps {
  dict: Record<string, string>;
  lang: string;
  /** Inputs from a shared link. Left out when embedded (e.g. in a guide), where the address is not ours to change. */
  initial?: HeritageInputs | null;
}

const BLANK_INP: Heirs = NO_HEIRS;

type Cited = { articles: Record<string, CitedArticle>; officialUrl: string | null; verified: boolean } | null;

/** The articles a result relied on, each with the heirs it was applied to. */
function legalBasis(results: HeirResult[], awl: boolean, lang: string) {
  const map = new Map<string, string[]>();
  for (const r of results) {
    const label = lang === "ar" ? r.labelAr : lang === "fr" ? r.labelFr : r.labelEn;
    for (const n of (r.article ?? "").split(/[،,]\s*/).map((s) => s.trim()).filter(Boolean)) {
      map.set(n, [...(map.get(n) ?? []), label]);
    }
  }
  if (awl && !map.has("367")) map.set("367", []);
  return [...map.entries()].sort((a, b) => parseInt(a[0]) - parseInt(b[0]));
}

export default function HeritageCalculator({ dict, lang, cited, initial }: HeritageCalculatorProps & { cited?: Cited }) {
  const t = (ar: string, fr: string, en: string) => lang === "ar" ? ar : lang === "fr" ? fr : en;
  const money = (n: number) => formatMoney(n, lang);
  const isRtl = lang === "ar";

  const router = useRouter();
  const pathname = usePathname();
  const [deceasedGender, setDeceasedGender] = useState<DeceasedGender | null>(initial?.gender ?? null);
  const [estate, setEstate] = useState(initial ? String(initial.estate) : "");
  const [bequest, setBequest] = useState(initial?.bequest ? String(initial.bequest) : "");
  const [debts, setDebts] = useState(initial?.debts ? String(initial.debts) : "");
  const [inp, setInp] = useState<Heirs>(initial?.heirs ?? BLANK_INP);
  // A shared link opens on its result, if its inputs are still valid.
  const [calcResult, setCalcResult] = useState<ReturnType<typeof calcInheritance> | null>(() => {
    if (!initial) return null;
    const net = initial.estate - initial.debts - initial.bequest;
    return net > 0 && initial.bequest <= initial.estate / 3 && initial.debts <= initial.estate ? calcInheritance(net, initial.heirs, lang) : null;
  });
  const [modalArticle, setModalArticle] = useState<ArticleRef | null>(null);
  const [showBlocked, setShowBlocked] = useState(false);
  const [showOthers, setShowOthers] = useState(false);
  const estateNum = parseFloat(estate) || 0;
  const bequestNum = parseFloat(bequest) || 0;
  const debtsNum = parseFloat(debts) || 0;
  const netEstate = Math.max(0, estateNum - bequestNum - debtsNum);
  const bequestExceedsThird = bequestNum > 0 && bequestNum > estateNum / 3;
  const debtsExceedEstate = debtsNum > 0 && debtsNum > estateNum;

  function handleGenderSelect(g: DeceasedGender) {
    setDeceasedGender(g);
    setInp(prev => ({ ...prev, husband: 0, wife: 0 }));
    setCalcResult(null);
  }

  // Heir fields. The closest relatives come first; the rest are folded under
  // "other relatives" so a family is not faced with 30 fields at once.
  type HeirField = { key: keyof Heirs; ar: string; fr: string; en: string; max?: number };
  type HeirGroup = { sectionAr: string; sectionFr: string; sectionEn: string; rows: HeirField[][] };
  const mainGroups: HeirGroup[] = [
    {
      sectionAr: "الأبناء", sectionFr: "Enfants", sectionEn: "Children",
      rows: [[
        { key: "son", ar: "ابن / أبناء", fr: "Fils", en: "Son(s)" },
        { key: "daughter", ar: "ابنة / بنات", fr: "Fille(s)", en: "Daughter(s)" },
      ]],
    },
    {
      sectionAr: "الأبوان", sectionFr: "Parents", sectionEn: "Parents",
      rows: [[
        { key: "father", ar: "أب المتوفى", fr: "Père", en: "Father", max: 1 },
        { key: "mother", ar: "أم المتوفى", fr: "Mère", en: "Mother", max: 1 },
      ]],
    },
    {
      sectionAr: "الإخوة والأخوات الأشقاء", sectionFr: "Frères et sœurs germains", sectionEn: "Full brothers and sisters",
      rows: [[
        { key: "fullBrother", ar: "أخ شقيق (من الأبوين)", fr: "Frère germain", en: "Full Brother(s)" },
        { key: "fullSister", ar: "أخت شقيقة (من الأبوين)", fr: "Sœur germaine", en: "Full Sister(s)" },
      ]],
    },
  ];
  const otherGroups: HeirGroup[] = [
    {
      sectionAr: "الأحفاد", sectionFr: "Petits-enfants", sectionEn: "Grandchildren",
      rows: [[
        { key: "sonSon", ar: "ابن الابن", fr: "Fils du fils", en: "Son's son" },
        { key: "sonDaughter", ar: "بنت الابن", fr: "Fille du fils", en: "Son's daughter" },
      ]],
    },
    {
      sectionAr: "الأجداد", sectionFr: "Grands-parents", sectionEn: "Grandparents",
      rows: [
        [
          { key: "grandfather", ar: "جد المتوفى (أب الأب)", fr: "Grand-père paternel", en: "Paternal Grandfather", max: 1 },
          { key: "patGrandmother", ar: "جدة المتوفى (أم الأب)", fr: "Grand-mère paternelle", en: "Paternal Grandmother", max: 1 },
        ],
        [
          { key: "matGrandmother", ar: "جدة المتوفى (أم الأم)", fr: "Grand-mère maternelle", en: "Maternal Grandmother", max: 1 },
        ],
      ],
    },
    {
      sectionAr: "الإخوة من الأب أو من الأم", sectionFr: "Demi-frères et demi-sœurs", sectionEn: "Half-brothers and half-sisters",
      rows: [
        [
          { key: "patBrother", ar: "أخ من الأب فقط", fr: "Demi-frère paternel", en: "Half-Brother (pat.)" },
          { key: "patSister", ar: "أخت من الأب فقط", fr: "Demi-sœur paternelle", en: "Half-Sister (pat.)" },
        ],
        [
          { key: "uterine", ar: "أخ أو أخت من الأم فقط", fr: "Frère/sœur utérin(e)", en: "Uterine Sibling(s)" },
        ],
      ],
    },
    {
      sectionAr: "العصبة الأبعد", sectionFr: "Autres parents paternels", sectionEn: "Other paternal relatives",
      rows: [
        [
          { key: "fullNephew", ar: "ابن الأخ الشقيق", fr: "Fils du frère germain", en: "Full brother's son" },
          { key: "patNephew", ar: "ابن الأخ للأب", fr: "Fils du frère consanguin", en: "Half-brother's son" },
        ],
        [
          { key: "fullUncle", ar: "العم الشقيق", fr: "Oncle paternel germain", en: "Full paternal uncle" },
          { key: "patUncle", ar: "العم للأب", fr: "Oncle paternel consanguin", en: "Paternal half-uncle" },
        ],
        [
          { key: "fullCousin", ar: "ابن العم الشقيق", fr: "Fils de l'oncle germain", en: "Full uncle's son" },
          { key: "patCousin", ar: "ابن العم للأب", fr: "Fils de l'oncle consanguin", en: "Half-uncle's son" },
        ],
      ],
    },
  ];
  const otherCount = otherGroups.flatMap((g) => g.rows.flat()).filter((f) => inp[f.key] > 0).length;

  const renderGroup = (group: HeirGroup) => (
    <div key={group.sectionAr}>
      <p className="text-xs font-semibold text-green-700 uppercase tracking-wide border-b border-green-100 pb-1 mb-3">
        {t(group.sectionAr, group.sectionFr, group.sectionEn)}
      </p>
      <div className="space-y-3">
        {group.rows.map((row, ri) => (
          <div key={ri} className={`grid gap-3 ${row.length === 2 ? "grid-cols-2" : "grid-cols-1 max-w-[calc(50%-6px)]"}`}>
            {row.map((f) => (
              <div key={f.key} className="space-y-1">
                <label htmlFor={`heir-${f.key}`} className="block text-xs font-medium text-slate-500">
                  {t(f.ar, f.fr, f.en)}
                </label>
                <input
                  id={`heir-${f.key}`}
                  type="number" inputMode="numeric" min="0" max={f.max ?? 20}
                  value={inp[f.key] || ""}
                  onChange={(e) => {
                    setInp(prev => ({ ...prev, [f.key]: parseInt(e.target.value) || 0 }));
                    setCalcResult(null);
                  }}
                  placeholder="0"
                  className="input-shell py-2 text-center"
                />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );

  const onCalculate = (e: React.FormEvent) => {
    e.preventDefault();
    if (netEstate <= 0 || bequestExceedsThird || debtsExceedEstate) return;
    setCalcResult(calcInheritance(netEstate, inp, lang));
    // Put the inputs in the address so a shared link reopens this estimate (not when embedded).
    if (initial !== undefined && deceasedGender) {
      const q = new URLSearchParams(currentParams(deceasedGender));
      router.replace(`${pathname}?${q}`, { scroll: false });
    }
  };

  function currentParams(gender: DeceasedGender) {
    return heritageParams({ gender, estate: estateNum, debts: debtsNum, bequest: bequestNum, heirs: inp });
  }

  const hasAnyHeir = Object.values(inp).some(v => v > 0);

  function doReset() {
    setCalcResult(null);
    setEstate("");
    setBequest("");
    setDebts("");
    setDeceasedGender(null);
    setInp(BLANK_INP);
    setShowBlocked(false);
    if (initial !== undefined) router.replace(pathname, { scroll: false });
  }

  return (
    <div className="space-y-5" dir={isRtl ? "rtl" : "ltr"}>

      {/* Zone 2: Input Card */}
      <form onSubmit={onCalculate} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">

        {/* Gender selector — legally critical, must stay at top */}
        <div>
          <p className="text-sm font-semibold text-slate-700 mb-3">
            {t("من المتوفى؟", "Qui est le défunt ?", "Who passed away?")}
            <span className="ms-1.5 text-red-500">*</span>
          </p>
          <div className="grid grid-cols-2 gap-3">
            {(["male", "female"] as DeceasedGender[]).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => handleGenderSelect(g)}
                className={`flex flex-col items-center justify-center gap-2 rounded-2xl border-2 py-5 font-semibold text-sm transition-all ${
                  deceasedGender === g
                    ? "border-green-500 bg-green-50 text-green-800 shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                }`}
              >
                <span className="text-2xl">{g === "male" ? "👨" : "👩"}</span>
                <span>{g === "male" ? t("رجل", "Homme", "Man") : t("امرأة", "Femme", "Woman")}</span>
              </button>
            ))}
          </div>
        </div>

        {!deceasedGender ? (
          <p className="text-sm text-slate-400 text-center py-5 border border-dashed border-slate-200 rounded-xl">
            {t("اختر أولاً من المتوفى", "Choisissez d'abord le défunt", "Select who passed away first")}
          </p>
        ) : (
          <>
            {/* Estate value */}
            <div className="space-y-1">
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                {t("قيمة التركة الصافية (درهم)", "Valeur nette de la succession (DH)", "Net Estate Value (DH)")}
              </label>
              <input type="number" min="1"
                value={estate}
                onChange={(e) => { setEstate(e.target.value); setCalcResult(null); }}
                placeholder={t("مثال: 500000", "ex: 500000", "e.g. 500000")}
                className="input-shell w-full"
              />
              <p className="text-xs text-slate-400 leading-relaxed pt-1">
                {t(
                  "بعد خصم: مصاريف الجنازة، الديون، والوصية (الوصية لا تتجاوز ثلث التركة لغير الوارث)",
                  "Après déduction : frais funéraires, dettes, legs (le legs ne dépasse pas 1/3 pour un non-héritier)",
                  "After deducting: funeral costs, debts, bequest (bequest max 1/3 for non-heirs)"
                )}
              </p>
              <p className="text-xs text-slate-300">
                {t("وفق الآية الكريمة (النساء: 11) ومدونة الأسرة المادة 322", "Selon (An-Nisa: 11) et Art. 322 Moudawana", "Per (An-Nisa: 11) and Moudawana Art. 322")}
              </p>
            </div>

            {/* Debts (optional) */}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-600">
                {t("الديون المستحقة (اختياري)", "Dettes (facultatif)", "Debts (optional)")}
              </label>
              <input type="number" min="0"
                value={debts}
                onChange={(e) => { setDebts(e.target.value); setCalcResult(null); }}
                placeholder="0"
                className="input-shell w-full"
              />
              <p className="text-xs text-slate-400">
                {t("تُخصم كاملاً قبل توزيع الإرث", "Déduites intégralement avant la répartition", "Deducted in full before distribution")}
              </p>
              {debtsExceedEstate && (
                <p className="text-xs text-red-600 font-medium">
                  ⚠️ {t("الديون تتجاوز قيمة التركة", "Les dettes dépassent la valeur de la succession", "Debts exceed the estate value")}
                </p>
              )}
            </div>

            {/* Bequest (optional) */}
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-600">
                {t("الوصية (اختياري)", "Legs/testament (facultatif)", "Bequest (optional)")}
              </label>
              <input type="number" min="0"
                value={bequest}
                onChange={(e) => { setBequest(e.target.value); setCalcResult(null); }}
                placeholder="0"
                className="input-shell w-full"
              />
              <p className="text-xs text-slate-400">
                {t("للغير — لا تتجاوز ثلث التركة", "Pour un tiers — max 1/3 de la succession", "For non-heirs — max 1/3 of estate")}
              </p>
              {bequestExceedsThird && (
                <p className="text-xs text-red-600 font-medium">
                  ⚠️ {t("الوصية تتجاوز الثلث المسموح به شرعاً وقانوناً", "Le legs dépasse le tiers légal (islamique et légal)", "Bequest exceeds the legally permitted one-third")}
                </p>
              )}
            </div>

            {/* ── Section A: الزوجية ── */}
            <div>
              <p className="text-xs font-semibold text-green-700 uppercase tracking-wide border-b border-green-100 pb-1 mb-3">
                {t("الزوجية", "Conjoint(e)", "Spouse")}
              </p>
              {deceasedGender === "male" ? (
                <div className="space-y-1">
                  <label className="block text-xs font-medium text-slate-500">
                    {t("عدد الزوجات (الحد الأقصى 4)", "Nombre d'épouses (max 4)", "Number of wives (max 4)")}
                  </label>
                  <input
                    type="number" min="0" max="4"
                    value={inp.wife || ""}
                    onChange={(e) => { setInp(prev => ({ ...prev, wife: parseInt(e.target.value) || 0 })); setCalcResult(null); }}
                    placeholder="0"
                    className="input-shell py-2 text-center w-28"
                  />
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <span className="text-xs font-medium text-slate-500">
                    {t("هل تركت زوجاً؟", "A-t-elle laissé un mari ?", "Did she leave a husband?")}
                  </span>
                  <SquashToggle
                    checked={inp.husband > 0}
                    label={t("هل تركت زوجاً؟", "A-t-elle laissé un mari ?", "Did she leave a husband?")}
                    onChange={(on) => { setInp(prev => ({ ...prev, husband: on ? 1 : 0 })); setCalcResult(null); }}
                  />
                  <span aria-hidden className="text-sm font-semibold text-slate-700">
                    {inp.husband > 0 ? t("نعم", "Oui", "Yes") : t("لا", "Non", "No")}
                  </span>
                </div>
              )}
            </div>

            {/* ── Sections B, C, D: Grouped heir fields ── */}
            <div>
              <p className="text-sm text-slate-500 italic mb-3">
                {t("جميع الورثة التالية بالنسبة للمتوفى/المتوفاة", "Tous les héritiers suivants par rapport au défunt(e)", "All heirs below relative to the deceased")}
              </p>
              <div className="space-y-5">
                {mainGroups.map(renderGroup)}
                <div className="rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setShowOthers((v) => !v)}
                    aria-expanded={showOthers}
                    className="flex w-full items-center justify-between gap-2 px-4 py-3 text-start text-sm font-semibold text-slate-700"
                  >
                    <span>
                      {t("أقارب آخرون (الأحفاد، الأجداد، الإخوة من الأب أو الأم، الأعمام…)", "Autres proches (petits-enfants, grands-parents, demi-frères et sœurs, oncles…)", "Other relatives (grandchildren, grandparents, half-siblings, uncles…)")}
                      {otherCount > 0 && <span className="ms-2 rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-700" dir="ltr">{otherCount}</span>}
                    </span>
                    <span aria-hidden className={`transition-transform ${showOthers ? "rotate-180" : ""}`}>▾</span>
                  </button>
                  {showOthers && <div className="space-y-5 border-t border-slate-100 p-4">{otherGroups.map(renderGroup)}</div>}
                </div>
              </div>
            </div>

            <SubmitProgress
              mode="instant"
              disabled={!estate || !hasAnyHeir}
              success={!!calcResult && calcResult.results.length > 0}
              className="btn-primary w-full py-3 text-base"
            >
              {t("تقدير الحصص", "Estimer les parts", "Estimate the shares")}
            </SubmitProgress>
          </>
        )}
      </form>

      {/* Zone 3: Result Card */}
      {calcResult && calcResult.results.length > 0 && (() => {
        const activeResults = calcResult.results
          .filter(r => !r.blocked)
          .sort((a, b) => b.totalAmount - a.totalAmount);
        const blockedResults = calcResult.results.filter(r => r.blocked);
        const totalActive = activeResults.reduce((sum, r) => sum + r.totalAmount, 0);
        const isBalanced = Math.abs(totalActive - netEstate) <= 1;

        return (
          <div style={{ animation: "simSlideUp 0.3s ease forwards" }}>
            <div className="rounded-2xl border-2 border-green-200 bg-green-50 p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-green-700">
                  {t("التوزيع التقديري", "Répartition estimée", "Estimated distribution")}
                </p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {t(`إجمالي التركة: ${money(netEstate)}`, `Succession nette : ${money(netEstate)}`, `Net estate: ${money(netEstate)}`)}
                </p>
              </div>

              {/* العول banner — shown only when Awl is applied */}
              {calcResult.needsAul && (
                <div className="rounded-xl bg-amber-50 border border-amber-300 px-4 py-3 text-sm text-amber-900">
                  <p className="font-semibold mb-1">
                    ⚖️ {t("تم تطبيق العول", "Application de l'Awl", "Awl (proportional reduction) applied")}
                  </p>
                  <p className="text-xs leading-relaxed">
                    {t(
                      `مجموع الفروض المقدرة (${fracStr(calcResult.totalFixed)}) يتجاوز التركة، فتُخفَّض جميع الفروض بنفس النسبة (العول، كما في المادتين 367 و368).`,
                      `La somme des parts fixes (${fracStr(calcResult.totalFixed)}) dépasse la succession : toutes les parts sont réduites dans la même proportion (Awl, comme aux art. 367 et 368).`,
                      `Sum of fixed shares (${fracStr(calcResult.totalFixed)}) exceeds the estate, so all shares are reduced in the same proportion (Awl, as in arts. 367 and 368).`
                    )}
                  </p>
                </div>
              )}

              {calcResult.special && (
                <div className="rounded-xl bg-sky-50 border border-sky-200 px-4 py-3 text-sm text-sky-900 font-medium">
                  {calcResult.special}
                </div>
              )}
              {calcResult.notes.map((n, i) => (
                <div key={i} className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs leading-relaxed text-amber-900">{n}</div>
              ))}

              {/* Deduction breakdown — shown when debts or bequest entered */}
              {(debtsNum > 0 || bequestNum > 0) && (
                <div className="rounded-xl bg-slate-50 border border-slate-200 px-4 py-3 text-sm space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>{t("إجمالي التركة المُدخلة", "Succession brute", "Gross estate")}</span>
                    <span className="font-medium">{money(estateNum)}</span>
                  </div>
                  {debtsNum > 0 && (
                    <div className="flex justify-between text-red-600">
                      <span>(-) {t("الديون", "Dettes", "Debts")}</span>
                      <span className="font-medium">{money(debtsNum)}</span>
                    </div>
                  )}
                  {bequestNum > 0 && (
                    <div className="flex justify-between text-amber-700">
                      <span>(-) {t("الوصية", "Legs", "Bequest")}</span>
                      <span className="font-medium">{money(bequestNum)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-green-800 font-semibold border-t border-slate-200 pt-1 mt-1">
                    <span>= {t("صافي التركة للتوزيع", "Net à distribuer", "Net estate for distribution")}</span>
                    <span>{money(netEstate)}</span>
                  </div>
                </div>
              )}

              {/* Active heir rows — sorted by amount descending */}
              <div className="space-y-2 bg-white rounded-xl px-4 py-3 border border-green-100">
                {activeResults.map((r, i) => (
                  <div key={i} className="heir-row">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-semibold text-slate-900">
                          {t(r.labelAr, r.labelFr, r.labelEn)}
                          {r.count > 1 && <span className="font-normal"> ×{r.count}</span>}
                        </p>
                      </div>
                      {r.note && (
                        <p className="text-xs mt-0.5 text-slate-500">
                          {r.note}{r.article && <span className="text-slate-400"> · {t("المادة", "art.", "art.")} {r.article}</span>}
                        </p>
                      )}
                    </div>
                    <div className={`text-right shrink-0 ${isRtl ? "text-left" : ""}`}>
                      {r.totalAmount > 0 ? (
                        <>
                          <p className="text-sm font-bold text-slate-800">
                            {fracStr(r.shareFrac)} = <span className="text-green-700">{money(r.totalAmount)}</span>
                          </p>
                          {r.count > 1 && (
                            <p className="text-xs text-slate-400 mt-0.5">
                              {t("للفرد", "/ pers.", "/ person")}: {money(r.perPersonAmount)}
                            </p>
                          )}
                        </>
                      ) : (
                        <span className="text-xs text-slate-300">{t("لا يرث", "Exclu", "No share")}</span>
                      )}
                    </div>
                  </div>
                ))}

                {/* Total verification line */}
                <div className={`flex justify-between pt-2 mt-1 border-t ${isBalanced ? "border-green-200" : "border-amber-200"}`}>
                  <span className={`text-xs font-semibold ${isBalanced ? "text-green-700" : "text-amber-700"}`}>
                    {t("المجموع", "Total", "Total")} {isBalanced ? "✓" : "≈"}
                  </span>
                  <span className={`text-xs font-semibold ${isBalanced ? "text-green-700" : "text-amber-700"}`}>
                    {money(totalActive)}
                  </span>
                </div>
              </div>

              {/* Blocked heirs — collapsible */}
              {blockedResults.length > 0 && (
                <div>
                  <button
                    type="button"
                    onClick={() => setShowBlocked(v => !v)}
                    className="text-xs text-slate-400 hover:text-slate-600 transition-colors flex items-center gap-1"
                  >
                    <span>{showBlocked ? "▲" : "▼"}</span>
                    <span>
                      {t(
                        `الورثة المحجوبون (${blockedResults.length})`,
                        `Héritiers exclus (${blockedResults.length})`,
                        `Blocked heirs (${blockedResults.length})`
                      )}
                    </span>
                  </button>
                  {showBlocked && (
                    <div className="mt-2 space-y-2 bg-slate-50 rounded-xl px-4 py-3 border border-slate-100">
                      {blockedResults.map((r, i) => (
                        <div key={i} className="heir-row bg-slate-50 rounded-lg px-2">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="text-sm font-semibold text-slate-400">
                                {t(r.labelAr, r.labelFr, r.labelEn)}
                                {r.count > 1 && <span className="font-normal"> ×{r.count}</span>}
                              </p>
                              <span className="text-xs bg-red-50 text-red-400 border border-red-100 rounded-full px-2 py-0.5 shrink-0">
                                {t("محجوب", "Exclu", "Blocked")}
                              </span>
                            </div>
                            {r.note && (
                              <p className="text-xs text-slate-400 mt-0.5">{r.note}</p>
                            )}
                          </div>
                          <div className={`text-right shrink-0 ${isRtl ? "text-left" : ""}`}>
                            <span className="text-xs text-slate-300">{money(0)}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Legal basis: the exact articles this distribution applied */}
              {cited && (
                <section className="rounded-xl border border-slate-200 bg-white">
                  <div className="px-4 pt-3 pb-2">
                    <h4 className="text-sm font-bold text-slate-800">
                      {t("المواد التي بني عليها هذا التقدير", "Articles sur lesquels repose cette estimation", "Articles this estimate is based on")}
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {t(
                        "نص المواد المطبقة من مدونة الأسرة، كما وردت في النص الرسمي.",
                        "Texte des articles appliqués du Code de la famille, tel qu'il figure dans le texte officiel (en arabe).",
                        "Text of the Family Code articles applied, as in the official text (in Arabic)."
                      )}
                    </p>
                  </div>
                  <div className="divide-y divide-slate-100">
                    {legalBasis(calcResult.results, calcResult.needsAul, lang).map(([num, heirs]) => {
                      const art = cited.articles[num];
                      if (!art) return null;
                      return (
                        <details key={num} className="group px-4 py-2.5">
                          <summary className="flex cursor-pointer list-none items-start justify-between gap-3 text-sm">
                            <span className="min-w-0">
                              <span className="font-semibold text-green-800">{t("المادة", "Article", "Article")} {num}</span>
                              {heirs.length > 0 && (
                                <span className="text-slate-500"> · {[...new Set(heirs)].join("، ")}</span>
                              )}
                            </span>
                            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden className="heir-chevron mt-0.5 shrink-0 text-slate-400 transition-transform">
                              <path fillRule="evenodd" d="M5.2 7.2a.75.75 0 011.06 0L10 10.94l3.74-3.74a.75.75 0 111.06 1.06l-4.27 4.27a.75.75 0 01-1.06 0L5.2 8.26a.75.75 0 010-1.06z" clipRule="evenodd" />
                            </svg>
                          </summary>
                          <div dir="rtl" lang="ar" className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm leading-7 text-slate-800 whitespace-pre-line">
                            {art.text}
                          </div>
                          {cited.officialUrl && art.page && (
                            <a
                              href={`${cited.officialUrl}#page=${art.page}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1.5 inline-block text-xs font-medium text-green-700 hover:underline"
                            >
                              {t("النص الرسمي (PDF)", "Texte officiel (PDF)", "Official text (PDF)")} · {t("ص.", "p.", "p.")} {art.page}
                            </a>
                          )}
                        </details>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Legal reference note */}
              <p className="text-xs text-slate-400">
                {t(
                  "المراجع: مدونة الأسرة، المواد 321–368. غير محتسب: الوصية الواجبة للأحفاد (369–372)، المفقود والحمل.",
                  "Réf. : Code de la famille, art. 321–368. Non calculé : legs obligatoire des petits-enfants (369–372), absent et enfant à naître.",
                  "Ref: Family Code arts. 321–368. Not calculated: obligatory bequest for grandchildren (369–372), missing person and unborn child."
                )}
              </p>

              {/* Heritage-specific strong disclaimer */}
              <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-900 leading-relaxed">
                ⚠️ {t(
                  "هذه النتيجة تقدير مبني على مواد مدونة الأسرة، وليست قسمة نهائية. القسمة الرسمية يحددها العدول أو المحكمة حسب وثائق كل حالة.",
                  "Ce résultat est une estimation fondée sur les articles du Code de la famille, pas un partage définitif. Le partage officiel est établi par les adouls ou le tribunal, selon les pièces de chaque dossier.",
                  "This result is an estimate based on the Family Code articles, not a final distribution. The official distribution is set by the adouls or the court, based on the documents of each case."
                )}
              </div>

              {/* Share buttons */}
              <ShareButtons
                title={t("تقدير حصص الإرث", "Estimation des parts d'héritage", "Inheritance share estimate")}
                slug="heritage"
                shareParams={deceasedGender ? currentParams(deceasedGender) : undefined}
                dict={dict}
              />

              <button
                type="button"
                onClick={doReset}
                className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
              >
                ↺ {dict.simReset || "Reset"}
              </button>
            </div>

            {/* Zone 5: Related Calculators */}
            <div className="mt-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                {dict.simRelatedCalcs || "Related Calculators"}
              </p>
              <div className="grid grid-cols-2 gap-3">
                {["notaire", "loyer"].map((s) => ({ slug: s, icon: SPECS[s].icon, title: tr(SPECS[s].title, lang) })).map((rel) => (
                  <a
                    key={rel.slug}
                    href={`/simulateurs/${rel.slug}`}
                    className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:border-green-300 hover:bg-green-50 hover:text-green-700 transition-colors shadow-sm"
                  >
                    <span>{rel.icon}</span>
                    <span>{rel.title}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Article Modal */}
      <ArticleModal articleRef={modalArticle} lang={lang} dict={dict} onClose={() => setModalArticle(null)} />

      <style jsx global>{`
        details[open] > summary .heir-chevron { transform: rotate(180deg); }
        @keyframes simSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
