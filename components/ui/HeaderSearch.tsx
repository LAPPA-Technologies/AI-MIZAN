"use client";

import { useEffect, useRef, useState } from "react";

type Props = { label: string; placeholder: string; lang: "ar" | "fr" };

/** Magnifier that expands into a law search field. First tap opens, second submits. */
export default function HeaderSearch({ label, placeholder, lang }: Props) {
  const [open, setOpen] = useState(false);
  const form = useRef<HTMLFormElement | null>(null);
  const input = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    input.current?.focus();
    const onDown = (e: PointerEvent) => {
      if (!form.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  return (
    <form
      ref={form}
      action="/laws/search"
      role="search"
      data-open={open}
      className="header-search"
      onKeyDown={(e) => { if (e.key === "Escape") setOpen(false); }}
      onSubmit={(e) => {
        if (open && input.current?.value.trim()) return;
        e.preventDefault();
        setOpen((o) => !o);
      }}
    >
      <input ref={input} name="q" aria-label={label} placeholder={placeholder} tabIndex={open ? 0 : -1} aria-hidden={!open} autoComplete="off" />
      <input type="hidden" name="lang" value={lang} />
      <button type="submit" aria-label={label} aria-expanded={open}>
        <svg aria-hidden viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M20 20l-4-4" /></svg>
      </button>
    </form>
  );
}
