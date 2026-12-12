import Link from "next/link";
import { Icon } from "./_components/Icon";
import { HomeSearch } from "./_components/HomeSearch";
import { IconTile, SectionTitle } from "./_components/ui";
import { ContinueCard } from "./_components/ContinueCard";
import { laws, news, situations, tones, tools } from "./_lib/data";

export default function V2Home() {
  return (
    <>
      <header className="flex flex-col gap-4 rounded-b-[28px] bg-[#0A6B4F] px-5 pt-5 pb-[72px] text-white">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-[10px] bg-white text-[#0A6B4F]">
            <Icon name="scale" />
          </span>
          <span className="font-[family-name:var(--font-v2-display)] text-[22px] font-bold">ميزان</span>
          <Link href="/fr" className="ms-auto flex h-9 items-center rounded-full bg-white/15 px-3.5 text-sm font-semibold">FR</Link>
        </div>
        <div>
          <h1 className="font-[family-name:var(--font-v2-display)] text-[28px] font-semibold leading-snug">ماذا يحدث معك؟</h1>
          <p className="text-[15px] leading-7 text-[#D5EBE2]">اختر وضعيتك، نشرح لك حقوقك ونحسب لك تقديراً.</p>
        </div>
      </header>

      <HomeSearch />

      <section aria-label="الوضعيات" className="grid grid-cols-2 gap-3 px-4 pt-6 sm:grid-cols-3">
        {situations.map((s) => (
          <Link key={s.slug} href={`/v2/situations/${s.slug}`} className="flex min-h-[120px] flex-col gap-3.5 rounded-[20px] bg-white p-4 transition hover:-translate-y-0.5">
            <IconTile name={s.icon} tone={s.tone} />
            <span className="font-[family-name:var(--font-v2-display)] text-base font-semibold leading-relaxed">{s.title}</span>
          </Link>
        ))}
      </section>

      <ContinueCard />

      <section className="flex flex-col gap-3 px-4 pt-7">
        <SectionTitle href="/v2/outils" linkLabel="كل الأدوات">أدوات الحساب</SectionTitle>
        <div className="-mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
          {tools.map((t) => (
            <Link key={t.slug} href={t.ready ? `/v2/outils/${t.slug}` : "/v2/outils"} className="flex w-[132px] shrink-0 flex-col gap-2.5 rounded-2xl bg-white p-3.5">
              <span className={`flex size-9 items-center justify-center rounded-[10px] ${tones[t.tone].soft} ${tones[t.tone].ink}`}>
                <Icon name="calculator" size={20} />
              </span>
              <span className="text-sm font-semibold leading-relaxed">{t.title}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3 px-4 pt-7">
        <SectionTitle>دليل الأسبوع</SectionTitle>
        <Link href="/v2/guides/licenciement" className="overflow-hidden rounded-[20px] bg-white">
          <div className="relative h-[120px] overflow-hidden bg-[#E3F1EB]" aria-hidden="true">
            <div className="absolute -top-10 left-8 size-40 rotate-45 rounded-[32px] border-[18px] border-[#CBE5D9]" />
            <div className="absolute top-8 left-56 size-[90px] rotate-45 rounded-[18px] border-[12px] border-[#0A6B4F] opacity-20" />
          </div>
          <div className="flex flex-col gap-1.5 p-4">
            <span className="self-start rounded-full bg-[#F8E5DC] px-2.5 py-0.5 text-[13px] font-semibold text-[#7A2E14]">أجل: 90 يوماً</span>
            <span className="font-[family-name:var(--font-v2-display)] text-lg font-semibold leading-relaxed">طُردت من عملك؟ 5 خطوات تحمي حقوقك</span>
            <span className="text-[13px] text-[#5A6474]">6 دقائق قراءة · مدونة الشغل</span>
          </div>
        </Link>
      </section>

      <section className="flex flex-col gap-3 px-4 pt-7">
        <SectionTitle>مستجدات قانونية</SectionTitle>
        <ul className="divide-y divide-[#EEEAE1] rounded-[20px] bg-white">
          {news.map((n) => (
            <li key={n.title} className="flex gap-3 px-4 py-3.5">
              <span className={`mt-2 size-2 shrink-0 rounded-full ${n.tone === "clay" ? "bg-[#C4532D]" : "bg-[#1F5FA8]"}`} />
              <span className="flex flex-col gap-0.5">
                <span className="text-[15px] font-semibold leading-7">{n.title}</span>
                <span className="text-[13px] text-[#5A6474]">{n.meta}</span>
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="flex flex-col gap-3 px-4 pt-7">
        <SectionTitle href="/v2/lois" linkLabel="المكتبة">المكتبة القانونية</SectionTitle>
        <div className="flex flex-wrap gap-2">
          {[...laws.map((l) => ({ href: `/v2/lois/${l.code}`, title: l.title })), { href: "/v2/lois", title: "قانون الالتزامات والعقود" }, { href: "/v2/lois", title: "مدونة السير" }].map((l) => (
            <Link key={l.title} href={l.href} className="flex min-h-11 items-center rounded-xl bg-white px-3.5 text-sm font-medium">{l.title}</Link>
          ))}
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-[#E3F1EB] px-3 py-2.5 text-[13px] text-[#064A37]">
          <Icon name="shield" size={18} strokeWidth={2} className="text-[#0A6B4F]" />
          نصوص مُراجَعة ومُحدَّثة باستمرار
        </div>
      </section>
    </>
  );
}
