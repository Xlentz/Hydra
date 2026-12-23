# Testprotokoll V2.65.0

Umgebung: Linux-Container, Node 22, Chromium (Playwright); auf GitHub zusätzlich WebKit. Nicht geprüft: echtes iPhone, installierte App, Spielgefühl.

| Prüfung | Stand | Ergebnis |
|---|---|---|
| `npm test` | `d2b9d8f` | grün |
| `tests/e2e_ui.py`, App und Einzeldatei (neu: Titel, Schriftzug, Ziele, Etagen-Namen, Fußzeile, Dialogabstand) | `d2b9d8f` | je 175 PASS, 0 FAIL |
| `tests/e2e_robust.py`, `tests/e2e_update.py` | `d2b9d8f` | 20 und 15 PASS |
| Alle 256 Einsätze und 207 Story-Aufgaben bei 390 × 844, 390 × 780, 375 × 812, 360 × 740, normale und breite Schrift | `d2b9d8f` | nichts abgeschnitten, kein Scrollen |
| Story-Kapitel 1–24 per Antippen, Prototypen, Logbuch (38 PASS), `story-qa`, `storycheck` | `57acc72` | alle grün |
| `story-audit` in drei Teilen | `57acc72` | 0 Auffälligkeiten |
| Bildschirme und Dialoge mit nachgestellter Notch und Home-Leiste, Screenshots 390 und 375 px | `3c31426` | Funde H3, H6, H7, danach behoben |

- Zwischen `57acc72` und `d2b9d8f` änderten sich in der App nur die Größenanpassung von Titel, Kopfzeile und Schriftzug.
- Die ersten GitHub-Läufe scheiterten an abgeschnittenen Titeln mit den dort breiteren Schriften; seitdem richtet sich die Anpassung nach dem Platz.
- Feldgröße bei 390 × 844: mindestens 44 px, außer Level 19 und 20 (39 px).
