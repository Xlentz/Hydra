# Testprotokoll V2.43.0 – Akt II: Kapitel 8 „Neue Abnehmer“ und Kapitel 9 „Keller 1“

Datum: 18.12.2026 · Chromium (Playwright) 390 × 844, Node 22. **Nicht geprüft:** echtes iPhone/Safari, gefühlte
Schwierigkeit beim Spielen.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | bestanden (Levelcheck 256 Level, 0 Fehler, 1 bekannte Warnung zu Level 16) |
| `tools/storybuild.cjs --check` | Kapitel 1–9 und Prototyp unverändert bzw. aktuell; neue Prüfung „keine leere Etage“ ohne Befund in Kapitel 1–8 |
| `tools/fault-play.cjs --story 8` und `--choice isolate` | 9/9, alle Störfälle mit kleinster Eingriffzahl, Höhe 844/844, keine Konsolenfehler |
| `tools/fault-play.cjs --story 9` und `--choice isolate` | 10/10, alle Störfälle mit kleinster Eingriffzahl, Höhe 844/844, keine Konsolenfehler |
| `tools/story-audit.cjs` (alle Story-Missionen, jede Etage und 3D) | 0 Befunde, keine Konsolenfehler; Screenshots von U3, U7, U9 angesehen (Etagen-Namen „Sockel“, „Keller 1“, „Keller 2“) |
| `tools/story-qa.cjs` | alle Missionen eindeutig; Kapitel 8 Einfach bis Experte (N8), Kapitel 9 Einfach bis Schwer |
| Browser-Test `tests/e2e_ui.py index.html` | 154 PASS, 0 FAIL |
| Update-Test `tests/e2e_update.py` | bestanden |
