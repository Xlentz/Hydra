# Testprotokoll V2.84.0 (26.12.2026) – Akt VII, Kapitel 39 „Der erste Schnitt“

App-Build `65b25655d4`. Alle Browser-Prüfungen mit Chromium im Viewport 390 × 844, soweit nicht anders genannt; WebKit nur auf GitHub.
Kompletter Browser-Lauf in einer Kopie des Projekts: 76 von 76 Prüfläufen ohne Fehler.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | 27 Teile grün |
| Kapitel 39 per Antippen, beide HL-7-Entscheidungen | je 10 von 10 mit genau dem Ziel an Eingriffen gelöst; Höhe 844/844, Feier zum Kapitelabschluss, keine Konsolenfehler |
| Eindeutigkeit (`story-qa`) | jedes Brett genau eine Lösung; zwei Einfach, sechs Mittel, zwei Schwer (Suchaufwand 106 bis 170.000) |
| Hinweise | alle Hinweise mit den berechneten Lösungswegen verglichen |
| Neu erzeugen (`storybuild --check 39`) | keine Abweichung |
| Browser-Test App / Einzeldatei | je 244 Prüfungen bestanden (4 neue) |
| Robustheit / Update | 20 / 15 Prüfungen bestanden |
| Logbuch, beide HL-7-Entscheidungen | 70 Prüfungen bestanden, L39 bei beiden |
| Übrige Story-Kapitel per Antippen, alle Prototypen | keine Fehler |
| Darstellungsprüfung aller Story-Missionen | AUFFÄLLIG: 0 |

**Angepasster Test:** `tests/fault.test.cjs` berücksichtigt jetzt, dass beim Überbauen eines Schachtendes auch das andere Ende verschwindet. Die App
verhielt sich schon vorher so; der Test meldete deshalb bei „Ortswechsel“ zu Unrecht einen Fehler.

**Nicht geprüft:** echtes iPhone, Spielgefühl.
