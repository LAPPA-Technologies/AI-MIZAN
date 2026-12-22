import type { Guide, GuideSection } from "./guidesData";
import { officialPdfFor } from "./lawSafety";

// Practical guides written from the official Arabic texts stored in data/laws-v2
// (Labour Code consolidated 16 July 2026, Family Code consolidated 29 July 2021) and
// from law 07-03. The English text is an unofficial summary.
// Each article links to its page in the official PDF; scripts/check-guides.ts checks
// those pages and that every article named in a section is linked.

type Tri = [ar: string, fr: string, en: string];
type Law = "labor_code" | "family_code" | "law_07_03";

export const ARTICLE_PAGES: Record<Exclude<Law, "law_07_03">, Record<string, number>> = {
  labor_code: { 13: 13, 14: 13, 33: 19, 34: 20, 40: 22, 43: 23, 44: 23, 47: 24, 48: 24, 49: 24, 51: 25, 52: 25, 64: 27, 65: 28, 72: 30, 73: 30, 74: 31, 75: 31, 76: 31, 78: 32, 231: 71, 232: 71, 240: 73, 242: 73, 245: 74, 246: 74, 249: 75, 251: 75, 252: 76, 254: 76, 263: 78, 395: 110 },
  family_code: { 79: 34, 80: 34, 81: 34, 82: 35, 83: 35, 84: 35, 85: 36, 86: 36, 87: 36, 88: 36, 89: 37, 94: 38, 97: 38, 98: 39, 100: 39, 114: 43, 115: 43, 120: 44, 121: 44, 128: 45, 166: 54, 168: 54, 171: 55, 175: 56, 179: 57, 180: 58, 181: 58, 182: 58, 183: 58, 189: 59, 190: 59, 191: 60, 192: 60, 198: 61, 199: 61, 200: 61, 202: 62 },
};

const RENT_LAW_PDF =
  "https://adala.justice.gov.ma/api/uploads/2024/03/05/R%C3%A9vision%20du%20montant%20du%20loyer-1709645854228.pdf";

function section(id: string, title: Tri, content: Tri, law: Law, articles: number[]): GuideSection {
  return {
    id,
    titleAr: title[0], titleFr: title[1], titleEn: title[2],
    contentAr: content[0], contentFr: content[1], contentEn: content[2],
    articleRefs: articles.map((n) => ({
      number: String(n),
      code: law,
      labelAr: "",
      url: law === "law_07_03" ? RENT_LAW_PDF : `${officialPdfFor(law)}#page=${ARTICLE_PAGES[law][n]}`,
    })),
  };
}

const faq = (q: Tri, a: Tri): Guide["faqs"][number] => ({
  questionAr: q[0], questionFr: q[1], questionEn: q[2],
  answerAr: a[0], answerFr: a[1], answerEn: a[2],
});

const DATES = { publishedAt: "2026-12-20", updatedAt: "2026-12-20" };

