# Hydra-Logic V2.23.0 – Handbuch, Kurzerklärung bei neuen Bauteilen, Ventil als Pflicht

Rückmeldung des Projektinhabers zu V2.22.0 (15.12.2026): Das Ventil war nur verständlich, weil es angekündigt war; der
Aufgabentext ist abgeschnitten. Gewünscht: kurze Erklärung, wenn ein Level ein neues Teil einführt, und/oder ein
gesammeltes Regelwerk. Das Ventil soll benutzt werden müssen.

## Handbuch (neue Ansicht `handbook`)
- Alle Regeln und Bauteile auf einer Seite, je mit Symbol und kurzem Text: Ziel, Bedienung, Gerade, Bogen, Splitter,
  Kreuzung, Portal, Messpunkt, Ventil, Hindernis, Mehrere Farben, Sterne.
- Erreichbar über ein neues Symbol in der Kopfzeile des Startbildschirms (links neben Teilen) und in den Einstellungen
  (Gruppe „Hilfe“).

## Kurzerklärung beim ersten Auftreten
- Öffnet ein Spieler die erste Mission (in Spielreihenfolge der Stufen), in der ein Bauteil oder Feld vorkommt, erscheint
  ein Dialog „Neu: …“ mit der Erklärung aus dem Handbuch. Mission 1 erklärt zusätzlich Ziel und Bedienung.
- Nur bei noch nicht gelösten Missionen, einmal je Sitzung; „Alle Regeln“ zeigt das ganze Handbuch im Dialog.
- Kein neues Speicherfeld, Spielstände bleiben unverändert.

## Ventil ist Pflicht
- Jedes Ventil muss von der Leitung seiner Farbe durchlaufen werden (wie ein Messpunkt). Meldung:
  „Die Leitung A muss durch ihr Ventil laufen.“
- Solver zählt nur Lösungen, die alle Ventile nutzen. Alle 20 Ventil-Level (237–256) bleiben eindeutig; geändert haben
  sich nur Beschreibungen und Hinweise.

## Sonstiges
- Kopfzeile des Startbildschirms bei ≤ 370 px Breite etwas kompakter (Logo 34 px, kleinere Markenschrift), damit drei
  Symbolknöpfe und der Name nebeneinander passen; Knöpfe bleiben 44 px.
- Browser-Tests blenden die Kurzerklärung über `window.HYDRA_NO_INTRO=true` aus; ein eigener Testblock prüft sie.
