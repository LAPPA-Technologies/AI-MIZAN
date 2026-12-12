import type { Metadata } from "next";
import type { ReactNode } from "react";
import { IBM_Plex_Sans_Arabic, Readex_Pro } from "next/font/google";
import { BottomNav } from "./_components/BottomNav";

const body = IBM_Plex_Sans_Arabic({ subsets: ["arabic", "latin"], weight: ["400", "500", "600"], variable: "--font-v2-body", display: "swap" });
const display = Readex_Pro({ subsets: ["arabic", "latin"], weight: ["400", "500", "600", "700"], variable: "--font-v2-display", display: "swap" });

export const metadata: Metadata = {
  title: { default: "ميزان · تجربة التصميم الجديد", template: "%s · ميزان v2" },
  description: "نسخة تجريبية من التصميم الجديد لميزان.",
  // Test section: keep it out of Google until it replaces the current site.
  robots: { index: false, follow: false },
};

/**
 * /v2 lives inside the existing root layout. It cannot change <html>, so it sets
 * lang/dir on its own wrapper. Arabic-first; FR/EN come later via the existing i18n.
 */
export default function V2Layout({ children }: { children: ReactNode }) {
  return (
    <div
      lang="ar"
      dir="rtl"
      className={`${body.variable} ${display.variable} min-h-dvh bg-[#F5F3EE] font-[family-name:var(--font-v2-body)] text-[#142033] antialiased`}
    >
      {/* The root layout renders the current site's header; /v2 has its own navigation. */}
      <style>{"body > header { display: none; }"}</style>
      <BottomNav />
      <main className="mx-auto max-w-3xl pb-28 md:pb-12">{children}</main>
    </div>
  );
}
