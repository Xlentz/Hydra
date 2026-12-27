# Roadmap und offene Punkte (Stand V2.87.0)

- **Gesamt-Audit:** Plan `docs/AUDIT-PLAN.md` (freigegeben am 23.12.2026), Ergebnisse und Abschlussbericht `docs/AUDIT-V2.62.md`. Etappe 1
  V2.63.0, Etappe 2 V2.64.0 (veröffentlicht am 23.12.2026), Etappe 3 V2.65.0, Etappe 4 V2.66.0. Die sechs Fragen aus Etappe 3 sind wie
  vorgeschlagen entschieden und umgesetzt.
- **Rückmeldung vom iPhone steht aus:** neues „Auto“ (Story V2.62.0, Einsätze V2.64.0), Fehlerstelle, Rückfrage vor dem Hinweis, Aufgabe als Fenster.
- **Als Nächstes:** Akt V „Die Talsperre“, Kapitelplan `docs/STORY-AKT5-PLAN.md` freigegeben (23.12.2026).
  Prototyp „Umspanner“ mit 5 Übungen seit V2.67.0 (`?umspanner`), auf dem iPhone abgenommen am 23.12.2026 (Regeln klar, gut erkennbar, macht Spaß).
  Kapitel 25 „Am Ende des Tals“ seit V2.68.0, Kapitel 26 „Das Umspannwerk“ seit V2.69.0,
  Kapitel 27 „Hochwasser“ seit V2.70.0, Kapitel 28 „Probelauf“ seit V2.71.0,
  Kapitel 29 „Zwei Meinungen“ seit V2.72.0, Kapitel 30 „Die Talsperre“ (Finale) seit V2.73.0 – Akt V abgeschlossen. Danach
  Akt VI „Die sechs Rechner“ (Mechanik „Sammler“): Kapitelplan `docs/STORY-AKT6-PLAN.md` freigegeben (24.12.2026).
  Prototyp „Sammler“ mit 5 Übungen seit V2.74.0 (`?sammler`), auf dem iPhone abgenommen am 25.12.2026 (Regeln klar,
  macht Spaß; Aussehen zu nah am Splitter, geändert in V2.75.0 und abgenommen). Kapitel 31 „Wer zählt da?“ seit V2.75.0, Kapitel 32 „Der erste Rechner“ seit V2.76.0, Kapitel 33 „Anforderung von unten“ (Störfälle mit Sammler) seit V2.77.0, Kapitel 34 „Baustopp“ (Nachwachsen mit Sammler) seit V2.78.0, Kapitel 35 „Gemeinsame Leitung“ (Stadt- und Werksstrom, Rohrpost) seit V2.79.0. Kapitel 36 „Die sechs Rechner“ (Finale) seit V2.80.0 – Akt VI abgeschlossen. Danach
  Akt VII „Ausnahmezustand“ (Mechanik „Stumpf und Sperrzone“): Kapitelplan `docs/STORY-AKT7-PLAN.md` freigegeben (25.12.2026).
  Prototyp „Stumpf“ mit 5 Übungen seit V2.81.0 (`?stumpf`), auf dem iPhone abgenommen am 25.12.2026 (Regel klar, Sperrzonen gut zu
  erkennen, macht Spaß). Kapitel 37 „Betreten verboten“ seit V2.82.0, Kapitel 38 „Ausgangssperre“ seit V2.83.0. Kapitel 39 „Der erste Schnitt“ (Störfälle, neue Art „Schnitt“) seit V2.84.0. Kapitel 40 „Aus eins mach zwei“ (Phasen mit gekappter Quelle, Easter Egg Krebs) seit V2.85.0. Kapitel 41 „Keine Leitung ist sicher“ (Umspanner, Sammler, Rohrpost neben Stümpfen) seit V2.86.0. Kapitel 42 „Ausnahmezustand“ (Finale mit Abschlusstext) seit V2.87.0, Akt VII damit abgeschlossen. V2.87.0 ist seit 27.12.2026 online. 
  Akt VIII „Brandts Feuer“ (Mechanik „Ausbrennen“): Kapitelplan `docs/STORY-AKT8-PLAN.md` freigegeben (27.12.2026). Prototyp „Ausbrennen“ mit 5 Übungen seit V2.88.0 (`?feuer`), Spieltest ausstehend.

