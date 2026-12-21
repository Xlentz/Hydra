# Story-Kampagne „Hydra wächst“ – Konzept (Entwurf, 16.12.2026)

Grundlage sind die Entscheidungen des Projektinhabers vom 15.12.2026:
- Richtung „3D im Raum“: **Ebenen mit Schächten** (Prototyp V2.24.0/V2.25.0, Schachtregel A).
- **Story als eigene Kampagne**, alles soll zu einem Gesamtbild verbunden sein.
- **Werkstatt als Fortschrittssystem**: defekte Bauteile sammeln, reparieren, freischalten.
- **Stufe „Hyper“**: knifflige Kombinationen auf engem Raum, nicht größere Bretter.
- Ausbau auf **3 oder 4 Etagen** mit fortschreitender Story ist erwünscht.

Dieses Dokument ist eine Entscheidungsvorlage. Was davon schon als Prototyp spielbar ist, steht am Ende.

## 1. Rahmenhandlung
Die Stadt Hydra liegt in einem engen Tal und kann nur noch **in die Höhe** wachsen. Du übernimmst als neue Leitwarte
das Energienetz, während Stockwerk um Stockwerk neue Bezirke entstehen. Jedes Kapitel ist ein Bauabschnitt.

- **Tonfall:** sachlich, knapp, im Stil der Leitwarte (Funksprüche, Dienstanweisungen, Störmeldungen). Keine
  Zwischensequenzen, nur kurze Texte vor und nach einer Mission (höchstens drei Sätze), damit das Spiel im Vordergrund bleibt.
- **Figuren** (nur als Absender von Meldungen):
  - **Mira Okafor**, Schichtleiterin – erklärt Aufgaben, lobt knapp.
  - **Werkmeister Brandt** – führt die Werkstatt, meldet gefundene defekte Teile.
  - **Leitrechner HL-7** – nüchterne Systemmeldungen, später der Gegenspieler im Finale (er hat das Netz „optimiert“
    und dabei überlastet).
  Namen und Rollen sind Vorschläge und frei änderbar.

## 2. Kapitelplan (Vorschlag: 6 Kapitel, je 8–10 Missionen, zusammen etwa 55)

| Kapitel | Titel | Etagen | Neue Mechanik | Werkstatt-Fund |
|---|---|---|---|---|
| 1 | Der Sockel | 1 → 2 | Ebenen, Schacht | defekter Schacht (Reparatur schaltet den Schacht frei) |
| 2 | Hochhausviertel | 2 | Schacht mit Abbiegen (Regel A), zwei Farben | defekter Splitter |
| 3 | Die Galerie | 2 → 3 | dritte Etage, Splitter über Etagen | defekte Kreuzung |
| 4 | Brückenbezirk | 3 | Kreuzung und Messpunkt auf Etagen | defektes Ventil |
| 5 | Turmkrone | 3 → 4 | vierte Etage, Ventil | Steuerkern von HL-7 |
| 6 | Kern (Finale „Hyper“) | 2–4 | alles kombiniert auf engem Raum | – |

- Jedes Kapitel beginnt mit 1–2 leichten Missionen, die nur die neue Mechanik zeigen (wie die Einführungslevel der Kampagne).
- Kapitel 6 ist die Stufe **„Hyper“**: kleine Bretter (höchstens 6 × 6 je Etage), viele Mechaniken gleichzeitig, genau
  eine Lösung. Danach bleiben die Hyper-Missionen als eigene Stufe in der Missionsübersicht spielbar.

## 3. Werkstatt (Fortschrittssystem)
- **Fund:** Bestimmte Missionen liefern ein **defektes Bauteil** (Meldung von Werkmeister Brandt nach dem Sieg).
- **Reparatur:** In der Werkstatt wird ein defektes Teil durch einen **Reparaturauftrag** instand gesetzt: ein kleines
  Rätsel (3 × 3 bis 4 × 4), in dessen Mitte das defekte Teil fest eingebaut ist. Der Strom muss hindurch. Das erklärt
  das Bauteil spielerisch, ersetzt also die bisherigen Einführungsdialoge.
- **Freischaltung:** Erst das reparierte Teil steht in den folgenden Story-Missionen zur Verfügung. Die nächste
  Mission ist gesperrt, bis die Reparatur erledigt ist.
