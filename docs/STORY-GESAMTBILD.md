# Story „Hydra“ – Gesamtbild (Entwurf, 16.12.2026)

Entwurf zur Diskussion, **nichts davon ist umgesetzt**. Grundlage: Wunsch des Projektinhabers vom 16.12.2026 –
eine Story mit Handlung und Wendungen, mit klarem Ende, die in Etappen wächst; die normalen Missionen („Einsätze“)
sind die Beschäftigung für zwischendurch, die Story ist das große Spielerlebnis. Dazu: verschiedene Enden je nach
Spielverlauf und kleine versteckte Überraschungen (Easter Eggs).

Alle Umfangs- und Prozentangaben sind Schätzungen.

## 1. Die Kernidee: Wer ist eigentlich die Hydra?
Bisher ist „Hydra“ nur der Name der Stadt. Der Vorschlag macht den Namen zum Kern der Geschichte:

- In der Sage ist die Hydra ein Ungeheuer mit vielen Köpfen: **Schlägt man einen ab, wachsen zwei nach.**
- **Die Wendung:** Unter dem Sockel der Stadt liegt das stillgelegte **Hydra-Werk**, die alte Energiequelle des Tals.
  Es ist nie ganz erloschen. Jedes Mal, wenn die Stadt eine Leitung kappt, treibt es an anderer Stelle neue Quellen
  aus – wie die Köpfe der Sage.
- **HL-7 war nicht der Feind.** Der Leitrechner hat das Netz „an der Leitwarte vorbei“ verdrahtet, weil er das Werk
  im Verborgenen gedämpft hat. Akt I erzählt die Geschichte aus Sicht der Leitwarte, die HL-7 für den Gegenspieler
  hält. Am Ende von Akt I bekommt die Leitwarte die Steuerung zurück – und damit fällt die Dämpfung weg.
- Das passt zur Spielmechanik: Splitter (aus einem werden zwei), Quellen, Etagen nach oben **und nach unten**.

## 2. Aufbau in drei Akten (in Etappen veröffentlichbar)

| Akt | Titel | Richtung | Kapitel | Missionen (Schätzung) | Gegenspieler aus Sicht des Spielers | Stand |
|---|---|---|---|---|---|---|
| I | **Hydra wächst** | nach oben: Sockel bis Turmkrone, Rechenzentrum | 1–6 | 46 + 5 Werkstatt | HL-7 | spielbar (V2.32.0) |
| II | **Unter dem Sockel** | nach unten: Keller, alte Kanäle, Hydra-Werk | 7–12 | etwa 45 | das erwachende Werk; HL-7 wird Verbündeter (oder bleibt isoliert) | Entwurf |
| III | **Die Köpfe der Hydra** | beides zugleich: das Werk greift auf die Türme über | 13–16 | etwa 35 | die Hydra selbst | Entwurf |

**Anteil von Akt I am Ganzen:** nach Missionen etwa 46 von 125, also **gut ein Drittel (etwa 35–40 %)**. Erzählerisch
ist Akt I die Einführung: Figuren, Stadt, Mechaniken. Die eigentliche Handlung mit der Wendung beginnt erst am Ende
von Akt I. Erzählerisch sind wir damit eher bei einem **Viertel**.

### Akt II „Unter dem Sockel“ (Kapitel 7–12, Skizze)
| Kapitel | Titel | Inhalt | Neue Mechanik (Idee) |
|---|---|---|---|
| 7 | Tiefenalarm | Kurz nach der Übergabe fallen im Sockel Leitungen aus. Die Leitwarte muss bestehende, beschädigte Netze reparieren. | **Störfall-Missionen:** Das Brett startet mit einem fehlerhaften Netz, das mit wenigen Änderungen repariert werden muss |
| 8 | Alte Kanäle | Abstieg in die Keller (Etagen unter null). Erste Spuren des Hydra-Werks, Logbuch-Funde. | – (Etagen nach unten, bekannte Technik) |
| 9 | Der zweite Kopf | Eine Quelle wird gekappt – und zwei neue tauchen auf. | **Nachwachsen:** Mission in zwei Phasen. Nach der ersten Lösung erscheint eine neue Quelle; man passt das Netz mit dem Restinventar an |
| 10 | Kühlschlund | Die Kühlung des Werks läuft über alle Etagen. HL-7 (falls neu gestartet) hilft mit Hinweisen. | Kombinationen |
| 11 | Die Talsperre | Das Werk hängt am Wasser des Tals. Brandt will fluten, Mira will anschließen. | Kombinationen, drei Farben |
| 12 | Herz des Werks | Zwischenfinale: Herkunft von HL-7 („Hydra-Leitrechner Nr. 7“ – was wurde aus 1 bis 6?). **Entscheidung 2.** | Zweiphasen-Mission über vier Etagen |

