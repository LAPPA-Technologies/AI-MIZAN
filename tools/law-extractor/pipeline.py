"""
pipeline.py: law extraction pipeline v2 for AI-Mizan.

Turns one official PDF (one law, one language) into a reviewable JSON draft:

    python pipeline.py extract code-de-la-famille --lang ar

Output: data/laws-v2/<slug>/<version>/<lang>.json, then load it into the
database as a DRAFT with `npx tsx scripts/laws/import-draft.ts <json>`.

Principles:
- Code cuts the text. No AI rewrites anything here: `text` == `rawText`
  after deterministic normalisation, so every word can be traced to the PDF.
- Every article keeps the PDF page(s) it came from.
- Problems are flagged, never silently "fixed"; people review the flags.
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import json
import re
import sys
import unicodedata
from collections import Counter
from pathlib import Path

import fitz  # PyMuPDF

EXTRACTOR_VERSION = "2.0.0"
TOOL_DIR = Path(__file__).resolve().parent
ROOT = TOOL_DIR.parents[1]
LAWS_DIR = TOOL_DIR / "laws"
OUT_DIR = ROOT / "data" / "laws-v2"

# ── Normalisation ─────────────────────────────────────────────────────────────

_ZERO_WIDTH = re.compile(r"[​-‏‪-‮⁦-⁩﻿]")
_TATWEEL = "ـ"
_AR = r"؀-ۿ"
# Many Moroccan PDFs map the lam-alef ligature glyph (لا, لأ, لإ, لآ) to the
# two letters in the wrong order, so "الولاية" is stored as "الوالية" and
# "الاستئناف" as "االستئناف". Only the impossible sequences can be fixed by
# rule; the rest is fixed by `fix_lam_alef_ai`, under a strict guard.
_IMPOSSIBLE_LAM_ALEF = re.compile(r"([اأإآ])([اأإآ])ل")
_STANDALONE_LA = re.compile(rf"(?<![{_AR}])([وف]?)ال(?![{_AR}])")  # "ال" alone is never a word
_LEADING_PUNCT = re.compile(r"^([.،؛:!؟]+)\s*(.+)$")


def normalize_ar(s: str) -> str:
    s = unicodedata.normalize("NFKC", s)  # presentation forms -> base letters
    s = _ZERO_WIDTH.sub("", s).replace(_TATWEEL, "")
    s = _IMPOSSIBLE_LAM_ALEF.sub(r"\1ل\2", s)
    s = _STANDALONE_LA.sub(r"\1لا", s)
    s = re.sub(rf"(?<=[{_AR}])(?=\d)|(?<=\d)(?=[{_AR}])", " ", s)  # "المادة20" -> "المادة 20"
    s = re.sub(r"[ \t ]+", " ", s).strip()
    # Right-to-left lines often come out with their final full stop first.
    m = _LEADING_PUNCT.match(s)
    if m:
        s = f"{m.group(2)}{m.group(1)}"
    return s


def lam_alef_canonical(s: str) -> str:
    """Collapse both orders of lam + alef to one form, to prove that a
    correction changed nothing except the order of those two letters."""
    return re.sub(r"ل([اأإآ])", r"\1ل", s)


def normalize_fr(s: str) -> str:
    s = unicodedata.normalize("NFC", s)
    s = _ZERO_WIDTH.sub("", s)
    return re.sub(r"[ \t ]+", " ", s).strip()


# ── Line-level noise ──────────────────────────────────────────────────────────

_NOISE = [
    re.compile(r"^[-–—\s]*\d{1,4}[-–—\s]*$"),  # page numbers like "- 12 -"
    re.compile(r"^[-–—.\s]*$"),                 # lone dashes / dots
    re.compile(r"^PURL:", re.I),
    re.compile(r"\.{4,}\s*\d+\s*$"),            # table-of-contents leaders
]


def is_noise(line: str) -> bool:
    return any(p.search(line) for p in _NOISE)


# ── Headers ───────────────────────────────────────────────────────────────────

_AR_ORDINALS = {"الأولى": 1, "الاولى": 1, "الأول": 1, "الاول": 1}
_FR_SUFFIX = {"bis": 1, "ter": 2, "quater": 3, "quinquies": 4, "sexies": 5, "septies": 6, "octies": 7, "nonies": 8, "decies": 9}
_AR_SUFFIX = {"مكرر": 1, "مكررة": 1, "مكرر مرتين": 2, "مكرر ثلاث مرات": 3}


def _flex(word: str, lang: str) -> str:
    """Arabic words sometimes come out with stray spaces: "الماد ة"."""
    return r"\s?".join(re.escape(c) for c in word) if lang == "ar" else re.escape(word)


def header_regex(words: list[str], lang: str) -> re.Pattern:
    w = "|".join(_flex(x, lang) for x in words)
    if lang == "ar":
        return re.compile(
            rf"^(?:{w})\s*(?P<num>\d+|الأولى|الاولى|الأول|الاول)"
            r"(?:\s*(?P<dash>[-–]\s*\d+)|\s+(?P<suf>مكرر(?:ة)?(?:\s+مرتين|\s+ثلاث\s+مرات)?))?"
            r"\s*[:.\-–]?\s*$"
        )
    return re.compile(
        rf"^(?:{w})\s+(?P<num>\d+|premier|1er)"
        r"(?:\s*(?P<dash>[-–]\s*\d+)|\s+(?P<suf>bis|ter|quater|quinquies|sexies|septies|octies|nonies|decies))?"
        r"\s*[:.\-–]?\s*$",
        re.I,
    )


def parse_header(m: re.Match, lang: str) -> tuple[str, int, int]:
    raw = m.group("num")
    if raw.isdigit():
        n = int(raw)
    elif lang == "ar":
        n = _AR_ORDINALS[raw]
    else:
        n = 1
    suffix, label = 0, ""
    if m.group("dash"):
        suffix = int(re.sub(r"\D", "", m.group("dash")))
        label = f"-{suffix}"
    elif m.group("suf"):
        s = re.sub(r"\s+", " ", m.group("suf").lower())
        suffix = (_AR_SUFFIX if lang == "ar" else _FR_SUFFIX).get(s, 1)
        label = " " + list(_FR_SUFFIX)[suffix - 1]  # canonical, shared by AR and FR
    return f"{n}{label}", n, suffix


def heal_split_headers(lines: list[tuple[int, str]], words: list[str], lang: str) -> list[tuple[int, str]]:
    """Join a header word alone on its line with a number alone on the next line.
    Runs before noise removal, which would otherwise drop the lone number."""
    out: list[tuple[int, str]] = []
    i = 0
    alone = re.compile(rf"^(?:{'|'.join(_flex(w, lang) for w in words)})\s*$", re.I)
    while i < len(lines):
        page, s = lines[i]
        if alone.match(s) and i + 1 < len(lines) and re.match(r"^\d+$", lines[i + 1][1]):
            out.append((page, f"{s} {lines[i + 1][1]}"))
            i += 2
            continue
        out.append((page, s))
        i += 1
    return out


def structure_regex(levels: list[list], lang: str) -> list[tuple[str, re.Pattern]]:
    res = []
    for level, words in levels:
        w = "|".join(re.escape(x) for x in words)
        if lang == "ar":
            # "الباب الأول: الخطبة" / "باب تمهيدي: ..." ; never a bare "الفصل 12"
            pat = re.compile(rf"^(?:{w})\s+(?!\d)\S+.{{0,140}}$")
        else:
            pat = re.compile(rf"^(?:{w})\s+(?:[IVXLC]+|premier|première|\d+|préliminaire)\b.{{0,140}}$", re.I)
        res.append((level, pat))
    return res


# ── Extraction ────────────────────────────────────────────────────────────────

def _body_font_size(doc: fitz.Document) -> float:
    weights: Counter = Counter()
    for page in doc:
        for b in page.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                for s in l["spans"]:
                    if s["text"].strip():
                        weights[round(s["size"])] += len(s["text"])
    return float(weights.most_common(1)[0][0]) if weights else 0.0


def _page_rows(page: fitz.Page, min_size: float, lang: str) -> list[list[str]]:
    """Rebuild visual rows from text fragments, dropping footnotes and other
    small print. Returns each row as its fragments in reading order; they are
    joined later by `join_fragments`, once the document's vocabulary is known."""
    frags = []
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            spans = [s for s in l["spans"] if s["size"] >= min_size and s["text"].strip()]
            if not spans:
                continue
            x0 = min(s["bbox"][0] for s in spans)
            x1 = max(s["bbox"][2] for s in spans)
            y = sum((s["bbox"][1] + s["bbox"][3]) / 2 for s in spans) / len(spans)
            text = "".join(s["text"] for s in spans)
            text = (normalize_ar if lang == "ar" else normalize_fr)(text)
            if text:
                frags.append([y, x0, x1, text])
    frags.sort(key=lambda f: f[0])
    rows: list[list] = []
    for f in frags:
        if rows and abs(rows[-1][0][0] - f[0]) <= 4:
            rows[-1].append(f)
        else:
            rows.append([f])
    out = []
    for row in rows:
        row.sort(key=lambda f: -f[2] if lang == "ar" else f[1])  # reading order
        out.append([f[3] for f in row])
    return out


