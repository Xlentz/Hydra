# Hydra-Logic V2.7.3 – Level 20 mit eindeutiger Lösung, Solver für Weiche und Splitter

## Level 20 „Die doppelte Schaltmission“
- Der erweiterte Solver fand neben der bisherigen Referenz (16 Teile) eine kürzere Lösung mit 14 Teilen: Die Weiche steht direkt vor der Senke Ost, der Nordabgang führt über den Bogen zur Senke Nord.
- Diese kurze Lösung ist jetzt die vorgesehene: Inventar 12 Geraden (bisher 14), 1 Bogen, 1 Weiche; `par` 14. Damit hat das Level genau eine Lösung.
- Hinweis 1 weist auf die knappen Geraden hin, Hinweis 2 präzisiert den Ostabgang („direkt zur Senke Ost“).
- `boardVersion` 1: Gespeicherte Bretter von Level 20 werden einmalig verworfen; Abschluss, Sterne und XP bleiben erhalten.

## Werkzeuge
- `tools/solver.cjs` zählt auch Level mit Splitter, freier Weiche und Weichenprüfung (Level 8: 1, Level 10: 1, Level 20: 1 Lösung).
- Der Levelcheck prüft jede Solver-Lösung mit der Engine und meldet einen Fehler, wenn die Referenzlösung nicht gefunden wird.
- Neuer Test `tests/solver.test.cjs` (Gegenprobe mit vollständiger Brett-Aufzählung an Testleveln).
- Browser-Test spielt Level 20 in beiden Weichenstellungen über die Oberfläche durch.
