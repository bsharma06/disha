"""Write a Disha roadmap (graph.json, EN/HI node files, FAQs) from a Python spec module.

Usage (from the repo root): python -I .claude/skills/draft-roadmap/scripts/mkroadmap.py <spec.py>
The spec defines SLUG, KIND, TITLE, SUMMARY, NODES, EDGES, CONTENT, FAQ_EN, FAQ_HI.
"""
import json, os, sys, runpy

spec = runpy.run_path(sys.argv[1])
slugs = {n[0]: n[1] for n in spec["NODES"]}
missing = [i for i in slugs if i not in spec["CONTENT"]]
unknown = [i for i in spec["CONTENT"] if i not in slugs]
if missing or unknown:
    sys.exit(f"spec error: nodes without CONTENT {missing}, CONTENT for unknown nodes {unknown}")
R = f"content/roadmaps/{spec['SLUG']}"
for d in ("nodes/en", "nodes/hi", "faq"):
    os.makedirs(f"{R}/{d}", exist_ok=True)


def node_line(n):
    i, slug, typ, x, y = n[:5]
    badges = n[5] if len(n) > 5 else []
    route = n[6] if len(n) > 6 else None
    parts = [f'"id": "{i}"', f'"slug": "{slug}"', f'"type": "{typ}"']
    if badges:
        parts.append('"badges": [' + ", ".join(f'"{b}"' for b in badges) + "]")
    if route:
        parts.append(f'"route": "{route}"')
    parts.append(f'"position": {{ "x": {x}, "y": {y} }}')
    return "    { " + ", ".join(parts) + " }"


def edge_line(e):
    extra = f', "route": "{e[2]}"' if len(e) > 2 else ""
    return f'    {{ "from": "{e[0]}", "to": "{e[1]}"{extra} }}'


def block(d):
    return "{\n" + ",\n".join(f'    "{k}": {json.dumps(v, ensure_ascii=False)}' for k, v in d.items()) + "\n  }"


out = (
    "{\n"
    f'  "roadmap": "{spec["SLUG"]}",\n'
    f'  "kind": "{spec["KIND"]}",\n'
    f'  "title": {block(spec["TITLE"])},\n'
    f'  "summary": {block(spec["SUMMARY"])},\n'
    '  "nodes": [\n' + ",\n".join(node_line(n) for n in spec["NODES"]) + "\n  ],\n"
    '  "edges": [\n' + ",\n".join(edge_line(e) for e in spec["EDGES"]) + "\n  ]\n}\n"
)
json.loads(out)
open(f"{R}/graph.json", "w", encoding="utf-8", newline="\n").write(out)



def q(t):
    return json.dumps(t, ensure_ascii=False) if (": " in t or t.startswith(("'", '"'))) else t


for nid, c in spec["CONTENT"].items():
    for loc in ("en", "hi"):
        title, body = c[loc]
        fm = f"---\ntitle: {q(title)}\n"
        if c.get("resources"):
            fm += "resources:\n" + "".join(
                f"  - title: {json.dumps(t, ensure_ascii=False)}\n    url: {u}\n    type: official\n" for t, u in c["resources"]
            )
        if c.get("source") and loc == "en":
            fm += f"provenance:\n  source: {c['source']}\n  verified_on: null\n  verified_by: null\n"
        fm += "---\n"
        open(f"{R}/nodes/{loc}/{slugs[nid]}@{nid}.md", "w", encoding="utf-8", newline="\n").write(fm + body.strip() + "\n")

for loc, key, head in (
    ("en", "FAQ_EN", "# Answers restate only facts already in this roadmap's node files, each of\n# which cites an official source. All are unverified until an editor checks them.\n"),
    ("hi", "FAQ_HI", "# उत्तर सिर्फ़ इस रोडमैप की नोड फ़ाइलों में दिए गए स्रोत-सहित तथ्य दोहराते हैं।\n"),
):
    lines = [head]
    for qq, a in spec[key]:
        lines.append(f"- q: {json.dumps(qq, ensure_ascii=False)}\n  a: |\n    {a.strip()}\n")
    open(f"{R}/faq/{loc}.yaml", "w", encoding="utf-8", newline="\n").write("".join(lines))
print("wrote", R, len(spec["NODES"]), "nodes")
