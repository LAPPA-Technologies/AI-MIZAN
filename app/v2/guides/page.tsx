import Link from "next/link";
import { TopBar } from "../_components/ui";
import { guides } from "../_lib/data";

export const metadata = { title: "الأدلة" };

export default function GuidesIndex() {
  return (
    <>
      <TopBar crumb="الأدلة" />
      <h1 className="px-4 font-[family-name:var(--font-v2-display)] text-[26px] font-semibold">الأدلة العملية</h1>
      <p className="px-4 pt-1 text-[15px] leading-7 text-[#3A4556]">ماذا تفعل، خطوة بخطوة، مع الآجال والوثائق.</p>
      <ul className="flex flex-col gap-3 px-4 pt-5">
        {guides.map((g) => (
          <li key={g.slug}>
            <Link href={`/v2/guides/${g.slug}`} className="flex flex-col gap-1.5 rounded-[20px] bg-white p-4">
              <span className="font-[family-name:var(--font-v2-display)] text-lg font-semibold leading-relaxed">{g.title}</span>
              <span className="text-[13px] text-[#5A6474]">{g.minutes} دقائق · {g.source}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