_WORD = re.compile(r"[\w؀-ۿ]+")


def build_vocab(rows: list[list[str]]) -> Counter:
    """Words seen whole: every word of a fragment except its first and last,
    which may be halves of a word the PDF cut in two."""
    vocab: Counter = Counter()
    for frags in rows:
        for f in frags:
            words = _WORD.findall(f)
            vocab.update(words[1:-1])
    return vocab


def join_fragments(frags: list[str], vocab: Counter) -> str:
    text = frags[0]
    for f in frags[1:]:
        a = _WORD.findall(text)
        b = _WORD.findall(f)
        glue = False
        if a and b and text[-1:].isalnum() and f[:1].isalnum():
            whole = a[-1] + b[0]
            glue = vocab[whole] > 0 and (vocab[a[-1]] == 0 or vocab[b[0]] == 0)
        text += ("" if glue else " ") + f
    return text


def read_pages(pdf_path: Path, lang: str) -> tuple[list[tuple[int, str]], dict]:
    data = pdf_path.read_bytes()
    doc = fitz.open(stream=data, filetype="pdf")
    norm = normalize_ar if lang == "ar" else normalize_fr
    min_size = _body_font_size(doc) * 0.9
    pages = [_page_rows(page, min_size, lang) for page in doc]
    vocab = build_vocab([r for rows in pages for r in rows])
    lines: list[tuple[int, str]] = []
    text_pages = 0
    for i, rows in enumerate(pages):
        page_lines = [norm(join_fragments(r, vocab)) for r in rows]
        page_lines = [l for l in page_lines if l]
        if sum(len(l) for l in page_lines) > 80:
            text_pages += 1
        lines.extend((i + 1, l) for l in page_lines)
    meta = {
        "sha256": hashlib.sha256(data).hexdigest(),
        "pageCount": len(doc),
        "textPages": text_pages,
        "isScanned": text_pages < len(doc) * 0.8,
    }
    doc.close()
    return lines, meta


