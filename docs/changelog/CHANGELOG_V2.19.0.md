# Hydra-Logic V2.19.0 – Weiche ersetzt, Kreuzung und Messpunkt

Roadmap-Punkt „Neue Mechaniken“. Freigabe durch den Projektinhaber (14.12.2026): keine neuen Weichenlevel,
Kreuzung und Messpunkt umsetzen, zuerst Einführungslevel als Entwurf; zusätzlich prüfen, ob alle Weichen durch Splitter
ersetzt werden können (Zurücksetzen der betroffenen Level erlaubt).

## Weiche → Splitter
- Alle 48 Level mit Weiche geprüft (Solver mit Splitter statt Weiche): alle lösbar, Referenzlösung jeweils gefunden,
  die Engine verwirft keine Solver-Lösung. 47 Level haben mit Splitter genau eine Lösung.
- Level 194 hätte mit Splitter 4 Lösungen; eine zusätzliche Sperre stellt die Eindeutigkeit wieder her.
- Umgestellt: Inventar, Referenzlösung (gleiche Drehung), Weichenprüfung entfernt, Texte angepasst (`tools/weiche-zu-splitter.cjs`,
  Handtexte für 18 Level). Sektor „Schaltlogik“ heißt jetzt „Mehrfachnetz“, Kapitel 5 „Mehrfachnetze“.
  Doppelte Titel vermieden: Level 159 „Verteiler hinter dem Sprung“, Level 168 „Sprung in den Verteiler“.
- `boardVersion` der 48 Level erhöht. Gelöste Level, Sterne und XP bleiben erhalten (Spielstand hängt an der ID).
- Die Weichenlogik bleibt vorerst im Code; Tests prüfen sie mit den alten Fassungen von Level 8 und 20
  (`tests/fixtures/weiche-levels.json`). Entfernen ist ein offener Punkt.

## Neues Bauteil: Kreuzung
- Zwei getrennte Durchgänge (Nord–Süd und West–Ost), je eine Leitung. Zwei Farben dürfen sich nur hier queren.
  Keine Drehung; zählt doppelt in der Kostenrechnung.
- Engine (`walk`, Belegung je Durchgang), Solver, Generator (`crosses`), Darstellung (jeder Durchgang in der Farbe seiner Leitung,
  Brücke in der Mitte), Bauteilleiste, Meldungen.

## Neues Feld: Messpunkt
- Raute auf einem freien Feld mit Kennung; die Leitung dieser Farbe muss darüber laufen.
  Leuchtet, sobald die Leitung durchläuft. Meldung „Die Leitung X muss durch ihren Messpunkt laufen.“
- Datenmodell `checkpoints: [{x, y, id}]`, geprüft von `validateLevel`; Solver und Generator (`checkpoints`) unterstützen ihn.

## Einführungslevel (Entwurf zur Abnahme)
- Neues Kapitel 12 „Erweiterung 3 · Knotenpunkte“, Level 201–206, angehängt ans Ende von „Einfach“ (Einfach 47–52):
  201 Die erste Kreuzung, 202 Unter der Brücke, 203 Die doppelte Querung (zwei Kreuzungen),
  204 Der Prüfpunkt, 205 Zwei Messstellen, 206 Kreuzung mit Messpunkt.
- Je genau eine Lösung (Solver), 5 × 5 oder 6 × 6, 6–11 Teile. Titel, Hinweis 2 und für 201/204 die Beschreibung von Hand.
- Stufen: Einfach 52, Mittel 40, Schwer 65, Experte 49 (206 Level).
