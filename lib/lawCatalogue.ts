// Laws we plan to publish but have not yet extracted and reviewed, plus codes
// on the site whose text is older than the latest official version.
// Source: research of 11 Dec 2026 on adala.justice.gov.ma (Ministry of Justice).
// Links point to the official PDFs; paths are stored raw and URL-encoded at render.

type T = { fr: string; ar: string; en: string };

export type Domain = "personal" | "work" | "property" | "daily" | "business" | "justice" | "rights" | "social";

export interface PlannedLaw {
  slug: string;
  number: string;
  name: T;
  why: T;
  priority: "high" | "medium";
  domain: Domain;
  pdfs: { lang: "ar" | "fr"; path: string }[];
}

const ADALA = "https://adala.justice.gov.ma/api/uploads/";

export function officialPdfUrl(path: string): string {
  const url = path.startsWith("http") ? path : ADALA + path;
  return url.includes("%") ? url : encodeURI(url);
}

export const plannedLaws: PlannedLaw[] = [
  {
    slug: "baux-habitation", number: "Loi 67.12", priority: "high", domain: "property",
    name: { fr: "Baux d'habitation et à usage professionnel", ar: "العلاقات التعاقدية بين المكري والمكتري للمحلات المعدة للسكنى أو للاستعمال المهني", en: "Residential and professional leases" },
    why: { fr: "Loyer, augmentation, expulsion, caution", ar: "الكراء، الزيادة في السومة، الإفراغ، الضمانة", en: "Rent, increases, eviction, deposit" },
    pdfs: [{ lang: "ar", path: "2026/04/15/ظهير شريف رقم 1.13.111 صادر في-1776242288111.pdf" }],
  },
  {
    slug: "droits-reels", number: "Loi 39.08", priority: "high", domain: "property",
    name: { fr: "Code des droits réels", ar: "مدونة الحقوق العينية", en: "Real Rights Code" },
    why: { fr: "Propriété, terrains, donations, préemption", ar: "الملكية، العقارات، الهبة، الشفعة", en: "Property, land, gifts, pre-emption" },
    pdfs: [{ lang: "ar", path: "2026/07/28/ظهير شريف رقم 1.11.178  39.08 المتعلق بمدونة الحقوق العينية-1785250244908.pdf" }],
  },
  {
    slug: "protection-consommateur", number: "Loi 31.08", priority: "high", domain: "daily",
    name: { fr: "Protection du consommateur", ar: "تدابير لحماية المستهلك", en: "Consumer protection" },
    why: { fr: "Remboursement, garantie, clauses abusives, achats en ligne", ar: "الاسترجاع، الضمان، الشروط التعسفية، الشراء عبر الإنترنت", en: "Refunds, guarantees, unfair terms, online purchases" },
    pdfs: [{ lang: "fr", path: "2024/03/01/protection de consommateur-1709283839988.pdf" }],
  },
  {
    slug: "etat-civil", number: "Loi 36.21", priority: "high", domain: "personal",
    name: { fr: "État civil", ar: "الحالة المدنية", en: "Civil status" },
    why: { fr: "Naissance, mariage, décès, prénoms, rectifications", ar: "الولادة، الزواج، الوفاة، الأسماء، التصحيح", en: "Birth, marriage, death records, names, corrections" },
    pdfs: [{ lang: "ar", path: "2026/04/16/ظهير شريف رقم 1.21.81 بتنفيذ القانون رقم 36.21 المتعلق بالحالة المدنية (1)-1776328405081.pdf" }],
  },
  {
    slug: "violences-femmes", number: "Loi 103.13", priority: "high", domain: "personal",
    name: { fr: "Lutte contre les violences faites aux femmes", ar: "محاربة العنف ضد النساء", en: "Combating violence against women" },
    why: { fr: "Ordonnances de protection, harcèlement, violences conjugales", ar: "تدابير الحماية، التحرش، العنف الزوجي", en: "Protection orders, harassment, domestic violence" },
    pdfs: [
      { lang: "ar", path: "2026/10/20/ظهير شريف رقم 1.18.19 بتنفيذ القانون رقم 103.13 المتعلق بمحاربة العنف ضد النساء-1792507857329.pdf" },
      { lang: "fr", path: "2024/02/29/lutte contre les violences faites aux femmes-1709213422103.pdf" },
    ],
  },
  {
    slug: "code-route", number: "Loi 52.05", priority: "high", domain: "daily",
    name: { fr: "Code de la route", ar: "مدونة السير على الطرق", en: "Highway Code" },
    why: { fr: "Amendes, permis à points, accidents", ar: "الغرامات، رخصة السياقة بالنقط، الحوادث", en: "Fines, licence points, accidents" },
    pdfs: [{ lang: "ar", path: "2025/06/11/ظهير شريف 1.10.07 بتنفيذ القانون رقم 52.05 المتعلق بمدونة السير على الطرق -1749642259749.pdf" }],
  },
  {
    slug: "code-general-impots", number: "CGI 2026", priority: "high", domain: "social",
    name: { fr: "Code général des impôts 2026", ar: "المدونة العامة للضرائب 2026", en: "General Tax Code 2026" },
    why: { fr: "Barème de l'IR, impôts des particuliers", ar: "جدول الضريبة على الدخل، ضرائب الأفراد", en: "Income tax scale, personal taxes" },
    pdfs: [],
  },
  {
    slug: "nationalite", number: "Dahir 1.58.250", priority: "medium", domain: "personal",
    name: { fr: "Code de la nationalité marocaine", ar: "قانون الجنسية المغربية", en: "Moroccan Nationality Code" },
    why: { fr: "Transmission de la nationalité, naturalisation", ar: "نقل الجنسية للأبناء، التجنيس", en: "Passing nationality to children, naturalisation" },
    pdfs: [
      { lang: "ar", path: "2025/12/18/ظهير شريف رقم 1.58.250 بسن قانون الجنسية المغربية صيغة مراجعة-1766047195269.pdf" },
      { lang: "fr", path: "2024/10/17/Code la nationalité marocaine-1729173321512.pdf" },
    ],
  },
  {
    slug: "kafala", number: "Loi 15.01", priority: "medium", domain: "personal",
    name: { fr: "Kafala des enfants abandonnés", ar: "كفالة الأطفال المهملين", en: "Kafala of abandoned children" },
    why: { fr: "Prise en charge d'un enfant", ar: "التكفل بطفل", en: "Taking in a child" },
    pdfs: [
      { lang: "ar", path: "2026/07/29/ظهير شريف رقم 1.02.172 بتنفيذ القانون رقم 15.01 المتعلق بكفالة الأطفال المهملين-1785317078022.pdf" },
      { lang: "fr", path: "2024/02/29/enfants abondonne-1709214728821.pdf" },
    ],
  },
  {
    slug: "copropriete", number: "Loi 18.00", priority: "medium", domain: "property",
    name: { fr: "Copropriété des immeubles bâtis", ar: "نظام الملكية المشتركة للعقارات المبنية", en: "Co-ownership of buildings" },
    why: { fr: "Syndic, charges, assemblées générales", ar: "السنديك، التكاليف، الجمع العام", en: "Building manager, charges, general meetings" },
    pdfs: [{ lang: "ar", path: "2026/07/29/ظهير شريف رقم  1.02.298بتنفيذ القانون رقم 18.00-1785318450026.pdf" }],
  },
  {
    slug: "baux-commerciaux", number: "Loi 49.16", priority: "medium", domain: "business",
    name: { fr: "Baux commerciaux", ar: "كراء العقارات أو المحلات المخصصة للاستعمال التجاري أو الصناعي أو الحرفي", en: "Commercial leases" },
    why: { fr: "Location de local commercial, indemnité d'éviction", ar: "كراء المحلات التجارية، التعويض عن الإفراغ", en: "Shop rentals, eviction compensation" },
    pdfs: [
      { lang: "ar", path: "2024/02/07/كراء العقارات والمحلات المخصصة للاستعمال التجاري أو الصناعي أو الحرفي-1707314492701.pdf" },
      { lang: "fr", path: "2024/03/05/Baux des immeubles ou des locaux loués à usage commercial-1709645781229.pdf" },
    ],
  },
  {
    slug: "auto-entrepreneur", number: "Loi 114.13", priority: "medium", domain: "business",
    name: { fr: "Statut de l'auto-entrepreneur", ar: "نظام المقاول الذاتي", en: "Self-employed (auto-entrepreneur) status" },
    why: { fr: "Statut, impôt, couverture sociale", ar: "النظام، الضريبة، التغطية الاجتماعية", en: "Status, tax, social cover" },
    pdfs: [
      { lang: "ar", path: "2024/07/09/ظهير شريف بتنفيذ القانون رقم 114.13 المتعلق بنظام المقاول الذاتي-1720535300284.pdf" },
      { lang: "fr", path: "2024/05/07/Loi Relative au statut de l’auto-entrepreneur-1715071318209.pdf" },
    ],
  },
  {
    slug: "droit-greve", number: "Loi organique 97.15", priority: "medium", domain: "work",
    name: { fr: "Droit de grève", ar: "القانون التنظيمي لممارسة حق الإضراب", en: "Right to strike" },
    why: { fr: "Préavis et procédure de grève", ar: "الإشعار بالإضراب ومسطرته", en: "Strike notice and procedure" },
    pdfs: [{ lang: "ar", path: "2025/03/26/بتحديد شروط وكيفيات ممارسة حق الإضراب-1743000731220.pdf" }],
  },
  {
    slug: "donnees-personnelles", number: "Loi 09.08", priority: "medium", domain: "daily",
    name: { fr: "Protection des données personnelles", ar: "حماية الأشخاص الذاتيين تجاه معالجة المعطيات ذات الطابع الشخصي", en: "Personal data protection" },
    why: { fr: "Vos droits sur vos données", ar: "حقوقك في معطياتك الشخصية", en: "Your rights over your data" },
    pdfs: [{ lang: "ar", path: "2024/09/05/ظهير شريف رقم 1.09.15 بتنفيذ القانون رقم 09.08 المتعلق بحماية الأشخاص ال.._-1725534598486.pdf" }],
  },
  {
    slug: "constitution", number: "Constitution 2011", priority: "high", domain: "rights",
    name: { fr: "Constitution du Royaume du Maroc", ar: "دستور المملكة المغربية", en: "Constitution of the Kingdom of Morocco" },
    why: { fr: "Droits et libertés, institutions", ar: "الحقوق والحريات، المؤسسات", en: "Rights and freedoms, institutions" },
    pdfs: [],
  },
  {
    slug: "couverture-medicale", number: "Loi 65.00", priority: "high", domain: "social",
    name: { fr: "Couverture médicale de base (AMO)", ar: "مدونة التغطية الصحية الأساسية", en: "Basic medical coverage (AMO)" },
    why: { fr: "Assurance maladie obligatoire, remboursements", ar: "التأمين الإجباري الأساسي عن المرض، التعويضات", en: "Mandatory health insurance, reimbursements" },
    pdfs: [{ lang: "ar", path: "2026/03/06/ظهير شريف رقم 1.02.296 صادر في (2)-1772789292321.pdf" }],
  },
  {
    slug: "securite-sociale", number: "Dahir 1.72.184", priority: "high", domain: "social",
    name: { fr: "Régime de sécurité sociale (CNSS)", ar: "نظام الضمان الاجتماعي", en: "Social security scheme (CNSS)" },
    why: { fr: "Déclaration, allocations, retraite", ar: "التصريح، التعويضات العائلية، التقاعد", en: "Registration, allowances, pension" },
    pdfs: [{ lang: "ar", path: "2026/10/02/ظهير شريف بمثابة قانون رقم 1.72.184 المتعلق بنظام-1790940576985.pdf" }],
  },
  {
    slug: "accidents-travail", number: "Loi 18.12", priority: "high", domain: "work",
    name: { fr: "Réparation des accidents du travail", ar: "التعويض عن حوادث الشغل", en: "Compensation for work accidents" },
    why: { fr: "Déclaration, indemnités, rentes", ar: "التصريح، التعويضات، الإيرادات", en: "Reporting, compensation, annuities" },
    pdfs: [{ lang: "ar", path: "2025/12/16/ظــهــيـر شـريـف رقـم 1.14.190 بتنفيذ القانون رقم 18.12 المتعلق-1765874452213.pdf" }],
  },
  {
    slug: "revision-loyers", number: "Loi 07.03", priority: "high", domain: "property",
    name: { fr: "Révision du montant des loyers", ar: "كيفية مراجعة أثمان كراء المحلات", en: "Revision of rent amounts" },
    why: { fr: "Hausse du loyer : quand et de combien", ar: "الزيادة في الكراء: متى وبكم", en: "Rent increases: when and by how much" },
    pdfs: [{ lang: "ar", path: "2024/06/24/كيفية مراجعة أثمان كراء المحلات-1719217268591.pdf" }],
  },
  {
    slug: "lotissements", number: "Loi 25.90", priority: "medium", domain: "property",
    name: { fr: "Lotissements, groupes d'habitations et morcellements", ar: "التجزئات العقارية والمجموعات السكنية وتقسيم العقارات", en: "Land subdivisions and housing estates" },
    why: { fr: "Terrains, lotissements, division d'un terrain", ar: "البقع الأرضية، التجزئات، تقسيم العقار", en: "Plots, subdivisions, splitting land" },
    pdfs: [{ lang: "ar", path: "2026/09/11/ظهير شريف رقم 1.92.7 بتنفيذ القانون رقم 25.90 المتعلق ب-1789135284034.pdf" }],
  },
  {
    slug: "controle-construction", number: "Loi 66.12", priority: "medium", domain: "property",
    name: { fr: "Contrôle et répression des infractions en matière d'urbanisme", ar: "مراقبة وزجر المخالفات في مجال التعمير والبناء", en: "Building and urbanism offences" },
    why: { fr: "Construction sans permis, sanctions", ar: "البناء بدون رخصة، العقوبات", en: "Building without a permit, penalties" },
    pdfs: [{ lang: "ar", path: "2024/06/13/ظهير شريف بتنفيذ القانون رقم 66.12 المتعلق بمراقوالبناء-1718274332272.pdf" }],
  },
  {
    slug: "habous", number: "Dahir 1.09.236", priority: "medium", domain: "property",
    name: { fr: "Code des Habous", ar: "مدونة الأوقاف", en: "Waqf (Habous) Code" },
    why: { fr: "Biens habous, location des biens habous", ar: "الأملاك الوقفية، كراء الأملاك الوقفية", en: "Endowed property, renting it" },
    pdfs: [{ lang: "ar", path: "2024/02/20/مدونة الأوقاف-1708419195028.pdf" }],
  },
  {
    slug: "cnie", number: "Loi 04.20", priority: "medium", domain: "personal",
    name: { fr: "Carte nationale d'identité électronique", ar: "البطاقة الوطنية للتعريف الإلكترونية", en: "Electronic national identity card" },
    why: { fr: "Obtention, renouvellement, perte", ar: "الحصول عليها، تجديدها، ضياعها", en: "Getting, renewing, losing it" },
    pdfs: [{ lang: "ar", path: "2026/07/23/ظهير شريف رقم 1.20.80 بتنفيذ القانون رقم 04.20-1784799106528.pdf" }],
  },
  {
    slug: "ciblage-aides", number: "Loi 72.18", priority: "medium", domain: "social",
    name: { fr: "Ciblage des bénéficiaires des programmes d'appui social (RSU)", ar: "منظومة استهداف المستفيدين من برامج الدعم الاجتماعي", en: "Targeting of social support (RSU)" },
    why: { fr: "Registre social, accès aux aides", ar: "السجل الاجتماعي، الاستفادة من الدعم", en: "Social register, access to support" },
    pdfs: [{ lang: "ar", path: "2026/10/27/ظهير شريف رقم 1.20.77 بتنفيذ القانون رقم 72.18 المتعلق بمنظومة استهداف-1793097133568.pdf" }],
  },
  {
    slug: "amo-independants", number: "Loi 98.15", priority: "medium", domain: "social",
    name: { fr: "AMO des travailleurs non salariés", ar: "التأمين الإجباري الأساسي عن المرض الخاص بفئات المهنيين والعمال المستقلين", en: "Health insurance for the self-employed" },
    why: { fr: "Artisans, commerçants, professions libérales", ar: "الحرفيون، التجار، المهن الحرة", en: "Craftspeople, traders, liberal professions" },
    pdfs: [{ lang: "ar", path: "2026/05/15/ظهير شريف رقم 1.17.15 بتنفيذ القانون رقم 98.15-1778853513614.pdf" }],
  },
  {
    slug: "fiscalite-locale", number: "Loi 47.06", priority: "medium", domain: "social",
    name: { fr: "Fiscalité des collectivités locales", ar: "جبايات الجماعات المحلية", en: "Local taxes" },
    why: { fr: "Taxe d'habitation, taxe de services communaux", ar: "ضريبة السكن، ضريبة الخدمات الجماعية", en: "Housing tax, municipal services tax" },
    pdfs: [{ lang: "ar", path: "2025/12/25/ظهير شريف رقم 1.07.195 بتنفيذ القانون رقم 47.06-1766668257333.pdf" }],
  },
  {
    slug: "recouvrement", number: "Loi 15.97", priority: "medium", domain: "social",
    name: { fr: "Code de recouvrement des créances publiques", ar: "مدونة تحصيل الديون العمومية", en: "Public debt collection code" },
    why: { fr: "Saisies, majorations, prescription", ar: "الحجز، الزيادات، التقادم", en: "Seizures, surcharges, time limits" },
    pdfs: [{ lang: "ar", path: "2026/10/05/ظـهير شـريف رقم 1.00.175 بتنفيذ القانون رقم 15.97-1791213329814.pdf" }],
  },
  {
    slug: "assurances", number: "Loi 17.99", priority: "medium", domain: "daily",
    name: { fr: "Code des assurances", ar: "مدونة التأمينات", en: "Insurance Code" },
    why: { fr: "Contrat d'assurance, sinistres, résiliation", ar: "عقد التأمين، الحوادث، الفسخ", en: "Insurance contracts, claims, cancellation" },
    pdfs: [{ lang: "ar", path: "2025/11/26/ظــهــير شريف رقم 1.02.238 بتنفيذ القانون رقم 17.99 المتعلق بمدونة التأمينات-1764168111488.pdf" }],
  },
  {
    slug: "securite-produits", number: "Loi 24.09", priority: "medium", domain: "daily",
    name: { fr: "Sécurité des produits et des services", ar: "سلامة المنتوجات والخدمات", en: "Product and service safety" },
    why: { fr: "Produits dangereux, rappels", ar: "المنتوجات الخطيرة، السحب من السوق", en: "Dangerous products, recalls" },
    pdfs: [{ lang: "ar", path: "2024/11/01/ظهير شريف رقم 1.11.140 بتنفيذ القانون رقم 24.09 المتعلق بسلامة المنتوجات.._-1730458560308.pdf" }],
  },
  {
    slug: "services-confiance", number: "Loi 43.20", priority: "medium", domain: "daily",
    name: { fr: "Services de confiance (signature électronique)", ar: "خدمات الثقة بشأن المعاملات الإلكترونية", en: "Trust services (e-signature)" },
    why: { fr: "Signature et documents électroniques", ar: "التوقيع والوثائق الإلكترونية", en: "Electronic signatures and documents" },
    pdfs: [{ lang: "ar", path: "2024/09/05/خدمات الثقة بشأن المعاملات الإلكترونية-1725534141442.pdf" }],
  },
  {
    slug: "avocats", number: "Loi 66.23", priority: "high", domain: "justice",
    name: { fr: "Profession d'avocat", ar: "تنظيم مهنة المحاماة", en: "Legal profession (lawyers)" },
    why: { fr: "Honoraires, droits du client", ar: "الأتعاب، حقوق الموكل", en: "Fees, client rights" },
    pdfs: [{ lang: "ar", path: "2026/09/22/ظهير شريف رقم 1.26.75 بتنفيذ القانون رقم 66.23 المتعلق بتنظيم مهنة المحاماة-1790070416475.pdf" }],
  },
  {
    slug: "notaires", number: "Loi 32.09", priority: "medium", domain: "justice",
    name: { fr: "Profession de notaire", ar: "تنظيم مهنة التوثيق", en: "Notaries" },
    why: { fr: "Actes notariés, frais", ar: "العقود التوثيقية، المصاريف", en: "Notarial deeds, fees" },
    pdfs: [{ lang: "ar", path: "2025/11/14/ظهير شريف 1.11.179 بتنفيذ القانون رقم 32.09 المتعلق بتنظيم مهنة التوثيق-1763128968129.pdf" }],
  },
  {
    slug: "adoul", number: "Loi 16.03", priority: "medium", domain: "justice",
    name: { fr: "Profession d'adoul", ar: "خطة العدالة", en: "Adouls (Islamic notaries)" },
    why: { fr: "Actes adoulaires, mariage, héritage", ar: "الرسوم العدلية، الزواج، الإراثة", en: "Adoul deeds, marriage, inheritance" },
    pdfs: [{ lang: "ar", path: "2025/11/12/ظهير شريف رقم 1.06.56 بتنفيذ القانون رقم 16.03 المتعلق بخطة العدالة-1762957544088.pdf" }],
  },
  {
    slug: "organisation-judiciaire", number: "Loi 38.15", priority: "medium", domain: "justice",
    name: { fr: "Organisation judiciaire", ar: "التنظيم القضائي", en: "Judicial organisation" },
    why: { fr: "Quel tribunal pour quelle affaire", ar: "أي محكمة لأي قضية", en: "Which court handles what" },
    pdfs: [{ lang: "ar", path: "2026/03/25/ظهير شريف رقم 1.22.38 بتنفيذ القانون رقم 38.15-1774431886496.pdf" }],
  },
  {
    slug: "arbitrage-mediation", number: "Loi 95.17", priority: "medium", domain: "justice",
    name: { fr: "Arbitrage et médiation conventionnelle", ar: "التحكيم والوساطة الاتفاقية", en: "Arbitration and mediation" },
    why: { fr: "Régler un litige sans procès", ar: "حل النزاع دون اللجوء إلى المحكمة", en: "Settling a dispute out of court" },
    pdfs: [{ lang: "ar", path: "2025/12/31/ظهير شريف 1.22.34 بتنفيذ القانون رقم 95.17 المتعلق بالتحكيم والوساطة الاتفاقية-1767170486126.pdf" }],
  },
  {
    slug: "peines-alternatives", number: "Loi 43.22", priority: "high", domain: "justice",
    name: { fr: "Peines alternatives", ar: "العقوبات البديلة", en: "Alternative sentences" },
    why: { fr: "Travail d'intérêt général, bracelet électronique", ar: "العمل لأجل المنفعة العامة، المراقبة الإلكترونية", en: "Community service, electronic tagging" },
    pdfs: [{ lang: "ar", path: "2026/03/12/ظهير شريف رقم 1.24.32 بتنفيذ القانون رقم 43.22 المتعلق بالعقوبات البديلة.docx-1773309209935.pdf" }],
  },
  {
    slug: "acces-information", number: "Loi 31.13", priority: "medium", domain: "rights",
    name: { fr: "Droit d'accès à l'information", ar: "الحق في الحصول على المعلومات", en: "Right of access to information" },
    why: { fr: "Demander un document à l'administration", ar: "طلب وثيقة من الإدارة", en: "Requesting documents from the administration" },
    pdfs: [{ lang: "ar", path: "2024/02/13/الحق في المعلومات-1707831482089.pdf" }],
  },
  {
    slug: "presse", number: "Loi 88.13", priority: "medium", domain: "rights",
    name: { fr: "Presse et édition", ar: "الصحافة والنشر", en: "Press and publishing" },
    why: { fr: "Droit de réponse, diffamation", ar: "حق الرد، القذف", en: "Right of reply, defamation" },
    pdfs: [{ lang: "ar", path: "2024/07/26/الصحافة والنشر-1721982145338.pdf" }],
  },
  {
    slug: "handicap", number: "Loi-cadre 97.13", priority: "medium", domain: "rights",
    name: { fr: "Droits des personnes en situation de handicap", ar: "حماية حقوق الأشخاص في وضعية إعاقة والنهوض بها", en: "Rights of persons with disabilities" },
    why: { fr: "Accès, carte de handicap, emploi", ar: "الولوجيات، بطاقة الإعاقة، الشغل", en: "Access, disability card, employment" },
    pdfs: [{ lang: "ar", path: "2024/02/12/حماية حقوق الأشخاص في وضعية إعاقة والنهوض بها-1707743171705.pdf" }],
  },
  {
    slug: "petitions", number: "Loi organique 44.14", priority: "medium", domain: "rights",
    name: { fr: "Pétitions aux pouvoirs publics", ar: "تقديم العرائض إلى السلطات العمومية", en: "Petitions to public authorities" },
    why: { fr: "Déposer une pétition", ar: "تقديم عريضة", en: "Filing a petition" },
    pdfs: [{ lang: "ar", path: "2024/12/26/ظـهير شريف رقم 1.16.107 بتنفيذ القالسلطات العمومية-1735203816126.pdf" }],
  },
  {
    slug: "partis-politiques", number: "Loi organique 29.11", priority: "medium", domain: "rights",
    name: { fr: "Partis politiques", ar: "الأحزاب السياسية", en: "Political parties" },
    why: { fr: "Création, adhésion, financement", ar: "التأسيس، الانخراط، التمويل", en: "Founding, membership, funding" },
    pdfs: [{ lang: "ar", path: "2026/08/27/القانون التنظيمي المتعلق بالأحزاب السياسية-1787840164916.pdf" }],
  },
  {
    slug: "communes", number: "Loi organique 113.14", priority: "medium", domain: "rights",
    name: { fr: "Communes", ar: "الجماعات", en: "Municipalities" },
    why: { fr: "Compétences de la commune, conseil communal", ar: "اختصاصات الجماعة، المجلس الجماعي", en: "Municipal powers, council" },
    pdfs: [{ lang: "ar", path: "2025/03/19/ظـهير شـريف رقم 1.15.85 بتنفيذ القانون التنظيمي رقم 113.14 المتعلق بالجماعات-1742382816926.pdf" }],
  },
  {
    slug: "societes-anonymes", number: "Loi 17.95", priority: "medium", domain: "business",
    name: { fr: "Sociétés anonymes", ar: "شركات المساهمة", en: "Public limited companies (SA)" },
    why: { fr: "Création, actionnaires, assemblées", ar: "التأسيس، المساهمون، الجموع العامة", en: "Formation, shareholders, meetings" },
    pdfs: [{ lang: "ar", path: "2024/02/05/شركات المساهمة-1707139691684.pdf" }],
  },
  {
    slug: "sarl", number: "Loi 5.96", priority: "medium", domain: "business",
    name: { fr: "SARL et autres sociétés", ar: "شركة التضامن وشركة التوصية البسيطة وشركة التوصية بالأسهم والشركة ذات المسؤولية المحدودة وشركة المحاصة", en: "SARL and other companies" },
    why: { fr: "Créer une SARL, associés", ar: "تأسيس شركة ذات مسؤولية محدودة، الشركاء", en: "Setting up an SARL, partners" },
    pdfs: [{ lang: "ar", path: "2025/12/03/ظهير شريف رقم 1.97.49-1764751267036.pdf" }],
  },
  {
    slug: "concurrence", number: "Loi 104.12", priority: "medium", domain: "business",
    name: { fr: "Liberté des prix et concurrence", ar: "حرية الأسعار والمنافسة", en: "Prices and competition" },
    why: { fr: "Prix, pratiques anticoncurrentielles", ar: "الأسعار، الممارسات المنافية للمنافسة", en: "Prices, anti-competitive practices" },
    pdfs: [{ lang: "ar", path: "2026/02/23/ظهير شريف رقم 1.14.116 بتنفيذ القانون رقم 104.12 المتعلق بحرية الأسعار والمنافسة-1771857502394.pdf" }],
  },
  {
    slug: "cooperatives", number: "Loi 112.12", priority: "medium", domain: "business",
    name: { fr: "Coopératives", ar: "التعاونيات", en: "Cooperatives" },
    why: { fr: "Créer une coopérative", ar: "تأسيس تعاونية", en: "Setting up a cooperative" },
    pdfs: [{ lang: "ar", path: "2024/09/11/ظهير شريف بتنفيذ القانون رقم 112.12 المتعلق بالتعاونيات-1726063647781.pdf" }],
  },
];

