# Testprotokoll V2.88.0 (27.12.2026) – Prototyp „Ausbrennen“ (Akt VIII)

App-Stand `60ec499`, Build `d678fa467e`. Alle lokalen Browser-Prüfungen mit Chromium im Viewport 390 × 844, soweit nicht anders genannt; WebKit nur auf GitHub.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | 30 Teile grün; neu: `tests/fire.test.cjs`, `tools/firegen.cjs write --check` |
| Löser gegen Spiel | 60 Zufallsbretter mit Feuer, 74 Lösungen, keine Abweichung; 28 Bretter sind nur mit Feuer lösbar |
| Bisherige Story-Bretter | 477 Bretter (je Phase): Lösung, Lösungszahl, Suchschritte und Spielergebnis wie in V2.87.0; bei 27 davon Suche nach 400.000 Schritten abgebrochen |
| Übungen | 5 von 5 per Antippen gelöst (mit breiterer Ersatzschrift), genau eine Lösung, ohne Feuer unlösbar; Spielstand unverändert, keine Konsolenfehler |
| Höhe | 844/844 px, kein Scrollen |
| Browser-Test App / Einzeldatei | je 266 Prüfungen bestanden (10 neue zum Feuer) |
| Robustheit / Update / Logbuch | 20 / 15 / 76 Prüfungen bestanden |
| Story-Kapitel 1–42 per Antippen, alle Prototypen | keine Fehler (kompletter Lauf: 88 Prüfläufe) |
| Darstellungsprüfung aller Story-Missionen | AUFFÄLLIG: 0 |
| GitHub-Testlauf 52142794197 | alle sieben Teile grün, auch mit WebKit |

**Farbvergleich:** Feuer neben Orange an Übung 2 mit vertauschter Farbe auf Bildschirmfotos angesehen (Brett, 3D, Fluss-Test); klar zu unterscheiden.

**Unterwegs behoben:** Der Zielanzeige des Feuers fehlte der Rahmen, der Pfeil am Brenner war kaum zu sehen, im Fluss-Test fehlte der helle Kern.

**Nicht geprüft:** echtes iPhone, Spielgefühl; Feuer zusammen mit Umspannern, Störfällen und Phasen.
