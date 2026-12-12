import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { IconTile, RowLink, TopBar } from "../../_components/ui";
import { guides, situations, tools } from "../../_lib/data";

export function generateStaticParams() {
  return situations.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  return { title: situations.find((s) => s.slug === slug)?.title ?? "وضعية" };
}

/** The spine of the site: one life event → tools + guides + articles, in that order. */
export default async function SituationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = situations.find((x) => x.slug === slug);
  if (!s) notFound();
  const sTools = tools.filter((t) => s.tools.includes(t.slug));
  const sGuides = guides.filter((g) => s.guides.includes(g.slug));
  const empty = !sTools.length && !sGuides.length && !s.articles.length;

  return (
    <>
      <TopBar crumb="الرئيسية" />
      <header className="flex items-center gap-3.5 px-4">
        <IconTile name={s.icon} tone={s.tone} size={56} />
        <div>
          <h1 className="font-[family-name:var(--font-v2-display)] text-[26px] font-semibold">{s.title}</h1>
          <p className="text-[15px] leading-7 text-[#3A4556]">{s.intro}</p>
        </div>
      </header>
      <div className="flex flex-col gap-2.5 px-4 pt-6">
        {sTools.map((t) => <RowLink key={t.slug} href={`/v2/outils/${t.slug}`} icon="calculator" tone="saffron" title={t.title} subtitle="أداة · تقدير" />)}
        {sGuides.map((g) => <RowLink key={g.slug} href={`/v2/guides/${g.slug}`} icon="map" tone="emerald" title={g.title} subtitle={`دليل · ${g.minutes} دقائق`} />)}
        {s.articles.map((a) => <RowLink key={a.article} href={`/v2/lois/${a.code}/${a.article}`} icon="book" tone="blue" title={a.label} subtitle="النص القانوني" />)}
        {empty && <p className="rounded-2xl bg-white p-4 text-sm leading-7 text-[#5A6474]">المحتوى في طور الإعداد لهذه النسخة التجريبية.</p>}
      </div>
    </>
  );
}
