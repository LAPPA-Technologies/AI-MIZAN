"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";

export const LAST_KEY = "mizan.v2.last";
export type LastRun = { href: string; label: string };

/** "Continue where you left off": reads the last estimate saved on this device only (no account, no server). */
export function ContinueCard() {
  const [last, setLast] = useState<LastRun | null>(null);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(LAST_KEY);
      if (raw) setLast(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);
  if (!last) return null;
  return (
    <Link href={last.href} className="mx-4 mt-4 flex items-center gap-3.5 rounded-[20px] bg-[#142033] p-4 text-white">
      <span className="size-11 shrink-0 rounded-full border-[3px] border-[#E3A71B] border-s-white/20" aria-hidden="true" />
      <span className="flex flex-1 flex-col gap-0.5">
        <span className="text-xs text-[#B9C2D0]">أكمل من حيث توقفت</span>
        <span className="text-[15px] font-semibold">{last.label}</span>
      </span>
      <Icon name="next" strokeWidth={2} />
    </Link>
  );
}
