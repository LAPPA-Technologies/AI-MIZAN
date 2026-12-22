// Parliament and Government of Morocco, as public facts with their sources.
// Keep it factual: role, party where a source states it, dates. No opinions,
// no private details. Update LAST_CHECKED whenever anything is re-checked.
//
// Sources (read on 12 Dec 2026):
// - Seats per party: final results of the 23 Sept 2026 election, Ministry of the
//   Interior, as reported by Hespress (26 Sept 2026).
// - Majority parties: PAM statement reported by Sky News Arabia (16 Oct 2026).
// - Speaker: elected 13 Oct 2026 with 220 votes (Wikipedia, House of Representatives).
// - Government: official list read at the appointment ceremony of 16 Oct 2026,
//   Arabic from Sky News Arabia, Latin spellings and English titles from Hespress English.
// French titles are our translation of the official Arabic titles.

export type T3 = { ar: string; fr: string; en: string };

export const LAST_CHECKED = "2026-12-12";

export const SOURCES = {
  election: "https://en.hespress.com/146150-morocco-confirms-final-2026-election-results-with-no-changes-from-provisional-tally.html",
  governmentAr: "https://www.skynewsarabia.com/middle-east/1898717",
  governmentEn: "https://en.hespress.com/147423-king-mohammed-vi-appoints-moroccos-new-government-led-by-fatima-zahra-mansouri.html",
  speaker: "https://en.wikipedia.org/wiki/House_of_Representatives_(Morocco)",
  houseSite: "https://www.chambredesrepresentants.ma",
  governmentSite: "https://www.cg.gov.ma",
};

export interface Party {
  id: string;
  name: T3;
  /** Label on the party button; French and English use the acronym (id). */
  shortAr: string;
  seats: number;
  majority: boolean; // party of the government majority
  color: string;
}

// Order = how seats are filled on the half-circle, left to right.
export const PARTIES: Party[] = [
  { id: "PAM", shortAr: "الأصالة والمعاصرة", seats: 97, majority: true, color: "#2563eb", name: { ar: "حزب الأصالة والمعاصرة", fr: "Parti Authenticité et Modernité", en: "Authenticity and Modernity Party" } },
  { id: "PI", shortAr: "الاستقلال", seats: 65, majority: true, color: "#dc2626", name: { ar: "حزب الاستقلال", fr: "Parti de l'Istiqlal", en: "Istiqlal Party" } },
  { id: "USFP", shortAr: "الاتحاد الاشتراكي", seats: 26, majority: true, color: "#9333ea", name: { ar: "الاتحاد الاشتراكي للقوات الشعبية", fr: "Union socialiste des forces populaires", en: "Socialist Union of Popular Forces" } },
  { id: "PPS", shortAr: "التقدم والاشتراكية", seats: 19, majority: true, color: "#0891b2", name: { ar: "حزب التقدم والاشتراكية", fr: "Parti du progrès et du socialisme", en: "Party of Progress and Socialism" } },
  { id: "RNI", shortAr: "التجمع الوطني للأحرار", seats: 66, majority: false, color: "#f59e0b", name: { ar: "التجمع الوطني للأحرار", fr: "Rassemblement national des indépendants", en: "National Rally of Independents" } },
  { id: "PJD", shortAr: "العدالة والتنمية", seats: 54, majority: false, color: "#16a34a", name: { ar: "حزب العدالة والتنمية", fr: "Parti de la justice et du développement", en: "Justice and Development Party" } },
  { id: "MP", shortAr: "الحركة الشعبية", seats: 29, majority: false, color: "#65a30d", name: { ar: "الحركة الشعبية", fr: "Mouvement populaire", en: "Popular Movement" } },
  { id: "UC", shortAr: "الاتحاد الدستوري", seats: 17, majority: false, color: "#db2777", name: { ar: "الاتحاد الدستوري", fr: "Union constitutionnelle", en: "Constitutional Union" } },
  { id: "OTH", shortAr: "أحزاب أخرى", seats: 22, majority: false, color: "#94a3b8", name: { ar: "أحزاب أخرى", fr: "Autres partis", en: "Other parties" } },
];

export const TOTAL_SEATS = 395;

export const SPEAKER = {
  name: { ar: "أحمد التويزي", fr: "Ahmed Touizi", en: "Ahmed Touizi" },
  party: "PAM",
  since: "2026-10-13",
  votes: 220,
};

export type MemberKind = "head" | "minister" | "delegate";

export interface Member {
  id: string;
  kind: MemberKind;
  name: T3;
  role: T3;
}

const m = (id: string, kind: MemberKind, ar: string, latin: string, roleAr: string, roleFr: string, roleEn: string): Member => ({
  id, kind, name: { ar, fr: latin, en: latin }, role: { ar: roleAr, fr: roleFr, en: roleEn },
});

