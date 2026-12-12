"use client";
import { useState } from "react";
import { Icon } from "../../../_components/Icon";
import { ShareButton } from "../../../_components/ShareButton";

/** Text with AR/FR switch, text size, listen (browser speech, free), copy, share, save on device. */
export function ArticleReader({ textAr, textFr, title }: { textAr: string; textFr?: string; title: string }) {
  const [lang, setLang] = useState<"ar" | "fr">("ar");
  const [size, setSize] = useState(19);
  const [saved, setSaved] = useState(false);
  const text = lang === "fr" && textFr ? textFr : textAr;

  function listen() {
    if (!("speechSynthesis" in window)) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "ar" ? "ar-MA" : "fr-FR";
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  const action = "flex h-14 flex-col items-center justify-center gap-1 rounded-xl text-xs text-[#3A4556] hover:bg-[#F5F3EE]";
  const seg = (on: boolean) => `h-10 rounded-[9px] px-3.5 text-sm font-semibold ${on ? "bg-[#142033] text-white" : "text-[#142033]"}`;

  return (
    <>
      <div className="mx-4 mt-4 flex items-center gap-2">
        {textFr && (
          <div role="group" aria-label="اللغة" className="flex rounded-xl bg-white p-1">
            <button type="button" className={seg(lang === "ar")} onClick={() => setLang("ar")}>العربية</button>
            <button type="button" className={seg(lang === "fr")} onClick={() => setLang("fr")}>Français</button>
          </div>
        )}
        <button type="button" aria-label="تصغير الخط" onClick={() => setSize((s) => Math.max(15, s - 2))} className="ms-auto size-11 rounded-xl bg-white text-sm font-semibold">أ-</button>
        <button type="button" aria-label="تكبير الخط" onClick={() => setSize((s) => Math.min(27, s + 2))} className="size-11 rounded-xl bg-white text-lg font-semibold">أ+</button>
      </div>
      <div className="mx-4 mt-3 flex flex-col gap-4 rounded-[20px] bg-white px-5 py-[22px]">
        <p dir={lang === "fr" ? "ltr" : "rtl"} style={{ fontSize: size, lineHeight: lang === "fr" ? 1.75 : 2 }}>{text}</p>
        <div className="grid grid-cols-4 gap-1.5 border-t border-[#EEEAE1] pt-3">
          <button type="button" onClick={listen} className={action}><Icon name="speaker" />استمع</button>
          <button type="button" onClick={() => navigator.clipboard.writeText(`${title}\n${text}`)} className={action}><Icon name="copy" />نسخ</button>
          <ShareButton title={title} className={action} />
          <button type="button" onClick={() => setSaved((s) => !s)} aria-pressed={saved} className={action}>
            <Icon name="bookmark" className={saved ? "fill-[#0A6B4F] text-[#0A6B4F]" : "text-[#0A6B4F]"} />
            {saved ? "محفوظ" : "حفظ"}
          </button>
        </div>
      </div>
    </>
  );
}
