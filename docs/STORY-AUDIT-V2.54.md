# Story-Audit Akt I–III (21.12.2026, Stand V2.54.0)

Anlass: Vor der Planung von Akt IV wünscht der Projektinhaber ein Audit der gesamten bisherigen Story
(18 Kapitel, 154 Aufgaben): offene Fragen, Bugs, technische Mängel, Auffälligkeiten.
Geprüft in Chromium (Playwright, 390 × 844). **Nicht geprüft:** echtes iPhone/Safari, Spielgefühl.

## 1. Was geprüft wurde und Ergebnis
| Prüfung | Ergebnis |
|---|---|
| `npm test` (inkl. Story-Tests, Levelcheck, Build aktuell) | grün |
| `node tools/storybuild.cjs --check` (Quellen = erzeugte Dateien) | alle 18 Kapitel und Prototypen OK |
| `npm run storyqa` (Eindeutigkeit, Einordnung) | alle 154 Aufgaben eindeutig lösbar |
| Akt I per Antippen (`npm run test:story`) | 51/51 gelöst, 4 Logbuch-Funde, Entscheidung, Feier „Akt I abgeschlossen“, keine Konsolenfehler |
| Akt II–III per Antippen (`fault-play --story 7…18`, je HL-7 neu gestartet und isoliert) | 103/103 je Entscheidung gelöst, jeder Störfall mit der kleinsten Eingriffszahl, Feiern bis „Akt III abgeschlossen“, keine Konsolenfehler, kein Scrollen |
| Logbuch L5–L17 im Browser (beide Entscheidungen) | alle auffindbar; L8 und L15 erscheinen nur bei „isoliert“, wie vorgesehen |
| Darstellungsprüfung aller Missionen (`story-audit`) | 0 Auffälligkeiten |
| Abschluss-Feiern (`celebrate-play`) | keine Fehler |
| Spielstand der Einsätze bleibt beim Story-Spielen unverändert | ja |
| Texte gegen Bretter (Farben, Etagen, Anzahl Rohrposten/Ventile/Messpunkte, Rissort, Logbuch-Ort, verlegte Quelle) | 14 Abweichungen, siehe Abschnitt 3 |

**Kein Fehler in der App gefunden.**

## 2. Technische Mängel (Prüfwerkzeuge, behoben in diesem Commit)
1. `tools/story-play.cjs` (`npm run test:story`) brach seit V2.48.0 nach dem ersten Kapitel ab, weil es die
   Abschluss-Feier nicht schloss. Akt I wurde dadurch seit V2.48.0 nicht mehr vollständig per Antippen geprüft
   (die Darstellungsprüfung lief weiter). Behoben.
2. `tools/fault-play.cjs` meldete beim letzten Kapitel eines Akts (Kapitel 12) einen Fehler, weil die Übersicht
   danach den nächsten Akt zeigt. Die App verhält sich richtig; das Werkzeug zählt jetzt in dem Fall den Spielstand.
3. Lücke: Logbuch-Einträge ab Akt II waren nur in den Daten geprüft (liegt auf einer Wand), nicht im Browser.
   Einmalig nachgeholt (alle OK); ein fester Test fehlt weiterhin.

## 3. Text-Abweichungen (behoben in V2.54.1, Freigabe 21.12.2026)
| # | Mission | Problem | Gewicht |
|---|---|---|---|
| 1 | E6 (Finale Akt III) | „eine Farbe, die wir hier unten nie gesehen haben“ – Orange gab es in Akt III schon in P3, P5, W6, W7 | hoch |
| 2 | U8, D4 (Nachricht danach) | „HL-2 meldet/sagt“ – HL-2 ist laut Rahmenhandlung ein abgeschalteter Vorgänger | mittel |
| 3 | M7 (danach) | Brandt spricht über sich in der dritten Person | mittel |
| 4 | R1 (erste Etagen-Werkstatt) | „tippe oben auf ‚Etage 2‘“ – der Knopf heißt „OBEN · Ebene 2“; allgemein Etage/Ebene gemischt | mittel |
| 5 | W4 (HL-7) | „Abweichung zwei Felder“ – die Quelle ist ein Feld gewandert; „das Ventil auf dem Weg“ gehört zur anderen Farbe | mittel |
| 6 | M7 (davor) | „Riss genau unter dem Lesesaal“ – der Riss liegt im Lesesaal | gering |
| 7 | U4 | „ein Ventil bestimmt die Richtung“ – es sind zwei | gering |
| 8 | N4 | „Leitung mit Verteiler erwischt“ – gerissen ist Violett, ohne Splitter | gering |
| 9 | V4 (HL-7) | „Wand neben der Quelle“ – die Logbuch-Wand liegt nicht neben einer Quelle | gering |
| 10 | V3 | „zwischen Kreuzung und Ventil“ – keine feste Kreuzung auf dem Brett | gering |
| 11 | N5 | „Block an der Südseite“ – neue Senke liegt links in der Mitte | gering |
| 12 | P7 → C2 | Zeitlinie: „ab morgen gekappt“, später „Schnitt in drei Tagen“ | gering |
| 13 | G4/N7, RS2/E3, W4/C4 | doppelte Missionstitel „Lastspitze“, „Notleitung“, „Umgeleitet“ | gering |
| 14 | Kapitel 6, Einleitung | spricht von der „Stufe ‚Hyper‘“, die es nicht gibt (offene Entscheidung, Abschnitt 5) | gering |

