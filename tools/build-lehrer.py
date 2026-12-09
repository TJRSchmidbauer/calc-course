#!/usr/bin/env python3
"""Lehrerfassung (PDF) je Fachaufgabe, Gesamt-PDF und Lektionsdaten für lehrkraefte.html.

Quellen: assets/lehrplan-module.json, assets/pruefstatus.json, index.html, k8/ k9/ extra/.
Schreibt:  downloads/lehrer/<id>.pdf, downloads/lehrer/lehrerfassung-alle.pdf, assets/lehrer-daten.json
Benötigt: reportlab, fonttools, brotli. Neu ausführen, wenn Aufgaben oder Prüfstatus sich ändern.
"""
import json, re, tempfile
from html import escape, unescape
from pathlib import Path
from fontTools.ttLib import TTFont
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont as RLFont
from reportlab.platypus import (BaseDocTemplate, Frame, KeepTogether, PageBreak, PageTemplate,
                                Paragraph, Spacer, Table, TableStyle)

root = Path(__file__).resolve().parents[1]
out = root / "downloads/lehrer"
APRICOT, BRICK, COAL, CREAM, LINK = (colors.HexColor(c) for c in ("#F6B48F", "#E8836B", "#2E2A28", "#FBF4EC", "#A0502C"))
SITE = "https://tjrschmidbauer.github.io/tks-course/"

# ---------- Schriften (aus den eingebundenen woff2, Ersatz für seltene Zeichen: DejaVu Sans) ----------
tmp = Path(tempfile.mkdtemp())
def ttf(name):
    font = TTFont(root / "assets/fonts" / f"{name}.woff2"); font.flavor = None
    path = tmp / f"{name}.ttf"; font.save(path); return path, set(font.getBestCmap())
reg_path, covered = ttf("atkinson-hyperlegible-latin-400-normal")
bold_path, _ = ttf("atkinson-hyperlegible-latin-700-normal")
head_path, head_cov = ttf("space-grotesk-latin-500-normal")
for name, path in (("Atk", reg_path), ("Atk-B", bold_path), ("Head", head_path)):
    pdfmetrics.registerFont(RLFont(name, str(path)))
dejavu = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
pdfmetrics.registerFont(RLFont("DV", dejavu))
dv_cov = set(TTFont(dejavu).getBestCmap())
pdfmetrics.registerFontFamily("Atk", normal="Atk", bold="Atk-B", italic="Atk", boldItalic="Atk-B")
missing = set()

def rich(text, cover=None):
    """Escape and switch to DejaVu for characters the brand font lacks."""
    cover = cover or covered
    parts, fallback = [], False
    for ch in str(text):
        use_dv = ord(ch) not in cover and ord(ch) > 32
        if use_dv and ord(ch) not in dv_cov:
            missing.add(ch); use_dv = False
        if use_dv != fallback:
            parts.append('</font>' if fallback else '<font name="DV">'); fallback = use_dv
        parts.append(escape(ch))
    if fallback: parts.append('</font>')
    return "".join(parts)

base = ParagraphStyle("b", fontName="Atk", fontSize=10, leading=14.5, textColor=COAL, alignment=TA_LEFT)
S = {
    "p": base,
    "small": ParagraphStyle("s", parent=base, fontSize=8.5, leading=11.5, textColor=colors.HexColor("#5b524c")),
    "kicker": ParagraphStyle("k", parent=base, fontSize=9, textColor=LINK, spaceAfter=2),
    "h1": ParagraphStyle("h1", parent=base, fontName="Head", fontSize=21, leading=25, spaceAfter=4),
    "h2": ParagraphStyle("h2", parent=base, fontName="Head", fontSize=12.5, leading=16, spaceBefore=11, spaceAfter=3),
    "li": ParagraphStyle("li", parent=base, leftIndent=14, bulletIndent=0, spaceAfter=2),
    "cell": ParagraphStyle("c", parent=base, fontSize=8.5, leading=11),
    "cellh": ParagraphStyle("ch", parent=base, fontName="Atk-B", fontSize=8.5, leading=11, textColor=colors.white),
}
P = lambda text, style="p": Paragraph(rich(text), S[style])
def H(text): return Paragraph(rich(text), S["h2"])

