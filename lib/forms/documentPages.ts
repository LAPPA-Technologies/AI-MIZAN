/**
 * Lays a structured document out on real A4 pages in the DOM (browser only).
 * Preview, print and PDF all use these same pages.
 */
import { BLANK, layoutText, type Block, type StructuredDocument } from "./documentLayout";
import type { Locale } from "./types";

export const PAGE_W = 794; // A4 at 96 dpi
export const PAGE_H = 1123;

export const pageCss = `
.mzd{--ink:#14213d;--navy:#0b2545;--teal:#0f7c90;--gold:#b98e3e;--line:#d5dbe3;--mute:#5b677a;color:var(--ink);font:400 14px/1.65 var(--font-source-sans),var(--font-serif-arabic),Arial,sans-serif}
.mzd,.mzd *{box-sizing:border-box;margin:0;padding:0}
.mzd[dir=rtl]{font-family:var(--font-serif-arabic),var(--font-source-sans),serif;font-size:13.5px;line-height:1.8}
.mzd-page{position:relative;width:${PAGE_W}px;height:${PAGE_H}px;background:#fff;overflow:hidden;padding:0 68px;display:flex;flex-direction:column}
.mzd-head{display:flex;align-items:center;justify-content:space-between;padding:40px 0 14px;border-bottom:2px solid var(--navy);position:relative}
.mzd-head::after{content:"";position:absolute;left:0;right:0;bottom:-6px;border-bottom:1px solid var(--gold)}
.mzd-brand{display:flex;align-items:center;gap:12px;direction:ltr}
.mzd-brand img{height:54px;width:auto;display:block}
.mzd-name{font:700 22px/1.1 var(--font-source-sans),Arial,sans-serif;color:var(--navy)}
.mzd-name b{color:var(--teal)}
.mzd-site{font:400 11px/1.5 var(--font-source-sans),Arial,sans-serif;color:var(--mute)}
.mzd-meta{font-size:12px;line-height:1.75;color:var(--mute);text-align:end}
.mzd-meta bdi{color:var(--ink);font-weight:600}
.mzd-run{padding:26px 0 8px;border-bottom:1px solid var(--line);display:flex;justify-content:space-between;font-size:11.5px;color:var(--mute)}
.mzd-body{flex:1;min-height:0;padding-top:22px}
.mzd-title{text-align:center;padding:2px 0 12px}
.mzd-title h1{font-size:23px;line-height:1.45;font-weight:700;color:var(--navy)}
.mzd-rule{width:64px;height:2px;margin:10px auto 0;background:var(--gold)}
.mzd-to{margin:0 0 14px;padding-inline-start:12px;border-inline-start:3px solid var(--teal)}
.mzd-to small{display:block;font-size:12px;color:var(--mute)}
.mzd-to div{font-weight:600}
.mzd-sec{font-size:14.5px;font-weight:700;color:var(--navy);padding:10px 0 3px;margin-bottom:3px;border-bottom:1px solid var(--line)}
.mzd-row{display:flex;gap:16px;padding:1.5px 0}
.mzd-row span{flex:0 0 190px;color:var(--mute)}
.mzd-row bdi{flex:1;min-width:0;font-weight:600;overflow-wrap:anywhere}
.mzd[dir=rtl] .mzd-row bdi{text-align:right}
.mzd-item{display:flex;gap:10px;padding:2px 0}
.mzd-item span{flex:0 0 18px;color:var(--teal);font-weight:700}
.mzd-item div{flex:1;min-width:0;overflow-wrap:anywhere}
.mzd-p{padding:5px 0;overflow-wrap:anywhere}
.mzd-place{padding:20px 0 4px;font-weight:600}
.mzd-blank{display:inline-block;width:150px;height:1em;border-bottom:1px dotted #7a8699}
.mzd-sign{display:flex;gap:28px;padding:16px 0 8px}
.mzd-sign div{flex:1;max-width:310px;height:96px;border:1px solid var(--line);border-top:2px solid var(--navy);padding:8px 12px;font-weight:600;font-size:13px}
.mzd-note{margin-top:14px;padding:10px 16px;background:#faf6ec;border:1px solid #e4d5b0;border-inline-start:4px solid var(--gold)}
.mzd-note h2{font-size:13px;font-weight:700;color:var(--navy);margin-bottom:3px}
.mzd-note p{font-size:11.5px;line-height:1.6;margin-top:4px}
.mzd[dir=rtl] .mzd-note p{font-size:11.5px;line-height:1.8}
.mzd-foot{display:flex;justify-content:space-between;gap:16px;padding:9px 0 26px;border-top:1px solid var(--line);font-size:11px;color:var(--mute)}
`;

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const rich = (s: string) => esc(s).split(BLANK).join('<span class="mzd-blank"></span>');