## 4. Auffälligkeit Schwierigkeit (Suchaufwand, `storyqa`)
- Akt I endet hoch: Kapitel 5–6 mit 7 Missionen auf Experte-Niveau.
- Akt II und III liegen überwiegend bei Einfach bis Schwer; Experte nur Z-Finale (2) und W8.
- Kapitel 15 hat einen Ausreißer: 6 × Einfach, dann W8 auf Experte.
- Einschränkung: Bei Störfällen misst der Wert die Neulösung, nicht die Aufgabe „mit wenigen Eingriffen“;
  Etagen und Rohrpost machen es für Menschen vermutlich schwerer, als der Wert zeigt. Ein Spieltest fehlt.

## 5. Entscheidungen (21.12.2026: Vorschläge 1, 3, 4, 5 freigegeben; 2 bleibt offen bis Akt IX)
1. „Hyper“ als eigene Stufe in der Missionsübersicht (offen seit 16.12.2026, `STORY-KAMPAGNE.md` Frage 5).
2. Wonach leuchtet die Abschlusskarte der Stadt, seit die Story keine Sterne hat (`STORY-GESAMTBILD.md`)? Erst für Akt IX nötig.
3. Störfall „gekappt“: eigene Kurzerklärung oder nur Funkspruch und Hinweise?
4. Geheimes Ende „alle Logbuch-Einträge“: Zählen nur die Einträge des gewählten HL-7-Wegs (neu gestartet 15, isoliert 17)?
5. Soll die Schwierigkeit über die Akte wieder steigen (Abschnitt 4), oder bleibt „neue Mechanik statt höherer Schwierigkeit“?

## 6. Veraltete Dokumentation
- `docs/ROADMAP.md` steht auf V2.39.1 und nennt bereits entschiedene Punkte als offen (z. B. Störfall-Prototyp).
- `docs/STORY-AKT2-PLAN.md`: „Offene Fragen“ sind beantwortet (Freigabe „K“), aber nicht als entschieden markiert.
- `docs/STORY-QUALITAET.md` behandelt nur Akt I (Stand V2.35.1).

## 7. Umsetzung in V2.54.1
- Texte: E6 nennt Orange als Farbe der dritten Phase; U8/D4 ohne HL-2 (Brandt); M7 in der ersten Person; W4 „ein Feld“,
  „Ventil der anderen Leitung“; M7 „mitten im Lesesaal“; U4 „Ventile“; N4 „Violett erwischt, Cyan mit Verteiler läuft“;
  V4 „Wand der unteren Etage“; V3 „in die Nähe eines Ventils“; N5 „Westseite“; P7 „bald“ statt „ab morgen“;
  Titel N7 „Spitzenlast“, E3 „Notstrang“, C4 „Umgesetzt“; Kapitel 6 „höchste Schwierigkeit der Story“.
- Oberfläche: durchgehend „Etage“ statt „Ebene“ (Tasten, Ansagen, Handbuch) – damit passt auch R1 („Etage 2“).
- Kurzerklärung „Neu: Gekappt“ beim ersten Störfall dieser Art (E6).
- Neuer Browser-Test `npm run test:logbook`.
- Bretter, Lösungen, IDs und Spielstand unverändert.
