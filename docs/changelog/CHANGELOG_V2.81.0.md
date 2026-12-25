# Hydra-Logic V2.81.0 – Prototyp „Stumpf“ (Akt VII)

- **Neu zum Ausprobieren:** fünf Übungen über `index.html?stumpf`, ohne Spielstand und ohne XP.
- **Stumpf:** der Rest einer gekappten Quelle, fest eingebaut. Um ihn liegt die Sperrzone: die vier Nachbarfelder und die Felder direkt darüber und
  darunter. Strom derselben Farbe darf dort nicht fließen, andere Farben schon.
- **Darstellung:** schraffierte Felder in der Farbe des Stumpfs, je Farbe mit eigener Richtung; ein Pfeil zeigt, ob der Stumpf eine Etage höher oder
  tiefer liegt. Auch in der Etagen-Vorschau und in 3D.
- **Hilfen:** Stopp-Zeichen, wenn eine Leitung vor ihrer Sperrzone endet, Meldung beim Hineinbauen, Markierung beim Fluss-Test. „Auto“ richtet Rohre nicht
  in die Sperrzone der eigenen Farbe aus.
- **Handbuch:** neuer Eintrag „Stumpf und Sperrzone“.
- **Werkzeuge:** Generator `tools/stumpgen.cjs`, neuer Test `tests/stump.test.cjs`.
- Bretter von Story und Einsätzen sowie Spielstand unverändert.