def read_pages_pypdf(pdf_path: Path, lang: str) -> tuple[list[tuple[int, str]], dict]:
    """Same output as read_pages, but reads the text layer with pypdf. Some
    PDFs (labour code 2026) give PyMuPDF their glyphs in a scrambled order
    while pypdf keeps letters in reading order. Chosen per law with
    "reader": "pypdf" in its config."""
    from pypdf import PdfReader  # optional: only laws that ask for it need pypdf

    data = pdf_path.read_bytes()
    reader = PdfReader(pdf_path)
    norm = normalize_ar if lang == "ar" else normalize_fr
    lines: list[tuple[int, str]] = []
    text_pages = 0
    for i, page in enumerate(reader.pages):
        raw = page.extract_text() or ""
        page_lines = [norm(re.sub(r"\s+", " ", l).strip()) for l in raw.splitlines()]
        page_lines = [l for l in page_lines if l]
        if sum(len(l) for l in page_lines) > 80:
            text_pages += 1
        lines.extend((i + 1, l) for l in page_lines)
    meta = {
        "sha256": hashlib.sha256(data).hexdigest(),
        "pageCount": len(reader.pages),
        "textPages": text_pages,
        "isScanned": text_pages < len(reader.pages) * 0.8,
    }
    return lines, meta


