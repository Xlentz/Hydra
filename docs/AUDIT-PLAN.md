# Auditplan Hydra-Logic (Stand V2.62.0, 23.12.2026)

Status: **freigegeben am 23.12.2026 mit allen vier Vorschlägen aus Abschnitt 8.** Etappe 1 abgeschlossen mit V2.63.0. Etappe 2 mit V2.64.0, Etappe 3 mit V2.65.0. Etappe 4 mit V2.66.0, Audit damit abgeschlossen.

## 1. Ziel und Leitgedanke
Das Audit soll Mängel finden, die die vorhandenen Tests **nicht** sehen. Anlass: „Auto“ in der Story richtete nur 57 % der Teile
richtig aus, und jeder Testlauf war trotzdem grün, weil die Durchspiel-Werkzeuge falsch liegende Teile selbst nachdrehen.
Deshalb gilt für jeden Bereich zuerst die Frage: *Was könnte kaputt oder lästig sein, ohne dass ein Test es merkt?*

Nach dem Audit soll feststehen: welche Mängel es gibt, wie schwer sie wiegen, was behoben ist und was bewusst offen bleibt.

## 2. Umfang
| Teil | Menge |
|---|---|
| Einsätze | 256 Level in 4 Stufen, 768 Hinweise |
| Story | 24 Kapitel, 207 Aufgaben (Akt I 51, II 53, III 50, IV 53), 621 Hinweise, 23 Logbuch-Einträge, 71 Aufgaben mit Textvarianten je HL-7-Entscheidung |
| App | `src/app.js` (1.000 Zeilen), `src/engine.js` (532), `styles.css` (566), `sw.js` (26) |
| Werkzeuge und Tests | 18 Node-Testdateien, 3 Browser-Testdateien, Generatoren, Solver, Durchspiel-Werkzeuge |

**Nicht enthalten:** neue Inhalte (Akt V), neue Funktionen, Umbau des Designs, Umbau des Codes ohne konkreten Mangel.

## 3. Prüfbereiche

### A. Bedienung und Spielablauf (höchste Priorität)
| Nr. | Prüfung | Vorgehen | Bestanden, wenn |
|---|---|---|---|
| A1 | Tipp-Aufwand | Für jede Aufgabe zählen, wie viele Tipper die Lösung braucht, verglichen mit dem Minimum (Teil wählen + setzen) | Ausreißer sind erklärt oder behoben |
| A2 | „Auto“ | Messung aus V2.62.0 für Störfälle, Phasen, Werkstatt und Rohrpost getrennt; typische Bauweisen: vom Ziel her, Lücke schließen, Teil ersetzen | kein Fall, in dem Auto ein richtig liegendes Teil verdreht |
| A3 | Fehlermeldungen | Typische Fehler auslösen (falsche Senke, falsche Seite, Ventil, Messpunkt, geteilte Rohre, Schacht, Rohrpost, Limit) und jede Meldung lesen | Meldung nennt Ursache und Stelle richtig, höchstens zwei Zeilen |
| A4 | Rückgängig | Zufällige Abfolgen aus Setzen, Drehen, Entfernen, Etagenwechsel, Phasenwechsel; danach alles zurücknehmen | Brett ist exakt wie vorher, Inventar stimmt |
| A5 | Unterbrechen | Verlassen, Neuladen, Hintergrund mitten in Mission, Phase, Störfall, Feier und Hinweis | nichts geht verloren, keine doppelten XP oder Funksprüche |
| A6 | Einstieg | Neuer Spielstand: erster Start, erste Mission, erste Story-Mission, erste Erklärung jedes Bauteils | jede Erklärung erscheint einmal und an der richtigen Stelle |
| A7 | Schnelles Tippen | Doppeltipps, Tippen während Fluss-Animation und offener Fenster | kein Doppelsieg, kein hängender Bildschirm |

### B. Einsätze (256 Level)
| Nr. | Prüfung | Vorgehen | Bestanden, wenn |
|---|---|---|---|
| B1 | Lösbarkeit im Browser | alle 256 per Antippen lösen (`test:play`; die CI prüft bei jedem Push nur 1–20) | 256 von 256 |
| B2 | Hinweise gegen Bretter | alle 768 per Programm: Farben, Richtungen, Anzahlen, Bauteile, Weg der ersten Farbe | keine Abweichung |
| B3 | Texte lesen | Level 1–25 und alle Einführungslevel vollständig, sonst Stichprobe von 60 Leveln über alle Stufen | verständlich, keine Schablonen-Fehler, keine doppelten Titel |
| B4 | Schwierigkeit | Kurve je Stufe, Ausreißer gegen Nachbarn | Liste der Ausreißer mit Vorschlag |
| B5 | Dopplungen | gleiche oder gespiegelte Bretter, auch gegenüber der Story | keine unbeabsichtigten |

