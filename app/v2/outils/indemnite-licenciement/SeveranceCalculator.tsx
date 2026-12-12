"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { estimateSeverance } from "../../_lib/severance";
import { dh } from "../../_lib/format";
import { CitationChip, Disclaimer, RowLink } from "../../_components/ui";
import { ShareButton } from "../../_components/ShareButton";
import { LAST_KEY } from "../../_components/ContinueCard";

const PRESETS = [4000, 6000, 10000];

/** Two answers, live result. Runs entirely in the browser. */
export function SeveranceCalculator() {
  const [salary, setSalary] = useState("6000");
  const [years, setYears] = useState(7);
  const [fault, setFault] = useState(false);
  const r = estimateSeverance({ monthlyGross: Number(salary), years, seriousMisconduct: fault });

  useEffect(() => {
    localStorage.setItem(LAST_KEY, JSON.stringify({ href: "/v2/outils/indemnite-licenciement", label: `تقدير تعويض الفصل · ${years} سنوات` }));
  }, [years]);

  const pill = (on: boolean) => (on ? "border-[#0A6B4F] bg-[#E3F1EB]" : "border-[#E1DCD1] bg-white");

  return (
    <div className="flex flex-col gap-3 px-4 pt-4">
      <div role="group" className="min-w-0 flex flex-col gap-3 rounded-[20px] bg-white p-[18px]">
        <label htmlFor="salary" className="text-[15px] font-semibold">1. أجرك الشهري الإجمالي</label>
        <div className="flex h-14 items-center gap-2 rounded-[14px] border-2 border-[#0A6B4F] px-3.5">
          <input
            id="salary"
            type="number"
            inputMode="numeric"
            min={0}
            value={salary}
            onChange={(e) => setSalary(e.target.value)}
            dir="ltr"
            size={1} className="w-full min-w-0 flex-1 bg-transparent text-right font-[family-name:var(--font-v2-display)] text-2xl font-semibold outline-none"
          />
          <span className="text-[15px] text-[#5A6474]">درهم</span>
        </div>
        <div className="flex gap-2">
          {PRESETS.map((v) => (
            <button key={v} type="button" onClick={() => setSalary(String(v))} className={`h-11 flex-1 rounded-xl border text-sm font-medium ${pill(Number(salary) === v)}`}>
              {dh(v)}
            </button>
          ))}
        </div>
        <p className="text-[13px] leading-6 text-[#5A6474]">الأجر الخام كما في ورقة الأداء، قبل الاقتطاعات.</p>
      </div>

      <div role="group" className="min-w-0 flex flex-col gap-3 rounded-[20px] bg-white p-[18px]">
        
        <div className="text-[15px] font-semibold">2. كم سنة اشتغلت في نفس المقاولة؟</div>
        <div className="flex items-center gap-3">
          <button type="button" aria-label="أقل" onClick={() => setYears((y) => Math.max(0, y - 1))} className="size-14 rounded-2xl bg-[#E3F1EB] text-[28px] font-semibold text-[#0A6B4F]">−</button>
          <output aria-live="polite" className="flex flex-1 flex-col text-center">
            <span className="font-[family-name:var(--font-v2-display)] text-[34px] font-bold leading-tight">{years}</span>
            <span className="text-[13px] text-[#5A6474]">{years === 1 ? "سنة" : years === 2 ? "سنتان" : "سنوات"}</span>
          </output>
          <button type="button" aria-label="أكثر" onClick={() => setYears((y) => Math.min(40, y + 1))} className="size-14 rounded-2xl bg-[#0A6B4F] text-[28px] font-semibold text-white">+</button>
        </div>
        <hr className="border-[#EEEAE1]" />
        <div className="text-[15px] font-semibold">هل تم الفصل بسبب خطأ جسيم؟</div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" aria-pressed={!fault} onClick={() => setFault(false)} className={`h-12 rounded-xl border-2 text-[15px] font-semibold ${pill(!fault)}`}>لا</button>
          <button type="button" aria-pressed={fault} onClick={() => setFault(true)} className={`h-12 rounded-xl border-2 text-[15px] font-semibold ${pill(fault)}`}>نعم</button>
        </div>
      </div>

      <section aria-live="polite" className="mt-1 flex flex-col gap-3.5 rounded-3xl bg-[#142033] p-5 text-white">
        <div className="flex items-center gap-2">
          <span className="text-sm text-[#B9C2D0]">التعويض التقديري عن الفصل</span>
          <span className="ms-auto rounded-full bg-[#E3A71B] px-2.5 py-0.5 text-xs font-bold text-[#142033]">تقدير</span>
        </div>
        <div className="flex items-baseline gap-2">
          <span className="font-[family-name:var(--font-v2-display)] text-[44px] font-bold leading-none text-[#F5C451]">{dh(r.severance)}</span>
          <span className="text-base text-[#D6DCE6]">درهم</span>
        </div>
        {r.reason === "misconduct" && (
          <p className="rounded-xl bg-[#C4532D]/25 p-3 text-sm leading-7">في حالة الخطأ الجسيم الثابت، لا يستحق الأجير هذا التعويض حسب القانون. إن كنت تنازع في وجود الخطأ، فالمحكمة هي التي تقرر.</p>
        )}
        {r.reason === "tooShort" && <p className="rounded-xl bg-white/10 p-3 text-sm leading-7">يُستحق التعويض بعد ستة أشهر على الأقل من العمل في نفس المقاولة.</p>}
        <dl className="flex flex-col gap-2 text-sm">
          {r.lines.map((l) => (
            <div key={l.label} className="flex gap-2 text-[#D6DCE6]">
              <dt>{l.label} · {l.years} × {l.hours / l.years} ساعة</dt>
              <dd dir="ltr" className="ms-auto text-white">{dh(l.amount)} DH</dd>
            </div>
          ))}
          <div className="flex gap-2 text-[13px] text-[#B9C2D0]">
            <dt>الأجر عن الساعة = الأجر الشهري ÷ 191</dt>
            <dd dir="ltr" className="ms-auto">{r.hourly.toFixed(2)} DH</dd>
          </div>
        </dl>
        <CitationChip dark label="المادة 53 من مدونة الشغل · اقرأ النص" href="/v2/lois/code-travail/article-53" />
      </section>

      {r.eligible && (
        <section className="flex flex-col gap-2 rounded-[20px] bg-white p-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">إذا اعتبرت المحكمة الفصل تعسفياً</span>
            <span className="ms-auto"><CitationChip label="41" /></span>
          </div>
          <p className="text-sm leading-7 text-[#3A4556]">قد يُضاف تعويض عن الضرر: شهر ونصف عن كل سنة، في حدود 36 شهراً.</p>
          <p className="flex items-baseline gap-1.5">
            <span className="font-[family-name:var(--font-v2-display)] text-[26px] font-bold text-[#0A6B4F]">{dh(r.damagesMax)}</span>
            <span className="text-sm text-[#5A6474]">درهم كحد أقصى تقديري</span>
          </p>
        </section>
      )}

      <Disclaimer />

      <section className="flex flex-col gap-2.5 pt-3">
        <h2 className="font-[family-name:var(--font-v2-display)] text-lg font-semibold">ما التالي؟</h2>
        <RowLink href="/v2/guides/licenciement" icon="clock" tone="clay" title="لديك 90 يوماً للجوء إلى المحكمة" subtitle="من تاريخ توصلك بقرار الفصل" />
        <RowLink href="/v2/guides/licenciement" icon="map" tone="emerald" title="الدليل: ماذا تفعل خطوة بخطوة" subtitle="5 خطوات · 6 دقائق" />
        <RowLink href="/v2/outils" icon="calculator" tone="saffron" title="احسب أيضاً: العطلة السنوية" subtitle="أداة · دقيقة واحدة" />
      </section>

      <div className="sticky bottom-[76px] z-30 -mx-4 mt-2 flex gap-2.5 border-t border-[#E7E3DA] bg-white px-4 pt-3 pb-4 md:bottom-0">
        <ShareButton title="تقدير تعويض الفصل" text={`تقديري: ${dh(r.severance)} درهم`} className="flex h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#0A6B4F] text-base font-semibold text-white" />
        <button type="button" onClick={() => window.print()} className="h-[52px] w-[120px] rounded-2xl border border-[#D8D3C8] bg-white text-[15px] font-semibold">حفظ PDF</button>
      </div>
      <Link href="/v2/outils" className="sr-only">كل الأدوات</Link>
    </div>
  );
}
