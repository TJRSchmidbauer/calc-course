# GridCraft aktualisieren

## Aktueller Stand

Die TKS Lernwerkstatt verwendet GridCraft v0.20.0 mit einem lokalen Patch für deutsche Formeleingabe. Der Originaleditor bleibt unter `editor/gridcraft-web-0.20.0/` erhalten. Der geprüfte deutsche Editor liegt unter `editor/gridcraft-web-0.20.0-de/`; das [Manifest](../editor-manifest.json) wählt die aktive Version aus.

- [Quellcode-Patch](../patches/gridcraft-de.py)
- [Erfolgreicher deutscher Build](https://github.com/TJRSchmidbauer/tks-course/actions/runs/47703183899)
- [Erfolgreicher Integrationstest mit 52 Prüfungen](https://github.com/TJRSchmidbauer/tks-course/actions/runs/47705511337)

## Unterrichtsmaterialien aktualisieren

[Prepare course materials](https://github.com/TJRSchmidbauer/tks-course/actions/workflows/prepare-materials.yml) konvertiert und bereinigt die Arbeitsmappen. Die deutsche Editorversion wird dabei nicht durch eine offizielle unlokalisierte Version ersetzt. Danach den Kompatibilitätsbericht kontrollieren.

## Editor aktualisieren

1. Neue Upstream-Version und Lokalisierungsarchitektur prüfen. Falls nötig den Patch und die feste Versionsangabe im [Build-Workflow](../.github/workflows/gridcraft-de.yml) anpassen.
2. Den deutschen Build starten. Parser-, UI-, XLSX- und Browserprüfungen müssen erfolgreich sein.
3. Das fertige Artefakt sichern. Der [Installationsworkflow](../.github/workflows/install-gridcraft-de.yml) ist absichtlich auf den bereits geprüften Build, Artefakt-ID und SHA-256 festgelegt. Für eine neue Version diese Angaben und den Zielpfad bewusst aktualisieren, nicht ungeprüft das neueste Artefakt wählen.
4. Integrationstest ausführen. Erst nach Erfolg werden Editor und Manifest gemeinsam auf main übernommen.
5. GitHub Pages separat kontrollieren; Commits durch den GitHub-Actions-Token lösen unter Umständen keinen weiteren Pages-Build aus. Bei Bedarf Pages erneut bereitstellen.
6. [Documentation screenshots](https://github.com/TJRSchmidbauer/tks-course/actions/workflows/documentation.yml) ausführen und die Bilder kontrollieren.

## Rückfalloption

Bei Problemen den vorherigen funktionierenden Manifeststand wiederherstellen (kein Force-Push). Die Editorverzeichnisse und ODS-Originale bleiben erhalten. Lokale Arbeitsstände vor einem Wechsel als XLSX sichern. Die ältere offizielle Editorversion erwartet englische Formelsyntax.

Die derzeitige Lokalisierung umfasst rund 80 Funktionszuordnungen und deutsche Formeltrennzeichen. Sie ersetzt nicht die vollständige Lokalisierung sämtlicher Zahlenformate, Datumsformate, Fehlermeldungen und Sonderfunktionen.
