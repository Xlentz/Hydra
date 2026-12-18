# Testprotokoll V2.45.0 (18.12.2026)

Umgebung: Linux-Container, Node, Chromium (Playwright), Viewport 390 × 844. Kein echtes iPhone.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (storycheck, levelcheck, fault.test: 41 Story-Störfälle) | bestanden |
| `tests/e2e_ui.py index.html` | 154 PASS, 0 FAIL |
| `tests/e2e_update.py` | bestanden |
| `node tools/fault-play.cjs --story 12` (restart / isolate) | 6/6 je Lauf, jeder Störfall mit kleinster Eingriffzahl (Z1 5, Z2 7, Z3 2, Z5 2, Z6 10), 844/844 px, keine Konsolenfehler |
| `npm run test:storyaudit` (alle 105 Story-Missionen, jede Etage + 3D) | 0 Auffälligkeiten, keine Konsolenfehler |
| Ende von Akt II (alle Missionen gelöst) | Story-Übersicht „ENDE VON AKT II“ mit Abschlusstext und „Akt III folgt mit einem Update.“; Startkarte „Ende von Akt II“; keine Konsolenfehler |
| Etagen-Tasten bei drei Etagen | „Keller 1/2/3“ einzeilig (Screenshot angesehen); Akt I („Oben/Mitte/Unten“) unverändert lesbar |
| Etagen in der Lösung | alle Etagen jeder Mission genutzt (Prüfung in `storybuild`) |

Suchaufwand (storyqa) Kapitel 12: Z1 495 T, Z2 395 T, Z3 505 T, Z4 649 T, Z5 318 T (Einstieg vier Etagen), Z6 1,5 Mio
(Experte, höchster Wert von Akt II).

Nicht geprüft: echtes iPhone/Safari, gefühlte Schwierigkeit (Z6 verlangt 10 Eingriffe).
