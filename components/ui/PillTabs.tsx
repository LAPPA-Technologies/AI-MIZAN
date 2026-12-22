"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Option<T extends string> = { value: T; label: ReactNode };
type Props<T extends string> = {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
  className?: string;
  /** Smaller buttons, for filters that sit beside a title. */
  compact?: boolean;
};

/** Segmented control whose background pill glides to the chosen option. */
export default function PillTabs<T extends string>({ options, value, onChange, label, className = "", compact = false }: Props<T>) {
  const root = useRef<HTMLDivElement | null>(null);
  // offsetLeft is a physical distance, so the same maths works in RTL and LTR.
  const [box, setBox] = useState<{ x: number; w: number } | null>(null);

  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const active = el.querySelector<HTMLElement>('[aria-pressed="true"]');
      setBox(active ? { x: active.offsetLeft, w: active.offsetWidth } : null);
    };
    measure();
    const observer = new ResizeObserver(measure); // late fonts, rotation
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, options.length]);

  return (
    <div ref={root} role="group" aria-label={label} className={`relative flex w-fit max-w-full gap-1 rounded-xl bg-slate-100 p-1 ${className}`}>
      {box && <span aria-hidden className="pill-glide" style={{ width: box.w, transform: `translateX(${box.x}px)` }} />}
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={`relative rounded-lg text-sm font-semibold ${compact ? "whitespace-nowrap px-3 py-1" : "px-3 py-2 sm:px-4"} ${o.value === value ? "text-green-700" : "text-slate-600 hover:text-slate-800"}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
