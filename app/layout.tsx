import type { ReactNode } from "react";
import "./globals.css";
import Header from "../components/Header";
import ReportError from "../components/ReportError";
import { SITE_URL } from "../lib/seo";
import { LocaleProvider } from "../lib/i18nClient";
import { getDictionary, getLocale, getLocaleMeta } from "../lib/i18n";

// Used by pages without their own title, such as "not found".
export async function generateMetadata() {
  const dict = getDictionary(await getLocale());
  return {
    metadataBase: new URL(SITE_URL),
    title: `${dict.siteTitle} — AI-Mizan`,
    description: dict.siteDescription,
  };
}

const RootLayout = async ({ children }: { children: ReactNode }) => {
  const locale = await getLocale();
  const { dir, lang } = getLocaleMeta(locale);
  const dict = getDictionary(locale);

  return (
    <html lang={lang} dir={dir}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#16a34a" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&family=Noto+Serif+Arabic:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen font-arabic bg-white text-slate-800 flex flex-col antialiased">
        <LocaleProvider locale={locale}>
          <Header labels={dict} />
          <main className="flex-1 overflow-auto">
            {children}
          </main>
        </LocaleProvider>
        <ReportError
          question={dict.reportQuestion}
          action={dict.reportAction}
          subject={dict.reportSubject}
          pageLabel={dict.reportPage}
          prompt={dict.reportPrompt}
        />
      </body>
    </html>
  );
};

export default RootLayout;