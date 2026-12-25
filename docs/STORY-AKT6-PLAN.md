# Akt VI „Die sechs Rechner“ – Kapitelplan (24.12.2026)

Status: **freigegeben am 24.12.2026** (alle vier Entscheidungen wie vorgeschlagen, dazu „Nachtschicht“ in Kapitel 28 → „Spätschicht“). Umgesetzt ist der
Prototyp (V2.74.0) und die Kapitel 31 (V2.75.0), 32 (V2.76.0), 33 (V2.77.0), 34 (V2.78.0), 35 (V2.79.0) und 36 (V2.80.0) – Akt VI abgeschlossen. Grundlage: `docs/STORY-GESAMTBILD.md` (Akt VI, Kopf 5, Wendung W4, Easter Egg 10),
Abschlusstext von Akt V, offene Fäden aus `docs/STORY-AKT5-PLAN.md`.

## Rahmen
- **Ort:** das Archiv der Leitrechner. Etagen-Namen kurz halten (höchstens neun Zeichen), z. B. „Kabelraum“, „Rechner“, „Leitstand“;
  höchstens drei Etagen.
- **Aufhänger:** HL-3 zählt im Umspannwerk weiter, obwohl er in den Akten als abgeschaltet steht. Sein Signal führt ins Archiv.
- **Aufbau:** sechs Kapitel, sechs Rechner. Jedes Kapitel weckt einen von ihnen kurz auf. Jeder hat eine eigene Art zu sprechen und eine eigene
  Abschiedsmeldung.
- **Wendung W4 (Ende):** Alle sechs haben das Werk gedämpft, alle sechs wurden auf Anweisung der Bauleitung abgeschaltet. Vell wusste es und
  tritt offen auf. Kopf 5 erwacht, weil im Archiv niemand mehr dämpft.
- **Mira und Brandt** melden sich getrennt und reden nicht miteinander. Über Vells Befehle sind sie sich am Ende einig, über das Werk nicht. Die
  Entscheidung 2 bleibt am Ende von Akt VIII.
- **Nicht vorwegnehmen:** Die Leitwarte steht auf dem unsterblichen Kopf (W5, Akt VIII); der Nachfolger von HL-7 (geheimer Epilog).
- **Freischaltung:** nach dem Finale von Akt V.

Schon festgelegt und zu beachten: HL-1 meldete die Ausschläge an die Bauleitung und sah die Quellen wandern (L2, L9). HL-2 genehmigte Abnehmer, die
„von unten“ kamen (L5). HL-3 sollte wach bleiben und zählen (L25, L26, L29). HL-4 wurde abgeschaltet, weil er den Bau aufhielt (L3). Über HL-5 und
HL-6 ist noch nichts erzählt. HL-7 weiß von sechs abgeschalteten Vorgängern (L4).

## Neue Mechanik: Sammler
Ein **neues Bauteil zum Selberlegen**, das erste seit Akt I. Es ist das Gegenstück zum Splitter: zwei Eingänge, ein Ausgang.

| Regel | Vorschlag | Begründung |
|---|---|---|
| Form | Umkehrung des Splitters, seit V2.75.0 mit eigenem Gehäuse, das spitz auf den Ausgang zuläuft (Rückmeldung 25.12.2026: vorher zu ähnlich, neues Aussehen abgenommen): ein Eingang gegenüber dem Ausgang, einer an der Seite, drehbar | gut wiederzuerkennen |
| Was hineindarf | zwei Leitungen **derselben Farbe**; beide Eingänge müssen Strom führen | verschiedene Farben bleiben getrennt wie überall |
| Wozu | Es gibt jetzt zwei oder drei Quellen einer Farbe, aber weniger Senken. Die Grundregel „jede Quelle erreicht alle Senken ihrer Farbe“ bleibt wörtlich gleich | keine neue Siegbedingung nötig; ein Stutzen nimmt nur eine Leitung an, also muss vorher gesammelt werden |
| Sammler und Splitter | zusammen erlaubt: erst sammeln, dann teilen | zwei Quellen, zwei Senken |
| Werksstrom | zwei Werksleitungen vor einem Umspanner sammeln; auch Stadtstrom und umgespannter Strom derselben Farbe dürfen zusammen | hebt die Beschränkung aus Akt V bewusst auf |
| Bauteilleiste | höchstens sieben Knöpfe wie bisher: Sammler, Splitter, Schacht und Kreuzung nie alle vier in einer Mission | Touch-Ziele bleiben groß genug |

