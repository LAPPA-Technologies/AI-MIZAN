"use client";
import { useEffect, useState } from "react";
import { CitationChip } from "../_components/ui";

const KEY = "mizan.v2.points";

/** Points balance the user enters themselves; stored on the device only. TODO(verify): 30 / 20 points, law 52.05. */
export function PointsCard() {
  const [isNew, setIsNew] = useState(false);
  const [points, setPoints] = useState(24);
  const max = isNew ? 20 : 30;
  const p = Math.min(points, max);
  const pct = Math.round((p / max) * 100);
  const color = pct <= 30 ? "#C4532D" : pct <= 60 ? "#E3A71B" : "#0A6B4F";

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved) {
      const v = JSON.parse(saved) as { points: number; isNew: boolean };
      setPoints(v.points);
      setIsNew(v.isNew);
    }
  }, []);
  useEffect(() => localStorage.setItem(KEY, JSON.stringify({ points: p, isNew })), [p, isNew]);

  const seg = (on: boolean) => `h-10 rounded-[9px] px-3 text-[13px] font-semibold ${on ? "bg-[#1F5FA8] text-white" : ""}`;

  return (
    <div className="flex flex-col gap-3.5 rounded-[22px] bg-white p-[18px] text-[#142033]">
      <div className="flex items-center gap-4">
        <div className="flex size-24 shrink-0 items-center justify-center rounded-full" style={{ background: `conic-gradient(${color} ${pct}%, #E7E3DA 0)` }}>
          <div className="flex size-[76px] flex-col items-center justify-center rounded-full bg-white">
            <span className="font-[family-name:var(--font-v2-display)] text-[28px] font-bold leading-none">{p}</span>
            <span className="text-xs text-[#5A6474]">من {max}</span>
          </div>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="text-[15px] font-semibold">رصيدك من النقط</div>
          <p className="text-[13px] leading-6 text-[#5A6474]">أدخل رصيدك كما يظهر عند الإدارة. لا نحفظه إلا على هاتفك.</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button type="button" aria-label="ناقص نقطة" onClick={() => setPoints(Math.max(0, p - 1))} className="size-12 rounded-[14px] bg-[#E2ECF8] text-2xl font-semibold text-[#1F5FA8]">−</button>
        <button type="button" aria-label="زائد نقطة" onClick={() => setPoints(Math.min(max, p + 1))} className="size-12 rounded-[14px] bg-[#E2ECF8] text-2xl font-semibold text-[#1F5FA8]">+</button>
        <div role="group" aria-label="نوع الرخصة" className="ms-auto flex rounded-xl bg-[#F5F3EE] p-1">
          <button type="button" className={seg(!isNew)} onClick={() => setIsNew(false)}>رخصة عادية</button>
          <button type="button" className={seg(isNew)} onClick={() => setIsNew(true)}>في فترة الاختبار</button>
        </div>
      </div>
      {pct <= 30 && <p className="rounded-xl bg-[#F8E5DC] px-3 py-2.5 text-sm leading-6 text-[#7A2E14]">رصيدك منخفض. تعرّف على طرق استرجاع النقط قبل فقدان الرخصة.</p>}
      <span className="self-start"><CitationChip label="مدونة السير · القانون 52.05" /></span>
    </div>
  );
}
