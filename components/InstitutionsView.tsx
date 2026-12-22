"use client";

import { useEffect, useMemo, useState } from "react";
import {
  GOVERNMENT, GOVERNMENT_APPOINTED, LAST_CHECKED, PARTIES, PHOTOS, SOURCES, SPEAKER, TOTAL_SEATS,
  hemicycle, type Member, type T3,
} from "../lib/institutions";

type Lang = "ar" | "fr" | "en";

const L = {
  houseTitle: { ar: "مجلس النواب", fr: "Chambre des représentants", en: "House of Representatives" },
  houseSub: {
    ar: "395 مقعدا، منتخبة في 23 شتنبر 2026 لولاية من خمس سنوات. اضغط على حزب أو على مقعد الرئيس.",
    fr: "395 sièges, élus le 23 septembre 2026 pour cinq ans. Touchez un parti ou le siège du président.",
    en: "395 seats, elected on 23 September 2026 for five years. Tap a party or the Speaker's seat.",
  },
  seats: { ar: "مقعدا", fr: "sièges", en: "seats" },
  majority: { ar: "الأغلبية الحكومية", fr: "Majorité gouvernementale", en: "Government majority" },
  others: { ar: "باقي المقاعد", fr: "Autres sièges", en: "Other seats" },
  majorityNote: {
    ar: "الأغلبية: الأصالة والمعاصرة، الاستقلال، الاتحاد الاشتراكي، التقدم والاشتراكية.",
    fr: "Majorité : PAM, Istiqlal, USFP, PPS.",
    en: "Majority: PAM, Istiqlal, USFP, PPS.",
  },
  inMajority: { ar: "ضمن الأغلبية الحكومية", fr: "Dans la majorité gouvernementale", en: "In the government majority" },
  ofSeats: { ar: "من المقاعد", fr: "des sièges", en: "of seats" },
  speaker: { ar: "رئيس مجلس النواب", fr: "Président de la Chambre", en: "Speaker of the House" },
  speakerSince: { ar: "منتخب منذ", fr: "Élu le", en: "Elected on" },
  votes: { ar: "صوتا", fr: "voix", en: "votes" },
  electedWith: { ar: "انتخب بـ", fr: "Élu avec", en: "Elected with" },
  party: { ar: "الحزب", fr: "Parti", en: "Party" },
  govTitle: { ar: "الحكومة", fr: "Le gouvernement", en: "The Government" },
  govSub: {
    ar: "32 عضوا عينهم جلالة الملك في 16 أكتوبر 2026. اضغط على شخص لرؤية مهامه.",
    fr: "32 membres nommés par le Roi le 16 octobre 2026. Touchez une personne pour voir ses fonctions.",
    en: "32 members appointed by the King on 16 October 2026. Tap a person to see their role.",
  },
  ministers: { ar: "الوزراء", fr: "Ministres", en: "Ministers" },
  delegates: { ar: "الوزراء المنتدبون", fr: "Ministres délégués", en: "Ministers delegate" },
  head: { ar: "رئيسة الحكومة", fr: "Cheffe du gouvernement", en: "Head of Government" },
  appointed: { ar: "تاريخ التعيين", fr: "Nommé(e) le", en: "Appointed on" },
  source: { ar: "المصدر", fr: "Source", en: "Source" },
  close: { ar: "إغلاق", fr: "Fermer", en: "Close" },
  photo: { ar: "الصورة", fr: "Photo", en: "Photo" },
  photoCredits: { ar: "مصادر الصور وتراخيصها", fr: "Crédits et licences des photos", en: "Photo credits and licences" },
  inArabic: { ar: "بالعربية", fr: "en arabe", en: "in Arabic" },
  inEnglish: { ar: "بالإنجليزية", fr: "en anglais", en: "in English" },
  noPhoto: {
    ar: "لا نعرض صورا إلا إذا كانت رخصتها تسمح بذلك.",
    fr: "Nous n'affichons une photo que si sa licence le permet.",
    en: "We only show a photo when its licence allows it.",
  },
  checked: { ar: "آخر تحقق", fr: "Dernière vérification", en: "Last checked" },
  disclaimer: {
    ar: "معلومات عامة للتعريف بالمؤسسات، مأخوذة من المصادر المذكورة. قد تتغير التشكيلة: المرجع هو المواقع الرسمية.",
    fr: "Informations publiques pour présenter les institutions, tirées des sources citées. La composition peut changer : les sites officiels font foi.",
    en: "Public information to present the institutions, taken from the sources cited. The line-up can change: the official websites are the reference.",
  },
  officialHouse: { ar: "الموقع الرسمي لمجلس النواب", fr: "Site officiel de la Chambre", en: "House official website" },
  officialGov: { ar: "الموقع الرسمي لرئاسة الحكومة", fr: "Site officiel du gouvernement", en: "Government official website" },
} satisfies Record<string, T3>;

