"use client";
import { useState } from "react";
import { Icon } from "./Icon";

/** One generic share button: native share sheet on phones (WhatsApp, SMS, mail…), copy link on desktop. */
export function ShareButton({ title, text, className = "" }: { title: string; text?: string; className?: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
      } catch {
        /* user closed the sheet */
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }
  return (
    <button type="button" onClick={share} className={className}>
      <Icon name="share" size={20} strokeWidth={2} />
      {copied ? "تم نسخ الرابط" : "مشاركة"}
    </button>
  );
}
