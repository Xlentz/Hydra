# Hydra-Logic V2.7.2 – Weiche frei platzierbar (Level 8 und 20)

## Fehler
Level 20 (und ebenso Level 8) verlangte die Weiche auf genau einem festgelegten Feld. Dieses Feld war auf dem Spielbrett nicht markiert. Korrekte Aufbauten mit der Weiche an anderer Stelle wurden deshalb abgelehnt – etwa die Lösung mit der Weiche direkt vor der Ostsenke, die mit 12 statt 14 geraden Rohren auskommt.

## Korrektur
- Die Weiche darf auf jedem Feld stehen. Bedingung: Der Strom der jeweiligen Quelle läuft tatsächlich durch sie, und in jeder Schaltstellung wird die zugehörige Senke erreicht. Eine Weiche abseits der Leitung zählt nicht.
- `switchChallenge.cell` in den Leveldaten ist nur noch die Position der Weiche in der Referenzlösung.
- Fehlt die Weiche, lautet die Meldung jetzt „Setze die Weiche in die Leitung, bevor du den Fluss testest.“
- Level 20, Hinweis 2 setzt kein festes Feld mehr voraus.
- Neuer Regressionstest mit dem gemeldeten Aufbau; Anleitung `docs/LEVEL-AUTHORING.md` ergänzt.
