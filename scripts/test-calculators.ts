// Checks the simulator rules in lib/calculators/rules.ts against hand-worked cases.
//   npx tsx scripts/test-calculators.ts
import * as R from "../lib/calculators/rules";

let failed = 0;
function eq(name: string, got: unknown, want: unknown) {
  const ok = typeof want === "number" ? Math.abs((got as number) - want) < 0.01 : JSON.stringify(got) === JSON.stringify(want);
  if (!ok) { failed++; console.log(`FAIL ${name}: got ${JSON.stringify(got)}, want ${JSON.stringify(want)}`); }
  else console.log(`ok   ${name}`);
}

// Salary 10,000 DH, no dependents: CNSS 268.80, AMO 226, prof. expenses 25% = 30,000/yr,
// net taxable 120,000 - 30,000 - 5,937.60 = 84,062.40 -> 30% - 18,000 = 7,218.72/yr.
let s = R.salary(10000, 0);
eq("salary cnss", s.cnss, 268.8);
eq("salary amo", s.amo, 226);
eq("salary ir", s.ir, 601.56);
eq("salary net", s.net, 8903.64);
// Same with 2 dependents: 1,200 DH/yr less tax.
eq("salary ir 2 dependents", R.salary(10000, 2).ir, 501.56);
// 5,000 DH: annual 60,000 <= 78,000 -> 35% = 21,000; net taxable 60,000-21,000-(224+113)*12 = 34,956 -> exempt.
eq("salary low ir", R.salary(5000, 0).ir, 0);
// 6 dependents cap 3,600; 8 dependents gives the same.
eq("family cap", R.salary(30000, 8).ir, R.salary(30000, 6).ir);
eq("below smig", R.salary(3000, 0).belowSmig, true);
// Scale continuity at every bracket limit.
for (const x of [40000, 60000, 80000, 100000, 180000]) {
  const a = R.irFromScale(x).tax, b = R.irFromScale(x + 0.01).tax;
  eq(`scale continuous at ${x}`, Math.abs(a - b) < 1, true);
}

// Severance 8,000 DH, 10 years: 5x96 + 5x144 = 1,200 h at 8,000/191.
eq("severance 10y", R.severance(8000, 10).amount, 50261.78);
eq("severance 20y hours", R.severance(8000, 20).hours, 5 * 96 + 5 * 144 + 5 * 192 + 5 * 240);
eq("severance 2.5y hours", R.severance(8000, 2.5).hours, 240);
eq("severance under 6 months", R.severance(8000, 0.4).eligible, false);

eq("notice cadre 3y", R.noticePeriod("cadre", 3), { months: 2, days: 0 });
eq("notice cadre 6y", R.noticePeriod("cadre", 6), { months: 3, days: 0 });
eq("notice employe 0.5y", R.noticePeriod("employe", 0.5), { months: 0, days: 8 });
eq("notice employe 5y", R.noticePeriod("employe", 5), { months: 1, days: 0 });
eq("notice indemnity 8 days", R.noticeIndemnity(2600, "employe", 0.5).amount, 800);

eq("abusive 10y", R.abusiveDamages(8000, 10).amount, 120000);
eq("abusive cap", R.abusiveDamages(8000, 30).months, 36);

eq("leave 12y", R.annualLeave(12, false).total, 21);
eq("leave under 18", R.annualLeave(1, true).total, 24);
eq("leave cap", R.annualLeave(40, true).total, 30);

eq("overtime 10h day", R.overtime(9550, { day: 10, night: 0, restDay: 0, restNight: 0 }).total, 625);
eq("overtime 4h rest night", R.overtime(9550, { day: 0, night: 0, restDay: 0, restNight: 4 }).total, 400);

eq("seniority 1y", R.seniorityBonus(5000, 1).rate, 0);
eq("seniority 6y", R.seniorityBonus(5000, 6).rate, 0.1);
eq("seniority 6y next", R.seniorityBonus(5000, 6).nextAt, 12);
eq("seniority 30y", R.seniorityBonus(5000, 30).rate, 0.25);

eq("rent housing", R.rentRevision(5000, "habitation", 3).newRent, 5400);
eq("rent other", R.rentRevision(5000, "autre", 4).newRent, 5500);
eq("rent too early", R.rentRevision(5000, "habitation", 2).allowed, false);
eq("rent low", R.rentRevision(400, "habitation", 3).lowRent, true);

const pc = R.purchaseCosts(1500000, "built");
eq("purchase registration", pc.registration, 60000);
eq("purchase land registry", pc.landRegistry, 22600);
// 800,000 DH, 300,000 paid in cash: 2% of 300,000.
eq("cash surtax", R.purchaseCosts(800000, "built", 300000).cashSurtax, 6000);
eq("cash surtax under threshold", R.purchaseCosts(300000, "built", 300000).cashSurtax, 0);
eq("cash surtax capped at price", R.purchaseCosts(400000, "built", 900000).cashBase, 400000);

eq("notary <= 300k", R.notaryFees(250000).high, 4000);
// 800,000: slices 4,000 + 1.5% x 500,000 = 11,500; whole price 1.5% x 800,000 = 12,000.
eq("notary 800k low", R.notaryFees(800000).low, 11500);
eq("notary 800k high", R.notaryFees(800000).high, 12000);
eq("notary 800k high TTC", R.notaryFees(800000).highTtc, 13200);
// 2,000,000: slices 4,000 + 10,500 + 1% x 1,000,000 = 24,500; whole 1.25% = 25,000.
eq("notary 2M low", R.notaryFees(2000000).low, 24500);
eq("notary 2M high", R.notaryFees(2000000).high, 25000);

const iso = (d: Date) => d.toISOString().slice(0, 10);
eq("90 days from 1 Mar 2026", iso(R.addPeriod(R.parseDate("2026-03-01")!, { days: 90 })), "2026-05-30");
eq("4 months 10 days from 31 Oct 2026", iso(R.addPeriod(R.parseDate("2026-10-31")!, { months: 4, days: 10 })), "2027-03-10");
eq("3 months from 30 Nov 2026", iso(R.addPeriod(R.parseDate("2026-11-30")!, { months: 3 })), "2027-02-28");
eq("1 year from 29 Feb 2028", iso(R.addPeriod(R.parseDate("2028-02-29")!, { years: 1 })), "2029-02-28");
eq("invalid date", R.parseDate("2026-02-30"), null);

const ae =R.autoEntrepreneur(150000, "services", 100000);
eq("ae flat", ae.flat, 1300);
eq("ae withholding", ae.withholding, 6000);
eq("ae commerce", R.autoEntrepreneur(400000, "commerce", 300000).total, 2000);
eq("ae over cap", R.autoEntrepreneur(250000, "services", 0).overCap, true);

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
