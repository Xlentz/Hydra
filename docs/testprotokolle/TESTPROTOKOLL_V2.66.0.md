# Testprotokoll V2.66.0

Stand `f5fa221`. Umgebung: Linux-Container, Node 22, Chromium (Playwright); auf GitHub zusätzlich WebKit. Nicht geprüft: echtes iPhone,
installierte App, Spielgefühl.

| Prüfung | Ergebnis |
|---|---|
| `npm test`, `npm run storycheck` | grün |
| `tests/e2e_ui.py`, App und Einzeldatei (neu: Aufgabe als Fenster) | je 176 PASS, 0 FAIL |
| `tests/e2e_robust.py`, `tests/e2e_update.py` | 20 und 15 PASS |
| Story-Kapitel 1–24 per Antippen, Prototypen Störfall, Rohrpost, Nachwachsen | alle gelöst, 0 FAIL |
| `npm run test:logbook` | 38 PASS |
| `story-audit` in drei Teilen, `story-qa` | 0 Auffälligkeiten |
| Aufgabe als Fenster: alle 256 Einsätze bei 390 × 844 und 375 × 667 | kein Scrollen, Fenster immer im Bild |
| Kontrast auf zehn Bildschirmen | Fließ- und Kleintexte ≥ 4,5 : 1, Ausnahmen siehe `docs/AUDIT-V2.62.md` |
| GitHub: WebKit und neuer Job `story-tests` (vier Gruppen) | grün |

- Das Brett verschiebt sich beim Öffnen der Aufgabe nicht, die Feldgröße bleibt gleich. Feldgröße sonst unverändert gegenüber V2.65.0.
- Screenshots der Aufgabe, der Story-Übersicht und der Dienstgrade angesehen, unauffällig.
