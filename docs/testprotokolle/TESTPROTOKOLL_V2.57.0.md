# Testprotokoll V2.57.0 (22.12.2026)

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (u. a. `tests/phase.test.cjs` mit jetzt 18 Story-Missionen in Phasen, IDs über alle Kapitel eindeutig) | grün |
| `node tools/phase-play.cjs --story 20` (HL-7 neu gestartet) | 9/9 per Antippen gelöst, jede Phase 2 mit genau dem Ziel (5–13 Eingriffe); Wiederbetreten in Phase 2 und „Phase neu beginnen“ geprüft; Abschluss-Feier „Kapitel 20 abgeschlossen“; keine Konsolenfehler |
| `node tools/phase-play.cjs --story 20 --choice isolate` | 9/9 |
| `npm run test:logbook` | alle Einträge, neu L19 „Bauzeitenplan“ in F6 bei beiden Entscheidungen |
| `node tools/story-audit.cjs` | 0 Auffälligkeiten |
| `tests/e2e_ui.py` mit `index.html` und mit der Einzeldatei | je 164 PASS, 0 FAIL |
| `tests/e2e_update.py` | 15 PASS |
| `node tools/story-qa.cjs` | Kapitel 20: F1–F5 Mittel (2–18 T), F6–F8 Schwer (62–128 T), Werkstatt Einfach; alle eindeutig |

Befunde: Bretter mit Splitter **und** Kreuzung über zwei Etagen fand der Generator in rund 25 Minuten nicht; das Finale nutzt Splitter und Schächte.
Screenshots angesehen: Kranplatz (Kreuzung als Gerade), Zwei Abzweige, Drei Gewerke mit Logbuch-Riss, Baustelle über zwei Etagen.