function initials(name: T3, lang: Lang): string {
  if (lang === "ar") {
    const words = name.ar.split(/\s+/).filter((w) => w !== "ال").map((w) => w.replace(/^ال/, ""));
    return `${words[0]?.[0] ?? ""} ${words[words.length - 1]?.[0] ?? ""}`;
  }
  const latin = name.en;
  const parts = latin.replace(/^(El|Al)\s+/i, "").split(/[\s-]+/).filter((p) => !/^(el|al)$/i.test(p));
  return ((parts[0]?.[0] ?? "") + (parts[parts.length - 1]?.[0] ?? "")).toUpperCase();
}

const AVATAR = ["bg-emerald-600", "bg-sky-600", "bg-amber-600", "bg-rose-600", "bg-violet-600", "bg-teal-600"];

function Avatar({ member, size, lang }: { member: Member; size: "sm" | "lg"; lang: Lang }) {
  const i = member.id.split("").reduce((a, c) => a + c.charCodeAt(0), 0) % AVATAR.length;
  const cls = size === "lg" ? "h-20 w-20 text-2xl" : "h-12 w-12 text-base";
  const photo = PHOTOS[member.id];
  if (photo) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={photo.src} alt={member.name[lang]} loading="lazy" className={`${cls} shrink-0 rounded-full object-cover object-top bg-slate-100`} />;
  }
  return (
    <span className={`${cls} ${AVATAR[i]} inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white`} aria-hidden>
      {initials(member.name, lang)}
    </span>
  );
}

function fmtDate(iso: string, lang: Lang) {
  const loc = lang === "ar" ? "ar-MA" : lang === "fr" ? "fr-FR" : "en-GB";
  return new Date(iso + "T12:00:00Z").toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" });
}

