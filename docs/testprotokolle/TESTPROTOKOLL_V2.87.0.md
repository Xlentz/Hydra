# Testprotokoll V2.87.0 (26.12.2026) – Akt VII, Kapitel 42 „Ausnahmezustand“ (Finale)

App-Build `c3e6a1fbcd`. Alle Browser-Prüfungen mit Chromium im Viewport 390 × 844, soweit nicht anders genannt; WebKit nur auf GitHub.
Kompletter Browser-Lauf in einer Kopie des Projekts: 86 von 86 Prüfläufen ohne Fehler.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | 28 Teile grün |
| Kapitel 42 per Antippen, beide HL-7-Entscheidungen | je 6 von 6, Phasen und Störfall mit genau dem Ziel (9, 14, 9, 5 und 14 Eingriffe); Höhe 844/844, Akt-Feier, keine Konsolenfehler |
| Eindeutigkeit (`story-qa`) | jede Aufgabe genau eine Lösung; eine Mittel, vier Schwer, eine Experte (Suchaufwand 25.000 bis 1,5 Millionen) |
| Doppelter Schnitt | zwei Stümpfe am alten Platz, je zwei neue Quellen (`tests/cut.test.cjs`, `tests/phase.test.cjs`) |
| Hinweise | alle Hinweise mit den berechneten Lösungswegen verglichen |
| Neu erzeugen (`storybuild --check`) | Kapitel 12, 16 und 19–42: keine Abweichung |
| Browser-Test App / Einzeldatei | je 256 Prüfungen bestanden (4 neue) |
| Robustheit / Update | 20 / 15 Prüfungen bestanden |
| Logbuch, beide HL-7-Entscheidungen | 76 Prüfungen bestanden, L42 bei beiden |
| Übrige Story-Kapitel per Antippen, alle Prototypen | keine Fehler |
| Darstellungsprüfung aller Story-Missionen | AUFFÄLLIG: 0 |

**Behoben im Prüfwerkzeug:** Beim Lösen von Störfällen wurden entfernte Schachtenden doppelt gezählt; „Zwölf Uhr eins“ schien deshalb zunächst 16 statt 14 Eingriffe zu brauchen.

**Nicht geprüft:** echtes iPhone, Spielgefühl.
