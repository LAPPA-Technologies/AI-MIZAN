// Legal sources the simulators cite. Articles stored in the law library are fetched with
// their text (lib/calculators/legalTexts.ts); the others are listed here with a short
// description and, where we have it, the official text.

import { fillUnits } from "../units";

export type Tri = [ar: string, fr: string, en: string];
export const tr = (t: Tri, lang: string) => fillUnits(lang === "ar" ? t[0] : lang === "fr" ? t[1] : t[2], lang);

export type SourceCode = "labor_code" | "law_07_03" | "cgi" | "lf_2027" | "decree_notice" | "decree_smig" | "land_registry" | "notary_fees" | "obligations_contracts" | "family_code";
export type Ref = { code: SourceCode; n?: string };
/** Articles of the Obligations and Contracts Code are "fuṣūl" in Arabic. */
export const articleWord = (code: SourceCode): Tri =>
  code === "obligations_contracts" ? ["الفصل", "art.", "art."] : ["المادة", "art.", "art."];
export const refKey = (r: Ref) => `${r.code}:${r.n ?? ""}`;

export const SOURCE_NAMES: Record<SourceCode, Tri> = {
  labor_code: ["مدونة الشغل", "Code du travail", "Labour Code"],
  obligations_contracts: ["قانون الالتزامات والعقود", "Dahir des obligations et contrats", "Obligations and Contracts Code"],
  family_code: ["مدونة الأسرة", "Code de la famille", "Family Code"],
  law_07_03: ["القانون 07.03 المتعلق بمراجعة أثمان الكراء", "Loi 07-03 relative à la révision du loyer", "Law 07-03 on rent revision"],
  cgi: ["المدونة العامة للضرائب", "Code général des impôts", "General Tax Code"],
  lf_2027: ["قانون المالية رقم 60.26 لسنة 2027", "Loi de finances n° 60-26 pour 2027", "Finance law 60-26 for 2027"],
  decree_notice: ["المرسوم 2.04.469 بتحديد أجل الإخطار", "Décret n° 2-04-469 fixant le délai de préavis", "Decree 2-04-469 on notice periods"],
  decree_smig: ["المرسوم 2.25.983 بتحديد الحد الأدنى للأجر", "Décret n° 2-25-983 fixant le SMIG", "Decree 2-25-983 on the minimum wage"],
  notary_fees: ["أتعاب الموثقين (القانون 32.09 ومشروع المرسوم 2.17.481)", "Honoraires des notaires (loi 32-09, projet de décret n° 2.17.481)", "Notary fees (law 32-09, draft decree 2.17.481)"],
  land_registry: ["تعريفة المحافظة العقارية (المرسوم 2.16.375)", "Tarif de la conservation foncière (décret n° 2-16-375)", "Land registry tariff (decree 2-16-375)"],
};

export const OFFICIAL_URLS: Partial<Record<SourceCode, string>> = {
  lf_2027: "https://www.sgg.gov.ma/BO/AR/3111/2026/BO_7568-bis_Ar.pdf",
  law_07_03: "https://adala.justice.gov.ma/api/uploads/2024/03/05/R%C3%A9vision%20du%20montant%20du%20loyer-1709645854228.pdf",
};