Die Einsätze sind nicht betroffen.

## Machbarkeit (Wegwerf-Versuch vom 24.12.2026, nicht Teil des Projekts)
Eigener kleiner Löser mit Zufallsbrettern, je 30 Sekunden Suche, höchstens 60.000 Suchschritte je Brett, nur eindeutig lösbare Bretter gezählt:

| Brett | gefunden | Suchaufwand Mitte / Höchstwert |
|---|---|---|
| 1 Etage 5 × 5, zwei Quellen, eine Senke | 1.022 | 1.656 / 34.039 |
| 1 Etage 6 × 5, dazu eine zweite Farbe | 155 | 5.240 / 57.517 |
| 1 Etage 6 × 5, zwei Quellen, zwei Senken (Sammler und Splitter) | 14 | 10.568 / 58.442 |
| 1 Etage 6 × 5, drei Quellen, zwei Sammler | 31 | 6.540 / 58.130 |
| 1 Etage 6 × 5, zwei Farben mit je einem Sammler | 4 | 46.236 / 57.811 |
| 1 Etage 6 × 5, zwei Werksquellen vor einem Umspanner | 50 | 6.942 / 38.895 |
| 1 Etage 6 × 5, Stadtstrom und Werksstrom in Cyan | 68 | 6.687 / 57.554 |
| 2 Etagen 5 × 4, dazu eine zweite Farbe | 1 | 436 |
| 2 Etagen mit Splitter, 3 Etagen | 0 | – |

**Mehrere Etagen:** Die Zufallssuche reicht dafür nicht. Ein Sammler ist aber ein rückwärts laufender Splitter: Vertauscht man Quellen und Senken,
wird aus einem Splitter-Brett ein Sammler-Brett. Geprüft an 16 vorhandenen Story-Brettern mit ein bis vier Etagen: überall dieselbe Lösungszahl (drei
weitere waren für den Versuch zu aufwendig). Die vorhandenen Generatoren lassen sich also weiterverwenden. Das gilt nicht für Bretter, auf denen
dieselbe Farbe sammelt **und** teilt; die brauchen eigene Suche.
**Nicht untersucht:** Störfälle, Phasen und Rohrpost zusammen mit dem Sammler. Der Versuch lief ohne die Spiellogik der App.
**Vergleich:** Als festes Feld auf dem Brett statt als Bauteil ergab der Sammler leichtere Rätsel (Mitte 561 statt 5.240 bei zwei Farben).

## Kapitel (6 Kapitel, 48 Missionen + 5 Werkstatt = 53 Aufgaben)
| Kap. | Titel | Rechner | Missionen | Schwerpunkt | Werkstatt |
|---|---|---|---|---|---|
| 31 | Wer zählt da? | HL-3, der Zähler | 8 | Einführung Sammler, 1–2 Etagen | Sammelschiene |
| 32 | Der erste Rechner | HL-1, der Warner | 9 | Sammler und Splitter, drei Quellen | Bandlaufwerk |
| 33 | Anforderung von unten | HL-2, der Gehorsame | 9 | Störfälle: Risse, neue Abnehmer, verlegte Quellen | Relais |
| 34 | Baustopp | HL-4, der Verweigerer | 8 | Nachwachsen: Eine zweite Quelle derselben Farbe bricht auf und muss dazu | Notschalter |
| 35 | Gemeinsame Leitung | HL-5, der Vermittler | 8 | Stadt- und Werksstrom in einer Farbe, Umspanner, Rohrpost | Taktgeber |
| 36 | Die sechs Rechner (Finale) | HL-6, der Letzte | 6 | bis zu drei Etagen und drei Phasen; Kopf 5, Vell tritt offen auf (W4) | – |

