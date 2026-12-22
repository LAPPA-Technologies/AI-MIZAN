import { GUIDE_PROCEDURES, OFFICIAL_SERVICES, PROCEDURE_LABELS as L } from "../../lib/officialServices";

type Lang = "ar" | "fr" | "en";

function fmtDate(iso: string, lang: Lang) {
  const [y, m, d] = iso.split("-").map(Number);
  const months = {
    ar: ["يناير", "فبراير", "مارس", "أبريل", "ماي", "يونيو", "يوليوز", "غشت", "شتنبر", "أكتوبر", "نونبر", "دجنبر"],
    fr: ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"],
    en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  }[lang];
  return `${d} ${months[m - 1]} ${y}`;
}

/** The last step of a guide: the official online service where the citizen acts. */
export default function OfficialProcedure({ slug, lang: rawLang }: { slug: string; lang: string }) {
  const lang = (["ar", "fr", "en"].includes(rawLang) ? rawLang : "fr") as Lang;
  const services = (GUIDE_PROCEDURES[slug] ?? []).map((id) => OFFICIAL_SERVICES[id]).filter(Boolean);
  if (services.length === 0) return null;

  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-bold text-slate-900 border-b border-slate-100 pb-2">{L.title[lang]}</h2>
      {services.map((s) => (
        <div key={s.id} className="rounded-2xl border-2 border-slate-200 p-5 space-y-4">
          <div className="space-y-1">
            <p className="text-lg font-bold text-slate-900">{s.name[lang]}</p>
            <p className="text-sm text-slate-600">{s.operator[lang]}</p>
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">{L.external[lang]}</p>
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">{L.offers[lang]}</p>
            <ul className="mt-1 list-disc ps-5 text-sm text-slate-700 space-y-1">
              {s.offers.map((o, i) => <li key={i}>{o[lang]}</li>)}
            </ul>
          </div>

          <dl className="grid gap-3 sm:grid-cols-2 text-sm">
            {(["who", "need", "fees", "tracking"] as const).map((k) => (
              <div key={k}>
                <dt className="font-semibold text-slate-800">{L[k][lang]}</dt>
                <dd className="text-slate-700">{s[k][lang]}</dd>
              </div>
            ))}
            <div className="sm:col-span-2">
              <dt className="font-semibold text-slate-800">{L.ifRefused[lang]}</dt>
              <dd className="text-slate-700">{s.ifRefused[lang]}</dd>
            </div>
          </dl>

          {lang === "ar" && s.darijaTip && (
            <p className="text-sm text-slate-700 bg-slate-50 rounded-lg px-3 py-2">💬 {L.tip.ar}: {s.darijaTip}</p>
          )}

          <a
            href={s.url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2"
          >
            {L.open[lang]} <span dir="ltr" className="font-normal opacity-90">{s.url.replace(/^https:\/\//, "")}</span> ↗
          </a>
          <p className="text-xs text-slate-500">{L.verified[lang]} {fmtDate(s.lastVerified, lang)}</p>

          {s.notHere && s.notHere.length > 0 && (
            <div className="border-t border-slate-100 pt-3">
              <p className="text-sm font-semibold text-slate-800">{L.notHere[lang]}</p>
              <ul className="mt-1 space-y-1 text-sm text-slate-700">
                {s.notHere.map((n) => (
                  <li key={n.url}>
                    {n.what[lang]}:{" "}
                    <a href={n.url} target="_blank" rel="noopener noreferrer" className="text-green-700 underline">
                      {n.where[lang]} <span dir="ltr">({n.url.replace(/^https:\/\/(www\.)?/, "")})</span> ↗
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      ))}
    </section>
  );
}
