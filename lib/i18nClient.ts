"use client";

import { createContext, createElement, useContext, type ReactNode } from "react";
import type { Locale } from "./i18nData";
import { dictionaries } from "./i18nData";

// The server decides the language once per request (lib/i18n.ts) and hands it
// down here, so client components render in the right language from the start.
const LocaleContext = createContext<Locale>("ar");

export function LocaleProvider({ locale, children }: { locale: Locale; children: ReactNode }) {
  return createElement(LocaleContext.Provider, { value: locale }, children);
}

export const useLocale = () => useContext(LocaleContext);

export const useClientDictionary = (): Record<string, string> & { language: Locale } => {
  const locale = useLocale();
  return { ...dictionaries[locale], language: locale };
};
