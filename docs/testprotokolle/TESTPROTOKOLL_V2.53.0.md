# Testprotokoll V2.53.0 – Kapitel 17 „Gegenstrom“ (20.12.2026)

| Prüfung | Ergebnis |
|---|---|
| `npm test` (Node-Tests, Levelcheck, storycheck, Build aktuell) | bestanden |
| `node tools/storybuild.cjs --check` | alle Story-Dateien passen zu den Quellen |
| `node tools/tubegen.cjs write --check`, Kapitel 13–16 neu gebaut | unverändert (neue Spec-Felder ändern den Zufallsstrom nicht) |
| `node tools/fault-play.cjs --story 17` (HL-7 neu gestartet) | 9/9 Aufgaben per Antippen gelöst, alle vier Störfälle mit der kleinsten Zahl an Eingriffen (3, 2, 4, 2), Abschluss-Feier „KAPITEL 17 ABGESCHLOSSEN“, keine Konsolenfehler, Höhe 844/844 |
| `node tools/fault-play.cjs --story 17 --choice isolate` | 9/9 gelöst, Feier, keine Konsolenfehler |
| `tools/story-audit.cjs` (alle Story-Missionen, jede Etage und 3D) | 0 Auffälligkeiten, keine Konsolenfehler |
| Browser-Test `tests/e2e_ui.py index.html` | 157 PASS, 0 FAIL |
| Update-Test `tests/e2e_update.py` | bestanden |
| Screenshots C1, C5, C6, C7, C8, R15, Story-Übersicht | angesehen, keine Auffälligkeiten |

## Schwierigkeit (Suchaufwand des Lösers, `npm run storyqa`)
| Aufgabe | Aufwand | Einordnung | Brett |
|---|---|---|---|
| C1 Gegenläufig | 1 T | Einfach | 1 Etage 5 × 5 |
| C2 Zwei Mündungen | 385 | Einfach | 1 Etage 5 × 5 |
| C3 Neuer Zulauf (Störfall, 3 Eingriffe) | 117 | Einfach | 1 Etage 5 × 5 |
| C4 Umgeleitet (Störfall, 2 Eingriffe) | 2 T | Mittel | 1 Etage 6 × 5 |
| R15 Rückstaupumpe | 335 | Einfach | 1 Etage 5 × 4 |
| C5 Kreuzstrom | 5 T | Mittel | 1 Etage 6 × 5 |
| C6 Doppelter Rückstau (Störfall, 4 Eingriffe) | 2 T | Mittel | 1 Etage 5 × 5 |
| C7 Gegen die Strömung (Störfall, 2 Eingriffe) | 16 T | Mittel | 2 Etagen 5 × 4 |
| C8 Gegenstrom | 242 T | Schwer | 2 Etagen 5 × 5 |

Die Neubauten C1–C5 liegen unter denen von Kapitel 16. Grund: Kreuzung und Splitter kommen erstmals mit Rohrpost zusammen, und schwerere Bretter mit dieser Kombination fand der Generator nicht in vertretbarer Zeit. Gefühlte Schwierigkeit nicht geprüft.

## Bei der Prüfung gefunden
- Kreuzung + Splitter + Rohrpost über zwei Etagen: in mehreren Suchen ohne Treffer. Das Finale nutzt Splitter und zwei Rohrposten über zwei Etagen ohne Kreuzung.
- C3 hätte zunächst dasselbe Grundbrett wie C2 bekommen (gleicher Seed, gleiche Spec); anderes Brett gewählt.
- Hinweis zu Violett in C8 präzisiert (Weg zum Schacht).

## Nicht geprüft
- Echtes iPhone und Safari, installierte App.
- Gefühlte Schwierigkeit.