## Empfohlene Reihenfolge
1. ~~**Abnahme Level 21–150**~~ Stand 14.12.2026: Projektinhaber hat 140 Missionen gelöst (Einfach 46/46, Mittel 40/40, Schwer 51/65, Experte 3/49), keine besonderen Auffälligkeiten. Rückmeldungen zu einzelnen Leveln weiterhin willkommen.
2. ~~Redesign der übrigen Bildschirme~~ erledigt in V2.17.0 (Start, Missionen, Fortschritt, Einstellungen, Dialoge). Auf dem iPhone abgenommen (13.12.2026).
3. **Ziel 200 Level erreicht** (V2.15.0). Weitere Level nur noch als Erweiterungen ans Ende einer Stufe (`tools/expansion.cjs`), nach Rückmeldung zu den Stufen.

Kapitelplan (V2.9.0): 3 Verzweigungen (21–40), 4 Fernleitungen (41–60), 5 Schaltwerke (61–80), 6 Portalnetz (81–100), 7 Lastverteilung (101–120), 8 Leitwarte (121–140), 9 Hochspannung (141–150). Keine vom Spieler gesetzten Portale (Entscheidung vom 09.12.2026).

## Story (Stand 23.12.2026)
- **Akt I–IV veröffentlicht** (Kapitel 1–24, 207 Aufgaben, V2.31.0–V2.61.0). Rahmenhandlung `docs/STORY-GESAMTBILD.md`,
  Pläne `docs/STORY-AKT2-PLAN.md`, `docs/STORY-AKT3-PLAN.md`, `docs/STORY-AKT4-PLAN.md`.
- **Audit V2.54.0 (21.12.2026):** `docs/STORY-AUDIT-V2.54.md` – kein Fehler in der App; Prüfwerkzeuge `story-play` und
  `fault-play` korrigiert; 14 Text-Abweichungen in V2.54.1 behoben; Logbuch-Test `npm run test:logbook` neu.
- **Entschieden 21.12.2026 (Freigabe „K“ zu den Vorschlägen im Audit):** keine eigene Stufe „Hyper“ (Kapitel 6 spricht von
  der höchsten Schwierigkeit der Story); ab Akt IV steigt die Schwierigkeit wieder; Kurzerklärung „Neu: Gekappt“;
  geheimes Ende zählt die Logbuch-Einträge des gewählten HL-7-Wegs.
- **V2.54.1 auf dem iPhone abgenommen (22.12.2026):** Feldgröße nach Wechsel aus 3D korrekt, Begriff „Etage“.
- **Akt IV „Zwei Köpfe“:** Kapitelplan `docs/STORY-AKT4-PLAN.md` am 22.12.2026 freigegeben (Nachschub je Phase, Vorschau nur
  „Phase 1/2“, Eingriffsziel ab Phase 2, zuerst Prototyp). Prototyp Nachwachsen seit V2.55.0 (`?phasen`); Spieltest 22.12.2026: verständlich, Umbauen macht Spaß, Ziele angemessen.
  Kapitel 19 „Nachwuchs“ seit V2.56.0, Kapitel 20 „Baustelle“ seit V2.57.0, Kapitel 21 „Zwei für einen“ seit V2.58.0, Kapitel 22 „Das Bauamt“ seit V2.59.0, Kapitel 23 „Wachstumsschub“ (drei Phasen, gemischt mit Störfällen) seit V2.60.0, Kapitel 24 „Zwei Köpfe“ (Finale) seit V2.61.0 – Akt IV abgeschlossen (Spieltests ausstehend); weiter mit dem Kapitelplan für Akt V „Die Talsperre“ (Freigabe nötig).
- **Offen:** Wonach die Abschlusskarte der Stadt leuchtet (erst für Akt IX nötig).

