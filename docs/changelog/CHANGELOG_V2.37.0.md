# Hydra-Logic V2.37.0 – Prototyp „Störfall“ (Akt II)

## Prototyp Störfall unter `?stoerfall`
- Neue Mechanik für Akt II „Tiefenalarm“: Das Brett startet mit dem **alten Netz**, das nach einem Störfall nicht mehr
  funktioniert. Der Spieler repariert es mit möglichst wenigen **Eingriffen**.
- Zwei Arten von Störfällen:
  - **Rohrbruch:** Ein Feld des alten Netzes ist verschüttet (rissiges Feld, orange). Die Leitung muss außen herum.
  - **Neuer Abnehmer:** Eine zusätzliche Senke (pulsiert) muss mitversorgt werden, meist mit einem Splitter.
- Die Teile des alten Netzes sind nicht fest eingebaut: Man darf sie drehen, entfernen und umsetzen. Sie zählen zum
  Inventar der Mission.
- **Eingriff** = jedes Feld, das am Ende anders aussieht als zu Beginn. Eine Gerade, die um 180° gedreht wurde, zählt
  nicht. Der Zähler steht oben in der Zeile mit den Zielen („0/2“ = Eingriffe/Ziel) und wird orange, sobald das Ziel
  überschritten ist. „Neu starten“ stellt das alte Netz wieder her.
- **Sterne (Vorschlag):** wie in der Story (Hinweis −1, mehr als drei Fehlversuche −1), zusätzlich −1, wenn das Ziel
  überschritten wird. Mindestens ein Stern.
- Fünf Missionen T1–T5 mit Funksprüchen von Mira Okafor und Werkmeister Brandt: Rohrbruch auf einer Etage, Rohrbruch
  hinter einem Schacht, neuer Abnehmer mit Splitter, Rohrbruch zwischen zwei Netzen auf zwei Etagen, neuer Abnehmer
  hinter einem Schacht. Ziel 2 oder 3 Eingriffe.
- Erreichbar nur über den Link `index.html?stoerfall` (Safari). Ergebnisse werden **nicht gespeichert**, es gibt keine
  XP; Spielstand und Story bleiben unberührt. Die Erklärung „Störfall“ steht auf der Übersicht des Prototyps und kommt
  mit Akt II ins Handbuch.

## Technik
- `tools/faultgen.cjs`: erzeugt einen Störfall aus einem Ebenen-Level (genau eine Lösung). Das alte Netz ist eine
  Lösung des Levels vor dem Störfall, möglichst nah an der Reparatur, aber mindestens zwei Eingriffe entfernt. Das Ziel
  ist die kleinste Zahl an Eingriffen.
- `tools/storybuild.cjs` versteht Missionen mit `spec.fault` und erzeugt aus `tools/story-src/stoerfall-proto.json`
  die Datei `levels/proto-stoerfall.json` (Build → `window.HydraFaultProto`). Hinweis drei beschreibt den Weg der
  Farbe, die repariert wird. `npm run storycheck` prüft auch diese Datei.
- Neue Felder (nur Prototyp): `prebuilt` (altes Netz), `fault: {type, minChanges}`, Wand mit `crack`, Senke mit `isNew`.
- Neuer Test `tests/fault.test.cjs` (in `npm test`): Startbrett gültig, aber ohne Durchfluss; genau eine Reparatur;
  Ziel = kleinste Zahl an Eingriffen.
- Neues Entwicklerwerkzeug `npm run test:fault` (`tools/fault-play.cjs`): löst alle Störfälle im Browser per Antippen
  mit genau der Zielzahl an Eingriffen.
