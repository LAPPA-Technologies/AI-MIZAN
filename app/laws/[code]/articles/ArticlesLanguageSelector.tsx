"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PillTabs from "../../../../components/ui/PillTabs";
import { useClientDictionary } from "../../../../lib/i18nClient";

type ArticlesLanguageSelectorProps = {
  code: string;
  selectedLang: string;
  languageCounts: Array<{ language: string; _count: { id: number } }>;
};

const ArticlesLanguageSelector = ({ code, selectedLang, languageCounts }: ArticlesLanguageSelectorProps) => {
  const router = useRouter();
  // Move the pill at once; the page catches up when the new language loads.
  const [lang, setLang] = useState(selectedLang);
  useEffect(() => setLang(selectedLang), [selectedLang]); // back/forward buttons
  const dict = useClientDictionary();

  const getCount = (l: string) => languageCounts.find((c) => c.language === l)?._count.id || 0;

  const filterByLanguage = (l: "fr" | "ar") => {
    setLang(l);
    // Only filters articles by language; the site language stays as it is
    router.push(`/laws/${code}/articles?lang=${l}`);
  };

  return (
    <PillTabs
      compact
      label={dict.languageLabel}
      value={lang as "fr" | "ar"}
      onChange={filterByLanguage}
      options={[
        { value: "fr", label: `${dict.languageFrench} (${getCount("fr")})` },
        { value: "ar", label: `${dict.languageArabic} (${getCount("ar")})` },
      ]}
    />
  );
};

export default ArticlesLanguageSelector;