# ---------- Daten ----------
modules = json.loads((root / "assets/lehrplan-module.json").read_text(encoding="utf-8"))
status = json.loads((root / "assets/pruefstatus.json").read_text(encoding="utf-8"))["eintraege"]

def status_text(key):
    s = status.get(key, {"status": "entwurf"})
    if s["status"] == "geprueft":
        y, m, d = s["datum"].split("-")
        return f'Fachlich geprüft von {s["von"]} am {d}.{m}.{y}'
    return "Entwurf – fachlich noch nicht geprüft"

def title_of(path):
    text = (root / path).read_text(encoding="utf-8")
    h1 = re.search(r"<h1[^>]*>(.*?)</h1>", text, re.S)
    lead = re.search(r'<p class="lead">(.*?)</p>', text, re.S)
    clean = lambda s: unescape(re.sub(r"<[^>]+>", "", s)).strip() if s else ""
    return clean(h1 and h1.group(1)), clean(lead and lead.group(1))

def story(m):
    flow = [P(f'{m["fach"]} · Jahrgangsstufe {m["klasse"]} · {m["bezug"]}', "kicker"), P(m["titel"], "h1"),
            P(f'Lehrerfassung · ca. {m["dauer"]} Minuten · {status_text(m["id"])}', "small"),
            P(f'Lehrplanbezug: {m["quelle"]}', "small")]
    for key, label in (("lernziel", "Lernziel"), ("vorwissen", "Vorwissen"), ("idee", "Idee")):
        if m.get(key): flow += [H(label), P(m[key])]
    flow += [H("Auftrag an die Schülerinnen und Schüler"), P(m["auftrag"])]
    if m.get("schritte"):
        flow += [H("Schritte")] + [Paragraph(rich(s), S["li"], bulletText=f"{i}.") for i, s in enumerate(m["schritte"], 1)]
    rows = [r.split(";") for r in m["daten"].split("\n")]
    table = Table([[Paragraph(rich(c), S["cellh" if i == 0 else "cell"]) for c in r] for i, r in enumerate(rows)], repeatRows=1)
    table.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, 0), COAL), ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#D9C9BD")),
                               ("VALIGN", (0, 0), (-1, -1), "TOP"), ("TOPPADDING", (0, 0), (-1, -1), 3), ("BOTTOMPADDING", (0, 0), (-1, -1), 3)]))
    given = "; ".join(f"{k} {v}" for k, v in (m.get("formeln") or {}).items())
    flow += [H("Beispieldaten"), table]
    if given: flow += [Spacer(1, 3), P(f"Vorgegebene Formeln: {given}", "small")]
    if m.get("beispieltyp"): flow.append(P(m["beispieltyp"], "small"))
    box = Table([[Paragraph(rich(m["loesung"]), S["p"])]], colWidths=[174 * mm])
    box.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), CREAM), ("BOX", (0, 0), (-1, -1), 1, APRICOT),
                             ("LEFTPADDING", (0, 0), (-1, -1), 8), ("RIGHTPADDING", (0, 0), (-1, -1), 8),
                             ("TOPPADDING", (0, 0), (-1, -1), 6), ("BOTTOMPADDING", (0, 0), (-1, -1), 6)]))
    flow += [KeepTogether([H("Erwartungshorizont"), box])]
    for key, label in (("hinweis", "Hinweis"), ("typische_fehler", "Typische Fehler"), ("transfer", "Weiterdenken")):
        if m.get(key): flow += [H(label), P(m[key])]
    if m.get("lektionen"):
        flow.append(H("Vorbereitende Lektionen"))
        flow += [Paragraph(rich(f"{title_of(p)[0]} ({p})"), S["li"], bulletText="•") for p in m["lektionen"]]
    flow += [H("Dateien"), P(f'Im Browser: {SITE}werkstatt.html?mint={m["id"]}<br/>Zum Herunterladen: {SITE}downloads/fach/{m["id"]}.xlsx (Excel) und .ods (LibreOffice)')]
    return flow

