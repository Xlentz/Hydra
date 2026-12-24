# Akt V „Die Talsperre“ – Kapitelplan (freigegeben am 23.12.2026)

Status: **freigegeben am 23.12.2026, alle vier Punkte wie vorgeschlagen.** Prototyp „Umspanner“ seit V2.67.0 (`index.html?umspanner`),
auf dem iPhone abgenommen am 23.12.2026. Kapitel 25 seit V2.68.0, Kapitel 26 seit V2.69.0, Kapitel 27 seit V2.70.0, Kapitel 28 seit V2.71.0, Kapitel 29 seit V2.72.0, Kapitel 30 seit V2.73.0 (Akt V abgeschlossen). Grundlage: `docs/STORY-GESAMTBILD.md` (Akt V, Kopf 4), Abschlusstext von Akt IV,
offene Fäden aus `docs/AUDIT-V2.62.md`.

## Rahmen
- **Ort:** die alte Talsperre am Ende des Tals. Etagen-Namen z. B. „Grundablass“, „Turbinenhalle“, „Dammkrone“; höchstens drei Etagen.
- **Handlung:** Turm 10 braucht mehr Energie, Vell will sie aus der Talsperre holen. Dort steht ein Umspannwerk von Dr. Lorentz: Es macht
  die Energie des Werks erstmals nutzbar. Das funktioniert, und genau das ist gefährlich. **Mira** sieht darin den Weg, mit dem Werk zu
  leben (anschließen). **Brandt** sieht, dass jeder Anschluss einen Kopf füttert (versiegeln). Am Ende hebt sich Kopf 4 im Stausee, und
  die beiden zerstreiten sich.
- **Noch keine Entscheidung für den Spieler:** Entscheidung 2 bleibt am Ende von Akt VIII. Akt V stellt beide Seiten gleich stark dar.
- **Nicht vorwegnehmen:** Warum HL-1 bis HL-6 abgeschaltet wurden, erzählt erst Akt VI (Wendung W4).
- **Aufgenommene Fäden:** der Ausgang „Talsperre“ (L12) und eine Spur zum Verbleib von Dr. Lorentz, ohne ihn aufzulösen.
- **Freischaltung:** nach dem Finale von Akt IV.

## Neue Mechanik: Umspanner
Eine neue Art Quelle, die **Werksquelle (W)**, sendet Werksstrom in einer eigenen vierten Farbe. Keine Senke nimmt ihn an. Er muss erst durch
einen Umspanner und kommt dort als Cyan, Violett oder Orange wieder heraus.

| Regel | Vorschlag | Begründung |
|---|---|---|
| Lage | festes Feld auf dem Brett, nicht verschiebbar | wie Ventil und Rohrpost |
| Richtung | ein Eingang, ein Ausgang, fest vorgegeben, auch über Eck | gut ablesbar, Rätsel über den Weg |
| Was hineindarf | nur Werksstrom, eine Leitung je Umspanner | eine Netzfarbe wechselt nie die Farbe; die Grundregel der Einsätze bleibt sonst erhalten |
| Zielfarbe | steht auf dem Umspanner (A, B oder C) | mehrere Umspanner machen die Zuordnung zum Rätsel |
| Pflicht | nur, wenn eine Senke ihn braucht; in schweren Missionen gibt es überzählige | wie die Täuschungen der Rohrpost |
| Splitter | darf vor dem Umspanner stehen: **eine Werksquelle versorgt zwei Farben** | neue Denkaufgabe, die es bisher nicht gibt |
| Ventil, Messpunkt | gelten für die Farbe, die an dieser Stelle fließt | Reihenfolge „vor oder nach dem Umspanner“ zählt |
| Herkunft einer Farbe | je Farbe entweder normale Quelle oder Umspanner, nie beides | Zusammenführen ist die Mechanik von Akt VI (Sammler) |

