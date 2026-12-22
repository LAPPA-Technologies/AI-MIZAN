// Official online services that guides send people to, as the last step of a journey.
//
// Rules:
// - Only what the official site itself states. Anything it does not state (fees, delays)
//   is written as "check on the site", never guessed.
// - We link out; we never collect identity documents or case details, and never copy
//   the look of an official site.
// - Every link carries the date it was last opened and read. `scripts/check-official-links.ts`
//   checks that each link still answers and warns when a date is older than 90 days.

type T = { ar: string; fr: string; en: string };

export interface OfficialService {
  id: string;
  name: T;
  operator: T;
  url: string;
  lastVerified: string; // ISO date the page was opened and read
  /** What can be done there, in the site's own terms. */
  offers: T[];
  who: T;
  need: T;
  fees: T;
  tracking: T;
  ifRefused: T;
  /** Short spoken-Moroccan tip, Arabic page only. */
  darijaTip?: string;
  /** Neighbouring needs this service does not cover, and where they belong. */
  notHere?: { what: T; where: T; url: string; lastVerified: string }[];
}

const CHECK_ON_SITE: T = {
  ar: "لا تذكرها الصفحة الرئيسية للموقع: تحقق منها في الموقع قبل تقديم الطلب.",
  fr: "Non indiqués sur la page d'accueil du site : vérifiez sur le site avant de faire la demande.",
  en: "Not stated on the site's home page: check on the site before you apply.",
};

export const OFFICIAL_SERVICES: Record<string, OfficialService> = {
  khadamat: {
    id: "khadamat",
    name: { ar: "خدمات — بوابة الخدمات الرقمية للنيابة العامة", fr: "Khadamat — services numériques du ministère public", en: "Khadamat — the public prosecution's online services" },
    operator: { ar: "رئاسة النيابة العامة", fr: "Présidence du ministère public", en: "Presidency of the Public Prosecution" },
    url: "https://khadamat.pmp.ma",
    lastVerified: "2026-12-22",
    offers: [
      { ar: "معرفة مآل شكاية أو محضر", fr: "Connaître les suites données à une plainte ou à un procès-verbal", en: "Find out what happened to a complaint or a police report" },
      { ar: "طلب نسخة من شكاية أو محضر", fr: "Demander une copie d'une plainte ou d'un procès-verbal", en: "Ask for a copy of a complaint or a police report" },
      { ar: "طلب مقرر حفظ شكاية أو محضر", fr: "Demander la décision de classement sans suite d'une plainte ou d'un procès-verbal", en: "Ask for the decision closing a complaint or report without further action" },
      { ar: "طلب شهادة تسلمها كتابة النيابة العامة", fr: "Demander une attestation délivrée par le greffe", en: "Ask for a certificate issued by the registry" },
      { ar: "طلب إعادة فتح شكاية أو محضر تقرر حفظه", fr: "Demander la réouverture d'une plainte ou d'un procès-verbal classé sans suite", en: "Ask to reopen a complaint or report that was closed" },
      { ar: "تقديم شكاية إلكترونية وتتبعها، وحجز موعد مع النيابة العامة", fr: "Déposer une plainte en ligne et la suivre, prendre rendez-vous au parquet", en: "File a complaint online and follow it, book an appointment at the prosecutor's office" },
    ],
    who: {
      ar: "المواطنون المقيمون بالمغرب أو بالخارج. للمحامين فضاء خاص بهم.",
      fr: "Les citoyens résidant au Maroc ou à l'étranger. Les avocats ont leur propre espace.",
      en: "Citizens living in Morocco or abroad. Lawyers have their own space.",
    },
    need: {
      ar: "يحدد الموقع المعلومات المطلوبة عند تقديم الطلب. احتفظ في كل الأحوال بأي رقم أو مرجع تسلمته عند تقديم الشكاية أو تحرير المحضر.",
      fr: "Le site indique les informations demandées au moment de la demande. Gardez de toute façon tout numéro ou référence reçu lors du dépôt de la plainte ou du procès-verbal.",
      en: "The site says what it needs when you apply. In any case, keep any number or reference you were given when the complaint or report was made.",
    },
    fees: CHECK_ON_SITE,
    tracking: {
      ar: "يتيح الموقع «تتبع طلب»، وتحميل الوثيقة فور إتاحتها، و«التحقق من صحة وثيقة».",
      fr: "Le site permet de suivre la demande, de télécharger le document dès qu'il est disponible et de vérifier l'authenticité d'un document.",
      en: "The site lets you track the request, download the document once it is ready, and check that a document is genuine.",
    },
    ifRefused: {
      ar: "اقرأ السبب المذكور في جواب الطلب. يمكنك حجز موعد مع النيابة العامة من نفس الموقع، أو التوجه إلى مكتب الاستقبال بالمحكمة، أو الاتصال بالرقم المنشور في الموقع.",
      fr: "Lisez le motif indiqué dans la réponse. Vous pouvez prendre rendez-vous au parquet sur le même site, passer au bureau d'accueil du tribunal, ou appeler le numéro publié sur le site.",
      en: "Read the reason given in the reply. You can book an appointment with the prosecutor's office on the same site, go to the court's reception desk, or call the number published on the site.",
    },
    darijaTip: "خلي ديما عندك رقم الشكاية ولا المحضر: بلا بيه صعيب تتبع الملف.",
    notHere: [
      {
        what: { ar: "مستخرج السجل العدلي", fr: "Extrait du casier judiciaire", en: "Criminal record extract" },
        where: { ar: "بوابة وزارة العدل لطلب السجل العدلي", fr: "Portail du ministère de la Justice pour le casier judiciaire", en: "Ministry of Justice criminal record portal" },
        url: "https://casierjudiciaire.justice.gov.ma",
        lastVerified: "2026-12-22",
      },
      {
        what: { ar: "تتبع الملفات وتواريخ الجلسات أمام المحاكم (مثلا قضايا الأسرة)", fr: "Suivi des dossiers et dates d'audience devant les tribunaux (par exemple en famille)", en: "Following a court case and its hearing dates (for example family cases)" },
        where: { ar: "بوابة محاكم وزارة العدل", fr: "Portail des tribunaux du ministère de la Justice", en: "Ministry of Justice courts portal" },
        url: "https://www.mahakim.ma",
        lastVerified: "2026-12-22",
      },
    ],
  },
};

