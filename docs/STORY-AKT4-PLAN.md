# Akt IV „Zwei Köpfe“ – Kapitelplan (freigegeben am 22.12.2026)

Grundlage: `docs/STORY-GESAMTBILD.md` (Akt IV, Kopf 3, Wendung W3), Erfahrungen aus Akt II und III, Entscheidung vom
21.12.2026: ab Akt IV steigt die Schwierigkeit wieder.

## Rahmen
- **Ort:** Keller und Hochhausviertel zugleich. Etagen-Namen z. B. „Keller 2“, „Sockel“, „Baustelle“, „Turm“.
  Höchstens 3 Etagen gleichzeitig (4 Etagen hat der Generator in Akt III nicht zuverlässig gefüllt).
- **Handlung:** Nach dem Kappen am Ende von Akt III wachsen die Quellen nach. Die Leitwarte lernt die Hydra-Regel:
  Jeder Eingriff zieht neue Quellen nach sich. Mitte des Akts (Wendung W3): Die Köpfe wachsen im Takt der
  Bauprojekte; jeder neue Turm oben nährt einen Kopf unten. Vell treibt die Baustellen voran. Ende: Kopf 3 zeigt
  sich unter der größten Baustelle der Stadt.
- **Freischaltung:** nach dem Finale von Akt III (E6).

## Neue Mechanik: Nachwachsen (Missionen in Phasen)
Eine Mission hat 2 oder 3 Phasen. Ist das Netz einer Phase geschlossen, „wächst“ eine neue Quelle mit ihrer Senke
nach (Farbe, die bisher fehlte, oder eine zweite Quelle einer vorhandenen Farbe). Das gebaute Netz bleibt stehen und
wird für die nächste Phase angepasst.

| Regel | Vorschlag | Begründung |
|---|---|---|
| Ablauf | Phase lösen → kurze Einblendung „Nachgewachsen“ → neue Quelle und Senke erscheinen, Netz bleibt | Kern der Hydra-Regel |
| Bauteile | **Nachschub je Phase:** jede Phase bringt ihre eigenen Teile dazu (Anzeige „+2 Bogen“) | fair: man kann sich in Phase 1 nicht „verbauen“ |
| Vorschau | **„Phase 1/2“ sichtbar, Ort der neuen Quelle nicht** | Überraschung ist der Reiz; Ankündigung verhindert Frust |
| Phase 2 und 3 | Netz darf frei umgebaut werden; **Eingriffsziel** wie beim Störfall (Ziel ✓ / überschritten, keine Pflicht) | nutzt die erprobte Störfall-Wertung |
| Eindeutigkeit | jede Phase hat genau eine Lösung (Phase 1 als normales Rätsel, ab Phase 2 kleinste Reparatur eindeutig) | wie bisher in der Story |
| Rückgängig | „Phase neu beginnen“ setzt auf den Stand zu Beginn der Phase zurück | kein Neustart der ganzen Mission nötig |
| Spielstand | gespeichertes Brett bekommt die Phasen-Nummer; Bereinigung beim Laden, Test | Regel 1: Spielstände nie brechen |

Technisch: Erzeugung über den Störfall-Generator (`faultgen`): Das Brett der letzten Phase wird erzeugt, die früheren
Phasen sind dasselbe Brett ohne die nachgewachsenen Quellen; das Netz der Vorphase ist das „alte Netz“ der nächsten.
Neu sind Phasenfeld in den Story-Daten, Phasenwechsel in der Oberfläche, Kurzerklärung „Neu: Nachwachsen“,
Handbuch-Eintrag, Prüfungen in `storybuild`, `story-play`/`fault-play`, `story-audit` und `e2e_ui`.

## Vorgehen
1. **Prototyp** mit 5 Übungen über `index.html?phasen` (ohne Spielstand), wie bei Störfall und Rohrpost. Dein
   Spieltest entscheidet über die Regeln oben.
2. Danach Kapitel 19–24 in Etappen, jeweils mit automatischen Tests und Veröffentlichung nach deiner Zustimmung.

## Kapitel (6 Kapitel, 48 Missionen + 5 Werkstatt = 53 Aufgaben)
| Kap. | Titel | Missionen | Schwerpunkt | Werkstatt |
|---|---|---|---|---|
| 19 | Nachwuchs | 8 | Einführung Phasen: 2 Phasen, 1–2 Etagen, eine neue Quelle | Reserveverteiler |
| 20 | Baustelle | 8 | Phasen im Hochhausviertel, mit Splitter und Kreuzung | Baustrom |
| 21 | Zwei für einen | 9 | Hydra-Regel wörtlich: eine Phase bringt **zwei** neue Quellen; Wendung W3 am Kapitelende | Doppelanschluss |
| 22 | Das Bauamt | 9 | Phasen mit Rohrpost und Ventilen; Schwerpunkt Logbuch (Vells Baupläne) | Planschrank |
| 23 | Wachstumsschub | 8 | 3 Phasen, gemischt mit Störfällen | Notaggregat |
| 24 | Zwei Köpfe (Finale) | 6 | schwerste Missionen von Akt I–IV, 3 Etagen, 3 Phasen; Kopf 3 unter der größten Baustelle | – |

- **Schwierigkeit:** steigt wieder an; Kapitel 19 beginnt bei Mittel, ab Kapitel 21 Schwer, Finale Experte. Ich
  messe wie bisher den Suchaufwand des Lösers und die Eingriffsziele und berichte die Einordnung je Kapitel.
