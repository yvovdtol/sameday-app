"""
Remove questions that were added in a batch but not yet released.

Usage: python3 -I scripts/questions/remove-new.py <id> [<id> ...]

Never use this for a question that has been released: families' answers are linked to its id.
"""
import sys, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parents[2]
for qid in sys.argv[1:]:
    p = ROOT / "src/content/questions/catalog.ts"
    s = p.read_text(encoding="utf-8")
    s2 = re.sub(r"\n  \{ id: '" + re.escape(qid) + r"',[^\n]*", "", s)
    assert s2 != s, qid
    p.write_text(s2, encoding="utf-8")
    for l in ["nl", "en", "de", "fr", "es", "it", "pt", "tr"]:
        p = ROOT / f"src/content/questions/text/{l}.ts"
        s = p.read_text(encoding="utf-8")
        s2 = re.sub(r"\n  '" + re.escape(qid) + r"': \{[^\n]*(\n    f: [^\n]*)?", "", s)
        assert s2 != s, (qid, l)
        p.write_text(s2, encoding="utf-8")
    print("removed", qid)
