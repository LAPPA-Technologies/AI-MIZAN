import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, type IconName } from "./Icon";
import { tones, type Tone } from "../_lib/data";

/** "§ المادة 53" chip: the visual signature of trust. Every number links to its article. */
export function CitationChip({ label, href, dark = false }: { label: string; href?: string; dark?: boolean }) {
  const cls = `inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[13px] font-semibold ${
    dark ? "bg-white/10 text-white" : "bg-[#E2ECF8] text-[#163F73]"
  }`;
  const body = <><span aria-hidden="true">§</span>{label}</>;
  return href ? <Link href={href} className={cls}>{body}</Link> : <span className={cls}>{body}</span>;
}

export function Tag({ children, tone = "saffron" }: { children: ReactNode; tone?: Tone }) {
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-[13px] font-semibold ${tones[tone].soft} ${tones[tone].text}`}>{children}</span>;
}

export function VerifiedBadge({ label = "نص مُراجَع" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F1EB] px-3 py-1 text-[13px] font-semibold text-[#064A37]">
      <Icon name="check" size={14} strokeWidth={2.4} className="text-[#0A6B4F]" />
      {label}
    </span>
  );
}

export function IconTile({ name, tone, size = 48 }: { name: IconName; tone: Tone; size?: number }) {
  return (
    <span className={`flex shrink-0 items-center justify-center rounded-2xl ${tones[tone].soft} ${tones[tone].ink}`} style={{ width: size, height: size }}>
      <Icon name={name} size={Math.round(size * 0.54)} />
    </span>
  );
}

export function TopBar({ back = "/v2", crumb, end }: { back?: string; crumb?: ReactNode; end?: ReactNode }) {
  return (
    <div className="flex items-center gap-2 px-3 py-3.5">
      <Link href={back} aria-label="رجوع" className="flex size-11 items-center justify-center rounded-2xl bg-white">
        <Icon name="back" strokeWidth={2} />
      </Link>
      {crumb && <div className="flex-1 text-sm leading-relaxed text-[#5A6474]">{crumb}</div>}
      {end && <div className="ms-auto">{end}</div>}
    </div>
  );
}

export function SectionTitle({ children, href, linkLabel }: { children: ReactNode; href?: string; linkLabel?: string }) {
  return (
    <div className="flex items-baseline">
      <h2 className="font-[family-name:var(--font-v2-display)] text-[19px] font-semibold">{children}</h2>
      {href && <Link href={href} className="ms-auto text-sm font-semibold text-[#0A6B4F]">{linkLabel}</Link>}
    </div>
  );
}

export function RowLink({ href, icon, tone, title, subtitle }: { href: string; icon: IconName; tone: Tone; title: string; subtitle?: string }) {
  return (
    <Link href={href} className="flex min-h-14 items-center gap-3 rounded-2xl bg-white p-3.5 transition hover:-translate-y-0.5">
      <IconTile name={icon} tone={tone} size={40} />
      <span className="flex flex-col">
        <span className="text-[15px] font-semibold">{title}</span>
        {subtitle && <span className="text-[13px] text-[#5A6474]">{subtitle}</span>}
      </span>
    </Link>
  );
}

export function Disclaimer({ children = "هذا تقدير مبني على نص القانون فقط. المحكمة وحدها تحدد المبلغ النهائي." }: { children?: ReactNode }) {
  return <p className="px-1 text-[13px] leading-7 text-[#5A6474]">{children}</p>;
}
