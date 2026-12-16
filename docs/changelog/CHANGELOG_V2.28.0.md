# Hydra-Logic V2.28.0 – Story-Kapitel 3 „Die Galerie“, Kreuzung auf Etagen

Weiterhin **versteckter Prototyp** (`index.html?story`); Kampagne und Spielstand unverändert.

## Story (Prototyp)
- **Kapitel 3 „Die Galerie“** mit 7 Missionen und einer Werkstatt-Aufgabe (Bretter 4 × 3 bis 6 × 5, bis zu 3 Etagen):
  - Missionen 1–4: drei Etagen (zwei Schächte übereinander), Splitter im Mittelgeschoss mit Ästen nach oben und unten,
    zwei Farben über drei Etagen.
  - Mission 4 liefert eine **defekte Kreuzung**.
  - **Werkstatt: Kreuzung prüfen** – fest eingebaute Kreuzung, durch die Cyan quer und Violett längs geführt werden.
    (Eine Kreuzung hat keine Ausrichtung; die Aufgabe besteht im Anschließen beider Farben.)
  - Missionen 5–7: Kreuzung auf Etagen, zuletzt „Knotenpunkt“: Kreuzung in der obersten Etage, Violett steigt zwei Etagen.
- Handbuch-Eintrag „Ebenen“: Splitter und Kreuzung funktionieren auf jeder Ebene wie auf einem flachen Brett.

## Ebenen-Technik
- `Engine.simulateLayers` kennt die **Kreuzung** (zwei getrennte Durchgänge Nord–Süd und West–Ost, je eine Leitung;
  dieselbe Farbe darf sich selbst kreuzen).
- `tools/layersolve.cjs`: Kreuzung (setzen, oder als zweiten Durchgang einer vorhandenen Kreuzung nutzen).
- `tools/layergen.cjs`: `crosses:[min,max]` je Farbe ab der zweiten Farbe (quer über eine Gerade einer früheren Farbe).
  Ohne `crosses` verbraucht der Generator keine zusätzlichen Zufallszahlen, die Seeds der Kapitel 1–2 bleiben gültig.
- Oberfläche: Kreuzung mit zwei getrennt eingefärbten Durchgängen (flach und in 3D), Inventar, Meldungen.
- Tests: `tests/layers.test.cjs` (Kreuzung in Engine und Solver), `tests/story.test.cjs` (Werkstatt mit Kreuzung;
  gleichwertige Drehungen einer Geraden zählen einmal), `tests/e2e_ui.py` (Werkstatt Kreuzung).