def drop_running_lines(lines: list[tuple[int, str]], page_count: int) -> list[tuple[int, str]]:
    """Remove running headers/footers: short lines repeated on many pages."""
    per_page = Counter()
    seen = set()
    for page, s in lines:
        if (page, s) not in seen and len(s) < 80:
            seen.add((page, s))
            per_page[s] += 1
    running = {s for s, c in per_page.items() if c >= max(5, page_count * 0.3)}
    return [(p, s) for p, s in lines if s not in running and not is_noise(s)]


_LIST_START = re.compile(r"^([-–•·]|\d{1,2}\s*[-).]|[a-zأ-ي]\s*[-)])\s*", re.I)


def join_body(body: list[str]) -> str:
    out = ""
    for s in body:
        if not out:
            out = s
        elif _LIST_START.match(s) or out.endswith((":", "؛", ";")):
            out += "\n" + s
        else:
            out += " " + s
    return out.strip()


def extract(slug: str, lang: str) -> dict:
    cfg = json.loads((LAWS_DIR / f"{slug}.json").read_text(encoding="utf-8"))
    src = cfg["sources"][lang]
    pdf_path = ROOT / src["file"]
    lines, meta = (read_pages_pypdf if src.get("reader") == "pypdf" else read_pages)(pdf_path, lang)
    lines = heal_split_headers(lines, src["articleWords"], lang)
    lines = drop_running_lines(lines, meta["pageCount"])
    lines = [(p, s) for p, s in lines if p >= src.get("startPage", 1)]

    hdr = header_regex(src["articleWords"], lang)
    struct_pats = structure_regex(src["structure"], lang)
    order = [lvl for lvl, _ in src["structure"]]
    any_ref = re.compile(rf"^(?:{'|'.join(re.escape(w) for w in src['articleWords'] + ['الفصل', 'المادة'])})\s*\d+", re.I)

    nodes: list[dict] = []
    open_nodes: dict[str, dict] = {}  # level -> node currently open
    articles: list[dict] = []
    cur: dict | None = None

    def current_node_key():
        for lvl in reversed(order):
            if lvl in open_nodes:
                return open_nodes[lvl]["key"]
        return None

    pending_struct: dict | None = None
    for page, s in lines:
        m = hdr.match(s)
        if m:
            number, nsort, ssort = parse_header(m, lang)
            # Footnote numbers glued to the article number: "المادة 19314" is
            # article 193 with footnote 14. Only when the config asks for it,
            # and only when the glued number starts with the expected next one.
            prev = articles[-1] if articles else None  # cur is None right after a heading
            if src.get("footnoteDigits") and prev is not None and ssort == 0:
                nxt = str(prev["numberSort"] + 1)
                if nsort != prev["numberSort"] + 1 and str(nsort).startswith(nxt) and 0 < len(str(nsort)) - len(nxt) <= 2:
                    number, nsort = nxt, int(nxt)
            # "... مع مراعاة أحكام" / "المادة 317" / "بعده." : a reference that
            # happens to start a line. The sentence before it is unfinished
            # and the number is not the next one, so it stays in the body.
            if (cur is not None and cur["body"]
                    and not re.search(r"[.:؛;!?؟]\s*$", cur["body"][-1])
                    and not (nsort == cur["numberSort"] + 1 or (nsort == cur["numberSort"] and ssort > cur["suffixSort"]))):
                cur["body"].append(s)
                cur["pageEnd"] = page
                continue
            cur = {
                "number": number, "numberSort": nsort, "suffixSort": ssort,
                "position": len(articles) + 1, "nodeKey": current_node_key(),
                "pageStart": page, "pageEnd": page, "body": [], "flags": [],
            }
            articles.append(cur)
            pending_struct = None
            continue
        level = next((lvl for lvl, pat in struct_pats if pat.match(s)), None)
        if level:
            parent = None
            for lvl in reversed(order[: order.index(level)]):
                if lvl in open_nodes:
                    parent = open_nodes[lvl]["key"]
                    break
            node = {"key": f"n{len(nodes) + 1}", "parentKey": parent, "level": level,
                    "heading": s, "position": len(nodes) + 1, "page": page}
            nodes.append(node)
            open_nodes[level] = node
            for deeper in order[order.index(level) + 1:]:
                open_nodes.pop(deeper, None)
            pending_struct = node if s.endswith(":") else None
            cur = None  # text after a heading never belongs to the previous article
            continue
        if pending_struct is not None:
            pending_struct["heading"] += " " + s
            pending_struct = None
            continue
        if cur is None:
            continue
        if any_ref.match(s):
            cur["flags"].append("possible_missed_header")
        cur["body"].append(s)
        cur["pageEnd"] = page

    # ── Per-article checks ──
    seen: Counter = Counter(a["number"] for a in articles)
    prev = None
    for a in articles:
        a["rawText"] = join_body(a.pop("body"))
        a["text"] = a["rawText"]
        t = a["text"]
        if len(t) < 40:
            a["flags"].append("short_text")
        if seen[a["number"]] > 1:
            a["flags"].append("duplicate_number")
        if prev is not None and a["suffixSort"] == 0 and a["numberSort"] != prev + 1:
            a["flags"].append("number_jump")
        if a["suffixSort"] == 0:
            prev = a["numberSort"]
        if re.match(r"^[،,.;:)\]]", t):
            a["flags"].append("starts_with_punctuation")
        if lang == "ar":
            if re.search(r"[A-Za-z]{3,}", t):
                a["flags"].append("latin_in_arabic")
            if re.search(r"[ﭐ-﷿ﹰ-﻿]", t) or "اال" in t:
                a["flags"].append("broken_letters")
        if re.search(r"(?<![\d./-])\d{4,}(?![\d./-])", t) and not re.search(r"\b(19|20)\d\d\b", t):
            a["flags"].append("long_number")
        a["flags"] = sorted(set(a["flags"]))

    numbers = {a["numberSort"] for a in articles if a["suffixSort"] == 0}
    top = max(numbers) if numbers else 0
    report = {
        "articles": len(articles),
        "expected": cfg.get("expectedArticles"),
        "missingNumbers": [n for n in range(1, top + 1) if n not in numbers],
        "duplicateNumbers": sorted(n for n, c in seen.items() if c > 1),
        "flagged": sum(1 for a in articles if a["flags"]),
        "flagCounts": dict(Counter(f for a in articles for f in a["flags"])),
        "structureNodes": len(nodes),
    }

    law = {k: cfg[k] for k in ("slug", "legacyCode", "kind", "number", "titleAr", "titleFr", "titleEn", "domain", "dahirRef", "boRef") if k in cfg}
    return {
        "schema": 1,
        "law": law,
        "version": cfg["version"],
        "language": lang,
        "source": {
            "file": src["file"], "officialUrl": src.get("officialUrl"), "kind": src.get("kind", "other"),
            "title": src.get("title"), **meta,
            "extractedAt": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
            "extractorVersion": EXTRACTOR_VERSION,
        },
        "report": report,
        "structure": nodes,
        "articles": articles,
    }


