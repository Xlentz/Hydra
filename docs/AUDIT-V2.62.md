# Audit Hydra-Logic (Stand V2.62.0) – Ergebnisse

Plan und Vorgehen: `docs/AUDIT-PLAN.md`. Geprüft in Chromium unter Linux; echtes iPhone, Safari und Spielgefühl sind nicht geprüft.

## Etappe 1: Bedienung und Technik (23.12.2026) – Korrekturen in V2.63.0

### Funde
Alle Funde wurden in V2.62.0 nachgestellt. „Test“ = `tests/e2e_robust.py`; dort schlägt die Prüfung mit V2.62.0 fehl und besteht mit V2.63.0.

| Nr. | Stufe | Fund in V2.62.0 | Korrektur in V2.63.0 | Test |
|---|---|---|---|---|
| F1 | 1 Kritisch | Story: Wer in den etwa 1,6 s nach grünem Test „Zurück“ tippt, verliert den Sieg (nicht gespeichert) | „Zurück“ löst den wartenden Abschluss sofort aus | ja |
| F3 | 1 Kritisch | Zwei offene Fenster: Speichern im zweiten überschreibt den Fortschritt aus dem ersten | anderes Fenster wird erkannt, dessen Stand übernommen | ja |
| F4 | 1 Kritisch | Netz hängt oder Server antwortet mit Fehler 503: App startet nicht (über 25 s), obwohl alles offline gespeichert ist | nach 4 s bzw. sofort bei Serverfehler Start aus dem Offline-Cache, ohne alte und neue Dateien zu mischen | ja |
| F5 | 1 Kritisch | Beschädigter Spielstand: leerer Bildschirm oder Absturz einzelner Ansichten; nicht lesbarer Stand wird still überschrieben | Werte werden beim Laden geprüft; nicht lesbarer Stand bleibt als Kopie erhalten, mit Meldung | ja |
| F2 | 2 Hoch | Doppeltipp auf den Hinweis-Knopf kauft zwei Funksprüche | ein Kauf je halbe Sekunde | ja |
| F16 | 2 Hoch | Nachwachsen: Wer in der Wartezeit nach grünem Test ein Teil entfernt, kommt trotzdem in die nächste Phase, mit kaputtem Netz | Abschluss gilt nur, solange das geprüfte Netz unverändert ist | ja |
| F7 | 3 Mittel | Tippen neben den Sieg-Dialog verwirft die einmalige Abschluss-Feier, im Finale von Akt I auch die Entscheidung | Tippen daneben und Escape wirken wie „Weiter“ | ja |
| F13 | 3 Mittel | 35 von 94 Meldungen brauchten mehr als zwei Zeilen und wurden abgeschnitten, oft genau an der Ursache | Texte gekürzt; gemessen mit einer breiten Schrift als Reserve, weil das iPhone eine andere Schrift nutzt als der Testrechner | ja (Fehlermeldungen der Engine) |
| F8 | 4 Gering | Einsatz nach dem Test sofort verlassen, nächste Mission öffnen: Sieg-Dialog erscheint über der falschen Mission | wie F1 | ja |
| F6 | 4 Gering | Drei Phasen: erneuter Test nach dem Sieg zeigt „undefined Eingriffe“ | Eingriffe bleiben gemerkt | ja |
| F9 | 4 Gering | Rückgängig und Neustart speichern das Story-Brett nicht sofort; in der Einzeldatei fehlt das Sichern beim Verlassen | beides ergänzt | ja |
| F10 | 4 Gering | Nach fehlgeschlagenem Import reagiert dieselbe Datei nicht mehr; Import übernimmt fremde Einstellungen | behoben, nur bekannte Schalter | ja |
| F11 | 4 Gering | Störfall „Neu starten“ fragt, ob alle Rohre entfernt werden sollen, stellt aber das alte Netz wieder her | Text passt | ja |
| F12 | 4 Gering | Auto-Knopf wechselt die Schreibweise („Auto an“ → „AUTO AUS“) | einheitlich | ja |
| F14 | 4 Gering | Handbuch und Funkreserve nennen erreichte Eingriffsziele nicht als Nachschub; Störfall-Eintrag kennt nur zwei der fünf Arten | ergänzt | – |
| F15 | 4 Gering | Werkzeug `story-play` rechnet bei der Werkstatt in Kapitel 14 endlos | nutzt dort den Löser | – |

### Ohne Befund
| Prüfung | Umfang | Ergebnis |
|---|---|---|
| A1 Tipp-Aufwand | 256 Einsätze, 94 Story-Neubauten (ohne Phasen und Störfälle), Bau in Flussrichtung mit „Auto“ | 1,8 bzw. 1,9 Tipps je Teil einschließlich Bauteil- und Etagenwechsel; in den Einsätzen 955 Nachdreh-Tipps auf 4.635 Teile (altes „Auto“, Etappe 2) |
| A2 „Auto“ | Störfälle: 58 Bretter, 162 Teile; Phasen: 64 Bretter, 547 Teile | in Flussrichtung 98,8 % und 99,6 % ohne Nachdrehen, rückwärts 88,9 % und 91,0 %; kein richtig liegendes Teil verdreht |
| A4 Rückgängig | Zufallsfolgen auf 8 Brettern | immer zurück zum Ausgangsbrett |
| A5, A7 | sofortiges Neuladen, mehrfaches Tippen auf „Testen“, Mission zweimal lösen | nichts verloren, XP nur einmal |
| A6 Einstieg | neuer Spielstand bis zur ersten Mission und Story-Mission | keine Fehler |
| E1 | voller Speicher | Meldung, kein Absturz |
| E2 | Export und Import | Rundlauf identisch; Programmcode in Importdateien wird nicht ausgeführt |
| E3 | Update während einer Mission | wie vorgesehen erst beim Verlassen (`tests/e2e_update.py`) |
| E5 Engine gegen Löser | 6.454 lösbare Zufallsbretter mit allen Bauteilen | keine Abweichung |

