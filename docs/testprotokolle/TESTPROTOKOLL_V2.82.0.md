# Testprotokoll V2.82.0 (26.12.2026) – Akt VII, Kapitel 37 „Betreten verboten“

App-Build `65a37e1ac7`. Alle Browser-Prüfungen mit Chromium im Viewport 390 × 844, soweit nicht anders genannt; WebKit nur auf GitHub.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | 27 Teile grün; Story-Tests kennen jetzt Stümpfe (Werkstatt „Isolator“, Vergleich auf doppelte Bretter) |
| Kapitel 37 per Antippen | 9 von 9 gelöst, breitere Ersatzschrift ebenso; Höhe 844/844, Feier zum Kapitelabschluss, keine Konsolenfehler |
| Eindeutigkeit (`story-qa`) | jedes Brett genau eine Lösung; vier Einfach, fünf Mittel (Suchaufwand 69 bis 32.000) |
| Neu erzeugen (`storybuild --check 37`) | keine Abweichung |
| Browser-Test App / Einzeldatei | je 236 Prüfungen bestanden (7 neue) |
| Robustheit / Update | 20 / 15 Prüfungen bestanden |
| Logbuch, beide HL-7-Entscheidungen | 66 Prüfungen bestanden, L37 bei beiden |
| Story-Kapitel 1–36 per Antippen, alle Prototypen | keine Fehler |
| Darstellungsprüfung aller Story-Missionen | AUFFÄLLIG: 0 |

**Unterwegs behoben (nur im Test):** Der Browser-Test brach im ersten Lauf ab, lokal und auf GitHub mit WebKit. Nach dem Finale von Akt VI zeigt die
Story-Übersicht jetzt Akt VII; der Test suchte dort noch den Abschlusstext von Akt VI. Er tippt Akt VI nun zuerst an. Die App blieb unverändert.

**Nicht geprüft:** echtes iPhone, Spielgefühl.
