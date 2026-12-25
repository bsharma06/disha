"""List everything a reviewer must check in one Disha roadmap.

Usage (from the repo root):
    python -I .claude/skills/review-roadmap/scripts/facts.py <slug>

Prints Markdown: the map, every node's English and Hindi text with its
source and resources, number mismatches between the two languages, editor
to-dos, the FAQs, rule hints, and the list of URLs to open. It reads files
only and changes nothing.
"""
import json
import re
import sys
from pathlib import Path

# Ordinals ("3rd", "5th") are skipped: Hindi usually writes them as words (तीसरे, पाँचवें).
NUM = re.compile(r"\d[\d,]*(?:\.\d+)?(?!\d|st\b|nd\b|rd\b|th\b|वें|वीं|वाँ)")
YEAR_OR_VACANCY = re.compile(r"\b(19|20)\d\d\b|vacanc|रिक्त", re.I)


def split_front(text):
    m = re.match(r"---\n(.*?)\n---\n?(.*)", text, re.S)
    return (m.group(1), m.group(2).strip()) if m else ("", text.strip())


def front_fields(front):
    """Pull title, provenance and resources from the known frontmatter shape."""
    def unq(v):
        v = v.strip()
        return v[1:-1] if len(v) > 1 and v[0] == v[-1] and v[0] in "\"'" else v

    title = next((unq(l.split(":", 1)[1]) for l in front.splitlines() if l.startswith("title:")), "")
    src = re.search(r"^\s+source:\s*(\S+)", front, re.M)
    ver = re.search(r"^\s+verified_on:\s*(.+)$", front, re.M)
    resources, cur = [], None
    for line in front.splitlines():
        s = line.strip()
        if s.startswith("- title:"):
            cur = {"title": unq(s.split(":", 1)[1])}
            resources.append(cur)
        elif cur is not None and re.match(r"(url|type|access|provider|language):", s):
            k, v = s.split(":", 1)
            cur[k] = unq(v)
        elif not line.startswith(" "):
            cur = None
    return title, (src.group(1) if src else None), (ver.group(1).strip() if ver else None), resources


def numbers(text):
    return {n.replace(",", "") for n in NUM.findall(text)}


def faq_items(path):
    if not path.exists():
        return []
    items, cur = [], None
    for line in path.read_text(encoding="utf-8").splitlines():
        if line.startswith("- q:"):
            cur = {"q": line[4:].strip().strip('"'), "a": []}
            items.append(cur)
        elif cur is not None and line.startswith("    "):
            cur["a"].append(line.strip())
    return [(i["q"], " ".join(i["a"])) for i in items]


def main(slug):
    root = Path("content/roadmaps") / slug
    if not root.is_dir():
        sys.exit(f"No roadmap folder: {root}")
    g = json.loads((root / "graph.json").read_text(encoding="utf-8"))
    out, urls = [], {}

    def note_url(u, why):
        if u:
            urls.setdefault(u, []).append(why)

    out.append(f"# Review sheet: {slug}\n")
    out.append(f"- kind: {g.get('kind')}  exam_cycle: {g.get('exam_cycle')}")
    for loc, t in (g.get("title") or {}).items():
        hint = "  <- RULE: year or vacancy in title" if YEAR_OR_VACANCY.search(t) else ""
        out.append(f"- title[{loc}]: {t}{hint}")
    for loc, t in (g.get("summary") or {}).items():
        hint = "  <- RULE: year or vacancy in summary" if YEAR_OR_VACANCY.search(t) else ""
        out.append(f"- summary[{loc}]: {t}{hint}")
    if g.get("exam_cycle"):
        out.append(f"- exam-cycle file: content/exams/{g['exam_cycle'].replace(':', '/')}.yaml (check it too)")

    out.append("\n## Map\n")
    for n in g["nodes"]:
        out.append(f"- {n['id']} {n['slug']} ({n['type']}, {n.get('route', 'recommended')}) badges={n.get('badges', [])}")
    out.append("- edges: " + ", ".join(f"{e['from']}->{e['to']}" for e in g["edges"]))

    out.append("\n## Nodes\n")
    for n in g["nodes"]:
        fname = f"{n['slug']}@{n['id']}.md"
        en_p, hi_p = root / "nodes/en" / fname, root / "nodes/hi" / fname
        out.append(f"### {n['id']} {n['slug']} ({n['type']})\n")
        if not en_p.exists():
            out.append("**MISSING English file**\n")
            continue
        ef, eb = split_front(en_p.read_text(encoding="utf-8"))
        et, src, ver, res = front_fields(ef)
        out.append(f"- source: {src or '(none: navigation node, or a gap if this node states facts)'}  verified_on: {ver}")
        note_url(src, f"{n['id']} source")
        for r in res:
            out.append(f"- resource: [{r.get('type')}/{r.get('access', 'free')}] {r['title']} -> {r.get('url')}")
            note_url(r.get("url"), f"{n['id']} resource '{r['title']}'")
        out.append(f"\n**EN: {et}**\n\n{eb}\n")
        if hi_p.exists():
            hf, hb = split_front(hi_p.read_text(encoding="utf-8"))
            ht = front_fields(hf)[0]
            out.append(f"**HI: {ht}**\n\n{hb}\n")
            only_en = sorted(numbers(et + eb) - numbers(ht + hb))
            only_hi = sorted(numbers(ht + hb) - numbers(et + eb))
            if only_en or only_hi:
                out.append(f"- PARITY HINT: numbers only in EN {only_en}; only in HI {only_hi} (may be words like 'तीसरे'; check)")
        else:
            out.append("- **MISSING Hindi file**")
        if "Editor to-do" in eb:
            out.append("- has editor to-do(s)")
        out.append("")

    for loc in ("en", "hi"):
        items = faq_items(root / "faq" / f"{loc}.yaml")
        out.append(f"\n## FAQ ({loc}, {len(items)})\n")
        for q, a in items:
            out.append(f"- Q: {q}\n  A: {a}")

    out.append("\n## URLs to open\n")
    for u, why in urls.items():
        out.append(f"- {u}  ({'; '.join(why)})")
    print("\n".join(out))


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    sys.stdout.reconfigure(encoding="utf-8")
    main(sys.argv[1])
