import Link from "next/link";
import { notFound } from "next/navigation";
import { TopBar } from "../../_components/ui";
import { laws } from "../../_lib/data";

export function generateStaticParams() {
  return laws.map((l) => ({ code: l.code }));
}

/** A code as a book: table of contents first, then articles. */
export default async function LawPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const law = laws.find((l) => l.code === code);
  if (!law) notFound();
  return (
    <>
      <TopBar back="/v2/lois" crumb={`المكتبة › ${law.title}`} />
      <h1 className="px-4 font-[family-name:var(--font-v2-display)] text-[28px] font-bold">{law.title}</h1>
      <nav aria-label="فهرس" className="mx-4 mt-4 rounded-[20px] bg-white p-2">
        <ul>
          {law.articles.map((a) => (
            <li key={a.slug}>
              <Link href={`/v2/lois/${law.code}/${a.slug}`} className="flex min-h-14 flex-col justify-center rounded-xl px-3 py-2 hover:bg-[#F5F3EE]">
                <span className="text-[15px] font-semibold">المادة {a.number}</span>
                <span className="text-[13px] text-[#5A6474]">{a.path.join(" › ")}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
}
