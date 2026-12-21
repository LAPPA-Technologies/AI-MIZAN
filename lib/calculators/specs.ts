// What each simulator asks, computes and cites. The page and the form are generic
// (components/simulators/LegalSimulator.tsx); the rules live in ./rules.ts.
import * as R from "./rules";
import type { Ref, Tri } from "./sources";

export type Field = {
  id: string;
  label: Tri;
  kind: "number" | "select" | "date";
  options?: { value: string; label: Tri }[];
  placeholder?: string;
  help?: Tri;
  optional?: boolean;
  defaultValue?: string;
};

export type Line = { label: Tri; value: string | Tri; tone?: "plus" | "minus" | "main" | "muted"; refs?: Ref[] };
export type Note = { tone: "info" | "warn"; text: Tri };
export type Output =
  | { ok: true; headline: { label: Tri; value: string | Tri }; lines: Line[]; notes: Note[]; refs: Ref[] }
  | { ok: false; error: Tri };

export type Spec = {
  slug: string;
  icon: string;
  title: Tri;
  description: Tri;
  button: Tri;
  fields: Field[];
  allRefs: Ref[];
  related: string[];
  compute: (v: Record<string, string>) => Output;
};

export const dh = (n: number) =>
  `${n.toLocaleString("fr-MA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} DH`;
