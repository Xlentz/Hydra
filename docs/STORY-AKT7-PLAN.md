# Akt VII „Ausnahmezustand“ – Kapitelplan (25.12.2026)

Status: **freigegeben am 25.12.2026** (alle vier Entscheidungen wie vorgeschlagen). Grundlage: `docs/STORY-GESAMTBILD.md` (Akt VII, Kopf 6, Mechanik „Sperrfelder“),
Abschlusstext von Akt VI, offene Fäden aus `docs/STORY-AKT6-PLAN.md`.

## Rahmen
- **Ort:** oben und unten zugleich. Etagen z. B. „Hochhaus“, „Straße“, „Keller“ (höchstens neun Zeichen), höchstens drei Etagen.
- **Aufhänger:** Vells Plakate. Er übernimmt die Leitung der Stadtwerke, sperrt Straßen und lässt Quellen kappen, eine nach der anderen.
- **Folge:** Eine gekappte Quelle ist nicht weg. Sie hinterlässt einen **Stumpf**, und der wächst nach, sobald er Strom seiner Farbe spürt. Das ist die
  neue Mechanik und zugleich die Warnung, die niemand hören will.
- **Mira und Brandt** arbeiten wieder zusammen, gegen Vell. Über das Werk bleiben sie uneins; Entscheidung 2 bleibt am Ende von Akt VIII.
- **Die Leitwarte kappt nie selbst** (Vorschlag). Vell kappt, der Spieler hält das Netz am Laufen und hält Abstand zu den Stümpfen. So bleibt das Kappen
  Vells Fehler, und das Ausbrennen in Akt VIII ist der erste eigene Eingriff.
- **Ende:** Vell lässt alle Köpfe im selben Augenblick kappen. Das löst den größten Ausbruch aus, Kopf 6 erwacht. Brandt weiß als Einziger einen
  Ausweg: Feuer (Übergang zu Akt VIII).
- **Nicht vorwegnehmen:** Wie Ausbrennen funktioniert (Akt VIII), die Leitwarte auf dem unsterblichen Kopf (W5), der Nachfolger von HL-7.
- **Freischaltung:** nach dem Finale von Akt VI.

Schon festgelegt und zu beachten: Kappen macht aus einer Quelle zwei (W2, Kapitel 18). Vell kennt Lorentz’ Warnung (Kapitel 18 und 23). Die sechs Rechner sind
wieder aus (Kapitel 36). HL-7 spricht nur, wenn er neu gestartet wurde; isoliert schreibt er Auszüge.

## Neue Mechanik: Stumpf und Sperrzone
| Regel | Vorschlag | Begründung |
|---|---|---|
| Stumpf | festes Feld mit einer Farbe (Cyan, Violett, Orange oder Werksstrom), nicht bebaubar | bleibt übrig, wo eine Quelle gekappt wurde |
| Sperrzone | die vier Nachbarfelder, dazu die Felder direkt darüber und darunter | „oben und unten zugleich“ wird Teil des Rätsels |
| Verboten | Strom **derselben Farbe** darf nicht durch die Sperrzone | ein Satz: „Abstand halten zur eigenen Farbe“ |
| Erlaubt | andere Farben dürfen direkt am Stumpf vorbei | sonst wäre das Feld nur eine Reihe Wände |
| Werksstrom | Vor dem Umspanner zählt Werksstrom, dahinter die Netzfarbe | gleiche Regel wie bei Messpunkt und Ventil |
| Rohrpost | Unterwegs in der Röhre ist der Strom sicher, nur die Stationen zählen | die Rohrpost bekommt einen neuen Zweck |
| Fehlschlag | Der Test nennt und markiert die Stelle: „Cyan fließt neben einem Cyan-Stumpf.“ | Ursache sofort sichtbar |

Die Sperrzone wird in der Farbe des Stumpfs schraffiert, auch auf der Etage darüber und darunter. Die Einsätze sind nicht betroffen.

## Machbarkeit (Wegwerf-Versuch vom 25.12.2026, nicht Teil des Projekts)
Kopie von Löser und Generator mit Stümpfen, je 30 Sekunden Suche auf einem Kern, höchstens 60.000 Suchschritte je Suche, nur eindeutig lösbare
Bretter. **Wirksam** heißt: Mit einer gewöhnlichen Wand an derselben Stelle hätte das Brett mehrere Lösungen, die Sperrzone wird also wirklich gebraucht.

