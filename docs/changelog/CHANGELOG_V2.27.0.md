# Hydra-Logic V2.27.0 – Story-Kapitel 2 „Hochhausviertel“, Splitter auf Etagen

Weiterhin **versteckter Prototyp** (`index.html?story`, `index.html?ebenen`); Kampagne und Spielstand unverändert.

## Story (Prototyp)
- **Kapitel 2 „Hochhausviertel“** mit 8 Missionen und einer Werkstatt-Reparatur, alle auf 2 Etagen bzw. in der Werkstatt:
  - Missionen 1–6: Schacht mit Abbiegen (Regel A), zwei Farben, Leitungen hinauf und hinunter, bis zu zwei
    Etagenwechsel je Farbe (Bretter 5 × 5 bis 6 × 6).
  - Mission 6 liefert einen **defekten Splitter** (Werkstatt-Fund).
  - **Werkstatt: Splitter instandsetzen** – fest eingebauter, verdrehter Splitter; drehbar, nicht entfernbar.
  - Missionen 7–8: erster Einsatz des Splitters auf Etagen (eine Quelle, Senken auf beiden Etagen).
- Kapitel 2 öffnet, wenn Kapitel 1 vollständig gelöst ist.
- **Übersicht:** Kapitel sind aufklappbar. Aufgeklappt ist das Kapitel mit der nächsten Mission; gesperrte Kapitel
  tragen ein Schloss. Ab Kapitel 2 steht der Kapiteltext über den Missionen.
- Hinweis drei beschreibt den Weg von Cyan; er ist für die Generator-Level aus dem Lösungsweg erzeugt, für Splitter-
  Missionen und die Werkstatt von Hand geschrieben.

## Ebenen-Technik
- `Engine.simulateLayers` kennt den **Splitter** (Eingang, Ausgänge geradeaus und links; beide Äste müssen eine Senke
  ihrer Farbe erreichen). Fehlermeldung nennt die Ebene und den fehlerhaften Ast; die Fehlerstelle wird markiert.
- `tools/layersolve.cjs` und `tools/layergen.cjs` unterstützen Splitter (Generator: `splitters:[min,max]` je Farbe).
- Oberfläche: Splitter-Grafik mit Pfeilen auf Etagen, Splitter im Inventar, Ausrichtung am Leitungsende, fest eingebaute
  Splitter in der Werkstatt, Meldungen „Splitter eingesetzt/gedreht“.
- `tests/story.test.cjs`: Werkstatt-Prüfung allgemein für fest eingebaute Teile (Schacht-Paar oder Splitter) per
  Brute Force mit genau einer Lösung; Missionen mit Splitter.
