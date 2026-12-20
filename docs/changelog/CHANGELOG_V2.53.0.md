# Hydra-Logic V2.53.0 – Akt III, Kapitel 17 „Gegenstrom“

- **Neues Story-Kapitel 17 „Gegenstrom“** (8 Missionen + Werkstatt, je 600 XP, Werkstatt 100 XP), Etagen „Unterkanal“ und „Hauptkanal“:
  - C1 „Gegenläufig“: Rohrpost und Kreuzung.
  - C2 „Zwei Mündungen“: Rohrpost und Splitter.
  - C3 „Neuer Zulauf“: Störfall neuer Abnehmer mit Rohrpost (Ziel 3 Eingriffe).
  - C4 „Umgeleitet“: verlegte Quelle, zwei Rohrposten, Kreuzung (Ziel 2 Eingriffe); Fund „Rückstaupumpe“.
  - R15 Werkstatt „Rückstaupumpe“: Splitter und Rohrpost.
  - C5 „Kreuzstrom“: Splitter, Kreuzung und zwei Rohrposten.
  - C6 „Doppelter Rückstau“: Riss + neuer Abnehmer mit Rohrpost (Ziel 4 Eingriffe).
  - C7 „Gegen die Strömung“: verlegte Quelle über zwei Etagen mit Rohrpost und Kreuzung (Ziel 2 Eingriffe); Logbuch „Heft neben der Messuhr“ von Dr. Lorentz (L16).
  - C8 „Gegenstrom“ (Abschluss): Splitter und zwei Rohrposten über zwei Etagen.
- Schwierigkeit (Suchaufwand des Lösers): Neubauten Einfach bis Mittel, Abschluss Schwer. Störfälle zählen über die Zahl der Eingriffe.
- Jede Mission hat genau eine Lösung bzw. genau eine Reparatur mit der kleinsten Zahl an Eingriffen.
- `tools/tubegen.cjs`: neue Spec-Felder `crosses` (Zahl der Kreuzungen) und `splitters` (Farben mit zweiter Senke). Ohne diese Felder bleibt der Zufallsstrom unverändert; Kapitel 13–16 und die Rohrpost-Übungen bauen identisch.
- Einschränkung: Kreuzung und Splitter zusammen mit Rohrpost über zwei Etagen fand der Generator nicht; das Finale verzichtet deshalb auf die Kreuzung.
- Spielstand unverändert (neues Werkstatt-Teil `pump` nur in der Anzeige).
