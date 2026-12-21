# Testprotokoll V2.54.1 (21.12.2026)

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (Node-Tests, Levelcheck 256 Level, Build aktuell, storycheck) | grün |
| `tests/e2e_ui.py` mit `index.html` | 157 PASS, 0 FAIL |
| `tests/e2e_ui.py` mit `Hydra-Logic_V2.54.1_Standalone.html` | 157 PASS, 0 FAIL |
| `tests/e2e_update.py` | 15 PASS, alle Update-Checks bestanden |
| `npm run test:logbook` (neu) | 26 PASS: L5–L17 je HL-7-Entscheidung; L8 und L15 nur bei „isoliert“ |
| `node tools/story-play.cjs 1` (repariert) | Kapitel 1 gelöst, Abschluss-Feier geschlossen, Einsätze unverändert, keine Konsolenfehler |
| `node tools/fault-play.cjs --story 18` | 6/6, jeder Störfall mit kleinster Eingriffzahl, keine Konsolenfehler |
| `node tools/story-audit.cjs` (alle 154 Story-Aufgaben, jede Etage und 3D) | 0 Auffälligkeiten, keine Konsolenfehler |
| Screenshot E6 „Gekappt“ | Funkspruch mit Kasten „Neu: Gekappt · Ziel: höchstens 7 Eingriffe“ und Erklärung; Etagen-Tasten „Etage 1/2“ |

Befunde während des Tests:
- Erster Lauf `e2e_ui.py`: 1 FAIL, weil der Test noch die Handbuch-Überschrift „Ebenen“ erwartete. Test angepasst, danach 157/157.
- `story-audit.cjs` fand die 3D-Taste nach der Umbenennung „Ebenen“ → „Etagen“ nicht mehr (Timeout). Selektor unabhängig vom Wortlaut gemacht, danach 0 Auffälligkeiten.

Ergänzend gilt der Audit-Lauf aus `docs/STORY-AUDIT-V2.54.md` (Akt I–III bei beiden Entscheidungen vollständig gelöst); Bretter und Lösungen sind in V2.54.1 unverändert (`git diff levels/` nur Texte und Titel).
