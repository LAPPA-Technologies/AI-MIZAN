"use client";

import { usePathname } from "next/navigation";

const CONTACT = "contact@ai-mizan.ma";

type ReportErrorProps = {
  question: string;
  action: string;
  subject: string;
  pageLabel: string;
  prompt: string;
};

/** Slim strip under every public page. Opens an email that already names the page. */
export default function ReportError({ question, action, subject, pageLabel, prompt }: ReportErrorProps) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;

  const body = `${pageLabel} ${pathname}\n\n${prompt}\n`;
  const href = `mailto:${CONTACT}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

  return (
    <aside className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 border-t border-slate-200 bg-white px-4 py-3 text-sm text-slate-600">
      <span>{question}</span>
      <a href={href} className="inline-flex min-h-10 items-center rounded-lg border border-slate-300 px-4 font-semibold text-slate-700 hover:border-green-500 hover:text-green-700">
        {action}
      </a>
    </aside>
  );
}
