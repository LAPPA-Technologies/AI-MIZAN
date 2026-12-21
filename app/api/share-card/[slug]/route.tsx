// The picture of a calculator result: the preview WhatsApp, Facebook and others show
// for a shared result link, and the image behind "share as image".
//   /api/share-card/salaire?lang=fr&d=2026-12-21&brut=10000&annee=2026
// It is drawn from the inputs in the address; nothing is stored.
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { resultSummary } from "../../../../lib/share/resultSummary";
import { clip, hasArabic, visualPieces } from "../../../../lib/og/arabic";
import { SITE_URL } from "../../../../lib/seo";

export const runtime = "nodejs";

const dir = join(process.cwd(), "lib/og");
const assets = Promise.all([
  readFile(join(dir, "fonts/Cairo-Regular.ttf")),
  readFile(join(dir, "fonts/Cairo-Bold.ttf")),
  readFile(join(dir, "logo-128.png")),
]);

const W = 1200;
const H = 630;
const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "ماي", "يونيو", "يوليوز", "غشت", "شتنبر", "أكتوبر", "نونبر", "دجنبر"];

function dateLabel(d: string | null, lang: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d ?? "");
  const date = m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])) : new Date();
  if (lang === "ar") return `${date.getUTCDate()} ${MONTHS_AR[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  return date.toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

const ESTIMATE = {
  ar: "تقدير وليس مبلغا نهائيا",
  fr: "Estimation, pas un montant définitif",
  en: "An estimate, not a final amount",
};

export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const url = new URL(request.url);
  const q = Object.fromEntries(url.searchParams);
  const lang = q.lang === "fr" || q.lang === "en" ? q.lang : "ar";
  const summary = resultSummary(slug, q, lang);
  if (!summary) return new Response("Not found", { status: 404 });

  const [regular, bold, logo] = await assets;
  const rtl = lang === "ar";
  const row = rtl ? "row-reverse" : "row";
  // Every text goes through visualPieces(), which leaves French and English as they are.
  const t = (s: string, max = 200) =>
    visualPieces(clip(s.replace(/\u202f/g, " "), max)).map((p, i) => (
      <span key={i} style={{ whiteSpace: "pre" }}>{p}</span>
    ));
  const host = new URL(SITE_URL).host;
  const lines = summary.lines.slice(0, 4);
  const big = summary.value.length > 22 ? 56 : summary.value.length > 16 ? 70 : 84;

  return new ImageResponse(
    (
      <div style={{ display: "flex", flexDirection: "column", width: "100%", height: "100%", background: "#f0fdf4", fontFamily: "Cairo", color: "#0f172a" }}>
        <div style={{ display: "flex", flexDirection: row, alignItems: "center", justifyContent: "space-between", background: "#15803d", color: "#fff", padding: "18px 56px" }}>
          <div style={{ display: "flex", flexDirection: row, alignItems: "center", gap: 18 }}>
            {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
            <img src={`data:image/png;base64,${logo.toString("base64")}`} width={64} height={64} style={{ borderRadius: 14 }} />
            <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>AI-Mizan</div>
          </div>
          <div style={{ display: "flex", fontSize: 32 }}>{t(summary.tool, 34)}</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", flex: 1, padding: lines.length ? "18px 56px 0" : "60px 56px 0", gap: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", alignItems: rtl ? "flex-end" : "flex-start" }}>
            <div style={{ display: "flex", fontSize: 32, color: "#15803d" }}>{t(summary.label, 56)}</div>
            <div style={{ display: "flex", fontSize: big, fontWeight: 700, color: "#14532d", lineHeight: 1.25 }}>{t(summary.value, 40)}</div>
          </div>
          {lines.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", background: "#fff", borderRadius: 20, border: "2px solid #bbf7d0", padding: "2px 28px" }}>
              {lines.map((l, i) => (
                <div key={i} style={{ display: "flex", flexDirection: row, justifyContent: "space-between", alignItems: "center", gap: 24, height: 54, fontSize: 26, borderTop: i ? "1px solid #e2e8f0" : "none" }}>
                  <div style={{ display: "flex", color: "#334155" }}>{t(l.label, hasArabic(l.label) ? 46 : 44)}</div>
                  <div style={{ display: "flex", fontWeight: 700, color: l.tone === "minus" ? "#dc2626" : l.tone === "plus" ? "#15803d" : "#0f172a" }}>{t(l.value, 30)}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: row, justifyContent: "space-between", alignItems: "center", padding: "0 56px 22px", fontSize: 24 }}>
          <div style={{ display: "flex", fontWeight: 700, color: "#92400e" }}>{t(ESTIMATE[lang])}</div>
          <div style={{ display: "flex", flexDirection: row, gap: 16, color: "#64748b" }}>
            <div style={{ display: "flex" }}>{t(dateLabel(q.d ?? null, lang))}</div>
            {!host.startsWith("localhost") && <div style={{ display: "flex" }}>{host}</div>}
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Cairo", data: regular, weight: 400, style: "normal" },
        { name: "Cairo", data: bold, weight: 700, style: "normal" },
      ],
      headers: {
        // Same address, same picture; kept a day so a corrected rule shows up soon.
        "Cache-Control": "public, max-age=3600, s-maxage=86400",
      },
    },
  );
}
