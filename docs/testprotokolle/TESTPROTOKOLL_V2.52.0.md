# Testprotokoll V2.52.0 – Kapitel 16 „Das Archiv“ (20.12.2026)

| Prüfung | Ergebnis |
|---|---|
| `npm test` (Node-Tests, Levelcheck, storycheck, Build aktuell) | bestanden |
| `node tools/fault-play.cjs --story 16` (HL-7 neu gestartet) | 9/9 Aufgaben per Antippen gelöst, alle vier Störfälle mit der kleinsten Zahl an Eingriffen (3, 3, 2, 3), Abschluss-Feier „KAPITEL 16 ABGESCHLOSSEN“, keine Konsolenfehler, Höhe 844/844 |
| `node tools/fault-play.cjs --story 16 --choice isolate` | 9/9 gelöst, Feier, keine Konsolenfehler (vor der Umbenennung der Etage; danach nur der Lauf mit „neu gestartet“ wiederholt) |
| `tools/story-audit.cjs` (alle Story-Missionen, jede Etage und 3D) | 0 Auffälligkeiten, keine Konsolenfehler |
| `tools/celebrate-play.cjs` | bestanden |
| Browser-Test `tests/e2e_ui.py index.html` | 157 PASS, 0 FAIL |
| Update-Test `tests/e2e_update.py` | bestanden |

## Schwierigkeit (Suchaufwand des Lösers, `npm run storyqa`)
| Aufgabe | Aufwand | Einordnung | Brett |
|---|---|---|---|
| M1 Lesesaal | 2 T | Mittel | 2 Etagen 5 × 5 |
| M2 Drei Stockwerke Papier | 8 T | Mittel | 3 Etagen 4 × 4 |
| M3 Wasserschaden (Störfall, 3 Eingriffe) | 1 T | Einfach | 2 Etagen 5 × 4 |
| M4 Eingestürztes Regal (Störfall, 3 Eingriffe) | 59 T | Schwer | 3 Etagen 5 × 5 |
| R14 Archivschrank | 100 | Einfach | 1 Etage 5 × 4 |
| M5 Karteikarten | 16 T | Mittel | 3 Etagen 4 × 4 |
| M6 Verstellte Quelle (Störfall, 2 Eingriffe) | 505 T | Schwer | 3 Etagen 5 × 5 |
| M7 Doppelte Buchführung (Störfall, 3 Eingriffe) | 26 T | Mittel | 2 Etagen 5 × 4 |
| M8 Das Archiv | 89 T | Schwer | 3 Etagen 4 × 4 |

Der Abschluss liegt rechnerisch unter dem von Kapitel 15 (685 T). Bewusst: Drei Etagen machen das Rätsel für Menschen schwerer, als der Suchaufwand zeigt; dasselbe Brett mit zusätzlichem Messpunkt läge bei 2,0 Mio (Experte) und wäre ein zu großer Sprung. Gefühlte Schwierigkeit nicht geprüft.

## Bei der Prüfung gefunden
- Etagen-Name „Tiefmagazin“ stieß auf den Screenshots an den Rand der Etagen-Taste (die automatische Prüfung meldete es nicht, weil der Text knapp noch passte). Umbenannt in „Depot“, Screenshots erneut angesehen.
- Rohrpost-Brett mit drei Etagen und 5 × 5 Feldern lag bei 1,9 bzw. 10 Mio Suchaufwand – zu schwer; die Neubauten mit drei Etagen haben deshalb 4 × 4 Felder.
- Logbuch L15 erscheint nur bei „HL-7 isoliert“ (Feld `choice`, vom Build geprüft wie L8); im Browser nicht eigens angetippt.

## Nicht geprüft
- Echtes iPhone und Safari, installierte App.
- Gefühlte Schwierigkeit der Bretter mit drei Etagen.
