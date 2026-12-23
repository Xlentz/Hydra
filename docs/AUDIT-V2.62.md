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
| G3 | 3 Mittel | 8 Texte in Akt IV ungenau (F5, F6, J1, Q5, I1, I6, I7, O4), z. B. „durch beide Netze“, obwohl nur Violett gekreuzt wird | Texte korrigiert |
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

## Etappe 3: Handlung, Schwierigkeit und Darstellung (V2.65.0)

### Funde
| Nr. | Stufe | Fund | Korrektur |
|---|---|---|---|
| H1 | 3 Mittel | Lange Titel und Kopfzeilen im Spielbildschirm mit „…“ abgeschnitten, z. B. „Die große Umleitung“ bei 390 px | Schrift wird passend verkleinert, notfalls zwei Zeilen (`fitHead`); mit normaler und breiter Ersatzschrift geprüft |
| H2 | 3 Mittel | Dr. Thea Lorentz in fünf Texten (A1, P6, W2, R16, R18) als Mann bezeichnet, in U7 als Frau | überall „sie“ |
| H3 | 3 Mittel | 375 px Breite: Schriftzug „HYDRALOGIC“ lief unter den Knopf, Ziele in „Der Riss“ angeschnitten, „SEKTOR NULL“ ragte über die Etagen-Taste | Abstände und Schrift für 371–389 px angepasst |
| H4 | 4 Gering | Kapitel 11 (Einleitung, V1): „Seit Vells Geräte schweigen“ widersprach D9, dort verstummt die Tiefe | Texte korrigiert |
| H5 | 4 Gering | B5: Cyan „steigt“ von oben bis ins Erdgeschoss; Q9: falscher Bezug „es“ | Texte korrigiert |
| H6 | 4 Gering | Fußzeile des Startbildschirms zeigte fest „V2.63.0“ | zeigt die Version des Builds |
| H7 | 4 Gering | Erklärkasten und Balken der Funkreserve stießen im Dialog an den Knopf | Abstand ergänzt |
| H8 | 4 Gering | „Auto“ und „Aufgabe anzeigen“ nur 40 px hoch tippbar | Tippfläche 46 px |
| H9 | 4 Gering | „SCHALTERHALLE“ u. a. reichten bis an den Rand der Etagen-Taste | Schrift angepasst |

### Geprüft
| Prüfung | Umfang | Ergebnis |
|---|---|---|
| C2 Handlung | alle Texte von Akt I–IV am Stück gelesen | Funde H2, H4, H5; Fragen unten |
| C2 HL-7 | per Programm: spricht nie, wenn isoliert; Basistexte ab Kapitel 7 nennen HL-7 nicht | kein Fehler |
| D1 Bildschirmgrößen | 256 Einsätze und 207 Story-Aufgaben (jede Etage, 3D) in 375 × 667, 390 × 664, 390 × 844, 430 × 932 | kein Scrollen im Spiel; Felder siehe unten |
| D2 Notch und Home-Leiste | nachgestellt für 375 × 812 und 390 × 844, dazu alle Dialoge | nichts verdeckt |
| D3 Etagen-Namen, Ziele, Schriftzug | alle Story-Aufgaben bei 360, 375, 390, 430 px | Funde H3, H9, danach alles passend |
| D4 Kontrast | Texte auf zehn Bildschirmen, gemessen am Bild | mehrere graue Kleintexte unter 4,5 : 1, siehe Fragen |
| D5 Screenshots | Bildschirme und Dialoge bei 390 und 375 px angesehen | Funde H3, H6, H7 |
| E6 Tempo | Prozessor sechsfach gebremst (Median) | Start 0,37 s, Tippen 34 ms, „Fluss testen“ 42 ms, Missionsliste 143 ms |

Feldgröße: ab 390 × 844 mindestens 44 px, außer Level 19 und 20 (9 Spalten, 39 px). Bei 375 px Breite haben die 8-spaltigen Bretter
knapp 42 px, bei niedrigen Fenstern (375 × 667, Safari mit Leisten) schrumpfen sie auf 33–41 px, damit nichts scrollt.

### Schwierigkeit
- **Einsätze** (Kennzahl, Median je Zehnerblock): Einfach 2,0 → 3,0, Mittel 5,1–6,4, Schwer 6,6 → 7,2, Experte 8,2 → 8,6. Innerhalb von
  Mittel fällt sie gegen Ende leicht ab. Einziger deutlicher Ausreißer nach oben: Einfach 33 „Zwei Teilungen, drei Farben“ (5,6 statt etwa 3,6).
