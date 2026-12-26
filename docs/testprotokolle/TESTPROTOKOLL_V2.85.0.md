# Testprotokoll V2.85.0 (26.12.2026) – Akt VII, Kapitel 40 „Aus eins mach zwei“

App-Build `c1a6b91f25`. Alle Browser-Prüfungen mit Chromium im Viewport 390 × 844, soweit nicht anders genannt; WebKit nur auf GitHub.
Kompletter Browser-Lauf in einer Kopie des Projekts: 80 von 80 Prüfläufen ohne Fehler.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | 28 Teile grün (neu: `tests/cut.test.cjs`) |
| Kapitel 40 per Antippen, beide HL-7-Entscheidungen | je 9 von 9, jede Phase mit genau dem Ziel an Eingriffen; Höhe 844/844, Wiedereinstieg und „Phase neu beginnen“, Feier zum Kapitelabschluss, keine Konsolenfehler |
| Eindeutigkeit (`story-qa`, Phasen-Test) | jede Phase genau eine Lösung; zwei Einfach, fünf Mittel, zwei Schwer (Suchaufwand 850 bis 302.000) |
| Hinweise | alle Hinweise mit den berechneten Lösungswegen verglichen |
| Neu erzeugen (`storybuild --check`) | Kapitel 19–40 (die Phasen- und Stumpf-Kapitel): keine Abweichung |
| Browser-Test App / Einzeldatei | je 248 Prüfungen bestanden (4 neue) |
| Robustheit / Update | 20 / 15 Prüfungen bestanden |
| Logbuch, beide HL-7-Entscheidungen | 72 Prüfungen bestanden, L40 bei beiden |
| Übrige Story-Kapitel per Antippen, alle Prototypen | keine Fehler |
| Darstellungsprüfung aller Story-Missionen | AUFFÄLLIG: 0 |

**Nicht geprüft:** echtes iPhone, Spielgefühl.