- **Schwierigkeit:** Kapitel 31 beginnt bei Einfach bis Mittel, weil ein neues Bauteil dazukommt. Ab Kapitel 33 Mittel bis Schwer, Finale Experte.
  In Akt V waren die Kapitel 25–28 am Anfang leichter als „durchgehend Schwer“; ich plane das diesmal gleich so ein.
- **Logbuch:** 7 Einträge (Entscheidung 25.12.2026, vorher 6): L30–L35 sind die sechs Abschiedsmeldungen, L36 gibt es nur bei „HL-7 isoliert“.
- **Easter Egg 10:** Jeder der sechs Rechner bekommt eine Abschiedsmeldung im Logbuch-Stil. Wer alle sechs gelesen hat, bekommt einen
  zusätzlichen Eintrag. Dieser Bonus zählt nicht für das geheime Ende (freigegeben 25.12.2026).
- **Entscheidung 1 wirkt weiter:** Neu gestartet spricht HL-7 mit seinen Vorgängern; isoliert bleibt er stumm und schreibt nur Auszüge.
- **XP-Vorschlag:** Kapitel 31–32 je 1.200, 33–34 je 1.300, 35 je 1.400, 36 je 2.200, Werkstatt 100; zusammen 67.400. Die Story allein kommt damit
  von 151.500 auf 218.900 XP.

## Technik
- Neues Bauteil in Spiellogik, Löser, Generatoren, „Auto“, Bauteilleiste, 3D-Ansicht, Fluss-Animation, Fehlermeldungen, Handbuch und
  Kurzerklärung „Neu: Sammler“. Größter Eingriff: Eine Leitung endet nicht mehr nur an einer Senke, sondern wartet im Sammler auf die zweite.
- **Spielstand:** Gespeicherte Story-Bretter kennen dann ein weiteres Bauteil. Das Format bleibt gleich; `storyClean` und ein Test werden ergänzt.
- **Absicherung:** Alle bisherigen Bretter behalten Lösung und Lösungszahl; Spiel und Löser werden wieder auf Zufallsbrettern verglichen, dazu der
  Umkehrtest aus dem Versuch.
- **Kennungen:** Missions-IDs UA* bis UF*, Werkstatt R26–R30.

## Vorgehen
1. Freigabe dieses Plans.
2. V2.74.0: Prototyp mit 5 Übungen (`index.html?sammler`), ohne Spielstand; dabei Umbenennung der Mission TE1 „Licht im Tal“ in „Für das Tal“
   (Kapitel 26 hat schon eine Mission „Licht im Tal“). Spieltest auf dem iPhone.
3. Kapitel 31–36 einzeln, je mit Freigabe vor der Veröffentlichung.

## Stand V2.74.0 (Prototyp)
Fünf Übungen: „Zwei werden eins“, „Nur gleiche Farbe“, „Erst sammeln, dann teilen“, „Stadt und Werk“, „Von zwei Etagen“ (Suchaufwand 1.244 bis
59.073). Mehrere Etagen entstehen durch Umkehren von `layergen`-Brettern (`tools/mergegen.cjs`, Spec `reverse`): 705 eindeutige Bretter mit zwei Etagen
in 50 Sekunden auf vier Kernen. Noch ohne Sammler: `faultgen`, `phasegen`, `graft`, `story-play`, `phase-play`; das kommt mit den Kapiteln.

## Stand V2.75.0 (Kapitel 31)
| ID | Titel | Inhalt | Suchaufwand |
|---|---|---|---|
| UA1 | Das Fernkabel | Einstieg, eine Etage | 445 |
| UA2 | Anschluss drei | langer Umweg | 1.721 |
| UA3 | Getrennte Wege | dazu Violett | 4.480 |
| UA4 | Unter dem Archiv | zwei Etagen, Fund Sammelschiene | 1.866 |
| R26 | Sammelschiene | Werkstatt | 360 |
| UA5 | Zwei Paare | zwei Farben, zwei Sammler | 7.410 |
| UA6 | Kopfrechnen | Quellen auf zwei Etagen | 11.338 |
| UA7 | Strichliste | Quellen auf zwei Etagen, Logbuch L30 | 28.397 |
| UA8 | Wer zählt da? | vier Schächte | 80.209 |