/** Sources not in the law library: what each cited provision says, in our words. */
export const STATIC_TEXTS: Record<string, { summary: Tri; textFr?: string }> = {
  "law_07_03:2": {
    summary: ["لا يمكن الاتفاق على الزيادة قبل مرور ثلاث سنوات، ولا على زيادة تفوق النسب المحددة.", "Pas d'augmentation avant trois ans, ni au-delà des taux fixés.", "No increase within three years, nor above the set rates."],
    textFr: "Il ne peut être convenu d'augmenter le montant du loyer pendant une période inférieure à trois ans courant à compter de la date de conclusion du contrat de bail ou de la date de la dernière révision judiciaire ou conventionnelle, ni de convenir d'une augmentation supérieure aux taux fixés dans la présente loi.",
  },
  "law_07_03:3": {
    summary: ["عند عدم الاتفاق، يمكن مراجعة الكراء بعد كل ثلاث سنوات على الأقل.", "À défaut d'accord, révision possible après chaque période de trois ans au moins.", "Without agreement, revision after each period of at least three years."],
    textFr: "Si aucun accord n'est intervenu entre les deux parties concernant les conditions de révision du montant du loyer et le taux de son augmentation, ce montant peut faire l'objet de révision après chaque période de trois ans au moins à compter de la date de l'accord sur le montant du loyer, de la date de sa révision d'un commun accord par les parties ou de la date de la dernière révision fixée par le tribunal, et ce conformément aux taux fixés dans la présente loi.",
  },
  "law_07_03:4": {
    summary: ["نسبة الزيادة: 8% للمحلات المعدة للسكنى و10% لغيرها.", "Taux : 8 % pour l'habitation, 10 % pour les autres locaux.", "Rate: 8% for housing, 10% for other premises."],
    textFr: "Le taux d'augmentation du montant du loyer est fixé ainsi qu'il suit : 8% pour les locaux à usage d'habitation ; 10% pour les autres locaux.",
  },
  "law_07_03:5": {
    summary: ["إذا لم يتجاوز الكراء 400 درهم شهريا، تقدر المحكمة نسبة الزيادة دون أن تفوق 50%.", "Loyer ≤ 400 DH/mois : le tribunal fixe le taux, sans dépasser 50 %.", "Rent ≤ 400 DH/month: the court sets the rate, up to 50%."],
    textFr: "Par dérogation aux deux taux indiqués à l'article 4 ci-dessus, il appartient au tribunal d'apprécier le taux d'augmentation du loyer si son montant n'excède pas quatre cent dirhams par mois sans que le taux d'augmentation fixé par le tribunal soit supérieur à 50%.",
  },
  "law_07_03:7": {
    summary: ["يطبق الكراء الجديد من تاريخ رفع الدعوى، أو من تاريخ توصل المكتري بالإنذار إذا رفعت الدعوى داخل ثلاثة أشهر.", "Le nouveau loyer s'applique à la date de l'action en justice, ou de la mise en demeure si l'action suit dans les trois mois.", "The new rent applies from the court action, or from the formal notice if the action follows within three months."],
    textFr: "Le montant nouveau du loyer est applicable à compter de la date à partir de laquelle l'action en justice a été introduite. Si le bailleur demande la révision du loyer par voie de mise en demeure adressée au locataire, le montant nouveau du loyer est applicable à compter de la date de réception par le locataire de cette mise en demeure, à condition que le bailleur introduise une action en justice dans les trois mois qui suivent la date de réception de ladite mise en demeure par le locataire.",
  },
  "lf_2027:": { summary: [
    "ابتداء من 1 يناير 2027: الدخل السنوي معفى إلى 60.000 درهم، ثم 10% إلى 80.000، و20% إلى 100.000، و34% إلى 180.000، و37% فوقها. المصاريف المهنية 45% في حدود 35.000 درهم. 700 درهم عن كل شخص في الكفالة في حدود 4.200 درهم. المقاول الذاتي: حجز 20% على ما يفوق 100.000 درهم من الخدمات لنفس الزبون.",
    "À partir du 1er janvier 2027 : revenu annuel exonéré jusqu'à 60 000 DH, puis 10 % jusqu'à 80 000, 20 % jusqu'à 100 000, 34 % jusqu'à 180 000 et 37 % au-delà. Frais professionnels : 45 %, plafonnés à 35 000 DH. 700 DH par personne à charge, plafonnés à 4 200 DH. Auto-entrepreneur : retenue de 20 % au-delà de 100 000 DH de services pour un même client.",
    "From 1 January 2027: annual income exempt up to 60,000 DH, then 10% up to 80,000, 20% up to 100,000, 34% up to 180,000 and 37% above. Professional expenses: 45%, capped at 35,000 DH. 700 DH per dependent, capped at 4,200 DH. Auto-entrepreneur: 20% withheld above 100,000 DH of services for one client.",
  ] },
  "cgi:59": { summary: ["في 2026، الخصم الجزافي عن المصاريف المهنية: 35% إذا لم يتجاوز الدخل الإجمالي السنوي 78.000 درهم، و25% فوقه في حدود 35.000 درهم.", "En 2026, frais professionnels : 35 % si le revenu brut annuel ≤ 78 000 DH, sinon 25 % plafonné à 35 000 DH.", "In 2026, professional expenses: 35% if annual gross ≤ 78,000 DH, else 25% capped at 35,000 DH."] },
  "cgi:73": { summary: ["جدول الضريبة على الدخل التصاعدي من 0% إلى 37%. في 2026: معفى إلى 40.000 درهم سنويا، ثم 10% إلى 60.000، و20% إلى 80.000، و30% إلى 100.000، و34% إلى 180.000، و37% فوقها.", "Barème progressif de l'IR de 0 % à 37 %. En 2026 : exonéré jusqu'à 40 000 DH par an, puis 10 % jusqu'à 60 000, 20 % jusqu'à 80 000, 30 % jusqu'à 100 000, 34 % jusqu'à 180 000 et 37 % au-delà.", "Progressive income-tax scale from 0% to 37%. In 2026: exempt up to 40,000 DH a year, then 10% up to 60,000, 20% up to 80,000, 30% up to 100,000, 34% up to 180,000 and 37% above."] },
  "cgi:74": { summary: ["في 2026، خصم 600 درهم سنويا عن كل شخص في الكفالة، في حدود 3.600 درهم (قانون المالية 2026).", "En 2026, réduction de 600 DH par an et par personne à charge, plafonnée à 3 600 DH (loi de finances 2026).", "In 2026, reduction of 600 DH a year per dependent, capped at 3,600 DH (2026 finance law)."] },
  "cgi:133": { summary: ["رسوم التسجيل: 4% للعقارات المبنية، 5% للأراضي العارية، 3% لأول بيع للسكن الاجتماعي؛ حد أدنى 100 درهم.", "Droits d'enregistrement : 4 % bâti, 5 % terrain nu, 3 % première vente de logement social ; minimum 100 DH.", "Registration duty: 4% built, 5% bare land, 3% first sale of social housing; minimum 100 DH."] },
  "cgi:133-III": { summary: [
    "قانون المالية 50.25 لسنة 2026: رسم تسجيل إضافي بنسبة 2% على الجزء من الثمن المؤدى بوسيلة غير الوسائل المنصوص عليها في المادة 11-II (التحويل البنكي، الشيك المسطر غير القابل للتظهير، الكمبيالة، الأداء الإلكتروني)، إذا تجاوز ثمن العقار 300.000 درهم، بالنسبة للعقود المحررة ابتداء من 1 يوليوز 2026. يجب أن يذكر العقد طريقة الأداء ومراجعه.",
    "Loi de finances n° 50-25 (2026) : droit d'enregistrement supplémentaire de 2 % sur la part du prix non réglée par un moyen prévu à l'article 11-II (virement, chèque barré non endossable, effet de commerce, paiement électronique), lorsque le prix d'un immeuble dépasse 300 000 DH, pour les actes établis à compter du 1er juillet 2026. L'acte doit mentionner le mode et les références du paiement.",
    "Finance law n° 50-25 (2026): an extra 2% registration duty on the part of the price not paid by a means listed in art. 11-II (bank transfer, crossed non-endorsable cheque, bill of exchange, electronic payment), when the property price exceeds 300,000 DH, for deeds drawn up from 1 July 2026. The deed must state the payment method and references.",
  ] },
  "cgi:ae": { summary: ["المقاول الذاتي: ضريبة نهائية 0,5% من رقم المعاملات (التجارة والصناعة والصناعة التقليدية) أو 1% (الخدمات)، في حدود 500.000 أو 200.000 درهم. في 2026، ما يفوق 80.000 درهم سنويا من الخدمات لنفس الزبون يخضع لحجز في المنبع بنسبة 30% (المادة 73).", "Auto-entrepreneur : IR libératoire de 0,5 % du CA (commerce, industrie, artisanat) ou 1 % (services), dans la limite de 500 000 ou 200 000 DH. En 2026, au-delà de 80 000 DH par an de services pour un même client : retenue à la source de 30 % (art. 73-II-G-8°).", "Auto-entrepreneur: final tax of 0.5% of turnover (trade, industry, crafts) or 1% (services), within 500,000 or 200,000 DH. In 2026, services above 80,000 DH a year to one client: 30% withholding (art. 73-II-G-8°)."] },
  "decree_notice:": { summary: ["الأطر ومن في حكمهم: شهر (أقل من سنة)، شهران (من سنة إلى 5)، ثلاثة أشهر (أكثر من 5). المستخدمون والعمال: 8 أيام، شهر، شهران.", "Cadres et assimilés : 1 mois (< 1 an), 2 mois (1 à 5 ans), 3 mois (> 5 ans). Employés et ouvriers : 8 jours, 1 mois, 2 mois.", "Managers: 1 month (< 1 year), 2 months (1-5 years), 3 months (> 5 years). Employees and workers: 8 days, 1 month, 2 months."] },
  "decree_smig:": { summary: ["الحد الأدنى للأجر في النشاطات غير الفلاحية: 17,92 درهم للساعة ابتداء من 1 يناير 2026.", "SMIG (activités non agricoles) : 17,92 DH de l'heure à compter du 1er janvier 2026.", "Minimum wage (non-agricultural): 17.92 DH an hour from 1 January 2026."] },
  "notary_fees:": { summary: [
    "جدول البيوع العقارية كما نشرته الصحافة بعد مصادقة مجلس الحكومة (13 دجنبر 2018): 4.000 درهم إلى 300.000 درهم؛ 1,5% من 300.001 إلى مليون؛ 1% أو 1,25% من مليون إلى 5 ملايين (تختلف المصادر)؛ 0,75% إلى 10 ملايين؛ 0,5% فوقها. مبالغ خاصة للسكن الاجتماعي والاقتصادي. لم تحدد المصادر هل تطبق النسبة على الثمن كله أو على كل شريحة، لذلك نعرض مجالا.",
    "Barème des ventes immobilières rapporté par la presse après l'approbation en Conseil de gouvernement (13 décembre 2018) : 4 000 DH jusqu'à 300 000 DH ; 1,5 % de 300 001 à 1 MDH ; 1 % ou 1,25 % de 1 à 5 MDH (selon les sources) ; 0,75 % jusqu'à 10 MDH ; 0,5 % au-delà. Montants spécifiques pour le logement social et économique. Les sources ne précisent pas si le taux s'applique au prix entier ou par tranche : nous affichons une fourchette.",
    "Property sale scale reported by the press after Government Council approval (13 December 2018): 4,000 DH up to 300,000 DH; 1.5% from 300,001 to 1 MDH; 1% or 1.25% from 1 to 5 MDH (sources differ); 0.75% up to 10 MDH; 0.5% above. Specific amounts for social and economic housing. Sources do not say whether the rate applies to the whole price or per band, so we show a range.",
  ] },
  "land_registry:": { summary: ["رسم التقييد بالرسم العقاري: 1,5% من الثمن زائد 100 درهم رسم ثابت، على ألا يقل المبلغ عن 500 درهم.", "Inscription à la conservation foncière : 1,5 % du prix plus 100 DH de droit fixe, avec un minimum de perception de 500 DH.", "Land registry entry: 1.5% of the price plus a 100 DH fixed fee, with a 500 DH minimum."] },
};
