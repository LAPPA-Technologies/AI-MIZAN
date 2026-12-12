import Link from "next/link";
import { notFound } from "next/navigation";
import Container from "../../../../components/Container";
import { prisma } from "../../../../lib/prisma";
import { V2_LABELS, getV2Tree, paragraphs, type UiLang } from "../../../../lib/lawV2";

// Reading view of one heading of a rebuilt law: its path, every article in
// full with its official PDF page, and the previous/next heading.

type Props = {
  code: string; nodeId: string; ui: UiLang; lawTitle: string;
  v2: { version: { id: string }; source: { id: string; officialUrl: string | null } | null; verified: boolean };
};

export default async function V2Section({ code, nodeId, ui, lawTitle, v2 }: Props) {
  const L = V2_LABELS;
  const tree = await getV2Tree(v2.version.id);
  const node = tree.find((n) => n.id === nodeId);
  if (!node) notFound();
  const byId = new Map(tree.map((n) => [n.id, n]));
  const path: typeof tree = [];
  for (let n = byId.get(node.parentId ?? ""); n; n = byId.get(n.parentId ?? "")) path.unshift(n);

  const articles = await prisma.article.findMany({
    where: { versionId: v2.version.id, nodeId },
    orderBy: { position: "asc" },
    include: { texts: { where: { language: "ar" } } },
  });
  const readable = tree.filter((n) => n.articleCount > 0);
  const i = readable.findIndex((n) => n.id === nodeId);
  const prev = i > 0 ? readable[i - 1] : null;
  const next = i >= 0 && i < readable.length - 1 ? readable[i + 1] : null;
  const pdfPage = (p: number | null) => v2.source?.officialUrl && p ? `${v2.source.officialUrl}#page=${p}` : null;

  return (
    <Container>
      <div className="section max-w-3xl mx-auto space-y-6" dir="rtl" lang="ar">
        <nav className="flex flex-wrap gap-2 text-sm">
          <Link href={`/laws/${code}?lang=ar`} className="btn-secondary text-sm">{L.contents[ui]}</Link>
          <Link href={`/laws/${code}/articles?lang=ar`} className="btn-outline text-sm">{L.search[ui]}</Link>
        </nav>

        <header className="space-y-1">
          <p className="text-sm text-slate-500">{lawTitle}</p>
          {path.map((p) => <p key={p.id} className="text-sm font-medium text-slate-700">{p.heading}</p>)}
          <h1 className="text-2xl font-bold text-slate-900 leading-snug">{node.heading}</h1>
        </header>

        {!v2.verified && (
          <p className="text-sm rounded-lg border px-3 py-2 bg-amber-50 border-amber-200 text-amber-900">{L.underReview.ar}</p>
        )}

        <div className="space-y-8">
          {articles.map((a) => {
            const t = a.texts[0];
            if (!t) return null;
            const pdf = pdfPage(t.pageStart);
            return (
              <article key={a.id} id={`article-${a.number}`} className="space-y-3 border-b border-slate-100 pb-6">
                <div className="flex items-baseline justify-between gap-3">
                  <h2 className="text-lg font-bold text-green-800">{L.article.ar} {a.number}</h2>
                  {pdf && (
                    <a href={pdf} target="_blank" rel="noopener noreferrer" className="text-xs text-slate-500 underline">
                      {L.officialText.ar} · {L.page.ar} {t.pageStart}
                    </a>
                  )}
                </div>
                {paragraphs(t.text).map((p, k) => (
                  <p key={k} className="text-[17px] leading-loose text-slate-800">{p}</p>
                ))}
              </article>
            );
          })}
        </div>

        <nav className="grid grid-cols-2 gap-3">
          {prev ? (
            <Link href={`/laws/${code}/section?node=${prev.id}&lang=ar`} className="card text-sm hover:border-green-200">
              <span className="block text-xs text-slate-500">{L.previous.ar}</span>{prev.heading}
            </Link>
          ) : <span />}
          {next ? (
            <Link href={`/laws/${code}/section?node=${next.id}&lang=ar`} className="card text-sm hover:border-green-200 text-end">
              <span className="block text-xs text-slate-500">{L.next.ar}</span>{next.heading}
            </Link>
          ) : <span />}
        </nav>
      </div>
    </Container>
  );
}
