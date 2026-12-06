#!/usr/bin/env python3
"""Targeted compatibility fix; never rewrite worksheets or remove arbitrary extensions."""
from pathlib import Path
from zipfile import ZipFile
from lxml import etree
import json
root = Path(__file__).resolve().parents[1]
guid = "{7626C862-2A13-11E5-B345-FEFF819CDC9F}"
ns = {"s": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
report = []
for p in sorted((root / "downloads/xlsx").glob("*.xlsx")):
    with ZipFile(p) as z:
        old = z.read("xl/workbook.xml")
        tree = etree.fromstring(old, parser=etree.XMLParser(resolve_entities=False, no_network=True))
        removed = []
        for ext in tree.xpath("./s:extLst/s:ext", namespaces=ns):
            if ext.get("uri", "").upper() == guid:
                removed.append(etree.tostring(ext, encoding="unicode"))
                parent = ext.getparent()
                parent.remove(ext)
                if len(parent) == 0:
                    parent.getparent().remove(parent)
        if not removed:
            continue
        temp = p.with_suffix(".tmp")
        with ZipFile(temp, "w") as out:
            for info in z.infolist():
                data = etree.tostring(tree, encoding="UTF-8", xml_declaration=True) if info.filename == "xl/workbook.xml" else z.read(info.filename)
                out.writestr(info, data)
    with ZipFile(p) as before, ZipFile(temp) as after:
        assert before.namelist() == after.namelist()
        assert all(before.read(n) == after.read(n) for n in before.namelist() if n != "xl/workbook.xml")
        assert after.testzip() is None
    temp.replace(p)
    report.append({"file": p.name, "removed": removed})
(root / "downloads/compatibility-cleanup.json").write_text(json.dumps(report, indent=2, ensure_ascii=False))
print(f"{len(report)} Arbeitsmappen: bekannte nicht unterstützte Workbook-Erweiterung entfernt.")
