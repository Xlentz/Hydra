# Testprotokoll V2.54.0 – Kapitel 18 „Gekappt“, Abschluss Akt III (21.12.2026)

| Prüfung | Ergebnis |
|---|---|
| `npm test` (Node-Tests, Levelcheck, storycheck, Build aktuell) | bestanden; neu: kein Story-Brett doppelt (154 verschieden), Störfall-Art „gekappt“ |
| `node tools/storybuild.cjs --check` | alle Story-Dateien passen zu den Quellen |
| `node tools/fault-play.cjs --story 18` (HL-7 neu gestartet) | 6/6 per Antippen gelöst, Störfälle mit der kleinsten Zahl an Eingriffen (3, 5, 7), Feier „AKT III ABGESCHLOSSEN“, keine Konsolenfehler, Höhe 844/844 |
| `node tools/fault-play.cjs --story 18 --choice isolate` | 6/6 gelöst, Feier, keine Konsolenfehler |
| `node tools/fault-play.cjs --story 16` (neues M6) | 9/9 gelöst, M6 mit Ziel 2 Eingriffe |
| `tools/story-audit.cjs` (alle Story-Missionen, jede Etage und 3D) | 0 Auffälligkeiten, keine Konsolenfehler |
| `tools/celebrate-play.cjs` | bestanden |
| Browser-Test `tests/e2e_ui.py index.html` | 157 PASS, 0 FAIL |
| Update-Test `tests/e2e_update.py` | bestanden |
| Screenshots E1, E2, E4, E5, E6 (Start, Schieber, repariert, Sieg), Story-Übersicht | angesehen |
| Alter Platz in E6 (Schieber) | gestrichelter Rand in Cyan (computed `border-style: dashed`), blasses „A“; Bedienhilfe „Neue Quelle A/C“, „früherer Ort der gekappten Quelle“ |

## Schwierigkeit (Suchaufwand des Lösers, `npm run storyqa`)
| Aufgabe | Aufwand | Einordnung | Brett |
|---|---|---|---|
| E1 Schieberkammer | 19 T | Mittel | 3 Etagen 4 × 4 |
| E2 Gesprengt (Störfall, 3 Eingriffe) | 4 T | Mittel | 3 Etagen 4 × 4 |
| E3 Notleitung | 92 T | Schwer | 3 Etagen 4 × 4 |
| E4 Doppelschlag (Störfall, 5 Eingriffe) | 75 T | Schwer | 2 Etagen 5 × 4 |
| E5 Letzte Akte | 283 T | Schwer | 3 Etagen 4 × 4 |
| E6 Gekappt (Störfall, 7 Eingriffe) | 184 T | Schwer | 2 Etagen 5 × 4 |

## Bei der Prüfung gefunden
- Kapitel 16 M6 hatte dasselbe Brett wie Kapitel 12 Z3 (gleiche Spec und gleicher Seed). Ersetzt; neuer Test gegen doppelte Bretter.
- Der alte Platz einer umgezogenen Quelle war im Spielbildschirm seit V2.44.0 nicht gestrichelt (`.gs .board .cell` überschrieb den Rand) und wurde vom Fluss-Pfeil verdeckt, wenn eine neue Quelle direkt darauf zeigt (in E6 der Fall). Beides behoben.
- `tests/fault.test.cjs` kannte „gekappt“ noch nicht (erster Lauf rot); Prüfregeln ergänzt.
- Rohrpost-Bretter mit vier Etagen und „gekappt“ über drei Etagen: in jeweils rund 40 Minuten Suche kein Treffer. Kapitel 18 nutzt höchstens drei Etagen.
- Ein Seed (2172) des Rohrpost-Generators bricht mit einem Fehler ab (bestehender Randfall in `tubegen`, ohne Auswirkung auf gespeicherte Seeds); nicht behoben.

## Nicht geprüft
- Echtes iPhone und Safari, installierte App.
- Gefühlte Schwierigkeit; Verständlichkeit des neuen Störfalls ohne eigene Kurzerklärung.
