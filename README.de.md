# GridCraft Lernwerkstatt

[English version](README.md) · [Lernwerkstatt starten](https://tjrschmidbauer.github.io/calc-course/) · [Tabelleneditor öffnen](https://tjrschmidbauer.github.io/calc-course/werkstatt.html)

Freier, interaktiver Lernpfad zur Tabellenkalkulation mit [GridCraft](https://github.com/storytold/gridcraft) von ArtCraft für die Jahrgangsstufen 8 und 9. Die Lernwerkstatt verbindet die didaktischen Materialien von Herr Seibert mit einem integrierten, lokal gehosteten WebAssembly-Tabelleneditor und dem Erscheinungsbild von schmidbauer.io.

## Funktionen

- 25 Lernmodule: 7 Grundlagenmodule, 8 Vertiefungsmodule und 10 Zusatzmodule.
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

Danach http://localhost:8765 öffnen. Die bereitgestellte GridCraft-Version ist v0.20.0. Der Workflow „Prepare course materials“ erzeugt die Arbeitsmappen und lädt die offizielle Webversion mit Prüfsummenprüfung herunter.

## Entwicklungsstand

Die Konvertierung und strukturelle Prüfung aller 174 Arbeitsmappen sowie die Bereitstellung des Editors im Repository sind bestätigt. Die direkte Aufgabenübergabe und Download-Funktion sind implementiert, aber noch nicht vollständig im Browser getestet. Fachliche Prüfung der Kontrollformeln, Anpassung der Funktionssyntax, ursprünglicher Programmabbildungen und Lernvideos sowie dauerhafte lokale Speicherung stehen noch aus.

## KI-Transparenz

KI-Hinweis: Bei der Erstellung und Weiterentwicklung der Lernmaterialien und der Programmierung wurde künstliche Intelligenz eingesetzt (Claude von Anthropic und ChatGPT von OpenAI). KI-unterstützte Inhalte können Fehler enthalten. Aufgaben, Lösungen und Berechnungen sollten vor dem Unterrichtseinsatz fachlich geprüft werden. Für die Nutzung der Lernwerkstatt ist kein KI-Dienst erforderlich.

## Herkunft und Lizenz

- Originalkurs: Herr Seibert, [calc.herrseibert.de](https://calc.herrseibert.de/) · [Originalrepository](https://github.com/baumlaube/calc-course). Original erstellt mit Claude von Anthropic.
- Bearbeitung: Tobias Schmidbauer, [schmidbauer.io](https://schmidbauer.io/), Dezember 2026. Änderungen: Gestaltung, Navigation, Kursname, Dateikonvertierung und Integration des Tabelleneditors.
- Lernmaterial und dessen Bearbeitung: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.de), siehe [LICENSE](LICENSE).
- Der separat eingebundene GridCraft-Editor behält seine eigenen MIT-/Apache-2.0-Lizenzhinweise und Attributionen im Editorverzeichnis.
- Eigenständige Bearbeitung, keine offizielle Kooperation oder Empfehlung durch den Originalautor oder ArtCraft.