| Brett | wirksame Bretter | Suchaufwand Mitte / Höchstwert | mit zwei oder mehr nötigen Stümpfen |
|---|---|---|---|
| 1 Etage 6 × 5, zwei Farben | 1.836 | 195 / 4.075 | 416 |
| 1 Etage 6 × 6, drei Farben | 364 | 721 / 10.414 | 84 |
| 2 Etagen 5 × 4 | 620 | 2.306 / 59.518 | 307 |
| 2 Etagen 5 × 4, Sperrzone nur auf derselben Etage | 660 | 2.347 / 59.248 | 348 |
| 2 Etagen 5 × 4, mit Splitter | 145 | 5.279 / 59.353 | 87 |
| 3 Etagen 4 × 4 | 349 | 8.472 / 59.545 | 276 |
| 3 Etagen 4 × 4, mit Splitter | 113 | 11.145 / 59.300 | 104 |

**Was daraus folgt:**
- Bretter gibt es genug. Der Höchstwert liegt jeweils an der Grenze der Suche, schwerere sind also möglich.
- **Oft ist ein Stumpf nur eine Wand:** Auf einer Etage mit zwei Farben brauchten in einem ersten Lauf nur 1.661 von 10.440 Brettern die Sperrzone (16 %), mit drei Farben
  9 %, auf zwei Etagen 41 %, auf drei Etagen 63 %. Der Generator muss die übrigen aussortieren.
- **Stümpfe allein machen es nicht schwerer.** Der mittlere Suchaufwand lag auf zwei Etagen mit Stümpfen nicht über dem ohne (2.397 gegen 3.822). Die
  Schwierigkeit muss aus Etagen, Splittern, Störfällen und Phasen kommen.
- **Gekappte Quellen:** Von 19 geprüften Story-Störfällen mit versetzter Quelle bleiben 5 eindeutig lösbar, wenn am alten Ort ein Stumpf steht.
  Neue Bretter müssen also von Anfang an mit Stumpf gesucht werden.
- **Nicht untersucht:** Stümpfe zusammen mit Sammler, Umspanner, Rohrpost und Kreuzung, Störfälle mit kleinster Zahl an Eingriffen, Phasen, in denen eine
  Quelle gekappt wird. Der Versuch lief ohne die Spiellogik der App.

## Kapitel (6 Kapitel, 48 Missionen + 5 Werkstatt = 53 Aufgaben)
| Kap. | Titel | Missionen | Schwerpunkt | Werkstatt |
|---|---|---|---|---|
| 37 | Betreten verboten | 8 | Einführung Stumpf und Sperrzone, 1–2 Etagen | Isolator |
| 38 | Ausgangssperre | 9 | Sperrzonen über Etagen hinweg, Splitter, Kreuzung | Warnsirene |
| 39 | Der erste Schnitt | 9 | Störfälle: Vell kappt, die Quelle taucht woanders auf, am alten Ort bleibt ein Stumpf | Trennschalter |
| 40 | Aus eins mach zwei | 8 | Nachwachsen: Zwischen zwei Phasen wird eine Quelle gekappt, zwei neue brechen auf | Kabeltrommel |
| 41 | Keine Leitung ist sicher | 8 | Werksstrom-Stümpfe, Umspanner, Sammler, Rohrpost als sicherer Weg | Löschpumpe |
| 42 | Ausnahmezustand (Finale) | 6 | drei Etagen, bis zu drei Phasen; alle Köpfe werden gekappt, Kopf 6 | – |

- **Schwierigkeit:** Kapitel 37 Einfach bis Mittel, ab Kapitel 39 Mittel bis Schwer, Finale Schwer mit mindestens einer Experte-Mission. Drei Phasen über
  drei Etagen waren schon in Akt VI selten; ein durchgehendes Experte-Finale verspreche ich deshalb nicht.
- **Logbuch:** 6 Einträge (L37–L42), einer davon nur bei „HL-7 isoliert“. Schwerpunkt: Lorentz über Stümpfe, Vells Anordnungen.
- **Easter Egg 8 „Der Krebs“** (angenommen am 16.12.2026, in der App noch nicht vorhanden): in einer Werkstatt-Aufgabe von Akt VII.
- **Entscheidung 1 wirkt weiter:** eigene Funksprüche von HL-7 in Kapitel 38 bis 42, isoliert ein Auszug.
- **XP-Vorschlag:** Kapitel 37–38 je 1.500, 39–40 je 1.600, 41 je 1.700, 42 je 2.600, Werkstatt 100; zusammen 82.400. Die Story allein kommt damit von
  218.900 auf 301.300 XP. Die höchsten Dienstgrade hängen zusätzlich an Akt VIII und IX und werden dadurch nicht früher erreicht.

