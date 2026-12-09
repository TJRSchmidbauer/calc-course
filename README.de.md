# TKS Lernwerkstatt

**Tabellenkalkulations-Lernwerkstatt**

[English version](README.md) · [Lernwerkstatt starten](https://tjrschmidbauer.github.io/tks-course/) · [Tabelleneditor öffnen](https://tjrschmidbauer.github.io/tks-course/werkstatt.html)

Freier, interaktiver Lernpfad zur Tabellenkalkulation mit [GridCraft](https://github.com/storytold/gridcraft) von ArtCraft für die Jahrgangsstufen 5–12 am bayerischen Gymnasium. Die Lernwerkstatt verbindet die didaktischen Materialien von Herr Seibert mit einem integrierten, lokal gehosteten WebAssembly-Tabelleneditor und dem Erscheinungsbild von schmidbauer.io.

## Schnellstart für Lehrkräfte

[Für Lehrkräfte (Übersicht, Prüfstatus, PDFs)](https://tjrschmidbauer.github.io/tks-course/lehrkraefte.html) · [Anleitung für Lehrkräfte](docs/LEHRKRAEFTE.md) · [GridCraft aktualisieren](docs/UPDATE.md) · [Physik-Kurvenlabor Q12](https://tjrschmidbauer.github.io/tks-course/extra/12-physik-regression.html)

![Startseite mit Jahrgangsregistern](docs/screenshots/startseite.png)

Jahrgang auswählen, Lernlektion öffnen, Fachaufgabe bearbeiten. ODS-Originale bleiben für LibreOffice verfügbar; die Browserfassung verwendet XLSX. Die Q12 enthält lineare Regression und ein Physik-Kurvenlabor mit sechs Modellen.

![Physik-Kurvenlabor](docs/screenshots/physik-kurvenlabor.png)

Die Bilder werden aus der laufenden Seite erzeugt; bis zum erfolgreichen Screenshot-Workflow können sie fehlen.

## Lernkonzept

Alle 19 Fachaufgaben enthalten Lernziele, Vorwissen, Arbeitszeit, Modellannahmen, gestufte Hilfen, Startformeln, Selbstkontrolle und Transfer. Konstruierte Daten werden ausdrücklich von Realmessungen unterschieden.

[Übersichten und Schnellstart](docs/infografiken/README.md)

## Deutsche Formelsprache

Der integrierte Editor startet mit deutscher Formelsyntax: `=SUMME(A1:A5)`, `=WENN(A1>0;1;0)`, `=20+0,3*A2`. Die Arbeitsmappen behalten intern die standardisierte XLSX-Syntax; die ODS-Originale behalten ihre Formeln. Der Patch deckt rund 80 Funktionszuordnungen ab; Zahlen- und Datumsanzeige sowie seltene Funktionen sind nicht vollständig lokalisiert.

## Funktionen

- 25 ursprüngliche Lernmodule, 2 neue Regressionslektionen und 19 fachbezogene Aufgaben.
- Interaktive Mini-Tabellen, Quizfragen, Spiele, Selbstkontrolle und mehrsprachige Lernhilfen.
- 174 konvertierte XLSX-Übungs- und Lösungsdateien; die Originaldateien bleiben erhalten.
- Aufgaben direkt im eingebetteten GridCraft-Editor öffnen, bearbeiten, zurücksetzen und herunterladen.
- Statisches Hosting über GitHub Pages; für die Kursübungen ist kein Benutzerkonto erforderlich.

## Projektstruktur

| Pfad | Inhalt |
|---|---|
| `index.html` | Kursübersicht |
| `k8/`, `k9/`, `extra/` | Lernmodule |
| `werkstatt.html` | Integrierte Arbeitsfläche |
| `downloads/xlsx/` | Konvertierte Arbeitsmappen |
| `downloads/` | Originalmaterial und Dateimanifest |
| `editor/` | GridCraft-Webversion |
| `assets/` | Kurslogik, Sprachhilfen und Gestaltung |
| `tools/` | Konvertierung und Vorbereitung |
| `.github/workflows/` | Automatisierte Materialerstellung |

## Lokal starten

Repository herunterladen und im Stammordner ausführen:

```bash
python3 -m http.server 8765
```

Danach http://localhost:8765 öffnen. Die bereitgestellte GridCraft-Version ist v0.20.0 mit einem deutschen Formelpatch. Der Workflow „Prepare course materials“ erzeugt Arbeitsmappen, ohne die lokalisierte Version zu überschreiben.

## Entwicklungsstand

174 Arbeitsmappen wurden mit GridCraft v0.20.0 geöffnet. Im ersten Engine-Test stimmten 2.361 von 2.587 vergleichbaren Formelzellen überein; 226 wichen ab, 945 volatile Formelzellen wurden separat erfasst. Der [Engine-Test vom 6. Dezember 2026](https://github.com/TJRSchmidbauer/tks-course/actions/runs/47693181175) meldet nach den Korrekturen 2.585 von 2.585 vergleichbaren Formelzellen ohne Abweichung. Zwei irrtümliche Formelzellen wurden zu Text; nach fachlicher Prüfung wurden fehlerhafte Referenzwerte korrigiert. Die ursprünglichen ODS-Dateien bleiben unverändert. Der [deutsche Editor-Build](https://github.com/TJRSchmidbauer/tks-course/actions/runs/47703183899) und der [TKS-Integrationstest](https://github.com/TJRSchmidbauer/tks-course/actions/runs/47705511337) waren erfolgreich: 52 Prüfungen einschließlich deutscher Formeln, Speichern, Download, Fortsetzen, Zurücksetzen, aller 19 Fachmodule und repräsentativer Arbeitsmappen aller 25 ursprünglichen Lektionen. Die vollständige praktische Prüfung sämtlicher Kontrollformeln, Diagramme und Endgeräte steht weiterhin aus. Lokale Speicherung ist implementiert, aber kein Ersatz für Dateisicherungen.

## KI-Transparenz

KI-Hinweis: Bei der Erstellung und Weiterentwicklung der Lernmaterialien und der Programmierung wurde künstliche Intelligenz eingesetzt (Claude von Anthropic und ChatGPT von OpenAI). KI-unterstützte Inhalte können Fehler enthalten. Aufgaben, Lösungen und Berechnungen sollten vor dem Unterrichtseinsatz fachlich geprüft werden. Für die Nutzung der Lernwerkstatt ist kein KI-Dienst erforderlich.

## Herkunft und Lizenz

- Originalkurs: Herr Seibert, [calc.herrseibert.de](https://calc.herrseibert.de/) · [Originalrepository](https://github.com/baumlaube/calc-course). Original erstellt mit Claude von Anthropic.
- Bearbeitung: Tobias Schmidbauer, [schmidbauer.io](https://schmidbauer.io/), Dezember 2026. Änderungen: Gestaltung, Navigation, Kursname, Dateikonvertierung und Integration des Tabelleneditors.
- Lernmaterial und dessen Bearbeitung: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de), siehe [LICENSE](LICENSE).
- Der separat eingebundene GridCraft-Editor behält seine eigenen MIT-/Apache-2.0-Lizenzhinweise und Attributionen im Editorverzeichnis.
- Eigenständige Bearbeitung, keine offizielle Kooperation oder Empfehlung durch den Originalautor oder ArtCraft.
