# Hydra-Logic V2.67.0 – Prototyp „Umspanner“ (Akt V)

- **Neu zum Ausprobieren:** fünf Übungen über `index.html?umspanner`, ohne Spielstand und ohne XP.
- **Werksstrom:** Werksquellen (W) liefern Strom, den keine Senke annimmt.
- **Umspanner:** fest eingebautes Feld. Werksstrom fließt durch den Eingang hinein und als Netzstrom in der Farbe des Umspanners durch den
  Ausgang hinaus. Ein Umspanner nimmt eine Leitung auf; nicht jeder wird gebraucht. Ein Splitter davor versorgt zwei Farben aus einer Quelle.
- **3D-Ansicht der Story:** Etagen-Namen waren bei 390 × 844 teils am linken Rand abgeschnitten (z. B. Kapitel 14). Sie rücken jetzt so weit herein,
  dass sie ganz lesbar sind. Bretter mit einer Etage zeigen beim Fluss-Test keinen Etagen-Namen mehr.
- **Werkzeuge:** Generator `tools/trafogen.cjs`, Löser und „Auto“ kennen den Umspanner, neuer Test `tests/trafo.test.cjs`.
- Story, Einsätze und Spielstand unverändert.
