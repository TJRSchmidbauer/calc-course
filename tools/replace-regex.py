#!/usr/bin/env python3
"""Replace REGEXTEST/REGEXREPLACE (Microsoft 365 only) in downloads/xlsx with portable functions.

ODS originals are not touched. Run after tools/repair-gridcraft.py.
One accepted difference: text inside quotes is no longer removed first, so an operator
directly followed by a digit inside quotes (">=5") now counts as a typed number.
"""
from pathlib import Path
from zipfile import ZipFile
from lxml import etree
import re

root = Path(__file__).resolve().parents[1]
Q = '"'

def sub(x, old, new):
    return f'SUBSTITUTE({x},"{old}","{new}")'

def typed_number(ref, allow_zero):
    x = sub(sub(f"_xlfn.FORMULATEXT({ref})", " ", ""), "$", "")
    if allow_zero:  # a lone 0 argument, e.g. VLOOKUP(...,0), is fine
        for d in "();":
            x = sub(x, d, ",")
        x = sub(sub(x, ",0,", ",,"), ",0,", ",,")
    for d in "=+-*/^(,;&<>":
        if not (allow_zero and d in "(;"):
            x = sub(x, d, "#")
    for d in "123456789":
        x = sub(x, d, "0")
    return f'ISNUMBER(FIND("#0",{x}))'

def only_numbers(ref):  # no letter at all: no cell reference, no function
    t = f"_xlfn.FORMULATEXT({ref})"
    return f"EXACT(LOWER({t}),UPPER({t}))"

def uses_column_b(ref):
    x = sub(f"UPPER(_xlfn.FORMULATEXT({ref}))", "$", "")
    for d in "123456789":
        x = sub(x, d, "0")
    return f'ISNUMBER(FIND("B0",{x}))'

def end_of_call(f, open_paren):
    depth, quoted = 0, False
    for i in range(open_paren, len(f)):
        c = f[i]
        if c == Q:
            quoted = not quoted
        elif not quoted:
            depth += (c == "(") - (c == ")")
            if depth == 0:
                return i
    raise ValueError("unbalanced: " + f)

def convert(f, helper=None):
    """helper(predicate) -> cell reference, used when the formula would exceed Excel's limit."""
    while (m := re.search(r"_xlfn\.REGEXTEST\(", f)):
        end = end_of_call(f, m.end() - 1)
        call = f[m.start():end + 1]
        ref = re.search(r"_xlfn\.FORMULATEXT\(([^()]+)\)", call).group(1)
        if call.endswith('"[0-9]")'):
            new = typed_number(ref, "$1$2" in call)
        elif r'"^[=][0-9.,+*/()^ \-]+$"' in call:
            new = only_numbers(ref)
        elif r'"\$?B\$?[0-9]"' in call:
            new = uses_column_b(ref)
        else:
            raise ValueError("unknown pattern: " + call)
        f = f[:m.start()] + (helper(new) if helper else new) + f[end + 1:]
    return f

S = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"
FIRST_HELPER = 52  # column AZ, far outside every task sheet

def letters(n):
    out = ""
    while n:
        n, rest = divmod(n - 1, 26)
        out = chr(65 + rest) + out
    return out

# Criteria such as "<3.5" only work with an English locale; "<"&3.5 works everywhere.
DECIMAL_CRITERION = re.compile(r'"(<=|>=|<>|<|>|=)(-?\d+\.\d+)"')

def fix_criteria(tree):
    count = 0
    for f in tree.iter(S + "f"):
        if f.text and "COUNTIF" in f.text:
            new, n = DECIMAL_CRITERION.subn(r'"\1"&\2', f.text)
            if n and f.text.startswith("COUNTIF("):
                f.text, count = new, count + n
    return count

# The old guard rejected this sample solution; its stored results have to follow the corrected formulas.
STALE_RESULTS = {"k9-05-wenn-grenzen-mehr-wochenlohn-LOESUNG.xlsx":
                 {**{f"I{row}": "✔ richtig" for row in range(6, 12)}, "A15": "✔ Lohnabrechnung fertig!"}}

def fix_results(tree, expected):
    count = 0
    for c in tree.iter(S + "c"):
        text = expected.get(c.get("r"))
        if text is None or c.find(S + "f") is None:
            continue
        v = c.find(S + "v")
        if v is None:
            v = etree.SubElement(c, S + "v")
        if v.text != text or c.get("t") != "str":
            v.text = text
            c.set("t", "str")
            count += 1
    return count

def fix_sheet(tree):
    count, widest = 0, 0
    for row in tree.iter(S + "row"):
        helpers = {}
        def helper(predicate):
            if predicate not in helpers:
                helpers[predicate] = letters(FIRST_HELPER + len(helpers)) + row.get("r")
            return helpers[predicate]
        for cell in list(row):
            f = cell.find(S + "f")
            if f is None or not f.text or "REGEXTEST" not in f.text:
                continue
            new = convert(f.text)
            if len(new) > 8000:
                new = convert(f.text, helper)
            assert len(new) <= 8192, cell.get("r")
            f.text = new
            count += 1
        for predicate, ref in helpers.items():
            c = etree.SubElement(row, S + "c", r=ref, t="b")
            etree.SubElement(c, S + "f").text = f"IFERROR({predicate},FALSE)"
            etree.SubElement(c, S + "v").text = "0"
        if helpers:
            row.attrib.pop("spans", None)
            widest = max(widest, len(helpers))
    if widest:
        cols = tree.find(S + "cols")
        assert cols is not None and all(int(c.get("max")) < FIRST_HELPER for c in cols), "column layout"
        etree.SubElement(cols, S + "col", min=str(FIRST_HELPER), max=str(FIRST_HELPER + widest - 1),
                         width="9", customWidth="1", hidden="1")
    return count

if __name__ == "__main__":
    files = cells = 0
    for p in sorted((root / "downloads/xlsx").glob("*.xlsx")):
        tmp, n = p.with_suffix(".tmp"), 0
        with ZipFile(p) as z, ZipFile(tmp, "w") as out:
            for info in z.infolist():
                data = z.read(info.filename)
                if info.filename.startswith("xl/worksheets/") and info.filename.endswith(".xml"):
                    tree = etree.fromstring(data, etree.XMLParser(resolve_entities=False, no_network=True))
                    changed = fix_sheet(tree) + fix_criteria(tree)
                    if info.filename == "xl/worksheets/sheet1.xml":
                        changed += fix_results(tree, STALE_RESULTS.get(p.name, {}))
                    if changed:
                        n += changed
                        data = etree.tostring(tree, encoding="UTF-8", xml_declaration=True)
                out.writestr(info, data)
        if n:
            tmp.replace(p); files += 1; cells += n
        else:
            tmp.unlink()
    print(f"{files} Dateien, {cells} Zellen angepasst")
