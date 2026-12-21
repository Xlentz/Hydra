# Akt III „Alte Kanäle“ – Kapitelplan (freigegeben am 19.12.2026)

Grundlage: `docs/STORY-GESAMTBILD.md` (Akt III, Kopf 2), Erfahrungen aus Akt II (`docs/STORY-AKT2-PLAN.md`).

## Rahmen
- **Ort:** das stillgelegte Kanalnetz von Dr. Lorentz unter dem Werk. Etagen-Namen z. B. „Kanal 1“ bis „Kanal 3“,
  „Schleuse“, „Archiv“. Höchstens 4 Etagen gleichzeitig.
- **Handlung:** Abstieg durch das Tor aus dem Finale von Akt II. Die Logbuch-Funde zeigen, wozu das Werk gebaut
  wurde: das Tal zu versorgen, ohne Stadt darüber. Vell drängt auf „Kappen“ der Quellen. Ende: Die Leitwarte kappt
  eine Quelle – und zwei neue brechen auf (Kopf 2, Überleitung zu Akt IV „Nachwachsen“).
- **Freischaltung:** nach dem Finale von Akt II (Z6).

## Neue Mechanik: Rohrpost
Feste Fernverbindung zwischen zwei Stationen, die weit auseinander liegen dürfen, auch auf verschiedenen Etagen.

| Regel | Vorschlag | Begründung |
|---|---|---|
| Lage | fest vorgegeben, nicht setzbar, nicht verschiebbar | sonst explodiert die Lösungssuche |
| Anschluss | jede Station hat **eine feste Öffnung** (als Stutzen sichtbar) | vermeidet das unklare „nur geradeaus“ des Portals, das beim Schacht bemängelt wurde |
| Farbe | **neutral**: jede Farbe darf hindurch, aber nur eine Leitung | Kern des Rätsels: welche Farbe nimmt die Rohrpost? |
| Richtung | in beide Richtungen nutzbar | einfacher zu erklären; Einbahn-Rohrpost als spätere Steigerung |
| Pflicht | nein (anders als Ventil und Messpunkt) | Täuschungs-Rohrposten sind ein Mittel für schwere Missionen |

Technisch: eigener Feldtyp in `Engine.simulateLayers` (Verbindung beliebiger Felder), Unterstützung in
`layersolve` (Zählung), `layergen` (Erzeugung), `faultgen` (Störfälle), Darstellung in Etagen- und 3D-Ansicht
(gestrichelte Verbindungslinie), Handbuch-Eintrag, Kurzerklärung „Neu: Rohrpost“.

## Vorgehen
1. **Prototyp** (wie bei Ebenen und Störfall): 5 Übungsmissionen über einen versteckten Link `index.html?rohrpost`,
   ohne Spielstand. Dein Spieltest entscheidet über die Regeln oben.
2. Danach Kapitel in Etappen, jeweils mit automatischen Tests und Veröffentlichung nach deiner Zustimmung.

## Kapitel (6 Kapitel, 48 Missionen + 5 Werkstatt = 53 Aufgaben, wie Akt II)
| Kap. | Titel | Missionen | Schwerpunkt | Werkstatt |
|---|---|---|---|---|
| 13 | Der Abstieg | 8 | Einführung Rohrpost, 1–2 Etagen, eine Station pro Brett | Rohrpostkapsel |
| 14 | Das Postamt | 8 | mehrere Rohrposten, Farbwahl als Rätsel, Täuschungsstationen | Weichenstellwerk |
| 15 | Schleusen | 9 | Rohrpost mit Ventilen und Messpunkten; Störfälle im Kanal | Schleusentor |
| 16 | Das Archiv | 9 | Neubau und Störfälle über 3 Etagen; Schwerpunkt Logbuch (Zweck des Werks) | Archivschrank |
| 17 | Gegenstrom | 8 | Rohrpost mit Kreuzung und Splitter, verlegte Quellen | Druckregler |
| 18 | Gekappt (Finale) | 6 | schwere Missionen über 3–4 Etagen, Kopf 2; letzte Mission: eine Quelle verschwindet, zwei neue erscheinen | – |

- **Mischung:** etwa die Hälfte Neubau, die Hälfte Störfall (Akt II: zwei Drittel Störfall), damit die Rohrpost auch
  beim Planen ganzer Netze zum Tragen kommt.
- **Brettgrößen:** 4 × 4 bis 6 × 6, 1–4 Etagen; Rohrpost lohnt sich erst bei längeren Wegen, daher öfter 6 × 5.
- **Logbuch:** 6 Einträge (Dr. Lorentz, HL-1, Bauprotokolle), einer davon nur bei „HL-7 isoliert“.
- **Entscheidung 1 wirkt weiter:** HL-7 kommentiert die Rohrpost („Fördermengen“), bei „isoliert“ übernimmt Brandt.
- **XP-Vorschlag:** Kapitel 13–14 je 400, 15–16 je 500, 17 je 600, 18 je 1.000, Werkstatt 100. Damit liegt Akt III
  bei etwa 27.000 XP; der Dienstgrad „Hochspannung“ (110.000 XP + Akt III) bleibt erreichbar, wenn auch die
  Einsätze gespielt werden.

