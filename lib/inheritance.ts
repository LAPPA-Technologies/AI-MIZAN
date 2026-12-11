// Inheritance rules of the Moroccan Family Code (Book VI, arts. 321–368).
// Pure functions, no UI: every rule cites the article it comes from.
// Not covered (shown to the user as limitations): the obligatory bequest for
// grandchildren of a predeceased child (arts. 369–372), heirs below the
// son's children, the missing person and the unborn child.

export type Frac = { n: number; d: number };
const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b));
export const fr = (n: number, d = 1): Frac => {
  if (n === 0) return { n: 0, d: 1 };
  const g = gcd(Math.abs(n), Math.abs(d));
  const s = d < 0 ? -1 : 1;
  return { n: (s * n) / g, d: (s * d) / g };
};
export const add = (a: Frac, b: Frac) => fr(a.n * b.d + b.n * a.d, a.d * b.d);
export const sub = (a: Frac, b: Frac) => fr(a.n * b.d - b.n * a.d, a.d * b.d);
export const mul = (a: Frac, b: Frac) => fr(a.n * b.n, a.d * b.d);
export const div = (a: Frac, b: Frac) => fr(a.n * b.d, a.d * b.n);
export const cmp = (a: Frac, b: Frac) => a.n * b.d - b.n * a.d;
const max = (...xs: Frac[]) => xs.reduce((m, x) => (cmp(x, m) > 0 ? x : m));
const min = (a: Frac, b: Frac) => (cmp(a, b) < 0 ? a : b);
const ZERO = fr(0);
const ONE = fr(1);
export const fracStr = (f: Frac) => (f.n <= 0 ? "0" : f.d === 1 ? `${f.n}` : `${f.n}/${f.d}`);

export const HEIR_KEYS = [
  "husband", "wife", "father", "mother", "grandfather", "patGrandmother", "matGrandmother",
  "son", "daughter", "sonSon", "sonDaughter",
  "fullBrother", "fullSister", "patBrother", "patSister", "uterine",
  "fullNephew", "patNephew", "fullUncle", "patUncle", "fullCousin", "patCousin",
] as const;
export type HeirKey = (typeof HEIR_KEYS)[number];
export type Heirs = Record<HeirKey, number>;
export const NO_HEIRS = Object.fromEntries(HEIR_KEYS.map((k) => [k, 0])) as Heirs;

type T = { ar: string; fr: string; en: string };
export const HEIR_LABELS: Record<HeirKey | "treasury", T> = {
  husband: { ar: "الزوج", fr: "Mari", en: "Husband" },
  wife: { ar: "الزوجة", fr: "Épouse", en: "Wife" },
  father: { ar: "الأب", fr: "Père", en: "Father" },
  mother: { ar: "الأم", fr: "Mère", en: "Mother" },
  grandfather: { ar: "الجد (أب الأب)", fr: "Grand-père paternel", en: "Paternal grandfather" },
  patGrandmother: { ar: "الجدة (أم الأب)", fr: "Grand-mère paternelle", en: "Paternal grandmother" },
  matGrandmother: { ar: "الجدة (أم الأم)", fr: "Grand-mère maternelle", en: "Maternal grandmother" },
  son: { ar: "الابن", fr: "Fils", en: "Son" },
  daughter: { ar: "البنت", fr: "Fille", en: "Daughter" },
  sonSon: { ar: "ابن الابن", fr: "Fils du fils", en: "Son's son" },
  sonDaughter: { ar: "بنت الابن", fr: "Fille du fils", en: "Son's daughter" },
  fullBrother: { ar: "الأخ الشقيق", fr: "Frère germain", en: "Full brother" },
  fullSister: { ar: "الأخت الشقيقة", fr: "Sœur germaine", en: "Full sister" },
  patBrother: { ar: "الأخ للأب", fr: "Frère consanguin", en: "Paternal half-brother" },
  patSister: { ar: "الأخت للأب", fr: "Sœur consanguine", en: "Paternal half-sister" },
  uterine: { ar: "الإخوة للأم", fr: "Frères et sœurs utérins", en: "Maternal half-siblings" },
  fullNephew: { ar: "ابن الأخ الشقيق", fr: "Fils du frère germain", en: "Full brother's son" },
  patNephew: { ar: "ابن الأخ للأب", fr: "Fils du frère consanguin", en: "Half-brother's son" },
  fullUncle: { ar: "العم الشقيق", fr: "Oncle paternel germain", en: "Full paternal uncle" },
  patUncle: { ar: "العم للأب", fr: "Oncle paternel consanguin", en: "Paternal half-uncle" },
  fullCousin: { ar: "ابن العم الشقيق", fr: "Fils de l'oncle germain", en: "Full uncle's son" },
  patCousin: { ar: "ابن العم للأب", fr: "Fils de l'oncle consanguin", en: "Half-uncle's son" },
  treasury: { ar: "بيت المال (الدولة)", fr: "Trésor public", en: "Public treasury" },
};

