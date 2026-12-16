# Hydra-Logic V2.30.0 – Story-Kapitel 5 „Turmkrone“, vier Etagen

Weiterhin **versteckter Prototyp** (`index.html?story`); Kampagne und Spielstand unverändert.

## Story (Prototyp)
- **Kapitel 5 „Turmkrone“** mit 6 Missionen und einer Werkstatt-Aufgabe (Bretter 4 × 4 bis 5 × 5, bis zu **4 Etagen**):
  - „Vierte Etage“ (Strom von der obersten in die unterste Etage), „Aufzugsschacht“ (zwei Farben über vier Etagen),
    „Antennenmast“ (Splitter vier Etagen tief), „Ringleitung“ (Kreuzung und Messpunkte), „Sicherungskasten“
    (Splitter und Ventile).
  - „Sicherungskasten“ liefert den **Steuerkern** des Leitrechners HL-7.
  - **Werkstatt: Steuerkern instandsetzen** – fest eingebauter Splitter (drehbar) und Kreuzung; Cyan wird geteilt und
    quer durch die Kreuzung geführt, Violett längs.
  - Abschluss „Turmkrone“: vier Etagen, zwei Farben, Splitter und Ventile.
- Dritter Hinweis bei Missionen mit Splitter von Hand geschrieben (beide Äste getrennt beschrieben).

## Oberfläche
- Ebenen-Tasten bei vier Etagen: Miniatur über dem Namen, damit „MITTE 2“ nicht umbricht (390 und 320 px geprüft).

## Tests
- `tests/story.test.cjs`: Werkstatt mit dem Teil `core` (fest eingebaute Splitter und Kreuzung, Brute Force über die
  Drehungen des Splitters und alle freien Bauteile: genau eine Lösung).
