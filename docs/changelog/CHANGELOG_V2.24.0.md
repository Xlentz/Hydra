# Hydra-Logic V2.24.0 – Prototyp „Ebenen“ (versteckt)

Entscheidung des Projektinhabers (15.12.2026): Richtung „3D im Raum“ mit Ebenen und Schächten, Darstellung als Mittelweg
(gebaut wird in der flachen Ebenen-Ansicht, die gestapelte 3D-Ansicht dient als Überblick und zeigt den Fluss-Test).
Weitere Entscheidungen für das Gesamtbild (noch nicht umgesetzt): eigene Story-Kampagne, Werkstatt als Fortschrittssystem
(defekte Bauteile sammeln, reparieren, freischalten), neue Stufe „Hyper“ mit kniffligen Kombinationen statt größerer Bretter.

## Prototyp (nur über `index.html?ebenen` bzw. `?ebenen=2`, `?ebenen=3`)
- Drei handentworfene Level 5 × 5 × 2: „Über die Brücke“ (zwei Farben, Einführung Schacht), „Umweg über das Dach“
  (Bögen auf der oberen Ebene), „Kreuzverkehr“ (drei Farben, zwei Kreuzungspunkte). Je genau eine Lösung
  (`tools/layersolve.cjs`, Test `tests/layers.test.cjs`).
- **Schacht:** neues Bauteil; belegt dasselbe Feld auf beiden Ebenen. Der Strom tritt auf der anderen Ebene aus und
  fließt in dieselbe Richtung weiter. Lässt sich nicht drehen; „Entfernen“ entfernt beide Hälften.
- **Ebenen-Umschalter** über dem Brett mit Miniatur jeder Ebene; Wechsel auch durch Wischen nach oben/unten.
- **3D-Knopf:** gestapelte Schrägansicht aller Ebenen mit Schächten; Antippen einer Ebene wechselt zurück zum Bauen.
- **Fluss testen:** Ansicht klappt auf 3D, der Strom läuft animiert durch alle Ebenen. Bei einem Fehler springt die
  Ansicht auf die betroffene Ebene, das Feld blinkt rot, die Meldung nennt die Ebene. Bei Erfolg Dialog
  „Ebenen-Test bestanden“ mit Weiter zum nächsten Ebenen-Level.
- Kein Spielstand, keine XP, keine Sterne; Kampagne und Speicherformat unverändert.

## Technik
- Keine Änderung an `src/engine.js`: Ein Ebenen-Level wird auf ein flaches Level abgebildet (Ebenen untereinander,
  getrennt durch eine Zeile Hindernisse); ein Schacht ist ein Portalpaar an derselben Stelle zweier Ebenen.
  Grenze dieses Ansatzes: höchstens 12 Zeilen im flachen Raster (z. B. 6 × 5 × 2), daher nur für den Prototyp.
- Neu: `tools/layersolve.cjs` (Lösungszähler mit Schacht), `tests/layers.test.cjs`, Prüfungen im Browser-Test.
