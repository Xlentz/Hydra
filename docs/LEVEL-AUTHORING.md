# Neue Level anlegen (Hydra-Logic ab V2.6.0)

## Ablauf
1. Level im passenden Paket in `levels/` eintragen oder ein neues Paket anlegen (`levels/pack-03-name.json`).
2. `npm run levelcheck` – prüft alle Level und zählt per Solver die Lösungen.
3. `npm run build` – erzeugt `src/levels.js` und die Standalone-HTML.
4. `npm test` – komplette Prüfung (enthält Levelcheck und Build-Check).
5. Optional: `python3 tests/e2e_ui.py` – Browser-Test im iPhone-Viewport.

`src/levels.js` ist generiert und wird nie von Hand bearbeitet.

## Paketformat
```json
{ "chapter": 3, "title": "Kapitelname", "levels": [ { …Level… } ] }
```
- Kapitelnummern und Level-IDs laufen lückenlos ab 1 über alle Pakete. Der Build bricht sonst ab.
- Empfehlung: 20 Level pro Kapitel, ein Kapitel pro Paketdatei.

## Level-Felder
| Feld | Bedeutung |
|---|---|
| `id` | fortlaufende Nummer |
| `title`, `sector`, `description` | Texte; Titel eindeutig |
| `difficulty` | `Einfach`, `Mittel`, `Schwer` oder `Experte` – gleich der Stufe in `levels/tiers.json` (wird von `tools/tiers.cjs sync` gesetzt) |
| `cols`, `rows` | Brettgröße; für das iPhone höchstens 9 Spalten, besser bis 8 |
| `sources` | `{id, x, y, color, out}` – `out` = Austrittsrichtung |
| `targets` | `{id, x, y, color, entry, label?}` – `entry` = Seite, von der der Fluss ankommt; `label` höchstens 4 Zeichen |
| `walls` | `{x, y}` |
| `fixedPortals` | optional, `{x, y, pairId}`; je Paar genau zwei, `pairId` im Format `P-1`, `P-2` … |
| `inventory` | z. B. `{"straight": 6, "elbow": 4}` – muss exakt der Referenzlösung entsprechen |
| `solution` | Referenzlösung `{x, y, type, rotation, pairId?}` |
| `par` | Anzahl Teile der Referenzlösung |
| `xp` | XP der Stufe (Einfach 100, Mittel 200, Schwer 400, Experte 800; seit V2.12.0, wird von `tools/tiers.cjs sync` gesetzt) |
| `hints` | genau 3, vom Allgemeinen zum Konkreten |
| `checkpoints` | optional (seit V2.19.0): Messpunkte `[{x, y, id}]` – freies Feld, `id` = Kennung einer Quelle; deren Leitung muss über das Feld laufen |
| `valves` | optional (seit V2.22.0): Ventile `[{x, y, id, dir}]` – festes Feld (nicht bebaubar), `id` = Kennung einer Quelle, `dir` = einzige erlaubte Durchflussrichtung (0–3). Nur diese Leitung darf hindurch, nur in Pfeilrichtung; für andere Farben wirkt es wie ein Hindernis. Seit V2.23.0 Pflicht: Die Leitung seiner Kennung muss hindurch (wie beim Messpunkt). Der Solver zählt nur Lösungen, die jedes Ventil nutzen. |
| `boardVersion` | erhöhen, wenn ein bereits veröffentlichtes Level geändert wird (bis V2.15.0: verwarf gespeicherte Bretter; seit V2.15.1 werden Bretter nicht mehr gespeichert, das Feld dokumentiert nur noch die Änderung) |

Koordinaten: `x` von links, `y` von oben, beginnend bei 0. Richtungen: 0 = Nord, 1 = Ost, 2 = Süd, 3 = West.
Drehung `rotation` in 90°-Schritten im Uhrzeigersinn. Grundstellung (Rotation 0): Gerade Ost–West, Bogen Nord–Ost, Splitter Eingang West, Ausgänge Ost und Nord. Die Kreuzung hat keine Drehung (immer `rotation: 0`).
Leitungsfarben bisher: `#19e5ff` (cyan), `#b28aff` (violett), `#ffbd59` (orange).

## Regeln für Texte
- Keine Koordinaten wie „(3,4)“ oder „Zeile 2“ – das Brett hat keine Beschriftung. Relativ beschreiben („zwei Felder rechts der Quelle“).
- Hat ein Level mehrere Lösungen (Levelcheck zeigt die Anzahl), dürfen Hinweise keinen bestimmten Weg voraussetzen.
- Keine Platzhalter; jede Beschreibung erklärt die Aufgabe des Levels.

## Entwurfsgenerator
`tools/levelgen.cjs` erzeugt Kandidaten aus zufälliger Geometrie (Quellen/Senken am Rand, Hindernisse innen), wählt per Solver eine Lösung und setzt das Inventar exakt darauf. Ausgegeben werden nur Kandidaten mit 1 bis `maxSol` Lösungen und ohne kürzere Lösungen, sortiert nach einer Bewertung (Teile, Bögen, Suchaufwand, wirksame Hindernisse, Abstand der Endpunkte). Unterstützt Gerade, Bogen und Splitter; Weiche und feste Portale noch nicht. Auswahl, Texte, Hinweise und XP sind Handarbeit.