- **Ausbaustufe (später, optional):** Mit Sternen aus der Story lassen sich Werkstatt-Verbesserungen kaufen, die nur
  Komfort bringen, nie die Lösung erleichtern (z. B. Farbschema der Rohre, Animation, Statistik). Begründung: Die
  Rätsel sollen eindeutig und fair bleiben; ein Kauf von Hinweisen würde die Sterne entwerten.

## 4. Verhältnis zur bestehenden Kampagne
- Die bestehenden 256 Missionen bleiben unverändert als **„Einsätze“** (freies Spiel nach Stufen).
- Die Story ist ein zweiter Eintrag auf dem Startbildschirm („Story“ neben „Missionen“).
- XP aus der Story zählen zum selben Rang. Die Story ist ab Start spielbar; wer sie spielt, lernt Ebenen und Schacht
  dort kennen. Die Stufe Hyper öffnet in der Missionsübersicht, wenn Kapitel 6 erreicht ist.

## 5. Technik (Plan)
- **Spiellogik:** `Engine.simulateLayers` gibt es seit V2.25.0 (Gerade, Bogen, Schacht). Für Kapitel 2–6 muss sie
  Splitter, Kreuzung, Messpunkt und Ventil auf Etagen lernen; Solver (`tools/layersolve.cjs`) und Generator
  (`tools/layergen.cjs`) ebenso.
- **Level-Daten:** eigenes Paket `levels/story-NN-name.json` mit `layers`, `z` an allen Objekten, Texten `before`/`after`,
  optional `reward` (gefundenes Teil) und `repair` (Reparaturauftrag).
- **Spielstand:** neuer optionaler Schlüssel `story` im Spielstand: `{chapter, levels:{<id>:{completed, stars}}, parts:{found:[], repaired:[]}}`.
  Bestehende Spielstände haben ihn nicht und bekommen beim Laden einen leeren Eintrag (Migration mit Test,
  Regel 1 der Projektanleitung). Export/Import nehmen ihn mit.
- **Darstellung:** wie im Prototyp (bauen flach, Überblick und Fluss-Test in 3D). Bei 4 Etagen werden die Platten in
  3D kleiner; ob das auf dem iPhone noch gut lesbar ist, muss der Prototyp zeigen.

## 6. Offene Entscheidungen für den Projektinhaber
1. Rahmenhandlung und Figuren so übernehmen oder anders?
2. Werkstatt-Reparatur als kleines Rätsel (Vorschlag) oder einfacher (z. B. Teile mit Sternen „kaufen“)?
3. Sollen die vorhandenen Mechaniken (Splitter, Kreuzung, Messpunkt, Ventil) in der Story erneut per Werkstatt
   eingeführt werden (Vorschlag), oder gelten sie als bekannt?
4. Kapitelzahl 6 mit etwa 55 Missionen – passt der Umfang?
5. Hyper als Finale der Story und danach als eigene Stufe (Vorschlag) oder nur als Stufe in den Missionen?

Entschieden am 16.12.2026: Frage 3 – ja, Splitter, Kreuzung und Ventil werden in der Story per Werkstatt neu
eingeführt (wie im Prototyp). Frage 2 (16.12.2026): Werkstatt bleibt ein kleines Rätsel.
Fragen 1 und 4 sind durch die Abnahme der Rahmenhandlung entschieden (`docs/STORY-GESAMTBILD.md`: Figuren
wie vorgeschlagen plus Vell und Lorentz, 9 Akte mit etwa 500 Missionen). Frage 5 (21.12.2026): keine eigene Stufe „Hyper“; die Story-Finale sind die schwersten Aufgaben der Story.

Gesamtbild über Akt I hinaus (drei Akte, Wendung, Enden, Easter Eggs): Entwurf in `docs/STORY-GESAMTBILD.md`.

Zu Frage 6 (Einbindung in die App) gibt es einen Umsetzungsplan: `docs/STORY-INTEGRATION.md`.