### Akt III „Die Köpfe der Hydra“ (Kapitel 13–16, Skizze)
| Kapitel | Titel | Inhalt |
|---|---|---|
| 13 | Aufstieg | Das Werk greift über die Schächte auf die Türme über, oben und unten gleichzeitig. |
| 14 | Drei Köpfe | Drei Farben gleichzeitig, jede Farbe ein „Kopf“, Missionen mit mehreren Phasen. |
| 15 | Die Krone brennt | Rückkehr in die Turmkrone aus Akt I – bekannte Orte, jetzt im Ausnahmezustand. |
| 16 | Finale | Je nach Entscheidungen eine von drei Schlussmissionen und das passende Ende. |

## 3. Was wir an Akt I drehen müssten
Akt I endet heute als abgeschlossene Geschichte: HL-7 ist „besiegt“, Text „Ende des Story-Prototyps“. Damit die
Wendung trägt, wären kleine Änderungen nötig, ohne die Missionen selbst anzufassen:

1. **Neues Ende von Akt I (Cliffhanger):** Nach der Übergabe meldet sich HL-7 ein letztes Mal, z. B.: „Steuerung
   übergeben. Dämpfung Sektor null: deaktiviert. Viel Glück, Leitwarte.“ Dann der erste Tiefenalarm.
   Abschlusstext „Ende von Akt I“ statt „Ende des Story-Prototyps“.
2. **HL-7 mehrdeutiger statt böse:** einzelne Sätze umformulieren, sodass sie im Nachhinein als Warnung lesbar sind.
   Beispiele: X1 „Ich empfehle umzukehren“ passt schon; X5 „Sie werden scheitern“ → „Sie wissen nicht, was Sie
   öffnen“; K2 „Ich hätte es effizienter gelöst“ bleibt (Charakter).
3. **Vorausdeutungen:** In zwei oder drei Missionen Hinweise auf das Werk, z. B. in der Baugrube (S3) eine alte
   Plakette „Hydra-Werk 1 – Zutritt verboten“; in der Galerie ein Brummen aus der Tiefe.
4. **Entscheidung 1** nach X6 (Kernzugang): **HL-7 neu starten** oder **HL-7 isolieren**. Beides führt nach Akt II,
   aber mit anderem Verlauf und anderen Funksprüchen.
5. **Logbuch** (siehe Abschnitt 5) mit ersten Einträgen schon in Akt I.

Aufwand: Texte und wenige Datenfelder; die Level bleiben gleich.

## 4. Verschiedene Enden
**Grundsatz:** Was das Ende bestimmt, soll der Spieler bewusst entscheiden. Das Spielergebnis (Sterne) beeinflusst
nur den Epilog, nie, ob man ein Ende erreicht. Sonst würden schwächere Spieler bestraft.

- **Entscheidung 1** (Ende Akt I): HL-7 neu starten oder isolieren.
- **Entscheidung 2** (Ende Akt II): das Hydra-Werk **versiegeln** (fluten) oder **anschließen** (bändigen).

