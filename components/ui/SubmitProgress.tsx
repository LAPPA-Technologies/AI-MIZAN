"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  /** "navigate": stay busy until the next page replaces this one. "instant": the
   *  result is already on screen, so play one sweep and tick without delaying it. */
  mode: "navigate" | "instant";
  /** Instant mode: false when the submit only produced an error, so no tick is drawn. */
  success?: boolean;
};

/** Submit button that turns into its own progress bar. Reacts only to valid submits. */
export default function SubmitProgress({ children, className = "", disabled, mode, success = true }: Props) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");

  useEffect(() => {
    const form = ref.current?.form;
    if (!form) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const reset = () => setState("idle");
    const onSubmit = () => {
      clearTimeout(timer);
      setState(mode === "navigate" ? "busy" : "done");
      if (mode === "instant") timer = setTimeout(reset, 1100);
    };
    form.addEventListener("submit", onSubmit);
    window.addEventListener("pageshow", reset); // back button restores the old page
    return () => {
      clearTimeout(timer);
      form.removeEventListener("submit", onSubmit);
      window.removeEventListener("pageshow", reset);
    };
  }, [mode]);

  return (
    <button ref={ref} type="submit" disabled={disabled} aria-busy={state === "busy"} data-state={state === "done" && !success ? "idle" : state} className={`submit-progress ${className}`}>
      <span className="submit-progress-label">{children}</span>
      <svg aria-hidden viewBox="0 0 24 24" className="submit-progress-tick" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </button>
  );
}
