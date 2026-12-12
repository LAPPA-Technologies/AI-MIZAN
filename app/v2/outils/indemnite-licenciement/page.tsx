import type { Metadata } from "next";
import { Tag, TopBar } from "../../_components/ui";
import { SeveranceCalculator } from "./SeveranceCalculator";

export const metadata: Metadata = {
  title: "تقدير تعويض الفصل من العمل",
  description: "احسب تقديراً لتعويض الفصل حسب المادة 53 من مدونة الشغل.",
};

export default function SeverancePage() {
  return (
    <>
      <TopBar back="/v2/outils" crumb="الأدوات · فقدت عملي" end={<Tag>تقدير</Tag>} />
      <div className="flex flex-col gap-1.5 px-4 pt-1">
        <h1 className="font-[family-name:var(--font-v2-display)] text-[26px] font-semibold leading-snug">تعويض الفصل من العمل</h1>
        <p className="text-[15px] leading-7 text-[#3A4556]">جوابان فقط، والنتيجة تظهر مباشرة.</p>
      </div>
      <SeveranceCalculator />
    </>
  );
}
