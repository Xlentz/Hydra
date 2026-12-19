# Hydra-Logic V2.48.0 – Feierlicher Abschluss von Kapitel und Akt

- **Kapitel abgeschlossen:** Nach der letzten Mission eines Kapitels (nur beim ersten Abschluss) folgt auf „Weiter“ ein
  eigenes Fenster „KAPITEL N ABGESCHLOSSEN“: Emblem mit Stromring und Funken in den drei Leitungsfarben, Bilanz
  (Missionen, XP, gefundene Logbuch-Einträge, erreichte Störfall-Ziele, reparierte Teile der Werkstatt) und Ausblick
  auf das nächste Kapitel mit Knopf „Nächstes Kapitel →“.
- **Akt abgeschlossen:** Im letzten Kapitel eines Akts stattdessen „AKT N ABGESCHLOSSEN“ mit Abschlusstext, den neun
  Köpfen der Hydra (die bisher erwachten leuchten, der neueste pulsiert), Bilanz des ganzen Akts, „Neuer Dienstgrad“,
  falls der Abschluss einen Dienstgrad freischaltet, und Verweis auf den nächsten Akt. Bei einer Entscheidung am Ende
  des Akts erscheint die Feier nach der Entscheidung.
- **Akt I** hat jetzt einen Abschlusstext (Kapitel 6, Feld `outro`).
- Ton nur bei eingeschaltetem Ton; bei „Bewegung reduzieren“ ohne Animation.
- Spielstand unverändert: Alle Werte werden aus dem vorhandenen Spielstand berechnet.
- Werkzeug `tools/celebrate-play.cjs` prüft die Feier im Browser.