// Codes already on the site whose text is older than the latest official version.
export const outdatedCodes: Record<string, { note: T; pdf: string }> = {
  penal_code: {
    note: { fr: "Mise à jour en cours (peines alternatives, loi 43.22)", ar: "التحيين جار (العقوبات البديلة، القانون 43.22)", en: "Update in progress (alternative sanctions, law 43.22)" },
    pdf: "2025/03/14/ظـهير شـريف رقم 1.59.413 بالمصادقة على مجموعة القانون الجنائي-1741952873602.pdf",
  },
  criminal_procedure: {
    note: { fr: "Mise à jour en cours (loi 03.23, en vigueur le 8 déc. 2025)", ar: "التحيين جار (القانون 03.23، دخل حيز التنفيذ في 8 دجنبر 2025)", en: "Update in progress (law 03.23, in force 8 Dec 2025)" },
    pdf: "2026/11/20/ظهير شريف رقم 1.02.255 بتنفيذ القانون رقم 22.01-1795186897152.pdf",
  },
  civil_procedure: {
    note: { fr: "Remplacé par la loi 58.25 (en vigueur le 24 août 2026) : mise à jour en cours", ar: "عوض بالقانون 58.25 (دخل حيز التنفيذ في 24 غشت 2026): التحيين جار", en: "Replaced by law 58.25 (in force 24 Aug 2026): update in progress" },
    pdf: "2026/09/09/ظهير شريف رقم 1.26.07 بتنفيذ القانون رقم 58.25 المتعلق بالمسطرة المدنية-1788960927552.pdf",
  },
  labor_code: {
    note: { fr: "Mise à jour en cours (version consolidée du 16 juillet 2026)", ar: "التحيين جار (صيغة محينة بتاريخ 16 يوليوز 2026)", en: "Update in progress (consolidated 16 July 2026)" },
    pdf: "2026/07/28/ظهير شريف رقم 1.03.194 بتنفيذ القانون رقم 65.99 المتعلق بمدونة الشغل -1785240385771.pdf",
  },
  obligations_contracts: {
    note: { fr: "Vérification en cours avec la version consolidée officielle de juillet 2026", ar: "المراجعة جارية مع الصيغة المحينة الرسمية لشهر يوليوز 2026", en: "Being checked against the official July 2026 consolidated version" },
    pdf: "2026/07/29/ظهير بمثابة قانون الالتزامات والعقود صيغة محينة-1785316295256.pdf",
  },
  commerce_code: {
    note: { fr: "Vérification en cours avec la version officielle de mai 2026", ar: "المراجعة جارية مع الصيغة الرسمية لشهر ماي 2026", en: "Being checked against the official May 2026 version" },
    pdf: "2026/05/25/ظــهــيــر شــريــف رقــم 1.96.83 بتنفيذ القانون رقم 15.95-1779718527894.pdf",
  },
  urbanism_code: {
    note: { fr: "Vérification en cours avec la version officielle d'avril 2026", ar: "المراجعة جارية مع الصيغة الرسمية لشهر أبريل 2026", en: "Being checked against the official April 2026 version" },
    pdf: "2026/04/03/ظهير شريف رقم 1.92.31 بتنفيذ القانون رقم 12.90 المتعلق بالتعمير-1775210617708.pdf",
  },
};

