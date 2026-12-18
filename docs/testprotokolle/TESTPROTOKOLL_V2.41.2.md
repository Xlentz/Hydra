# Testprotokoll V2.41.2 – Darstellungsprüfung aller Story-Missionen

Datum: 18.12.2026 · Chromium (Playwright) 390 × 844, Node 22. **Nicht geprüft:** echtes iPhone/Safari.

| Prüfung | Ergebnis |
|---|---|
| `tools/story-audit.cjs` vor der Korrektur (60 Missionen, 136 Etagen-Ansichten, 48 3D-Ansichten) | 14 Befunde, alle „Beschriftung abgeschnitten“ (Kreuzung, Entfernen) in X1, X6, X7 |
| Durchsicht aller 184 Screenshots (10 Übersichtsbögen) | keine weiteren Darstellungsfehler; Mini-Karten ohne Messpunkte/Ventile (verbessert) |
| Bauteilleiste X7 nach der Korrektur | 390 px: 6 × 50 px + Drehen 46 px, alle Beschriftungen vollständig; 375 px: 47 px; 320 px: 38 px (unter 44 px, wie bisher bei sehr schmalen Geräten) |
| `tools/story-audit.cjs` nach der Korrektur | 0 Befunde, keine Konsolenfehler |
| `npm test` | bestanden |
| Browser-Test `tests/e2e_ui.py index.html` | 150 PASS, 0 FAIL |
| Update-Test `tests/e2e_update.py` | bestanden |