### F1 Blinde Flecken der Tests
Elf absichtliche Fehler in einer Wegwerf-Kopie, geprüft mit `npm test`:

| Absichtlicher Fehler | Erkannt durch |
|---|---|
| Ventil lässt jede Richtung zu | `layers.test` |
| Ventil lässt jede Farbe zu | `layers.test` |
| Senke von jeder Seite | `story.test` |
| Rohrpost von jeder Seite | `tube.test` |
| Zwei Farben teilen ein Rohr | `tube.test` |
| Story-XP Kapitel 24 falsch | `story-save.test` |
| Werkstatt gibt keinen Funkspruch | `story-save.test` |
| **Bauteil-Limit auf Etagen aus** | **nicht erkannt** → Prüfung in `tests/layers.test.cjs` ergänzt |
| **Sterne-Regel erst ab 5 Fehlversuchen** | **nicht erkannt** → Prüfung in `tests/e2e_robust.py` ergänzt |
| Story-Bretter werden beim Laden verworfen | `story-save.test` |
| **Störfall-Ziel um 1 zu großzügig** | **nicht erkannt** → Prüfung in `tests/e2e_robust.py` ergänzt |

Die drei Lücken waren blinde Flecken der Tests, keine Fehler der App. Die neuen Prüfungen schlagen mit dem jeweiligen Fehler an. Splitter und
Kreuzung sind im Limit-Test nicht enthalten, weil die Prüfbretter sie nicht verwenden.

### Fragen an den Projektinhaber
1. **Fehlerstelle in den Einsätzen markieren?** Die Story markiert nach einem fehlgeschlagenen Test das Feld, an dem es hakt, die Einsätze nicht.
2. **Vorwarnung vor dem ersten Hinweis in den Einsätzen?** Er kostet einen Stern, ohne dass die App vorher darauf hinweist.

→ Beide am 23.12.2026 mit „ja“ entschieden und in V2.64.0 umgesetzt.

## Etappe 2: Einsätze und Story-Inhalte (V2.64.0)

### Funde
| Nr. | Stufe | Fund | Korrektur |
|---|---|---|---|
| G1 | 3 Mittel | „Auto“ in den Einsätzen richtete nur zu offenen Rohrenden aus: 77,3 % der Teile richtig in Flussrichtung, 68,5 % rückwärts | Logik der Story, erweitert um feste Portale: 99,8 % und 88,9 % |
| G2 | 3 Mittel | 14 Hinweise der Einsätze passten nicht genau zum Brett (Level 7, 162, 165, 175, 192, 194, 200, 207, 212, 219, 225, 228, 230, 243), z. B. „Messpunkt in der Ecke“, obwohl er am Rand liegt | Texte korrigiert |
| G3 | 3 Mittel | 9 Texte in Akt IV ungenau (F5, F6, J1, Q5, I1, I6, I7, O4), z. B. „durch beide Netze“, obwohl nur Violett gekreuzt wird | Texte korrigiert |
| G4 | 4 Gering | Titel „Baustrom“ in Akt IV zweimal (F1, I3) | I3 heißt „Freigelegt“ |
| G5 | 4 Gering | Rote Fehlermarkierung blieb nach „Rückgängig“ und „Neu starten“ stehen (Story) | wird gelöscht |
| G6 | 4 Gering | Falsch gedrehter Splitter: allgemeine Meldung in den Einsätzen, genaue in der Story | überall die genaue |
| G7 | 4 Gering | Alte Bildschirmfotos im Hauptordner des Repositorys | entfernt |

### Geprüft
| Prüfung | Umfang | Ergebnis |
|---|---|---|
| B1 Einsätze lösen | alle 256 im Browser per Antippen vom leeren Brett | alle gelöst |
| B2 Hinweis 3 (Weg der ersten Farbe) | 231 generierte Level, per Programm | alle richtig |
| B2 Hinweis 2 | 111 nach Schablone per Programm, 145 frei geschriebene von Hand gegen den Lösungsweg | Funde G2 |
| B2 Beschreibungen | Level 26–256: Zahl der Senken, Splitter, Portale, Messpunkte, Ventile per Programm | alle richtig |
| B3 Texte Level 1–25 | alle von Hand gegen den Lösungsweg | Level 7 (in G2) |
| B5 Doppelte Bretter | alle Einsätze und einstöckigen Story-Aufgaben, auch gedreht und gespiegelt | keine |
| C1 Akt IV | alle 53 Aufgaben, je Phase von Hand gegen Brett und Lösung: Funksprüche, Nachwachs-Texte, Hinweise, Logbuch | Funde G3, G4 |
| C3 Bauteile in Hinweisen | alle 24 Kapitel per Programm | kein Hinweis nennt ein Teil, das es nicht gibt |
| C4 Funkreserve | höchstens 142 Funksprüche (+2 bei Neustart von HL-7), alle Hinweise zusammen kosten 414 | knapp genug, kein Fehler |
| Gleiche Regeln in Einsätzen und Story | 10.240 veränderte Bretter in beiden Rechenwegen | immer dasselbe Ergebnis |

Gleiche Titel gibt es noch dreimal zwischen Einsätzen und Story („Getrennte Netze“, „Gegenläufig“, „Kaskade“). Das stört nicht, weil
beide Bereiche getrennt sind; unverändert gelassen.