Die Farbe des Werksstroms muss sich von den drei Leitungsfarben, den Portalen und der Fehlermarkierung unterscheiden; dazu kommt immer der
Buchstabe W. Den Farbton lege ich im Prototyp als Screenshot vor. Einsätze sind nicht betroffen.

## Machbarkeit (Wegwerf-Versuch vom 23.12.2026, nicht Teil des Projekts)
Löser und Zufallsgenerator probeweise um den Umspanner erweitert, je 50 Sekunden Suche, nur eindeutig lösbare Bretter gezählt:

| Brett | gefunden | Suchaufwand Mitte / Höchstwert |
|---|---|---|
| 1 Etage 6 × 5, Werksquelle und normale Quelle | 2.989 | 352 / 8.763 |
| 1 Etage 6 × 5, zwei Werksquellen | 741 | 337 / 6.483 |
| 1 Etage 6 × 5, Splitter vor zwei Umspannern | 100 | 2.974 / 55.829 |
| 2 Etagen 5 × 4, Werksquelle und normale Quelle | 50 | 6.953 / 217.996 |
| 2 Etagen 5 × 4, zwei Werksquellen, eine Täuschung | 43 | 7.675 / 78.938 |
| 3 Etagen 4 × 4, zwei Werksquellen | 2 | 119.375 (nur zwei Bretter) |
| 2 Etagen 5 × 4, Splitter und dritte Farbe | 0 | – |

**Schlussfolgerung:** Eine und zwei Etagen sind gut machbar. Drei Etagen und Splitter über zwei Etagen brauchen einen gezielteren Generator oder
längere Suche. **Nicht untersucht:** Störfälle, Phasen und Rohrpost zusammen mit dem Umspanner. Der Versuch lief ohne die Spiellogik der App.

## Kapitel (6 Kapitel, 48 Missionen + 5 Werkstatt = 53 Aufgaben)
| Kap. | Titel | Missionen | Schwerpunkt | Werkstatt |
|---|---|---|---|---|
| 25 | Am Ende des Tals | 8 | Einführung: eine Werksquelle, ein Umspanner, 1–2 Etagen | Trafospule |
| 26 | Das Umspannwerk | 8 | mehrere Umspanner, Zuordnung, Splitter davor, Täuschungen | Schaltfeld |
| 27 | Hochwasser | 9 | Störfälle an der Staumauer, Ventile und Messpunkte vor und nach dem Umspanner | Schütztafel |
| 28 | Probelauf | 9 | Nachwachsen: Vell schließt Turm 10 an, Phase für Phase brechen Werksquellen auf | Turbinenlager |
| 29 | Zwei Meinungen | 8 | Aufträge abwechselnd von Mira (Werksstrom nutzen) und Brandt (ohne ihn auskommen), mit Rohrpost | Handrad |
| 30 | Die Talsperre (Finale) | 6 | bis zu drei Etagen und drei Phasen; Kopf 4 im Stausee, Bruch zwischen Mira und Brandt | – |

- **Schwierigkeit:** Kapitel 25 beginnt trotz der Regel „steigend“ bewusst bei Einfach bis Mittel, weil eine Grundregel neu ist. Ab Kapitel 27
  Schwer, Finale Experte. In Akt IV wurde das geplante Niveau nur teilweise erreicht; ich berichte die Messwerte wieder je Kapitel.
- **Logbuch:** 6 Einträge (L24–L29; Dr. Lorentz, HL-3, Vell), einer davon nur bei „HL-7 isoliert“.
- **Entscheidung 1 wirkt weiter:** HL-7 liest die Messwerte der Umspanner vor; bei „isoliert“ übernimmt Brandt.
- **XP-Vorschlag:** Kapitel 25–26 je 900, 27–28 je 1.000, 29 je 1.100, 30 je 1.800, Werkstatt 100; zusammen 52.500. Die Story allein kommt damit
  von 99.000 auf 151.500 XP, der Dienstgrad „Kraftwerk“ (145.000 XP und Akt V) ist also ohne Einsätze erreichbar.
