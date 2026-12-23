# Testprotokoll V2.62.0

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App, Spielgefühl.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (neu: `tests/auto-layers.test.cjs`, 203 Bretter, 99,7 % der Teile in Flussrichtung ohne Nachdrehen richtig) | grün |
| `tests/e2e_ui.py`, App und Einzeldatei (neu: S1 und S3 nur durch Setzen gelöst, ohne Nachdrehen) | je 166 PASS, 0 FAIL |
| `tests/e2e_update.py` | 15 PASS |
| Story-Kapitel 1–24 per Antippen (`story-play` 1–6 und 13, `fault-play` 7–12 und 14–18, `phase-play` 19–24) | alle gelöst, 0 FAIL |
| Prototypen Störfall, Rohrpost, Nachwachsen | je 5/5 |
| `npm run test:logbook` | 38 PASS |
| `story-audit` in drei Teilen | 0 Auffälligkeiten |
| `story-qa`, `npm run storycheck` | grün |
| Akt-Feier I, II und IV | Screenshots angesehen, passt ohne Scrollen, keine Fehler |
| GitHub-Lauf „Tests“ für `a1a03fc` | grün |

- Die Durchspiel-Werkzeuge drehen falsch liegende Teile selbst nach und sagen deshalb nichts über die Güte von „Auto“ aus;
  dafür gibt es seit dieser Version die Messung in `tests/auto-layers.test.cjs`.
- Werkzeug-Mangel: `story-play` rechnet bei der Werkstatt R12 (Kapitel 14, neun freie Teile, keine festen) endlos, weil es alle
  Kombinationen durchprobiert. Lauf abgebrochen und Kapitel 14 mit `fault-play` geprüft (beide HL-7-Entscheidungen, je 8/8).