# ── Guarded AI repair (Arabic letter order and stray spaces only) ─────────────

# Sonnet 5.5 matched Opus 5.5 on 20/20 test articles at ~0.25 cent each (11 Dec 2026).
AI_MODEL = "claude-sonnet-5-5"
AI_PROMPT = """You repair Arabic text extracted from an official Moroccan law PDF.
The PDF's text layer has two known defects:
1. The lam-alef ligature is stored with its letters swapped: "الوالية" should be "الولاية", "أعاله" should be "أعلاه", "الطالق" should be "الطلاق", "إال" should be "إلا".
2. Spaces are missing or added inside words: "عل ى" should be "على", "المح كمة" should be "المحكمة".

Fix only these two defects. Do not change, add, remove or reorder any other letter, digit or punctuation mark, even if you think the original has a mistake. Reply with the repaired text only, nothing else.

Text:
"""


def _guard_key(s: str) -> list[str]:
    """Spaces ignored; every other character stays in place, except that each
    run of lam/alef letters may be reordered (the ligature defect)."""
    runs = re.findall(r"[لاأإآ]+|[^لاأإآ]+", re.sub(r"\s+", "", s))
    return ["".join(sorted(r)) if r[0] in "لاأإآ" else r for r in runs]


def _word_changes(before: str, after: str) -> list[list[str]]:
    import difflib
    a, b = before.split(), after.split()
    out = []
    for op, i1, i2, j1, j2 in difflib.SequenceMatcher(a=a, b=b, autojunk=False).get_opcodes():
        if op != "equal":
            out.append([" ".join(a[i1:i2]), " ".join(b[j1:j2])])
    return out


_AR_RUN = re.compile(r"[ء-ي]+")


