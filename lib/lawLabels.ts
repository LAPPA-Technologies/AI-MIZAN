// Law numbers and gazette references are stored once, in French ("Loi 67.12",
// "Bulletin Officiel n° 5184 du 5 février 2004"). These give the wording in each language.

type Labels = [ar: string, en: string];

const NUMBER_PREFIX: [string, Labels][] = [
  ["Loi organique", ["القانون التنظيمي", "Organic Law"]],
  ["Loi-cadre", ["القانون الإطار", "Framework Law"]],
  ["Loi", ["القانون", "Law"]],
  ["Dahir", ["الظهير", "Dahir"]],
  ["Constitution", ["دستور", "Constitution"]],
  ["CGI", ["المدونة العامة للضرائب", "General Tax Code"]],
];

const MONTHS: Record<string, Labels> = {
  janvier: ["يناير", "January"], février: ["فبراير", "February"], mars: ["مارس", "March"],
  avril: ["أبريل", "April"], mai: ["ماي", "May"], juin: ["يونيو", "June"],
  juillet: ["يوليوز", "July"], août: ["غشت", "August"], septembre: ["شتنبر", "September"],
  octobre: ["أكتوبر", "October"], novembre: ["نونبر", "November"], décembre: ["دجنبر", "December"],
};

export function lawNumberLabel(number: string, lang: string): string {
  if (lang === "fr") return number;
  const found = NUMBER_PREFIX.find(([p]) => number.startsWith(p + " "));
  return found ? found[1][lang === "ar" ? 0 : 1] + number.slice(found[0].length) : number;
}

/** Where an article comes from; nothing when the record only holds a file name. */
export const articleSourceLabel = (source: string | null | undefined, lang: string) =>
  source && !/\.(pdf|docx?|json)$/i.test(source) ? gazetteLabel(source, lang) : null;

export function gazetteLabel(source: string, lang: string): string {
  const m = /^Bulletin Officiel(?: n° (\S+))?(?: du (\d+) (\S+) (\d{4}))?$/.exec(source);
  if (lang === "fr" || !m) return source;
  const [, issue, day, month, year] = m;
  const i = lang === "ar" ? 0 : 1;
  return [
    ["الجريدة الرسمية", "Official Bulletin"][i],
    issue && `${["عدد", "no."][i]} ${issue}`,
    month && `${["بتاريخ", "of"][i]} ${day} ${MONTHS[month][i]} ${year}`,
  ].filter(Boolean).join(" ");
}