- **Story** (Suchaufwand des Lösers): Akt I steigt bis Experte, Akt II beginnt wieder bei Einfach und endet mit Experte, Akt III bleibt meist
  Einfach bis Schwer, Akt IV steigt von Mittel bis Experte. Kapitel 15 springt von Einfach (Mission 6, 7) auf Experte (Mission 8).
  Bei Störfällen misst der Wert das Neulösen, nicht das Reparieren.

### Fragen an den Projektinhaber
1. **Zählung der Köpfe:** „zwei Köpfe unten“ (J9) und „brachen unten zwei Köpfe auf“ (Kapitel 22) passen nicht zum Ende von Akt IV, wo erst
   der dritte Kopf erscheint. Vorschlag: dort von zwei Quellen sprechen.
2. **„Chef“** als Anrede (I2, O2, O5) kommt sonst nirgends vor, und Mira ist selbst Schichtleitung. Vorschlag: streichen.
3. **I5** „Er hat Lorentz’ Notizen also doch nicht gelesen“ widerspricht E5 und L17, wo Vell die Warnungen kennt. Vorschlag: umformulieren.
4. **Graue Kleintexte aufhellen** (Dienstgrade, Logbuch, Fußzeilen)? Vorschlag: ja, auf mindestens 4,5 : 1.
5. **Offene Aufgabenbeschreibung (ⓘ):** Das Spiel scrollt dann, z. B. Level 250 um 121 px (390 × 844) und 161 px (375 × 812). Das Brett zu verkleinern ergäbe 26-px-Felder. Vorschlag: als
   Fenster über dem Brett zeigen.
6. **Einfach 33** eine Stufe höher einordnen oder so lassen? Vorschlag: so lassen, die Reihenfolge veröffentlichter Level bleibt stabil.

→ Alle sechs am 23.12.2026 mit „K“ wie vorgeschlagen entschieden, umgesetzt in V2.66.0 (Punkt 6: bleibt so).

## Etappe 4: Restkorrekturen, Testlauf, Dokumentation (V2.66.0)

| Punkt | Ergebnis |
|---|---|
| Frage 1 | J9 (beide Fassungen) und Rückblick Kapitel 22: „zwei neue Quellen“ statt „zwei Köpfe“. Lorentz’ Satz „Ein Turm, ein Kopf“ (L20) bleibt als ihre Rechnung stehen |
| Frage 2 | „Chef“ in I2, O2 und O5 gestrichen |
| Frage 3 | I5: Vell kennt die Warnung; die Auflösung gibt weiterhin Brandt nach der Mission |
| Frage 4 | graue Kleintexte (Dienstgrade, Logbuch, Missionsliste, Fußzeilen, Etagen-Tasten) aufgehellt, gemessen mindestens 4,5 : 1; ausgenommen gesperrte Einträge, leere Sterne und Beschriftungen auf der Karte |
| Frage 5 | Aufgabe (ⓘ) liegt als Fenster über dem Brett; nichts verschiebt sich, Tippen daneben schließt sie, ohne ein Teil zu setzen. Alle 256 Einsätze bei 390 × 844 und 375 × 667 ohne Scrollen |
| F3 Testlauf | Story-Kapitel 1–24, Prototypen, Logbuch, Darstellungs- und Qualitätsprüfung laufen jetzt bei jedem Push auf GitHub (Job `story-tests`, vier Gruppen), vorher nur von Hand |
| F4 Dokumentation | README, CLAUDE.md, ROADMAP und Handbuch im Spiel abgeglichen; Handbuch nennt jetzt die markierte Fehlerstelle |

## Abschluss
**Umfang:** 256 Einsätze, 207 Story-Aufgaben, alle Bildschirme, Spielstand, Offline- und Update-Ablauf, Prüfwerkzeuge.

**Ergebnis:** Alle Einsätze und Story-Aufgaben sind lösbar. Spiel und Löser arbeiten nach denselben Regeln. Die Funde aller Etappen stehen
in den Tabellen oben und sind behoben oder als Entscheidung festgehalten.

**Grenzen:** Geprüft wurde in Chromium und WebKit, nicht auf einem echten iPhone. Haptik, Ton und Spielgefühl sowie die gefühlte Schwierigkeit
kann nur ein Spieltest zeigen. Der Suchaufwand des Lösers ist dafür nur ein Anhaltspunkt.

**Bewusst so gelassen:**
- Level 19 und 20 (9 Spalten) haben bei 390 px Breite 39-px-Felder; bei 375 px Breite liegen auch 8-spaltige Bretter knapp unter 44 px.
- „Einfach 33“ ist schwerer als seine Nachbarn; die Reihenfolge veröffentlichter Level bleibt stabil.
- Kapitel 15 springt am Ende von Einfach auf Experte.

**Offene Fäden der Handlung für Akt V und später:** Verbleib von Dr. Lorentz, Handschrift des Zettels L3, zehnter Ausgang (L15),
Vorgänger von HL-7, Talsperre.
