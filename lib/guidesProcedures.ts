// Guides that end on an official online procedure (see lib/officialServices.ts).
// No article numbers here: the criminal procedure code was amended by law 03.23 and its
// consolidated text is not yet checked in our library, so the guide only describes the
// steps that the official services themselves show.
import type { Guide } from "./guidesData";

export const PROCEDURE_GUIDES: Guide[] = [
  {
    slug: "suivi-plainte-proces-verbal-maroc",
    titleAr: "تتبع شكاية أو محضر والحصول على نسخة منه",
    titleFr: "Suivre une plainte ou un procès-verbal et en obtenir une copie",
    titleEn: "Following a complaint or police report and getting a copy",
    descriptionAr:
      "بعد تقديم شكاية أو تحرير محضر: كيف تعرف مآله، وتطلب نسخة منه أو مقرر حفظه، أو تطلب إعادة فتحه، عبر الخدمات الرقمية لرئاسة النيابة العامة.",
    descriptionFr:
      "Après une plainte ou un procès-verbal : savoir ce qu'il est devenu, en demander une copie ou la décision de classement, ou demander sa réouverture, avec les services en ligne du ministère public.",
    descriptionEn:
      "After a complaint or police report: find out what happened to it, ask for a copy or the closing decision, or ask to reopen it, using the public prosecution's online services.",
    category: "criminal",
    publishedAt: "2026-12-22",
    updatedAt: "2026-12-22",
    readingTimeMinutes: 4,
    keyPoints: {
      ar: [
        "احتفظ بأي رقم أو مرجع تسلمته وبنسخة مما قدمته",
        "النيابة العامة هي التي تقرر مآل الشكاية أو المحضر",
        "منصة «خدمات» تتيح معرفة المآل وطلب نسخة أو مقرر الحفظ أو إعادة الفتح، عن بعد",
        "السجل العدلي وتتبع ملفات المحاكم لا يتمان من هذه المنصة بل في بوابات وزارة العدل",
      ],
      fr: [
        "Gardez tout numéro ou référence reçu et une copie de ce que vous avez déposé",
        "C'est le ministère public qui décide des suites d'une plainte ou d'un procès-verbal",
        "La plateforme « Khadamat » permet, à distance, de connaître les suites, demander une copie, la décision de classement ou la réouverture",
        "Le casier judiciaire et le suivi des dossiers des tribunaux ne se font pas sur cette plateforme mais sur les portails du ministère de la Justice",
      ],
      en: [
        "Keep any number or reference you were given and a copy of what you filed",
        "The public prosecution decides what happens to a complaint or police report",
        "The “Khadamat” platform lets you, remotely, find out the outcome, ask for a copy, the closing decision or a reopening",
        "Criminal records and court case tracking are not done there but on Ministry of Justice portals",
      ],
    },
    sections: [
      {
        id: "depot",
        titleAr: "عند تقديم الشكاية أو تحرير المحضر",
        titleFr: "Au dépôt de la plainte ou du procès-verbal",
        titleEn: "When the complaint or report is made",
        contentAr:
          "يمكن تقديم الشكاية إلى النيابة العامة بالمحكمة المختصة، أو إلى الشرطة أو الدرك الملكي، أو إلكترونيا عبر بوابة الشكاية الإلكترونية لرئاسة النيابة العامة.\n\nاحتفظ بما يلي:\n- أي رقم أو مرجع تسلمته\n- نسخة من الشكاية وما أرفقته بها\n- تاريخ ومكان التقديم\n\nبعد ذلك تقرر النيابة العامة مآل الملف: إجراء بحث، أو المتابعة، أو حفظ الشكاية.",
        contentFr:
          "Une plainte peut être déposée auprès du ministère public du tribunal compétent, auprès de la police ou de la gendarmerie royale, ou en ligne sur le portail de plainte électronique de la Présidence du ministère public.\n\nGardez :\n- tout numéro ou référence reçu\n- une copie de la plainte et de ses pièces jointes\n- la date et le lieu du dépôt\n\nEnsuite, le ministère public décide des suites : enquête, poursuites ou classement sans suite.",
        contentEn:
          "A complaint can be filed with the public prosecution at the competent court, with the police or the Royal Gendarmerie, or online on the Presidency of the Public Prosecution's e-complaint portal.\n\nKeep:\n- any number or reference you were given\n- a copy of the complaint and what you attached\n- the date and place of filing\n\nThe public prosecution then decides what follows: an inquiry, prosecution, or closing the file without further action.",
      },
      {
        id: "suivi",
        titleAr: "تتبع الملف والحصول على الوثائق عن بعد",
        titleFr: "Suivre le dossier et obtenir les documents à distance",
        titleEn: "Following the file and getting documents remotely",
        contentAr:
          "منذ 18 دجنبر 2026، تتيح منصة «خدمات» لرئاسة النيابة العامة طلب وثائق النيابات العامة عن بعد، وتتبع الطلب، وتحميل الوثيقة عند إتاحتها، والتحقق من صحتها. التفاصيل في الخطوة الرسمية أسفله.",
        contentFr:
          "Depuis le 18 décembre 2026, la plateforme « Khadamat » de la Présidence du ministère public permet de demander à distance les documents des parquets, de suivre la demande, de télécharger le document dès qu'il est prêt et d'en vérifier l'authenticité. Le détail figure dans la démarche officielle ci-dessous.",
        contentEn:
          "Since 18 December 2026, the Presidency of the Public Prosecution's “Khadamat” platform lets you request prosecution documents remotely, track the request, download the document once ready and check that it is genuine. Details are in the official step below.",
      },
      {
        id: "classement",
        titleAr: "إذا تقرر حفظ الشكاية",
        titleFr: "Si la plainte est classée sans suite",
        titleEn: "If the complaint is closed without further action",
        contentAr:
          "يمكنك طلب مقرر الحفظ لمعرفة ما تقرر، وطلب إعادة فتح الشكاية أو المحضر عبر نفس المنصة. للاستفسار عن إمكانيات أخرى، توجه إلى مكتب الاستقبال بالمحكمة. ومن لا يستطيع تحمل المصاريف يمكنه أن يسأل هناك عن المساعدة القضائية.",
        contentFr:
          "Vous pouvez demander la décision de classement pour savoir ce qui a été décidé, et demander la réouverture de la plainte ou du procès-verbal sur la même plateforme. Pour d'autres possibilités, adressez-vous au bureau d'accueil du tribunal. Si vous ne pouvez pas payer les frais, demandez-y l'assistance judiciaire.",
        contentEn:
          "You can ask for the closing decision to see what was decided, and ask on the same platform for the complaint or report to be reopened. For other options, go to the court's reception desk. If you cannot afford the costs, ask there about legal aid.",
      },
    ],
    faqs: [
      {
        questionAr: "هل يمكن لـ AI-Mizan أن يطلب الوثيقة نيابة عني؟",
        questionFr: "AI-Mizan peut-il faire la demande à ma place ?",
        questionEn: "Can AI-Mizan make the request for me?",
        answerAr: "لا. نشرح الخطوات فقط. الطلب يقدم مباشرة في الموقع الرسمي، ولا نجمع أي وثيقة هوية أو معلومات عن ملفك.",
        answerFr: "Non. Nous expliquons seulement les étapes. La demande se fait directement sur le site officiel, et nous ne collectons aucune pièce d'identité ni information sur votre dossier.",
        answerEn: "No. We only explain the steps. You apply directly on the official site, and we collect no ID or details of your case.",
      },
      {
        questionAr: "هل الخدمة مؤداة؟",
        questionFr: "Le service est-il payant ?",
        questionEn: "Is there a fee?",
        answerAr: "الصفحة الرئيسية للمنصة لا تذكر الرسوم. تحقق منها في الموقع قبل تقديم الطلب.",
        answerFr: "La page d'accueil de la plateforme ne mentionne pas de frais. Vérifiez sur le site avant de faire la demande.",
        answerEn: "The platform's home page does not mention fees. Check on the site before you apply.",
      },
    ],
  },
];