export const catalogueLabels = {
  comingTitle: { fr: "Bientôt disponibles", ar: "قريبا", en: "Coming soon" },
  comingSubtitle: {
    fr: "Ces lois sont en cours d'extraction et de vérification. En attendant, consultez le texte officiel.",
    ar: "هذه القوانين في طور الاستخراج والمراجعة. في انتظار ذلك، يمكنكم الاطلاع على النص الرسمي.",
    en: "These laws are being extracted and checked. Meanwhile, read the official text.",
  },
  domains: {
    personal: { fr: "Famille et identité", ar: "الأسرة والهوية", en: "Family and identity" },
    work: { fr: "Travail", ar: "الشغل", en: "Work" },
    property: { fr: "Logement et immobilier", ar: "السكن والعقار", en: "Housing and property" },
    daily: { fr: "Vie quotidienne et consommation", ar: "الحياة اليومية والاستهلاك", en: "Daily life and consumers" },
    social: { fr: "Impôts et protection sociale", ar: "الضرائب والحماية الاجتماعية", en: "Tax and social protection" },
    justice: { fr: "Justice et professions juridiques", ar: "العدالة والمهن القانونية", en: "Justice and legal professions" },
    rights: { fr: "Droits, institutions et citoyenneté", ar: "الحقوق والمؤسسات والمواطنة", en: "Rights, institutions and citizenship" },
    business: { fr: "Entreprises", ar: "المقاولات", en: "Business" },
  } as Record<Domain, T>,
  officialPdf: { fr: "Texte officiel (PDF)", ar: "النص الرسمي (PDF)", en: "Official text (PDF)" },
  noPdfYet: { fr: "Source officielle à venir", ar: "المصدر الرسمي قريبا", en: "Official source to come" },
  latestOfficial: { fr: "Dernière version officielle", ar: "آخر صيغة رسمية", en: "Latest official version" },
};
