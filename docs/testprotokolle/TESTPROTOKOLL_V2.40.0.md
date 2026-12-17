# Testprotokoll V2.40.0 – Akt-Gerüst und Kapitel 7 „Risse im Sockel“

Datum: 17.12.2026 · Umgebung: Chromium (Playwright) im iPhone-Viewport 390 × 844, Node 22. **Nicht geprüft:** echtes
iPhone/Safari.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (Node-Tests, Levelcheck 256 Level, Story-Build, Build-Aktualität) | bestanden |
| `tests/fault.test.cjs`: 5 Prototyp- und 6 Story-Störfälle (gültiges Startbrett, eindeutige Reparatur, kleinste Eingriffszahl) | bestanden |
| `tests/story-save.test.cjs`: XP Kapitel 7–12, Funkreserve Akt I (12), HL-7 +2, Störfall-Ziel +1 | bestanden |
| `npm run storyqa`: Kapitel 7, alle Missionen eindeutig; Suchaufwand 30 bis 9 000 | bestanden |
| `node tools/fault-play.cjs --story 7` (HL-7 neu gestartet): 9/9 Missionen per Antippen, Störfälle mit der kleinsten Eingriffszahl, Siegfenster „+1 Funkspruch“, Höhe 844/844, keine Konsolenfehler | bestanden |
| dasselbe mit `--choice isolate` | bestanden |
| `node tools/story-play.cjs 1` (Akt I unverändert spielbar) | bestanden |
| Browser-Test `tests/e2e_ui.py index.html`, erster Lauf | 144 PASS, 2 FAIL – beide im Test: Er setzte alle Story-Missionen einschließlich Kapitel 7 als gelöst (XP 16 000 statt 14 300) und erwartete nach der Entscheidung weiter die Ansicht von Akt I. Test auf Akt I beschränkt, neue Prüfung „Nach Entscheidung 1: Übersicht wechselt zu Akt II“. Abschnitt erneut: alle bestanden |
| neue Browser-Prüfungen: Akt II ohne Entscheidung gesperrt, nach Entscheidung geöffnet, 10 Funksprüche mit HL-7-Bonus, Akt I mit „Weiter zu Akt II“, Briefing HL-7 mit Ziel, Zähler 0/2, Bruchstelle, kein Scrollen | bestanden |
| Browser-Test `tests/e2e_ui.py index.html`, vollständiger zweiter Lauf (Commit `1dabf26`) | 147 PASS, 0 FAIL |
| Update-Test `tests/e2e_update.py` | bestanden |

Korrektur während des Tests: Die Funkspruch-Anzeige im Spielkopf zählte nach einem erreichten Störfall-Ziel erst
nach dem Verlassen hoch (`radioChipUpdate()` im Siegfall ergänzt).

Screenshots angesehen: Akt-Auswahl mit Akt II, Störfall RS1 (Start), Siegfenster RS1 mit „+1 Funkspruch“.
