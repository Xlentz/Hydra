# Testprotokoll V2.44.0 (18.12.2026)

Umgebung: Linux-Container, Node, Chromium (Playwright), Viewport 390 × 844. Kein echtes iPhone.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (storycheck, levelcheck, fault.test inkl. „doppelt“/„verlegt“, story-save) | bestanden |
| `tests/e2e_ui.py index.html` | 154 PASS, 0 FAIL |
| `tests/e2e_update.py` | bestanden |
| `node tools/fault-play.cjs --story 10` (restart / isolate) | 10/10 je Lauf, jeder Störfall mit kleinster Eingriffzahl, 844/844 px, keine Konsolenfehler |
| `node tools/fault-play.cjs --story 11` (restart / isolate) | 9/9 je Lauf, kleinste Eingriffzahl, keine Konsolenfehler |
| `node tools/fault-play.cjs --story 8` (nach neuem N8) | bestanden |
| `npm run test:storyaudit` (alle 99 Story-Missionen, jede Etage + 3D) | 0 Auffälligkeiten, keine Konsolenfehler |
| Logbuch-Zählung Story-Übersicht | „0/7“ bei HL-7 neu gestartet, „0/8“ bei isoliert |
| Screenshots V1, V2, V6 angesehen | umgezogene Quelle leuchtet, alter Ort gestrichelt mit blasser Kennung |

Suchaufwand (storyqa): Kapitel 10 Einfach bis Schwer (Höchstwert D9 425 T); Kapitel 11 bis 170 T (V7), Finale V8 58 T.

Nicht geprüft: echtes iPhone/Safari, gefühlte Schwierigkeit, Markierung des alten Quellorts in der 3D-Ansicht (dort nicht dargestellt).
