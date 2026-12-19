# Hydra-Logic V2.46.0 – Prototyp Rohrpost (Akt III)

Erster Schritt von Akt III „Alte Kanäle“ nach `docs/STORY-AKT3-PLAN.md` (Plan am 19.12.2026 freigegeben).

- **Neue Mechanik Rohrpost:** zwei feste Stationen mit gleicher Kennung (R1, R2) sind durch ein Rohr verbunden, auch
  über Wände und zwischen Etagen. Jede Station hat genau eine Öffnung; Strom fließt nur durch die Öffnung hinein und
  kommt an der Gegenstation durch deren Öffnung heraus. In beide Richtungen nutzbar, für jede Farbe, aber nur eine
  Leitung je Rohrpost. Nicht jede Rohrpost wird gebraucht.
- **Prototyp mit 5 Übungen**, nur über `index.html?rohrpost` (wie der Störfall-Prototyp), ohne Spielstand und ohne XP:
  „Erste Kapsel“, „Wer nimmt die Post?“, „Zwei Kapseln“, „Postweg nach unten“ (zwei Etagen), „Täuschung“ (eine
  Rohrpost ist eine Falle). Kurzerklärung „Neu: Rohrpost“ in der ersten Übung, Regeltext auf der Übersicht.
- **Darstellung:** Station mit Stutzen in Richtung der Öffnung, gestricheltem Rahmen und Kennung; führt sie auf eine
  andere Etage, steht das Ziel darunter (z. B. „→E2“). Eine benutzte Station nimmt die Farbe der Leitung an. In 3D
  verbindet eine gestrichelte Linie die beiden Stationen; der Fluss springt sichtbar hindurch.
- **Werkzeuge:** Lösungszähler `tools/layersolve.cjs` und Generator `tools/tubegen.cjs` kennen die Rohrpost;
  `tools/fault-play.cjs --tube` löst die Übungen im Browser; neuer Test `tests/tube.test.cjs`.
- Spielstand, Einsätze und Story sind unverändert.
