# Testprotokoll V2.86.0 (26.12.2026) – Akt VII, Kapitel 41 „Keine Leitung ist sicher“

App-Build `6905f3794d`. Alle Browser-Prüfungen mit Chromium im Viewport 390 × 844, soweit nicht anders genannt; WebKit nur auf GitHub.
Kompletter Browser-Lauf in einer Kopie des Projekts: 83 von 83 Prüfläufen ohne Fehler.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | 28 Teile grün |
| Kapitel 41 per Antippen, beide HL-7-Entscheidungen | je 9 von 9, die beiden Schnitte mit genau dem Ziel (4 und 12 Eingriffe); Höhe 844/844, Feier zum Kapitelabschluss, keine Konsolenfehler |
| Eindeutigkeit (`story-qa`) | jede Aufgabe genau eine Lösung; drei Einfach, vier Mittel, zwei Schwer (Suchaufwand 108 bis 103.000) |
| Rohrpost nötig (VE1, VE4) | ohne Rohrpost auch mit reichlich Material keine Lösung, ohne Sperrzonen schon (`tests/stump.test.cjs`) |
| Hinweise | alle Hinweise mit den berechneten Lösungswegen verglichen |
| Neu erzeugen (`storybuild --check`) | Kapitel 12, 16 und 19–41: keine Abweichung |
| Browser-Test App / Einzeldatei | je 252 Prüfungen bestanden (4 neue) |
| Robustheit / Update | 20 / 15 Prüfungen bestanden |
| Logbuch, beide HL-7-Entscheidungen | 74 Prüfungen bestanden, L41 nur bei „isoliert“ |
| Übrige Story-Kapitel per Antippen, alle Prototypen | keine Fehler |
| Darstellungsprüfung aller Story-Missionen | AUFFÄLLIG: 0 |

**Nicht geprüft:** echtes iPhone, Spielgefühl.
