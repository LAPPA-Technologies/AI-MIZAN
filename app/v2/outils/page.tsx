import Link from "next/link";
import { Icon } from "../_components/Icon";
import { Tag, TopBar } from "../_components/ui";
import { situations, tones, tools } from "../_lib/data";

export const metadata = { title: "أدوات الحساب" };

export default function ToolsIndex() {
  return (
    <>
      <TopBar crumb="الأدوات" />
      <h1 className="px-4 font-[family-name:var(--font-v2-display)] text-[26px] font-semibold">أدوات الحساب</h1>
      <p className="px-4 pt-1 text-[15px] leading-7 text-[#3A4556]">كل أداة تعطيك تقديراً مبنياً على نص القانون، مع المادة المرجعية.</p>
      <ul className="grid grid-cols-1 gap-2.5 px-4 pt-5 sm:grid-cols-2">
        {tools.map((t) => (
          <li key={t.slug}>
            <Link href={t.ready ? `/v2/outils/${t.slug}` : "#"} aria-disabled={!t.ready} className={`flex min-h-16 items-center gap-3 rounded-2xl bg-white p-4 ${t.ready ? "" : "opacity-60"}`}>
              <span className={`flex size-11 items-center justify-center rounded-xl ${tones[t.tone].soft} ${tones[t.tone].ink}`}><Icon name="calculator" /></span>
              <span className="flex flex-1 flex-col">
                <span className="text-[15px] font-semibold">{t.title}</span>
                <span className="text-[13px] text-[#5A6474]">{t.ready ? `${t.minutes} دقيقة` : "قريباً في هذه النسخة"}</span>
              </span>
              {t.ready && <Tag>تقدير</Tag>}
            </Link>
          </li>
        ))}
      </ul>
      <p className="px-4 pt-6 text-[13px] text-[#5A6474]">مرتبة حسب الوضعية: {situations.map((s) => s.title).join(" · ")}</p>
    </>
  );
}
