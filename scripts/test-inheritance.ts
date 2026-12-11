// Checks lib/inheritance.ts against the answers the Family Code itself gives
// (arts. 361–368) and against standard cases. Run: npx tsx scripts/test-inheritance.ts
import { distribute, fracStr, type Heirs } from "../lib/inheritance";

type Case = { name: string; heirs: Partial<Heirs>; expect: Record<string, string> };

const cases: Case[] = [
  // Mouj's case and art. 349-6 (radd to a single fixed-share heir)
  { name: "husband alone (349)", heirs: { husband: 1 }, expect: { husband: "1" } },
  { name: "wife alone (349)", heirs: { wife: 1 }, expect: { wife: "1" } },
  { name: "two wives alone", heirs: { wife: 2 }, expect: { wife: "1" } },
  { name: "husband + mother (radd to both, 349)", heirs: { husband: 1, mother: 1 }, expect: { husband: "3/5", mother: "2/5" } },
  { name: "mother alone", heirs: { mother: 1 }, expect: { mother: "1" } },
  { name: "nobody inherits: treasury", heirs: {}, expect: {} },
  // Descendants
  { name: "son alone", heirs: { son: 1 }, expect: { son: "1" } },
  { name: "son + daughter (2:1)", heirs: { son: 1, daughter: 1 }, expect: { son: "2/3", daughter: "1/3" } },
  { name: "one daughter (radd)", heirs: { daughter: 1 }, expect: { daughter: "1" } },
  { name: "wife + son + daughter", heirs: { wife: 1, son: 1, daughter: 1 }, expect: { wife: "1/8", son: "7/12", daughter: "7/24" } },
  { name: "husband + daughter + father (353)", heirs: { husband: 1, daughter: 1, father: 1 }, expect: { husband: "1/4", daughter: "1/2", father: "1/4" } },
  { name: "daughter + son's daughter (1/6 complement)", heirs: { daughter: 1, sonDaughter: 1, fullBrother: 1 }, expect: { daughter: "1/2", sonDaughter: "1/6", fullBrother: "1/3" } },
  { name: "2 daughters block son's daughter", heirs: { daughter: 2, sonDaughter: 1, fullBrother: 1 }, expect: { daughter: "2/3", sonDaughter: "0", fullBrother: "1/3" } },
  { name: "2 daughters + son's son carries son's daughter", heirs: { daughter: 2, sonSon: 1, sonDaughter: 1 }, expect: { daughter: "2/3", sonSon: "2/9", sonDaughter: "1/9" } },
  { name: "son blocks son's son", heirs: { son: 1, sonSon: 1 }, expect: { son: "1", sonSon: "0" } },
  // Parents
  { name: "parents only", heirs: { father: 1, mother: 1 }, expect: { mother: "1/3", father: "2/3" } },
  { name: "الغراوان wife + parents (366)", heirs: { wife: 1, father: 1, mother: 1 }, expect: { wife: "1/4", mother: "1/4", father: "1/2" } },
  { name: "الغراوان husband + parents (366)", heirs: { husband: 1, father: 1, mother: 1 }, expect: { husband: "1/2", mother: "1/6", father: "1/3" } },
  { name: "mother 1/6 with two siblings blocked by father", heirs: { father: 1, mother: 1, fullBrother: 2 }, expect: { mother: "1/6", father: "5/6", fullBrother: "0" } },
  { name: "father blocks paternal grandmother", heirs: { father: 1, patGrandmother: 1, matGrandmother: 1 }, expect: { matGrandmother: "1/6", father: "5/6", patGrandmother: "0" } },
  { name: "two grandmothers share 1/6", heirs: { patGrandmother: 1, matGrandmother: 1, son: 1 }, expect: { patGrandmother: "1/12", matGrandmother: "1/12", son: "5/6" } },
  // Siblings
  { name: "full sister alone (radd)", heirs: { fullSister: 1 }, expect: { fullSister: "1" } },
  { name: "full brother + full sister", heirs: { fullBrother: 1, fullSister: 1 }, expect: { fullBrother: "2/3", fullSister: "1/3" } },
  { name: "daughter + full sister (352)", heirs: { daughter: 1, fullSister: 1 }, expect: { daughter: "1/2", fullSister: "1/2" } },
  { name: "full sister with daughter blocks half-brother", heirs: { daughter: 1, fullSister: 1, patBrother: 1 }, expect: { daughter: "1/2", fullSister: "1/2", patBrother: "0" } },
  { name: "full sister + half-sister (1/6)", heirs: { fullSister: 1, patSister: 1, fullUncle: 1 }, expect: { fullSister: "1/2", patSister: "1/6", fullUncle: "1/3" } },
  { name: "2 full sisters block half-sister", heirs: { fullSister: 2, patSister: 1, fullUncle: 1 }, expect: { fullSister: "2/3", patSister: "0", fullUncle: "1/3" } },
  { name: "2 full sisters + half-brother carries half-sister", heirs: { fullSister: 2, patBrother: 1, patSister: 1 }, expect: { fullSister: "2/3", patBrother: "2/9", patSister: "1/9" } },
  { name: "uterine siblings 1/3 + mother", heirs: { mother: 1, uterine: 2, fullUncle: 1 }, expect: { mother: "1/6", uterine: "1/3", fullUncle: "1/2" } },
  { name: "daughter blocks uterine", heirs: { daughter: 1, uterine: 1, fullBrother: 1 }, expect: { daughter: "1/2", uterine: "0", fullBrother: "1/2" } },
  // Further agnates
  { name: "nephew alone", heirs: { fullNephew: 1 }, expect: { fullNephew: "1" } },
  { name: "wife + uncle", heirs: { wife: 1, fullUncle: 1 }, expect: { wife: "1/4", fullUncle: "3/4" } },
  { name: "half-brother before nephew", heirs: { patBrother: 1, fullNephew: 1 }, expect: { patBrother: "1", fullNephew: "0" } },
  // Awl
  { name: "المباهلة (367): husband, mother, sister", heirs: { husband: 1, mother: 1, fullSister: 1 }, expect: { husband: "3/8", fullSister: "3/8", mother: "1/4" } },
  { name: "المنبرية (368): wife, 2 daughters, parents", heirs: { wife: 1, daughter: 2, father: 1, mother: 1 }, expect: { wife: "1/9", daughter: "16/27", father: "4/27", mother: "4/27" } },
  // Grandfather (354, 360–364)
  { name: "الأكدرية (361)", heirs: { husband: 1, mother: 1, grandfather: 1, fullSister: 1 }, expect: { husband: "1/3", mother: "2/9", fullSister: "4/27", grandfather: "8/27" } },
  { name: "المالكية (362)", heirs: { husband: 1, mother: 1, grandfather: 1, patBrother: 1, uterine: 2 }, expect: { husband: "1/2", mother: "1/6", grandfather: "1/3", patBrother: "0", uterine: "0" } },
  { name: "شبه المالكية (363)", heirs: { husband: 1, mother: 1, grandfather: 1, fullBrother: 1, uterine: 2 }, expect: { husband: "1/2", mother: "1/6", grandfather: "1/3", fullBrother: "0", uterine: "0" } },
  { name: "الخرقاء (364)", heirs: { mother: 1, grandfather: 1, fullSister: 1 }, expect: { mother: "1/3", grandfather: "4/9", fullSister: "2/9" } },
  { name: "grandfather + 1 brother: muqasama 1/2", heirs: { grandfather: 1, fullBrother: 1 }, expect: { grandfather: "1/2", fullBrother: "1/2" } },
  { name: "grandfather + 3 brothers: third is better", heirs: { grandfather: 1, fullBrother: 3 }, expect: { grandfather: "1/3", fullBrother: "2/3" } },
  { name: "المعادة (360): gf, full brother, half-brother", heirs: { grandfather: 1, fullBrother: 1, patBrother: 1 }, expect: { grandfather: "1/3", fullBrother: "2/3", patBrother: "0" } },
  { name: "المعادة (360): gf, full sister, half-brother", heirs: { grandfather: 1, fullSister: 1, patBrother: 1 }, expect: { grandfather: "2/5", fullSister: "1/2", patBrother: "1/10" } },
  { name: "grandfather blocks uterine, not full brother", heirs: { grandfather: 1, fullBrother: 1, uterine: 1 }, expect: { grandfather: "1/2", fullBrother: "1/2", uterine: "0" } },
  // Mushtaraka
  { name: "المشتركة (365)", heirs: { husband: 1, mother: 1, uterine: 2, fullBrother: 1 }, expect: { husband: "1/2", mother: "1/6", uterine: "2/9", fullBrother: "1/9" } },
];

let failed = 0;
for (const c of cases) {
  const r = distribute(c.heirs);
  const got: Record<string, string> = Object.fromEntries(r.rows.map((x) => [x.key, fracStr(x.share)]));
  const total = r.rows.reduce((s, x) => s + x.share.n / x.share.d, 0);
  const bad = Object.entries(c.expect).filter(([k, v]) => (got[k] ?? "missing") !== v);
  const sumOk = Math.abs(total - 1) < 1e-9;
  if (bad.length || !sumOk) {
    failed++;
    console.log(`FAIL ${c.name}\n  expected ${JSON.stringify(c.expect)}\n  got      ${JSON.stringify(got)} total=${total.toFixed(4)}`);
  } else console.log(`ok   ${c.name}`);
}
console.log(`\n${cases.length - failed}/${cases.length} passed`);
process.exit(failed ? 1 : 0);
