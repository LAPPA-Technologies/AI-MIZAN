import type { ReactNode } from "react";
import "./globals.css";
import { Cairo, Noto_Naskh_Arabic, Source_Sans_3 } from "next/font/google";
import Header from "../components/Header";
import ReportError from "../components/ReportError";
import AppInstall from "../components/AppInstall";
import { SITE_URL } from "../lib/seo";
import { LocaleProvider } from "../lib/i18nClient";
import { getDictionary, getLocale, getLocaleMeta } from "../lib/i18n";

// Served from the site itself, so visitors make no request to Google.
// Noto Naskh Arabic stands in for Noto Serif Arabic, which next/font does not offer.
const cairo = Cairo({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-cairo", display: "swap" });
const serifArabic = Noto_Naskh_Arabic({ subsets: ["arabic"], weight: ["400", "600", "700"], variable: "--font-serif-arabic", display: "swap", preload: false });
const sourceSans = Source_Sans_3({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-source-sans", display: "swap" });

// Used by pages without their own title, such as "not found".
export async function generateMetadata() {
  const dict = getDictionary(await getLocale());
  return {
    metadataBase: new URL(SITE_URL),
    title: `${dict.siteTitle} — AI-Mizan`,
    description: dict.siteDescription,
    applicationName: "AI-Mizan",
    icons: {
      icon: [
        { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
        { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      ],
      apple: "/icons/apple-touch-icon.png",
    },
    appleWebApp: { capable: true, title: "AI-Mizan", statusBarStyle: "default" as const },
    formatDetection: { telephone: false },
  };
}

const RootLayout = async ({ children }: { children: ReactNode }) => {
  const locale = await getLocale();
  const { dir, lang } = getLocaleMeta(locale);
  const dict = getDictionary(locale);

  return (
    <html lang={lang} dir={dir} className={`${cairo.variable} ${serifArabic.variable} ${sourceSans.variable}`}>
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="theme-color" content="#ffffff" />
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
        <AppInstall />
      </body>
    </html>
  );
};

export default RootLayout;