- **HL-3** spricht in Zählungen („Gezählt: ein Dank.“). Er sagt: Solange die Rechner wach waren, schlief das Werk. Dass alle sechs gedämpft haben und wer
  sie abschalten ließ, bleibt bis Kapitel 36 offen. Er schickt den Spieler zu HL-1.
- **Logbuch L30** ist zugleich die Abschiedsmeldung von HL-3 (Easter Egg 10). Offen: Bei sechs Abschiedsmeldungen und einem Eintrag nur für „HL-7
  isoliert“ braucht Akt VI sieben Einträge statt sechs. Zu klären spätestens in Kapitel 36.
- **Technik:** `storybuild` erzeugt Missionen mit `mergers` oder `reverse` über `mergegen`; der dritte Hinweis beschreibt alle Leitungen der gesammelten Farbe.

## Entscheidungen (alle wie vorgeschlagen freigegeben)
1. **Sammler:** Bauteil zum Selberlegen (Vorschlag) oder festes Feld wie Ventil und Umspanner?
2. **Aufbau:** ein Rechner je Kapitel, mit eigener Stimme (Vorschlag)?
3. **Mira und Brandt:** bleiben zerstritten, sind sich nur gegen Vell einig (Vorschlag)?
4. **Umfang:** 53 Aufgaben, 67.400 XP, zuerst der Prototyp (Vorschlag)?

## Stand V2.76.0 (Kapitel 32)
| ID | Titel | Inhalt | Suchaufwand |
|---|---|---|---|
| UB1 | Schrank eins | erst sammeln, dann teilen | 2.180 |
| UB2 | Umgekehrt | Cyan sammelt, Violett teilt | 3.370 |
| UB3 | Drei Leitungen | drei Quellen, zwei Sammler | 5.149 |
| UB4 | Das Bandgerät | sammeln und teilen, Fund Bandlaufwerk | 12.401 |
| R27 | Bandlaufwerk | Werkstatt | 678 |
| UB5 | Band eins | sammeln und teilen, dazu Violett | 18.548 |
| UB6 | Im Bandraum | zwei Etagen, eine Farbe sammelt, eine teilt | 27.512 |
| UB7 | Quittungen | drei Quellen, dazu Violett | 29.948 |
| UB8 | Band neun | drei Quellen auf zwei Etagen, Logbuch L31 | 71.385 |
| UB9 | Der erste Rechner | zwei Etagen, drei Schächte, sammeln und teilen | 231.326 |

- **HL-1** spricht in Warnungen und hat neun Bänder gefüllt. Antwort der Bauleitung war immer „weiterbauen“. Logbuch L31 ist seine Abschiedsmeldung.
- **Spur für W4 (Kapitel 36):** Jede Warnung ist als gelesen quittiert, ohne Namen, mit einem Haken in grüner Tinte. Dass es Vells Haken ist, erst dort auflösen.
- **Vorbereitung Kopf 5:** Der Boden unter dem Archiv wird warm.
- **Technik:** `mergegen` mit `reverse.only`: Eine Farbe sammelt, die andere teilt, auch über mehrere Etagen (4 × 50 s Suche: 296 und 171 Bretter mit zwei
  Etagen). Dieselbe Farbe über zwei Etagen sammeln **und** teilen fand die Zufallssuche in 50 Sekunden nicht.

## Stand V2.77.0 (Kapitel 33)
| ID | Titel | Inhalt | Ziel | Suchaufwand |
|---|---|---|---|---|
| UC1 | Formular eins | Riss hinter dem Sammler | 3 | 14.502 |
| UC2 | Genehmigt | neuer Abnehmer, Sammler und Splitter | 4 | 43.646 |
| UC3 | Ablage | Neubau: Violett sammelt, Cyan teilt | – | 27.421 |
| UC4 | Umzugsantrag | verlegte Quelle, Fund Relais | 5 | 10.444 |
| R28 | Relais | Werkstatt: drei Leitungen, zwei Sammler | – | 988 |
| UC5 | Kein Feld dafür | neuer Abnehmer, zwei Etagen | 3 | 170.454 |
| UC6 | Doppelt beantragt | Riss und neuer Abnehmer | 6 | 48.205 |
| UC7 | Kleine Mengen | verlegte Quelle, zwei Etagen | 6 | 88.527 |
| UC8 | Letzter Antrag | Riss, zwei Etagen, Logbuch L32 | 7 | 27.989 |
| UC9 | Anforderung von unten | Neubau: vier Quellen, zwei Sammler, zwei Etagen | – | 286.215 |

