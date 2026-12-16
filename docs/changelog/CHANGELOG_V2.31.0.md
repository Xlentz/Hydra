# Hydra-Logic V2.31.0 – Story-Kapitel 6 „Rechenzentrum“ (Finale „Hyper“)

Weiterhin **versteckter Prototyp** (`index.html?story`); Kampagne und Spielstand unverändert.

## Story (Prototyp)
- **Kapitel 6 „Rechenzentrum“**, das Finale im Rechenzentrum des Leitrechners HL-7, mit 6 Missionen in der Art der
  geplanten Stufe „Hyper“: kleine Bretter (4 × 4 bis 5 × 5), zwei bis vier Etagen, viele Mechaniken zugleich,
  genau eine Lösung, keine Einführungen.
  - „Serverraum“ (Splitter und Kreuzung auf 4 × 4), „Kühlkreislauf“ (Ventile und Messpunkte über drei Etagen),
    „Drei Phasen“ (drei Farben), „Speicherturm“ (4 × 4 × 4, zwei Schächte in einer Säule), „Firewall“ (drei Farben,
    zwei Kreuzungen), „Kernzugang“ (Splitter, Kreuzung, Ventile und Messpunkte).
- Abschlusstext der Story-Übersicht, wenn alle Missionen erledigt sind.
- Damit sind alle 6 Kapitel des Kapitelplans als Prototyp spielbar: 40 Missionen und 5 Werkstatt-Aufgaben.

## Fehlerbehebung (Werkzeuge)
- `tools/layersolve.cjs` `toPlacements`: Stehen in einer Spalte vier Schachtenden übereinander (zwei Schächte), wurden
  die Enden falsch gepaart; die Spiellogik lehnte die Solver-Lösung dann ab. Jetzt werden die Enden je Spalte von
  unten nach oben paarweise verbunden. Betroffen waren nur Werkzeuge (Story-Test, Erzeugung), keine
  veröffentlichten Level: Der Story-Test prüft jede Lösung zusätzlich mit der Spiellogik.
- Regressionstest in `tests/layers.test.cjs`.
