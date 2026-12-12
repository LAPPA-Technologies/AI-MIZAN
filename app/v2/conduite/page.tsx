import { RowLink, TopBar } from "../_components/ui";
import { Icon } from "../_components/Icon";
import { PointsCard } from "./PointsCard";

export const metadata = { title: "السياقة: الرخصة والنقط" };

export default function DrivingPage() {
  return (
    <>
      <div className="flex flex-col gap-4 rounded-b-[28px] bg-[#1F5FA8] px-4 pb-6 text-white">
        <TopBar back="/v2/services" crumb={<span className="text-[#D8E5F6]">خدمات · السياقة</span>} />
        <h1 className="font-[family-name:var(--font-v2-display)] text-[26px] font-semibold">رخصتي ونقطي</h1>
        <PointsCard />
      </div>

      <section className="flex flex-col gap-2.5 px-4 pt-[22px]">
        <h2 className="font-[family-name:var(--font-v2-display)] text-lg font-semibold">ماذا أفعل إذا…</h2>
        <RowLink href="/v2/guides" icon="alert" tone="clay" title="وقعت لي حادثة سير" subtitle="المحضر الودي، التأمين، الآجال" />
        <RowLink href="/v2/guides" icon="clock" tone="saffron" title="توصلت بمخالفة رادار" subtitle="كيف تؤدي أو تعترض" />
        <RowLink href="/v2/guides" icon="list" tone="blue" title="سُحبت مني الرخصة" subtitle="المدة، الاسترجاع، الطعن" />
      </section>

      <section className="flex flex-col gap-2.5 px-4 pt-[22px]">
        <h2 className="font-[family-name:var(--font-v2-display)] text-lg font-semibold">ابحث عن مخالفة</h2>
        <div className="flex items-center gap-2 rounded-2xl bg-white px-3 py-1">
          <Icon name="search" size={20} className="text-[#5A6474]" />
          <label htmlFor="fine" className="sr-only">ابحث عن مخالفة</label>
          <input id="fine" placeholder="مثلاً: الهاتف أثناء السياقة" className="h-12 min-w-0 flex-1 bg-transparent text-[15px] outline-none" />
        </div>
        {/* TODO: fines table from the road code (amounts and points) once verified. */}
        <div className="flex flex-col gap-2.5 rounded-[18px] bg-white p-4">
          <div className="text-[15px] font-semibold">استعمال الهاتف باليد أثناء السياقة</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="flex flex-col gap-0.5 rounded-xl bg-[#F5F3EE] p-2.5"><span className="text-xs text-[#5A6474]">الغرامة</span><span className="text-base font-bold">[المبلغ] درهم</span></div>
            <div className="flex flex-col gap-0.5 rounded-xl bg-[#F5F3EE] p-2.5"><span className="text-xs text-[#5A6474]">النقط</span><span className="text-base font-bold">[عدد] نقط</span></div>
          </div>
        </div>
      </section>
      <p className="px-5 pt-4 text-[13px] leading-7 text-[#5A6474]">معلومات عامة مبنية على مدونة السير. المبالغ النهائية تحددها السلطات المختصة.</p>
    </>
  );
}
