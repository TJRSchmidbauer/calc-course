# GridCraft aktualisieren

1. Vor dem Update den aktuellen Commit und die Version in [editor-manifest.json](../editor-manifest.json) notieren.
2. [Actions → Prepare course materials](https://github.com/TJRSchmidbauer/calc-course/actions/workflows/prepare-materials.yml) öffnen, „Run workflow“, Branch main auswählen. Nur bei aktivierter Option `update_gridcraft` lädt der Workflow die aktuelle offizielle Webversion, prüft die Prüfsumme, konvertiert ODS-Originale und bereinigt die Browserfassungen. Das Update erfolgt direkt auf main; daher nicht unmittelbar vor Unterrichtsbeginn starten.
3. Im Laufprotokoll prüfen, ob der Commit tatsächlich gepusht wurde. Ein erfolgreicher Aufbereitungsworkflow ist noch kein Beleg für richtige Formelergebnisse.
4. [GridCraft compatibility audit](https://github.com/TJRSchmidbauer/calc-course/actions/workflows/check-gridcraft.yml) wird nach erfolgreicher Materialaufbereitung automatisch gestartet; bei Bedarf manuell auf main starten. Bericht auf Abweichungen und nicht geprüfte volatile Formeln kontrollieren. Bei Fehlern nicht als vollständig kompatibel freigeben.
5. [Documentation screenshots](https://github.com/TJRSchmidbauer/calc-course/actions/workflows/documentation.yml) starten. Dieser Workflow erzeugt echte Browserbilder aus dem lokalen Repository, ohne externe Ressourcen zu laden.
6. GitHub Pages separat kontrollieren; falls die automatische Veröffentlichung nicht ausgelöst wurde, die Pages-Bereitstellung erneut anstoßen. Übungen, korrekte und falsche Eingaben, Speichern und Wiederöffnen, Diagramme und Touchbedienung prüfen.
7. Bei Problemen die betroffenen generierten Dateien und das Editor-Manifest auf den vorherigen funktionierenden Stand zurücksetzen (kein Force-Push). ODS-Originale bleiben erhalten.

Die Screenshots der Lernwerkstatt stehen nach erfolgreichem Dokumentationsworkflow in [screenshots/](screenshots/). GitHub-Schaltflächen sind oben mit ihren tatsächlichen Namen und direkten Links beschrieben; es werden keine erfundenen GitHub-Screenshots verwendet.