### Konstruktiver Generator und Kampagnenplan (seit V2.9.0)
`tools/levelgen2.cjs` baut zuerst eine Lösung (sich nicht kreuzende Leitungen je Farbe, mit Splittern und festen Portalen; seit V2.19.0 Kreuzungen `crosses: n` und Messpunkte `checkpoints: n`; seit V2.22.0 Ventile `valves: n` – eine Gerade der Referenz wird zum Ventil ihrer Farbe in Flussrichtung), setzt das Inventar exakt darauf und platziert dann so lange Hindernisse auf Felder, die andere Lösungen benutzen, bis genau eine Lösung übrig ist. Jede Lösung wird mit der Engine geprüft.
`tools/campaign.cjs` enthält den Plan für Level 26–150 (Blöcke zu 5 Leveln, Kapitel 3–9) und schreibt die Pakete:
```
node tools/campaign.cjs gen 26 150 <cacheDir>   # Level erzeugen (Geometrie + Lösung), Ergebnis je Level als JSON im Cache
node tools/campaign.cjs write <cacheDir>        # Titel, Texte, XP, Schwierigkeit setzen und levels/pack-03 … pack-09 schreiben
node tools/campaign.cjs show <cacheDir>/L31.json # Level als Text-Brett anzeigen
```
Achtung (seit V2.11.0 nicht mehr verwenden): `write` erzeugt die Pakete 03–09 neu und würde die Einführungslevel (`tools/intro.cjs`) und die Sortierung (`tools/difficulty.cjs`) überschreiben; Level 21–25 bleiben unverändert, alle anderen Texte entstehen regelbasiert. Von Hand überarbeitete Texte ab Level 26 würden dabei überschrieben. Die Texte (Titel aus Wortlisten, Beschreibung, drei Hinweise mit zunehmender Genauigkeit; Hinweis 3 beschreibt den ganzen Weg der ersten Farbe) sind Entwürfe. Schwierigkeit richtet sich nach dem Suchaufwand des Solvers.
Wird ein veröffentlichtes Level neu erzeugt, gilt die `boardVersion`-Regel aus `CLAUDE.md`.

### Stufen (seit V2.12.0)
- `levels/tiers.json` ordnet jedes Level genau einer Stufe zu (Einfach, Mittel, Schwer, Experte) und legt die Spielreihenfolge darin fest. Die Missionsübersicht zeigt die Stufen; die Level-ID bleibt Schlüssel im Spielstand.
- **Neue Level** bekommen die nächste freie ID (neues Paket, z. B. `pack-10-…json`, Kapiteltitel z. B. „Neue Missionen Januar 2027“) und werden mit `node tools/tiers.cjs add <id> <Stufe>` **ans Ende** einer Stufe gesetzt. Nicht mitten in eine Stufe einfügen: Freigeschaltet ist in einer Stufe jede Position ≤ Zahl der gelösten Missionen, Einfügen würde die Reihenfolge für laufende Spielstände verschieben (nichts Gelöstes wird gesperrt, aber die Nummern „Mittel 7“ ändern sich).
- Stufe wählen nach `score` aus `tools/difficulty.cjs` (Erstzuordnung: < 4 Einfach, < 6,5 Mittel, < 8 Schwer, sonst Experte) und nach Spielgefühl.
- Vorlage für eine Erweiterung: `tools/expansion.cjs` (V2.13.0, V2.15.0) – Paket in `PACKS` eintragen, je ID Stufe, Brett, Farben/Mechaniken festlegen (`SLOTS`), `gen` erzeugt Kandidaten mit genau einer Lösung im Kennzahl-Band der Stufe, `show` zeigt sie, `apply <cacheDir> <kapitel>` schreibt das Paket und hängt die IDs an die Stufen. Drei Farben mit Portalen ohne Splitter reichen nicht für „Experte“. Level mit zwei Splittern sind teuer: kleinere Bretter oder `TRIES`/`MAXNODES` (Umgebungsvariablen) senken.
- `node tools/tiers.cjs sync` schreibt `difficulty` und `xp` aus `tiers.json` in die Pakete; Build und Levelcheck brechen bei Abweichung ab.

### Einführungslevel und Schwierigkeit (V2.11.0, historisch)
- `node tools/intro.cjs gen <dir> [id …]` erzeugt je ID drei leichte Kandidaten, `node tools/intro.cjs apply <dir>` schreibt die ausgewählten (PICK) mit den Texten (T) in die Pakete (gleiche ID und XP, `boardVersion` + 1).
- `node tools/difficulty.cjs [--write]` (seit V2.12.0 nicht mehr ausführen, nur noch Kennzahl `score` für `tools/tiers.cjs`) stufte alle Level ab 26 nach einer Kennzahl ein (siehe Changelog V2.11.0) und sortiert innerhalb der Gruppen; verschobene Level bekommen `boardVersion` + 1.

