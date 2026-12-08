# Hydra-Logic V2.6.0 – Portale neu gedacht, bereit für 200 Level

## Level 18 und 19
- **Feste Portale (neue Mechanik):** Level können fest eingebaute Portalpaare enthalten (`fixedPortals`). Der Spieler baut nur die Rohre; welche Farbe welches Portal nutzt und aus welcher Richtung, ist das Rätsel. Feste Portale sind gestrichelt umrandet und können nicht überbaut werden.
- **Level 18 „Sprung über die Sperrzone“:** Einstieg in Portale mit einer Farbe. Der Spieler setzt ein Portalpaar über eine durchgehende Sperrwand und führt den Strom danach zwei Reihen tiefer zur Senke (Mittel).
- **Level 19 „Zwei Portale, zwei Ströme“:** Zwei feste Portalpaare, zwei Farben; laut Solver genau eine Lösung (Schwer). Die cyanfarbene Leitung muss ihr Portal von unten betreten.
- Portalpaar-Farben unterscheiden sich jetzt von allen Leitungsfarben.

## Vorbereitung auf viele Level
- **Level-Pakete:** Quellen liegen in `levels/pack-*.json` (Kapitel 1 „Grundlagen“, Kapitel 2 „Mechaniken“). `src/levels.js` wird daraus generiert.
- **Kapitelansicht:** Die Missionsübersicht gruppiert nach Kapiteln mit Fortschritt je Kapitel. Ab 40 Leveln ist nur das Kapitel der nächsten offenen Mission aufgeklappt; der Auf-/Zu-Zustand bleibt erhalten. Ab 100 Leveln dreistellige Nummern.
- **Levelcheck (`npm run levelcheck`):** prüft jedes Level (Daten, Referenzlösung, Inventar, Texte, XP) und zählt per Solver die Lösungen; Teil von `npm test`.
- **Solver (`tools/solver.cjs`):** gerade Rohre, Bögen, feste Portale, mehrere Farben.
- **Anleitung:** `docs/LEVEL-AUTHORING.md`.
- Belastungstest mit 200 Leveln in 10 Kapiteln: Levelcheck 0,15 s, keine Fehler im Browser, Spielstand mit 95 gelösten Leveln ca. 6 KB.
- Tests ohne feste Levelzahl 20; Engine lehnt Bauteile auf Quelle, Senke, Hindernis und festen Portalen ab.

Ältere Änderungsprotokolle: `docs/changelog/`.