Vorläufige Umsetzung im Prototyp (bis zur Entscheidung, Stand V2.31.0): Figuren und Rahmenhandlung wie in Abschnitt 1;
Werkstatt als kleines Rätsel mit fest eingebautem Teil; Splitter, Kreuzung und Ventil werden per Werkstatt neu
eingeführt, der Messpunkt ohne Werkstatt; 6 Kapitel mit 46 Missionen und 5 Werkstatt-Aufgaben (seit V2.32.0; geplant waren etwa 55); Hyper nur als Finale (Kapitel 6), noch nicht als Stufe in der Missionsübersicht.

## 7. Stand des Prototyps
Siehe `docs/changelog/` (ab V2.26.0): versteckter Prototyp unter `index.html?story`, mit eigenem, vom Spielstand
getrenntem Fortschritt.
- V2.26.0: Kapitel 1 „Der Sockel“ (Schacht, Werkstatt-Reparatur Schacht, bis 3 Etagen).
- V2.27.0: Kapitel 2 „Hochhausviertel“ (Abbiegen am Schacht, zwei Farben, Fund und Reparatur des Splitters,
  erste Splitter-Missionen auf Etagen). Abweichung vom Kapitelplan: Der Splitter wird schon in Kapitel 2 repariert
  und eingesetzt, damit jedes Kapitel mit einer neuen Fähigkeit endet; Kapitel 3 kann damit direkt mit drei Etagen
  und Splittern beginnen.
- V2.28.0: Kapitel 3 „Die Galerie“ (drei Etagen, Splitter über Etagen, Fund und Prüfung der Kreuzung, Kreuzung auf
  Etagen). Damit ist der Kapitelplan bis zur Kreuzung umgesetzt.
- V2.29.0: Kapitel 4 „Brückenbezirk“ (Messpunkte auf Etagen, Fund und Prüfung des Ventils, Ventile auf Etagen).
  Dafür kennen `simulateLayers`, `tools/layersolve.cjs` und `tools/layergen.cjs` jetzt Ventile und Messpunkte.
- V2.30.0: Kapitel 5 „Turmkrone“ (vier Etagen, Kombinationen aus Splitter, Kreuzung, Messpunkt und Ventil; Fund
  und Reparatur des Steuerkerns von HL-7 – ein Verbund aus fest eingebautem Splitter und Kreuzung).
- V2.31.0: Kapitel 6 „Rechenzentrum“ (Finale, Stufe „Hyper“: 4 × 4 bis 5 × 5, zwei bis vier Etagen, bis zu drei
  Farben, alle Mechaniken; keine Werkstatt). Damit ist der Kapitelplan vollständig als Prototyp spielbar
  (6 Kapitel, 40 Missionen, 5 Werkstatt-Aufgaben).
  Einbindung in die App: umgesetzt in V2.36.0. Entschieden (21.12.2026): keine Stufe „Hyper“ in der Missionsübersicht
  (Abschnitt 6, Frage 5).
- V2.32.0: Kapitel 4–6 aufgefüllt (Brückenbezirk +3, Turmkrone +1, Rechenzentrum +2; jeweils vor der Abschlussmission
  des Kapitels): 46 Missionen und 5 Werkstatt-Aufgaben. Quellen der Kapitel 2–6 jetzt im Repository
  (`tools/story-src/`, Erzeugung mit `tools/storybuild.cjs`).
- V2.33.0: Die sechs Kapitel bilden Akt I der Rahmenhandlung (`docs/STORY-GESAMTBILD.md`): neues Ende mit
  Cliffhanger und Entscheidung 1 (HL-7 neu starten oder isolieren), HL-7 mehrdeutiger, Vorausdeutungen auf das
  Hydra-Werk und Direktor Vell, Logbuch mit vier versteckten Einträgen.
- V2.34.0: Einstieg in die Etagen (Erklärung „Neu: Etagen“, leuchtende Etagen-Tasten bis zum ersten Wechsel), Schwierigkeit geglättet: S7, S8 (jetzt 2 statt 3 Etagen), H6, H8, K2 ersetzt (Spieltest 16.12.2026).
- V2.35.0: Schwierigkeit der Kapitel 3–6 geglättet: G6, G7, B8, K4, K7, K5, K6, X4, X8, X5 ersetzt (je Kapitel ansteigend, Obergrenze wächst von Kapitel zu Kapitel).
- V2.36.0: Story in die App eingebunden (Startbildschirm, Spielstand, XP); Kapitel 2 entschärft (H4, H5, H8).