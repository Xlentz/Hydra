# Testprotokoll V2.61.0

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App, Spielgefühl.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | grün |
| `npm run storycheck` | alle Kapitel und Prototypen unverändert zu den Quellen |
| `phase-play --story 24`, HL-7 neu gestartet und isoliert | je 6/6 per Antippen gelöst, jede Phase mit genau dem Ziel (8–14 Eingriffe), Feier „Akt IV abgeschlossen“, kein Scrollen, keine Konsolenfehler |
| `phase-play` Prototyp, Kapitel 19–23 | 5/5, 9/9, 9/9, 10/10, 10/10, 9/9 |
| `npm run test:logbook` | 38 PASS |
| `story-audit` in drei parallelen Teilen | 0 Auffälligkeiten |
| `tests/e2e_ui.py`, App und Einzeldatei | je 164 PASS, 0 FAIL |
| `tests/e2e_update.py` | 15 PASS |
| `story-qa` | O1–O4 Schwer (182–352 T), O5 802 T und O6 2,7 Mio Experte; alle eindeutig |

Befund: Die Abschluss-Feier zählte nur Störfall-Ziele („0 von 2“), nicht die Ziele der Phasen-Missionen; behoben. Screenshots angesehen:
Countdown, Bodenplatte, Grundlast, Zwei Köpfe, Abschluss-Feier und Story-Übersicht.