### C. Story (207 Aufgaben)
| Nr. | Prüfung | Vorgehen | Bestanden, wenn |
|---|---|---|---|
| C1 | Akt IV | gleiche Tiefe wie das Audit von Akt I–III: jeder Funkspruch, Hinweis und Logbuch-Eintrag gegen das Brett | keine Abweichung |
| C2 | Handlung Akt I–IV | alle Texte am Stück lesen: Zeitlinie, Figuren, Orte, Wissensstand, offene Fäden, beide HL-7-Wege | Widersprüche behoben oder benannt |
| C3 | Hinweise | führen drei Hinweise zur Lösung, ohne sie zu früh zu verraten? Bei Phasen: Hinweise je Phase | Schwachstellen-Liste |
| C4 | Fortschritt | XP, Dienstgrade, Funkreserve, Werkstatt, Logbuch, Ziele auf beiden Wegen nachrechnen | Summen stimmen; Funkreserve kann niemanden aussperren |
| C5 | Schwierigkeit | Kurve über alle Kapitel, bekannte Ausreißer Kapitel 5–6 und 15 | Vorschlag zur Entscheidung |

### D. Darstellung
| Nr. | Prüfung | Vorgehen | Bestanden, wenn |
|---|---|---|---|
| D1 | Bildschirmgrößen | 375 × 667, 390 × 780, 390 × 844, 430 × 932: alle Bildschirme, größte Bretter je Form | kein Scrollen im Spiel, nichts abgeschnitten, Tippziele ≥ 44 px (bekannt: Level 19 und 20 liegen bei etwa 39 px) |
| D2 | Sichere Bereiche | Notch und Home-Leiste durch künstliche Abstände nachstellen | Bedienung nicht verdeckt |
| D3 | Wechsel | 3D ↔ Etage, Drehen des Geräts, Fenster öffnen und schließen | Feldgröße bleibt richtig |
| D4 | Lesbarkeit | Kontraste, kleine Schriften, Unterscheidung der Leitungen auch ohne Farbe, Vorlese-Beschriftungen | Mängelliste nach Gewicht |
| D5 | Screenshots ansehen | alle Bildschirmarten und Fenster einmal bewusst ansehen, nicht nur messen | – |

### E. Technik und Datensicherheit
| Nr. | Prüfung | Vorgehen | Bestanden, wenn |
|---|---|---|---|
| E1 | Spielstand | alte Formate seit V2, beschädigte und fremde Daten, voller Speicher, zwei offene Fenster | kein Absturz, kein Verlust |
| E2 | Export und Import | vollständiger Rundlauf mit Story, Phasen und Einstellungen; manipulierte Dateien | Ergebnis identisch; fremder Text wird nie als Programmcode ausgeführt |
| E3 | Offline und Update | kein Netz, sehr langsames Netz, Abbruch beim Laden, Update mitten in einer Mission | App startet, kein Mischzustand |
| E4 | Code-Durchsicht | `app.js`, `engine.js`, `sw.js` vollständig lesen: Fehler, toter Code, doppelte Regeln (Auto, Simulation) | Funde belegt durch einen nachstellbaren Fall |
| E5 | Regeln gegengeprüft | Spiel-Engine und Solver mit Zufallsbrettern vergleichen, für Einsätze und Story | keine Abweichung |
| E6 | Tempo | Startzeit und Reaktion auf Tippen bei gebremstem Prozessor; Levels-Datei ist rund 950 KB groß | Messwerte, Vorschlag bei Bedarf |
| E7 | Safari-Technik | Browser-Tests zusätzlich mit WebKit, dem Browserkern von Safari, im GitHub-Testlauf | siehe Entscheidung 3 |

### F. Prüfwerkzeuge und Dokumentation
| Nr. | Prüfung | Vorgehen |
|---|---|---|
| F1 | Blinde Flecken | Für jeden Test festhalten, was er nicht prüft; absichtlich Fehler einbauen und schauen, ob ein Test anschlägt (nur in einer Wegwerf-Kopie) |
| F2 | Bekannter Mangel | `story-play` rechnet bei der Werkstatt R12 (Kapitel 14) endlos |
| F3 | Regelmäßigkeit | Welche Durchspiel-Prüfungen in den GitHub-Testlauf gehören |
| F4 | Doku | CLAUDE.md, README, Handbuch im Spiel, ROADMAP gegen den tatsächlichen Stand |