/** Which official step closes each guide. */
export const GUIDE_PROCEDURES: Record<string, string[]> = {
  "suivi-plainte-proces-verbal-maroc": ["khadamat"],
};

export const PROCEDURE_LABELS = {
  title: { ar: "الخطوة الرسمية: أين تقوم بالإجراء", fr: "Démarche officielle : où la faire", en: "Official step: where to do it" },
  external: {
    ar: "موقع رسمي خارجي، غير تابع لـ AI-Mizan. لا ترسل لنا أي وثيقة هوية أو معلومات عن ملفك.",
    fr: "Site officiel externe, sans lien avec AI-Mizan. Ne nous envoyez aucune pièce d'identité ni information sur votre dossier.",
    en: "External official site, not run by AI-Mizan. Do not send us any ID or details of your case.",
  },
  offers: { ar: "ما يمكنك القيام به هناك", fr: "Ce que vous pouvez y faire", en: "What you can do there" },
  who: { ar: "من يمكنه الطلب", fr: "Qui peut faire la demande", en: "Who can apply" },
  need: { ar: "ما تحتاجه", fr: "Ce qu'il vous faut", en: "What you need" },
  fees: { ar: "الرسوم", fr: "Frais", en: "Fees" },
  tracking: { ar: "التتبع", fr: "Suivi", en: "Tracking" },
  ifRefused: { ar: "إذا رُفض الطلب", fr: "Si la demande est refusée", en: "If the request is refused" },
  notHere: { ar: "ليس في هذا الموقع", fr: "Pas sur ce site", en: "Not on this site" },
  open: { ar: "فتح الموقع الرسمي", fr: "Ouvrir le site officiel", en: "Open the official site" },
  verified: { ar: "تم التحقق من الرابط في", fr: "Lien vérifié le", en: "Link checked on" },
  tip: { ar: "نصيحة", fr: "Conseil", en: "Tip" },
};