export default function InstitutionsView({ lang }: { lang: Lang }) {
  const [party, setParty] = useState<string | null>(null);
  const [person, setPerson] = useState<Member | "speaker" | null>(null);
  const seats = useMemo(() => hemicycle(TOTAL_SEATS), []);

  const seatParty = useMemo(() => {
    const out: string[] = [];
    PARTIES.forEach((p) => { for (let k = 0; k < p.seats; k++) out.push(p.id); });
    return out;
  }, []);

  useEffect(() => {
    if (!person) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setPerson(null); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [person]);

  const majoritySeats = PARTIES.filter((p) => p.majority).reduce((a, p) => a + p.seats, 0);
  const selected = PARTIES.find((p) => p.id === party) ?? null;
  const head = GOVERNMENT.filter((g) => g.kind === "head");
  const ministers = GOVERNMENT.filter((g) => g.kind === "minister");
  const delegates = GOVERNMENT.filter((g) => g.kind === "delegate");
  const color = (id: string) => PARTIES.find((p) => p.id === id)!.color;

  return (
    <div className="space-y-12">
      {/* House of Representatives */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-900">🏛️ {L.houseTitle[lang]}</h2>
          <p className="text-sm text-slate-600">{L.houseSub[lang]}</p>
        </div>

        <div className="card p-3 sm:p-5">
          <svg viewBox="0 0 600 330" className="w-full h-auto" role="img" aria-label={L.houseTitle[lang]}>
            {seats.map((s, k) => {
              const id = seatParty[k];
              const dim = party !== null && party !== id;
              return (
                <circle
                  key={k}
                  cx={s.x}
                  cy={s.y}
                  r={6.2}
                  fill={color(id)}
                  opacity={dim ? 0.18 : 1}
                  className="cursor-pointer transition-opacity"
                  onClick={() => setParty(party === id ? null : id)}
                />
              );
            })}
            <g className="cursor-pointer" onClick={() => setPerson("speaker")} role="button" aria-label={L.speaker[lang]}>
              <circle cx={300} cy={300} r={20} fill="#0f172a" />
              <circle cx={300} cy={300} r={20} fill="none" stroke={color(SPEAKER.party)} strokeWidth={4} />
              <text x={300} y={306} textAnchor="middle" fontSize={16} fill="#fff">🎙️</text>
            </g>
          </svg>

          <div className="mt-3 grid grid-cols-2 gap-2 text-center text-sm">
            <div className="rounded-xl bg-emerald-50 p-2">
              <div className="text-xl font-extrabold text-emerald-700" dir="ltr">{majoritySeats}</div>
              <div className="text-xs text-slate-600">{L.majority[lang]}</div>
            </div>
            <div className="rounded-xl bg-slate-50 p-2">
              <div className="text-xl font-extrabold text-slate-700" dir="ltr">{TOTAL_SEATS - majoritySeats}</div>
              <div className="text-xs text-slate-600">{L.others[lang]}</div>
            </div>
          </div>
          <p className="mt-2 text-xs text-slate-500">{L.majorityNote[lang]}</p>

          <div className="mt-4 flex flex-wrap gap-2">
            {PARTIES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setParty(party === p.id ? null : p.id)}
                className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${party === p.id ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 bg-white text-slate-700"}`}
              >
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: p.color }} />
                {lang === "ar" ? p.shortAr : p.id === "OTH" ? p.name[lang] : p.id} <span dir="ltr">{p.seats}</span>
              </button>
            ))}
          </div>

          {selected && (
            <div className="mt-4 rounded-xl border border-slate-200 p-3 text-sm">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <span className="h-3 w-3 rounded-full" style={{ background: selected.color }} />
                {selected.name[lang]}
              </div>
              <div className="mt-1 text-slate-600">
                <span dir="ltr">{selected.seats}</span> {L.seats[lang]} · <span dir="ltr">{((selected.seats / TOTAL_SEATS) * 100).toFixed(1)}%</span> {L.ofSeats[lang]}
                {selected.majority && <span className="ms-2 rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-700">{L.inMajority[lang]}</span>}
              </div>
            </div>
          )}

          <button type="button" onClick={() => setPerson("speaker")} className="mt-4 flex w-full items-center gap-3 rounded-xl bg-slate-900 p-3 text-start text-white">
            <span className="text-2xl">🎙️</span>
            <span>
              <span className="block text-xs text-slate-300">{L.speaker[lang]}</span>
              <span className="block font-bold">{SPEAKER.name[lang]}</span>
            </span>
          </button>
        </div>
      </section>

      {/* Government */}
      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-slate-900">🏢 {L.govTitle[lang]}</h2>
          <p className="text-sm text-slate-600">{L.govSub[lang]}</p>
        </div>

        {head.map((g) => (
          <button key={g.id} type="button" onClick={() => setPerson(g)} className="card flex w-full items-center gap-4 border-emerald-200 bg-emerald-50 p-4 text-start hover:shadow-md transition-all">
            <Avatar member={g} size="lg" lang={lang} />
            <span className="min-w-0">
              <span className="block text-xs font-semibold text-emerald-700">{L.head[lang]}</span>
              <span className="block text-lg font-extrabold text-slate-900">{g.name[lang]}</span>
            </span>
          </button>
        ))}

        {[[L.ministers, ministers], [L.delegates, delegates]].map(([label, list]) => (
          <div key={(label as T3).en} className="space-y-2">
            <h3 className="text-base font-bold text-slate-800">{(label as T3)[lang]} <span className="text-slate-400" dir="ltr">({(list as Member[]).length})</span></h3>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {(list as Member[]).map((g) => (
                <button key={g.id} type="button" onClick={() => setPerson(g)} className="card flex items-center gap-3 p-3 text-start hover:border-green-200 hover:shadow-sm transition-all">
                  <Avatar member={g} size="sm" lang={lang} />
                  <span className="min-w-0">
                    <span className="block text-sm font-bold text-slate-900">{g.name[lang]}</span>
                    <span className="block text-xs text-slate-600 line-clamp-2">{g.role[lang]}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </section>

      <footer className="space-y-2 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-600">
        <p>{L.disclaimer[lang]}</p>
        <p>
          {L.checked[lang]}: <span dir="ltr">{fmtDate(LAST_CHECKED, lang)}</span> ·{" "}
          <a href={SOURCES.houseSite} target="_blank" rel="noopener noreferrer" className="underline">{L.officialHouse[lang]}</a> ·{" "}
          <a href={SOURCES.governmentSite} target="_blank" rel="noopener noreferrer" className="underline">{L.officialGov[lang]}</a>
        </p>
        <details>
          <summary className="cursor-pointer font-medium">{L.photoCredits[lang]}</summary>
          <ul className="mt-2 space-y-1">
            {GOVERNMENT.filter((g) => PHOTOS[g.id]).map((g) => (
              <li key={g.id}>
                {g.name[lang]}: {PHOTOS[g.id].author},{" "}
                <a href={PHOTOS[g.id].page} target="_blank" rel="noopener noreferrer" className="underline">{PHOTOS[g.id].license}</a>, Wikimedia Commons
              </li>
            ))}
          </ul>
        </details>
      </footer>

      {/* Person sheet */}
      {person && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4" onClick={() => setPerson(null)}>
          <div role="dialog" aria-modal="true" className="w-full max-w-md rounded-t-3xl bg-white p-5 shadow-xl sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            {person === "speaker" ? (
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-slate-900 text-3xl">🎙️</span>
                  <div>
                    <div className="text-xs font-semibold text-slate-500">{L.speaker[lang]}</div>
                    <div className="text-xl font-extrabold text-slate-900">{SPEAKER.name[lang]}</div>
                  </div>
                </div>
                <dl className="grid grid-cols-2 gap-2 text-sm">
                  <div className="rounded-xl bg-slate-50 p-2"><dt className="text-xs text-slate-500">{L.speakerSince[lang]}</dt><dd className="font-semibold">{fmtDate(SPEAKER.since, lang)}</dd></div>
                  <div className="rounded-xl bg-slate-50 p-2"><dt className="text-xs text-slate-500">{L.electedWith[lang]}</dt><dd className="font-semibold"><span dir="ltr">{SPEAKER.votes}</span> {L.votes[lang]}</dd></div>
                  <div className="col-span-2 rounded-xl bg-slate-50 p-2"><dt className="text-xs text-slate-500">{L.party[lang]}</dt><dd className="font-semibold">{PARTIES.find((p) => p.id === SPEAKER.party)!.name[lang]}</dd></div>
                </dl>
                <a href={SOURCES.speaker} target="_blank" rel="noopener noreferrer" className="block text-xs text-green-700 underline">{L.source[lang]}</a>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center gap-4">
                  <Avatar member={person} size="lg" lang={lang} />
                  <div className="min-w-0">
                    <div className="text-xl font-extrabold text-slate-900">{person.name[lang]}</div>
                  </div>
                </div>
                <p className="rounded-xl bg-slate-50 p-3 text-sm font-medium text-slate-800">{person.role[lang]}</p>
                <div className="text-sm text-slate-600">{L.appointed[lang]}: <span className="font-semibold">{fmtDate(GOVERNMENT_APPOINTED, lang)}</span></div>
                {PHOTOS[person.id] ? (
                  <p className="text-[11px] text-slate-400">
                    {L.photo[lang]}: {PHOTOS[person.id].author} ·{" "}
                    <a href={PHOTOS[person.id].page} target="_blank" rel="noopener noreferrer" className="underline">{PHOTOS[person.id].license}</a>, Wikimedia Commons
                  </p>
                ) : (
                  <p className="text-xs text-slate-400">{L.noPhoto[lang]}</p>
                )}
                <div className="flex gap-3 text-xs">
                  <a href={SOURCES.governmentAr} target="_blank" rel="noopener noreferrer" className="text-green-700 underline">{L.source[lang]} ({L.inArabic[lang]})</a>
                  <a href={SOURCES.governmentEn} target="_blank" rel="noopener noreferrer" className="text-green-700 underline">{L.source[lang]} ({L.inEnglish[lang]})</a>
                </div>
              </div>
            )}
            <button type="button" onClick={() => setPerson(null)} className="mt-4 w-full rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white">{L.close[lang]}</button>
          </div>
        </div>
      )}
    </div>
  );
}
