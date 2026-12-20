# Testprotokoll V2.50.0 – Kapitel 14 „Das Postamt“ (20.12.2026)

| Prüfung | Ergebnis |
|---|---|
| `npm test` (Node-Tests, Levelcheck, storycheck, Build aktuell) | bestanden |
| `node tools/fault-play.cjs --story 14` (HL-7 neu gestartet) | 8/8 Aufgaben per Antippen gelöst, Abschluss-Feier „KAPITEL 14 ABGESCHLOSSEN“, keine Konsolenfehler, Höhe 844/844 |
| `node tools/fault-play.cjs --story 14 --choice isolate` | 8/8 gelöst, Feier, keine Konsolenfehler |
| `tools/story-audit.cjs` (alle Story-Missionen, jede Etage und 3D) | 0 Auffälligkeiten, keine Konsolenfehler |
| `tools/celebrate-play.cjs` | bestanden; Feier nach Kapitel 13 kündigt Kapitel 14 an |
| Browser-Test `tests/e2e_ui.py index.html` | 157 PASS, 0 FAIL |
| Update-Test `tests/e2e_update.py` | bestanden |

## Schwierigkeit (Suchaufwand des Lösers, `npm run storyqa`)
| Mission | Aufwand | Einordnung | Brett |
|---|---|---|---|
| P1 Zwei Schalter | 631 | Einfach | 1 Etage 6 × 5 |
| P2 Falsches Fach | 274 | Einfach | 1 Etage 5 × 5 |
| P3 Sortierung | 329 | Einfach | 1 Etage 6 × 5 |
| R12 Weichenstellwerk | 108 | Einfach | 1 Etage 5 × 4 |
| P4 Rohrpostkeller | 804 | Einfach | 2 Etagen 5 × 5 |
| P5 Drei Kapseln, zwei Rohre | 6 T | Mittel | 2 Etagen 6 × 5 |
| P6 Stille Post | 103 T | Schwer | 2 Etagen 5 × 5 |
| P7 Das Postamt | 123 T | Schwer | 2 Etagen 6 × 5 |

Täuschungsstationen (P2, P6, P7) erhöhen die gefühlte Schwierigkeit vermutlich stärker, als der Suchaufwand zeigt – nicht geprüft.

## Bei der Prüfung gefunden
- `tools/fault-play.cjs` brach nach der letzten Mission ab, weil es die Abschluss-Feier (seit V2.48.0) nicht schloss. Werkzeug ergänzt; kein Fehler der App.

## Nicht geprüft
- Echtes iPhone und Safari; gefühlte Schwierigkeit und Verständlichkeit der Hinweise im Spiel.
