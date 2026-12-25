# Testprotokoll V2.81.0 (25.12.2026) – Prototyp „Stumpf“ (Akt VII)

App-Stand `a3cd30d`, Build `4d86297a06`. Alle Browser-Prüfungen mit Chromium, soweit nicht anders genannt im Viewport 390 × 844; WebKit nur auf GitHub.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | 27 Teile grün; neu: `tests/stump.test.cjs` |
| Löser gegen Spiel | 60 Zufallsbretter mit Stumpf, 41 Lösungen, keine Abweichung; bei 21 Brettern sperrt der Stumpf Wege |
| Löser ohne Stümpfe | 255 Bretter aus Story und Prototypen: Lösung, Lösungszahl und Suchschritte wie in V2.80.0 |
| Übungen per Antippen | 5 von 5, auch mit breiterer Ersatzschrift; Spielstand unverändert, keine Konsolenfehler |
| Feldgröße | Übungen 3 und 5: 52 px, kein Scrollen bei 390 × 844 und 390 × 780 |
| Browser-Test App / Einzeldatei | je 229 Prüfungen bestanden (10 neue zum Stumpf) |
| Robustheit / Update | 20 / 15 Prüfungen bestanden |
| Story-Kapitel 1–36 per Antippen, alle Prototypen, Logbuch (64) | keine Fehler |
| Darstellungsprüfung aller Story-Missionen | AUFFÄLLIG: 0 |
| Neu erzeugen (`storybuild --check`, `stumpgen write --check`) | keine Abweichung in den geprüften Kapiteln |

**Unterwegs behoben:** Eine Leitung, die vor der Sperrzone endet, verlor ihr offenes Ende (kein Hinweis auf dem Brett). Eine Meldung passte nicht in zwei
Zeilen (Fund der Robustheits-Prüfung), eine zweite nur mit breiterer Schrift und Werksstrom.

**Nicht geprüft:** echtes iPhone, Spielgefühl; Stümpfe zusammen mit Sammler, Kreuzung, Störfällen und Phasen.