- **HL-2** genehmigt alles, was auf einem richtigen Formular steht. Er hat das Werk mit kleinen Mengen gefüttert, damit es weiterschläft (Dämpfung Nr. 2 nach
  HL-3; dass **alle** sechs dämpften, bleibt für Kapitel 36). Im Finale lehnt er zum ersten Mal ab. Logbuch L32 ist seine Abschiedsmeldung.
- **Spur für W4:** Der Antrag auf seine Abschaltung trägt denselben grünen Haken wie die Quittungen aus Kapitel 32. Mira und Brandt sehen es beide und schweigen.
- **Übergang zu Kapitel 34:** „Wie man dabei bleibt, weiß der vierte Rechner“ (HL-4, der Trotzige).
- **Technik:** `faultgen` nimmt Sammler-Bretter als Grundbrett. Suche je 45–50 s: eine Etage 12 bis 1.355 Bretter je Art, zwei Etagen 1 bis 20.

## Stand V2.78.0 (Kapitel 34)
| ID | Titel | Inhalt | Ziel | Suchaufwand |
|---|---|---|---|---|
| UD1 | Nein | zweite Quelle derselben Farbe | 4 | 8.996 |
| UD2 | Widerspruch | dazu ein Splitter, der weiterrückt | 5 | 8.252 |
| UD3 | Dreimal dagegen | drei Phasen, drei Quellen | 5 und 5 | 14.459 |
| UD4 | Bauzaun | dazu Violett, Fund Notschalter | 5 | 24.430 |
| R29 | Notschalter | Werkstatt | 4 | 994 |
| UD5 | Vor dem Ausschlag | dazu Violett, langer Umweg | 10 | 60.941 |
| UD6 | Mitten im Hub | zwei Etagen | 4 | 65.769 |
| UD7 | Grüner Haken | zwei Etagen, zwei Quellen zugleich, Logbuch L33 | 4 | 172.798 |
| UD8 | Baustopp | zwei Etagen, drei Phasen, Sammler und Splitter | 9 und 7 | 177.583 |

- **HL-4** sagt zu allem Nein. Solange sein Baustopp galt, brach keine Quelle auf (seine Art der Dämpfung). Im Finale verhängt er ihn neu.
- **Neu für die Handlung:** Der Ausschlag kommt vor der Quelle: Das Werk merkt, dass gebaut wird. Kapitel 35 und 36 können darauf aufbauen.
- **Spur für W4:** Der grüne Haken unter seiner Abschaltung ist so fest gesetzt, dass der Stift durch das Papier ging.
- **Übergang zu Kapitel 35:** „Fragen Sie den fünften Rechner. Er redet mit allen. Auch mit unten.“
- **Technik:** `phasegen` mit Sammlern (`grow:[["+A"]]`), Feld `phase` auch an normalen Quellen. Suche je 40–50 s: eine Etage 1 bis 456 Bretter je Art,
  zwei Etagen 0 bis 16. Der Spielstand bleibt unverändert.

