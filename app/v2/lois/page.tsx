import Link from "next/link";
import { Icon } from "../_components/Icon";
import { TopBar, VerifiedBadge } from "../_components/ui";
import { laws } from "../_lib/data";

export const metadata = { title: "المكتبة القانونية" };

export default function LibraryIndex() {
  return (
    <>
      <TopBar crumb="المكتبة" />
      <h1 className="px-4 font-[family-name:var(--font-v2-display)] text-[26px] font-semibold">المكتبة القانونية</h1>
      <p className="px-4 pt-1 text-[15px] leading-7 text-[#3A4556]">تصفح المدونات ككتب: الأبواب، الفصول، والمواد.</p>
      <ul className="grid grid-cols-2 gap-3 px-4 pt-5">
        {laws.map((l) => (
          <li key={l.code}>
            <Link href={`/v2/lois/${l.code}`} className="flex min-h-36 flex-col justify-between gap-3 rounded-[20px] bg-white p-4">
              <span className="flex size-11 items-center justify-center rounded-xl bg-[#E2ECF8] text-[#1F5FA8]"><Icon name="book" /></span>
              <span className="flex flex-col">
                <span className="font-[family-name:var(--font-v2-display)] text-base font-semibold">{l.title}</span>
                <span dir="ltr" className="text-end text-xs text-[#5A6474]">{l.titleFr}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="px-4 pt-4"><VerifiedBadge label="نصوص مُراجَعة ومُحدَّثة باستمرار" /></div>
    </>
  );
}