export type Basis = "fard" | "asaba" | "fard+asaba" | "radd" | "blocked" | "treasury";
export type Row = { key: HeirKey | "treasury"; count: number; share: Frac; basis: Basis; article: string; note?: T };
export type Result = { rows: Row[]; awl: Frac | null; special?: T; notes: T[] };

export function distribute(input: Partial<Heirs>): Result {
  const h: Heirs = { ...NO_HEIRS, ...input };
  const notes: T[] = [];

  // ── Who is present and who blocks whom (arts. 355–359) ──
  const hasSon = h.son > 0;
  const hasSonSon = !hasSon && h.sonSon > 0;
  const maleDesc = hasSon || hasSonSon;
  const sonDaughterHeir = !hasSon && h.sonDaughter > 0 && (hasSonSon || h.daughter < 2); // 358-2
  const femaleDesc = h.daughter > 0 || sonDaughterHeir;
  const anyDesc = maleDesc || femaleDesc; // الفرع الوارث
  const father = h.father > 0;
  const gf = h.grandfather > 0 && !father; // 358-3
  const mother = h.mother > 0;
  const patGM = h.patGrandmother > 0 && !mother && !father; // 358-14/15
  const matGM = h.matGrandmother > 0 && !mother;
  const allSiblings = h.fullBrother + h.fullSister + h.patBrother + h.patSister + h.uterine;

  const fullBlocked = father || maleDesc; // 358-4 (the grandfather shares with them: art. 354)
  const fb = fullBlocked ? 0 : h.fullBrother;
  const fs = fullBlocked ? 0 : h.fullSister;
  const fullSisterWithDaughters = fb === 0 && fs > 0 && femaleDesc; // 352: she counts as a full brother
  // With the grandfather, half-siblings are counted against him even beside full brothers (المعادة, 360).
  const gfWithSiblings = gf && !fullBlocked && fb + fs + h.patBrother + h.patSister > 0; // 354
  const patBlocked = fullBlocked || (!gfWithSiblings && (fb > 0 || fullSisterWithDaughters)); // 358-5
  const pb = patBlocked ? 0 : h.patBrother;
  let ps = patBlocked ? 0 : h.patSister;
  if (!patBlocked && !gfWithSiblings && pb === 0 && ps > 0 && fs >= 2 && !femaleDesc) ps = 0; // 358-6
  const uterineBlocked = anyDesc || father || gf; // 358-13
  const ut = uterineBlocked ? 0 : h.uterine;

  const rows: Row[] = [];
  const fard = new Map<HeirKey, { share: Frac; article: string }>();
  const setFard = (k: HeirKey, share: Frac, article: string) => fard.set(k, { share, article });
  const spouseShare = h.husband > 0 ? (anyDesc ? fr(1, 4) : fr(1, 2)) : h.wife > 0 ? (anyDesc ? fr(1, 8) : fr(1, 4)) : ZERO;

  // ── Special cases the Code settles itself (arts. 361–365) ──
  const motherOrGM = mother || patGM || matGM;
  const onlyKeys = (...ks: HeirKey[]) => HEIR_KEYS.every((k) => ks.includes(k) || h[k] === 0);
  if (h.husband > 0 && mother && gf && h.fullSister + h.patSister === 1 &&
      onlyKeys("husband", "mother", "grandfather", "fullSister", "patSister")) {
    // الأكدرية (361): 27 parts — husband 9, mother 6, sister 4, grandfather 8.
    const sisterKey: HeirKey = h.fullSister ? "fullSister" : "patSister";
    return {
      rows: [
        { key: "husband", count: 1, share: fr(9, 27), basis: "fard", article: "361" },
        { key: "mother", count: 1, share: fr(6, 27), basis: "fard", article: "361" },
        { key: "grandfather", count: 1, share: fr(8, 27), basis: "fard+asaba", article: "361" },
        { key: sisterKey, count: 1, share: fr(4, 27), basis: "fard+asaba", article: "361" },
      ],
      awl: fr(9, 6), special: { ar: "المسألة الأكدرية (المادة 361)", fr: "Cas de l'Akdariya (art. 361)", en: "Akdariya case (art. 361)" }, notes,
    };
  }
  const malikiya = h.husband > 0 && motherOrGM && gf && h.uterine >= 2 && h.fullBrother + h.patBrother > 0 && !anyDesc;
  const mushtaraka = h.husband > 0 && motherOrGM && h.uterine >= 2 && fb > 0 && !father && !gf && !anyDesc;

  // ── Fixed shares (arts. 342–347) ──
  if (h.husband > 0) setFard("husband", spouseShare, anyDesc ? "343" : "342");
  if (h.wife > 0) setFard("wife", spouseShare, anyDesc ? "344" : "343");
  if (mother) {
    if (anyDesc || allSiblings >= 2) setFard("mother", fr(1, 6), "347");
    else if (father && (h.husband > 0 || h.wife > 0)) setFard("mother", div(sub(ONE, spouseShare), fr(3)), "366"); // الغراوان
    else setFard("mother", fr(1, 3), "346");
  }
  if (patGM || matGM) {
    const s = fr(1, 6);
    if (patGM && matGM) { setFard("patGrandmother", fr(1, 12), "347"); setFard("matGrandmother", fr(1, 12), "347"); }
    else setFard(patGM ? "patGrandmother" : "matGrandmother", s, "347");
  }
  if (father && anyDesc) setFard("father", fr(1, 6), "347");
  if (gf && anyDesc && !gfWithSiblings) setFard("grandfather", fr(1, 6), "347");
  if (!hasSon && h.daughter > 0) setFard("daughter", h.daughter === 1 ? fr(1, 2) : fr(2, 3), h.daughter === 1 ? "342" : "345");
  if (sonDaughterHeir && !hasSonSon) {
    if (h.daughter === 0) setFard("sonDaughter", h.sonDaughter === 1 ? fr(1, 2) : fr(2, 3), h.sonDaughter === 1 ? "342" : "345");
    else setFard("sonDaughter", fr(1, 6), "347");
  }
  if (!gfWithSiblings) {
    if (fs > 0 && fb === 0 && !femaleDesc) setFard("fullSister", fs === 1 ? fr(1, 2) : fr(2, 3), fs === 1 ? "342" : "345");
    if (ps > 0 && pb === 0 && !femaleDesc) {
      if (fs === 1 && fb === 0) setFard("patSister", fr(1, 6), "347");
      else if (fs === 0) setFard("patSister", ps === 1 ? fr(1, 2) : fr(2, 3), ps === 1 ? "342" : "345");
    }
  }
  if (ut > 0 && !mushtaraka) setFard("uterine", ut === 1 ? fr(1, 6) : fr(1, 3), ut === 1 ? "347" : "346");

  let totalFard = [...fard.values()].reduce((s, x) => add(s, x.share), ZERO);

  // ── Residue to the agnates (arts. 336, 348–354) ──
  const asaba = new Map<HeirKey, { share: Frac; article: string }>();
  const exhausted = new Set<HeirKey>(); // agnates who inherit but find nothing left
  const giveAsaba = (k: HeirKey, share: Frac, article: string) => {
    if (share.n > 0) asaba.set(k, { share: add(asaba.get(k)?.share ?? ZERO, share), article });
    else exhausted.add(k);
  };
  const split2to1 = (R: Frac, male: HeirKey, males: number, female: HeirKey, females: number, article: string) => {
    const units = males * 2 + females;
    // Males alone inherit by themselves (349); with females it is the 2:1 rule (351).
    const art = article === "351" && females === 0 ? "349" : article;
    if (males) giveAsaba(male, mul(R, fr(males * 2, units)), art);
    if (females) giveAsaba(female, mul(R, fr(females, units)), art);
  };
  let special: T | undefined;
  let R = cmp(totalFard, ONE) < 0 ? sub(ONE, totalFard) : ZERO;
  let takenBy: HeirKey | null = null;

  if (mushtaraka) {
    // المشتركة (365): uterine siblings and full siblings share the third equally by heads.
    const heads = h.uterine + fb + fs;
    setFard("uterine", fr(h.uterine, 3 * heads), "365");
    asaba.set("fullBrother", { share: fr(fb, 3 * heads), article: "365" });
    if (fs) asaba.set("fullSister", { share: fr(fs, 3 * heads), article: "365" });
    totalFard = ONE; R = ZERO; takenBy = "fullBrother";
    special = { ar: "المسألة المشتركة (المادة 365)", fr: "Cas de la Mushtaraka (art. 365)", en: "Mushtaraka case (art. 365)" };
  } else if (hasSon) {
    split2to1(R, "son", h.son, "daughter", h.daughter, "351"); takenBy = "son";
  } else if (hasSonSon) {
    split2to1(R, "sonSon", h.sonSon, "sonDaughter", h.sonDaughter, "351"); takenBy = "sonSon";
  } else if (father) {
    giveAsaba("father", R, anyDesc ? "353" : "349"); takenBy = "father";
  } else if (gf && !gfWithSiblings) {
    giveAsaba("grandfather", R, anyDesc ? "353" : "349"); takenBy = "grandfather";
  } else if (gfWithSiblings) {
    takenBy = "grandfather";
    if (malikiya) {
      giveAsaba("grandfather", R, "362");
      special = h.patBrother > 0
        ? { ar: "المسألة المالكية (المادة 362)", fr: "Cas de la Malikiya (art. 362)", en: "Malikiya case (art. 362)" }
        : { ar: "شبه المالكية (المادة 363)", fr: "Cas quasi-Malikiya (art. 363)", en: "Quasi-Malikiya case (art. 363)" };
    } else {
      // Art. 354: the grandfather takes the best of the options; brothers count 2, sisters 1.
      const units = 2 * (fb + pb) + fs + ps;
      const muqasama = mul(R, fr(2, 2 + units));
      let g = totalFard.n === 0 ? max(fr(1, 3), muqasama) : max(fr(1, 6), div(R, fr(3)), muqasama);
      if (cmp(g, R) >= 0) { // nothing left for the siblings; the grandfather keeps his sixth (with awl)
        setFard("grandfather", fr(1, 6), "354");
        totalFard = add(totalFard, fr(1, 6));
        g = ZERO; R = ZERO;
      } else giveAsaba("grandfather", g, "354");
      let S = sub(R, g);
      if (S.n > 0) {
        // المعادة (360): half-siblings counted against the grandfather, then the full siblings take back.
        if (fb + fs > 0 && pb + ps > 0) {
          if (fb > 0) split2to1(S, "fullBrother", fb, "fullSister", fs, "360");
          else {
            const full = min(S, fs === 1 ? fr(1, 2) : fr(2, 3));
            giveAsaba("fullSister", full, "360");
            S = sub(S, full);
            if (S.n > 0) split2to1(S, "patBrother", pb, "patSister", ps, "360");
          }
        } else if (fb + fs > 0) split2to1(S, "fullBrother", fb, "fullSister", fs, "354");
        else split2to1(S, "patBrother", pb, "patSister", ps, "354");
      }
    }
  } else if (fb > 0) {
    split2to1(R, "fullBrother", fb, "fullSister", fs, "351"); takenBy = "fullBrother";
  } else if (fullSisterWithDaughters) {
    giveAsaba("fullSister", R, "352"); takenBy = "fullSister";
  } else if (pb > 0) {
    split2to1(R, "patBrother", pb, "patSister", ps, "351"); takenBy = "patBrother";
  } else if (ps > 0 && femaleDesc) {
    giveAsaba("patSister", R, "352"); takenBy = "patSister";
  } else {
    for (const k of ["fullNephew", "patNephew", "fullUncle", "patUncle", "fullCousin", "patCousin"] as HeirKey[]) {
      if (h[k] > 0) { giveAsaba(k, R, "349، 350"); takenBy = k; break; }
    }
  }

  // ── Awl (proportional reduction when fixed shares exceed the estate) ──
  let awl: Frac | null = null;
  if (cmp(totalFard, ONE) > 0) {
    awl = totalFard;
    for (const [k, v] of fard) fard.set(k, { ...v, share: div(v.share, totalFard) });
  }

  // ── Radd and the public treasury (art. 349-6) ──
  const leftover = sub(ONE, [...fard.values(), ...asaba.values()].reduce((s, x) => add(s, x.share), ZERO));
  const radd = new Map<HeirKey, Frac>();
  let treasury = ZERO;
  if (leftover.n > 0 && takenBy === null) {
    if (fard.size > 0) {
      const base = [...fard.values()].reduce((s, x) => add(s, x.share), ZERO);
      for (const [k, v] of fard) radd.set(k, mul(leftover, div(v.share, base)));
      if (fard.has("husband") || fard.has("wife")) {
        notes.push({
          ar: "طبقا للمادة 349، يرد الباقي على الوارث بالفرض ولو كان زوجا أو زوجة. هذه النقطة كانت محل خلاف في الفقه المالكي قبل المدونة، لذا يستحسن تأكيد التوزيع لدى عدل أو موثق.",
          fr: "Selon l'article 349, le reliquat revient à l'héritier réservataire, même s'il s'agit du conjoint. Ce point était discuté dans la doctrine malikite avant le Code : faites confirmer le partage par un adoul ou un notaire.",
          en: "Under article 349, the remainder goes back to the fixed-share heir, even a spouse. This was debated in Maliki doctrine before the Code, so have the distribution confirmed by an adoul or notary.",
        });
      }
    } else treasury = leftover;
  }

  // ── Rows ──
  for (const k of HEIR_KEYS) {
    if (h[k] === 0) continue;
    const count = k === "husband" ? 1 : h[k];
    const f = fard.get(k);
    const a = asaba.get(k);
    const r = radd.get(k);
    const share = [f?.share, a?.share, r].reduce<Frac>((s, x) => (x ? add(s, x) : s), ZERO);
    if (share.n === 0) {
      rows.push(exhausted.has(k)
        ? { key: k, count, share: ZERO, basis: "asaba", article: "336", note: { ar: "لم يبق شيء بعد أصحاب الفروض", fr: "Rien ne reste après les parts fixes", en: "Nothing left after the fixed shares" } }
        : { key: k, count, share: ZERO, basis: "blocked", article: "358" });
      continue;
    }
    const basis: Basis = r ? "radd" : f && a ? "fard+asaba" : a ? "asaba" : "fard";
    const article = [f?.article, a?.article, r ? "349" : undefined].filter(Boolean).join("، ");
    rows.push({ key: k, count, share, basis, article });
  }
  if (treasury.n > 0) rows.push({ key: "treasury", count: 1, share: treasury, basis: "treasury", article: "349" });
  if (h.son + h.daughter === 0 && h.sonSon + h.sonDaughter > 0) {
    notes.push({
      ar: "إذا توفي الابن أو البنت قبل المورث، قد يستحق الأحفاد وصية واجبة في حدود الثلث (المواد 369–372)، وهي غير محتسبة هنا.",
      fr: "Si le fils ou la fille est décédé avant le défunt, les petits-enfants peuvent avoir droit au legs obligatoire dans la limite du tiers (art. 369–372), non calculé ici.",
      en: "If the son or daughter died before the deceased, the grandchildren may be entitled to the obligatory bequest up to one third (arts. 369–372), not calculated here.",
    });
  }
  return { rows, awl, special, notes };
}