## Solver
`tools/solver.cjs` zählt Lösungen für Level mit geraden Rohren, Bögen, festen Portalen, Splittern, Kreuzungen, Messpunkten und Ventilen. Die Weiche gibt es seit V2.21.0 nicht mehr. Gezählt werden nur Teile, die auf einem Flussweg liegen; das Brett einer Weichenprüfung muss beide Schaltstellungen bestehen.
Der Levelcheck prüft jede gefundene Lösung zusätzlich mit der Engine und meldet einen Fehler, wenn die Referenzlösung nicht unter den Solver-Lösungen ist.
Nicht unterstützt (Levelcheck meldet es, prüft dann nur die Referenzlösung): vom Spieler gesetzte Portale.
Bekannte Vereinfachung: Abzweige derselben Quelle, die wieder zusammenlaufen, zählt der Solver nicht (die Engine ließe sie zu, sie verschenken aber einen Ausgang).
Gute Level haben wenige Lösungen (1–3); der Levelcheck warnt ab 10 und bei Lösungen mit weniger Teilen als die Referenz.

## Story-Missionen (Prototyp, seit V2.26.0)
Datei `levels/story-NN-name.json` mit `{chapter, title, intro, missions:[…]}`; Kapitelnummern lückenlos ab 1.
Eine Mission hat `id` (eindeutig, z. B. `S4`), `title`, `description`, `hints` (genau drei, ohne Ziffern),
`before` und `after` (`{from, text}`, höchstens drei Sätze), dazu das Ebenen-Brett:
`cols`, `rows`, `layers` (1–4), `sources`/`targets` mit `x, y, z` und `out` bzw. `entry`, `walls` mit `x, y, z`,
`inventory` (`straight`, `elbow`, `shaft` – ein Schacht zählt einmal, belegt aber zwei Felder).
- `reward: "shaft"`: Nach dem Sieg wird ein defektes Teil gefunden (Werkstatt).
- `kind: "repair"`, `part`: Werkstatt-Reparatur; `fixed` enthält die beiden Enden eines fest eingebauten Schachts
  (`{type:"shaft", x, y, z, rotation, link:{x,y,z}}`). Anschluss eines Schachtendes = Osten + `rotation`.
- Entwurf mit `tools/layergen.cjs` (Generator) und `tools/layersolve.cjs` (Lösungszähler); Ziel genau eine Lösung,
  das Inventar entspricht genau der Lösung. `tests/story.test.cjs` prüft das.

### Missionen in Phasen (Nachwachsen, seit V2.56.0)
- In `tools/story-src/kapitel-N.json` bekommt die Mission eine layergen-Spec mit `grow` (z. B. `[["B"]]`, `[["C"]]`,
  `[["B"],["C"]]`) und optional `rebuild` (mindestens so viele Felder des alten Netzes müssen sich ändern). Zusätzlich
  `growText`: ein Funkspruch je nachwachsender Phase (erscheint im Fenster „Nachgewachsen“ mit Nachschub und Ziel).
- Seeds mit `node tools/phasegen.cjs '<spec>' von bis` suchen; Lagepläne je Phase zum Schreiben der Hinweise erzeugt man
  am besten mit einem kleinen Skript über `makePhases` (Rückgabe `nets`).
- Hinweise: Hinweis 1 beschreibt Phase 1, Hinweis 2 den Umbau nach dem Nachwachsen, Hinweis 3 erzeugt der Builder (Weg der
  zuletzt nachgewachsenen Farbe am Ende). Missions-IDs dürfen in keinem anderen Kapitel vorkommen.
- Werkstatt mit Phasen ist erlaubt (`kind: "repair"`, `part`, ohne festes Teil).
- **Stümpfe neben Umspanner, Sammler und Rohrpost (seit V2.86.0):** Spec mit `stumps` und zusätzlich `raw`, `mergers`/`reverse`, `mix`, `posts` oder `trafo`. Ob die Rohrpost wirklich der einzige Weg ist,
  sagt der Generator nicht: mit dem Löser ohne `tubes` und mit reichlich Material nachrechnen (Beispiel in `tests/stump.test.cjs`).
- **Gekappte Quelle zwischen zwei Phasen (seit V2.85.0):** statt `grow` eine Spec mit `stumps` und `steps` (`["cut:A"]`, `["cut:A+C"]`, `["B","cut:A"]` …), Seeds mit
  `node tools/cutgen.cjs '<spec>' von bis` suchen. `growText` je Phase ab der zweiten; Hinweis 2 beschreibt den Umbau nach dem letzten Schnitt. Level-Felder: `until`, `phase`, `from`, `phases[k].cut`.
- **Zwei Quellen zugleich gekappt (seit V2.87.0):** `steps:["cut:A&B"]` mit `loose:true` und `stumps:["A","B"]`. Beide Farben bekommen je einen Stumpf und zwei neue Quellen;
  das Brett braucht damit zwei Sammler (`reverse` mit `splitters:[1,1]` für beide Farben). `["B","cut:A&B"]` lässt Violett vorher nachwachsen.

