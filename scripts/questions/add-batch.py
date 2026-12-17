"""
Add a batch of new questions to the catalog and the 8 text files.

Usage: python3 -I scripts/questions/add-batch.py <batch.json>

The batch is a JSON list of:
  {"id": "q-...", "c": "<category>", "m": <minAge>, "fa": [<follow-up ages>],
   "nl": {"t": "...", "y": "..." (optional), "f": ["...", ...]}, "en": {...}, ... (all 8 languages)}

Checks: unique ids, every language present, follow-ups aligned with "fa".
New catalog lines go at the end of the regular questions (before the holidays).
"""
import json, sys, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
LANGS = ["nl", "en", "de", "fr", "es", "it", "pt", "tr"]
CATS = ["gratitude", "feelings", "dreams", "family", "imagination", "values", "memories",
        "future", "humor", "dilemmas", "favorites", "knowing", "world", "statements"]

batch = json.loads(pathlib.Path(sys.argv[1]).read_text(encoding="utf-8"))
catalog_p = ROOT / "src/content/questions/catalog.ts"
catalog = catalog_p.read_text(encoding="utf-8")
existing = set(re.findall(r"id: '([^']+)'", catalog))

seen = set()
for q in batch:
    assert q["id"].startswith("q-") and q["id"] not in existing and q["id"] not in seen, f"id: {q['id']}"
    seen.add(q["id"])
    assert q["c"] in CATS, q["id"]
    # tests/ages.test.mts: ages are capped at 12, and every question needs two follow-ups by age 12.
    assert q["m"] <= 12 and len(q["fa"]) >= 2 and all(a <= 12 for a in q["fa"]), (q["id"], "ages must be <= 12")
    for l in LANGS:
        w = q[l]
        assert w["t"].strip(), (q["id"], l)
        assert len(w.get("f", [])) == len(q["fa"]), (q["id"], l, "follow-ups")
        assert ("y" in w) == ("y" in q["nl"]), (q["id"], l, "young wording in every language or none")

# Near-duplicates: compare the English wording of every new question with all others.
def words(t):
    return {w for w in re.findall(r"[a-z']+", t.lower()) if len(w) > 3}
en_text = (ROOT / "src/content/questions/text/en.ts").read_text(encoding="utf-8")
known = {m[0]: m[1] for m in re.findall(r"'(q-[^']+)': \{ t: \"((?:[^\"\\\\]|\\\\.)*)\"", en_text)}
for q in batch:
    a = words(q["en"]["t"])
    for other, t in list(known.items()):
        b = words(t)
        if a and b and len(a & b) / len(a | b) >= 0.6:
            print(f"WARNING near-duplicate: {q['id']} ~ {other}: {q['en']['t']!r} / {t!r}")
    known[q["id"]] = q["en"]["t"]
if "--check" in sys.argv:
    sys.exit(0)

lines = []
for q in batch:
    lines.append(f"  {{ id: '{q['id']}', category: '{q['c']}', minAge: {q['m']}, followUps: [{', '.join(map(str, q['fa']))}] }},")
marker = "\n  // Holidays (asked around the holiday that refers to them)"
assert marker in catalog
catalog = catalog.replace(marker, "\n" + "\n".join(lines) + "\n" + marker, 1)
catalog_p.write_text(catalog, encoding="utf-8")

s = lambda x: json.dumps(x, ensure_ascii=False)
for l in LANGS:
    p = ROOT / f"src/content/questions/text/{l}.ts"
    text = p.read_text(encoding="utf-8")
    end = text.rstrip().rfind("};")
    out = []
    for q in batch:
        w = q[l]
        parts = [f"t: {s(w['t'])}"] + ([f"y: {s(w['y'])}"] if "y" in w else [])
        line = f"  {s(q['id']).replace(chr(34), chr(39))}: {{ {', '.join(parts)}"
        if w.get("f"):
            line += f",\n    f: [{', '.join(s(f) for f in w['f'])}] }},"
        else:
            line += " },"
        out.append(line)
    text = text[:end].rstrip() + "\n\n" + "\n".join(out) + "\n};\n"
    p.write_text(text, encoding="utf-8")

print(f"added {len(batch)} questions")