## Weitere offene Punkte
- **Startbildschirm, Dienstgrade, Story ohne Sterne (V2.38.0, Rückmeldung 17.12.2026):** Story oben und abgesetzt, nächste Mission und Systemstatus in einer Karte, 12 Dienstgrade mit XP und Meilensteinen statt fünf Rängen, Story und Störfall ohne Sterne. **Offen:** Abnahme auf dem iPhone; Namen und Schwellen der Dienstgrade; Abschlusskarte der Stadt leuchtet künftig nicht nach Sternen, sondern z. B. nach Logbuch-Funden und erreichten Störfall-Zielen (anzupassen in `docs/STORY-GESAMTBILD.md`, sobald entschieden). Der Story-Fortschritt aus Safari liegt nicht in der installierten App (getrennter Speicher unter iOS); übertragen nur per Export/Import.
- **Dienstgrade „Energie“ und Funkreserve (V2.39.0, Entscheidung 17.12.2026 „A, Funkreserve“):** Startbildschirm und Schwellen abgenommen (V2.38.0). Neue Namen Funke … Hydrakraft. Story-Hinweise 2–3 kosten einmalig je 1 Funkspruch (Start 3, +1 je Logbuch-Fund, Werkstatt, Störfall-Ziel). Dienstgrad-Namen abgenommen (17.12.2026). V2.39.1: Reserve sichtbar (Story-Übersicht, Startbildschirm, Spielkopf) und einmalige Erklärung, weil sie vorher nicht zu sehen war. Auf dem iPhone abgenommen (17.12.2026: Erklärung einmalig, Karte sichtbar und Zahl stimmt, Anzeige auf Startbildschirm und in der Mission). Offen: Knappheit beim Spielen (bisher kein Funkspruch gebraucht).
- **Rückmeldung Störfall (17.12.2026):** verständlich, macht Spaß.
- **Akt II, Etappe 1 (V2.40.0, 17.12.2026):** Akt-Gerüst (Akt-Auswahl, Freischaltung nach Akt I + Entscheidung 1, Rückblick, Varianten je HL-7-Entscheidung) und Kapitel 7 „Risse im Sockel“ (9 Missionen: 5 Störfälle, 3 Neubau, Werkstatt Dichtmanschette). Störfall-Ziel in der Story = +1 Funkspruch, HL-7 neu gestartet = +2. Offen: Spieltest auf dem iPhone; nächste Etappe Kapitel 8–9 (neuer Abnehmer, Keller 1) nach `docs/STORY-AKT2-PLAN.md`.
- **Prototyp Störfall (V2.37.0, Nachtarbeit 16./17.12.2026):** Mechanik für Akt II „Tiefenalarm“ unter `index.html?stoerfall`, 5 Missionen T1–T5 (Rohrbruch, neuer Abnehmer; Ziel 2–3 Eingriffe), ohne Spielstand. Entschieden (17.12.2026): Mechanik und Zähler verständlich; Story ohne Sterne (V2.38.0); weitere Arten „Doppelschaden“ und „Wandernde Quellen“ in Akt II umgesetzt.
- **Rückmeldung Stichproben (10.12.2026, Zoomen behoben in V2.9.2):** Die gespielten Versuche in Level 26, 45, 85, 105, 125 scheiterten an Regeln, nicht an Fehlern der Level (alle 150 Level sind per Antippen lösbar, `test:play`). Häufige Stolpersteine: Portal gibt in Eintrittsrichtung aus; Splitter/Weiche verzweigen nur geradeaus und nach links; Senken müssen von der Seite ihres Einlasses erreicht werden; Quelle und Senke sehen sich ähnlich. In V2.10.0 umgesetzt: Fluss-Vorschau (Pfeil vor jedem offenen Leitungsende), Pfeile an Quell- und Senkenstutzen, klarere Fehlermeldungen. V2.11.0: 14 Einführungslevel, Schwierigkeit neu eingestuft und innerhalb der Gruppen sortiert. V2.11.1: Splitter und Weiche zeigen Eingang und beide Ausgänge mit Pfeilen (Rückmeldung Level 21). Entschieden (11.12.2026): Splitter/Weiche werden **nicht** spiegelbar. Aufbau auf Stufen umgestellt (V2.12.0). Schritt 2 erledigt in V2.13.0: 24 neue Level (151–174, Mittel 29–40 und Schwer 54–65). Stichproben auf dem iPhone (12.12.2026): keine Fehler gefunden. Teilen-Menü auf dem iPhone bestätigt (13.12.2026). V2.15.1 auf dem iPhone bestätigt (13.12.2026): Kopfzeile lesbar, verlassene Mission beginnt leer, Experte 41 gelöst. Hintergrund: In Kapitel 7–9 folgte auf die Einführung sofort „Experte“ – bei Bedarf weitere Brückenlevel (Mittel/Schwer) einsetzen.
- ~~**Feldgröße auf dem iPhone**~~ erledigt in V2.18.0 (kompakter Spielbildschirm): 8 × 8-Felder in der installierten App nachgestellt 44,5 px (vorher etwa 34 px). Auf dem iPhone abgenommen (13.12.2026).
- **Feldgröße:** 9-spaltige Level (19, 20) haben bei 390 px Breite etwa 39 px große Felder (< 44 px). Neue Level möglichst mit höchstens 8 Spalten.
- **Level 16** hat 16 Lösungen (Levelcheck-Warnung). Entscheidung Projektinhaber (14.12.2026): bleibt so.
- **Neue Mechaniken (14.12.2026):** V2.19.0: Weiche in allen 48 Leveln durch Splitter ersetzt; neu Kreuzung und Messpunkt mit 6 Einführungsleveln (201–206, Einfach 47–52) als Entwurf. Einführungslevel auf dem iPhone abgenommen (14.12.2026): Kreuzung und Messpunkt verständlich, Schwierigkeit von Einfach 52 passt. **Offen:** Erweiterung 3 (etwa 30 Level Mittel/Schwer/Experte mit Kreuzung und Messpunkt). Später ggf. Ventil, Zusammenführung.
- **Erweiterung 3 · Knotenpunkte (V2.20.0):** 30 Level 207–236 mit Kreuzung und Messpunkt (Mittel 41–50, Schwer 66–75, Experte 50–59). Stichproben auf dem iPhone (Mittel 46/49, Schwer 69/73, Experte 55/58) vom Projektinhaber freigegeben (14.12.2026).
- **Ventil und Erweiterung 4 (V2.22.0, Nachtauftrag 14./15.12.2026):** neue Mechanik Ventil (festes Feld, nur die eigene Farbe, nur in Pfeilrichtung) und 20 Level 237–256 (je 5 in Einfach 53–57, Mittel 51–55, Schwer 76–80, Experte 60–64). Abgenommen (15.12.2026): Ventil verständlich, Stichproben Mittel 55, Schwer 80, Experte 64 in Ordnung.
- **Handbuch und Kurzerklärung (V2.23.0, Rückmeldung 15.12.2026):** Handbuch mit allen Bauteilen und Regeln (Kopfzeile Start, Einstellungen); Kurzerklärung „Neu: …“ beim ersten Auftreten eines Bauteils; Ventil ist jetzt Pflicht. Auf dem iPhone abgenommen (15.12.2026): Handbuch und Kurzerklärung. Ventil-Pflicht nur automatisch geprüft (Umweg im Spiel praktisch nicht legbar, weil das Inventar genau auf die Lösung zugeschnitten ist). Mittel 55, Schwer 80, Experte 64 gespielt und freigegeben (15.12.2026). Offen: Austausch über die Konzepte (`docs/KONZEPTE-ERWEITERUNG.md`).
- **Story Spieltest 16.12.2026 (V2.34.0):** Einstieg in die Etagen erklärt (Erklärung „Neu: Etagen“, leuchtende Etagen-Tasten), Schwierigkeit geglättet (S7, S8 nur noch 2 Etagen, H6, H8, K2 ersetzt). Zweiter Spieltest Kapitel 1: gut verständlich. V2.35.0: Kapitel 3–6 ebenso geglättet (zehn Missionen ersetzt). Spieltest Kapitel 3–6 vom Projektinhaber zurückgestellt (Story erst als Ganzes erleben); stattdessen automatische Qualitätsprüfung `docs/STORY-QUALITAET.md` (V2.35.1). V2.36.0: Kapitel 2 entschärft (H4, H5, H8 jetzt Schwer) und Story in die App eingebunden (Story-Karte auf dem Startbildschirm, Fortschritt im Spielstand mit Übernahme aus dem Prototyp, XP, Zurücksetzen mit XP-Abzug, `?ebenen` entfernt). Offen: Abnahme auf dem iPhone; Hyper als eigene Stufe (Frage 5); Akt II (Störfall-Prototyp).
- **Großes Projekt „Gesamtbild“ (Entscheidung 15.12.2026):** Ebenen mit Schächten als neue Mechanik (Darstellung: bauen flach, Überblick und Fluss-Test in 3D), eigene Story-Kampagne, Werkstatt als Fortschrittssystem (defekte Bauteile sammeln, reparieren, freischalten), Stufe „Hyper“ (knifflige Kombinationen). Die Konzepte Tagesschicht, Störfall und Konstrukteur überzeugten nicht. V2.24.0: Prototyp mit 3 Ebenen-Leveln; Rückmeldung (15.12.2026): macht Spaß, Grafik und Erkennbarkeit verbessern, Wischen unzuverlässig, Schacht unklar → Schachtregel A. Stand V2.25.0: eigene Ebenen-Logik (`simulateLayers`), Schachtregel A, Vorschau beim Bauen, neue Grafik, Handbuch, viertes Level mit 3 Ebenen; Rückmeldung auf dem iPhone ausstehend. Stand V2.26.0: Generator für Ebenen-Level (`tools/layergen.cjs`), Konzept `docs/STORY-KAMPAGNE.md` (Entscheidungsvorlage mit 5 offenen Fragen) und Story-Kapitel 1 „Der Sockel“ als Prototyp unter `?story` (8 Missionen, Werkstatt-Reparatur, Fortschritt getrennt vom Spielstand). Stand V2.27.0 (Nachtarbeit 16.12.2026): Splitter auf Etagen (Engine, Solver, Generator, Oberfläche) und Story-Kapitel 2 „Hochhausviertel“ (8 Missionen, Werkstatt-Reparatur des Splitters), Kapitel aufklappbar. Stand V2.28.0: Kreuzung auf Etagen, Story-Kapitel 3 „Die Galerie“ (7 Missionen bis 3 Etagen, Werkstatt Kreuzung). Stand V2.29.0–V2.31.0: Ventil und Messpunkt auf Etagen, Kapitel 4 „Brückenbezirk“, 5 „Turmkrone“ (4 Etagen, Werkstatt Steuerkern), 6 „Rechenzentrum“ (Finale „Hyper“). Stand V2.32.0: Kapitel 4–6 aufgefüllt (46 Missionen, 5 Werkstatt-Aufgaben), Story-Quellen in `tools/story-src`. V2.32.0 am 16.12.2026 veröffentlicht. Entschieden am 16.12.2026: Mechaniken per Werkstatt neu einführen, XP-Werte laut STORY-INTEGRATION, Prototyp-Fortschritt übernehmen mit XP, `?ebenen` entfällt. Rahmenhandlung in neun Akten mit etwa 500 Missionen am 16.12.2026 abgenommen (`docs/STORY-GESAMTBILD.md`); Stand V2.33.0: Akt I angepasst (Cliffhanger, Entscheidung 1, Logbuch). Offen: Spieltest der Story auf dem iPhone, danach Fragen 1, 2, 4, 5 in `docs/STORY-KAMPAGNE.md` (Abschnitt 6) und Story auf dem Startbildschirm und der Umsetzungsplan `docs/STORY-INTEGRATION.md` (Einbindung in die App mit Speicherung und Migration).
- **Konzepte für Spielmodi (15.12.2026):** `docs/KONZEPTE-ERWEITERUNG.md` – Tagesschicht, Störfall, Konstrukteur. Entschieden (15.12.2026): nicht umsetzen; der Störfall lebt als Mechanik in Akt II der Story weiter.
- **Weichenlogik entfernen:** erledigt in V2.21.0 (Engine, Oberfläche, Solver, Generator, Tests; Fixture und `tools/weiche-zu-splitter.cjs` gelöscht).
- **Hinweis 3** beschreibt bei den generierten Leveln den vollständigen Weg der ersten Farbe – bewusst sehr deutlich, kostet aber einen Stern.
- **Speicher und Ladezeit:** `src/levels.js` und die Einzeldatei wachsen mit jedem Level (Größen mit 200 Leveln im Testprotokoll V2.15.0). Auf dem iPhone nicht gemessen.
- ~~**Continuous Integration:**~~ erledigt (13.12.2026): `.github/workflows/test.yml` führt bei jedem Push `npm test` und im Job „Browser-Tests“ `e2e_ui.py` (index.html und Einzeldatei), `e2e_update.py` und `e2e_play.py` (Level 1–20) aus; alle Level per manuellem Start („Run workflow“, Haken „Alle Level …“). Erster Lauf grün, Dauer etwa 28 Minuten (je Oberflächentest etwa 13 Minuten). Testausgaben als Anhang „browser-test-logs“. Die Veröffentlichung über GitHub Pages wartet nicht auf diese Tests.

