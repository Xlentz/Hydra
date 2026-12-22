# Testprotokoll V2.58.0

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | grün |
| `npm run storycheck` | alle Kapitel passen zu ihren Quellen |
| `phase-play --story 21`, HL-7 neu gestartet und isoliert | je 10/10 per Antippen gelöst, jede Phase 2 mit genau dem Ziel (8–17 Eingriffe), alle neuen Quellen und Senken pulsieren (über alle Etagen gezählt), Abschluss-Feier, kein Scrollen, keine Konsolenfehler |
| `phase-play` Prototyp, Kapitel 19, Kapitel 20 (Prüfung verschärft) | 5/5, 9/9, 9/9 |
| `npm run test:logbook` | 32 PASS, neu L20 „Lastrechnung“ in J8 bei beiden Entscheidungen |
| `story-audit` in drei parallelen Teilen | 0 Auffälligkeiten |
| `tests/e2e_ui.py`, App und Einzeldatei | je 164 PASS, 0 FAIL |
| `tests/e2e_update.py` | 15 PASS |
| `story-qa` | J1 Einfach (1 T), J2–J6 Mittel (7–19 T), J7–J9 Schwer (49–74 T), Werkstatt Einfach; alle eindeutig |

Befund: `phase-play` meldete J4 zunächst als Fehler, weil es pulsierende Felder nur auf der untersten Etage zählte (eine der zwei neuen Quellen liegt oben). Fehler im Werkzeug, nicht in der App; es zählt jetzt exakt über alle Etagen.
Längster Hinweis (J9, beide Farben, alle drei Hinweise offen): Dialog 69–775 px von 844 px; bei 720 px Höhe scrollt der Dialog in sich.
Screenshots angesehen: Zangengriff, Fahrstuhl, Zwei für einen, Fenster „Nachgewachsen“ mit zwei neuen Quellen, Hinweis-Dialog.
