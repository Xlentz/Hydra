# Hydra-Logic V2.51.0 – Akt III, Kapitel 15 „Schleusen“

- **Neues Story-Kapitel 15 „Schleusen“** (8 Missionen + Werkstatt, je 500 XP, Werkstatt 100 XP):
  - W1 „Schleusenwärter“: Rohrpost und Ventil in einer Leitung.
  - W2 „Zählwerk“: zwei Rohrposten, jede Farbe über ihren Messpunkt.
  - W3 „Leck im Kanal“: erster Störfall mit Rohrpost (Bruch, Ziel 3 Eingriffe).
  - W4 „Umgeleitet“: verlegte Quelle neben Ventil und zwei Rohrposten (Ziel 4 Eingriffe); Fund „Schleusentor“.
  - R13 Werkstatt „Schleusentor“: der Strom muss durch Ventil und Rohrpost.
  - W5 „Zwei Kammern“: zwei Etagen (Unterwasser und Oberwasser), Ventil, Messpunkt, Schacht; Logbuch „Betriebsbuch der Schleusen“ von Dr. Lorentz (L13).
  - W6 „Schleusenbruch“: Bruch mit drei Farben, zwei Rohrposten und Ventil (Ziel 3 Eingriffe).
  - W7 „Wanderschleuse“: verlegte und gedrehte Quelle mit drei Farben, Ventil und Messpunkt (Ziel 2 Eingriffe).
  - W8 „Die große Schleuse“ (Abschluss): zwei Etagen, zwei Rohrposten direkt hintereinander, Ventil, Messpunkt, drei Schächte.
- Schwierigkeit (Suchaufwand des Lösers): W1–W4 und R13 Einfach bis Mittel, W5 Schwer, W8 an der Grenze Schwer/Experte (685 T). Störfälle zählen über die Zahl der Eingriffe.
- Jede Mission hat genau eine Lösung bzw. genau eine Reparatur mit der kleinsten Zahl an Eingriffen.
- **Ziel-Anzeige:** Bei Störfällen mit drei Farben zeigt die Zeile unter dem Titel nur noch die Kennbuchstaben („A“, „B“, „C“), sonst wurde der letzte Eintrag abgeschnitten.
- **Werkzeuge:** `tools/tubegen.cjs` setzt auf Wunsch Ventile und Messpunkte auf den Lösungsweg (`valves`, `checkpoints` als Anzahl); `tools/faultgen.cjs` erzeugt Störfälle (`bruch`, `verlegt`) auch auf Brettern mit Rohrpost. Bestehende Seeds bleiben gültig (Kapitel 13, 14 und die Rohrpost-Übungen unverändert). `tools/story-audit.cjs` prüft zusätzlich, ob die Ziel-Anzeige abgeschnitten ist.
- Spielstand unverändert (neues Werkstatt-Teil `lock` nur in der Anzeige).
