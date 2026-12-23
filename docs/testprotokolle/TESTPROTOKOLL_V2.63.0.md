# Testprotokoll V2.63.0

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App, Spielgefühl.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (neu: Bauteil-Limit auf Etagen, Bereinigung der Level-Einträge beim Laden) | grün |
| `tests/e2e_robust.py` (neu, 20 Prüfungen); die Prüfungen zu den Funden schlagen mit V2.62.0 fehl | 20 PASS, 0 FAIL |
| `tests/e2e_ui.py`, App und Einzeldatei | je 166 PASS, 0 FAIL |
| `tests/e2e_update.py` | 15 PASS |
| Story-Kapitel 1–24 per Antippen (`story-play` 1–6, 13, 14; `fault-play` 7–12, 15–18; `phase-play` 19–24) | alle gelöst, 0 FAIL |
| Prototypen Störfall, Rohrpost, Nachwachsen | je 5/5 |
| `npm run test:logbook` | 38 PASS |
| `story-audit` in drei Teilen | 0 Auffälligkeiten |
| `story-qa`, `npm run storycheck` | grün |
| Screenshots Einsatz, Störfall, Neustart-Fenster, Meldung bei defektem Spielstand | angesehen, unauffällig |

- Der erste Lauf von `e2e_ui.py` zeigte vier Fehler: Die neue Sperre gegen Doppeltipps ignorierte auch einen schnellen ersten Tipp auf
  „Hinweis 2“. Sie greift jetzt nur direkt nach einem Kauf. Danach wurden `npm test`, `e2e_robust`, `e2e_ui` und `e2e_update` wiederholt;
  Durchspiel- und Darstellungsprüfungen liefen davor, die Änderung betrifft nur den Hinweis-Kauf.
- Feldgrößen und Höhen sind unverändert, an der Darstellung wurde außer Texten nichts geändert.
- Der GitHub-Lauf für den ersten Stand schlug zusätzlich bei „Fehlermeldungen passen in zwei Zeilen“ fehl, weil dort eine breitere Schrift
  installiert ist. Sieben Meldungen wurden weiter gekürzt; der Test misst jetzt überall mit einer breiten Schrift (DejaVu Sans, falls vorhanden).
