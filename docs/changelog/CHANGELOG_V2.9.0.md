# Hydra-Logic V2.9.0 – Level 26–150 (Kapitel 3 bis 9)

## Neue Level
125 neue Level, erzeugt mit dem konstruktiven Generator `tools/levelgen2.cjs` nach dem Plan in `tools/campaign.cjs`. Jedes Level hat genau eine Lösung (Solver), jede Lösung ist von der Engine bestätigt. Keine vom Spieler gesetzten Portale.

| Kapitel | Titel | Level | mit Splitter | mit Weichenprüfung | mit festen Portalen | Farben max. | Schwierigkeit | XP |
|---|---|---|---|---|---|---|---|---|
| 3 | Verzweigungen | 21–40 | 10 | 5 | 10 | 2 | Mittel 8, Schwer 11, Experte 1 | 1040–2000 |
| 4 | Fernleitungen | 41–60 | 20 | 0 | 5 | 2 | Schwer 20 | 2050–3000 |
| 5 | Schaltwerke | 61–80 | 0 | 20 | 10 | 3 | Schwer 14, Experte 6 | 3050–4000 |
| 6 | Portalnetz | 81–100 | 10 | 0 | 20 | 3 | Mittel 3, Schwer 13, Experte 4 | 4050–5000 |
| 7 | Lastverteilung | 101–120 | 20 | 0 | 5 | 3 | Schwer 6, Experte 14 | 5050–6000 |
| 8 | Leitwarte | 121–140 | 10 | 10 | 15 | 3 | Schwer 2, Experte 18 | 6050–7000 |
| 9 | Hochspannung | 141–150 | 10 | 0 | 10 | 3 | Schwer 1, Experte 9 | 7050–7500 |

(Kapitel 3 enthält die Level 21–25 aus V2.8.0 unverändert.)

- Bretter höchstens 8 Spalten (7 × 7 bis 8 × 8), Felder bei 390 px Breite ≥ 44 px.
- XP steigen je Level um 50.
- Titel, Beschreibungen und Hinweise ab Level 26 sind **regelbasiert erzeugte Entwürfe**: Hinweis 1 erklärt die Mechanik, Hinweis 2 die ersten Felder jeder Farbe, Hinweis 3 den ganzen Weg der ersten Farbe. Schwierigkeit nach Suchaufwand des Solvers.

## Oberfläche
- Lange Leveltitel im Spielbildschirm brechen nicht mehr um (vorher 7 px Scrollen bei Level 97, 122, 127, 137): Titel über 20 Zeichen etwas kleiner, einzeilig; unter 360 px Breite zweizeilig in kleinerer Schrift.
- `manifest.json`: Beschreibung „150 Level“.

## Werkzeuge und Tests
- Neu: `tools/levelgen2.cjs`, `tools/campaign.cjs` (siehe `docs/LEVEL-AUTHORING.md`), `npm run test:levels` (`tests/e2e_levels.py`: jedes Level mit Referenzlösung im Browser).
- `src/levels.js` enthält ein Level pro Zeile (lesbarere Diffs).
- Tests setzen die Weiche der Weichenprüfung mit der Drehung der Referenzlösung statt fest 0 (nötig, weil die neuen Weichen beliebig gedreht sind).
- Browser-Test öffnet zugeklappte Kapitel vor dem Klick (ab 40 Leveln ist nur das Kapitel der nächsten Mission aufgeklappt – gewolltes Verhalten).