export const GOVERNMENT_APPOINTED = "2026-10-16";

export const GOVERNMENT: Member[] = [
  m("mansouri", "head", "فاطمة الزهراء المنصوري", "Fatima Ezzahra El Mansouri", "رئيسة الحكومة", "Cheffe du gouvernement", "Head of Government"),
  m("laftit", "minister", "عبد الوافي لفتيت", "Abdelouafi Laftit", "وزير الداخلية", "Ministre de l'Intérieur", "Minister of the Interior"),
  m("bourita", "minister", "ناصر بوريطة", "Nasser Bourita", "وزير الشؤون الخارجية والتعاون الإفريقي والمغاربة المقيمين بالخارج", "Ministre des Affaires étrangères, de la Coopération africaine et des Marocains résidant à l'étranger", "Minister of Foreign Affairs, African Cooperation and Moroccan Expatriates"),
  m("ouahbi", "minister", "عبد اللطيف وهبي", "Abdellatif Ouahbi", "وزير العدل", "Ministre de la Justice", "Minister of Justice"),
  m("toufiq", "minister", "أحمد التوفيق", "Ahmed Toufiq", "وزير الأوقاف والشؤون الإسلامية", "Ministre des Habous et des Affaires islamiques", "Minister of Endowments and Islamic Affairs"),
  m("tariq", "minister", "حسن طارق", "Hassan Tariq", "الأمين العام للحكومة", "Secrétaire général du gouvernement", "Secretary-General of the Government"),
  m("lekjaa", "minister", "فوزي لقجع", "Fouzi Lekjaa", "وزير الاقتصاد والمالية والنجاعة العمومية", "Ministre de l'Économie, des Finances et de la Performance publique", "Minister of Economy, Finance and Public Performance"),
  m("baraka", "minister", "نزار بركة", "Nizar Baraka", "وزير التجهيز والماء والغابات", "Ministre de l'Équipement, de l'Eau et des Forêts", "Minister of Equipment, Water and Forests"),
  m("benabdallah", "minister", "نبيل بنعبد الله", "Nabil Benabdallah", "وزير التربية الوطنية والتعليم الأولي والتكوين المهني والتأهيل", "Ministre de l'Éducation nationale, du Préscolaire, de la Formation professionnelle et de la Qualification", "Minister of National Education, Preschool, Professional Training and Qualification"),
  m("bjijou", "minister", "يونس بجيجو", "Youns Bjijou", "وزير الصحة والحماية الاجتماعية", "Ministre de la Santé et de la Protection sociale", "Minister of Health and Social Protection"),
  m("hatimy", "minister", "خالد حاتيمي", "Khalid Hatimy", "وزير الفلاحة والصيد البحري والسيادة الغذائية", "Ministre de l'Agriculture, de la Pêche maritime et de la Souveraineté alimentaire", "Minister of Agriculture, Fisheries and Food Sovereignty"),
  m("mezzour", "minister", "رياض مزور", "Ryad Mezzour", "وزير الصناعة والتجارة والاستثمار والإدماج الاقتصادي", "Ministre de l'Industrie, du Commerce, de l'Investissement et de l'Inclusion économique", "Minister of Industry, Trade, Investment and Economic Inclusion"),
  m("bensaid", "minister", "محمد المهدي بنسعيد", "Mohamed Mehdi Bensaid", "وزير الشباب والثقافة والرياضة", "Ministre de la Jeunesse, de la Culture et des Sports", "Minister of Youth, Culture and Sports"),
  m("midaoui", "minister", "عز الدين المداوي", "Azzeddine El Midaoui", "وزير التعليم العالي والبحث العلمي والابتكار", "Ministre de l'Enseignement supérieur, de la Recherche scientifique et de l'Innovation", "Minister of Higher Education, Scientific Research and Innovation"),
  m("kayouh", "minister", "عبد الصمد قيوح", "Abdessamad Kayouh", "وزير النقل واللوجيستيك", "Ministre du Transport et de la Logistique", "Minister of Transport and Logistics"),
  m("afailal", "minister", "شرفات أفيلال", "Charafat Afailal", "وزيرة الطاقة والمعادن والتنمية المستدامة", "Ministre de l'Énergie, des Mines et du Développement durable", "Minister of Energy, Mines and Sustainable Development"),
  m("chahid", "minister", "عبد الرحيم شهيد", "Abderrahim Chahid", "وزير التشغيل والحوار الاجتماعي", "Ministre de l'Emploi et du Dialogue social", "Minister of Employment and Social Dialogue"),
  m("belfkih", "minister", "سمير بلفقيه", "Samir Belfkih", "وزير إعداد التراب الوطني والتعمير والإسكان وسياسة المدينة، الناطق الرسمي باسم الحكومة", "Ministre de l'Aménagement du territoire, de l'Urbanisme, de l'Habitat et de la Politique de la ville, porte-parole du gouvernement", "Minister of Territorial Planning, Urbanism, Housing and City Policy, Government Spokesperson"),
  m("rahhou", "minister", "أحمد رحو", "Ahmed Rahhou", "وزير الذكاء الاصطناعي والتحول الرقمي وإصلاح الإدارة", "Ministre de l'Intelligence artificielle, de la Transformation numérique et de la Réforme de l'administration", "Minister of Artificial Intelligence, Digital Transformation and Administration Reform"),
  m("charaf", "minister", "جلال شرف", "Jalal Charaf", "وزير السياحة والصناعة التقليدية والاقتصاد التضامني", "Ministre du Tourisme, de l'Artisanat et de l'Économie solidaire", "Minister of Tourism, Handicrafts and Solidarity Economy"),
  m("koukouss", "minister", "نجوى كوكوس", "Najwa Koukouss", "وزيرة الأسرة والتنمية الاجتماعية والمساواة", "Ministre de la Famille, du Développement social et de l'Égalité", "Minister of the Family, Social Development and Equality"),
  m("loudyi", "delegate", "عبد اللطيف لوديي", "Abdeltif Loudyi", "الوزير المنتدب لدى رئيسة الحكومة، المكلف بإدارة الدفاع الوطني", "Ministre délégué auprès de la Cheffe du gouvernement, chargé de l'Administration de la défense nationale", "Minister Delegate to the Head of Government, National Defence Administration"),
  m("faitah", "delegate", "قلوب فيطح", "Kouloub Faitah", "الوزيرة المنتدبة لدى رئيسة الحكومة، المكلفة بالعلاقات مع البرلمان والمجتمع المدني", "Ministre déléguée auprès de la Cheffe du gouvernement, chargée des Relations avec le Parlement et la Société civile", "Minister Delegate to the Head of Government, Relations with Parliament and Civil Society"),
  m("hejira", "delegate", "عمر حجيرة", "Omar Hejira", "الوزير المنتدب لدى وزير الصناعة والتجارة والاستثمار والإدماج الاقتصادي، المكلف بالتجارة الخارجية", "Ministre délégué chargé du Commerce extérieur", "Minister Delegate for Foreign Trade"),
  m("mezouari", "delegate", "أحمد المهدي المزواري", "Ahmed Mehdi Mezouari", "الوزير المنتدب لدى وزير الفلاحة والصيد البحري والسيادة الغذائية، المكلف بالصيد البحري", "Ministre délégué chargé de la Pêche maritime", "Minister Delegate for Fisheries"),
  m("hachoumi", "delegate", "كمال الهشومي", "Kamal Hachoumi", "الوزير المنتدب لدى وزير التربية الوطنية والتعليم الأولي والتكوين المهني والتأهيل، المكلف بالتعليم الأولي ومحاربة الهدر المدرسي", "Ministre délégué chargé du Préscolaire et de la Lutte contre le décrochage scolaire", "Minister Delegate for Preschool and the Fight against School Dropout"),
  m("khayr", "delegate", "ماديحة خيير", "Madiha Khayr", "الوزيرة المنتدبة لدى وزير التربية الوطنية والتعليم الأولي والتكوين المهني والتأهيل، المكلفة بالتكوين المهني والتأهيل", "Ministre déléguée chargée de la Formation professionnelle et de la Qualification", "Minister Delegate for Professional Training and Qualification"),
  m("saadi", "delegate", "فاطمة السعدي", "Fatima Saadi", "الوزيرة المنتدبة لدى وزير إعداد التراب الوطني والتعمير والإسكان وسياسة المدينة، المكلفة بالإسكان وسياسة المدينة", "Ministre déléguée chargée de l'Habitat et de la Politique de la ville", "Minister Delegate for Housing and City Policy"),
  m("abkari", "delegate", "صلاح الدين عبقري", "Salah-Eddine Abkari", "الوزير المنتدب لدى وزير الشباب والثقافة والرياضة، المكلف بالشباب", "Ministre délégué chargé de la Jeunesse", "Minister Delegate for Youth"),
  m("hamouni", "delegate", "رشيد حموني", "Rachid Hamouni", "الوزير المنتدب لدى وزيرة الأسرة والتنمية الاجتماعية والمساواة، المكلف بالإدماج الاجتماعي", "Ministre délégué chargé de l'Inclusion sociale", "Minister Delegate for Social Inclusion"),
  m("guellaa", "delegate", "عائشة كلاع", "Aïcha Guellaa", "الوزيرة المنتدبة لدى وزير الذكاء الاصطناعي والتحول الرقمي وإصلاح الإدارة، المكلفة بإصلاح الإدارة", "Ministre déléguée chargée de la Réforme de l'administration", "Minister Delegate for Administration Reform"),
  m("errachidi", "delegate", "عبد الجبار الرشيدي", "Abdeljabbar Errachidi", "الوزير المنتدب لدى وزير السياحة والصناعة التقليدية والاقتصاد التضامني، المكلف بالصناعة التقليدية والاقتصاد التضامني", "Ministre délégué chargé de l'Artisanat et de l'Économie solidaire", "Minister Delegate for Handicrafts and Solidarity Economy"),
];

