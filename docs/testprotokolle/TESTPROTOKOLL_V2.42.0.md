# Testprotokoll V2.42.0 – Story startet in 3D, Schachtrichtung wählbar

Datum: 18.12.2026 · Chromium (Playwright) 390 × 844, Node 22. **Nicht geprüft:** echtes iPhone/Safari.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | bestanden |
| `tools/story-play.cjs 1–6` (alle Story-Missionen von Akt I per Antippen) | alle gelöst, keine Konsolenfehler |
| `tools/fault-play.cjs --story 7` und `--choice isolate` | 9/9, Störfälle mit kleinster Eingriffzahl |
| `tools/story-audit.cjs` | 0 Befunde (Richtungspfeil auch in der Leiste mit sieben Knöpfen, X7) |
| Browser-Test `tests/e2e_ui.py index.html` | 154 PASS, 0 FAIL; neu: Start in 3D, Wechsel ▲/▼, Schacht nach unten, Ausweichen auf der obersten Etage mit Meldung |
| Update-Test `tests/e2e_update.py` | bestanden |
| Screenshots | 3D-Start (Kapitel 1 Mission 4), Schacht-Knopf mit ▼ und Meldung angesehen |
