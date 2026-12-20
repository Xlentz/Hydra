# Testprotokoll V2.51.0 – Kapitel 15 „Schleusen“ (20.12.2026)

| Prüfung | Ergebnis |
|---|---|
| `npm test` (Node-Tests, Levelcheck, storycheck, Build aktuell) | bestanden |
| `node tools/fault-play.cjs --story 15` (HL-7 neu gestartet) | 9/9 Aufgaben per Antippen gelöst, alle vier Störfälle mit der kleinsten Zahl an Eingriffen (3, 4, 3, 2), Abschluss-Feier „KAPITEL 15 ABGESCHLOSSEN“, keine Konsolenfehler, Höhe 844/844 |
| `node tools/fault-play.cjs --story 15 --choice isolate` | 9/9 gelöst, Feier, keine Konsolenfehler |
| `tools/story-audit.cjs` (alle Story-Missionen, jede Etage und 3D) | 0 Auffälligkeiten, keine Konsolenfehler (mit der neuen Prüfung der Ziel-Anzeige) |
| `tools/celebrate-play.cjs` | bestanden (lief vor der Korrektur der Ziel-Anzeige; diese betrifft die Feier nicht) |
| Browser-Test `tests/e2e_ui.py index.html` | 157 PASS, 0 FAIL |
| Update-Test `tests/e2e_update.py` | bestanden |
| `node tools/tubegen.cjs write --check`, `node tools/storybuild.cjs 13` und `14` | unverändert – die erweiterten Generatoren liefern für alte Seeds dieselben Bretter |

## Schwierigkeit (Suchaufwand des Lösers, `npm run storyqa`)
| Aufgabe | Aufwand | Einordnung | Brett |
|---|---|---|---|
| W1 Schleusenwärter | 183 | Einfach | 1 Etage 5 × 5 |
| W2 Zählwerk | 5 T | Mittel | 1 Etage 6 × 5 |
| W3 Leck im Kanal (Störfall, 3 Eingriffe) | 85 | Einfach | 1 Etage 5 × 5 |
| W4 Umgeleitet (Störfall, 4 Eingriffe) | 982 | Einfach | 1 Etage 6 × 5 |
| R13 Schleusentor | 42 | Einfach | 1 Etage 5 × 4 |
| W5 Zwei Kammern | 75 T | Schwer | 2 Etagen 5 × 5 |
| W6 Schleusenbruch (Störfall, 3 Eingriffe) | 417 | Einfach | 1 Etage 6 × 6 |
| W7 Wanderschleuse (Störfall, 2 Eingriffe) | 452 | Einfach | 1 Etage 6 × 6 |
| W8 Die große Schleuse | 685 T | Experte (knapp über der Grenze zu Schwer bei etwa 607 T) | 2 Etagen 6 × 5 |

Bei Störfällen misst der Suchaufwand die fertige Reparatur; die eigentliche Schwierigkeit liegt im Finden der kleinsten Reparatur und ist so nicht erfasst.

## Bei der Prüfung gefunden
- Ziel-Anzeige bei Störfällen mit drei Farben (W6, W7, erstmals in der Story): Der letzte Eintrag wurde abgeschnitten. Auf den Screenshots gesehen, behoben (nur Kennbuchstaben). `tools/story-audit.cjs` prüft das jetzt; vor der Korrektur meldete es W6 und W7, danach 0.
- Erster Entwurf: W6 und W7 beruhten auf demselben Grundbrett (gleicher Seed). W7 hat ein anderes Brett bekommen.
- Erster Entwurf des Finales hatte 1,7 Mio Suchaufwand (deutlich über Kapitel 14); ersetzt durch ein Brett mit 685 T.

## Nicht geprüft
- Echtes iPhone und Safari, installierte App.
- Gefühlte Schwierigkeit, insbesondere der Störfälle mit drei Farben und des Finales.
