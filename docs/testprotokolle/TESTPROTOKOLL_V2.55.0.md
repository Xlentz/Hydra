# Testprotokoll V2.55.0 (22.12.2026)

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (inkl. neu `tests/phase.test.cjs` und `phasegen write --check`) | grün |
| `tests/phase.test.cjs` | 5 Übungen: jede Phase genau eine Lösung, Bestand wächst nie, Ziel = berechnete kleinste Eingriffe, neue Quellen/Senken nicht auf dem alten Netz, Hinweise ohne Ziffern |
| `node tools/phase-play.cjs` (neu) | 5/5 Übungen, 11 Phasen per Antippen gelöst; ab Phase 2 Zähler 0/Ziel → Ziel/Ziel; neue Quellen pulsieren; „Phase neu beginnen“ setzt Zähler auf 0 und lässt das Netz (4/4 Felder) stehen; kein Scrollen, keine Konsolenfehler, Spielstand unverändert |
| `tests/e2e_ui.py` mit `index.html` | 162 PASS, 0 FAIL (neu: Übersicht `?phasen`, Erklärung „Neu: Nachwachsen“, Phase 1/2 ohne Zähler, Spielstand unverändert) |
| `tests/e2e_ui.py` mit `Hydra-Logic_V2.55.0_Standalone.html` | 162 PASS, 0 FAIL |
| `tests/e2e_update.py` | 15 PASS |
| `node tools/fault-play.cjs` und `--tube` (bestehende Prototypen) | je 5/5 |

Befunde während des Tests:
- Erster Lauf `phase-play`: 1 FAIL bei N4, weil das Werkzeug zwei pulsierende Felder auf der sichtbaren Etage erwartete; die neue Senke liegt auf der anderen Etage. Erwartung korrigiert (App unverändert).
- Abschlussfenster: Ergebniszeile brach um („Ziel höchstens / 8 ✓“); gekürzt auf „Phase 2: 8 Eingriffe · Ziel 8 ✓“, Screenshot angesehen.

Screenshots angesehen: Übersicht, Funkspruch, „Nachgewachsen“ mit Nachschub und Ziel, Phase 2 mit Zähler 8/8, Abschluss mit drei Phasen.