LEARNED_FILE = TOOL_DIR / "learned_fixes.json"


def load_learned() -> tuple[dict[str, set[str]], set[str]]:
    if not LEARNED_FILE.exists():
        return {}, set()
    data = json.loads(LEARNED_FILE.read_text(encoding="utf-8"))
    return {b: set(f) for b, f in data["fixes"].items()}, set(data["keptAsIs"])


def learned_mapping(fixes: dict[str, set[str]], kept_as_is: set[str]) -> dict[str, str]:
    """A word is fixed only if every fix seen for it agrees and the AI never
    left it unchanged anywhere, in any law."""
    return {b: next(iter(f)) for b, f in fixes.items() if len(f) == 1 and b not in kept_as_is}


def learned_repair(doc: dict) -> int:
    """Apply word fixes the AI already made (guarded) to the articles the AI
    has not seen. Evidence is pooled across all laws in learned_fixes.json,
    so every paid fix helps every law. Free and offline."""
    fixes, kept_as_is = load_learned()
    done = [a for a in doc["articles"] if a.get("aiDone")]
    for a in done:
        for before, after in a.get("aiChanges", []):
            b, f = _AR_RUN.findall(before), _AR_RUN.findall(after)
            if len(b) == 1 and len(f) == 1 and b[0] != f[0]:
                fixes.setdefault(b[0], set()).add(f[0])
        kept_as_is.update(_AR_RUN.findall(a["text"]))
    LEARNED_FILE.write_text(json.dumps(
        {"fixes": {b: sorted(f) for b, f in sorted(fixes.items())}, "keptAsIs": sorted(kept_as_is)},
        ensure_ascii=False, indent=0), encoding="utf-8")
    mapping = learned_mapping(fixes, kept_as_is)

    changed = 0
    for a in doc["articles"]:
        if a.get("aiDone"):
            continue
        new = _AR_RUN.sub(lambda m: mapping.get(m.group(0), m.group(0)), a["text"])
        if new != a["text"] and _guard_key(new) == _guard_key(a["text"]):
            a.setdefault("aiChanges", []).extend(_word_changes(a["text"], new))
            a["text"] = new
            changed += 1
    # Headings have the same PDF defects as article text.
    for n in doc.get("structure", []):
        new = _AR_RUN.sub(lambda m: mapping.get(m.group(0), m.group(0)), n["heading"])
        if new != n["heading"] and _guard_key(new) == _guard_key(n["heading"]):
            n.setdefault("aiChanges", []).extend(_word_changes(n["heading"], new))
            n.setdefault("rawHeading", n["heading"])
            n["heading"] = new
    doc["report"]["learnedFixes"] = len(mapping)
    doc["report"]["learnedChanged"] = changed
    return changed


def ai_fix_text(client, text: str, model: str) -> tuple[str | None, str]:
    """One guarded repair. Returns (fixed text or None, outcome)."""
    resp = client.messages.create(
        model=model, max_tokens=16000,
        output_config={"effort": "low"},
        messages=[{"role": "user", "content": AI_PROMPT + text}],
    )
    if resp.stop_reason != "end_turn":
        return None, "not_finished"
    fixed = "".join(b.text for b in resp.content if b.type == "text").strip()
    if _guard_key(fixed) != _guard_key(text):
        return None, "rejected"
    return fixed, "ok"


PRICES = {"claude-sonnet-5-5": (2.0, 10.0), "claude-opus-5-5": (4.0, 20.0), "claude-haiku-5-5": (0.10, 0.50)}  # $/MTok