def footer(canvas, doc):
    canvas.saveState(); canvas.setFont("Atk", 7.5); canvas.setFillColor(colors.HexColor("#5b524c"))
    canvas.drawString(18 * mm, 10 * mm, "TKS Lernwerkstatt · Tobias Schmidbauer · schmidbauer.io · CC BY-SA 4.0 · Verstehen. Bauen. Teilen.")
    canvas.drawRightString(A4[0] - 18 * mm, 10 * mm, f"Seite {doc.page}")
    canvas.setFillColor(APRICOT); canvas.rect(0, A4[1] - 3 * mm, A4[0], 3 * mm, stroke=0, fill=1); canvas.restoreState()

def build(path, flow, title):
    doc = BaseDocTemplate(str(path), pagesize=A4, leftMargin=18 * mm, rightMargin=18 * mm, topMargin=16 * mm, bottomMargin=18 * mm,
                          title=title, author="Tobias Schmidbauer", subject="TKS Lernwerkstatt · CC BY-SA 4.0")
    doc.addPageTemplates([PageTemplate(id="p", frames=[Frame(doc.leftMargin, doc.bottomMargin, doc.width, doc.height, id="f")], onPage=footer)])
    doc.build(flow)

out.mkdir(parents=True, exist_ok=True)
for m in modules:
    build(out / f'{m["id"]}.pdf', story(m), f'{m["titel"]} – Lehrerfassung')

# Gesamtdokument mit Inhaltsverzeichnis
order = sorted(modules, key=lambda m: (m["klasse"], m["fach"], m["titel"]))
toc = [P("TKS Lernwerkstatt", "kicker"), P("Lehrerfassung aller Fachaufgaben", "h1"),
       P("Je Aufgabe: Lernziel, Auftrag, Schritte, Beispieldaten, Erwartungshorizont, typische Fehler und Prüfstatus. Die Beispieldaten sind erfundene Übungswerte.", "small"), Spacer(1, 8)]
for m in order:
    toc.append(Paragraph(rich(f'<b>{m["fach"]} {m["klasse"]}</b> · {m["titel"]} – {status_text(m["id"])}').replace("&lt;b&gt;", "<b>").replace("&lt;/b&gt;", "</b>"), S["li"], bulletText="•"))
allflow = toc
for m in order:
    allflow += [PageBreak()] + story(m)
build(out / "lehrerfassung-alle.pdf", allflow, "TKS Lernwerkstatt – Lehrerfassung aller Fachaufgaben")

# ---------- Lektionsdaten für die Übersicht ----------
index = (root / "index.html").read_text(encoding="utf-8")
grades = {}
for section in re.finditer(r'<section class="card jg"[^>]*id="jg-j(\d+)".*?</section>', index, re.S):
    for href in re.findall(r'href="((?:k8|k9|extra)/[^"#?]+\.html)', section.group(0)):
        grades.setdefault(href, set()).add(int(section.group(1)))
lessons = []
for path in sorted(p.relative_to(root).as_posix() for d in ("k8", "k9", "extra") for p in (root / d).glob("*.html")):
    title, lead = title_of(path)
    lessons.append({"pfad": path, "titel": title, "jahrgaenge": sorted(grades.get(path, []))})
(root / "assets/lehrer-daten.json").write_text(json.dumps({"lektionen": lessons}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
print(f"{len(modules)} Lehrerfassungen + Gesamt-PDF, {len(lessons)} Lektionen. Fehlende Zeichen: {sorted(missing) or 'keine'}")
