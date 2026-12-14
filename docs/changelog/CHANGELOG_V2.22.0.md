# Hydra-Logic V2.22.0 – Ventil, Erweiterung 4 und Konzepte für Spielmodi

Nachtauftrag des Projektinhabers (14.12.2026): 1. neue Mechanik Ventil, 2. je 5 Level pro Stufe mit dem Ventil,
3. drei Konzepte zur Erweiterung der App abseits neuer Level.

## Neue Mechanik: Ventil
- **Regel:** Ein Ventil ist ein festes Rohrstück auf dem Brett (nicht bebaubar, nicht drehbar). Nur die Leitung seiner
  Farbe darf hindurch, und nur in Pfeilrichtung. Für alle anderen Farben wirkt es wie ein Hindernis.
  Die Nutzung ist keine Pflicht; in jedem Level bestätigt der Solver, dass es genau eine Lösung gibt (sie führt durch die Ventile).
- **Abgrenzung:** Das frühere *setzbare* Ventil-Bauteil einer älteren Version bleibt entfernt (die Tests verlangen das weiter); das neue Ventil ist ein festes Feld wie
  ein festes Portal.
- **Levelformat:** `valves: [{x, y, id, dir}]` (`dir` 0–3 = Durchflussrichtung), siehe `docs/LEVEL-AUTHORING.md`.
- **Engine:** `validateLevel` prüft Lage, Richtung und Kennung; `simulate` meldet „Das Ventil A sperrt die Leitung B …“
  bzw. „Das Ventil A lässt Strom nur in Pfeilrichtung durch.“; `suggestPlacement` richtet Rohre am Ventil aus.
- **Darstellung:** Rohrstück in der Farbe der Leitung, Kennbuchstabe in der Mitte, Pfeilspitze am Ausgang, Winkel am Eingang;
  leuchtet im Fluss wie ein Rohr. Antippen meldet „Feld belegt“.
- **Werkzeuge:** Solver zählt Lösungen mit Ventilen; Generator `valves: n` (eine Gerade der Referenz wird zum Ventil ihrer
  Farbe in Flussrichtung, gewählt wird die stärkste Einschränkung); Kennzahl zählt Ventile als Mechanik; Textbausteine.

## Erweiterung 4 · Ventile (Level 237–256)
| Stufe | Position | IDs | Inhalt |
|---|---|---|---|
| Einfach | 53–57 | 237–241 | Einführung: ein Ventil; fremde Farbe gesperrt; je ein Ventil; mit Splitter; mit Kreuzung |
| Mittel | 51–55 | 242–246 | drei Farben; Splitter; festes Portal; Messpunkt; Kreuzung |
| Schwer | 76–80 | 247–251 | drei Farben, zwei Ventile; Splitter mit Kreuzung; Portal mit Splitter; Messpunkt im Kreisel |
| Experte | 60–64 | 252–256 | 8 × 8, Splitter, Kreuzungen, Portal, bis zu drei Ventile |

- Jedes Level hat genau eine Lösung (Solver), höchstens 8 Spalten. Kennzahl im Band der Stufe
  (Einfach 2,6–3,2; Mittel 4,4–5,3; Schwer 6,7–7,2; Experte 8,3–8,9).
- Titel und Hinweis 2 von Hand; Level 237 mit eigener Beschreibung und eigenem Hinweis 1 (Einführung).
- Stufen jetzt: Einfach 57, Mittel 55, Schwer 80, Experte 64 – zusammen 256 Level in 13 Kapiteln.
- Bisherige Level, Positionen und Spielstände unverändert.

## Konzepte
- `docs/KONZEPTE-ERWEITERUNG.md`: **Tagesschicht** (gemeinsames Tagesrätsel aus dem Datum, Serie, teilbares Ergebnis),
  **Störfall** (funktionierendes Netz reparieren, wenige Eingriffe = Sterne), **Konstrukteur** (eigene Rätsel bauen,
  Eindeutigkeit per Solver prüfen, per Link teilen). Nicht umgesetzt; Entscheidung offen.

## Tests
- `tests/mechanics.test.cjs`: Ventil (Durchfluss, Gegenrichtung, fremde Farbe, ungültige Ventile, Bebauung, Auto-Ausrichtung, Solver).
- `tests/e2e_ui.py`: Ventilfeld (Beschriftung, Grafik, nicht bebaubar) und Level 237 per Antippen gelöst.
- `ui.test`/`startup.test`: Prüfungen auf das frühere Ventil-Bauteil präzisiert (kein `valve:{`, kein `data-piece="valve"`).

## Umfang
- `src/levels.js` 548 KB, Einzeldatei 715 KB (256 Level).