## Technik
- Neues festes Element im Level (`stumps`), Regel in Spiellogik, Löser und „Auto“; Darstellung auf Brett, Etagen-Vorschau und in 3D; Fehlermeldung, Handbuch,
  Kurzerklärung „Neu: Stumpf“.
- Generatoren: Stümpfe setzen, wirkungslose aussortieren. Für Kapitel 40 eine neue Phasenart „gekappt“, der größte Eingriff in diesem Akt.
- **Spielstand:** Kein neues Bauteil, das Format bleibt voraussichtlich gleich.
- **Absicherung:** Ohne Stümpfe müssen Lösung, Lösungszahl und Suchschritte aller bisherigen Bretter gleich bleiben (im Versuch an 19 Brettern so);
  Spiel und Löser werden auf Zufallsbrettern verglichen.
- **Kennungen:** Missions-IDs VA* bis VF*, Werkstatt R31–R35.

## Risiken
- **Lesbarkeit:** Schraffur, Symbole und bis zu vier Farben auf 44-Punkt-Feldern, dazu Sperrzonen von anderen Etagen. Das zeigt erst der Prototyp auf dem iPhone.
- **Kapitel 40:** Ob sich genug Bretter mit gekappter Quelle zwischen zwei Phasen finden, ist offen. Ersatz: Störfälle und normales Nachwachsen mit Stümpfen.

## Entscheidungen
1. **Regel:** farbiger Stumpf mit Sperrzone, auch nach oben und unten? (Vorschlag: ja. Alternative: nur auf derselben Etage, leichter zu lesen.)
2. **Handlung:** Nur Vell kappt, die Leitwarte nie? (Vorschlag: ja)
3. **Kapitel 40** mit gekappter Quelle zwischen zwei Phasen? (Vorschlag: ja, mit dem genannten Ersatz)
4. **Umfang:** 53 Aufgaben und 82.400 XP, zuerst ein Prototyp mit 5 Übungen? (Vorschlag: ja)

## Stand V2.81.0 (Prototyp)
- **Regeln** wie oben, in Spiellogik, Löser, „Auto“ und Generator `tools/stumpgen.cjs`. Genauer gefasst: Auch die Felder von Quelle, Senke, Schachtende und
  Rohrpost-Station zählen; das Feld des Umspanners zählt für Werksstrom und Netzfarbe.
- **Anderes Suchverfahren als im Versuch:** Zuerst entfallen alle Hindernisse eines Bretts, dann schließen Stümpfe die falschen Lösungen aus. So kommen viele
  Bretter ganz ohne Hindernisse aus (vier der fünf Übungen). Jeder Stumpf muss seine Sperrzone brauchen.
- **Bretter mit Splitter sind selten:** eins bis sechs in 32 Sekunden je Brettart, weil sie oft schon ohne Stumpf eindeutig sind. Für Kapitel 38 mehr Suchzeit einplanen.
- **Rohrpost:** einzelne Bretter gefunden. Umspanner, Sammler, Kreuzung, Störfälle und Phasen mit Stümpfen sind weiter nicht erprobt.

## Stand V2.87.0 (Kapitel 42 „Ausnahmezustand“, Akt VII abgeschlossen)
- 6 Missionen (VF1–VF6, je 2.600 XP), alle über drei Etagen: zwei Neubauten, ein Störfall „Schnitt“ (Ziel 14), zwei Missionen mit zwei Phasen (Ziel je 9) und das
  Finale mit drei Phasen (Ziele 5 und 14).
- **Neu: zwei Quellen im selben Augenblick gekappt** (`steps` mit `cut:A&B`): zwei Stümpfe, vier neue Quellen, zwei Sammler.
- **Ausbeute** (je 52–54 Sekunden): doppelter Schnitt über zwei Etagen 32, über drei 9; drei Phasen über drei Etagen mit doppeltem Schnitt 5, mit einfachem 13; dazu eine
  dritte Farbe: keine.
