import Link from "next/link";
import Container from "../../../components/Container";
import { V2_LABELS, getV2Tree, type UiLang } from "../../../lib/lawV2";

// Table of contents of a law, like the index of a printed code: nested
// headings, each with its article range, opening the reading view.

const INDENT: Record<string, string> = {
  book: "", part: "ps-3", title: "ps-6", chapter: "ps-9", section: "ps-12",
};
const STYLE: Record<string, string> = {
  book: "text-lg font-bold text-green-900 pt-4",
  part: "text-base font-semibold text-slate-900 pt-2",
  title: "text-base font-medium text-slate-800",
  chapter: "text-[15px] text-slate-700",
  section: "text-[15px] text-slate-600",
};

type Props = {
  code: string; ui: UiLang; lawTitle: string; subtitle: string;
  v2: { version: { id: string }; source: { title: string | null; officialUrl: string | null } | null; verified: boolean };
};

export default async function V2Contents({ code, ui, lawTitle, subtitle, v2 }: Props) {
  const nodes = await getV2Tree(v2.version.id);
  const L = V2_LABELS;
  return (
    <Container>
      <div className="handoff section max-w-3xl mx-auto space-y-6" dir="rtl" lang="ar">
        <header className="space-y-2">
          <h1 className="text-3xl font-bold text-slate-900">{lawTitle}</h1>
          <p className="text-sm text-slate-600">{subtitle}</p>
          {v2.source?.title && <p className="text-sm text-slate-600">{v2.source.title}</p>}
          <p className="text-sm text-slate-500" dir="auto" lang={ui}>{L.linkedPages[ui]}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            {v2.source?.officialUrl && (
              <a href={v2.source.officialUrl} target="_blank" rel="noopener noreferrer" className="btn-outline text-sm">
                {L.officialText[ui]}
              </a>
            )}
            <Link href={`/laws/${code}/articles?lang=ar`} className="btn-secondary text-sm">{L.search[ui]}</Link>
          </div>
        </header>

        <p dir="auto" lang={ui} className={`text-sm rounded-lg border px-3 py-2 ${v2.verified
          ? "bg-green-50 border-green-200 text-green-900" : "bg-amber-50 border-amber-200 text-amber-900"}`}>
          {v2.verified ? L.verified[ui] : L.underReview[ui]}
        </p>

        <nav aria-label={L.contents[ui]} className="surface divide-y divide-slate-100">
          {nodes.map((n) => {
            const range = n.firstArticle
              ? (n.firstArticle === n.lastArticle ? `${L.article.ar} ${n.firstArticle}` : `${L.articles.ar} ${n.firstArticle} – ${n.lastArticle}`)
              : null;
            const content = (
              <span className="flex items-baseline justify-between gap-3">
                <span className={STYLE[n.level] ?? ""}>{n.heading}</span>
                {range && <span className="shrink-0 text-xs text-slate-500" dir="rtl">{range}</span>}
              </span>
            );
            return (
              <div key={n.id} className={`py-2 ${INDENT[n.level] ?? ""}`}>
                {n.articleCount > 0
                  ? <Link href={`/laws/${code}/section?node=${n.id}&lang=ar`} className="block hover:bg-green-50 rounded px-1 -mx-1">{content}</Link>
                  : content}
              </div>
            );
          })}
        </nav>
      </div>
    </Container>
  );
}