// Freely licensed photos from Wikimedia Commons (checked 12 Dec 2026), copied to
// public/people so pages don't depend on another site. Shown with
// author and licence. Anyone without one shows initials. Remove an entry to fall
// back to initials if a photo becomes a problem.
export interface Photo { src: string; author: string; license: string; page: string }

export const PHOTOS: Record<string, Photo> = {
  mansouri: { src: "/people/mansouri.jpg", author: "Maxim Blinov/RIA Novosti", license: "CC BY-SA 3.0", page: "https://commons.wikimedia.org/wiki/File:Fatima_Ezzahra_El_Mansouri_Moscow_2026.jpg" },
  laftit: { src: "/people/laftit.jpg", author: "Ministerie van Buitenlandse Zaken", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Abdelouafi_Laftit_2.jpg" },
  bourita: { src: "/people/bourita.jpg", author: "U.S. Department of State from United States", license: "Public domain", page: "https://commons.wikimedia.org/wiki/File:Secretary_Blinken_Meets_with_Moroccan_Foreign_Minister_(54035926203)_(cropped).jpg" },
  lekjaa: { src: "/people/lekjaa.jpg", author: "Amsttu", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Fouzi_Lekjaa_(cropped).jpg" },
  baraka: { src: "/people/baraka.jpg", author: "World Economic Forum from Cologny, Switzerland", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:Nizar_Baraka_-_World_Economic_Forum_on_the_Middle_East,_North_Africa_and_Eurasia_2012.jpg" },
  mezzour: { src: "/people/mezzour.jpg", author: "World Trade Organization", license: "CC BY-SA 2.0", page: "https://commons.wikimedia.org/wiki/File:China_Round_Table-_Day_2,_Signing_of_MoU,_25_February_2024_Ryad_Mezzour_(cropped).jpg" },
  bensaid: { src: "/people/bensaid.jpg", author: "U.S. Embassy Jerusalem", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Mehdi_Bensa%C3%AFd_(cropped).jpg" },
  kayouh: { src: "/people/kayouh.jpg", author: "Senado Federal", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Abdessamad_Kayouh_2018_(cropped).jpg" },
  hejira: { src: "/people/hejira.jpg", author: "Diario de Madrid", license: "CC BY 4.0", page: "https://commons.wikimedia.org/wiki/File:(Omar_Hejira)_Refugiados,_LGTBIfobia,_racismo_y_violencia_contra_la_infancia,_ejes_de_tercera_sesi%C3%B3n_del_Foro.jpg" },
  saadi: { src: "/people/saadi.jpg", author: "Mohamed seffar andaloussi", license: "CC BY-SA 4.0", page: "https://commons.wikimedia.org/wiki/File:Fatima_saadi.jpg" },
  benabdallah: { src: "/people/benabdallah.jpg", author: "Magharebia", license: "CC BY 2.0", page: "https://commons.wikimedia.org/wiki/File:Nabil_Benabdallah_2012_(cropped).jpg" },
  afailal: { src: "/people/afailal.jpg", author: "Vice President's Secretariat", license: "GODL-India", page: "https://commons.wikimedia.org/wiki/File:Charafat_Afilal.jpg" },
  loudyi: { src: "/people/loudyi.jpg", author: "Ministry of Defence", license: "GODL-India", page: "https://commons.wikimedia.org/wiki/File:Abdellatif_Loudiyi_2.JPG" },
};

// Seats on a half-circle: rows of seats around a centre, filled left to right.
export function hemicycle(total: number, rows = 9, r0 = 120, r1 = 290) {
  const radii = Array.from({ length: rows }, (_, i) => r0 + ((r1 - r0) * i) / (rows - 1));
  const sum = radii.reduce((a, b) => a + b, 0);
  const counts = radii.map((r) => Math.floor((total * r) / sum));
  let left = total - counts.reduce((a, b) => a + b, 0);
  for (let i = rows - 1; left > 0; i = (i - 1 + rows) % rows, left--) counts[i]++;
  const seats: { x: number; y: number; angle: number }[] = [];
  radii.forEach((r, i) => {
    const n = counts[i];
    for (let k = 0; k < n; k++) {
      const angle = Math.PI - (Math.PI * (k + 0.5)) / n; // from left (π) to right (0)
      seats.push({ x: 300 + r * Math.cos(angle), y: 310 - r * Math.sin(angle), angle });
    }
  });
  return seats.sort((a, b) => b.angle - a.angle);
}