const pct = (r: number) => `${(r * 100).toLocaleString("fr-MA", { maximumFractionDigits: 2 })}%`;
const num = (v: string | undefined) => {
  const n = parseFloat((v ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
};
const need: Tri = ["يرجى إدخال قيمة موجبة في الخانات المطلوبة.", "Veuillez saisir une valeur positive dans les champs requis.", "Please enter a positive value in the required fields."];
const L = (n: string): Ref => ({ code: "labor_code", n });

// The income year decides the tax rules; the form opens on the current one.
const taxYearField = (): Field => ({
  id: "annee", label: ["سنة الدخل", "Année du revenu", "Income year"], kind: "select",
  get defaultValue() { return String(R.taxYearOn(new Date())); },
  options: (Object.keys(R.TAX_RULES)).map((y) => ({ value: y, label: [y, y, y] })),
});
const taxYear = (v: Record<string, string>): R.TaxYear => (v.annee === "2027" ? 2027 : v.annee === "2026" ? 2026 : R.taxYearOn(new Date()));
const LF2027: Ref = { code: "lf_2027" };

const seniorityFields = (help?: Tri): Field[] => [
  { id: "annees", label: ["سنوات الأقدمية", "Années d'ancienneté", "Years of service"], kind: "number", placeholder: "5", help },
  { id: "mois", label: ["أشهر إضافية", "Mois en plus", "Extra months"], kind: "number", placeholder: "0", optional: true },
];
const seniority = (v: Record<string, string>) => {
  const y = num(v.annees), m = num(v.mois);
  return (Number.isFinite(y) ? y : 0) + (Number.isFinite(m) ? m : 0) / 12;
};
// Arabic counted nouns: 1 شهر، 2 شهران، 3-10 أشهر، 11+ شهرا.
const arCount = (n: number, one: string, two: string, few: string, many: string) =>
  !Number.isInteger(n) ? `${n} ${one}` : n === 1 ? one : n === 2 ? two : n <= 10 ? `${n} ${few}` : `${n} ${many}`;
const arMonths = (n: number) => arCount(n, "شهر", "شهران", "أشهر", "شهرا");
const arYears = (n: number) => arCount(n, "سنة", "سنتان", "سنوات", "سنة");
const yearsLabel = (y: number): Tri => {
  const whole = Math.floor(y), months = Math.round((y - whole) * 12);
  return [
    `${whole ? arYears(whole) : ""}${whole && months ? " و" : ""}${months ? arMonths(months) : ""}`,
    `${whole} an(s)${months ? ` et ${months} mois` : ""}`,
    `${whole} year(s)${months ? ` and ${months} month(s)` : ""}`,
  ];
};

const estimateNote: Note = {
  tone: "info",
  text: [
    "هذه النتيجة تقدير مبني على النصوص القانونية، وقد ينص عقد الشغل أو الاتفاقية الجماعية على ما هو أفضل للأجير. المبلغ النهائي يحدده الاتفاق أو المحكمة.",
    "Ce résultat est une estimation fondée sur les textes. Le contrat ou la convention collective peut prévoir mieux pour le salarié. Le montant définitif résulte de l'accord des parties ou du tribunal.",
    "This result is an estimate based on the legal texts. The contract or collective agreement may give the employee more. The final amount comes from the parties' agreement or the court.",
  ],
};

/* ---------------- Salary ---------------- */

const salaire: Spec = {
  slug: "salaire",
  icon: "💰",
  title: ["تقدير الأجر الصافي", "Estimation du salaire net", "Net salary estimate"],
  description: [
    "من الأجر الإجمالي الشهري إلى الصافي: اشتراكات الضمان الاجتماعي والتأمين الإجباري عن المرض والضريبة على الدخل، حسب قواعد 2026 أو 2027.",
    "Du brut mensuel au net : CNSS, AMO et IR, selon les règles de 2026 ou de 2027.",
    "From monthly gross to net: CNSS, AMO and income tax, under the 2026 or 2027 rules.",
  ],
  button: ["تقدير الأجر الصافي", "Estimer le net", "Estimate net salary"],
  fields: [
    { id: "brut", label: ["الأجر الإجمالي الشهري (درهم)", "Salaire brut mensuel (DH)", "Monthly gross salary (DH)"], kind: "number", placeholder: "10000" },
    taxYearField(),
    {
      id: "charges", label: ["عدد الأشخاص في الكفالة", "Personnes à charge", "Dependents"], kind: "number", placeholder: "0", optional: true,
      help: ["الزوج(ة) والأبناء في الكفالة، بحد أقصى 6.", "Conjoint et enfants à charge, 6 au maximum.", "Spouse and dependent children, 6 at most."],
    },
  ],
  allRefs: [{ code: "cgi", n: "59" }, { code: "cgi", n: "73" }, { code: "cgi", n: "74" }, LF2027, { code: "decree_smig" }, L("356")],
  related: ["licenciement", "heures-supplementaires", "prime-anciennete"],
  compute(v) {
    const g = num(v.brut), d = num(v.charges);
    if (!(g > 0)) return { ok: false, error: need };
    const year = taxYear(v);
    const s = R.salary(g, Number.isFinite(d) ? d : 0, year);
    const notes: Note[] = [];
    if (s.belowSmig)
      notes.push({ tone: "warn", text: [
        `هذا الأجر أقل من الحد الأدنى القانوني لأجير بدوام كامل في النشاطات غير الفلاحية (حوالي ${dh(s.smigMonthly)} شهريا).`,
        `Ce salaire est inférieur au SMIG d'un temps plein en activité non agricole (environ ${dh(s.smigMonthly)} par mois).`,
        `This is below the full-time non-agricultural minimum wage (about ${dh(s.smigMonthly)} a month).`,
      ] });
    notes.push({ tone: "info", text: [
      "تقدير لأجير في القطاع الخاص دون منح أو تعويضات معفاة أو تقاعد تكميلي (CIMR). الضريبة تحسب سنويا ثم تقسم على 12.",
      "Estimation pour un salarié du privé, sans primes, indemnités exonérées ni retraite complémentaire (CIMR). L'IR est calculé sur l'année puis divisé par 12.",
      "Estimate for a private-sector employee, without bonuses, exempt allowances or supplementary pension (CIMR). Tax is computed on the year, then divided by 12.",
    ] });
    return {
      ok: true,
      headline: { label: ["الأجر الصافي التقديري", "Salaire net estimé", "Estimated net salary"], value: dh(s.net) },
      lines: [
        { label: ["الأجر الإجمالي", "Salaire brut", "Gross salary"], value: dh(g) },
        { label: ["الضمان الاجتماعي 4,48% (في حدود 6.000 درهم)", "CNSS 4,48 % (plafond 6 000 DH)", "CNSS 4.48% (capped at 6,000 DH)"], value: `− ${dh(s.cnss)}`, tone: "minus" },
        { label: ["التأمين الإجباري عن المرض 2,26%", "AMO 2,26 %", "AMO 2.26%"], value: `− ${dh(s.amo)}`, tone: "minus" },
        { label: ["المصاريف المهنية (خصم جزافي)", "Frais professionnels (forfait)", "Professional expenses (flat)"], value: dh(s.prof), tone: "muted", refs: [{ code: "cgi", n: "59" }] },
        { label: ["الدخل الصافي الخاضع للضريبة", "Revenu net imposable", "Net taxable income"], value: dh(s.netTaxable), tone: "muted" },
        { label: [`الضريبة على الدخل (السعر الهامشي ${pct(s.marginalRate)})`, `IR (taux marginal ${pct(s.marginalRate)})`, `Income tax (marginal rate ${pct(s.marginalRate)})`], value: `− ${dh(s.ir)}`, tone: "minus", refs: [{ code: "cgi", n: "73" }] },
        ...(s.family > 0 ? [{ label: ["منها خصم التكاليف العائلية", "dont réduction pour charges de famille", "of which family reduction"] as Tri, value: dh(s.family), tone: "muted" as const, refs: [{ code: "cgi", n: "74" } as Ref] }] : []),
        { label: ["الأجر الصافي", "Salaire net", "Net salary"], value: dh(s.net), tone: "main" },
      ],
      notes,
      refs: [{ code: "cgi", n: "59" }, { code: "cgi", n: "73" }, { code: "cgi", n: "74" }, ...(year === 2027 ? [LF2027] : []), ...(s.belowSmig ? [{ code: "decree_smig" } as Ref, L("356")] : [])],
    };
  },
};

/* ---------------- End of contract ---------------- */

const licenciement: Spec = {
  slug: "licenciement",
  icon: "📋",
  title: ["تقدير تعويضات الفصل من الشغل", "Estimation des indemnités de licenciement", "Dismissal compensation estimate"],
  description: [
    "التعويض عن الفصل، والتعويض عن أجل الإخطار، والحد الأقصى للتعويض عن الفصل التعسفي، حسب مدونة الشغل.",
    "Indemnité de licenciement, indemnité de préavis et plafond des dommages-intérêts pour licenciement abusif, selon le Code du travail.",
    "Severance pay, notice indemnity and the ceiling for unfair-dismissal damages, under the Labour Code.",
  ],
  button: ["تقدير التعويضات", "Estimer les indemnités", "Estimate compensation"],
  fields: [
    {
      id: "salaire", label: ["متوسط الأجر الإجمالي الشهري (درهم)", "Salaire brut mensuel moyen (DH)", "Average monthly gross wage (DH)"], kind: "number", placeholder: "8000",
      help: ["متوسط الأجور خلال 52 أسبوعا السابقة للفصل (المادة 55).", "Moyenne des salaires des 52 semaines précédant la rupture (art. 55).", "Average wage over the 52 weeks before dismissal (art. 55)."],
    },
    ...seniorityFields(),
    {
      id: "categorie", label: ["الفئة المهنية", "Catégorie", "Category"], kind: "select", defaultValue: "employe",
      options: [
        { value: "employe", label: ["مستخدم أو عامل", "Employé ou ouvrier", "Employee or worker"] },
        { value: "cadre", label: ["إطار أو من في حكمه", "Cadre ou assimilé", "Manager or equivalent"] },
      ],
    },
    {
      id: "motif", label: ["ظروف الفصل", "Circonstances", "Circumstances"], kind: "select", defaultValue: "normal",
      options: [
        { value: "normal", label: ["فصل دون خطأ جسيم", "Licenciement sans faute grave", "Dismissal without serious misconduct"] },
        { value: "abusif", label: ["فصل أعتبره تعسفيا", "Licenciement que j'estime abusif", "Dismissal I consider unfair"] },
        { value: "faute", label: ["فصل بسبب خطأ جسيم", "Licenciement pour faute grave", "Dismissal for serious misconduct"] },
      ],
    },
  ],
  allRefs: [L("41"), L("43"), L("51"), L("52"), L("53"), L("55"), L("61"), { code: "decree_notice" }],
  related: ["salaire", "conges", "prime-anciennete"],
  compute(v) {
    const m = num(v.salaire), y = seniority(v);
    if (!(m > 0) || !(y > 0)) return { ok: false, error: need };
    const cat = (v.categorie === "cadre" ? "cadre" : "employe") as R.StaffCategory;
    const yl = yearsLabel(y);
    if (v.motif === "faute") {
      return {
        ok: true,
        headline: { label: ["التعويضات المستحقة حسب النص", "Indemnités prévues par le texte", "Compensation under the text"], value: dh(0) },
        lines: [],
        notes: [
          { tone: "warn", text: [
            "عند ثبوت خطأ جسيم، يمكن الفصل دون أجل إخطار ودون تعويض عن الفصل أو عن الضرر (المادة 61). وجود الخطأ الجسيم واحترام مسطرة الفصل يقدرهما القاضي عند النزاع؛ إذا لم يثبتا اعتبر الفصل تعسفيا.",
            "En cas de faute grave établie, le licenciement intervient sans préavis ni indemnités (art. 61). La réalité de la faute et le respect de la procédure sont appréciés par le juge en cas de litige ; à défaut, le licenciement est jugé abusif.",
            "If serious misconduct is established, dismissal is without notice or compensation (art. 61). Whether the misconduct is real and the procedure was followed is for the judge to decide; if not, the dismissal is unfair.",
          ] },
        ],
        refs: [L("61")],
      };
    }
    const sev = R.severance(m, y);
    const notice = R.noticeIndemnity(m, cat, y);
    const noticeLabel: Tri = notice.days
      ? [`${notice.days} أيام`, `${notice.days} jours`, `${notice.days} days`]
      : [arMonths(notice.months), `${notice.months} mois`, `${notice.months} month(s)`];
    const out: Line[] = [];
    out.push({ label: ["الأجر عن الساعة (الأجر الشهري ÷ 191)", "Salaire horaire (mensuel ÷ 191)", "Hourly wage (monthly ÷ 191)"], value: dh(sev.hourly), tone: "muted", refs: [L("55")] });
    if (sev.eligible) {
      for (const b of sev.bands)
        out.push({
          label: [`من السنة ${b.from} إلى ${+b.to.toFixed(2)}: ${b.hoursPerYear} ساعة عن كل سنة`, `De ${b.from} à ${+b.to.toFixed(2)} ans : ${b.hoursPerYear} h par an`, `Years ${b.from} to ${+b.to.toFixed(2)}: ${b.hoursPerYear} h per year`],
          value: `${+b.hours.toFixed(2)} h`, tone: "muted",
        });
      out.push({ label: ["التعويض عن الفصل", "Indemnité de licenciement", "Severance pay"], value: dh(sev.amount), tone: "plus", refs: [L("52"), L("53")] });
    }
    out.push({ label: [`التعويض عن أجل الإخطار (${noticeLabel[0]})`, `Indemnité de préavis (${noticeLabel[1]})`, `Notice indemnity (${noticeLabel[2]})`], value: dh(notice.amount), tone: "plus", refs: [L("43"), L("51"), { code: "decree_notice" }] });
    let total = sev.amount + notice.amount;
    const notes: Note[] = [];
    if (!sev.eligible)
      notes.push({ tone: "warn", text: ["لا يستحق التعويض عن الفصل إلا بعد ستة أشهر من الشغل في نفس المقاولة (المادة 52).", "L'indemnité de licenciement n'est due qu'après six mois dans la même entreprise (art. 52).", "Severance pay is due only after six months in the same company (art. 52)."] });
    notes.push({ tone: "info", text: [
      "أجل الإخطار لا يؤدى عنه تعويض إذا اشتغله الأجير فعلا. جزء السنة يحتسب بالتناسب.",
      "L'indemnité de préavis n'est due que si le préavis n'a pas été effectué. Une année incomplète est comptée au prorata.",
      "The notice indemnity is due only if the notice was not worked. A partial year is counted pro rata.",
    ] });
    const refs: Ref[] = [L("52"), L("53"), L("55"), L("43"), L("51"), { code: "decree_notice" }];
    if (v.motif === "abusif") {
      const ab = R.abusiveDamages(m, y);
      out.push({ label: [`الحد الأقصى للتعويض عن الضرر (${arMonths(ab.months)})`, `Dommages-intérêts maximum (${ab.months} mois)`, `Maximum damages (${ab.months} months)`], value: dh(ab.amount), tone: "plus", refs: [L("41")] });
      total += ab.amount;
      notes.push({ tone: "warn", text: [
        "التعويض عن الضرر لا يستحق إلا إذا حكمت المحكمة بأن الفصل تعسفي، أو تم الاتفاق عليه في الصلح التمهيدي. القانون يحدد الحد الأقصى: أجر شهر ونصف عن كل سنة، دون تجاوز 36 شهرا. المحكمة قد تحكم أيضا بالرجوع إلى الشغل بدل التعويض.",
        "Les dommages-intérêts ne sont dus que si le tribunal juge le licenciement abusif, ou par accord lors de la conciliation préliminaire. La loi fixe le plafond : un mois et demi de salaire par année, dans la limite de 36 mois. Le tribunal peut aussi ordonner la réintégration.",
        "Damages are due only if the court rules the dismissal unfair, or by agreement at preliminary conciliation. The law sets the ceiling: one and a half months' wages per year, up to 36 months. The court may order reinstatement instead.",
      ] });
      refs.push(L("41"));
    }
    out.push({ label: ["المجموع التقديري", "Total estimé", "Estimated total"], value: dh(total), tone: "main" });
    notes.push(estimateNote);
    return {
      ok: true,
      headline: { label: [`التقدير لأقدمية ${yl[0]}`, `Estimation pour ${yl[1]} d'ancienneté`, `Estimate for ${yl[2]} of service`], value: dh(total) },
      lines: out, notes, refs,
    };
  },
};

/* ---------------- Paid leave ---------------- */

const conges: Spec = {
  slug: "conges",
  icon: "🏖️",
  title: ["حساب أيام العطلة السنوية المؤدى عنها", "Calcul des congés payés", "Paid annual leave"],
  description: [
    "عدد أيام العطلة السنوية التي يخولها القانون حسب الأقدمية والسن.",
    "Le nombre de jours de congé annuel prévu par la loi selon l'ancienneté et l'âge.",
    "The number of annual leave days the law grants, by seniority and age.",
  ],
  button: ["احسب العطلة", "Calculer les congés", "Calculate leave"],
  fields: [
    ...seniorityFields(["الأقدمية في نفس المقاولة أو لدى نفس المشغل.", "Ancienneté dans la même entreprise ou chez le même employeur.", "Seniority in the same company or with the same employer."]),
    {
      id: "age", label: ["السن", "Âge", "Age"], kind: "select", defaultValue: "adulte",
      options: [
        { value: "adulte", label: ["أكثر من 18 سنة", "Plus de 18 ans", "Over 18"] },
        { value: "mineur", label: ["18 سنة أو أقل", "18 ans ou moins", "18 or under"] },
      ],
    },
  ],
  allRefs: [L("231"), L("232"), L("235"), L("236"), L("242")],
  related: ["heures-supplementaires", "prime-anciennete", "salaire"],
  compute(v) {
    const y = seniority(v);
    if (!(y > 0)) return { ok: false, error: need };
    const l = R.annualLeave(y, v.age === "mineur");
    if (!l.eligible)
      return { ok: true, headline: { label: ["العطلة السنوية", "Congé annuel", "Annual leave"], value: ["لم يكتمل الحق بعد", "Pas encore acquis", "Not yet acquired"] }, lines: [], refs: [L("231")], notes: [{ tone: "warn", text: ["يستحق الأجير العطلة السنوية بعد ستة أشهر متصلة من الشغل في نفس المقاولة (المادة 231).", "Le droit au congé annuel naît après six mois continus dans la même entreprise (art. 231).", "Annual leave is due after six continuous months in the same company (art. 231)."] }] };
    const days = (n: number): Tri => [`${n} يوم شغل`, `${n} jours ouvrables`, `${n} working days`];
    const total = days(l.total);
    return {
      ok: true,
      headline: { label: ["العطلة السنوية عن 12 شهرا من الشغل", "Congé annuel pour 12 mois de travail", "Annual leave for 12 months of work"], value: total },
      lines: [
        { label: [v.age === "mineur" ? "يومان عن كل شهر" : "يوم ونصف عن كل شهر", v.age === "mineur" ? "2 jours par mois" : "1,5 jour par mois", v.age === "mineur" ? "2 days a month" : "1.5 days a month"], value: days(l.base), refs: [L("231")] },
        { label: [`يوم ونصف عن كل 5 سنوات أقدمية (${l.periods})`, `1,5 jour par période de 5 ans (${l.periods})`, `1.5 days per 5 years of service (${l.periods})`], value: `+ ${l.extra}`, tone: "plus", refs: [L("232")] },
        { label: ["المجموع (لا يتجاوز 30 يوما)", "Total (30 jours maximum)", "Total (30 days maximum)"], value: total, tone: "main" },
      ],
      notes: [
        { tone: "info", text: [
          "أيام الشغل الفعلي هي غير أيام الراحة الأسبوعية والأعياد والعطل المؤدى عنها (المادة 236)، وتضاف الأعياد التي تصادف العطلة إلى مدتها (المادة 235). كل تنازل عن العطلة باطل ولو مقابل تعويض (المادة 242).",
          "Les jours ouvrables excluent repos hebdomadaire, jours fériés et chômés (art. 236) ; les jours fériés tombant pendant le congé s'y ajoutent (art. 235). Toute renonciation au congé est nulle, même contre indemnité (art. 242).",
          "Working days exclude weekly rest days and paid holidays (art. 236); holidays falling during the leave are added to it (art. 235). Giving up leave is void, even for payment (art. 242).",
        ] },
        { tone: "info", text: ["قد ينص العقد أو الاتفاقية الجماعية على مدة أطول.", "Le contrat ou la convention collective peut prévoir davantage.", "The contract or collective agreement may give more."] },
      ],
      refs: [L("231"), L("232"), L("235"), L("236"), L("242")],
    };
  },
};

/* ---------------- Overtime ---------------- */

const heuresSup: Spec = {
  slug: "heures-supplementaires",
  icon: "⏱️",
  title: ["حساب أجر الساعات الإضافية", "Calcul des heures supplémentaires", "Overtime pay"],
  description: [
    "أجر الساعات الإضافية مع الزيادة القانونية حسب توقيتها: نهارا، ليلا، أو يوم الراحة الأسبوعية.",
    "La rémunération des heures supplémentaires avec la majoration légale selon le moment : jour, nuit ou jour de repos.",
    "Overtime pay with the legal premium by timing: day, night or weekly rest day.",
  ],
  button: ["احسب الأجر", "Calculer", "Calculate"],
  fields: [
    { id: "salaire", label: ["الأجر الإجمالي الشهري (درهم)", "Salaire brut mensuel (DH)", "Monthly gross wage (DH)"], kind: "number", placeholder: "6000" },
    { id: "jour", label: ["ساعات بين 6 صباحا و9 ليلا", "Heures entre 6 h et 21 h", "Hours between 6 am and 9 pm"], kind: "number", placeholder: "0", optional: true },
    { id: "nuit", label: ["ساعات بين 9 ليلا و6 صباحا", "Heures entre 21 h et 6 h", "Hours between 9 pm and 6 am"], kind: "number", placeholder: "0", optional: true },
    { id: "repos_jour", label: ["يوم الراحة الأسبوعية: نهارا", "Jour de repos : de jour", "Rest day: daytime"], kind: "number", placeholder: "0", optional: true },
    { id: "repos_nuit", label: ["يوم الراحة الأسبوعية: ليلا", "Jour de repos : de nuit", "Rest day: night"], kind: "number", placeholder: "0", optional: true },
  ],
  allRefs: [L("184"), L("196"), L("197"), L("201"), L("202")],
  related: ["salaire", "conges", "prime-anciennete"],
  compute(v) {
    const m = num(v.salaire);
    const h = { day: num(v.jour) || 0, night: num(v.nuit) || 0, restDay: num(v.repos_jour) || 0, restNight: num(v.repos_nuit) || 0 };
    if (!(m > 0) || h.day + h.night + h.restDay + h.restNight <= 0) return { ok: false, error: need };
    const o = R.overtime(m, h);
    const names: Record<R.OvertimeKind, Tri> = {
      day: ["نهارا", "de jour", "daytime"], night: ["ليلا", "de nuit", "night"],
      restDay: ["يوم الراحة نهارا", "repos, de jour", "rest day, daytime"], restNight: ["يوم الراحة ليلا", "repos, de nuit", "rest day, night"],
    };
    return {
      ok: true,
      headline: { label: ["أجر الساعات الإضافية (إجمالي)", "Heures supplémentaires (brut)", "Overtime pay (gross)"], value: dh(o.total) },
      lines: [
        { label: ["الأجر عن الساعة (الأجر الشهري ÷ 191)", "Salaire horaire (mensuel ÷ 191)", "Hourly wage (monthly ÷ 191)"], value: dh(o.hourly), tone: "muted", refs: [L("184")] },
        ...o.rows.filter((r) => r.hours > 0).map((r) => ({
          label: [`${r.hours} ساعة ${names[r.kind][0]} (+${pct(r.rate)})`, `${r.hours} h ${names[r.kind][1]} (+${pct(r.rate)})`, `${r.hours} h ${names[r.kind][2]} (+${pct(r.rate)})`] as Tri,
          value: dh(r.pay), tone: "plus" as const, refs: [L("201")],
        })),
        { label: ["منها الزيادة القانونية", "dont majoration légale", "of which legal premium"], value: dh(o.premium), tone: "muted" },
        { label: ["المجموع", "Total", "Total"], value: dh(o.total), tone: "main" },
      ],
      notes: [
        { tone: "info", text: [
          "الساعات الإضافية هي ما يتجاوز مدة الشغل العادية (44 ساعة في الأسبوع في النشاطات غير الفلاحية). في النشاطات الفلاحية تكون الفترة النهارية من 5 صباحا إلى 8 ليلا. يحتسب الأجر بتوابعه دون التعويضات العائلية والمصاريف المستردة (المادة 202).",
          "Sont supplémentaires les heures au-delà de la durée normale (44 h par semaine hors agriculture). En agriculture, la période de jour va de 5 h à 20 h. La base inclut le salaire et ses accessoires, hors allocations familiales et remboursements de frais (art. 202).",
          "Overtime is work beyond normal hours (44 h a week outside agriculture). In agriculture, daytime is 5 am to 8 pm. The base is the wage and its extras, excluding family allowances and expense refunds (art. 202).",
        ] },
        estimateNote,
      ],
      refs: [L("184"), L("196"), L("197"), L("201"), L("202")],
    };
  },
};

/* ---------------- Seniority bonus ---------------- */

const primeAnciennete: Spec = {
  slug: "prime-anciennete",
  icon: "📈",
  title: ["حساب علاوة الأقدمية", "Calcul de la prime d'ancienneté", "Seniority bonus"],
  description: [
    "نسبة علاوة الأقدمية ومبلغها حسب سنوات الشغل، كما تحددها مدونة الشغل.",
    "Le taux et le montant de la prime d'ancienneté selon les années de travail, tels que fixés par le Code du travail.",
    "The seniority bonus rate and amount by years of work, as set by the Labour Code.",
  ],
  button: ["احسب العلاوة", "Calculer la prime", "Calculate bonus"],
  fields: [
    { id: "salaire", label: ["الأجر الشهري (درهم)", "Salaire mensuel (DH)", "Monthly wage (DH)"], kind: "number", placeholder: "5000", help: ["الأجر الأساسي وتوابعه دون التعويضات العائلية والمنح المحددة في المادة 353.", "Salaire de base et accessoires, hors éléments exclus par l'art. 353.", "Base wage and extras, excluding the items listed in art. 353."] },
    ...seniorityFields(),
  ],
  allRefs: [L("350"), L("351"), L("353")],
  related: ["salaire", "conges", "licenciement"],
  compute(v) {
    const m = num(v.salaire), y = seniority(v);
    if (!(m > 0) || !(y > 0)) return { ok: false, error: need };
    const b = R.seniorityBonus(m, y);
    const notes: Note[] = [];
    if (b.nextAt)
      notes.push({ tone: "info", text: [`ترتفع النسبة إلى ${pct(b.nextRate!)} بعد ${b.nextAt} سنة من الشغل.`, `Le taux passe à ${pct(b.nextRate!)} après ${b.nextAt} ans de travail.`, `The rate rises to ${pct(b.nextRate!)} after ${b.nextAt} years of work.`] });
    notes.push({ tone: "info", text: [
      "لا تستحق هذه العلاوة إذا كان الأجر يحتسب أصلا على أساس الأقدمية بموجب العقد أو النظام الداخلي أو الاتفاقية الجماعية (المادة 350).",
      "La prime n'est pas due si le salaire est déjà fixé en fonction de l'ancienneté par le contrat, le règlement intérieur ou la convention collective (art. 350).",
      "The bonus is not due if the wage is already set by seniority under the contract, internal rules or collective agreement (art. 350).",
    ] });
    return {
      ok: true,
      headline: { label: [`علاوة الأقدمية (${pct(b.rate)})`, `Prime d'ancienneté (${pct(b.rate)})`, `Seniority bonus (${pct(b.rate)})`], value: [`${dh(b.amount)} / شهر`, `${dh(b.amount)} / mois`, `${dh(b.amount)} / month`] },
      lines: [
        { label: ["نسبة العلاوة", "Taux", "Rate"], value: pct(b.rate), refs: [L("350")] },
        { label: ["المبلغ الشهري", "Montant mensuel", "Monthly amount"], value: dh(b.amount), tone: "main" },
      ],
      notes,
      refs: [L("350"), L("351"), L("353")],
    };
  },
};

/* ---------------- Rent revision ---------------- */

const loyer: Spec = {
  slug: "loyer",
  icon: "🏠",
  title: ["حساب الزيادة القانونية في الكراء", "Calcul de la révision du loyer", "Legal rent increase"],
  description: [
    "متى يمكن رفع ثمن الكراء وبكم، حسب القانون 07.03: مرة كل ثلاث سنوات على الأقل، وبنسبة لا تتجاوز 8% أو 10%.",
    "Quand et de combien le loyer peut augmenter selon la loi 07-03 : au plus tous les trois ans, dans la limite de 8 % ou 10 %.",
    "When and by how much rent can rise under Law 07-03: at most every three years, up to 8% or 10%.",
  ],
  button: ["احسب الزيادة", "Calculer la révision", "Calculate"],
  fields: [
    { id: "loyer", label: ["ثمن الكراء الشهري الحالي (درهم)", "Loyer mensuel actuel (DH)", "Current monthly rent (DH)"], kind: "number", placeholder: "3000" },
    {
      id: "usage", label: ["نوع المحل", "Type de local", "Type of premises"], kind: "select", defaultValue: "habitation",
      options: [
        { value: "habitation", label: ["معد للسكنى", "Habitation", "Housing"] },
        { value: "autre", label: ["مهني أو تجاري أو صناعي أو حرفي", "Professionnel, commercial, industriel ou artisanal", "Professional, commercial, industrial or craft"] },
      ],
    },
    { id: "annees", label: ["سنوات منذ إبرام العقد أو آخر مراجعة", "Années depuis le bail ou la dernière révision", "Years since the lease or last revision"], kind: "number", placeholder: "3" },
  ],
  allRefs: [{ code: "law_07_03", n: "2" }, { code: "law_07_03", n: "3" }, { code: "law_07_03", n: "4" }, { code: "law_07_03", n: "5" }, { code: "law_07_03", n: "7" }],
  related: ["notaire", "salaire"],
  compute(v) {
    const r = num(v.loyer), y = num(v.annees);
    if (!(r > 0) || !(y >= 0)) return { ok: false, error: need };
    const x = R.rentRevision(r, v.usage === "autre" ? "autre" : "habitation", y);
    const notes: Note[] = [];
    if (!x.allowed)
      notes.push({ tone: "warn", text: [
        `لم تمر بعد ثلاث سنوات: لا يمكن رفع الكراء قبل ${+(3 - y).toFixed(1)} سنة أخرى، إلا إذا كان العقد ينص على غير ذلك في حدود القانون.`,
        `Les trois ans ne sont pas écoulés : pas de hausse avant encore ${+(3 - y).toFixed(1)} an(s).`,
        `Three years have not passed: no increase for another ${+(3 - y).toFixed(1)} year(s).`,
      ] });
    if (x.lowRent)
      notes.push({ tone: "info", text: [
        `الكراء لا يتجاوز 400 درهم: المحكمة هي التي تقدر نسبة الزيادة، دون تجاوز 50% (أي ${dh(x.lowRentMax)} كحد أقصى).`,
        `Loyer ≤ 400 DH : le tribunal apprécie le taux, sans dépasser 50 % (soit ${dh(x.lowRentMax)} au plus).`,
        `Rent ≤ 400 DH: the court sets the rate, up to 50% (at most ${dh(x.lowRentMax)}).`,
      ] });
    notes.push({ tone: "info", text: [
      "هذه هي الزيادة القصوى التي يسمح بها القانون عند عدم الاتفاق. يطبق الكراء الجديد من تاريخ رفع الدعوى، أو من تاريخ توصل المكتري بالإنذار إذا رفعت الدعوى داخل ثلاثة أشهر (المادة 7).",
      "C'est la hausse maximale permise à défaut d'accord. Le nouveau loyer s'applique à la date de l'action en justice, ou de la réception de la mise en demeure si l'action suit dans les trois mois (art. 7).",
      "This is the maximum increase allowed without agreement. The new rent applies from the court action, or from receipt of the formal notice if the action follows within three months (art. 7).",
    ] });
    return {
      ok: true,
      headline: x.allowed
        ? { label: ["الكراء الجديد كحد أقصى", "Nouveau loyer maximum", "Maximum new rent"], value: dh(x.lowRent ? x.lowRentMax : x.newRent) }
        : { label: ["الزيادة الممكنة الآن", "Hausse possible aujourd'hui", "Increase possible now"], value: dh(0) },
      lines: [
        { label: ["الكراء الحالي", "Loyer actuel", "Current rent"], value: dh(r) },
        { label: [`النسبة القصوى (${pct(x.rate)})`, `Taux maximum (${pct(x.rate)})`, `Maximum rate (${pct(x.rate)})`], value: `+ ${dh(x.increase)}`, tone: "plus", refs: [{ code: "law_07_03", n: "4" }] },
        { label: ["الكراء بعد الزيادة", "Loyer révisé", "Revised rent"], value: dh(x.newRent), tone: "main", refs: [{ code: "law_07_03", n: "2" }, { code: "law_07_03", n: "3" }] },
      ],
      notes,
      refs: [{ code: "law_07_03", n: "2" }, { code: "law_07_03", n: "3" }, { code: "law_07_03", n: "4" }, ...(x.lowRent ? [{ code: "law_07_03", n: "5" } as Ref] : []), { code: "law_07_03", n: "7" }],
    };
  },
};

/* ---------------- Property purchase ---------------- */

const notaire: Spec = {
  slug: "notaire",
  icon: "🏡",
  title: ["تقدير مصاريف شراء عقار", "Estimation des frais d'achat immobilier", "Property purchase costs estimate"],
  description: [
    "رسوم التسجيل، المحافظة العقارية، الرسم الإضافي عن الأداء نقدا، وأتعاب الموثق التقريبية عند شراء عقار.",
    "Droits d'enregistrement, conservation foncière, droit supplémentaire pour paiement en espèces et honoraires indicatifs du notaire.",
    "Registration duty, land registry, the cash-payment surcharge and indicative notary fees on a property purchase.",
  ],
  button: ["تقدير المصاريف", "Estimer les frais", "Estimate costs"],
  fields: [
    { id: "prix", label: ["ثمن الشراء (درهم)", "Prix d'achat (DH)", "Purchase price (DH)"], kind: "number", placeholder: "800000" },
    {
      id: "type", label: ["نوع العقار", "Type de bien", "Property type"], kind: "select", defaultValue: "built",
      options: [
        { value: "built", label: ["عقار مبني (شقة، منزل...)", "Bien bâti (appartement, maison...)", "Built property (flat, house...)"] },
        { value: "land", label: ["أرض عارية", "Terrain nu", "Bare land"] },
        { value: "social", label: ["أول بيع لسكن اجتماعي", "Première vente d'un logement social", "First sale of social housing"] },
      ],
    },
    {
      id: "especes", label: ["المبلغ المؤدى نقدا أو بوسيلة غير قابلة للتتبع (درهم)", "Montant payé en espèces ou par un moyen non traçable (DH)", "Amount paid in cash or by an untraceable means (DH)"], kind: "number", placeholder: "0", optional: true,
      help: [
        "الوسائل القابلة للتتبع: التحويل البنكي، الشيك المسطر غير القابل للتظهير، الكمبيالة، الأداء الإلكتروني. ما عداها، كالنقد، يخضع لرسم إضافي 2% إذا تجاوز الثمن 300.000 درهم.",
        "Moyens traçables : virement, chèque barré non endossable, effet de commerce, paiement électronique. Le reste, comme les espèces, supporte 2 % de plus si le prix dépasse 300 000 DH.",
        "Traceable means: bank transfer, crossed non-endorsable cheque, bill of exchange, electronic payment. Anything else, such as cash, bears 2% more if the price exceeds 300,000 DH.",
      ],
    },
  ],
  allRefs: [{ code: "cgi", n: "133" }, { code: "cgi", n: "133-III" }, { code: "land_registry" }, { code: "notary_fees" }],
  related: ["loyer", "salaire"],
  compute(v) {
    const p = num(v.prix), cash = num(v.especes);
    if (!(p > 0)) return { ok: false, error: need };
    const kind = (["built", "land", "social"].includes(v.type) ? v.type : "built") as R.PropertyKind;
    const c = R.purchaseCosts(p, kind, Number.isFinite(cash) ? cash : 0);
    const surtaxRef: Ref = { code: "cgi", n: "133-III" };
    const n = R.notaryFees(p);
    const range = (a: number, b: number) => (Math.abs(a - b) < 1 ? dh(a) : `${dh(a)} – ${dh(b)}`);
    const traceNote: Note = p > 300000
      ? { tone: "warn", text: [
          "منذ 1 يوليوز 2026: إذا لم يذكر العقد طريقة أداء الثمن ومراجعها (رقم التحويل أو الشيك)، يطبق الرسم الإضافي 2% على الثمن كله، ولو تم الأداء فعلا بوسيلة قابلة للتتبع. تأكد أن الموثق يضمنها في العقد.",
          "Depuis le 1er juillet 2026 : si l'acte ne mentionne pas le mode et les références du paiement (n° de virement ou de chèque), les 2 % s'appliquent à tout le prix, même payé de façon traçable. Vérifiez que le notaire les indique dans l'acte.",
          "Since 1 July 2026: if the deed does not state how the price was paid and its references (transfer or cheque number), the 2% applies to the whole price, even if paid traceably. Make sure the notary records them in the deed.",
        ] }
      : { tone: "info", text: [
          "الثمن لا يتجاوز 300.000 درهم: لا يطبق الرسم الإضافي 2% على الأداء غير القابل للتتبع.",
          "Prix ≤ 300 000 DH : pas de droit supplémentaire de 2 % pour paiement non traçable.",
          "Price ≤ 300,000 DH: no 2% surcharge for untraceable payment.",
        ] };
    return {
      ok: true,
      headline: { label: ["مجموع المصاريف التقديرية مع أتعاب الموثق", "Frais totaux estimés, honoraires compris", "Estimated total costs, notary included"], value: range(c.total + n.lowTtc, c.total + n.highTtc) },
      lines: [
        { label: [`رسوم التسجيل (${pct(c.registrationRate)})`, `Droits d'enregistrement (${pct(c.registrationRate)})`, `Registration duty (${pct(c.registrationRate)})`], value: dh(c.registration), refs: [{ code: "cgi", n: "133" }] },
        { label: ["المحافظة العقارية (1,5% + 100 درهم، 500 درهم على الأقل)", "Conservation foncière (1,5 % + 100 DH, minimum 500 DH)", "Land registry (1.5% + 100 DH, 500 DH minimum)"], value: dh(c.landRegistry), refs: [{ code: "land_registry" }] },
        ...(c.cashSurtax > 0 ? [{
          label: [`رسم إضافي 2% على ${dh(c.cashBase)} مؤداة بوسيلة غير قابلة للتتبع`, `Droit supplémentaire 2 % sur ${dh(c.cashBase)} payés de façon non traçable`, `2% surcharge on ${dh(c.cashBase)} paid untraceably`] as Tri,
          value: dh(c.cashSurtax), tone: "minus" as const, refs: [surtaxRef],
        }] : []),
        { label: ["مجموع الرسوم", "Total des droits", "Total duties"], value: dh(c.total), tone: "main" },
        { label: ["أتعاب الموثق التقديرية مع الضريبة على القيمة المضافة 20%", "Honoraires du notaire indicatifs, TVA 20 % incluse", "Indicative notary fees, incl. 20% VAT"], value: range(n.lowTtc, n.highTtc), tone: "muted", refs: [{ code: "notary_fees" }] },
        { label: ["المجموع التقديري مع أتعاب الموثق", "Total estimé avec honoraires", "Estimated total with notary fees"], value: range(c.total + n.lowTtc, c.total + n.highTtc), tone: "main" },
      ],
      notes: [
        traceNote,
        { tone: "warn", text: [
          "أتعاب الموثق هنا تقريبية: مبنية على جدول مشروع المرسوم 2.17.481 كما صادق عليه مجلس الحكومة سنة 2018 ونشرته الصحافة، ولم نطلع على نصه المنشور في الجريدة الرسمية. لا تشمل مصاريف الشواهد والنسخ والقرض البنكي. اطلب من الموثق بيانا مفصلا مكتوبا قبل التوقيع.",
          "Les honoraires du notaire sont indicatifs : ils reprennent la grille du projet de décret n° 2.17.481 approuvé en Conseil de gouvernement en 2018, telle que rapportée par la presse ; nous n'avons pas consulté le texte publié au Bulletin officiel. Hors frais de certificats, copies et crédit. Demandez au notaire un état détaillé écrit avant de signer.",
          "Notary fees are indicative: they follow the scale of draft decree n° 2.17.481 approved by the Government Council in 2018 as reported by the press; we have not seen the text published in the Official Bulletin. Certificates, copies and loan costs are not included. Ask the notary for a written itemised statement before signing.",
        ] },
        { tone: "info", text: [
          "النسب الواردة هي النسب العامة؛ توجد إعفاءات ونسب خاصة (مثل بعض برامج دعم السكن). التصفية النهائية تقوم بها إدارة الضرائب والمحافظة العقارية.",
          "Taux généraux : il existe des exonérations et taux particuliers (certains programmes d'aide au logement). La liquidation définitive est faite par l'administration fiscale et la conservation foncière.",
          "General rates: exemptions and special rates exist (some housing support programmes). The final assessment is made by the tax administration and the land registry.",
        ] },
      ],
      refs: [{ code: "cgi", n: "133" }, ...(p > 300000 ? [surtaxRef] : []), { code: "land_registry" }, { code: "notary_fees" }],
    };
  },
};

/* ---------------- Auto-entrepreneur ---------------- */

const autoEntrepreneur: Spec = {
  slug: "auto-entrepreneur",
  icon: "🧑‍💼",
  title: ["تقدير ضريبة المقاول الذاتي", "Estimation de l'impôt de l'auto-entrepreneur", "Auto-entrepreneur tax estimate"],
  description: [
    "الضريبة النهائية على رقم المعاملات، سقف النظام، وقاعدة الزبون الواحد.",
    "L'IR libératoire sur le chiffre d'affaires, le plafond du régime et la règle du client principal.",
    "The final tax on turnover, the regime ceiling and the single-client rule.",
  ],
  button: ["تقدير الضريبة", "Estimer l'impôt", "Estimate tax"],
  fields: [
    {
      id: "type", label: ["النشاط", "Activité", "Activity"], kind: "select", defaultValue: "services",
      options: [
        { value: "services", label: ["خدمات", "Prestations de services", "Services"] },
        { value: "commerce", label: ["تجارة أو صناعة أو صناعة تقليدية", "Commerce, industrie ou artisanat", "Trade, industry or crafts"] },
      ],
    },
    { id: "ca", label: ["رقم المعاملات السنوي المحصل (درهم)", "Chiffre d'affaires annuel encaissé (DH)", "Annual turnover collected (DH)"], kind: "number", placeholder: "120000" },
    taxYearField(),
    {
      id: "client", label: ["ما فوترته لأكبر زبون خلال السنة (درهم)", "Facturé au principal client sur l'année (DH)", "Billed to your largest client in the year (DH)"], kind: "number", placeholder: "0", optional: true,
      help: ["للخدمات فقط: ما يتجاوز 80.000 درهم لنفس الزبون يقتطع منه الزبون 30% (ابتداء من 2027: ما يتجاوز 100.000 درهم، بنسبة 20%).", "Services uniquement : au-delà de 80 000 DH pour un même client, le client retient 30 % (à partir de 2027 : au-delà de 100 000 DH, 20 %).", "Services only: above 80,000 DH for one client, the client withholds 30% (from 2027: above 100,000 DH, 20%)."],
    },
  ],
  allRefs: [{ code: "cgi", n: "ae" }, LF2027],
  related: ["salaire"],
  compute(v) {
    const ca = num(v.ca), top = num(v.client);
    if (!(ca > 0)) return { ok: false, error: need };
    const year = taxYear(v);
    const withheld = pct(R.TAX_RULES[year].aeClient.withholding);
    const a = R.autoEntrepreneur(ca, v.type === "commerce" ? "commerce" : "services", Number.isFinite(top) ? top : 0, year);
    const notes: Note[] = [];
    if (year === 2027)
      notes.push({ tone: "info", text: [
        "من 2027 إلى 2031، يستفيد الجزء من رقم المعاملات المحصل بوسائل الأداء الإلكتروني من تخفيض بنسبة 50% من الأساس الخاضع للضريبة. هذا التقدير لا يحتسبه، لذلك قد تكون ضريبتك أقل.",
        "De 2027 à 2031, la part du chiffre d'affaires encaissée par paiement électronique bénéficie d'une réduction de 50 % de la base imposable. Cette estimation n'en tient pas compte : votre impôt peut être plus bas.",
        "From 2027 to 2031, turnover received by electronic payment gets a 50% reduction of the tax base. This estimate does not include it, so your tax may be lower.",
      ] });
    if (a.overCap)
      notes.push({ tone: "warn", text: [
        `رقم المعاملات يتجاوز سقف ${dh(a.cap)}. تجاوز السقف خلال سنتين متتاليتين يفقد صفة المقاول الذاتي.`,
        `Le CA dépasse le plafond de ${dh(a.cap)}. Un dépassement deux années consécutives fait perdre le statut.`,
        `Turnover exceeds the ${dh(a.cap)} ceiling. Exceeding it two years in a row ends the status.`,
      ] });
    notes.push({ tone: "info", text: [
      "لا يشمل هذا التقدير اشتراكات الضمان الاجتماعي والتأمين الإجباري عن المرض الخاصة بالمقاول الذاتي.",
      "Cette estimation n'inclut pas les cotisations CNSS et AMO de l'auto-entrepreneur.",
      "This estimate excludes the auto-entrepreneur's CNSS and AMO contributions.",
    ] });
    return {
      ok: true,
      headline: { label: ["الضريبة السنوية التقديرية", "Impôt annuel estimé", "Estimated annual tax"], value: dh(a.total) },
      lines: [
        { label: [`الضريبة النهائية (${pct(a.rate)} من رقم المعاملات)`, `IR libératoire (${pct(a.rate)} du CA)`, `Final tax (${pct(a.rate)} of turnover)`], value: dh(a.flat), refs: [{ code: "cgi", n: "ae" }] },
        ...(a.excess > 0 ? [{ label: [`حجز في المنبع ${withheld} على ${dh(a.excess)}`, `Retenue à la source ${withheld} sur ${dh(a.excess)}`, `${withheld} withholding on ${dh(a.excess)}`] as Tri, value: dh(a.withholding), refs: [{ code: "cgi", n: "ae" } as Ref] }] : []),
        { label: ["المجموع", "Total", "Total"], value: dh(a.total), tone: "main" },
      ],
      notes,
      refs: [{ code: "cgi", n: "ae" }, ...(year === 2027 ? [LF2027] : [])],
    };
  },
};

/* ---------------- Legal deadlines ---------------- */

type Deadline = {
  label: Tri;          // the situation, as the user would say it
  start: Tri;          // what the date field means for this situation
  period: R.Period;
  periodLabel: Tri;
  kind: "forfeiture" | "prescription" | "idda";
  refs: Ref[];
  notes?: Note[];
};

const F = (n: string): Ref => ({ code: "family_code", n });
const D = (n: string): Ref => ({ code: "obligations_contracts", n });

// Each period is the one written in the cited article; nothing is added from case law.
const DEADLINES: Record<string, Deadline> = {
  licenciement: {
    label: ["الطعن في قرار الفصل من الشغل أمام المحكمة", "Contester un licenciement devant le tribunal", "Challenge a dismissal in court"],
    start: ["تاريخ توصلك بقرار الفصل", "Date de réception de la décision de licenciement", "Date you received the dismissal decision"],
    period: { days: 90 }, periodLabel: ["90 يوما", "90 jours", "90 days"],
    kind: "forfeiture", refs: [L("65"), L("63")],
  },
  droits_travail: {
    label: ["المطالبة بحقوق ناتجة عن عقد الشغل (أجور، تعويضات...)", "Réclamer des droits nés du contrat de travail (salaires, indemnités...)", "Claim rights arising from an employment contract (wages, compensation...)"],
    start: ["تاريخ استحقاق المبلغ أو انتهاء العقد", "Date d'exigibilité de la somme ou de fin du contrat", "Date the amount fell due or the contract ended"],
    period: { years: 2 }, periodLabel: ["سنتان", "2 ans", "2 years"],
    kind: "prescription", refs: [L("395")],
  },
  idda_deces: {
    label: ["عدة المتوفى عنها زوجها (غير الحامل)", "Délai de viduité après un décès (femme non enceinte)", "Waiting period (idda) after the husband's death, not pregnant"],
    start: ["تاريخ الوفاة", "Date du décès", "Date of death"],
    period: { months: 4, days: 10 }, periodLabel: ["أربعة أشهر وعشرة أيام", "4 mois et 10 jours", "4 months and 10 days"],
    kind: "idda", refs: [F("132"), F("129"), F("133")],
    notes: [{ tone: "info", text: [
      "إذا كانت المرأة حاملا، تنتهي عدتها بوضع الحمل أو سقوطه (المادة 133).",
      "Si la femme est enceinte, le délai prend fin à l'accouchement ou à la fausse couche (art. 133).",
      "If the woman is pregnant, the period ends at childbirth or miscarriage (art. 133).",
    ] }],
  },
  idda_divorce: {
    label: ["عدة المطلقة التي لا تحيض أو يئست من المحيض", "Délai de viduité après un divorce (femme sans menstruations ou ménopausée)", "Waiting period (idda) after divorce, woman without periods or past menopause"],
    start: ["تاريخ الطلاق أو التطليق أو الفسخ", "Date du divorce ou de la dissolution", "Date of the divorce or dissolution"],
    period: { months: 3 }, periodLabel: ["ثلاثة أشهر", "3 mois", "3 months"],
    kind: "idda", refs: [F("136"), F("129"), F("130"), F("133")],
    notes: [{ tone: "info", text: [
      "التي تحيض تعتد بثلاثة أطهار كاملة، ولا يمكن حساب ذلك بتاريخ. الحامل تنتهي عدتها بوضع الحمل. ولا عدة على المطلقة قبل البناء والخلوة الصحيحة (المواد 130، 133، 136).",
      "La femme qui a ses menstruations observe trois périodes de pureté complètes, ce qui ne se calcule pas en date. La femme enceinte : jusqu'à l'accouchement. Pas de délai si le divorce intervient avant la consommation du mariage (art. 130, 133, 136).",
      "A woman who menstruates waits three full cycles of purity, which cannot be computed as a date. A pregnant woman waits until childbirth. There is no waiting period if the divorce happens before consummation (arts. 130, 133, 136).",
    ] }],
  },
  hadana: {
    label: ["المطالبة بالحضانة بعد زواج الحاضنة", "Réclamer la garde après le mariage de la personne qui l'exerce", "Claim custody after the custodian remarries"],
    start: ["تاريخ علمك بالبناء (الدخول بالزوجة)", "Date à laquelle vous avez appris la consommation du mariage", "Date you learned the marriage was consummated"],
    period: { years: 1 }, periodLabel: ["سنة", "1 an", "1 year"],
    kind: "forfeiture", refs: [F("176")],
  },
  loyers: {
    label: ["المطالبة بواجبات كراء أو فوائد أو أقساط دورية غير مؤداة", "Réclamer des loyers, intérêts ou prestations périodiques impayés", "Claim unpaid rent, interest or other periodic payments"],
    start: ["تاريخ استحقاق القسط غير المؤدى", "Date d'échéance du terme impayé", "Due date of the unpaid instalment"],
    period: { years: 5 }, periodLabel: ["خمس سنوات عن كل قسط", "5 ans pour chaque terme", "5 years for each instalment"],
    kind: "prescription", refs: [D("391"), D("381"), D("382")],
  },
  fournitures: {
    label: ["دين طبيب أو صيدلي أو تاجر باع لك لحاجياتك المنزلية", "Facture d'un médecin, pharmacien ou commerçant pour vos besoins domestiques", "Bill from a doctor, pharmacist or shop for household needs"],
    start: ["تاريخ تقديم الخدمة أو التوريد", "Date de la prestation ou de la fourniture", "Date of the service or supply"],
    period: { years: 2 }, periodLabel: ["سنتان", "2 ans", "2 years"],
    kind: "prescription", refs: [D("388"), D("381"), D("382")],
  },
  dette: {
    label: ["دين عادي ناشئ عن التزام (قرض، عقد...)", "Dette ordinaire née d'une obligation (prêt, contrat...)", "Ordinary debt arising from an obligation (loan, contract...)"],
    start: ["تاريخ استحقاق الدين", "Date d'exigibilité de la dette", "Date the debt became payable"],
    period: { years: 15 }, periodLabel: ["خمس عشرة سنة", "15 ans", "15 years"],
    kind: "prescription", refs: [D("387"), D("381"), D("382")],
  },
};

const fmtDate = (d: Date): Tri => {
  const o: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" };
  return [d.toLocaleDateString("ar-MA-u-nu-latn", o), d.toLocaleDateString("fr-FR", o), d.toLocaleDateString("en-GB", o)];
};

const delais: Spec = {
  slug: "delais",
  icon: "⏳",
  title: ["حساب الآجال القانونية", "Calcul des délais légaux", "Legal deadline calculator"],
  description: [
    "آخر أجل للطعن في الفصل من الشغل، مدة العدة، تقادم الديون والأجور، مع نص المادة التي تحدد كل أجل.",
    "Dernier jour pour contester un licenciement, délai de viduité, prescription des dettes et salaires, avec le texte de l'article qui fixe chaque délai.",
    "Last day to challenge a dismissal, waiting periods, time limits on debts and wages, with the text of the article that sets each one.",
  ],
  button: ["احسب الأجل", "Calculer le délai", "Calculate the deadline"],
  fields: [
    {
      id: "cas", label: ["الحالة", "Situation", "Situation"], kind: "select", defaultValue: "licenciement",
      options: Object.entries(DEADLINES).map(([value, d]) => ({ value, label: d.label })),
    },
    {
      id: "date", label: ["تاريخ بداية الأجل", "Date de départ du délai", "Start date"], kind: "date",
      help: ["مثلا تاريخ التوصل بقرار الفصل، أو تاريخ الوفاة، أو تاريخ استحقاق الدين. يظهر في النتيجة ما يعنيه حسب الحالة.", "Par exemple la réception de la décision de licenciement, le décès ou l'échéance de la dette. Le résultat précise ce qu'il représente selon la situation.", "For example when you received the dismissal decision, the date of death or when the debt fell due. The result says what it means for your situation."],
    },
  ],
  allRefs: [...new Map(Object.values(DEADLINES).flatMap((d) => d.refs).map((r) => [`${r.code}:${r.n}`, r])).values()],
  related: ["licenciement", "loyer"],
  compute(v) {
    const d = DEADLINES[v.cas] ?? DEADLINES.licenciement;
    const start = R.parseDate(v.date);
    if (!start) return { ok: false, error: ["يرجى إدخال تاريخ صحيح.", "Veuillez saisir une date valide.", "Please enter a valid date."] };
    const end = R.addPeriod(start, d.period);
    const now = new Date();
    const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
    const left = R.daysBetween(today, end);
    const idda = d.kind === "idda";

    const lines: Line[] = [
      { label: ["الحالة", "Situation", "Situation"], value: d.label },
      { label: d.start, value: fmtDate(start) },
      { label: ["المدة المحددة قانونا", "Durée fixée par la loi", "Period set by law"], value: d.periodLabel, refs: [d.refs[0]] },
      { label: idda ? ["تنتهي العدة في", "Fin du délai de viduité", "Waiting period ends on"] : ["آخر أجل تقديري", "Dernier jour estimé", "Estimated last day"], value: fmtDate(end), tone: "main" },
      left >= 0
        ? { label: ["الأيام المتبقية من اليوم", "Jours restants à compter d'aujourd'hui", "Days left from today"], value: [`${left} يوما`, `${left} jours`, `${left} days`], tone: "muted" }
        : { label: ["انقضى الأجل منذ", "Délai écoulé depuis", "Deadline passed"], value: [`${-left} يوما`, `${-left} jours`, `${-left} days ago`], tone: "minus" },
    ];

    const notes: Note[] = [];
    if (!idda && left < 0) notes.push({ tone: "warn", text: [
      "يبدو أن الأجل قد انقضى. استشر محاميا بسرعة لمعرفة ما إذا كان لا يزال أمامك أي سبيل.",
      "Le délai semble écoulé. Consultez rapidement un avocat pour savoir si un recours reste possible.",
      "The deadline seems to have passed. See a lawyer quickly to find out whether any option remains.",
    ] });
    if (d.kind === "forfeiture") notes.push({ tone: "warn", text: [
      "هذا أجل سقوط: بعد انقضائه لا تقبل الدعوى. لا تنتظر آخر يوم، وتصرف قبله بوقت كاف.",
      "C'est un délai de déchéance : passé ce délai, l'action n'est plus recevable. N'attendez pas le dernier jour.",
      "This is a strict time bar: after it, the claim is no longer admissible. Do not wait until the last day.",
    ] });
    if (d.kind === "prescription") notes.push(d.refs[0].code === "obligations_contracts"
      ? { tone: "info", text: [
          "هذا أجل تقادم. ينقطع بمطالبة قضائية أو غير قضائية ثابتة التاريخ، أو باعتراف المدين بالدين كأداء قسط منه أو طلب أجل (الفصلان 381 و382).",
          "C'est un délai de prescription. Il est interrompu par une demande judiciaire ou extrajudiciaire ayant date certaine, ou par une reconnaissance du débiteur, comme le paiement d'un acompte ou une demande de délai (art. 381 et 382).",
          "This is a limitation period. It is interrupted by a court or out-of-court demand with a certain date, or by the debtor acknowledging the debt, such as paying an instalment or asking for time (arts. 381 and 382).",
        ] }
      : { tone: "info", text: [
          "هذا أجل تقادم: بعد انقضائه يمكن للطرف الآخر أن يدفع بسقوط الحق.",
          "C'est un délai de prescription : une fois écoulé, l'autre partie peut l'opposer.",
          "This is a limitation period: once it has run, the other party can raise it.",
        ] });
    notes.push(...(d.notes ?? []));
    notes.push({ tone: "info", text: [
      "الحساب يبدأ من اليوم الموالي لتاريخ البداية، والأشهر والسنوات تحسب حسب التقويم الميلادي. إذا صادف آخر يوم عطلة، تأكد من كتابة الضبط بالمحكمة من طريقة الاحتساب.",
      "Le calcul part du lendemain de la date de départ ; mois et années sont comptés sur le calendrier grégorien. Si le dernier jour tombe un jour férié, vérifiez le mode de calcul auprès du greffe.",
      "Counting starts the day after the start date; months and years follow the Gregorian calendar. If the last day falls on a holiday, check how it is counted with the court registry.",
    ] });

    return {
      ok: true,
      headline: { label: idda ? ["تاريخ انتهاء العدة", "Date de fin du délai de viduité", "End of the waiting period"] : ["آخر أجل تقديري", "Dernier jour estimé", "Estimated last day"], value: fmtDate(end) },
      lines, notes, refs: d.refs,
    };
  },
};

export const SPECS: Record<string, Spec> = Object.fromEntries(
  [salaire, licenciement, conges, heuresSup, primeAnciennete, loyer, notaire, autoEntrepreneur, delais].map((s) => [s.slug, s])
);
export const SPEC_ORDER = ["delais", "salaire", "licenciement", "conges", "heures-supplementaires", "prime-anciennete", "loyer", "notaire", "auto-entrepreneur"];
