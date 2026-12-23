# Testprotokoll V2.64.0

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App, Spielgefühl.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (neu: `tests/auto-flat.test.cjs`, „Auto“ und Fehlerstelle in den Einsätzen) | grün |
| `tests/e2e_play.py`: alle 256 Einsätze vom leeren Brett per Antippen | alle gelöst |
| `tests/e2e_ui.py`, App und Einzeldatei (neu: Rückfrage vor dem ersten Hinweis, Fehlerstelle) | je 171 PASS, 0 FAIL |
| `tests/e2e_robust.py` | 20 PASS |
| `tests/e2e_update.py` | 15 PASS |
| Story-Kapitel 1–24 per Antippen (`story-play` 1–6, 13, 14; `fault-play` 7–12, 15–18; `phase-play` 19–24) | alle gelöst, 0 FAIL |
| Prototypen Störfall, Rohrpost, Nachwachsen | je 5/5 |
| `npm run test:logbook` | 38 PASS |
| `story-audit` in drei Teilen | 0 Auffälligkeiten |
| `story-qa`, `npm run storycheck` | grün |
| Screenshots Fehlerstelle und Rückfrage | angesehen, unauffällig, Höhe 844 px, kein Scrollen |

- Die 256 Einsätze liefen mit dem Stand `d8c089c`, der übrige Browser-Lauf mit `3456a0d`. Danach änderten sich nur noch Texte
  (darunter Hinweis zu Level 7), Versionsnummer und Dokumentation; `npm test` wurde für den Endstand wiederholt.
