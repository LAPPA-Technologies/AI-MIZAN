import type { ReactNode } from "react";

export const metadata = {
  title: "Vérification des lois | AI-Mizan",
  robots: { index: false, follow: false },
};

export default function ExtractionLayout({ children }: { children: ReactNode }) {
  return (
    <div dir="ltr" lang="fr" className="font-sans bg-slate-50 min-h-full">
      <div className="mx-auto max-w-[1700px] px-4 py-6">{children}</div>
    </div>
  );
}