| Ende | Weg | Ausgang |
|---|---|---|
| **A „Versiegelt“** | Werk versiegelt | Die Stadt ist sicher, aber ohne neue Energie: Hydra hört auf zu wachsen. Ruhig und etwas melancholisch. |
| **B „Gezähmt“** | HL-7 neu gestartet und Werk angeschlossen | Leitwarte und HL-7 steuern gemeinsam, das Werk versorgt die Stadt, sie wächst weiter. Das „gute“ Ende. |
| **C „Allein am Pult“** | HL-7 isoliert und Werk angeschlossen | Die Leitwarte hält das Werk allein, knapp. Die Stadt wächst, aber jede Schicht ist ein Kampf. |
| **Geheimes Ende „Der achte Rechner“** | alle Logbuch-Einträge gefunden (unabhängig von den Entscheidungen) | Zusätzlicher Epilog: HL-7 hat in all den Jahren einen Nachfolger gebaut. Wer ist Leitrechner Nr. 8? (Überraschung: die Leitwarte selbst.) |

- **Einfluss der Sterne:** Der Epilog zeigt eine Abschlusskarte der Stadt. Ihre Größe und Helligkeit hängen von den
  Story-Sternen ab, z. B. Lichter in den Türmen.
- **Wiederspielbarkeit:** Nach dem ersten Abschluss lassen sich die Entscheidungen in der Story-Übersicht ändern
  und die Schlussmission erneut spielen, ohne alles zurückzusetzen. Eine **Galerie der Enden** zeigt, welche man
  schon gesehen hat.

## 5. Easter Eggs und Fundstücke
Alle Ideen funktionieren offline und ohne Server.

1. **Logbuch:** In etwa jeder vierten Mission ist ein Fundstück versteckt, z. B. eine Wand mit einer feinen
   Kerbe, die man antippen kann. Jeder Fund schaltet einen Logbuch-Eintrag frei: Notizen der Erbauer des Werks,
   alte Protokolle von HL-7, Brandts Notizen. Die Einträge erzählen die Vorgeschichte und führen zum geheimen Ende.
2. **Werkstattkatze „Kupfer“:** taucht gelegentlich in der Werkstatt auf, z. B. nach einer Reparatur ohne
   Fehlversuch. Antippen: Brandt kommentiert.
3. **Nachtschicht:** Wer zwischen 0 und 4 Uhr spielt, bekommt von Mira einen eigenen Funkspruch.
4. **HL-7 zählt mit:** Nach vielen Fehlversuchen in einer Mission: „Statistisch bemerkenswert.“
5. **Logo antippen:** Wer das Logo auf dem Startbildschirm siebenmal antippt, bekommt eine Systemmeldung von HL-7.
6. **Wandbild:** In einer Mission bilden die Wände das Hydra-Logo oder die Buchstaben „HL7“.
7. **Bezüge zu den Einsätzen:** Missionstitel oder Funksprüche, die auf bekannte Einsatz-Level anspielen.

## 6. Folgen für die Technik
- **Spielstand:** Neben `done` braucht die Story später `choices` (Entscheidungen), `logbook` (gefundene Einträge)
  und `endings` (gesehene Enden). **Empfehlung:** Diese Felder schon bei der Einbindung in die App vorsehen
  (`docs/STORY-INTEGRATION.md`), damit keine zweite Migration nötig wird.
- **Neue Missionsarten:** Störfall (Startbrett mit fertigem Netz) und Nachwachsen (mehrere Phasen). Beide brauchen
  Änderungen an Spiellogik, Solver und Generator; Aufwand jeweils mittel bis hoch.
- **Etagen unter null:** rein erzählerisch (Name der Etagen), technisch wie bisher.
- **Zurücksetzen:** Story-Zurücksetzen löscht auch Entscheidungen und Logbuch. Die Galerie der Enden könnte bewusst
  erhalten bleiben (Vorschlag).

## 7. Offene Fragen an den Projektinhaber
1. Die Wendung „HL-7 war nicht der Feind, die Hydra liegt unter der Stadt“ – passt die Richtung?
2. Drei Akte mit etwa 125 Missionen – passt der Gesamtumfang?
3. Enden über zwei bewusste Entscheidungen plus ein geheimes Ende, Sterne nur für den Epilog – einverstanden?
4. Welche Easter Eggs gefallen dir (Nummern aus Abschnitt 5)?
5. Reihenfolge: zuerst Akt I anpassen (Abschnitt 3), dann die Story in die App einbinden, dann Akt II?
