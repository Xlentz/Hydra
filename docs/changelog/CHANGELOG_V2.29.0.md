# Hydra-Logic V2.29.0 – Story-Kapitel 4 „Brückenbezirk“, Ventil und Messpunkt auf Etagen

Weiterhin **versteckter Prototyp** (`index.html?story`); Kampagne und Spielstand unverändert.

## Story (Prototyp)
- **Kapitel 4 „Brückenbezirk“** mit 5 Missionen und einer Werkstatt-Aufgabe (Bretter 4 × 3 bis 5 × 5, bis zu 3 Etagen):
  - Missionen 1–2: Messpunkte auf Etagen („Kontrollpunkt“, „Prüfstrecke“ mit zwei Messpunkten über drei Etagen).
  - Mission 3 „Brückenkopf“ liefert ein **defektes Ventil**.
  - **Werkstatt: Ventil prüfen** – fest eingebautes Ventil; Cyan muss in Pfeilrichtung hindurch, Violett daran vorbei.
  - Missionen 4–5: Ventile auf Etagen („Einbahnstraße“, „Schleuse“ über drei Etagen).
- Handbuch-Eintrag „Ebenen“: Splitter, Kreuzung, Messpunkt und Ventil funktionieren auf jeder Ebene.

## Ebenen-Technik
- `Engine.simulateLayers` kennt **Ventile** (festes Feld, nur die eigene Farbe, nur in Pfeilrichtung, Pflicht) und
  **Messpunkte** (Pflicht), mit denselben Meldungen wie auf dem flachen Brett.
- `tools/layersolve.cjs`: Ventile und Messpunkte (eine Farbe ist erst fertig, wenn alle Senken, Messpunkte und
  Ventile erreicht sind).
- `tools/layergen.cjs`: `valves:[min,max]` und `checkpoints:[min,max]` je Farbe. Ohne diese Angaben verbraucht der
  Generator keine zusätzlichen Zufallszahlen, die Seeds der Kapitel 1–3 bleiben gültig.
- Oberfläche: Ventil und Messpunkt auf Etagen-Brettern und in der 3D-Ansicht.
- Tests: `tests/layers.test.cjs` (Ventil und Messpunkt in Engine und Solver), `tests/story.test.cjs` (Werkstatt mit Ventil).
