import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Icon } from "../../../_components/Icon";
import { Tag, TopBar, VerifiedBadge } from "../../../_components/ui";
import { findArticle, laws } from "../../../_lib/data";
import { ArticleReader } from "./ArticleReader";

export function generateStaticParams() {
  return laws.flatMap((l) => l.articles.map((a) => ({ code: l.code, article: a.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ code: string; article: string }> }): Promise<Metadata> {
  const { code, article } = await params;
  const hit = findArticle(code, article);
  return hit ? { title: `المادة ${hit.article.number} · ${hit.law.title}` } : {};
}

const statusLabel = { in_force: "ساري المفعول", amended: "مُعدَّل", update_in_progress: "تحديث جارٍ" } as const;

export default async function ArticlePage({ params }: { params: Promise<{ code: string; article: string }> }) {
  const { code, article } = await params;
  const hit = findArticle(code, article);
  if (!hit) notFound();
  const { law, article: a } = hit;

  return (
    <article>
      <TopBar back={`/v2/lois/${law.code}`} crumb={<nav aria-label="مسار">المكتبة › {law.title} › {a.path[0]}</nav>} />
      <header className="flex flex-col gap-2.5 px-4 pt-1.5">
        <div className="text-sm font-semibold text-[#1F5FA8]">{law.title}</div>
        <h1 className="font-[family-name:var(--font-v2-display)] text-[34px] font-bold leading-tight">المادة {a.number}</h1>
        <div className="flex flex-wrap gap-2">
          {a.status === "in_force" ? <VerifiedBadge /> : <Tag tone="clay">{statusLabel[a.status]}</Tag>}
          {a.status === "in_force" && <span className="rounded-full bg-white px-3 py-1 text-[13px] font-medium">{statusLabel[a.status]}</span>}
          <span className="rounded-full bg-white px-3 py-1 text-[13px] text-[#5A6474]">آخر تحقق: {a.lastChecked}</span>
        </div>
      </header>

      <ArticleReader textAr={a.textAr} textFr={a.textFr} title={`المادة ${a.number} · ${law.title}`} />

      <a href={a.official.pdfUrl} target="_blank" rel="noopener" className="mx-4 mt-3 flex items-center gap-3.5 rounded-[20px] bg-[#1F5FA8] p-4 text-white">
        <span className="flex h-14 w-12 shrink-0 items-center justify-center rounded-lg bg-white text-xs font-bold text-[#1F5FA8]">PDF</span>
        <span className="flex flex-1 flex-col gap-0.5">
          <span className="text-[15px] font-semibold">افتح الصفحة في النص الرسمي</span>
          <span className="text-[13px] leading-6 text-[#D8E5F6]">{a.official.label}{a.official.page ? ` · الصفحة ${a.official.page}` : ""}</span>
        </span>
        <Icon name="next" strokeWidth={2} />
      </a>

      <section className="mx-4 mt-3 flex flex-col gap-3 rounded-[20px] bg-white p-4">
        <h2 className="text-[15px] font-semibold">سجل النص</h2>
        <div className="flex gap-3">
          <span className="mt-1.5 size-3 shrink-0 rounded-full bg-[#0A6B4F]" />
          <span className="flex flex-col"><span className="text-sm font-semibold">النسخة الحالية</span><span className="text-[13px] text-[#5A6474]">{a.version}</span></span>
        </div>
      </section>

      {a.related.length > 0 && (
        <section className="mx-4 mt-3 flex flex-col gap-2.5">
          <h2 className="px-1 text-[15px] font-semibold">مرتبط بهذه المادة</h2>
          {a.related.map((r) => (
            <Link key={r.href + r.label} href={r.href} className="flex min-h-14 items-center gap-2.5 rounded-2xl bg-white p-3.5">
              <Tag tone={r.kind === "guide" ? "emerald" : r.kind === "tool" ? "saffron" : "blue"}>{r.kind === "guide" ? "دليل" : r.kind === "tool" ? "أداة" : "مادة"}</Tag>
              <span className="text-[15px]">{r.label}</span>
            </Link>
          ))}
        </section>
      )}

      {/* Feeds the existing two-person review flow; wire to /admin/extraction later. */}
      <button type="button" className="mx-4 mt-4 h-12 w-[calc(100%-2rem)] rounded-[14px] border border-dashed border-[#C9C3B6] text-sm text-[#5A6474]">
        وجدت خطأ في هذا النص؟ أبلغنا
      </button>
    </article>
  );
}