- **Gesamtumfang:** Bleibt es bei 53 Aufgaben je Akt, endet die Story bei 472 statt rund 500 Aufgaben. Mein Vorschlag: dabei bleiben.

## Technik
- Spiellogik, Löser, Generatoren (`tubegen`, `faultgen`, `phasegen`), „Auto“, 3D-Ansicht, Fluss-Animation, Handbuch und Kurzerklärung
  „Neu: Umspanner“. Die Farbe gehört künftig zum Leitungsabschnitt statt zur Quelle; das ist der größte Eingriff.
- **Absicherung:** Alle bisherigen Bretter müssen nach dem Umbau dieselbe Lösung und dieselbe Lösungszahl haben; dazu der Vergleich von Spiel und
  Löser auf Zufallsbrettern wie im Audit.
- **Kennungen:** Für die Missions-IDs sind fast alle Einzelbuchstaben vergeben; ab Akt V zweistellige Kürzel. Bestehende IDs bleiben.
- **Spielstand:** voraussichtlich keine neuen Felder.

## Risiken
- **Verständlichkeit:** 24 Kapitel lang galt „gleiche Farbe zu gleicher Farbe“. Ob der Bruch einleuchtet, kann nur dein Spieltest zeigen.
- **Generator:** siehe Machbarkeit. Reicht es nicht, bleiben Splitter mit Umspanner auf einer Etage, und das Finale nutzt überwiegend zwei Etagen.
- **Lesbarkeit:** vierte Leitungsfarbe plus ein neues Feldsymbol, besonders in der 3D-Ansicht.

## Entscheidungen (alle am 23.12.2026 mit Ja beantwortet)
1. Passen die Regeln des Umspanners, vor allem „nur Werksstrom“ und „Splitter davor erlaubt“?
2. Passt die Handlung: gleich starke Seiten, Bruch am Ende, aber noch keine Entscheidung für dich?
3. Passen Umfang (53 Aufgaben), Schwierigkeit und XP?
4. Zuerst ein Prototyp mit 5 Übungen über `index.html?umspanner` (ohne Spielstand), dann die Kapitel?

## Stand der Umsetzung
Stand V2.68.0: Kapitel 25 „Am Ende des Tals“ (8 Missionen + Werkstatt „Trafospule“, Logbuch L24 „Zettel am Umspanner“) umgesetzt. Einordnung
TA1 und Werkstatt Einfach, TA2–TA8 Mittel (Suchaufwand 1.324–41.294). Offene Fäden: Halle voller Umspanner hinter der letzten Wand
(Kapitel 26), Wasser im Grundablass bei geschlossenen Schiebern (Kopf 4), „Nur für das Tal“ auf der Spule.

Stand V2.69.0: Kapitel 26 „Das Umspannwerk“ (8 Missionen + Werkstatt „Schaltfeld“, Logbuch L25 „Protokollstreifen HL-3“) umgesetzt. Einordnung
durchgehend Mittel, die Werkstatt Einfach, das Finale Schwer (Suchaufwand 178.725). Zähler in der Halle: Mission 1–6 schließen zusammen dreizehn
Umspanner an, Mission 7 und 8 je zwei, also fünfzehn und siebzehn; die rote Marke liegt bei siebzehn. Offene Fäden für Kapitel 27: Der Zeiger
steht auf der Marke, der Stausee steigt ohne Regen (Kopf 4), HL-3 sollte „wach bleiben und zählen“ (nicht auflösen, gehört zu Akt VI),
Licht in alten Häusern im Tal (Miras Argument).