- Einordnung: eine Mittel, vier Schwer, eine Experte („Noch einmal“, 1,5 Millionen). Das Finale liegt mit 399.000 darunter.
- Logbuch L42 „Der Lehrling“ (Lorentz), bei beiden HL-7-Entscheidungen: Wo der Lehrling Brandt seinen Lötbrenner vergaß, blieb der Stumpf still. Der Lehrling ist
  der **Vater** von Werkmeister Brandt (Lorentz' letzte Anmeldung liegt 31 Jahre zurück, Brandt arbeitet seit dreißig Jahren).
- Aufhänger für Akt VIII: Brandt steht mit dem Brenner vor der Löschpumpe: „Kappen allein reicht nicht. Man braucht Feuer.“ Wie das Ausbrennen funktioniert, ist noch offen.

## Stand V2.86.0 (Kapitel 41 „Keine Leitung ist sicher“)
- 8 Missionen (VE1–VE8, je 1.700 XP) und Werkstatt „Löschpumpe“ (R35, 100 XP): sieben Neubauten und zwei Störfälle „Schnitt“ (Ziele 4 und 12 Eingriffe).
- Grundbretter: `stumpgen` nimmt jetzt auch `graft`-Specs (Umspanner und Rohrpost auf einem Leitungsbrett).
- **Rohrpost als sicherer Weg:** In VE1 und VE4 ist das nachgerechnet: Ohne Rohrpost gibt es auch mit reichlich Material keine Lösung, ohne Sperrzonen gäbe es eine.
  Solche Bretter sind selten (2 bis 23 in 100 Sekunden, vier Bauarten parallel). In VE6 und VE7 gehört die Rohrpost nur zur einzigen Lösung mit dem gegebenen Material.
- **Ausbeute** (je 48–105 Sekunden): Umspanner auf einer Etage 60, auf zweien 10–28; Rohrpost über drei Etagen 109; Sammler mit Umspanner 4–11; Splitter, Sammler und
  Umspanner zusammen 2; Schnitt am Umspanner 42; Schnitt mit Rohrpost über zwei Etagen 84. Eine Werksquelle für zwei Umspanner neben Stümpfen: keine.
- Einordnung: drei Einfach, vier Mittel, zwei Schwer (76.000 und 103.000).
- Logbuch L41 „Sechster Speicherauszug HL-7“, nur bei „HL-7 isoliert“. Der Eintrag in Kapitel 42 gilt damit für beide Entscheidungen.
- Aufhänger für Kapitel 42: Vell hat vierhundert Sägen und eine Uhr, morgen um zwölf wird überall im selben Augenblick gekappt.

## Stand V2.85.0 (Kapitel 40 „Aus eins mach zwei“)
- 8 Missionen (VD1–VD8, je 1.600 XP) und Werkstatt „Kabeltrommel“ (R34, 100 XP), alle in zwei oder drei Phasen. Zwischen zwei Phasen kappt Vells Trupp eine Quelle;
  an ihrem Platz sitzt ein Stumpf, in der Nähe brechen zwei neue auf: beide in derselben Farbe (Sammler nötig) oder eine davon in Orange mit eigener Senke.
- Der Ersatzplan war nicht nötig. Generator `tools/cutgen.cjs`: baut zuerst das Endbrett und sucht dann rückwärts ein Netz vor dem Schnitt.
- **Ausbeute:** Mit Stümpfen, die für die eindeutige Lösung nötig sind, viele Bretter, aber höchstens 46.000 Suchschritte und nie zwei Schnitte in derselben Farbe. Mit
  `loose:true` (Stumpf muss nicht nötig sein) in 85 Sekunden 90 Bretter mit Splitter und Sammler über zwei Etagen (bis 738.000) und 15 mit zwei Schnitten derselben Farbe.
  Diese Bauart nutzen VD5, VD7 und VD8; beim Umbau zählt die Sperrzone dort trotzdem.
- Einordnung nach Suchaufwand der letzten Phase: zwei Einfach, fünf Mittel, zwei Schwer (143.000 und 302.000). Ziele zwischen 4 und 8 Eingriffen je Phase.
- Logbuch L40 „Schichtbuch“ (Kapptrupp), bei beiden HL-7-Entscheidungen. Der Eintrag nur bei „HL-7 isoliert“ kommt in Kapitel 41 oder 42.
- Aufhänger für Kapitel 41: Vell hat vorgelesen, was als Nächstes auf seiner Liste steht: das Umspannwerk, die Talsperre, alles.

## Stand V2.84.0 (Kapitel 39 „Der erste Schnitt“)
- 9 Missionen (VC1–VC9, je 1.600 XP) und Werkstatt „Trennschalter“ (R33, 100 XP); acht der zehn Aufgaben sind Störfälle der
  neuen Art „schnitt“, dazu ein neuer Abnehmer (VC3) und ein Rohrbruch mit Kreuzung (VC5). Vier Missionen über zwei oder drei Etagen.
- **Störfall-Art „schnitt“** (`tools/faultgen.cjs`): Brett aus `stumpgen`; einer der Stümpfe wird zum alten Ort einer Quelle seiner Farbe. Damit braucht
  jedes Brett die Sperrzone von Anfang an. `rebuild` = Mindestzahl an Eingriffen; ohne sie genügte oft ein einziger.
- **Ausbeute** in 110 Sekunden mit `rebuild` 4 bis 6: eine Etage 473 bis 7.108 Bretter (mit drei Farben nur 5), zwei Etagen 18, zwei Etagen mit Splitter 5, drei Etagen 17, drei Etagen mit
  Kreuzung 1, zwei Etagen mit Kreuzung 0 (in sieben Minuten 1).
- Einordnung nach Suchaufwand: zwei Einfach, sechs Mittel, zwei Schwer (58.000 und 170.000). Ziele zwischen 3 und 9 Eingriffen.
- Logbuch L39 „Randnotiz“ (Lorentz, mit Zusatz in grünem Stift): „Dann muss man eben alle zugleich kappen.“ Vorbereitung für das Ende von Akt VII.
- Aufhänger für Kapitel 40: Der letzte Schnitt lässt zwei Quellen aufbrechen.

## Stand V2.83.0 (Kapitel 38 „Ausgangssperre“)
- 9 Missionen (VB1–VB9, je 1.500 XP) und Werkstatt „Warnsirene“ (R32, 100 XP); fünf Missionen über zwei oder drei Etagen, sechs mit Splitter, vier mit
  Kreuzung (eine davon mit beidem).
- Einordnung nach Suchaufwand: Werkstatt Einfach, sieben Missionen Mittel, die letzten beiden Schwer (98.000 und 273.000).
- Splitter und Kreuzung neben Stümpfen: Mit richtig gesetzter Spec (`splitters` ist ein Bereich je Farbe, `[0,1]` oder `[1,1]`) finden sich auf einer Etage
  59 bis 290 Bretter in 32 Sekunden, über mehrere Etagen 3 bis 95. Zwei geteilte Farben zugleich gelangen fast nie (2 auf einer Etage, 0 auf zwei).
  Bei drei Etagen lassen manche Bretter eine Etage leer; solche vor der Auswahl aussortieren.
- Logbuch L38 „Ausgangssperre, Blatt eins“ (Vell): Im Dunkeln sieht man jede Quelle leuchten, die Fundstellen kommen auf eine Karte.
- Aufhänger für Kapitel 39: Vells Karte ist vollständig, um neun Uhr schneidet er die erste Quelle vor Publikum ab.
- Easter Egg 8 „Der Krebs“ ist seit V2.85.0 eingebaut (Werkstatt „Kabeltrommel“ in Kapitel 40).

## Stand V2.82.0 (Kapitel 37 „Betreten verboten“)
- 8 Missionen (VA1–VA8, je 1.500 XP) und Werkstatt „Isolator“ (R31, 100 XP), eine und zwei Etagen, bis zu drei Farben und drei Stümpfe.
- Einordnung nach Suchaufwand: vier Einfach, fünf Mittel; der höchste Wert ist 32.000 im letzten Brett.
- Logbuch L37 „Über Stümpfe“ (Lorentz): Ein Stumpf wartet; spürt er seinen eigenen Strom, wacht er auf, und dann sind es zwei. Damit passen Stumpf und
  Lorentz' ältere Warnung „Wer eine Quelle kappt, öffnet zwei neue“ (Kapitel 17) zusammen; genutzt wird das ab Kapitel 40.
- Aufhänger für Kapitel 38: Vell verhängt eine Ausgangssperre „für Menschen und für Strom“.
- Bretter mit einer Etage gibt es im Überfluss. Mit zwei Etagen fanden sich je Brettart drei bis vierzehn in 28 Sekunden (zwei und drei Farben).

## Vorgehen
1. Freigabe dieses Plans.
2. V2.81.0: Prototyp mit 5 Übungen (`index.html?stumpf`), ohne Spielstand – gebaut und veröffentlicht am 25.12.2026, auf dem iPhone
   abgenommen (Regel klar, Sperrzonen gut zu erkennen, macht Spaß).
3. Kapitel 37–42 einzeln, je mit Freigabe vor der Veröffentlichung.
