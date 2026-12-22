# Testprotokoll V2.60.0

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App, Spielgefühl.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | grün, neu: feste Teile nie auf (auch späteren) Quellen oder Senken |
| `npm run storycheck` | alle Kapitel und Prototypen unverändert zu den Quellen |
| `phase-play --story 23`, HL-7 neu gestartet und isoliert | je 9/9 per Antippen gelöst (Phasen und Störfälle), jede Phase mit genau dem Ziel, Abschluss-Feier, kein Scrollen, keine Konsolenfehler |
| `phase-play` Prototyp, Kapitel 19, 20, 21, 22 | 5/5, 9/9, 9/9, 10/10, 10/10 |
| `npm run test:logbook` | 38 PASS |
| `story-audit` in drei parallelen Teilen | 0 Auffälligkeiten |
| `tests/e2e_ui.py`, App und Einzeldatei | je 164 PASS, 0 FAIL |
| `tests/e2e_update.py` | 15 PASS |
| `story-qa` | I1–I4 Mittel (13–35 T), I5–I8 Schwer (53–462 T), Werkstatt Einfach; alle eindeutig |

Befunde: (1) Die neue Brettsuche setzte im ersten Entwurf Hindernisse auf Quellen, die erst später erscheinen; behoben, Test ergänzt.
(2) In „Schichtwechsel“ war das Ziel von Phase 3 unerreichbar, wenn nach Phase 2 ein ungenutzter Bogen liegen blieb. Seitdem gehen
ungenutzte Teile beim Nachwachsen ins Lager zurück. Screenshots angesehen: Dreischritt, Nebenwirkung, Umgepolt, Schwerlast, Wachstumsschub.
