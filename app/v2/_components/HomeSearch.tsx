"use client";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "./Icon";
import { matchSituation } from "../_lib/data";

/**
 * Search that understands everyday words ("طردوني من الخدمة") and maps them to a situation.
 * Runs on the device: no API call. Voice uses the browser's own speech recognition when present.
 */
export function HomeSearch() {
  const [q, setQ] = useState("");
  const hit = matchSituation(q);

  function listen() {
    const W = window as unknown as { webkitSpeechRecognition?: new () => SpeechRec; SpeechRecognition?: new () => SpeechRec };
    const Rec = W.SpeechRecognition ?? W.webkitSpeechRecognition;
    if (!Rec) return;
    const r = new Rec();
    r.lang = "ar-MA";
    r.onresult = (e) => setQ(e.results[0][0].transcript);
    r.start();
  }

  return (
    <div className="relative z-10 -mt-12 px-4">
      <div className="flex items-center gap-1.5 rounded-[18px] bg-white p-1.5 shadow-[0_6px_24px_rgba(20,32,51,0.10)]">
        <Icon name="search" className="ms-2.5 shrink-0 text-[#5A6474]" />
        <label htmlFor="v2-q" className="sr-only">ابحث عن مشكلتك</label>
        <input
          id="v2-q"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="مثلاً: طردوني من الخدمة"
          className="h-11 min-w-0 flex-1 bg-transparent text-base outline-none"
        />
        <button type="button" onClick={listen} aria-label="بحث بالصوت" className="flex size-11 shrink-0 items-center justify-center rounded-[14px] bg-[#E3F1EB] text-[#0A6B4F]">
          <Icon name="mic" size={20} />
        </button>
      </div>
      {hit && (
        <div className="mt-2.5 flex flex-col rounded-2xl bg-white p-2">
          <div className="px-2.5 py-1.5 text-xs text-[#5A6474]">فهمنا: {hit.title}</div>
          <Link href={`/v2/situations/${hit.slug}`} className="flex min-h-11 items-center gap-2.5 rounded-xl p-2.5 hover:bg-[#F5F3EE]">
            <span className="rounded-lg bg-[#E3F1EB] px-2 py-0.5 text-xs font-semibold text-[#064A37]">وضعية</span>
            <span className="text-[15px]">{hit.intro}</span>
          </Link>
        </div>
      )}
    </div>
  );
}

type SpeechRec = {
  lang: string;
  start: () => void;
  onresult: (e: { results: { [i: number]: { [j: number]: { transcript: string } } } }) => void;
};