function blockHtml(b: Block, toLabel: string): string {
  switch (b.type) {
    case "addressee": return `<div class="mzd-to"><small>${toLabel}</small>${b.lines.map((l) => `<div>${esc(l)}</div>`).join("")}</div>`;
    case "section": return `<h2 class="mzd-sec">${rich(b.text)}</h2>`;
    case "row": return `<div class="mzd-row"><span>${esc(b.label)}</span><bdi>${rich(b.value)}</bdi></div>`;
    case "item": return `<div class="mzd-item"><span>${esc(b.marker)}</span><div>${rich(b.text)}</div></div>`;
    case "p": return `<p class="mzd-p">${rich(b.text)}</p>`;
    case "place": return `<p class="mzd-place">${rich(b.text)}</p>`;
    case "signatures": return `<div class="mzd-sign">${b.labels.map((l) => `<div>${esc(l)}</div>`).join("")}</div>`;
  }
}

/**
 * Fills `host` with A4 pages and returns them. `host` must be attached and not
 * scaled by a parent with zoom; a CSS transform on a parent is fine. Each page
 * carries the `mzd` class itself, so a page can be rendered on its own.
 */
export function layoutPages(host: HTMLElement, doc: StructuredDocument, locale: Locale, emblemUrl: string): HTMLElement[] {
  const L = layoutText[locale];
  host.innerHTML = "";

  const pages: HTMLElement[] = [];
  let body!: HTMLElement;
  const newPage = () => {
    const page = document.createElement("section");
    page.className = "mzd mzd-page";
    page.dir = locale === "ar" ? "rtl" : "ltr";
    page.lang = locale;
    const head = pages.length === 0
      ? `<header class="mzd-head"><div class="mzd-brand"><img src="${emblemUrl}" alt=""><div><div class="mzd-name"><b>AI</b>-Mizan</div><div class="mzd-site">ai-mizan.vercel.app</div></div></div><div class="mzd-meta"><div>${L.ref}: <bdi>${esc(doc.refNumber)}</bdi></div><div>${L.date}: <bdi>${esc(doc.date)}</bdi></div></div></header>`
      : `<header class="mzd-run"><span>${esc(doc.title)}</span><bdi>${esc(doc.refNumber)}</bdi></header>`;
    page.innerHTML = `${head}<div class="mzd-body"></div><footer class="mzd-foot"><span>AI-Mizan · ${L.tag}</span><span class="mzd-no"></span></footer>`;
    host.appendChild(page);
    pages.push(page);
    body = page.querySelector(".mzd-body")!;
  };
  const overflows = () => body.scrollHeight > body.clientHeight + 1;
  const add = (html: string) => {
    body.insertAdjacentHTML("beforeend", html);
    return body.lastElementChild as HTMLElement;
  };

  /** Places one block, moving it (and a heading left alone above it) to a new page if needed. */
  const place = (html: string, text?: { value: string; wrap: (t: string) => string }) => {
    let el = add(html);
    if (!overflows()) return;
    if (text) {
      // Long free text: keep the words that fit, continue on the next page.
      const words = text.value.split(/\s+/);
      let lo = 0, hi = words.length;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        el.remove();
        el = add(text.wrap(words.slice(0, mid).join(" ")));
        if (overflows()) hi = mid - 1; else lo = mid;
      }
      el.remove();
      if (lo >= 12 && words.length - lo >= 1) {
        add(text.wrap(words.slice(0, lo).join(" ")));
        newPage();
        const tail = words.slice(lo).join(" ");
        place(text.wrap(tail), { value: tail, wrap: text.wrap });
        return;
      }
      if (body.childElementCount === 0) { add(html); return; } // cannot be split further
    } else {
      el.remove();
    }
    const carried: Element[] = [];
    while (body.childElementCount > 1 && body.lastElementChild!.matches(".mzd-sec,.mzd-place")) {
      carried.unshift(body.lastElementChild!);
      body.lastElementChild!.remove();
    }
    newPage();
    carried.forEach((c) => body.appendChild(c));
    place(html, text);
  };

  newPage();
  place(`<div class="mzd-title"><h1>${rich(doc.title)}</h1><div class="mzd-rule"></div></div>`);
  for (const b of doc.blocks) {
    const splittable = b.type === "p" || b.type === "item" ? b.text : b.type === "row" ? b.value : null;
    place(blockHtml(b, L.to), splittable === null ? undefined : {
      value: splittable,
      wrap: (t) => blockHtml(b.type === "row" ? { ...b, value: t } : { ...(b as { type: "p"; text: string }), text: t }, L.to),
    });
  }
  place(`<aside class="mzd-note"><h2>${L.noticeTitle}</h2>${L.notice.map((p) => `<p>${p}</p>`).join("")}</aside>`);

  pages.forEach((p, i) => {
    p.querySelector(".mzd-no")!.textContent = L.page.replace("{n}", String(i + 1)).replace("{total}", String(pages.length));
  });
  return pages;
}
