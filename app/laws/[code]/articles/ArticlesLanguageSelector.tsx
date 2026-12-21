"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PillTabs from "../../../../components/ui/PillTabs";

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

  const getCount = (l: string) => languageCounts.find((c) => c.language === l)?._count.id || 0;

  const filterByLanguage = (l: "fr" | "ar") => {
    setLang(l);
    // Only filters articles by language; the site language stays as it is
    router.push(`/laws/${code}/articles?lang=${l}`);
  };

  return (
    <PillTabs
      compact
      label="FR / AR"
      value={lang as "fr" | "ar"}
      onChange={filterByLanguage}
      options={[
        { value: "fr", label: `FR (${getCount("fr")})` },
        { value: "ar", label: `AR (${getCount("ar")})` },
      ]}
    />
  );
};

export default ArticlesLanguageSelector;
