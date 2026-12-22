// Privacy and terms pages. Keep them in step with what the site really does:
// cookies, browser storage, outside services and hosting.

type Tri = [ar: string, fr: string, en: string];
export type LegalPageText = { title: Tri; intro: Tri; sections: { title: Tri; body: Tri }[] };

export const PRIVACY: LegalPageText = {
  title: ["الخصوصية", "Confidentialité", "Privacy"],
  intro: [
    "يمكنك استعمال الموقع دون إنشاء حساب. لا نبيع معطياتك ولا نستعمل أدوات لقياس الزيارات أو الإعلانات.",
    "Vous pouvez utiliser le site sans créer de compte. Nous ne vendons pas vos données et n'utilisons ni mesure d'audience ni publicité.",
    "You can use the site without an account. We do not sell your data and use no audience measurement or advertising.",
  ],
  sections: [
    {
      title: ["ما يبقى في جهازك", "Ce qui reste sur votre appareil", "What stays on your device"],
      body: [
        "نحفظ ملف تعريف ارتباط واحدا لتذكر لغتك لمدة سنة. عندما تملأ وثيقة، تحفظ المسودة في متصفحك وينشأ ملف PDF في جهازك. وتحفظ نسخة من الصفحات التي تفتحها في جهازك لتبقى متاحة دون اتصال. يمكنك حذف ذلك بمسح بيانات الموقع من المتصفح. إذا كان الجهاز مشتركا، امسح هذه البيانات بعد الاستعمال.",
        "Un cookie retient votre langue pendant un an. Quand vous remplissez un document, le brouillon est gardé dans votre navigateur et le PDF est créé sur votre appareil. Une copie des pages que vous ouvrez y est aussi gardée, pour les relire sans connexion. Vous pouvez tout effacer en supprimant les données du site dans le navigateur. Sur un appareil partagé, effacez-les après usage.",
        "One cookie remembers your language for a year. When you fill in a document, the draft is kept in your browser and the PDF is made on your device. A copy of the pages you open is also kept there, so you can read them offline. You can erase this by clearing the site's data in your browser. On a shared device, clear it after use.",
      ],
    },
    {
      title: ["المعطيات التقنية", "Données techniques", "Technical data"],
      body: [
        "لعرض الصفحات، تعالج خوادم الاستضافة معطيات تقنية مثل عنوان IP ونوع المتصفح والصفحة المطلوبة. وقد نسجل عنوان IP للحد من الاستعمال المفرط لبعض الخدمات.",
        "Pour afficher les pages, les serveurs d'hébergement traitent des données techniques : adresse IP, navigateur, page demandée. L'adresse IP peut être enregistrée pour limiter l'usage excessif de certains services.",
        "To show pages, the hosting servers process technical data such as your IP address, browser and the page requested. Your IP address may be recorded to limit overuse of some services.",
      ],
    },
    {
      title: ["الخدمات الخارجية والاستضافة", "Services externes et hébergement", "Outside services and hosting"],
      body: [
        "يستضاف الموقع لدى Vercel، وقاعدة البيانات لدى Neon في فرانكفورت بألمانيا، أي خارج المغرب. الخطوط والصور تأتي من الموقع نفسه، فلا تتوصل أي خدمة خارجية أخرى بعنوان IP الخاص بك.",
        "Le site est hébergé par Vercel et sa base de données par Neon à Francfort, en Allemagne, donc hors du Maroc. Les polices et les images viennent du site lui-même : aucun autre service externe ne reçoit votre adresse IP.",
        "The site is hosted by Vercel and its database by Neon in Frankfurt, Germany, so outside Morocco. Fonts and images come from the site itself, so no other outside service receives your IP address.",
      ],
    },
    {
      title: ["البحث بالصوت", "Recherche vocale", "Voice search"],
      body: [
        "زر الميكروفون في خانة البحث اختياري. يحول متصفحك صوتك إلى نص: إذا كان يستطيع ذلك داخل الجهاز يبقى الصوت فيه، وإلا يرسله المتصفح إلى خدمته المعتادة (Google في Chrome وApple في Safari) وفق شروطها. لا نتوصل نحن بصوتك ولا نحفظه، بل نتوصل فقط بنص البحث مثل أي بحث مكتوب.",
        "Le bouton micro de la recherche est facultatif. C'est votre navigateur qui transforme votre voix en texte : s'il peut le faire sur l'appareil, la voix y reste ; sinon, il l'envoie à son service habituel (Google pour Chrome, Apple pour Safari), selon leurs conditions. Nous ne recevons ni ne gardons votre voix, seulement le texte de la recherche, comme pour une recherche écrite.",
        "The microphone button in search is optional. Your browser turns your voice into text: if it can do this on the device, the voice stays there; otherwise the browser sends it to its usual service (Google for Chrome, Apple for Safari), under their terms. We never receive or keep your voice, only the search text, as with a typed search.",
      ],
    },
    {
      title: ["رسائلك إلينا", "Vos messages", "Your messages"],
      body: [
        "عندما تبلغ عن خطأ، تفتح رسالة في تطبيق البريد لديك، ولا نتوصل إلا بما ترسله. نستعمل عنوانك للرد عليك فقط. لا ترسل معطيات حساسة أو تفاصيل قضيتك.",
        "Quand vous signalez une erreur, un message s'ouvre dans votre messagerie ; nous ne recevons que ce que vous envoyez. Votre adresse sert uniquement à vous répondre. N'envoyez pas de données sensibles ni les détails de votre affaire.",
        "When you report an error, a message opens in your email app; we receive only what you send. We use your address only to reply. Do not send sensitive data or the details of your case.",
      ],
    },
    {
      title: ["حقوقك", "Vos droits", "Your rights"],
      body: [
        "يمنحك القانون 09.08 حق الولوج إلى معطياتك الشخصية وتصحيحها والتعرض على معالجتها. راسلنا على contact@ai-mizan.ma. ويمكنك أيضا اللجوء إلى اللجنة الوطنية لمراقبة حماية المعطيات ذات الطابع الشخصي (CNDP).",
        "La loi 09-08 vous donne un droit d'accès, de rectification et d'opposition sur vos données personnelles. Écrivez à contact@ai-mizan.ma. Vous pouvez aussi saisir la CNDP, la commission nationale de protection des données.",
        "Law 09-08 gives you the right to access, correct and object to the use of your personal data. Write to contact@ai-mizan.ma. You can also contact the CNDP, the national data protection commission.",
      ],
    },
  ],
};

