#!/usr/bin/env python3
"""Create XLSX and ODS downloads for the subject tasks and the extra pages 13-16.

Source for the subject tasks is assets/lehrplan-module.json. Needs openpyxl and LibreOffice.
Run again after changing a task.
"""
from pathlib import Path
import json, re, subprocess, tempfile
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

root = Path(__file__).resolve().parents[1]
out = root / "downloads/fach"
HEAD = (Font(bold=True, color="FFFFFF"), PatternFill("solid", fgColor="2E2A28"))
INPUT = PatternFill("solid", fgColor="FBE1D2")

def value(text):
    if re.fullmatch(r"-?\d+(?:,\d+)?", text):
        return float(text.replace(",", ".")) if "," in text else int(text)
    return text or None

def workbook(rows, formulas, title, task):
    wb = Workbook()
    ws = wb.active
    ws.title = "Aufgabe"
    for i, row in enumerate(rows, 1):
        for j, v in enumerate(row, 1):
            c = ws.cell(i, j, value(v) if i > 1 else (v or None))
            if i == 1 and v:
                c.font, c.fill = HEAD
            elif v == "":
                c.fill = INPUT
    for ref, formula in formulas.items():
        ws[ref] = formula
        ws[ref].fill = PatternFill()
    for letter in "ABCDEFGHIJ":
        ws.column_dimensions[letter].width = 23
    info = wb.create_sheet("Auftrag")
    info.column_dimensions["A"].width = 95
    lines = [title] + task + ["TKS Lernwerkstatt · Tobias Schmidbauer · CC BY-SA 4.0"]
    for i, line in enumerate(lines, 1):
        info.cell(i, 1, line).alignment = Alignment(wrap_text=True, vertical="top")
    info["A1"].font = Font(bold=True, size=14)
    return wb

def module_book(m):
    task = [f'{m["fach"]} · Jahrgangsstufe {m["klasse"]} · {m["bezug"]}', m.get("idee", ""), "Auftrag: " + m["auftrag"]]
    task += [f"{i}. {s}" for i, s in enumerate(m.get("schritte", []), 1)]
    task += [f"{label}: {m[key]}" for key, label in (("hinweis", "Hinweis"), ("transfer", "Weiterdenken"), ("beispieltyp", "Zu den Daten")) if m.get(key)]
    rows = [line.split(";") for line in m["daten"].split("\n")]
    return workbook(rows, m.get("formeln", {}), m["titel"], [t for t in task if t])

def extras():
    blank = lambda n: [""] * n
    yield "extra-13-datenfluss", workbook(
        [["Anzahl", "Einzelpreis in €", "Summe", "Rabatt", "Endpreis"], ["12", "9,5"] + blank(3)], {}, "Datenflussdiagramme",
        ["Der Rabatt beträgt 10 % ab einschließlich 100 €.", "Trage in C2, D2 und E2 die Formeln für Summe, Rabatt und Endpreis ein.", "Teste auch genau die Grenze von 100 €."])
    yield "extra-14-diagramme-pruefen", workbook(
        [["Jahr", "Mitglieder"], ["2024", "200"], ["2025", "210"]], {}, "Diagramme prüfen",
        ["Erstelle zwei Säulendiagramme: eines mit der Hochachse ab 0, eines ab 190.", "Welchen Eindruck macht jedes? Um wie viel Prozent ist die Zahl wirklich gestiegen?"])
    yield "extra-15-tabelle-sinnvoll", workbook(
        [["x", "7x + 15"]] + [[str(x), ""] for x in range(60, 80)], {}, "Lohnt sich die Tabelle?",
        ["Berechne in Spalte B den Term 7x + 15.", "Ab welcher Zeile liegt der Wert über 500? Was wäre anders, wenn die Grenze 5000 wäre?"])
    yield "extra-16-punktwolke", workbook(
        [["Tickets", "Preis in €"]] + [[str(n), ""] for n in range(9)], {}, "Punktwolke",
        ["Ein Kinoticket kostet 9 €. Berechne den Preis für 0 bis 8 Tickets.", "Füge ein Punktdiagramm (XY) ein. Warum darf man die Punkte nicht verbinden?"])

out.mkdir(parents=True, exist_ok=True)
for m in json.loads((root / "assets/lehrplan-module.json").read_text(encoding="utf-8")):
    module_book(m).save(out / (m["id"] + ".xlsx"))
for name, wb in extras():
    wb.save(out / (name + ".xlsx"))
files = sorted(out.glob("*.xlsx"))
with tempfile.TemporaryDirectory() as profile:
    subprocess.run(["soffice", "-env:UserInstallation=" + Path(profile).as_uri(), "--headless",
                    "--convert-to", "ods", "--outdir", str(out), *map(str, files)], check=True, stdout=subprocess.DEVNULL)
missing = [f.stem for f in files if not f.with_suffix(".ods").is_file()]
assert not missing, missing
print(f"{len(files)} Aufgaben als XLSX und ODS")
