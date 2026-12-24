# Hydra-Logic V2.70.0 – Akt V, Kapitel 27 „Hochwasser“, kürzere Aufgabentexte

- **Kapitel 27:** 9 Missionen (je 1.000 XP) und die Werkstatt „Schütztafel“ (100 XP). Erstmals Störfälle mit Umspannern: Risse, umgezogene
  Werksquellen, ein neuer Abnehmer und ein Doppelschaden; dazu Neubauten mit Ventil und Messpunkt vor und nach dem Umspanner. Ein bis zwei Etagen.
- **Logbuch:** Eintrag „Pegelstreifen HL-3“.
- **HL-7:** Wer den Leitrechner neu gestartet hat, bekommt in zwei Missionen dessen Funksprüche.
- **Aufgabentexte:** 102 Texte in den Kapiteln 1–26 gekürzt. Vorher endeten 89 davon in der zweizeiligen Meldung mit „…“, zwölf weitere auf
  schmalen Geräten (375 px), einer mit breiterer Schrift. Bretter, Hinweise und Ziele unverändert.
- **Behoben (seit V2.25.0):** Beim Öffnen einer Story-Mission zeigte das erste Bild Farben und Richtungspfeile der zuvor gespielten Mission,
  bis zum ersten Tippen. Jetzt zeigt ein Störfall sofort, wie weit der Strom im alten Netz kommt.
- **Darstellungsprüfung:** `tools/story-audit.cjs` meldet künftig abgeschnittene Aufgabentexte.
- **Werkzeuge:** `tools/faultgen.cjs` erzeugt Störfälle mit Umspanner (Spec mit `raw` und `fault`); ändern sich bei der Reparatur zwei
  Werksleitungen, beschreibt der dritte Hinweis beide.
- Einsätze und Format des Spielstands unverändert.