export const PRACTICAL_GUIDES: Guide[] = [
  {
    slug: "demission-maroc",
    titleAr: "الاستقالة من العمل في المغرب: الخطوات والحقوق",
    titleFr: "Démissionner au Maroc : étapes et droits",
    titleEn: "Resigning in Morocco: steps and rights",
    descriptionAr: "كيف تقدم استقالة صحيحة، وما هو أجل الإخطار، وما الذي تستحقه عند المغادرة وفق مدونة الشغل.",
    descriptionFr: "Comment démissionner valablement, quel préavis respecter et ce qui vous est dû au départ, selon le Code du travail.",
    descriptionEn: "Unofficial English summary: how to resign validly, the notice period and what you are owed when you leave.",
    category: "labor", relatedLawCode: "labor_code", readingTimeMinutes: 4, ...DATES,
    keyPoints: {
      ar: ["يجب المصادقة على صحة إمضاء الاستقالة لدى الجهة المختصة", "احترم أجل الإخطار، وإلا قد تؤدي تعويضا لمشغلك", "تستحق شهادة الشغل داخل 8 أيام، وتعويضا عن العطلة التي لم تستفد منها"],
      fr: ["La signature de la démission doit être légalisée par l'autorité compétente", "Respectez le préavis, sinon vous pouvez devoir une indemnité à l'employeur", "Vous avez droit au certificat de travail sous 8 jours et au paiement des congés non pris"],
      en: ["The signature on the resignation must be certified by the competent authority", "Respect the notice period, or you may owe the employer compensation", "You are owed a work certificate within 8 days and pay for unused leave"],
    },
    sections: [
      section("steps", ["الخطوات", "Les étapes", "Steps"], [
        `هذه الخطوات تخص عقد الشغل غير محدد المدة.

- اكتب رسالة الاستقالة وصادق على صحة إمضائها لدى الجهة المختصة (المادة 34).
- بلغ الرسالة إلى المشغل واحتفظ بما يثبت تاريخ التبليغ.
- توجه نسخة من رسالة الاستقالة إلى العون المكلف بتفتيش الشغل (المادة 64).
- يبدأ أجل الإخطار من اليوم الموالي للتبليغ (المادة 44).`,
        `Ces étapes concernent le contrat à durée indéterminée.

- Rédigez la lettre de démission et faites légaliser votre signature par l'autorité compétente (art. 34).
- Remettez la lettre à l'employeur et gardez une preuve de la date.
- Une copie de la lettre de démission est adressée à l'agent chargé de l'inspection du travail (art. 64).
- Le préavis commence le lendemain de la notification (art. 44).`,
        `These steps concern open-ended contracts.

- Write the resignation letter and have your signature certified by the competent authority (art. 34).
- Give the letter to the employer and keep proof of the date.
- A copy of the resignation letter goes to the labour inspection officer (art. 64).
- Notice starts the day after notification (art. 44).`], "labor_code", [34, 44, 64]),
      section("notice", ["أجل الإخطار", "Le préavis", "Notice period"], [
        `حدد المرسوم 2.04.469 الآجال الدنيا التالية:

| الأقدمية | الأطر ومن في حكمهم | المستخدمون والعمال |
|---|---|---|
| أقل من سنة | شهر | 8 أيام |
| من سنة إلى 5 سنوات | شهران | شهر |
| أكثر من 5 سنوات | 3 أشهر | شهران |

يستمر الطرفان في احترام التزاماتهما خلال هذا الأجل (المادة 47). ولك رخص تغيب مؤدى عنها للبحث عن شغل آخر: ساعتان في اليوم، في حدود 8 ساعات في الأسبوع أو 30 ساعة في كل 30 يوما (المادتان 48 و49).

إذا غادرت قبل انتهاء الأجل، فقد تؤدي للمشغل تعويضا يعادل أجر المدة المتبقية، ما لم يرتكب المشغل خطأ جسيما (المادة 51). ويعفى الطرفان من الإخطار في حالة القوة القاهرة (المادة 43).`,
        `Le décret n° 2-04-469 fixe ces durées minimales :

| Ancienneté | Cadres et assimilés | Employés et ouvriers |
|---|---|---|
| Moins d'un an | 1 mois | 8 jours |
| De 1 à 5 ans | 2 mois | 1 mois |
| Plus de 5 ans | 3 mois | 2 mois |

Pendant le préavis, chacun respecte ses obligations (art. 47). Vous avez droit à des absences payées pour chercher un autre emploi : 2 heures par jour, dans la limite de 8 heures par semaine ou 30 heures par période de 30 jours (art. 48 et 49).

Si vous partez avant la fin, vous pouvez devoir à l'employeur une indemnité égale au salaire de la période restante, sauf faute grave de sa part (art. 51). La force majeure dispense de préavis (art. 43).`,
        `Decree 2-04-469 sets these minimum periods:

| Seniority | Managers | Employees and workers |
|---|---|---|
| Under 1 year | 1 month | 8 days |
| 1 to 5 years | 2 months | 1 month |
| Over 5 years | 3 months | 2 months |

Both sides keep to their obligations during notice (art. 47). You get paid time off to look for work: 2 hours a day, up to 8 hours a week or 30 hours per 30 days (arts. 48 and 49).

If you leave early, you may owe the employer the wages of the remaining period, unless the employer committed serious misconduct (art. 51). Force majeure removes the notice duty (art. 43).`], "labor_code", [43, 47, 48, 49, 51]),
      section("dues", ["ما تستحقه عند المغادرة", "Ce qui vous est dû au départ", "What you are owed"], [
        `- شهادة الشغل داخل أجل أقصاه 8 أيام (المادة 72).
- تعويض عن أيام العطلة السنوية التي لم تستفد منها، أيا كان سبب انتهاء العقد (المواد 251 و252 و254).
- الأجر المستحق إلى آخر يوم عمل.

التعويض عن الفصل مقرر للأجير الذي يفصله المشغل (المادة 52).`,
        `- Le certificat de travail sous 8 jours au plus (art. 72).
- Une indemnité pour les congés annuels non pris, quelle que soit la cause de la fin du contrat (art. 251, 252 et 254).
- Le salaire dû jusqu'au dernier jour travaillé.

L'indemnité de licenciement est prévue pour le salarié licencié par l'employeur (art. 52).`,
        `- A work certificate within 8 days at most (art. 72).
- Compensation for unused annual leave, whatever ended the contract (arts. 251, 252 and 254).
- Wages owed up to the last day worked.

Severance pay is provided for employees dismissed by the employer (art. 52).`], "labor_code", [52, 72, 251, 252, 254]),
      section("special", ["حالات خاصة", "Cas particuliers", "Special cases"], [
        `**العقد محدد المدة:** إنهاؤه قبل أجله يوجب تعويضا للطرف الآخر يعادل أجور المدة المتبقية، إلا في حالة الخطأ الجسيم للطرف الآخر أو القوة القاهرة (المادة 33).

**المغادرة بسبب خطأ جسيم من المشغل:** السب الفادح، والعنف، والتحرش الجنسي، والتحريض على الفساد. إذا ثبت أحد هذه الأخطاء، تعتبر المغادرة بمثابة فصل تعسفي (المادة 40).`,
        `**Contrat à durée déterminée :** le rompre avant terme oblige à verser à l'autre partie l'équivalent des salaires restants, sauf faute grave de celle-ci ou force majeure (art. 33).

**Départ causé par une faute grave de l'employeur :** insulte grave, violence, harcèlement sexuel, incitation à la débauche. Si la faute est établie, le départ est assimilé à un licenciement abusif (art. 40).`,
        `**Fixed-term contract:** ending it early means paying the other side the remaining wages, except for that side's serious misconduct or force majeure (art. 33).

**Leaving because of the employer's serious misconduct:** grave insult, violence, sexual harassment or incitement to debauchery. If proven, leaving counts as unfair dismissal (art. 40).`], "labor_code", [33, 40]),
    ],
    faqs: [faq(["هل تكفي رسالة استقالة غير مصادق عليها؟", "Une lettre non légalisée suffit-elle ?", "Is an uncertified letter enough?"], ["تنص المادة 34 على استقالة مصادق على صحة إمضائها لدى الجهة المختصة.", "L'article 34 prévoit une démission dont la signature est légalisée par l'autorité compétente.", "Article 34 provides for a resignation whose signature is certified by the competent authority."])],
  },
  {
    slug: "conge-annuel-maroc",
    titleAr: "العطلة السنوية المؤدى عنها: كم يوما تستحق؟",
    titleFr: "Congé annuel payé : combien de jours avez-vous ?",
    titleEn: "Paid annual leave: how many days are you owed?",
    descriptionAr: "مدة العطلة السنوية، الزيادة حسب الأقدمية، التجزئة، والتعويض عن الأيام غير المستفاد منها.",
    descriptionFr: "Durée du congé annuel, majoration pour ancienneté, fractionnement et paiement des jours non pris.",
    descriptionEn: "Unofficial English summary: length of annual leave, seniority days, splitting leave and pay for unused days.",
    category: "labor", relatedCalculator: "conges", relatedLawCode: "labor_code", readingTimeMinutes: 4, ...DATES,
    keyPoints: {
      ar: ["تستحق العطلة بعد 6 أشهر متصلة من الشغل", "يوم ونصف عن كل شهر، ويومان لمن لا يتجاوز سنهم 18 سنة", "التنازل المسبق عن العطلة باطل ولو مقابل تعويض"],
      fr: ["Le droit au congé s'ouvre après 6 mois de travail continu", "1,5 jour par mois, 2 jours pour les salariés de 18 ans au plus", "Renoncer d'avance au congé est nul, même contre paiement"],
      en: ["Leave is due after 6 continuous months of work", "1.5 days a month, or 2 days for employees aged 18 or under", "Giving up leave in advance is void, even for money"],
    },
    sections: [
      section("length", ["مدة العطلة", "Durée du congé", "Length of leave"], [
        `بعد 6 أشهر متصلة في نفس المقاولة، تستحق (المادة 231):

- يوما ونصف يوم من الشغل الفعلي عن كل شهر؛
- يومين عن كل شهر إذا كان سنك لا يتجاوز 18 سنة.

يضاف يوم ونصف عن كل 5 سنوات كاملة من الشغل، دون أن يتجاوز المجموع 30 يوما من الشغل الفعلي (المادة 232). وقد يمنحك العقد أو الاتفاقية الجماعية أكثر من ذلك.`,
        `Après 6 mois continus dans la même entreprise, vous avez droit à (art. 231) :

- 1,5 jour de travail effectif par mois ;
- 2 jours par mois si vous avez 18 ans au plus.

S'ajoute 1,5 jour par période entière de 5 ans de travail, sans dépasser 30 jours de travail effectif au total (art. 232). Le contrat ou la convention collective peut prévoir plus.`,
        `After 6 continuous months in the same company you are owed (art. 231):

- 1.5 working days per month;
- 2 days per month if you are 18 or under.

Add 1.5 days for each full 5 years of work, up to 30 working days in total (art. 232). Your contract or collective agreement may give more.`], "labor_code", [231, 232]),
      section("dates", ["تحديد التواريخ والتجزئة", "Dates et fractionnement", "Dates and splitting"], [
        `- يحدد المشغل التواريخ بعد استشارة المعنيين، مع مراعاة الحالة العائلية والأقدمية (المادة 245).
- يجب إطلاعك على جدول المغادرة قبل 30 يوما على الأقل من تاريخ المغادرة (المادة 246).
- يمكن تجزئة العطلة أو جمعها على سنتين متتاليتين باتفاق الطرفين، على ألا تقل العطلة التي تقضيها سنويا عن 12 يوم شغل يتخللها يومان من الراحة الأسبوعية (المادة 240).`,
        `- L'employeur fixe les dates après consultation des intéressés, en tenant compte de la situation de famille et de l'ancienneté (art. 245).
- Le calendrier des départs doit vous être communiqué au moins 30 jours avant le départ (art. 246).
- Le congé peut être fractionné ou cumulé sur deux années consécutives d'un commun accord, sans descendre sous 12 jours ouvrables par an comprenant deux jours de repos hebdomadaire (art. 240).`,
        `- The employer sets the dates after consulting those concerned, considering family situation and seniority (art. 245).
- You must see the leave schedule at least 30 days before departure (art. 246).
- Leave can be split or combined over two consecutive years by agreement, but not below 12 working days a year including two weekly rest days (art. 240).`], "labor_code", [240, 245, 246]),
      section("pay", ["الأجر والأيام غير المستفاد منها", "Paiement et jours non pris", "Pay and unused days"], [
        `- خلال العطلة تتقاضى ما كنت ستتقاضاه لو بقيت في شغلك (المادة 249).
- يمنع إنجاز أشغال بمقابل خلال العطلة (المادة 263).
- كل اتفاق على التنازل المسبق عن العطلة باطل، ولو مقابل تعويض (المادة 242).
- عند انتهاء العقد تستحق تعويضا عن الأيام التي لم تستفد منها، أيا كان سبب الانتهاء (المادتان 252 و254). ويشترط أن تكون قد اشتغلت شهرا على الأقل لدى نفس المشغل.`,
        `- Pendant le congé, vous touchez ce que vous auriez gagné en travaillant (art. 249).
- Il est interdit d'effectuer un travail rémunéré pendant le congé (art. 263).
- Tout accord de renonciation anticipée au congé est nul, même contre indemnité (art. 242).
- À la fin du contrat, les jours non pris sont indemnisés, quelle que soit la cause (art. 252 et 254), si vous avez travaillé au moins un mois chez le même employeur.`,
        `- During leave you receive what you would have earned at work (art. 249).
- Paid work during leave is forbidden (art. 263).
- Any agreement giving up leave in advance is void, even for compensation (art. 242).
- When the contract ends, unused days are compensated whatever the reason (arts. 252 and 254), if you worked at least one month for the same employer.`], "labor_code", [242, 249, 252, 254, 263]),
    ],
    faqs: [faq(["هل يمكن تعويض العطلة بالمال مع الاستمرار في العمل؟", "Peut-on remplacer le congé par de l'argent en restant en poste ?", "Can leave be replaced by money while still employed?"], ["لا يصح الاتفاق على التخلي عن العطلة ولو مقابل تعويض (المادة 242).", "Un accord pour renoncer au congé est nul, même contre indemnité (art. 242).", "An agreement to give up leave is void, even for compensation (art. 242)."])],
  },
  {
    slug: "solde-tout-compte-certificat-travail",
    titleAr: "شهادة الشغل وتوصيل تصفية كل حساب",
    titleFr: "Certificat de travail et solde de tout compte",
    titleEn: "Work certificate and final settlement receipt",
    descriptionAr: "ما الذي يجب أن يسلمه المشغل عند انتهاء العقد، وكيف تتراجع عن توصيل التصفية داخل 60 يوما.",
    descriptionFr: "Ce que l'employeur doit remettre à la fin du contrat, et comment revenir sur le reçu pour solde de tout compte sous 60 jours.",
    descriptionEn: "Unofficial English summary: what the employer must hand over when a contract ends, and how to withdraw a settlement receipt within 60 days.",
    category: "labor", relatedLawCode: "labor_code", readingTimeMinutes: 3, ...DATES,
    keyPoints: {
      ar: ["شهادة الشغل تسلم داخل 8 أيام من انتهاء العقد", "يمكنك التراجع عن توصيل تصفية كل حساب خلال 60 يوما من توقيعه", "اقرأ التفاصيل والمبالغ قبل كتابة «قرأت ووافقت»"],
      fr: ["Le certificat de travail est remis sous 8 jours après la fin du contrat", "Vous pouvez revenir sur le reçu pour solde de tout compte pendant 60 jours", "Lisez le détail des sommes avant d'écrire « lu et approuvé »"],
      en: ["The work certificate is due within 8 days of the end of the contract", "You can withdraw a settlement receipt for 60 days after signing", "Read the breakdown before writing \"read and approved\""],
    },
    sections: [
      section("certificate", ["شهادة الشغل", "Le certificat de travail", "Work certificate"], [
        `يسلمها المشغل داخل أجل أقصاه 8 أيام من انتهاء العقد (المادة 72). وتقتصر على تاريخ الالتحاق، وتاريخ المغادرة، ومناصب الشغل. ولا تضاف المؤهلات والخدمات إلا باتفاق الطرفين.

يعاقب عدم تسليمها في الأجل بغرامة من 300 إلى 500 درهم (المادة 78)، وقد يلزم المشغل بأداء تعويض (المادة 72).`,
        `L'employeur le remet dans un délai maximal de 8 jours après la fin du contrat (art. 72). Il indique seulement la date d'entrée, la date de sortie et les postes occupés. Les qualifications et services rendus ne s'ajoutent que d'un commun accord.

Ne pas le remettre à temps est puni d'une amende de 300 à 500 DH (art. 78), et l'employeur peut devoir une indemnité (art. 72).`,
        `The employer must provide it within 8 days of the end of the contract (art. 72). It states only the start date, end date and positions held. Qualifications and services are added only by agreement.

Failing to provide it on time carries a fine of 300 to 500 DH (art. 78), and the employer may owe compensation (art. 72).`], "labor_code", [72, 78]),
      section("receipt", ["توصيل تصفية كل حساب", "Le reçu pour solde de tout compte", "Settlement receipt"], [
        `هو التوصيل الذي تسلمه للمشغل عند انتهاء العقد لتصفية الأداءات (المادة 73). ويجب أن يتضمن، وإلا كان باطلا (المادة 74):

- المبلغ المدفوع كاملا مع بيان مفصل للأداءات؛
- أجل السقوط المحدد في 60 يوما، مكتوبا بخط واضح؛
- الإشارة إلى أنه محرر في نظيرين، يسلم أحدهما لك.

يسبق توقيعك عبارة «قرأت ووافقت». وإذا كان الأجير أميا، يوقعه بالعطف أيضا العون المكلف بتفتيش الشغل.`,
        `C'est le reçu que vous remettez à l'employeur à la fin du contrat pour solder les paiements (art. 73). Il doit contenir, sous peine de nullité (art. 74) :

- la somme totale versée, avec le détail des paiements ;
- le délai de forclusion de 60 jours, écrit lisiblement ;
- la mention qu'il est établi en deux exemplaires, dont un pour vous.

Votre signature est précédée de « lu et approuvé ». Si le salarié ne sait pas lire, l'agent de l'inspection du travail contresigne le reçu.`,
        `This is the receipt you give the employer when the contract ends (art. 73). To be valid it must contain (art. 74):

- the full amount paid, with a breakdown;
- the 60-day time limit, clearly written;
- a statement that there are two copies, one for you.

Your signature follows the words "read and approved". If the employee cannot read, the labour inspection officer countersigns.`], "labor_code", [73, 74]),
      section("withdraw", ["كيف تتراجع عن التوصيل؟", "Comment revenir sur le reçu ?", "How to withdraw it"], [
        `خلال 60 يوما من التوقيع (المادة 75):

- وجه إلى المشغل رسالة مضمونة مع إشعار بالتوصل، أو ارفع دعوى أمام المحكمة؛
- حدد الحقوق التي ما زلت متمسكا بها، لأن التراجع لا يعتد به دون ذلك.

بعد التراجع الصحيح، يصبح التوصيل مجرد إثبات للمبالغ المذكورة فيه (المادة 76). وتتقادم الحقوق الناتجة عن عقد الشغل بمرور سنتين (المادة 395)، أما دعوى الفصل فأجلها 90 يوما من التوصل بمقرر الفصل (المادة 65).`,
        `Dans les 60 jours suivant la signature (art. 75) :

- envoyez à l'employeur une lettre recommandée avec accusé de réception, ou saisissez le tribunal ;
- précisez les droits que vous maintenez, condition pour que la dénonciation compte.

Après une dénonciation régulière, le reçu ne prouve plus que les sommes indiquées (art. 76). Les droits issus du contrat de travail se prescrivent par deux ans (art. 395), mais l'action contre un licenciement doit être engagée dans les 90 jours de la réception de la décision (art. 65).`,
        `Within 60 days of signing (art. 75):

- send the employer a registered letter with acknowledgement of receipt, or go to court;
- list the rights you still claim, or the withdrawal does not count.

After a valid withdrawal the receipt only proves the sums it lists (art. 76). Rights under an employment contract lapse after two years (art. 395), but a dismissal claim must be filed within 90 days of receiving the decision (art. 65).`], "labor_code", [65, 75, 76, 395]),
    ],
    faqs: [faq(["وقعت التوصيل، هل ضاعت حقوقي؟", "J'ai signé le reçu, ai-je perdu mes droits ?", "I signed the receipt. Have I lost my rights?"], ["يمكنك التراجع خلال 60 يوما من التوقيع مع تحديد الحقوق التي تتمسك بها (المادة 75).", "Vous pouvez le dénoncer dans les 60 jours en précisant les droits maintenus (art. 75).", "You can withdraw it within 60 days by listing the rights you still claim (art. 75)."])],
  },
  {
    slug: "periode-essai-maroc",
    titleAr: "فترة الاختبار في عقد الشغل",
    titleFr: "La période d'essai au Maroc",
    titleEn: "Trial period in Morocco",
    descriptionAr: "المدد القصوى لفترة الاختبار، التجديد، وأجل الإخطار عند إنهائها.",
    descriptionFr: "Durées maximales de la période d'essai, renouvellement et préavis en cas de rupture.",
    descriptionEn: "Unofficial English summary: maximum trial periods, renewal and notice when ending one.",
    category: "labor", relatedLawCode: "labor_code", readingTimeMinutes: 3, ...DATES,
    keyPoints: {
      ar: ["المدة تختلف بين الأطر والمستخدمين والعمال", "يمكن التجديد مرة واحدة في العقد غير محدد المدة", "بعد أسبوع من الشغل، يلزم أجل إخطار قصير لإنهائها"],
      fr: ["La durée dépend de la catégorie : cadre, employé ou ouvrier", "Un seul renouvellement dans le contrat à durée indéterminée", "Après une semaine de travail, un court préavis est obligatoire"],
      en: ["Length depends on category: manager, employee or worker", "One renewal only in an open-ended contract", "After one week of work, short notice is required"],
    },
    sections: [
      section("length", ["المدد القصوى", "Durées maximales", "Maximum length"], [
        `**العقد غير محدد المدة (المادة 14):**

| الفئة | المدة |
|---|---|
| الأطر وأشباههم | 3 أشهر |
| المستخدمون | شهر ونصف |
| العمال | 15 يوما |

يمكن التجديد مرة واحدة.

**العقد محدد المدة (المادة 14):** يوم عن كل أسبوع شغل في حدود أسبوعين إذا كانت مدة العقد أقل من 6 أشهر، وشهر واحد إذا كانت تفوق 6 أشهر.

ويمكن للعقد أو الاتفاقية الجماعية أو النظام الداخلي أن ينص على مدد أقل.`,
        `**Contrat à durée indéterminée (art. 14) :**

| Catégorie | Durée |
|---|---|
| Cadres et assimilés | 3 mois |
| Employés | 1 mois et demi |
| Ouvriers | 15 jours |

Un seul renouvellement est possible.

**Contrat à durée déterminée (art. 14) :** un jour par semaine de travail, dans la limite de deux semaines, si le contrat dure moins de 6 mois ; un mois s'il dure plus de 6 mois.

Le contrat, la convention collective ou le règlement intérieur peuvent prévoir des durées plus courtes.`,
        `**Open-ended contract (art. 14):**

| Category | Length |
|---|---|
| Managers | 3 months |
| Employees | 1.5 months |
| Workers | 15 days |

It can be renewed once.

**Fixed-term contract (art. 14):** one day per week of work, up to two weeks, for contracts under 6 months; one month for contracts over 6 months.

The contract, collective agreement or internal rules may set shorter periods.`], "labor_code", [14]),
      section("end", ["إنهاء فترة الاختبار", "Mettre fin à l'essai", "Ending the trial"], [
        `يمكن لأي طرف إنهاؤها دون أجل إخطار ولا تعويض. لكن إذا قضى الأجير أسبوعا على الأقل في الشغل، وجب الإخطار، ما لم يرتكب خطأ جسيما (المادة 13):

- قبل يومين لمن يتقاضى أجره باليوم أو الأسبوع أو كل 15 يوما؛
- قبل 8 أيام لمن يتقاضى أجره بالشهر.

وإذا فصل الأجير بعد انتهاء فترة الاختبار دون خطأ جسيم، فله أجل إخطار لا يقل عن 8 أيام.`,
        `Chaque partie peut y mettre fin sans préavis ni indemnité. Mais après au moins une semaine de travail, un préavis est dû, sauf faute grave du salarié (art. 13) :

- 2 jours pour un salarié payé à la journée, à la semaine ou à la quinzaine ;
- 8 jours pour un salarié payé au mois.

Si le salarié est licencié après la période d'essai sans faute grave, son préavis est d'au moins 8 jours.`,
        `Either side can end it without notice or compensation. After at least one week of work, notice is due unless the employee committed serious misconduct (art. 13):

- 2 days if paid daily, weekly or fortnightly;
- 8 days if paid monthly.

An employee dismissed after the trial without serious misconduct gets at least 8 days' notice.`], "labor_code", [13]),
    ],
    faqs: [faq(["هل يمكن تجديد فترة الاختبار مرتين؟", "Peut-on renouveler l'essai deux fois ?", "Can the trial be renewed twice?"], ["لا، يمكن تجديدها مرة واحدة فقط (المادة 14).", "Non, un seul renouvellement est possible (art. 14).", "No, only once (art. 14)."])],
  },
  {
    slug: "procedure-divorce-maroc",
    titleAr: "الطلاق والتطليق في المغرب: المسطرة خطوة بخطوة",
    titleFr: "Divorcer au Maroc : la procédure pas à pas",
    titleEn: "Divorce in Morocco: the procedure step by step",
    descriptionAr: "أنواع الطلاق، الوثائق، محاولة الصلح، الآجال ومستحقات الزوجة والأطفال وفق مدونة الأسرة.",
    descriptionFr: "Types de divorce, documents, tentative de conciliation, délais et droits de l'épouse et des enfants selon le Code de la famille.",
    descriptionEn: "Unofficial English summary: types of divorce, documents, reconciliation, time limits and entitlements.",
    category: "family", relatedLawCode: "family_code", readingTimeMinutes: 6, ...DATES,
    keyPoints: {
      ar: ["كل طلاق يمر عبر المحكمة", "دعوى الشقاق متاحة للزوجين، ويفصل فيها داخل 6 أشهر", "المبالغ المستحقة تحددها المحكمة حسب كل حالة"],
      fr: ["Tout divorce passe par le tribunal", "La discorde (chiqaq) est ouverte aux deux époux et jugée sous 6 mois", "Les montants dus sont fixés par le tribunal, au cas par cas"],
      en: ["Every divorce goes through the court", "Discord (chiqaq) is open to both spouses and decided within 6 months", "The court sets the amounts case by case"],
    },
    sections: [
      section("types", ["أي مسطرة تناسب وضعيتك؟", "Quelle procédure ?", "Which procedure?"], [
        `| المسطرة | من يطلبها | المادة |
|---|---|---|
| الطلاق بإذن المحكمة | الزوج، أو الزوجة إذا ملكها هذا الحق | 79 و89 |
| الطلاق بالاتفاق | بعد اتفاق الزوجين، يقدم الطلب كلاهما أو أحدهما | 114 |
| الطلاق بالخلع | باتفاق الزوجين مقابل بدل | 115 |
| التطليق للشقاق | الزوجان أو أحدهما | 94 |
| التطليق لسبب محدد | الزوجة | 98 |

الأسباب المحددة في المادة 98 هي: الإخلال بشرط في عقد الزواج، والضرر، وعدم الإنفاق، والغيبة، والعيب، والإيلاء والهجر.`,
        `| Procédure | Qui la demande | Article |
|---|---|---|
| Divorce avec autorisation du tribunal | L'époux, ou l'épouse si ce droit lui a été accordé | 79 et 89 |
| Divorce par consentement mutuel | Après accord des époux, l'un d'eux ou les deux | 114 |
| Divorce par khol' | Par accord, moyennant compensation | 115 |
| Divorce pour discorde (chiqaq) | Les deux époux ou l'un d'eux | 94 |
| Divorce pour une cause précise | L'épouse | 98 |

Les causes de l'article 98 sont : manquement à une condition de l'acte de mariage, préjudice, défaut d'entretien, absence, vice rédhibitoire, serment de continence ou délaissement.`,
        `| Procedure | Who can ask | Article |
|---|---|---|
| Divorce authorised by the court | Husband, or wife if given that right | 79 and 89 |
| Mutual consent | Once the spouses agree, either or both | 114 |
| Khol' | By agreement, for compensation | 115 |
| Discord (chiqaq) | Both spouses or one of them | 94 |
| Divorce for a specific cause | Wife | 98 |

Article 98 lists: breach of a marriage contract condition, harm, lack of maintenance, absence, defect, and oath of abstinence or abandonment.`], "family_code", [79, 89, 94, 98, 114, 115]),
      section("steps", ["خطوات الطلاق بإذن المحكمة", "Étapes du divorce avec autorisation", "Steps of court-authorised divorce"], [
        `- **الطلب:** يقدم إلى المحكمة التي يوجد بدائرتها بيت الزوجية، ثم موطن الزوجة، ثم محل إقامتها، ثم مكان إبرام العقد، حسب الترتيب (المادة 79).
- **الوثائق:** هوية الزوجين ومهنتهما وعنوانهما، وعدد الأطفال وسنهم ووضعهم الصحي والدراسي، ومستند الزوجية، وما يثبت الوضعية المادية للزوج (المادة 80).
- **الصلح:** تستدعي المحكمة الزوجين. وإذا كان لهما أطفال، تجري محاولتان تفصل بينهما 30 يوما على الأقل (المادتان 81 و82).
- **الإيداع:** إذا تعذر الصلح، يودع الزوج المبلغ الذي تحدده المحكمة داخل أجل أقصاه 30 يوما (المادة 83). وإذا لم يودعه، اعتبر متراجعا عن الطلاق (المادة 86).
- **التوثيق والقرار:** يوثق الطلاق لدى عدلين، ثم تصدر المحكمة قرارا معللا يشمل الحضانة والزيارة والمستحقات (المادتان 87 و88).`,
        `- **La demande :** au tribunal du lieu du domicile conjugal, sinon du domicile de l'épouse, de sa résidence, puis du lieu du mariage, dans cet ordre (art. 79).
- **Les documents :** identité, profession et adresse des époux, nombre d'enfants, âge, santé et scolarité, preuve du mariage et justificatifs de la situation financière de l'époux (art. 80).
- **La conciliation :** le tribunal convoque les époux. S'il y a des enfants, deux tentatives ont lieu à 30 jours d'intervalle au moins (art. 81 et 82).
- **Le dépôt :** si la conciliation échoue, l'époux dépose la somme fixée par le tribunal sous 30 jours au plus (art. 83). À défaut, il est réputé renoncer au divorce (art. 86).
- **L'acte et la décision :** le divorce est constaté par deux adouls, puis le tribunal rend une décision motivée sur la garde, la visite et les droits dus (art. 87 et 88).`,
        `- **Application:** to the court of the marital home, otherwise the wife's domicile, her residence, then the place of marriage, in that order (art. 79).
- **Documents:** the spouses' identity, occupation and address, the children's number, age, health and schooling, proof of marriage and proof of the husband's finances (art. 80).
- **Reconciliation:** the court summons the spouses. With children, there are two attempts at least 30 days apart (arts. 81 and 82).
- **Deposit:** if that fails, the husband deposits the sum set by the court within 30 days at most (art. 83). Otherwise he is deemed to have withdrawn (art. 86).
- **Deed and decision:** two adouls record the divorce, then the court issues a reasoned decision on custody, visits and entitlements (arts. 87 and 88).`], "family_code", [79, 80, 81, 82, 83, 86, 87, 88]),
      section("discord", ["مسطرة الشقاق", "La procédure de discorde", "Discord procedure"], [
        `يمكن للزوجين أو لأحدهما طلب حل نزاع يخاف منه الشقاق. وتحاول المحكمة الصلح أولا (المادة 94).

إذا تعذر الصلح، تحكم المحكمة بالتطليق وبالمستحقات، وتراعي مسؤولية كل من الزوجين عن سبب الفراق. ويفصل في الدعوى داخل أجل لا يتجاوز 6 أشهر من تقديم الطلب (المادة 97).

ويمكن للزوجة أيضا اللجوء إلى هذه المسطرة إذا لم تثبت الضرر (المادة 100)، أو إذا لم يستجب الزوج لطلب الخلع (المادة 120).`,
        `Les époux, ou l'un d'eux, peuvent demander au tribunal de régler un différend risquant de mener à la discorde. Le tribunal tente d'abord la conciliation (art. 94).

Si elle échoue, il prononce le divorce et fixe les droits dus, en tenant compte de la responsabilité de chacun. L'affaire est jugée dans les 6 mois au plus suivant la demande (art. 97).

L'épouse peut aussi y recourir si elle ne prouve pas le préjudice (art. 100) ou si l'époux refuse le khol' (art. 120).`,
        `Either or both spouses can ask the court to settle a dispute that risks discord. The court first attempts reconciliation (art. 94).

If that fails, it grants the divorce and sets entitlements, considering each spouse's responsibility. The case is decided within 6 months of the application (art. 97).

The wife can also use it if she cannot prove harm (art. 100) or if the husband refuses khol' (art. 120).`], "family_code", [94, 97, 100, 120]),
      section("rights", ["المستحقات والآثار", "Droits et effets", "Entitlements and effects"], [
        `- **الزوجة:** الصداق المؤخر إن وجد، ونفقة العدة، والمتعة، والسكن خلال العدة (المادة 84).
- **تقدير المتعة:** تراعى فترة الزواج، والوضعية المالية للزوج، وأسباب الطلاق، ومدى تعسف الزوج (المادة 84). لا تحدد هذه المادة مبلغا ثابتا.
- **الأطفال:** تحدد مستحقاتهم مع مراعاة وضعيتهم المعيشية والتعليمية قبل الطلاق (المادة 85).
- **التدابير المؤقتة:** يمكن للمحكمة اتخاذها لفائدة الزوجة والأطفال في انتظار الحكم إذا تعذرت المساكنة (المادة 121).
- **الطعن:** لا يقبل أي طعن في جزء الحكم بالتطليق أو الخلع الذي ينهي العلاقة الزوجية (المادة 128).`,
        `- **L'épouse :** le reliquat de la dot s'il existe, la pension de la période de viduité, le don de consolation (mout'a) et le logement pendant la viduité (art. 84).
- **Calcul de la mout'a :** durée du mariage, situation financière de l'époux, motifs du divorce et abus éventuel (art. 84). Cet article ne fixe pas de montant.
- **Les enfants :** leurs droits tiennent compte de leurs conditions de vie et de scolarité avant le divorce (art. 85).
- **Mesures provisoires :** le tribunal peut en prendre pour l'épouse et les enfants en attendant le jugement, si la cohabitation est impossible (art. 121).
- **Recours :** la partie du jugement de divorce judiciaire ou de khol' qui met fin au mariage n'est susceptible d'aucun recours (art. 128).`,
        `- **Wife:** any deferred dowry, maintenance during the waiting period, a consolation gift (mout'a) and housing during that period (art. 84).
- **Setting mout'a:** length of marriage, husband's finances, reasons for divorce and any abuse (art. 84). This article sets no fixed amount.
- **Children:** their entitlements reflect their living and schooling conditions before the divorce (art. 85).
- **Provisional measures:** the court can order them for the wife and children pending judgment if living together is impossible (art. 121).
- **Appeal:** the part of a judicial divorce or khol' ruling that ends the marriage cannot be challenged (art. 128).`], "family_code", [84, 85, 121, 128]),
    ],
    faqs: [faq(["كم تستغرق دعوى الشقاق؟", "Combien de temps dure la procédure de discorde ?", "How long does the discord procedure take?"], ["يفصل فيها داخل أجل لا يتجاوز 6 أشهر من تاريخ تقديم الطلب (المادة 97).", "Elle est jugée dans un délai maximal de 6 mois à compter de la demande (art. 97).", "It is decided within 6 months of the application (art. 97)."])],
  },
  {
    slug: "garde-enfants-pension-maroc",
    titleAr: "الحضانة ونفقة الأطفال بعد الطلاق",
    titleFr: "Garde et pension des enfants après le divorce",
    titleEn: "Custody and child support after divorce",
    descriptionAr: "لمن تعود الحضانة، وحق الزيارة، وكيف تقدر المحكمة النفقة، وما العمل عند التوقف عن الأداء.",
    descriptionFr: "À qui revient la garde, droit de visite, fixation de la pension et que faire en cas de non-paiement.",
    descriptionEn: "Unofficial English summary: who gets custody, visits, how support is set and what to do if it is not paid.",
    category: "family", relatedLawCode: "family_code", readingTimeMinutes: 5, ...DATES,
    keyPoints: {
      ar: ["الحضانة للأم، ثم للأب، ثم لأم الأم", "تستمر نفقة الأب إلى سن الرشد، أو 25 سنة لمن يتابع دراسته", "تحدد المحكمة المبلغ، ولا تنص مدونة الأسرة على نسبة ثابتة"],
      fr: ["La garde revient à la mère, puis au père, puis à la grand-mère maternelle", "Le père paie jusqu'à la majorité, ou 25 ans en cas d'études", "Le tribunal fixe le montant : le Code de la famille ne prévoit aucun pourcentage"],
      en: ["Custody goes to the mother, then the father, then the maternal grandmother", "The father pays until majority, or 25 for those studying", "The court sets the amount: the Family Code gives no percentage"],
    },
    sections: [
      section("custody", ["لمن تعود الحضانة؟", "À qui revient la garde ?", "Who gets custody?"], [
        `تخول الحضانة للأم، ثم للأب، ثم لأم الأم. وإذا تعذر ذلك، تختار المحكمة أحد الأقارب الأكثر أهلية (المادة 171).

تستمر إلى سن الرشد القانوني. وبعد انتهاء العلاقة الزوجية، يحق لمن أتم 15 سنة أن يختار بين أبيه وأمه (المادة 166).

**زواج الأم الحاضنة** لا يسقط حضانتها في حالات منها: إذا لم يتجاوز الطفل 7 سنوات أو كان يلحقه ضرر من فراقها، أو كانت به علة أو عاهة تجعل حضانته مستعصية على غيرها، أو كان زوجها قريبا محرما أو نائبا شرعيا للطفل، أو كانت هي نائبته الشرعية. لكن زواجها يعفي الأب من تكاليف سكن الطفل وأجرة الحضانة، وتبقى النفقة واجبة عليه (المادة 175).`,
        `La garde est confiée à la mère, puis au père, puis à la grand-mère maternelle. À défaut, le tribunal choisit le proche le plus apte (art. 171).

Elle dure jusqu'à la majorité légale. Après la fin du mariage, l'enfant de 15 ans révolus peut choisir entre son père et sa mère (art. 166).

**Le remariage de la mère gardienne** ne lui fait pas perdre la garde, notamment si l'enfant n'a pas plus de 7 ans ou souffrirait de la séparation, s'il est atteint d'une maladie ou d'un handicap rendant sa garde difficile pour un autre, ou si le mari est un parent au degré prohibé ou le représentant légal de l'enfant, ou si elle l'est elle-même. Le père est alors dispensé des frais de logement de l'enfant et de la rémunération de la garde, mais il doit toujours la pension (art. 175).`,
        `Custody goes to the mother, then the father, then the maternal grandmother. Otherwise the court picks the most suitable relative (art. 171).

It lasts until legal majority. Once the marriage has ended, a child who has turned 15 can choose between father and mother (art. 166).

**If the mother with custody remarries** she keeps it in cases such as: the child is no older than 7 or would be harmed by separation, has an illness or disability making care by others difficult, or her husband is a close relative (mahram) or legal representative of the child, or she is the legal representative herself. The father then no longer owes the child's housing costs or custody pay, but still owes support (art. 175).`], "family_code", [166, 171, 175]),
      section("visits", ["الزيارة والسفر", "Visites et voyages", "Visits and travel"], [
        `- لغير الحاضن من الأبوين حق زيارة الطفل واستزارته (المادة 180).
- يمكن للأبوين الاتفاق على التنظيم وإبلاغه إلى المحكمة (المادة 181)، وإلا حددت المحكمة الفترات والوقت والمكان (المادة 182).
- يمكن طلب تعديل التنظيم إذا أصبح ضارا (المادة 183).
- يمكن للمحكمة منع السفر بالطفل خارج المغرب دون موافقة نائبه الشرعي. وعند الرفض، يمكن اللجوء إلى قاضي المستعجلات (المادة 179).`,
        `- Le parent qui n'a pas la garde a le droit de visiter et de recevoir l'enfant (art. 180).
- Les parents peuvent s'accorder et en informer le tribunal (art. 181) ; sinon, le tribunal fixe les périodes, l'heure et le lieu (art. 182).
- Une modification peut être demandée si l'organisation devient nuisible (art. 183).
- Le tribunal peut interdire de voyager avec l'enfant hors du Maroc sans l'accord de son représentant légal. En cas de refus, le juge des référés peut être saisi (art. 179).`,
        `- The parent without custody has the right to visit and receive the child (art. 180).
- Parents can agree and inform the court (art. 181); otherwise the court sets periods, time and place (art. 182).
- A change can be requested if the arrangement becomes harmful (art. 183).
- The court can bar travel with the child outside Morocco without the legal representative's consent. If consent is refused, the urgent applications judge can be asked (art. 179).`], "family_code", [179, 180, 181, 182, 183]),
      section("support", ["كيف تقدر النفقة؟", "Comment la pension est-elle fixée ?", "How is support set?"], [
        `تشمل النفقة الغذاء والكسوة والعلاج والتعليم. ويراعى التوسط، ودخل الملزم بها، وحال مستحقها، ومستوى الأسعار والأعراف (المادة 189). وتعتمد المحكمة على تصريحات الطرفين وحججهما، ويمكنها الاستعانة بخبراء (المادة 190).

- **السكن** يقدر بشكل مستقل عن النفقة (المادة 168).
- **المدة:** إلى سن الرشد، أو إتمام 25 سنة لمن يتابع دراسته. وتستمر للبنت إلى أن يكون لها كسب أو تجب نفقتها على زوجها، وللأولاد المصابين بإعاقة والعاجزين عن الكسب (المادة 198).
- **إذا عجز الأب** كليا أو جزئيا وكانت الأم موسرة، وجبت عليها بمقدار ما عجز عنه (المادة 199).

**وثائق مفيدة:** ما يثبت دخل الأب، ومصاريف التمدرس والعلاج والكراء.`,
        `La pension couvre la nourriture, l'habillement, les soins et l'enseignement. Le tribunal tient compte, avec modération, des revenus du débiteur, de la situation du bénéficiaire, du niveau des prix et des usages (art. 189). Il se fonde sur les déclarations et preuves des parties et peut recourir à des experts (art. 190).

- **Le logement** est évalué séparément de la pension (art. 168).
- **La durée :** jusqu'à la majorité, ou 25 ans révolus pour l'enfant qui poursuit ses études. Elle continue pour la fille jusqu'à ce qu'elle ait un revenu ou soit à la charge de son mari, et pour l'enfant handicapé ou incapable de gagner sa vie (art. 198).
- **Si le père ne peut pas payer** en tout ou partie et que la mère est aisée, elle contribue à hauteur de ce qui manque (art. 199).

**Documents utiles :** justificatifs des revenus du père, frais de scolarité, de santé et de loyer.`,
        `Support covers food, clothing, medical care and education. The court considers, with moderation, the payer's income, the recipient's situation, prices and customs (art. 189). It relies on both sides' statements and evidence and may use experts (art. 190).

- **Housing** is assessed separately (art. 168).
- **Duration:** until majority, or 25 for a child still studying. It continues for a daughter until she has an income or her husband must support her, and for children with disabilities or unable to earn (art. 198).
- **If the father cannot pay** all or part and the mother is well off, she covers the shortfall (art. 199).

**Useful documents:** proof of the father's income, school, medical and rent costs.`], "family_code", [168, 189, 190, 198, 199]),
      section("unpaid", ["الآجال وعدم الأداء", "Délais et non-paiement", "Deadlines and non-payment"], [
        `- يبت في قضايا النفقة داخل أجل أقصاه شهر واحد (المادة 190).
- يحكم بنفقة الأولاد من تاريخ التوقف عن الأداء (المادة 200).
- يمكن للمحكمة الأمر بالتنفيذ على أموال المحكوم عليه، أو الاقتطاع من الأجر أو الريع من المنبع (المادة 191).
- لا يقبل طلب الزيادة أو التخفيض قبل مضي سنة، إلا في ظروف استثنائية (المادة 192).
- التوقف عن الأداء لمدة أقصاها شهر دون عذر مقبول تطبق عليه أحكام إهمال الأسرة (المادة 202).`,
        `- Les affaires de pension sont jugées dans un délai maximal d'un mois (art. 190).
- La pension des enfants est due à compter de l'arrêt du paiement (art. 200).
- Le tribunal peut ordonner l'exécution sur les biens du débiteur ou une retenue à la source sur son salaire ou ses rentes (art. 191).
- Aucune demande de hausse ou de baisse n'est recevable avant un an, sauf circonstances exceptionnelles (art. 192).
- L'arrêt du paiement pendant une durée maximale d'un mois sans motif valable relève des règles sur l'abandon de famille (art. 202).`,
        `- Support cases are decided within one month at most (art. 190).
- Child support is awarded from the date payment stopped (art. 200).
- The court can order enforcement against the payer's assets or deduction at source from wages or income (art. 191).
- No request to raise or lower it is accepted before one year, except in exceptional circumstances (art. 192).
- Stopping payment for a period of at most one month without a valid reason falls under the rules on family abandonment (art. 202).`], "family_code", [190, 191, 192, 200, 202]),
    ],
    faqs: [faq(["هل توجد نسبة محددة من الأجر للنفقة؟", "La pension est-elle un pourcentage du salaire ?", "Is support a set percentage of wages?"], ["لا تحدد مدونة الأسرة نسبة ثابتة. تقدر المحكمة المبلغ وفق المعايير الواردة في المادة 189.", "Le Code de la famille ne fixe aucun pourcentage. Le tribunal évalue selon les critères de l'article 189.", "The Family Code sets no percentage. The court applies the criteria in article 189."])],
  },
  {
    slug: "augmentation-loyer-maroc",
    titleAr: "الزيادة في الكراء: متى وبكم؟",
    titleFr: "Augmentation du loyer : quand et de combien ?",
    titleEn: "Rent increases: when and by how much?",
    descriptionAr: "شروط الزيادة في السومة الكرائية ونسبها القصوى وفق القانون 07.03.",
    descriptionFr: "Conditions et taux maximaux de la révision du loyer selon la loi 07-03.",
    descriptionEn: "Unofficial English summary: conditions and maximum rates for rent revision under law 07-03.",
    category: "housing", relatedCalculator: "loyer", readingTimeMinutes: 3, ...DATES,
    keyPoints: {
      ar: ["لا زيادة قبل مرور 3 سنوات", "8% كحد أقصى للسكن و10% لباقي المحلات", "قد تختلف النسبة إذا كان الكراء لا يتجاوز 400 درهم"],
      fr: ["Pas d'augmentation avant 3 ans", "8 % au plus pour l'habitation, 10 % pour les autres locaux", "Règle différente si le loyer ne dépasse pas 400 DH"],
      en: ["No increase within 3 years", "Up to 8% for housing and 10% for other premises", "A different rule applies if rent is 400 DH or less"],
    },
    sections: [
      section("rules", ["القواعد", "Les règles", "The rules"], [
        `- لا يمكن الاتفاق على زيادة قبل مرور 3 سنوات من إبرام العقد أو من آخر مراجعة، ولا على نسبة تفوق ما يحدده القانون (المادة 2).
- إذا لم يتفق الطرفان، يمكن مراجعة الكراء بعد كل 3 سنوات على الأقل (المادة 3).
- النسبة: 8% للمحلات المعدة للسكنى و10% لباقي المحلات (المادة 4).
- إذا لم يتجاوز الكراء 400 درهم في الشهر، تقدر المحكمة النسبة دون أن تفوق 50% (المادة 5).

**مثال:** كراء سكن بمبلغ 3.000 درهم يمكن أن يرتفع بعد 3 سنوات إلى 3.240 درهما على الأكثر.`,
        `- Aucune augmentation ne peut être convenue avant 3 ans à compter du contrat ou de la dernière révision, ni au-delà des taux légaux (art. 2).
- Sans accord, le loyer peut être révisé après chaque période de 3 ans au moins (art. 3).
- Le taux : 8 % pour l'habitation, 10 % pour les autres locaux (art. 4).
- Si le loyer ne dépasse pas 400 DH par mois, le tribunal fixe le taux, sans dépasser 50 % (art. 5).

**Exemple :** un loyer d'habitation de 3 000 DH peut passer, après 3 ans, à 3 240 DH au plus.`,
        `- No increase can be agreed within 3 years of the contract or last revision, nor above the legal rates (art. 2).
- Without agreement, rent can be revised after each period of at least 3 years (art. 3).
- Rate: 8% for housing, 10% for other premises (art. 4).
- If rent is 400 DH a month or less, the court sets the rate, up to 50% (art. 5).

**Example:** a housing rent of 3,000 DH can rise after 3 years to 3,240 DH at most.`], "law_07_03", [2, 3, 4, 5]),
      section("steps", ["ماذا تفعل؟", "Que faire ?", "What to do"], [
        `- راجع تاريخ العقد أو آخر زيادة، واحتفظ بالعقد ووصولات الكراء.
- احسب السقف القانوني قبل قبول أي زيادة.
- إذا رفع المكري دعوى، يطبق الكراء الجديد من تاريخ رفعها. وإذا وجه إنذارا قبل ذلك، يطبق من تاريخ التوصل به، بشرط رفع الدعوى داخل 3 أشهر من التوصل (المادة 7).`,
        `- Vérifiez la date du contrat ou de la dernière hausse, et gardez le contrat et les quittances.
- Calculez le plafond légal avant d'accepter une augmentation.
- Si le bailleur saisit la justice, le nouveau loyer s'applique à la date de l'action. S'il a d'abord envoyé une mise en demeure, il s'applique dès sa réception, à condition que l'action soit engagée dans les 3 mois (art. 7).`,
        `- Check the date of the contract or last increase, and keep the contract and receipts.
- Work out the legal cap before accepting an increase.
- If the landlord goes to court, the new rent applies from the date of the action. If a formal notice came first, it applies from receipt, provided the action follows within 3 months (art. 7).`], "law_07_03", [7]),
    ],
    faqs: [faq(["هل يمكن رفع الكراء كل سنة؟", "Le loyer peut-il augmenter chaque année ?", "Can rent go up every year?"], ["لا، لا يمكن الاتفاق على زيادة قبل مرور 3 سنوات (المادة 2).", "Non, aucune hausse ne peut être convenue avant 3 ans (art. 2).", "No, no increase can be agreed within 3 years (art. 2)."])],
  },
];
