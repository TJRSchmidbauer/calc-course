#!/usr/bin/env python3
"""Regenerate the grade-specific index cards from the authoritative course registry."""
import argparse
import json
import re
from pathlib import Path
from html import escape

ROOT = Path(__file__).resolve().parents[1]
def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if generated cards are stale")
    args = parser.parse_args()
    data = json.loads((ROOT / "assets/kursstruktur.json").read_text())
    entries = data["entries"]
    modules = {m["id"]: m for m in json.loads((ROOT / "assets/lehrplan-module.json").read_text())}
    assert len({e["id"] for e in entries}) == len(entries), "Duplicate stable ID"
    assert len({e["number"] for e in entries}) == len(entries), "Duplicate lesson number"
    assert {e["module"] for e in entries if e["kind"] == "fachaufgabe"} == set(modules), "Missing module"
    for grade in range(5,13):
        group = [e for e in entries if e["grade"] == grade]
        assert group and [e["number"] for e in group] == [f"{grade}.{i+1}" for i in range(len(group))], f"Numbering grade {grade}"
    for e in entries:
        assert re.fullmatch(r"j(?:[5-9]|1[012])-[a-z0-9-]+", e["id"]) and e["id"].startswith(f"j{e['grade']}-")
        if e["kind"] == "lektion":
            assert re.fullmatch(r"(k8|k9|extra)/[a-z0-9-]+\.html", e["path"]) and (ROOT/e["path"]).is_file(), e
        else:
            assert e["kind"] == "fachaufgabe" and modules[e["module"]]["klasse"] == e["grade"]
            assert modules[e["module"]]["titel"] == e["title"], f"Different module title: {e['id']}"
    def card(e):
        cls = "unit" + (" fachaufgabe" if e["kind"] == "fachaufgabe" else "")
        def esc(x): return escape(str(x), quote=True).replace("&#x27;", "'")
        return (f'<a class="{cls}" data-ico="{esc(e["icon"])}" data-key="{esc(e["id"])}" '
                f'data-grade="{e["grade"]}" data-number="{e["number"]}" href="lernen.html?id={esc(e["id"])}">'
                f'<span class="no">{e["number"]}</span><span><strong>{esc(e["title"])}</strong>'
                f'<small>{esc(e["description"])}</small></span></a>')
    path = ROOT/"index.html"
    old = path.read_text()
    def panel(match):
        source=match[0]
        grade=re.search(r'data-jg="j(\d+)"',source)
        if not grade:
            return source
        group=[e for e in entries if e["grade"] == int(grade[1])]
        start=source.index("<!-- Generated from assets/kursstruktur.json -->")
        end=source.rindex('<p><a href="https://www.lehrplanplus.bayern.de/')
        return source[:start]+'<!-- Generated from assets/kursstruktur.json --><h3>Dein Lernpfad</h3><div class="grid">'+"\n".join(map(card,group))+"</div>"+source[end:]
    new=re.sub(r'<section class="card jg"[^>]*>[\s\S]*?</section>',panel,old)
    assert new.count('data-number="') == len(entries)
    if args.check:
        assert new == old, "Run python3 tools/build-kursstruktur.py and commit index.html"
    else:
        path.write_text(new)
    print(f"{len(entries)} course units, {len(modules)} modules, 8 grades: OK")
if __name__ == "__main__":
    main()
