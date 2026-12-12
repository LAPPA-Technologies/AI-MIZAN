// Links from a law's table of contents to the list of its articles.
// A section is identified by book + title + chapter, because chapter names
// like "الأحكام العامة" repeat across books. NONE stands for "no value".

export const NONE = "~";

export function sectionHref(
  code: string,
  lang: string,
  book: string | undefined,
  title: string | undefined,
  chapter: string
): string {
  const p = new URLSearchParams();
  if (book !== undefined) p.set("book", book);
  if (title !== undefined) p.set("title", title);
  p.set("chapter", chapter);
  p.set("lang", lang);
  return `/laws/${code}/section?${p.toString()}`; // reading view
}

/** Prisma filter for one of the book/title/chapter URL values. */
export function sectionFilter(value: string | undefined): { equals: string } | null | undefined {
  if (value === undefined || value === "") return undefined; // not filtered
  return value === NONE ? null : { equals: value };
}

/** Article numbers in reading order: 2 before 10, 15 before 15-1, bis variants after. */
export function compareArticleNumbers(a: string, b: string): number {
  const pa = a.match(/\d+/g)?.map(Number) ?? [];
  const pb = b.match(/\d+/g)?.map(Number) ?? [];
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? -1) - (pb[i] ?? -1);
    if (d) return d;
  }
  return a.localeCompare(b);
}
