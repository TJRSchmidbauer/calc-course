# Didaktische Leitlinien der TKS Lernwerkstatt

Stand: 9. Dezember 2026 · Bearbeitung: Tobias Schmidbauer · CC BY-SA 4.0

## Ausgangspunkt

Die Lernwerkstatt baut auf dem freien Calc-Kurs von [Herrn Seibert](https://github.com/baumlaube/calc-course) auf. Eine besondere Stärke der Vorlage sind die kurzen, nacheinander freigegebenen Registerkarten, unmittelbare Rückmeldungen, MiniCalc-Übungen, Wiederholungen und die abschließende Arbeit an echten Arbeitsmappen. Diese Bedien- und Lernlogik bleibt die Grundlage. Die fachbezogenen Erweiterungen sollen keine zweite Bedienwelt bilden.

## Didaktische Phasen (nur für Lehrkräfte)

| Funktion | Schülergerechte Bezeichnung, Beispiele | Umsetzung |
|---|---|---|
| Aktivierung von Vorwissen | Weißt du noch? | Eine kurze Wiederholung, wenn sie fachlich nötig ist |
| Problemorientierung | Schau dir das an / Worum geht es? | Konkreter Fall, Beobachtung oder Vorhersage |
| Erarbeitung | So geht es / Welche Formel passt? | Kleine Beispiele und nachvollziehbare Interaktion |
| Übung | Probier es aus | Bearbeitbare Beispiele mit erklärender Rückmeldung |
| Lernzielkontrolle | Kurz-Check / Überprüfe dein Ergebnis | Überprüfbare Fragen oder begründete Selbstkontrolle |
| Transfer | Jetzt in GridCraft / Deine Aufgabe | Echte, vorbereitete Arbeitsmappe mit kleinschrittigem Auftrag |
| Sicherung | Merke / Wenn du noch Zeit hast | Merksatz, Vergleich mit Lösung, freiwillige Vertiefung |

Die Begriffe Problemstellung, Erarbeitung, Sicherung und Transfer gehören nicht in die Schülernavigation. Die konkrete Handlung wird benannt. Eine Lektion muss nicht mechanisch alle Phasen enthalten. In Klasse 5 werden kurze, sprachlich einfache Anweisungen bevorzugt; in der Oberstufe sind längere selbstständige Modellierungsphasen angemessen.

## Weniger gleichzeitig zeigen

- Ein Register pro Lernschritt; nur der aktuelle Inhalt ist geöffnet.
- Die ursprünglichen Sperren für interaktive Übungen bleiben bestehen.
- Für neue Kurz-Checks wird das vorhandene Quiz verwendet. Erst bei richtigen Antworten wird der nächste Schritt freigegeben.
- Bei offenen fachlichen Aufgaben ist eine Selbstkontrolle keine automatische Leistungsbewertung. Sie wird ausdrücklich als solche bezeichnet.
- In GridCraft wird jeweils ein konkreter Arbeitsschritt gezeigt. Weitere Hinweise und Lösungen werden bei Bedarf geöffnet.
- Wiederholte Inhalte bleiben dieselben fachlichen Bausteine, erhalten aber je Lernpfad eine eigene Nummer und einen eigenen Fortschrittsstand. Fortschritt bedeutet hier bearbeitete Lernschritte, nicht Noten oder nachgewiesene Kompetenz.
- Aufgaben, Lösungen, Beispieldaten, Differenzierung und Lehrplanbezug werden von Lehrkräften fachlich geprüft. Der bestehende Prüfstatus bleibt maßgeblich; eine technische Umstellung macht einen Entwurf nicht zu einem fachlich geprüften Inhalt.

## Kursstruktur und Pflege

Die zentrale Zuordnung steht in `assets/kursstruktur.json`. Eine Kurseinheit besitzt eine stabile ID (z. B. `j6-prozentrechnung`), eine sichtbare Lernpfadnummer (z. B. 6.4), einen Titel und entweder einen bestehenden Lektionspfad oder eine Modul-ID. Die Reihenfolge wurde zunächst aus den vorhandenen Jahrgangsseiten übernommen; alle 19 Fachmodule sind eingetragen. Die Zuordnung ist keine neue vollständige Lehrplanprüfung.

Nach einer Strukturänderung:
1. `python3 tools/build-kursstruktur.py` ausführen und die erzeugte Startseite committen.
2. `python3 tools/build-kursstruktur.py --check` ausführen.
3. Links, Register, Lernfortschritt und Arbeitsmappenöffnung im Browser prüfen.

Die Originalpfade k8/, k9/, extra/, Übersetzungsschlüssel und Originaldateien bleiben aus Kompatibilitäts- und Lizenzgründen bestehen. Die stabile ID ändert sich bei einer späteren Umnummerierung nicht. Alte, jahrgangsübergreifende Fortschrittsschlüssel werden nicht gelöscht und nicht pauschal als Abschluss neuer Lernpfade gewertet.

## Aufgabenzuweisung ohne Server

Die Lehrkräfte-Seite erzeugt eine URL wie
`lernen.html?id=j6-prozentrechnung`. Der optionale zusätzliche Auftrag wird als URL-Fragment `#auftrag=...` kodiert. Das Fragment gehört nicht zur HTTP-Anfrage; es wird von der lokalen Oberfläche gelesen und als Text (nicht als HTML) dargestellt. Es wird keine Zuweisung an GitHub geschrieben und kein Konto benötigt. Der Link kann jedoch weitergeleitet werden und im Browserverlauf stehen. Keine Namen, Noten oder vertraulichen Angaben eingeben.

Lernfortschritt und aktueller Arbeitsschritt werden in localStorage, gespeicherte Arbeitsmappen in IndexedDB abgelegt. Das bisherige Speicherformat für Arbeitsmappen bleibt kompatibel. Ein Gerätewechsel oder das Löschen von Browserdaten kann lokale Daten entfernen; deshalb Arbeitsmappen rechtzeitig herunterladen. Eine Lehrkraft sieht keine zentrale Schülerübersicht. Abgabe und Rückmeldung erfolgen im vorhandenen schulischen System.

## Stand dieser Umstellung

- Zentrale Jahrgangsidentität, nummerierte Startseite, Links für Lehrkräfte und Schüler.
- Gemeinsame schrittweise Fachaufgaben-Seite für alle 19 Module; einzelne Arbeitsschritte im Arbeitsbereich.
- Register-Nachrüstung für Extra-Lektionen und neue Kurz-Checks für Datenfluss, Diagramme prüfen, Werkzeugeinsatz und Punktdiagramme.
- Bestehende interaktive Regression und Kurvenlabor bleiben erhalten.
- Weiterführend: altersgerechte Differenzierung mehrfach verwendeter Grundlagenlektionen, zusätzliche interaktive Übungsformen und fachliche Abnahme aller neuen Lektionen. Keine neue GridCraft-Kompilierung erforderlich.

## Formelschreibweise und Erkläranimationen (9. Dezember 2026)

Mathematische und physikalische Gleichungen werden auf den Fachaufgabenseiten mit nativem MathML dargestellt. Brüche, Potenzen, Wurzeln und Indizes bleiben semantisch erhalten. Davon getrennt stehen tatsächlich einzugebende Tabellenformeln in Monospace-Schrift; gespeicherte Arbeitsmappen und ihre Formeln werden durch die Darstellung nicht verändert.

Die sieben Fachmodule der Q12 zeigen eine vom Lernenden gesteuerte Modellerklärung in der ersten Registerkarte: Beispieldaten, Modellkurve, Parameteränderung und Abfahren der Kurve, anschließend Residuen und Übertragung auf die Tabellenformel. Die dargestellten Daten sind konstruiert. Die Animationen sind keine Simulation des gesamten physikalischen Versuchsaufbaus, sondern eine Visualisierung des mathematischen Modells. Bei reduzierter Bewegung erfolgt die Darstellung ohne laufende Animation. Die bestehenden Laborseiten und Arbeitsmappen bleiben erhalten.

Die Bedienlogik orientiert sich am Original: Start und Weiter, kurze Texte, eine sichtbare Aktion je Schritt. Die neuen Darstellungen müssen nicht als weiterer Pflichtschritt freigeschaltet werden; vorhandener Lernfortschritt bleibt gültig.

Die vier Zusatzlektionen 13–16 ergänzen die bestehenden Kurz-Checks um veränderbare Beispiele: Datenfluss mit Rabattgrenze, abgeschnittene Diagrammachse, wiederholte Temperaturumrechnung und Vergleich von Kategorien- mit numerischen Achsen. Die bestehenden Schülerregister werden weiterverwendet.

## Fachmodule der Jahrgangsstufen 5–11

Alle zwölf Fachmodule erhalten ein fachlich eigenes, vierstufiges, klickgesteuertes Beispiel im ersten Register: Beobachtung, Rechenidee, Variation und Übertragung auf die Arbeitsmappe. Ein freiwilliger Kurz-Check mit erklärender Rückmeldung schließt die Animation ab. Zufallsexperimente verwenden die vorgegebenen Beispielwerte als Ausgangspunkt und ergänzen lokal erzeugte Zufallswerte. Die Modellanimationen sind idealisiert und keine realen Messungen. Die vorhandenen Lehrplanbezüge und Kennzeichnungen als ergänzende Anwendung bleiben unverändert; eine neue vollständige fachliche Lehrplanabnahme ist damit nicht erfolgt.

## Sprachhilfe (DaZ)

Deutsch bleibt die verbindliche Originalfassung. Lokale Wörterbücher aus der Vorlage werden als ergänzende Klartextübersetzung angezeigt, nicht als Ersatz für HTML oder interaktive Übungen. Die Sprachwahl verzichtet auf Nationalflaggen. Die KI-Übersetzungen sind nicht zuverlässig durch Tobias Schmidbauer sprachlich überprüfbar; Fehler sind möglich. Nicht übersetzte Texte bleiben deutsch. Keine automatische Übersetzung individueller Arbeitsaufträge, keine externe API. Übersetzungen sollen sachlich, altersgerecht und frei von kulturellen Zuschreibungen sein; eine muttersprachliche Prüfung bleibt erforderlich.
