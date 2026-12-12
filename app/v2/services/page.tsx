import Link from "next/link";
import { Icon } from "../_components/Icon";
import { emergency } from "../_lib/data";
import { ServicesTabs } from "./ServicesTabs";

export const metadata = { title: "خدمات" };

const templates = ["طلب شهادة العمل", "عقد كراء سكني", "إنذار بالأداء", "شكاية إلى مفتش الشغل"];

export default function ServicesPage() {
  return (
    <>
      <div className="flex items-center gap-2.5 px-4 pt-[18px]">
        <h1 className="font-[family-name:var(--font-v2-display)] text-[26px] font-semibold">خدمات</h1>
        {/* City picker: static for now. */}
        <button type="button" className="ms-auto flex h-11 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-semibold">
          <Icon name="pin" size={18} strokeWidth={2} className="text-[#0A6B4F]" />الدار البيضاء
        </button>
      </div>

      <section className="mx-4 mt-3.5 flex flex-col gap-3 rounded-[22px] bg-[#C4532D] p-[18px] text-white">
        <h2 className="font-[family-name:var(--font-v2-display)] text-[17px] font-semibold">في حالة طارئة</h2>
        <div className="grid grid-cols-3 gap-2">
          {emergency.map((e) => (
            <a key={e.number} href={`tel:${e.number}`} className="flex flex-col items-center gap-0.5 rounded-2xl bg-white px-1.5 py-3 text-[#142033]">
              <span className="font-[family-name:var(--font-v2-display)] text-[26px] font-bold text-[#C4532D]">{e.number}</span>
              <span className="text-[13px]">{e.label}</span>
            </a>
          ))}
        </div>
      </section>

      <ServicesTabs />

      <section className="flex flex-col gap-2.5 px-4 pt-6">
        <h2 className="font-[family-name:var(--font-v2-display)] text-lg font-semibold">نماذج وثائق</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {templates.map((t) => (
            <Link key={t} href="/v2/services" className="flex flex-col gap-2 rounded-2xl bg-white p-3.5">
              <span className="text-xs font-bold text-[#1F5FA8]">PDF</span>
              <span className="text-sm font-semibold leading-relaxed">{t}</span>
            </Link>
          ))}
        </div>
      </section>

      <Link href="/v2/conduite" className="mx-4 mt-4 flex items-center gap-3 rounded-[20px] bg-[#1F5FA8] p-4 text-white">
        <span className="flex size-11 items-center justify-center rounded-xl bg-white/15"><Icon name="car" size={24} /></span>
        <span className="flex flex-col">
          <span className="text-[15px] font-semibold">السياقة: الرخصة والنقط</span>
          <span className="text-[13px] text-[#D8E5F6]">المخالفات، الحوادث، ماذا تفعل</span>
        </span>
      </Link>
    </>
  );
}
