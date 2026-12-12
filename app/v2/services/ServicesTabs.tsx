"use client";
import { useState } from "react";
import { places } from "../_lib/data";
import { IconTile } from "../_components/ui";

const TABS = [
  { id: "courts", label: "المحاكم" },
  { id: "admin", label: "الإدارات" },
  { id: "help", label: "المساعدة" },
] as const;

export function ServicesTabs() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("courts");
  return (
    <>
      <div role="tablist" aria-label="نوع الخدمة" className="mx-4 mt-[18px] grid grid-cols-3 gap-1 rounded-[14px] bg-white p-1">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`h-11 rounded-[11px] text-sm font-semibold ${tab === t.id ? "bg-[#142033] text-white" : ""}`}>
            {t.label}
          </button>
        ))}
      </div>
      <ul role="tabpanel" className="mx-4 mt-3 flex flex-col gap-2.5">
        {places[tab].map((p) => (
          <li key={p.name} className="flex flex-col gap-2.5 rounded-[18px] bg-white p-4">
            <div className="flex items-start gap-3">
              <IconTile name="court" tone={p.tone} size={44} />
              <div className="flex flex-col gap-0.5">
                <span className="text-[15px] font-semibold leading-7">{p.name}</span>
                <span className="text-[13px] leading-6 text-[#5A6474]">{p.detail}</span>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <a href={p.phone ? `tel:${p.phone}` : "#"} className="flex h-11 items-center justify-center rounded-xl border border-[#D8D3C8] text-sm font-semibold">اتصال</a>
              <a href={`https://www.google.com/maps/search/${encodeURIComponent(p.name)}`} target="_blank" rel="noopener" className="flex h-11 items-center justify-center rounded-xl bg-[#E3F1EB] text-sm font-semibold text-[#064A37]">الخريطة</a>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