Stand V2.70.0: Kapitel 27 „Hochwasser“ (9 Missionen + Werkstatt „Schütztafel“, Logbuch L26 „Pegelstreifen HL-3“) umgesetzt: sechs Störfälle
(Ziele 3–6 Eingriffe) und drei Neubauten. Einordnung: Werkstatt Einfach, TC1–TC5 Mittel, TC6–TC9 Schwer (Finale 200.692); durchgehend Schwer wie
geplant ist es also nicht. Offene Fäden für Kapitel 28: Fünfzehn Umspanner sind wieder aus, zwei laufen für die Pumpen, der Pegel fällt; Vell
fragt, warum sie stillstehen. Je mehr Werksstrom, desto höher der See (L26). Eine Welle kam aus der Mitte des Sees, das Sickerwasser ist warm
(Kopf 4, erst im Finale auflösen). Der Eintrag nur für „HL-7 isoliert“ steht für Akt V noch aus.

Stand V2.71.0: Kapitel 28 „Probelauf“ (9 Missionen + Werkstatt „Turbinenlager“, Logbuch L27 „Probelauf, Blatt drei“ von Dr. Lorentz) umgesetzt,
alle zehn Aufgaben in Phasen: sieben in zwei, drei in drei Phasen. Einordnung: Werkstatt Einfach, TD1–TD4 Mittel, TD5–TD9 Schwer; das Finale liegt
mit 403.000 Suchknoten doppelt so hoch wie das von Kapitel 27. Offene Fäden für Kapitel 29: Turm 10 leuchtet, das Tal auch, der See steht wieder so
hoch wie vor dem Hochwasser. Vell nennt den Probelauf jetzt „Betrieb“. Am Ende bricht eine Quelle auf, ohne dass jemand etwas angeschlossen hat, so
wie es Lorentz’ Blatt drei beschreibt. Im alten Fett des Turbinenlagers steckte Sand vom Seegrund, obwohl das Lager oben in der Halle sitzt. Der Logbuch-Eintrag
nur für „HL-7 isoliert“ steht für Akt V noch aus.

Stand V2.72.0: Kapitel 29 „Zwei Meinungen“ (8 Missionen + Werkstatt „Handrad“, Logbuch L28 „Zwei Briefe“ von Dr. Lorentz) umgesetzt. Aufträge
abwechselnd: Mira TE1, TE3, TE5, TE7 mit Werksstrom, Brandt TE2, TE4, TE6 nur mit Stadtnetz, im Finale beides nacheinander. Jedes Brett hat Rohrpost;
fünf davon verbinden sie erstmals mit Umspannern (`tools/graft.cjs`). Vier Neubauten, zwei Störfälle (Ziele je 4), zwei Missionen in Phasen (9 und 5; 8).
Offene Fäden für Kapitel 30: In der Mitte des Sees steht das Wasser höher als am Rand (Kopf 4). Brandts Nacht ohne Werksstrom ließ den Pegel
stehen (sein bestes Argument), danach riss die Stadtleitung und die Krankenstation im Tal wartete (Miras bestes Argument). Vell hat beide
Stellungnahmen genehmigt. Das Handrad dreht nur in Richtung „zu“ (für den Hauptschieber aufheben). Der Logbuch-Eintrag nur für „HL-7 isoliert“
(L29) kommt in Kapitel 30.

Stand V2.73.0: Kapitel 30 „Die Talsperre“ (6 Missionen, Logbuch L29 nur bei „HL-7 isoliert“) umgesetzt, fünf Missionen über drei Etagen, zwei
davon in drei Phasen. Das Finale liegt mit rund 1 Million Suchknoten auf Experte-Niveau, die übrigen fünf auf Schwer. Drei Etagen, drei Phasen und
Umspanner zusammen fand der Generator auf 5 × 4 Feldern in rund sieben Minuten Suche je Spec.
Offene Fäden für Akt VI: Kopf 4 liegt wach im Stausee und wird satt gehalten. Der Hauptschieber steht fest auf halb. Brandt hat das Handrad, Mira
den Schlüssel zum Umspannwerk, die beiden reden nicht mehr miteinander. HL-3 zählt im Umspannwerk weiter, obwohl er in den Akten als abgeschaltet
steht (L25, L26, L29, Abschlusstext).
