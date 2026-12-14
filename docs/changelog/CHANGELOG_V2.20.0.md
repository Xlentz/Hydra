# Hydra-Logic V2.20.0 – Erweiterung 3 · Knotenpunkte

Freigabe durch den Projektinhaber (14.12.2026): 30 neue Level für Mittel, Schwer und Experte mit Kreuzung und Messpunkt,
auch kombiniert mit Splitter und Portalen.

## Neue Level 207–236 (Kapitel 12, Sektor „Knotenpunkt“)
- Angehängt ans Ende der Stufen; bisherige Positionen bleiben unverändert.
  Stufen jetzt: Einfach 52, Mittel 50, Schwer 75, Experte 59 (236 Level).
- Jedes Level hat genau eine Lösung (Solver) und höchstens 8 Spalten.
- Titel und Hinweis 2 von Hand; Beschreibung, Hinweis 1 und Hinweis 3 wie bisher aus `campaign.texts`.

| ID | Stufe | Titel | Brett | Farben | Mechaniken | Teile |
|---|---|---|---|---|---|---|
| 207 | Mittel 41 | Querung am Rand | 6×6 | 2 | 1× Kreuzung | 11 |
| 208 | Mittel 42 | Umweg zum Prüfpunkt | 6×6 | 2 | 1× Messpunkt | 13 |
| 209 | Mittel 43 | Zwei Brücken | 7×7 | 2 | 2× Kreuzung | 10 |
| 210 | Mittel 44 | Je ein Messpunkt | 7×7 | 2 | 2× Messpunkt | 13 |
| 211 | Mittel 45 | Teilung und Querung | 7×7 | 2 | Kreuzung, Splitter | 13 |
| 212 | Mittel 46 | Die eigene Spur | 7×7 | 2 | Kreuzung, Messpunkt | 12 |
| 213 | Mittel 47 | Drei Farben, eine Brücke | 6×6 | 3 | 1× Kreuzung | 13 |
| 214 | Mittel 48 | Abzweig über den Prüfpunkt | 7×7 | 2 | Messpunkt, Splitter | 18 |
| 215 | Mittel 49 | Sprung zur Kreuzung | 7×7 | 2 | Kreuzung, Portalpaar | 10 |
| 216 | Mittel 50 | Messpunkt am Rand | 7×7 | 3 | 1× Messpunkt | 14 |
| 217 | Schwer 66 | Doppelt verknotet | 7×7 | 2 | 2× Kreuzung, Messpunkt | 14 |
| 218 | Schwer 67 | Messpunkt vor dem Verteiler | 7×7 | 2 | Kreuzung, Messpunkt, Splitter | 16 |
| 219 | Schwer 68 | Doppelschleife | 7×7 | 3 | 2× Kreuzung | 15 |
| 220 | Schwer 69 | Sprung über die Brücke | 8×8 | 2 | Kreuzung, Messpunkt, Portalpaar | 12 |
| 221 | Schwer 70 | Verteiler über der Brücke | 7×7 | 3 | Kreuzung, Splitter | 20 |
| 222 | Schwer 71 | Zwei Prüfstellen, ein Knoten | 7×7 | 2 | Kreuzung, 2× Messpunkt | 14 |
| 223 | Schwer 72 | Zwei Prüfstellen in Folge | 7×7 | 3 | 2× Messpunkt | 19 |
| 224 | Schwer 73 | Sprung in die Teilung | 7×7 | 2 | 2× Kreuzung, Splitter, Portalpaar | 14 |
| 225 | Schwer 74 | Prüfstelle am Fuß | 7×7 | 3 | Kreuzung, Messpunkt | 17 |
| 226 | Schwer 75 | Zwei Messpunkte, ein Verteiler | 7×7 | 2 | 2× Messpunkt, Splitter | 18 |
| 227 | Experte 50 | Verteiler im Knoten | 8×8 | 3 | 2× Kreuzung, Splitter | 20 |
| 228 | Experte 51 | Brückenbogen | 8×8 | 3 | 2× Kreuzung, Messpunkt | 19 |
| 229 | Experte 52 | Verteiler hinter dem Portal | 8×8 | 3 | Kreuzung, Splitter, Portalpaar | 22 |
| 230 | Experte 53 | Zwei Verteiler, ein Knoten | 8×8 | 2 | Kreuzung, 2× Splitter | 21 |
| 231 | Experte 54 | Zickzack über zwei Prüfstellen | 8×8 | 3 | Kreuzung, 2× Messpunkt | 18 |
| 232 | Experte 55 | Messpunkt hinter dem Sprung | 8×8 | 3 | Kreuzung, Messpunkt, Splitter, Portalpaar | 19 |
| 233 | Experte 56 | Kaskade über der Brücke | 8×8 | 2 | Kreuzung, 2× Splitter | 20 |
| 234 | Experte 57 | Messpunkte in zwei Farben | 8×8 | 3 | 2× Messpunkt, Splitter | 26 |
| 235 | Experte 58 | Doppelsprung im Knoten | 8×8 | 3 | 2× Kreuzung, 2× Portalpaare | 16 |
| 236 | Experte 59 | Knotenpunkt mit Prüfstelle | 8×8 | 3 | 2× Kreuzung, Messpunkt, Splitter | 21 |

## Abweichungen vom Plan
- Schwer meist 7 × 7 statt 8 × 8: Auf 8 × 8 fand der Generator für einige Plätze in über zwei Stunden kein passendes Level.
- Level 220 und 235 (Portale): geringere Mindestzahl an Teilen, weil Portale den Weg verkürzen.
- Experte 230 und 233 mit einer statt zwei Kreuzungen, 236 mit einem statt zwei Splittern (Laufzeit des Generators).

## Werkzeuge
- `tools/difficulty.cjs`: Die Schwierigkeitskennzahl zählt Kreuzungen und Messpunkte als Mechanik mit (+0,15 je Stück).
  Ältere Level haben keine davon, ihre Kennzahl bleibt gleich. Die Einführungslevel 203, 205 und 206 liegen rechnerisch jetzt
  knapp über dem Einfach-Bereich (4,0–4,2); sie bleiben in „Einfach“, weil sie die Mechanik einführen.
- `tools/expansion.cjs`: Plätze 207–236, Umgebungsvariable `FOUND` (Abbruch nach so vielen passenden Kandidaten).

## Bauteilleiste mit vier Bauteilarten
- Zehn der neuen Level (211, 218, 221, 224, 227, 229, 230, 232, 233, 236) haben vier Bauteilarten, die Leiste also sechs Knöpfe.
  Bei 390 px war „Entfernen“ dort angeschnitten. Die Leiste wird dann enger (Klasse `crowded`: kleinerer Abstand, Schrift 10,5 px).
- Bis 360 px Breite: Drehknopf 50 statt 62 px, Schrift 9 px. Bauteilknöpfe bei 320 px jetzt 45 px (vorher 41 px bei vier,
  50 px bei drei Bauteilarten; „Entfernen“ war bei 320 px auch in älteren Leveln knapp angeschnitten).
- Browser-Test prüft zusätzlich: Bauteilknöpfe mindestens 44 px breit, Beschriftung nicht über den Knopfrand hinaus.
