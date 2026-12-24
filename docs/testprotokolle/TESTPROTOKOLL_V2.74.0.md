# Testprotokoll V2.74.0 (24.12.2026) – Prototyp „Sammler“

Stand `8f52308`, Build `06f6995519`. Alle Browser-Prüfungen mit Chromium im Viewport 390 × 844, WebKit nur auf GitHub.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | 26 Teile grün, neu `tests/merger.test.cjs` und `mergegen write --check` |
| Löser gegen Spiel mit Sammler | 43 kleine Bretter vollständig durchprobiert, dieselben 34 Lösungen (3 Bretter auch mit Splitter) |
| Alte gegen neue Spiellogik | 65.000 verfälschte Story-Bretter und rund 42.000 „Auto“-Vorschläge ohne Abweichung |
| Fünf Übungen `?sammler` per Antippen | 5 von 5, Höhe 844/844, keine Konsolenfehler, Spielstand unverändert; auch mit breiterer Ersatzschrift |
| Meldungen und Aufgaben zum Sammler | mit Ersatzschrift gemessen; zwei zu lange Meldungen gekürzt |
| „Auto“ in den Übungen | 63 von 64 Teilen sofort richtig oder als offen erkannt |
| Browser-Test App / Einzeldatei | je 200 Prüfungen bestanden |
| Robustheit / Update | 20 / 15 Prüfungen bestanden |
| Story-Kapitel 1–30 per Antippen, Prototypen, Logbuch | keine Fehler |
| Darstellungsprüfung aller Story-Missionen | AUFFÄLLIG: 0 |
| Kapitel 19–30 neu erzeugt | unverändert |

**Nicht geprüft:** echtes iPhone, Spielgefühl; Sammler zusammen mit Störfällen, Phasen und Rohrpost (kommt mit den Kapiteln).
