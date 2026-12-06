#!/usr/bin/env python3
"""Run the actual GridCraft CLI against every workbook, retain diagnostics."""
import json, subprocess, shutil, sys, re
from pathlib import Path
from openpyxl import load_workbook
root=Path(__file__).resolve().parents[1]
cli=shutil.which("gridcraft-cli")
if not cli:
    raise SystemExit("gridcraft-cli fehlt")
files=sorted((root/"downloads/xlsx").glob("*.xlsx"))
if not files:
    raise SystemExit("Keine Arbeitsmappen gefunden")
release=json.loads((root/"editor-manifest.json").read_text())["release"]
version=subprocess.check_output([cli,"version"],text=True).strip()
if release.lstrip("v") not in version:
    raise SystemExit(f"Versionskonflikt: {release} / {version}")
inventory={}
for p in files:
    wb=load_workbook(p,data_only=False)
    functions={}
    n=0
    for sheet in wb.worksheets:
        for row in sheet.iter_rows():
            for cell in row:
                if cell.data_type=="f":
                    n+=1
                    for fn in re.findall(r"([A-Z_][A-Z0-9_.]*)\s*\(",str(cell.value),re.I):
                        fn=fn.upper()
                        functions[fn]=functions.get(fn,0)+1
    inventory[p.name]={"formulaCells":n,"functions":functions}
    wb.close()
report=root/"compatibility-report"
report.mkdir(exist_ok=True)
(report/"inventory.json").write_text(json.dumps(inventory,indent=2))
run=subprocess.run([cli,"check",str(root/"downloads/xlsx"),"--json","--max-report","10000"],capture_output=True,text=True,timeout=900)
(report/"engine.json").write_text(run.stdout)
(report/"engine.log").write_text(run.stderr)
try:
    result=json.loads(run.stdout)
except ValueError:
    raise SystemExit("GridCraft-Check hat keinen JSON-Bericht erzeugt; siehe Artefakt")
print(json.dumps(result.get("totals",{}),indent=2))
for f in result.get("files",[]):
    for m in f.get("calc",{}).get("mismatches",[]):
        print("MISMATCH:",json.dumps({"file":Path(f["path"]).name,**m},ensure_ascii=False))
print("Hinweis: Kein UI-Test. Zufallsformeln und fehlende Referenzwerte separat prüfen.")
sys.exit(run.returncode)