## Risiken
- **Rechenzeit:** Fernverbindungen vergrößern den Suchraum. Bretter mit 4 Etagen waren schon in Akt II langsam und
  ließen oft eine Etage leer. Gegenmittel: Rohrpost nur mit festen Stationen, Prüfung auf leere Etagen bleibt.
- **Lesbarkeit:** Verbindungslinien über Etagen hinweg sind in der Etagenansicht nicht sichtbar. Vorschlag: Station
  zeigt Ziel-Etage und Kennzeichen (z. B. „R1 → Kanal 2“), die 3D-Ansicht zeichnet die Verbindung.
- **Finale „Gekappt“:** Eine Quelle verschwindet und zwei neue erscheinen – das ist ein Vorgriff auf die Phasen
  von Akt IV. Ich würde es als einmaligen Störfall „gekappt“ umsetzen (Startnetz der alten Quelle, zwei neue
  Quellen derselben Farbe). Ob das spielbar ist, zeigt erst der Generator.

## Entscheidungen des Projektinhabers (19.12.2026: alle vier Punkte wie vorgeschlagen freigegeben)
1. Passen die Regeln der Rohrpost (feste Stationen, feste Öffnung, neutral, beide Richtungen, keine Pflicht)?
2. Zuerst Prototyp mit 5 Übungsmissionen, dann Kapitel?
3. Passen Umfang (6 Kapitel, 53 Aufgaben), Mischung und XP?
4. Finale als einmaliger Störfall „gekappt“ – einverstanden?

Stand: Prototyp Rohrpost mit 5 Übungen seit V2.46.0 (`index.html?rohrpost`), im Spieltest abgenommen (Regeln klar, Station erkennbar, Täuschung macht Spaß). Kapitel 13 „Der Abstieg“ seit V2.47.0 (8 Missionen + Werkstatt „Rohrpostkapsel“, alles Neubau, Logbuch L11). Kapitel 14 „Das Postamt“ seit V2.50.0 (7 Missionen + Werkstatt „Weichenstellwerk“, alles Neubau: zwei bzw. drei Rohrposten je Brett, Farbwahl mit drei Farben, Täuschungsstationen in P2, P6, P7; Logbuch L12 „Sortierplan“). Abweichung vom Plan: noch keine Störfälle in Kapitel 14 – sie kommen wie geplant mit Kapitel 15 „Schleusen“. Kapitel 15 „Schleusen“ seit V2.51.0 (8 Missionen + Werkstatt „Schleusentor“, vier Neubauten mit Ventilen und Messpunkten, vier Störfälle mit Rohrpost: zweimal Bruch, zweimal verlegte Quelle; Logbuch L13 „Betriebsbuch der Schleusen“). Abweichung vom Plan: Störfälle mit Rohrpost nur auf einer Etage – über zwei Etagen fand der Generator in rund 20 Minuten keinen; „Abnehmer“ und „Doppelschaden“ gehen mit dem Rohrpost-Generator nicht, weil er je Farbe nur eine Senke setzt. Kapitel 16 „Das Archiv“ seit V2.52.0 (8 Missionen + Werkstatt „Archivschrank“, drei Etagen „Depot“, „Magazin“, „Lesesaal“; vier Neubauten mit Rohrpost, vier Störfälle: zwei mit Rohrpost über zwei Etagen, zwei über drei Etagen ohne Rohrpost; Logbuch L14 „Bauplan des Tals“ und L15 „Zweiter Speicherauszug HL-7“, nur bei „HL-7 isoliert“). Kapitel 17 „Gegenstrom“ seit V2.53.0 (8 Missionen + Werkstatt „Rückstaupumpe“, Etagen „Unterkanal“ und „Hauptkanal“; der Rohrpost-Generator kann jetzt Kreuzungen und Splitter, damit gibt es auch „Abnehmer“ und „Doppelschaden“ mit Rohrpost; Kreuzung und Splitter zusammen mit Rohrpost über zwei Etagen fand er nicht, das Finale nutzt deshalb Splitter und zwei Rohrposten über zwei Etagen ohne Kreuzung; Logbuch L16 „Heft neben der Messuhr“). Kapitel 18 „Gekappt“ seit V2.54.0 (6 Missionen ohne Werkstatt, Etagen „Tiefkanal“, „Schieber“, „Torhaus“; drei Neubauten, Störfälle Riss und Doppelschaden, Finale mit der neuen Störfall-Art „gekappt“: die alte Quelle ist weg, eine cyan- und eine orangefarbene Quelle sind aufgebrochen; Logbuch L17 „Befehl Hauptschieber“ von Direktor Vell; Abschlusstext von Akt III). Abweichung: höchstens drei Etagen – Rohrpost-Bretter mit vier Etagen und „gekappt“ über drei Etagen fand der Generator in jeweils rund 40 Minuten nicht. Damit ist Akt III abgeschlossen (50 Aufgaben; geplant waren 53).
