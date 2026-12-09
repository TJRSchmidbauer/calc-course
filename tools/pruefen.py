#!/usr/bin/env python3
"""Fachliche Prüfung eintragen oder zurücknehmen.

  python3 tools/pruefen.py nu5 m6 --von "Tobias Schmidbauer"     # geprüft, Datum = heute
  python3 tools/pruefen.py nu5 --von "Name" --datum 2026-12-10   # festes Datum
  python3 tools/pruefen.py nu5 --entwurf                         # zurück auf Entwurf
  python3 tools/pruefen.py --alle --von "Name"                   # alle Einträge
Danach tools/build-lehrer.py ausführen, damit die PDFs den Stand zeigen.
"""
import argparse, json, datetime
from pathlib import Path

path = Path(__file__).resolve().parents[1] / "assets/pruefstatus.json"
ap = argparse.ArgumentParser()
ap.add_argument("ids", nargs="*")
ap.add_argument("--von")
ap.add_argument("--datum", default=datetime.date.today().isoformat())
ap.add_argument("--entwurf", action="store_true")
ap.add_argument("--alle", action="store_true")
a = ap.parse_args()
data = json.loads(path.read_text(encoding="utf-8"))
ids = list(data["eintraege"]) if a.alle else a.ids
if not ids or not (a.entwurf or a.von):
    ap.error("IDs (oder --alle) und --von bzw. --entwurf angeben")
datetime.date.fromisoformat(a.datum)
for i in ids:
    if i not in data["eintraege"]:
        ap.error("unbekannte ID: " + i)
    data["eintraege"][i] = {"status": "entwurf"} if a.entwurf else {"status": "geprueft", "von": a.von, "datum": a.datum}
path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(len(ids), "Einträge geändert")
