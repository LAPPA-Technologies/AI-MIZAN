import Link from "next/link";
import { SAFETY_LABELS, hiddenText, officialPdfFor } from "../lib/lawSafety";

type Lang = "ar" | "fr" | "en";

/** Notice for law text from the legacy table: unchecked, or withdrawn when known to be wrong. */
export default function UncheckedLawNotice({ code, language, ui }: { code: string; language: string; ui: Lang }) {
  const hidden = hiddenText(code, language);
  const pdf = officialPdfFor(code);
  if (hidden) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-900 space-y-3">
        <p>{hidden.reason[ui]}</p>
        <div className="flex flex-wrap gap-2">
          <Link href={`/laws/${code}?lang=fr`} className="btn-outline text-xs">{SAFETY_LABELS.readFrench[ui]}</Link>
          <a href={pdf} target="_blank" rel="noopener noreferrer" className="btn-outline text-xs">{SAFETY_LABELS.officialPdf[ui]}</a>
        </div>
      </div>
    );
  }
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
      <p className="font-bold">⚠️ {SAFETY_LABELS.uncheckedTitle[ui]}</p>
      <p className="mt-1">{SAFETY_LABELS.uncheckedBody[ui]}</p>
      <a href={pdf} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-semibold underline">
        {SAFETY_LABELS.officialPdf[ui]}
      </a>
    </div>
  );
}
