# TKS Lernwerkstatt – Anleitung für Lehrkräfte

[Zur Lernwerkstatt](https://tjrschmidbauer.github.io/tks-course/) · [README](../README.de.md)

## 1. Unterricht vorbereiten

Wähle die Jahrgangsstufe 5–12. Die Kacheln unter „Passende Lernlektionen“ vermitteln Tabellenwerkzeuge, die Fachaufgaben wenden sie an. Prüfe die Aufgabe einschließlich Lösung auf dem tatsächlich verwendeten Schülergerät. Die Fachanwendungen sind teils explizite Lehrplanbezüge, teils ergänzende Unterrichtsvorschläge.

![Startseite und Jahrgangsregister](screenshots/startseite.png)

Die Seite [Für Lehrkräfte](../lehrkraefte.html) zeigt alle Fachaufgaben nach Jahrgangsstufe und Fach, den Lehrplanbezug, die vorbereitenden Lektionen und den Prüfstatus. Die Matrix macht sichtbar, wo es noch keine Aufgabe gibt. Zu jeder Fachaufgabe gibt es eine Lehrerfassung als PDF (Lernziel, Schritte, Beispieldaten, Erwartungshorizont, typische Fehler) und eine Sammelfassung aller Aufgaben.

**Prüfstatus:** Neue Inhalte gelten als Entwurf, bis eine Lehrkraft sie geprüft hat. Eintragen mit `python3 tools/pruefen.py nu5 m6 --von "Name"` (oder `--alle`), danach `python3 tools/build-lehrer.py`, damit die PDFs den Stand zeigen. Die Seite `lehrkraefte.html` ist nicht in andere Sprachen übersetzt.

## 2. Aufgabe bearbeiten

Öffne eine Lektion und bearbeite die Einführung. Der Abschnitt „Anwenden im Gymnasium“ verbindet die Werkzeuge mit einem Fachkontext. Öffne eine Arbeitsmappe über „Aufgabe bearbeiten“. Alternativ lade das ODS-Original für LibreOffice am PC oder die XLSX-Datei (Excel) herunter. Die Fachaufgaben und die Zusatzseiten 13–16 gibt es ebenfalls in beiden Formaten (downloads/fach, erzeugt mit tools/build-fach-downloads.py).

![Lektion mit Fachtransfer](screenshots/lektion.png)

Die Selbstkontrolle der Browserfassung ist noch nicht uneingeschränkt freigegeben. Einige Prüfungen der Formelstruktur wurden vereinfacht; bei Zweifeln die Lösung fachlich kontrollieren und das ODS-Original verwenden. Die XLSX-Prüfformeln kommen seit Dezember 2026 ohne die REGEX-Funktionen von Microsoft 365 aus (tools/replace-regex.py); in Microsoft Excel selbst wurden sie noch nicht erprobt. Die ODS-Selbstkontrolle ist für LibreOffice mit deutschem Gebietsschema gedacht.

### Deutsche Formeleingabe

Der integrierte Editor startet mit deutscher Formelsyntax. Beispiele: `=SUMME(A1:A5)`, `=MITTELWERT(B2:B6)`, `=WENN(A2>0;1;0)`, `=20+0,3*A2`. Argumente werden mit Semikolon getrennt. Die deutsche Formelanzeige und das Speichern sowie Wiederöffnen wurden im Browser getestet. Zahlen- und Datumsanzeige sind noch nicht vollständig lokalisiert; seltene Funktionen können weiterhin englische Namen haben.

## 3. Speichern und Abgeben

In GridCraft über Datei → Speichern sichern. Bei Kursarbeitsmappen wird der gespeicherte Stand in IndexedDB abgelegt. Lade die Datei zur Abgabe oder als Sicherung herunter. Auf gemeinsam genutzten Geräten Browserdaten nach dem Sichern der Dateien löschen. Lokale Daten sind kein Backup und werden nicht zwischen Geräten synchronisiert.

![GridCraft-Arbeitsfläche](screenshots/gridcraft.png)

## 4. Unterrichtsideen

| Jahrgang | Fach | Anwendung |
|---|---|---|
| 5 | NuT | Pflanzenwachstum dokumentieren |
| 6 | Mathematik | Häufigkeiten, Diagramme, Mittelwert |
| 7 | Mathematik/NuT | Wertetabellen und Messdaten |
| 8 | Mathematik/Physik | Zufall, lineare Funktionen, Hooke |
| 9 | Mathematik/Informatik NTG | Heron-Verfahren, funktionale Modellierung |
| 10 | Mathematik/Physik | Monte Carlo, Impulserhaltung |
| 11 | Mathematik | Newton-Verfahren |
| 12 | Mathematik-Vertiefung/Physik | Lineare Regression und Kurvenanpassung |

Q12: Erst Modell und Parameter begründen, anschließend Residuen vergleichen, dann die Auswertung in GridCraft nachvollziehen. Das [Physik-Kurvenlabor](https://tjrschmidbauer.github.io/tks-course/extra/12-physik-regression.html) stellt konstruierte Beispieldaten bereit, keine echten Messreihen.

![Kurvenlabor](screenshots/physik-kurvenlabor.png)

## 5. Datenschutz und Grenzen

Statisches Hosting, lokale Berechnungen, keine Schülerkonten vorgesehen. Beim Abruf der Seite verarbeitet der Hoster technische Zugriffsdaten. Die vollständige Prüfung aller externen Netzwerkzugriffe und die schulrechtliche Freigabe stehen aus. Keine personenbezogenen Schülerdaten in Beispieldateien verwenden.

Die Bilder in diesem Dokument werden durch den Workflow „Documentation screenshots“ aus dem tatsächlich laufenden lokalen HTML erzeugt. Bis zum ersten erfolgreichen Durchlauf fehlen die Bilddateien.

KI-unterstützte Erstellung; fachliche Kontrolle vor Unterrichtseinsatz. Lernmaterial CC BY-SA 4.0, Original Herr Seibert, Bearbeitung Tobias Schmidbauer.