def ai_repair(doc: dict, limit: int | None = None, workers: int = 6, model: str = AI_MODEL,
              budget: float | None = None) -> None:
    """budget: stop starting new calls once this many dollars are spent (estimate
    from token usage; calls already running may add a few cents' fraction)."""
    import concurrent.futures
    import threading
    import anthropic
    from dotenv import load_dotenv
    load_dotenv(TOOL_DIR / ".env")
    client = anthropic.Anthropic()
    todo = [a for a in doc["articles"] if not a.get("aiDone")]
    arts = todo[:limit] if limit else todo
    stop = threading.Event()
    lock = threading.Lock()
    price_in, price_out = PRICES.get(model, (5.0, 25.0))
    spent = [0.0]

    def one(a: dict) -> None:
        if stop.is_set():
            return
        if budget is not None and spent[0] >= budget:
            if not stop.is_set():
                print(f"[AI] budget ${budget:.2f} reached, stopping")
            stop.set()
            return
        try:
            extra = {"thinking": {"type": "between_tools"}} if model == "claude-sonnet-5-5" else {}
            resp = client.messages.create(
                model=model, max_tokens=16000,
                output_config={"effort": "low"},
                messages=[{"role": "user", "content": AI_PROMPT + a["text"]}],
                **extra,  # thinking off on Sonnet 5.5: same quality here, half the cost
            )
        except (anthropic.AuthenticationError, anthropic.PermissionDeniedError, anthropic.BadRequestError) as e:
            # No credit, bad key, or the like: every other call would fail too.
            if not stop.is_set():
                print(f"[AI] stopping: {e}")
            stop.set()
            return
        with lock:
            spent[0] += (resp.usage.input_tokens * price_in + resp.usage.output_tokens * price_out) / 1e6
        a["aiDone"] = True
        if resp.stop_reason != "end_turn":
            a["flags"] = sorted(set(a["flags"]) | {"ai_not_finished"})
            return
        fixed = "".join(b.text for b in resp.content if b.type == "text").strip()
        if _guard_key(fixed) != _guard_key(a["text"]):
            a["flags"] = sorted(set(a["flags"]) | {"ai_fix_rejected"})
            return
        changes = _word_changes(a["text"], fixed)
        if changes:
            a["text"] = fixed
            a["aiChanges"] = changes  # shown to reviewers word by word

    done = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=workers) as ex:
        for f in concurrent.futures.as_completed([ex.submit(one, a) for a in arts]):
            try:
                f.result()
            except anthropic.APIError as e:
                print(f"[AI] error: {e}")
            done += 1
            if done % 25 == 0:
                print(f"[AI] {done}/{len(arts)}")
    models = set(filter(None, (doc["source"].get("aiModel") or "").split(", "))) | {model}
    doc["source"]["aiModel"] = ", ".join(sorted(models))
    print(f"[AI] spent about ${spent[0]:.3f}")
    doc["report"]["aiCostUsd"] = round(doc["report"].get("aiCostUsd", 0) + spent[0], 4)
    doc["report"]["aiDone"] = sum(1 for a in doc["articles"] if a.get("aiDone"))
    doc["report"]["aiChanged"] = sum(1 for a in doc["articles"] if a.get("aiChanges"))
    doc["report"]["aiRejected"] = sum(1 for a in doc["articles"] if "ai_fix_rejected" in a["flags"])


def ai_repair_headings(doc: dict, model: str = AI_MODEL) -> None:
    """All headings of a law in one guarded call (they are short)."""
    import anthropic
    from dotenv import load_dotenv
    load_dotenv(TOOL_DIR / ".env")
    todo = [n for n in doc.get("structure", []) if not n.get("aiDone")]
    if not todo:
        return
    extra = {"thinking": {"type": "between_tools"}} if model == "claude-sonnet-5-5" else {}
    resp = anthropic.Anthropic().messages.create(
        model=model, max_tokens=8000, output_config={"effort": "low"},
        messages=[{"role": "user", "content": AI_PROMPT.replace("Text:", "Text (one heading per line; keep exactly one output line per input line):")
                   + "\n".join(n["heading"] for n in todo)}],
        **extra,
    )
    price_in, price_out = PRICES.get(model, (5.0, 25.0))
    cost = (resp.usage.input_tokens * price_in + resp.usage.output_tokens * price_out) / 1e6
    lines = "".join(b.text for b in resp.content if b.type == "text").strip().split("\n")
    if resp.stop_reason != "end_turn" or len(lines) != len(todo):
        print(f"[AI] headings: unusable reply ({len(lines)} lines for {len(todo)}), nothing changed")
        return
    changed = 0
    for n, fixed in zip(todo, lines):
        fixed = fixed.strip()
        n["aiDone"] = True
        if _guard_key(fixed) != _guard_key(n["heading"]):
            n["aiRejected"] = True
            continue
        ch = _word_changes(n["heading"], fixed)
        if ch:
            n.setdefault("aiChanges", []).extend(ch)
            n.setdefault("rawHeading", n["heading"])
            n["heading"] = fixed
            changed += 1
    doc["report"]["aiCostUsd"] = round(doc["report"].get("aiCostUsd", 0) + cost, 4)
    print(f"[AI] headings: {changed} of {len(todo)} corrected, about ${cost:.4f}")


