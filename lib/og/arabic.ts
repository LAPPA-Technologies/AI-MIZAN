// Arabic for the share images (app/api/share-card).
//
// The image renderer (Satori, behind next/og) joins Arabic letters but lays every
// line out left to right, so words come out in reverse order. We hand it text that
// is already in visual order: letters replaced by their joined forms (Unicode
// "presentation forms"), then the line reversed, keeping runs of Latin letters and
// digits in reading order.

// Joined forms in Unicode order [isolated, final, initial, medial]. Letters with two
// forms (ا د ر و ...) join only to the letter before them.
const FORMS: Record<string, string[]> = {};
const add = (letter: string, first: number, count: number) => {
  FORMS[letter] = Array.from({ length: count }, (_, i) => String.fromCharCode(first + i));
};
add("ء", 0xfe80, 1);
add("آ", 0xfe81, 2);
add("أ", 0xfe83, 2);
add("ؤ", 0xfe85, 2);
add("إ", 0xfe87, 2);
add("ئ", 0xfe89, 4);
add("ا", 0xfe8d, 2);
{
  let code = 0xfe8f;
  for (const [letter, count] of [
    ["ب", 4], ["ة", 2], ["ت", 4], ["ث", 4], ["ج", 4], ["ح", 4], ["خ", 4], ["د", 2], ["ذ", 2], ["ر", 2],
    ["ز", 2], ["س", 4], ["ش", 4], ["ص", 4], ["ض", 4], ["ط", 4], ["ظ", 4], ["ع", 4], ["غ", 4], ["ف", 4],
    ["ق", 4], ["ك", 4], ["ل", 4], ["م", 4], ["ن", 4], ["ه", 4], ["و", 2], ["ى", 2], ["ي", 4],
  ] as const) {
    add(letter, code, count);
    code += count;
  }
}
// Lam followed by alef is written as one ligature (isolated form; final is +1).
const LAM_ALEF: Record<string, number> = { "آ": 0xfef5, "أ": 0xfef7, "إ": 0xfef9, "ا": 0xfefb };
const MIRRORED: Record<string, string> = { "(": ")", ")": "(", "[": "]", "]": "[", "«": "»", "»": "«", "<": ">", ">": "<" };

const joinsForward = (c: string | undefined) => (c ? FORMS[c]?.length === 4 : false);
const joinable = (c: string | undefined) => (c ? (FORMS[c]?.length ?? 0) >= 2 : false);

/** Letters in their joined forms. A letter standing alone keeps its plain code (Cairo has no isolated forms). */
function shape(text: string) {
  const chars = [...text.replace(/[\u064b-\u0652\u0640]/g, "")]; // drop harakat and tatweel
  let out = "";
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const forms = FORMS[c];
    if (!forms) {
      out += c;
      continue;
    }
    const fromPrev = joinsForward(chars[i - 1]);
    if (c === "ل" && LAM_ALEF[chars[i + 1]]) {
      out += String.fromCharCode(LAM_ALEF[chars[i + 1]] + (fromPrev ? 1 : 0));
      i++;
      continue;
    }
    const toNext = forms.length === 4 && joinable(chars[i + 1]);
    if (toNext) out += fromPrev ? forms[3] : forms[2];
    else out += fromPrev ? forms[1] : c;
  }
  return out;
}

export const hasArabic = (s: string) => /[\u0600-\u06ff]/.test(s);

/** Text ready for a left-to-right renderer: unchanged when it holds no Arabic. */
export function visual(text: string) {
  if (!hasArabic(text)) return text;
  const runs =
    shape(text).match(/[−+-]?[0-9A-Za-zÀ-ÿ](?:[0-9A-Za-zÀ-ÿ.,%/'’\u00a0 -]*[0-9A-Za-zÀ-ÿ%])?|[\s\S]/gu) ?? [];
  return runs
    .reverse()
    .map((r) => ([...r].length === 1 ? MIRRORED[r] ?? r : r))
    .join("");
}

/** Shortens text to about `max` characters, cutting at a word, before it is turned visual. */
export function clip(text: string, max: number) {
  if ([...text].length <= max) return text;
  const cut = text.slice(0, max);
  const space = cut.lastIndexOf(" ");
  return (space > max * 0.6 ? cut.slice(0, space) : cut).replace(/[\s،,:(-]+$/, "") + "…";
}

/**
 * visual() cut into pieces, each standalone Arabic letter on its own. The renderer
 * reorders runs of plain Arabic letters by itself, which would swap neighbours such
 * as د and ر in درهم; drawn as separate pieces, they stay where we put them.
 */
export function visualPieces(text: string): string[] {
  const v = visual(text);
  if (v === text && !hasArabic(text)) return [text];
  return v.split(/([\u0621-\u064a])/).filter(Boolean);
}
