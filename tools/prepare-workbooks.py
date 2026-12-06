#!/usr/bin/env python3
"""Convert original CC BY-SA 4.0 course workbooks without altering originals.
Requires LibreOffice and openpyxl. Run from any directory.
"""
import json
import subprocess
import tempfile
from pathlib import Path
from openpyxl import load_workbook

root = Path(__file__).resolve().parents[1]
src = root / "downloads"
out = src / "xlsx"
out.mkdir(exist_ok=True)
files = sorted(src.glob("*.ods"))
if not files:
    raise SystemExit("Keine ODS-Dateien gefunden")
with tempfile.TemporaryDirectory() as profile, tempfile.TemporaryDirectory() as staging:
    stage = Path(staging)
    for i in range(0, len(files), 20):
        subprocess.run(["soffice", "-env:UserInstallation=" + Path(profile).as_uri(),
                        "--headless", "--convert-to", "xlsx:Calc MS Excel 2007 XML",
                        "--outdir", str(stage), *map(str, files[i:i+20])], check=True)
    names = []
    for source in files:
        p = stage / (source.stem + ".xlsx")
        if not p.is_file():
            raise RuntimeError(f"Konvertierung fehlt: {source.name}")
        wb = load_workbook(p, data_only=False)
        if not wb.sheetnames:
            raise RuntimeError(f"Keine Tabellen: {p.name}")
        wb.close()
        names.append(p.name)
    for name in names:
        (out / name).write_bytes((stage / name).read_bytes())
(src / "xlsx-manifest.json").write_text(json.dumps({"files": names}, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"{len(names)} Dateien konvertiert; fachliche Prüfung der Kontrollformeln erforderlich.")
