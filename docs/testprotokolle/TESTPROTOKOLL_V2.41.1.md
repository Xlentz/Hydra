# Testprotokoll V2.41.1 – Messpunkte auf Etagen-Brettern sichtbar

Datum: 18.12.2026 · Chromium (Playwright) 390 × 844, Node 22. **Nicht geprüft:** echtes iPhone/Safari.

| Prüfung | Ergebnis |
|---|---|
| B1 „Kontrollpunkt“: Solver | genau eine Lösung, Engine bestätigt |
| Screenshot B1 vorher/nachher (untere Etage) | vorher weißer Rahmen ohne Raute; nachher cyanfarbene Raute „A“ |
| Screenshot B8 „Doppelkontrolle“ (Ventil und Messpunkt, drei Etagen) | Ventil und Messpunkt farbig |
| `npm test` | bestanden |
| Story-Abschnitt des Browser-Tests (inkl. neuer Prüfung „Messpunkt auf Etagen: Raute in der Farbe der Leitung“) | 0 Fehler |
| Browser-Test `tests/e2e_ui.py index.html` vollständig | 150 PASS, 0 FAIL |
| Update-Test `tests/e2e_update.py` | bestanden |
