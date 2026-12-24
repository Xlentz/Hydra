# Testprotokoll V2.69.0

App-Stand `915e289` (Build `4e5d9c9c7d`). Umgebung: Linux-Container, Node 22, Chromium (Playwright); auf GitHub zusätzlich WebKit.
Nicht geprüft: echtes iPhone, installierte App, Spielgefühl und empfundene Schwierigkeit.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (24 Teile) | grün, neu: Fundtext der 22 Werkstatt-Teile |
| Kapitel 26 per Antippen (`tools/story-play.cjs 26`) | 9 von 9 gelöst, Logbuch L25 gefunden, Abschluss-Feier, Höhe 844/844, keine Konsolenfehler |
| `tests/e2e_ui.py`, App und Einzeldatei | erster Lauf je 185 PASS, 1 FAIL (Fehler im neuen Test, siehe unten) |
| `tests/e2e_robust.py`, `tests/e2e_update.py` | 20 und 15 PASS |
| Story-Kapitel 1–25 per Antippen, Prototypen Störfall, Rohrpost, Nachwachsen, Umspanner | alle gelöst, 0 FAIL |
| `npm run test:logbook` | 42 PASS |
| `story-audit` in drei Teilen (jede Etage, 3D, Feldgröße, Etagen-Namen) | 0 Auffälligkeiten |

**Suchaufwand Kapitel 26** (`tools/story-qa.cjs`, je genau eine Lösung): R22 370 (Einfach); TB1 1.387, TB2 3.987, TB3 5.508, TB4 6.353,
TB5 12.334, TB6 10.296, TB7 32.946 (Mittel); TB8 178.725 (Schwer).

- Die neue Prüfung „Kapitel 26: geöffnet“ las den ersten Kapitelblock der Seite (Kapitel 25). Die App zeigte Kapitel 26 richtig; der Test
  sucht jetzt den passenden Block.
- Hinweise beider Stufen gegen die berechneten Lösungswege gelesen. Alle drei Umspanner in TB3 und TB8 haben offene Ein- und Ausgänge.
- Screenshots angesehen. Dabei aufgefallen: Aufgabentexte, die in der zweizeiligen Meldung mit „…“ enden. Fünf in Kapitel 26 gekürzt;
  in den Kapiteln 1–25 betrifft es 89 von 216 Texten (Volltext hinter ⓘ), noch nicht geändert.
- Nachtrag: Wiederholung nach der Testkorrektur (`73fd92c`): App und Einzeldatei je 186 PASS, 0 FAIL; GitHub-Testlauf vollständig grün, auch mit WebKit.