def main() -> None:
    sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="AI-Mizan law extraction pipeline v2")
    sub = ap.add_subparsers(dest="cmd", required=True)
    ex = sub.add_parser("extract", help="extract one law in one language to JSON")
    ex.add_argument("slug")
    ex.add_argument("--lang", required=True, choices=["ar", "fr"])
    ex.add_argument("--ai", action="store_true", help="Arabic only: guarded AI repair of letter order and spaces")
    ex.add_argument("--ai-limit", type=int, help="repair only the first N articles (for testing)")
    ex.add_argument("--force", action="store_true", help="overwrite an existing draft (it may hold paid AI repairs)")
    rp = sub.add_parser("repair", help="continue the letter repair on an existing Arabic draft")
    rp.add_argument("draft", type=Path)
    rp.add_argument("--ai", action="store_true", help="also send articles the AI has not seen yet")
    rp.add_argument("--ai-limit", type=int)
    for p in (ex, rp):
        p.add_argument("--model", default=AI_MODEL, help=f"Claude model for --ai (default {AI_MODEL})")
        p.add_argument("--budget", type=float, default=1.0, help="stop the AI after about this many dollars (default 1)")
    args = ap.parse_args()

    if args.ai:
        # Paid AI only on a version someone confirmed is the latest official one,
        # recently: an outdated text would have to be redone from scratch.
        slug = args.slug if args.cmd == "extract" else json.loads(args.draft.read_text(encoding="utf-8"))["law"]["slug"]
        checked = json.loads((LAWS_DIR / f"{slug}.json").read_text(encoding="utf-8"))["version"].get("checkedLatestOn")
        import datetime
        if not checked or (datetime.date.today() - datetime.date.fromisoformat(checked)).days > 30:
            sys.exit(f"--ai refused: set version.checkedLatestOn in laws/{slug}.json after confirming "
                     f"(within the last 30 days) that this PDF is the latest official version.")

    if args.cmd == "repair":
        result = json.loads(args.draft.read_text(encoding="utf-8"))
        learned_repair(result)  # free fixes first, so the AI sees less
        if args.ai:
            ai_repair(result, limit=args.ai_limit, model=args.model, budget=args.budget)
            ai_repair_headings(result, model=args.model)
            learned_repair(result)
        out = args.draft.resolve()
    else:
        result = extract(args.slug, args.lang)
        if args.lang == "ar":
            if args.ai:
                ai_repair(result, limit=args.ai_limit, model=args.model, budget=args.budget)
            learned_repair(result)
        out = OUT_DIR / args.slug / result["version"]["label"] / f"{args.lang}.json"
        if out.exists() and not args.force:
            # A draft may hold paid AI repairs: never replace it silently.
            out = out.with_name(f"{args.lang}.new.json")
            print(f"A draft already exists: writing {out.name} instead (use --force to overwrite).")
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(result, ensure_ascii=False, indent=1), encoding="utf-8")

    r = result["report"]
    print(f"Wrote {out.relative_to(ROOT)}")
    print(f"PDF: {result['source']['pageCount']} pages, text layer on {result['source']['textPages']}"
          f"{' (looks scanned: needs OCR)' if result['source']['isScanned'] else ''}")
    print(f"Articles: {r['articles']} (expected {r['expected']}), structure nodes: {r['structureNodes']}")
    print(f"Missing numbers: {r['missingNumbers'][:40]}{' ...' if len(r['missingNumbers']) > 40 else ''}")
    print(f"Duplicates: {r['duplicateNumbers']}")
    print(f"Flagged: {r['flagged']}  {r['flagCounts']}")
    if "aiChanged" in r:
        print(f"AI repair: {r.get('aiDone', '?')} articles seen by the AI, {r['aiChanged']} corrected in total, "
              f"{r['aiRejected']} rejected by the guard")
    if "learnedFixes" in r:
        print(f"Learned fixes: {r['learnedFixes']} words, applied to {r['learnedChanged']} articles the AI has not seen")


if __name__ == "__main__":
    main()
