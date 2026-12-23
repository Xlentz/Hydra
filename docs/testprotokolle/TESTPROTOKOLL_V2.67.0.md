# Testprotokoll V2.67.0

App-Stand `d208236` (Build `fa71d7bde6`). Umgebung: Linux-Container, Node 22, Chromium (Playwright); auf GitHub zusätzlich WebKit.
Nicht geprüft: echtes iPhone, installierte App, Spielgefühl und Verständlichkeit der Regeln.

| Prüfung | Ergebnis |
|---|---|
| `npm test` mit neuem `tests/trafo.test.cjs`, `npm run storycheck` | grün |
| Umspanner-Test: Regeln, 90 Zufallsbretter Löser gegen Spiel, Eindeutigkeit, Hinweise, Auto | 0 Abweichungen, Auto 71 von 71 Teilen |
| Umbau der Spiellogik gegen den alten Stand: 222 Story-/Prototyp-Bretter, 12.780 Simulationen | 0 Abweichungen |
| `node tools/fault-play.cjs --trafo` | 5 von 5 gelöst, kein Scrollen, Spielstand unverändert |
| `tests/e2e_ui.py`, App und Einzeldatei * | je 180 PASS, 0 FAIL |
| `tests/e2e_robust.py`, `tests/e2e_update.py` | 20 und 15 PASS |
| Story-Kapitel 1–24 per Antippen, Prototypen Störfall, Rohrpost, Nachwachsen * | alle gelöst, 0 FAIL |
| `npm run test:logbook`, `story-audit` in drei Teilen, `story-qa` * | 38 PASS, 0 Auffälligkeiten |
| Etagen-Namen in 3D: 126 Missionen, 303 Namen bei 390 × 844, 390 × 780 und 375 × 667 | alle ganz sichtbar, Abstand zum Rand ≥ 11,6 px |

\* Lokal am Stand `3a49758` gelaufen. Danach wurde nur ein Meldungstext am Umspanner gekürzt; GitHub prüft den Endstand vollständig.

- **Gefunden und behoben:** Die Meldung am Umspanner war zu lang für zwei Zeilen (`e2e_robust.py`). Etagen-Namen waren in V2.66.0 bei
  390 × 844 teils abgeschnitten (kleinster Wert 58 px außerhalb); `story-audit` prüft das seitdem und schlägt am alten Stand an.
- Screenshots aller fünf Übungen, der 3D-Ansicht im Fluss und zweier Story-Missionen vorher/nachher angesehen.
