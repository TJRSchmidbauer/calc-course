#!/usr/bin/env python3
"""Turn explanation sentences that were stored as formulas into plain text (ODS and XLSX)."""
from pathlib import Path
from zipfile import ZipFile
from lxml import etree

root = Path(__file__).resolve().parents[1]
# (start of the broken formula, lower case) -> text
NOTES = {
    "zählenwenn(": "=ZÄHLENWENN(Bereich; Kriterium)  zählt, wie oft das Kriterium passt.",
    "summewenn(bereich": "=SUMMEWENN(Bereich; Kriterium; Summenbereich)  zählt nur passende Beträge zusammen.",
    "sverweis(suchwert": "=SVERWEIS(Suchwert; Liste; Spalte; 0)",
    "heute() gibt": "=HEUTE() gibt das heutige Datum. Tage bis zu einem Termin: =B5-HEUTE()",
    "links(": "=LINKS(A5;1) → erster Buchstabe  ·  =RECHTS(A5;3) → die letzten 3",
    "klein(": "=KLEIN(…) → alles klein  ·  =GROSS(…) → alles groß  ·  =LÄNGE(A5) → Anzahl Zeichen",
    "wechseln(text": '=WECHSELN(Text; "ü"; "ue")  ersetzt Zeichen – praktisch für E-Mail-Adressen.',
    "zufallsbereich(1": "=ZUFALLSBEREICH(1; 6)  würfelt eine ganze Zahl von 1 bis 6.",
    "wenn(zufallszahl()": '=WENN(ZUFALLSZAHL()<0,5; "Kopf"; "Zahl")',
    "wennfehler(formel": '=WENNFEHLER(Formel; "Ersatz") – klappt die Formel, kommt ihr Ergebnis.',
    "zufallszahl()  gibt": "=ZUFALLSZAHL()  gibt eine Kommazahl zwischen 0 und 1 – praktisch für Münzwürfe:",
}
T = "{urn:oasis:names:tc:opendocument:xmlns:table:1.0}"
O = "{urn:oasis:names:tc:opendocument:xmlns:office:1.0}"
X = "{urn:oasis:names:tc:opendocument:xmlns:text:1.0}"
C = "{urn:org:documentfoundation:names:experimental:calc:xmlns:calcext:1.0}"
S = "{http://schemas.openxmlformats.org/spreadsheetml/2006/main}"

def note(formula):
    f = formula.lower().removeprefix("of:").removeprefix("=")
    if "  " not in f and "→" not in f and "–" not in f and not f.startswith(("sverweis(suchwert", "heute() gibt", "wenn(zufallszahl")):
        return None
    return next((text for start, text in NOTES.items() if f.startswith(start)), None)

def fix_ods(tree):
    n = 0
    for c in tree.iter(T + "table-cell"):
        text = note(c.get(T + "formula", ""))
        if not text:
            continue
        for a in (T + "formula", O + "string-value", O + "value"):
            c.attrib.pop(a, None)
        c.set(O + "value-type", "string"); c.set(C + "value-type", "string")
        for child in list(c):
            if child.tag == X + "p":
                c.remove(child)
        etree.SubElement(c, X + "p").text = text
        n += 1
    return n

def fix_xlsx(tree):
    n = 0
    for c in tree.iter(S + "c"):
        f = c.find(S + "f")
        text = note(f.text or "") if f is not None else None
        if not text:
            continue
        for child in list(c):
            c.remove(child)
        c.set("t", "inlineStr")
        etree.SubElement(etree.SubElement(c, S + "is"), S + "t").text = text
        n += 1
    return n

total = 0
for p in sorted((root / "downloads").glob("*.ods")) + sorted((root / "downloads/xlsx").glob("*.xlsx")):
    tmp, n = p.with_suffix(".tmp"), 0
    with ZipFile(p) as z, ZipFile(tmp, "w") as out:
        for info in z.infolist():
            data = z.read(info.filename)
            sheet = info.filename.startswith("xl/worksheets/") and info.filename.endswith(".xml")
            if sheet or info.filename == "content.xml":
                tree = etree.fromstring(data, etree.XMLParser(resolve_entities=False, no_network=True))
                changed = fix_xlsx(tree) if sheet else fix_ods(tree)
                if changed:
                    n += changed
                    data = etree.tostring(tree, encoding="UTF-8", xml_declaration=True)
            out.writestr(info, data)
    if n:
        tmp.replace(p); total += n; print(p.name, n)
    else:
        tmp.unlink()
print(total, "Zellen")