export const TERMS: LegalPageText = {
  title: ["شروط الاستعمال", "Conditions d'utilisation", "Terms of use"],
  intro: [
    "يقدم AI-Mizan معلومات قانونية عامة حول القانون المغربي. ليس مكتب محاماة ولا موقعا رسميا للدولة.",
    "AI-Mizan donne des informations juridiques générales sur le droit marocain. Ce n'est ni un cabinet d'avocats ni un site officiel de l'État.",
    "AI-Mizan gives general legal information about Moroccan law. It is not a law firm or an official government site.",
  ],
  sections: [
    {
      title: ["معلومات وليست استشارة", "Information, pas conseil", "Information, not advice"],
      body: [
        "لا تشكل محتويات الموقع استشارة قانونية ولا تأخذ بعين الاعتبار كل تفاصيل وضعيتك. تحقق من النص الرسمي قبل اتخاذ أي قرار، خاصة عندما يكون هناك أجل.",
        "Le contenu du site n'est pas un conseil juridique et ne tient pas compte de tous les détails de votre situation. Vérifiez le texte officiel avant toute décision, surtout si un délai court.",
        "The site's content is not legal advice and does not cover every detail of your situation. Check the official text before any decision, especially when a deadline applies.",
      ],
    },
    {
      title: ["الحاسبات تقديرية", "Les calculs sont des estimations", "Calculators give estimates"],
      body: [
        "تعطي الحاسبات تقديرا حسب المعطيات التي تدخلها. قد يختلف المبلغ أو الأجل الذي تحدده المحكمة أو الإدارة.",
        "Les calculateurs donnent une estimation à partir de ce que vous saisissez. Le montant ou le délai retenu par un tribunal ou une administration peut être différent.",
        "Calculators give an estimate from what you enter. The amount or deadline set by a court or public body may differ.",
      ],
    },
    {
      title: ["نصوص القوانين", "Textes de loi", "Law texts"],
      body: [
        "بعض النصوص المعروضة استخرجت آليا ولم تراجع بعد، وهي تحمل تنبيها بذلك. النص المنشور في الجريدة الرسمية هو المرجع دائما. الترجمة الإنجليزية غير رسمية.",
        "Certains textes affichés ont été extraits automatiquement et ne sont pas encore vérifiés ; un avertissement le signale. Le texte publié au Bulletin officiel fait toujours foi. La traduction anglaise n'est pas officielle.",
        "Some texts shown were extracted automatically and are not yet checked; a notice says so. The text published in the Official Bulletin always prevails. The English translation is unofficial.",
      ],
    },
    {
      title: ["نماذج الوثائق", "Modèles de documents", "Document templates"],
      body: [
        "النماذج عامة. اقرأها وعدلها حسب حالتك قبل توقيعها أو إرسالها.",
        "Les modèles sont généraux. Relisez-les et adaptez-les à votre cas avant de les signer ou de les envoyer.",
        "Templates are general. Read them and adapt them to your case before signing or sending them.",
      ],
    },
    {
      title: ["الأخطاء والتغييرات", "Erreurs et changements", "Errors and changes"],
      body: [
        "نصحح الأخطاء عند اكتشافها، وقد تتغير القوانين قبل تحيين الموقع. يمكنك التبليغ عن خطأ من أسفل كل صفحة.",
        "Nous corrigeons les erreurs que nous trouvons, mais une loi peut changer avant la mise à jour du site. Vous pouvez signaler une erreur en bas de chaque page.",
        "We correct errors we find, but a law may change before the site is updated. You can report an error at the bottom of every page.",
      ],
    },
  ],
};
