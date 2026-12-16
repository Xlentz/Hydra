# Hydra-Logic V2.33.0 – Story Akt I: Cliffhanger, Entscheidung, Logbuch

Weiterhin **versteckter Prototyp** (`index.html?story`); Kampagne und Spielstand der Missionen unverändert.
Grundlage: Rahmenhandlung in neun Akten (`docs/STORY-GESAMTBILD.md`, abgenommen am 16.12.2026). Die sechs Kapitel
bilden jetzt **Akt I „Hydra wächst“**. Die Missionen selbst sind unverändert, nur Texte und Daten sind neu.

## Story
- **Neues Ende von Akt I:** HL-7 übergibt die Steuerung mit „Dämpfung Sektor null: deaktiviert“. Danach folgen
  **Entscheidung 1** (HL-7 neu starten oder isoliert lassen) und der Tiefenalarm. Die Story-Übersicht zeigt am Ende
  „Ende von Akt I“, die getroffene Entscheidung und „Entscheidung ändern“.
- **HL-7 mehrdeutig:** Einige Meldungen lesen sich im Nachhinein als Warnung, z. B. „Sie wissen nicht, was Sie
  öffnen.“ statt „Sie werden scheitern.“
- **Vorausdeutungen:** eine Plakette „Hydra-Werk 1 – Zutritt verboten“ in der Baugrube, ein Brummen aus der Tiefe in
  der Galerie, Druck der Bauleitung (Direktor Vell) bei Hochhausviertel und Turmkrone, und HL-7 leitet Leistung nach
  unten ab.
- **Logbuch:** vier versteckte Einträge (Baugrube, Doppelsteiger, Lastspitze, Speicherturm), jeweils hinter einer
  Wand mit feiner Kerbe. Antippen öffnet den Eintrag. Die Story-Übersicht hat eine Karte „Logbuch“; dort lassen sich
  gefundene Einträge erneut lesen.
- Kopfzeile der Story-Übersicht „STORY · AKT I“.
- Story-Zurücksetzen löscht auch Logbuch und Entscheidung.

## Daten und Werkzeuge
- Story-Missionen können `logbook` ({id, x, y, z, title, from, text}; der Ort muss eine Wand der Mission sein) und
  `decision` ({id, title, text, after, options: zwei Möglichkeiten mit id, label, result}) enthalten. Der Build prüft
  beides.
- Story-Fortschritt (Prototyp-Schlüssel `hydra-logic-story-proto`): zusätzlich `logbook` und `choices`. Alte
  Fortschritte ohne diese Felder bleiben gültig.
- `tools/story-play.cjs` tippt die Kerben an und trifft die Entscheidung.