## Nicht geprüft (bekannte Testlücken)
- Installationsanleitung (V2.16.0): auf dem iPhone bestätigt (13.12.2026); Android-Ablauf nicht auf einem Gerät nachvollzogen
- Echtes iPhone mit Safari als installierte PWA (Browser-Tests laufen in Chromium, seit V2.65.0 zusätzlich in WebKit, dem Browserkern von Safari)
- Cache-Verhalten des tatsächlichen Webhosters
- Haptik und Sound
- Sichere Bereiche (Notch, Home-Leiste): seit V2.65.0 in Chromium nachgestellt (390 × 844 und 375 × 812), auf dem Gerät nur stichprobenartig vom Projektinhaber gesehen.

## Erledigt (Auszug)
- V2.5.1–2.5.3: Audit-Korrekturen (Level 10 ohne Splitter lösbar, Import-Datenverlust, wirkungslose Sterne, Hinweise, XP-Kurve, Portale)
- V2.6.0: Level-Pakete, Kapitelansicht, Levelcheck, Solver, feste Portale
- V2.6.1: Level 18 mit festem Portalpaar, neue Portal-Grafik
- V2.7.0: Spielbildschirm „Technische Leitwarte“
- V2.7.1: automatische Updates der installierten App
- V2.7.2: Weiche frei platzierbar (Level 8 und 20)
- V2.7.3: Solver zählt auch Level mit Weiche und Splitter; Level 20 auf die eindeutige 14-Teile-Lösung umgestellt
- V2.7.4: „Fortschritt zurücksetzen“ in den Einstellungen repariert
- V2.7.5: Direktaufruf `?level=N`, Bauteil-Beschriftung nicht mehr abgeschnitten, Spielbildschirm ohne Scrollen auch bei 7-/8-zeiligen Brettern, Veröffentlichung über GitHub Pages dokumentiert
- V2.8.0: Kapitel 3 „Verzweigungen“, Block 1 (Level 21–25); Entwurfsgenerator `tools/levelgen.cjs`
- V2.9.0: Level 26–150 (Kapitel 3 Rest bis 9) mit konstruktivem Generator, alle eindeutig lösbar; lange Leveltitel umbrechen nicht mehr
- V2.11.0: 14 Einführungslevel (Kapitel- und Mechanikanfänge), Schwierigkeit neu eingestuft und sortiert
- V2.11.1: Splitter und Weiche zeigen Eingang und Ausgänge mit Pfeilen (Weiche: gewählter Ausgang hell), neues Bauteilsymbol
- V2.11.2: Splitter ohne Schaltstrich (nur Weiche zeigt die Stellung)
- V2.12.0: Vier Stufen statt Kapitelkette (`levels/tiers.json`), XP je Stufe, neue Level ans Ende jeder Stufe
- V2.13.0: Erweiterung 1 · Netzverbund, 24 neue Level für Mittel und Schwer (`tools/expansion.cjs`)
- V2.14.0: App teilen (Startbildschirm und Einstellungen)
- V2.14.1: Link der Einzeldatei korrigiert (…/Hydra/)
- V2.15.0: Erweiterung 2 · Leitstand, 26 neue Level für Einfach und Experte – 200 Level
- V2.15.1: Mission beginnt immer mit leerem Brett (kein Sterne-Trick mehr), Kopfzeile der installierten App tiefer
- V2.16.0: Anleitung zur Installation auf dem Home-Bildschirm (Einstellungen), Installationshinweis im geteilten Text
- V2.17.0: Redesign Start, Missionsübersicht, Fortschritt, Einstellungen und Dialoge im Stil „Technische Leitwarte“
- V2.19.0: Weiche durch Splitter ersetzt, Kreuzung, Messpunkt, Einführungslevel 201–206
- V2.18.0: Kompakter Spielbildschirm (Ziele, Auto und Aufgabe in einer Zeile, Meldung zwei Zeilen); Felder in der installierten App ≥ 44 px
- V2.10.0: Fluss-Vorschau, Stutzen-Pfeile an Quelle/Senke, verständlichere Fehlermeldungen
- V2.9.2: Brett passt sich der Bildschirmhöhe an (kein Scrollen auf dem iPhone), Test `test:play` löst alle Level per Antippen
- V2.9.1: neues App-Icon (iOS, Android, Favicon) und Logo auf dem Startbildschirm

Details je Version: `docs/changelog/`.
