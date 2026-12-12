import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "../../_components/Icon";
import { CitationChip, TopBar } from "../../_components/ui";
import { guides } from "../../_lib/data";

export function generateStaticParams() {
  return guides.map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  return { title: g?.title ?? "دليل" };
}

export default async function GuidePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  if (!g) notFound();

  return (
    <article>
      <header className="relative flex flex-col gap-3.5 overflow-hidden bg-[#E3F1EB] pb-6">
        <div aria-hidden="true" className="absolute -top-16 -left-12 size-44 rotate-45 rounded-[36px] border-[20px] border-[#CBE5D9]" />
        <div className="relative"><TopBar back="/v2/guides" crumb="الأدلة · فقدت عملي" /></div>
        <h1 className="relative px-4 font-[family-name:var(--font-v2-display)] text-[26px] font-semibold leading-snug">{g.title}</h1>
        <div className="relative flex flex-wrap gap-2 px-4 text-[13px]">
          <span className="rounded-full bg-white px-3 py-1">{g.minutes} دقائق</span>
          <span className="rounded-full bg-white px-3 py-1">{g.source}</span>
          <span className="rounded-full bg-white px-3 py-1 font-semibold text-[#064A37]">مُراجَع · {g.reviewed}</span>
        </div>
      </header>

      <section className="mx-4 mt-4 flex flex-col gap-2.5 rounded-[20px] bg-[#142033] p-[18px] text-white">
        <h2 className="text-[13px] font-semibold text-[#F5C451]">الخلاصة في 30 ثانية</h2>
        <ul className="flex list-disc flex-col gap-1.5 ps-[18px] text-[15px] leading-7">
          {g.summary.map((s) => <li key={s}>{s}</li>)}
        </ul>
      </section>

      <ol className="flex flex-col px-4 pt-6">
        {g.steps.map((s, i) => {
          const last = i === g.steps.length - 1;
          const deadline = s.kind === "deadline";
          return (
            <li key={s.title} className="flex gap-3.5">
              <div className="flex flex-col items-center">
                <span className={`flex size-9 items-center justify-center rounded-full font-[family-name:var(--font-v2-display)] font-semibold text-white ${deadline ? "bg-[#C4532D]" : "bg-[#0A6B4F]"}`}>{i + 1}</span>
                {!last && <span className="w-0.5 flex-1 bg-[#CBE5D9]" />}
              </div>
              <div className={`mb-3 flex flex-1 flex-col gap-2 rounded-[18px] bg-white p-3.5 ${deadline ? "border-2 border-[#F0C9B8]" : ""}`}>
                <h3 className="text-base font-semibold">{s.title}</h3>
                <p className="text-sm leading-7 text-[#3A4556]">{s.body}</p>
                {s.items && (
                  <div className="flex flex-col gap-1.5 text-sm text-[#3A4556]">
                    {s.items.map((it) => (
                      <label key={it} className="flex min-h-8 items-center gap-2"><input type="checkbox" className="size-5 accent-[#0A6B4F]" />{it}</label>
                    ))}
                  </div>
                )}
                {s.kind === "tool" && (
                  <Link href="/v2/outils/indemnite-licenciement" className="flex h-12 items-center justify-center rounded-[14px] bg-[#E3A71B] text-[15px] font-bold text-[#142033]">افتح أداة التقدير</Link>
                )}
                {deadline && (
                  <div className="flex items-center gap-2 rounded-xl bg-[#F8E5DC] p-2.5 text-sm text-[#7A2E14]"><Icon name="calendar" size={18} strokeWidth={2} />أضف تذكيراً في هاتفك</div>
                )}
                {s.cite && <span className="self-start"><CitationChip label={s.cite} /></span>}
              </div>
            </li>
          );
        })}
      </ol>

      <section className="flex flex-col gap-2.5 px-4 pt-6">
        <h2 className="font-[family-name:var(--font-v2-display)] text-lg font-semibold">أسئلة متكررة</h2>
        {g.faq.map((f) => (
          <details key={f.q} className="rounded-2xl bg-white p-3.5">
            <summary className="cursor-pointer text-[15px] font-semibold">{f.q}</summary>
            <p className="mt-2.5 text-sm leading-7 text-[#3A4556]">{f.a}</p>
          </details>
        ))}
      </section>
      <p className="px-5 pt-4 text-[13px] leading-7 text-[#5A6474]">هذا الدليل معلومات عامة وليس استشارة قانونية. النص الرسمي هو المرجع.</p>
    </article>
  );
}
