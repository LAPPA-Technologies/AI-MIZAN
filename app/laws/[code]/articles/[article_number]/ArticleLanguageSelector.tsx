"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PillTabs from "../../../../../components/ui/PillTabs";

type ArticleLanguageSelectorProps = {
  code: string;
  articleNumber: string;
  currentLang: string;
  languageFrench: string;
  languageArabic: string;
};

const ArticleLanguageSelector = ({
  code,
  articleNumber,
  currentLang,
  languageFrench,
  languageArabic,
}: ArticleLanguageSelectorProps) => {
  const router = useRouter();
  // Move the pill at once; the article text follows when it loads.
  const [lang, setLang] = useState(currentLang);
  useEffect(() => setLang(currentLang), [currentLang]); // back/forward buttons

  const updateLanguage = (l: "ar" | "fr") => {
    setLang(l);
    router.push(`/laws/${code}/articles/${articleNumber}?lang=${l}`);
  };

  return (
    <PillTabs
      label={`${languageArabic} / ${languageFrench}`}
      value={lang as "ar" | "fr"}
      onChange={updateLanguage}
      options={[
        { value: "ar", label: languageArabic },
        { value: "fr", label: languageFrench },
      ]}
    />
  );
};

export default ArticleLanguageSelector;