- **Logbuch:** 6 Einträge (Bauamt, Vell, Dr. Lorentz, HL-2), einer davon nur bei „HL-7 isoliert“.
- **Entscheidung 1 wirkt weiter:** HL-7 kommentiert die Phasen („Wachstumskurve“), bei „isoliert“ übernimmt Brandt.
- **XP-Vorschlag:** Kapitel 19–20 je 700, 21–22 je 800, 23 je 900, 24 je 1.500, Werkstatt 100; zusammen etwa
  43.000 XP. Der Dienstgrad „Kraftwerk“ (145.000 XP) bleibt an Akt V gebunden.

## Risiken
- **Rechenzeit:** Drei Phasen über drei Etagen vervielfachen die Suche. Gegenmittel: Phasen bauen auf demselben
  Brett auf, die späte Phase wird zuerst erzeugt; notfalls drei Phasen nur auf zwei Etagen.
- **Verständlichkeit:** Dass das alte Netz stehen bleibt und umgebaut werden darf, muss sofort klar sein. Der
  Prototyp prüft das, bevor 53 Aufgaben darauf aufbauen.
- **Bedienung:** Der Phasenwechsel braucht Platz in der Kopfzeile (Phase und Eingriffsziel). Ziel: kein Scrollen bei
  390 × 844 und in der installierten App (seit V2.54.1 auch bei 390 × 780 geprüft).

## Entscheidungen des Projektinhabers (22.12.2026: alle vier Punkte wie vorgeschlagen freigegeben)
1. Bauteile: Nachschub je Phase (Vorschlag) oder ein festes Inventar für die ganze Mission?
2. Vorschau: nur „Phase 1/2“ (Vorschlag) oder der Ort der nächsten Quelle vorab gestrichelt sichtbar?
3. Ab Phase 2 Eingriffsziel wie beim Störfall (Vorschlag) oder freier Umbau ohne Wertung?
4. Zuerst Prototyp mit 5 Übungen, dann Kapitel; passen Umfang, Schwierigkeitskurve und XP?

Stand: Prototyp Nachwachsen mit 5 Übungen seit V2.55.0 (`index.html?phasen`), Spieltest 22.12.2026: Phasenwechsel verständlich, Umbauen macht Spaß, Eingriffsziele angemessen.
Stand V2.56.0: Kapitel 19 „Nachwuchs“ (8 Missionen + Werkstatt „Reserveverteiler“, alle mit 2 Phasen) umgesetzt; Einordnung nach Suchaufwand der letzten Phase: T1–T2 Einfach, T3–T8 Mittel, Werkstatt Einfach; Eingriffsziele 8–11.
Stand V2.57.0: Kapitel 20 „Baustelle“ (8 Missionen + Werkstatt „Baustromkasten“, Logbuch L19 „Bauzeitenplan“) umgesetzt; Einordnung F1–F5 Mittel, F6–F8 Schwer, Werkstatt Einfach; Eingriffsziele 5–13. Kein Brett mit Splitter und Kreuzung über zwei Etagen gefunden (rund 25 Minuten Suche), das Finale hat nur Splitter.
Stand V2.58.0: Kapitel 21 „Zwei für einen“ (9 Missionen + Werkstatt „Doppelanschluss“, Logbuch L20 „Lastrechnung“, Wendung W3) umgesetzt; je Mission zwei neue Quellen in Phase 2. Einordnung: J1 Einfach, J2–J6 Mittel, J7–J9 Schwer, Werkstatt Einfach; Eingriffsziele 8–17. Abweichung: Das geplante Schwer-Niveau ab Kapitel 21 erreichen nur die letzten drei Missionen.
Stand V2.59.0: Kapitel 22 „Das Bauamt“ (9 Missionen + Werkstatt „Planschrank“, Logbuch L21 „Umlaufmappe Turm 10“, L22 nur bei „HL-7 isoliert“, L23 „Baufeld Mitte, Blatt eins“) umgesetzt; Rohrpost, Ventile, Täuschungen und Farbwechsel einer Rohrpost in Phasen. Einordnung Q1–Q6 Mittel, Q7–Q9 Schwer, Werkstatt Einfach; Eingriffsziele 4–16. Damit sind alle sechs Logbuch-Einträge von Akt IV vergeben (L18–L23).

Stand V2.60.0: Kapitel 23 „Wachstumsschub“ (8 Missionen + Werkstatt „Notaggregat“) umgesetzt; sechs Missionen und die Werkstatt mit drei Phasen, dazu die Störfälle „Nebenwirkung“ (doppelt) und „Umgepolt“ (gekappt). Einordnung I1–I4 Mittel (13–35 T), I5–I8 Schwer (53–462 T), Finale 141 T (Kapitel 20: 128 T, 21: 74 T, 22: 78 T).

Stand V2.61.0: Kapitel 24 „Zwei Köpfe“ (6 Missionen, alle mit drei Phasen, fünf davon über drei Etagen) umgesetzt, Akt IV abgeschlossen (53 Aufgaben wie geplant). Einordnung O1–O4 Schwer (182–352 T), O5 und O6 Experte (802 T und 2,7 Mio). Abweichungen: Die Bretter über drei Etagen haben 4 × 4 Felder; „Countdown“ hat zwei Etagen, damit die Rohrpost vorkommt; Experte-Niveau erreichen nur die letzten beiden Missionen.