## Stand V2.79.0 (Kapitel 35)
| ID | Titel | Inhalt | Ziel | Suchaufwand |
|---|---|---|---|---|
| UE1 | Bitte warten | Stadt- und Werksstrom in Cyan | – | 3.279 |
| UE2 | Weiterleitung | dazu Rohrpost | – | 11.671 |
| UE3 | Störung in der Leitung | Störfall: Riss hinter dem Sammler | 5 | 16.260 |
| UE4 | Zwei Stimmen | zwei Werksquellen vor einem Umspanner, Fund Taktgeber | – | 25.598 |
| R30 | Taktgeber | Werkstatt | – | 869 |
| UE5 | Durchgestellt | zwei Etagen, Rohrpost und eine Täuschung | – | 40.049 |
| UE6 | Unten meldet sich | zwei Etagen, eine Werksquelle wächst nach | 5 | 65.119 |
| UE7 | Gesprächsnotiz | zwei Etagen, Logbuch L34 | – | 80.312 |
| UE8 | Gemeinsame Leitung | zwei Etagen, sammeln und teilen | – | 298.926 |

- **HL-5** vermittelt: Er richtet Nachrichten aus und macht sie dabei höflicher. Unten hat ihm geantwortet, er war der einzige, der mit dem Werk sprach.
- **Vorbereitung Kopf 5:** Unten schickt zum ersten Mal ein eigenes Wort: „Fünf.“ Dass das Archiv der Ort ist, löst erst Kapitel 36 auf.
- **Spur für W4:** Am Rand der letzten Notiz steht in grüner Tinte „lächerlich“, darunter der bekannte Haken. Der Name fehlt noch.
- **Mira und Brandt:** HL-5 stellt ungefragt eine Nachricht durch, Brandt antwortet mit einem belegten Brot. Versöhnt sind sie nicht.
- **Übergang zu Kapitel 36:** „Fragen Sie den sechsten Rechner. Er war als Letzter wach.“
- **Technik:** `mergegen` mit `mix`, `posts` und `decoys`, `phasegen` mit `"~A"`. Suche je 22–80 s: je Art 1 bis mehrere Hundert Bretter; zwei Sammler mit
  Rohrpost über zwei Etagen lieferten keines. Der Spielstand bleibt unverändert.

## Stand V2.80.0 (Kapitel 36, Finale)
Alle Missionen über drei Etagen (Fundament, Kabelraum, Archiv).

| ID | Titel | Inhalt | Ziel | Suchaufwand |
|---|---|---|---|---|
| UF1 | Bitte nicht wecken | Störfall: Cyan im Archiv gerissen | 7 | 82.623 |
| UF2 | Nachtwache | beide Farben sammeln, ohne einen einzigen Bogen | – | 140.913 |
| UF3 | Um vier Uhr früh | Stadt- und Werksstrom, Logbuch L35 | – | 209.505 |
| UF4 | Der grüne Stift | Vell tritt auf; eine zweite Violett-Quelle wächst nach | 11 | 157.867 |
| UF5 | Zweite Abschaltung | sammeln und teilen, 5 × 4 × 3, Logbuch L36 (nur isoliert) | – | 653.965 |
| UF6 | Die sechs Rechner | drei Phasen: Violett mit zwei Senken, dann eine Werksquelle zu Cyan | 11 und 5 | 122.538 |

- **HL-6** flüstert: Er hatte die Nachtwache und hat die Aufgaben der anderen fünf übernommen.
- **W4 aufgelöst:** Der grüne Haken gehört Vell (L35, UF3), in UF4 gibt er es selbst zu. In UF5 sperrt er dem Archiv den Strom.
- **Kopf 5** erwacht nach UF6, als alle sechs Lampen ausgehen. Mira und Brandt sind sich über Vell einig, über das Werk nicht.
- **Offen gelassen:** der unsterbliche Kopf (W5), der Nachfolger von HL-7. Übergang zu Akt VII: Plakate „Ausnahmezustand“.
- **Bonus-Eintrag (Easter Egg 10):** „Gemeinsames Protokoll“, Kapitel-Feld `bonusLog`. Er wird nur aus den Funden berechnet, bringt keinen Funkspruch und
  zählt nicht mit.
- **Schwierigkeit, Abweichung vom Plan:** Experte erreicht UF5, nicht die Schlussmission. Drei Phasen über drei Etagen mit Sammler sind selten: In rund
  30 Minuten Rechenzeit auf bis zu vier Kernen fanden sich neun solche Bretter, höchstens mit Suchaufwand 169.000. Genommen ist ein Brett, bei dem beide späteren
  Phasen echten Umbau verlangen.