## 4. Anhaltspunkte vor Beginn (noch nicht bestätigt)
- **Langsames Netz (E3):** Die App fragt zuerst das Netz und nutzt den Offline-Speicher erst, wenn die Anfrage scheitert. Eine Zeitgrenze
  gibt es im Code nicht. Vermutung: Bei sehr schwachem Empfang könnte der Start lange hängen.
- **Akt-Feier (D5):** Das Feld „Weiter in Akt …“ und der Knopf „Zur Story“ berühren sich.
- **Hinweis 3 (B2/C3):** verrät bei generierten Einsätzen den ganzen Weg der ersten Farbe; bewusst so, zur Überprüfung vorgemerkt.

## 5. Einordnung der Funde
| Stufe | Bedeutung | Umgang (Vorschlag) |
|---|---|---|
| 1 Kritisch | Spielstand-Verlust, unlösbare Aufgabe, App startet nicht | sofort beheben, Version nach deiner Freigabe veröffentlichen |
| 2 Hoch | falsche Regel oder Meldung, falscher Hinweis, Bedienung blockiert | im Audit beheben |
| 3 Mittel | lästig, missverständlich, unschöne Darstellung | eindeutige Fälle beheben, sonst vorlegen |
| 4 Gering | Kosmetik, Doku, Werkzeuge | gesammelt beheben |
| Frage | Geschmack, Schwierigkeit, Handlung | nur vorlegen, nichts ändern |

Jeder Fund bekommt: Nummer, Stelle, Schritte zum Nachstellen, Beleg, Gewicht, Vorschlag. Behobene Fehler der Stufen 1 und 2 bekommen einen Test,
der ohne die Korrektur fehlschlägt. Bretter und Level-IDs werden nur geändert, wenn eine Aufgabe nachweislich fehlerhaft ist.

## 6. Ablauf in vier Etappen
| Etappe | Inhalt | Ergebnis |
|---|---|---|
| 1 | A, E1–E5, F1–F2 | Zwischenbericht: Bedienung und Technik |
| 2 | B, C1, C3, C4, neues „Auto“ in den Einsätzen (falls freigegeben) | Zwischenbericht: Inhalte |
| 3 | C2, C5, B4, D, E6–E7 | Zwischenbericht: Handlung, Schwierigkeit, Darstellung |
| 4 | Korrekturen abschließen, F3–F4, vollständiger Testlauf | Abschlussbericht `docs/AUDIT-V2.62.md`, Fragenliste |

Reihenfolge nach Schadenshöhe: Zuerst, was Spielstände oder das Spielen selbst gefährdet, zuletzt Kosmetik.
Der komplette vorhandene Browser-Testlauf brauchte zuletzt gut 35 Minuten Rechenzeit und wird je Etappe einmal ausgeführt.

## 7. Was das Audit nicht leisten kann
- **Echtes iPhone:** Alles läuft in einem Browser auf Linux. Auch WebKit unter Linux ist nicht Safari auf iOS.
- **Spielgefühl:** Spaß, Zähigkeit und gefühlte Schwierigkeit lassen sich nicht messen, nur Anhaltspunkte dafür.
- **Vollständigkeit:** Ein Audit senkt das Risiko, beweist aber keine Fehlerfreiheit.

Dafür bekommst du nach Etappe 3 eine kurze Liste mit gezielten Prüfungen auf dem iPhone.

## 8. Entscheidungen
| Nr. | Frage | Vorschlag |
|---|---|---|
| 1 | Neues „Auto“ auch in den Einsätzen? | Ja, in Etappe 2 (gemessen 80,2 % → 99,6 % in Flussrichtung) |
| 2 | Was darf ohne Rückfrage geändert werden? | Eindeutige Fehler ja; Bretter, Schwierigkeit, Handlung und Aussehen nur nach Vorlage |
| 3 | WebKit in den GitHub-Testlauf aufnehmen? | Ja, als zusätzlicher Lauf; er würde länger und neue Funde sind wahrscheinlich |
| 4 | Veröffentlichung | Nach jeder Etappe eine Version, jeweils mit deiner Freigabe |
