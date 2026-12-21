# Akt II „Tiefenalarm“ – Kapitelplan (freigegeben 17.12.2026 mit „K“: Antworten 1–4 wie empfohlen; Etappe 1 umgesetzt in V2.40.0; Kapitel 8–9 in V2.43.0; Kapitel 10–11 in V2.44.0; Finale Kapitel 12 in V2.45.0 – Akt II vollständig)

Grundlage: `docs/STORY-GESAMTBILD.md` (Akt II, Kopf 1 „Der Riss“), Störfall-Prototyp V2.37.0 (abgenommen:
verständlich, macht Spaß), Funkreserve V2.39.x. Noch nichts davon ist umgesetzt.

## Rahmen
- **Ort:** Sockel und erste Keller. Neue Etagen-Namen „Keller 1“ und „Keller 2“ (nur Anzeige; technisch weiter
  Ebenen ab 0). Höchstens 4 Etagen gleichzeitig.
- **Kernmechanik:** Störfall – ein altes Netz liegt auf dem Brett und wird mit möglichst wenigen Eingriffen repariert.
  Wertung ohne Sterne: „bestanden“, dazu „Ziel erreicht ✓“ (gibt 1 Funkspruch).
- **Mischung:** etwa 2/3 Störfälle, 1/3 Neubau, damit es nicht eintönig wird.
- **Brettgrößen gemischt:** 4 × 4 bis 6 × 6, 1 bis 4 Etagen (Akt I war zu oft 5 × 5).
- **Freischaltung:** Akt II öffnet nach dem Finale von Akt I (X6) und Entscheidung 1.

## Kapitel (6 Kapitel, 48 Missionen + 5 Werkstatt = 53 Aufgaben)
| Kap. | Titel | Missionen | Neu / Schwerpunkt | Werkstatt |
|---|---|---|---|---|
| 7 | Risse im Sockel | 8 | Einführung Störfall „Bruch“: Riss in der Wand, Leitung umlegen; 1–2 Etagen | Dichtmanschette |
| 8 | Neue Abnehmer | 8 | Störfall „Abnehmer“: neue Senke, Splitter einbauen | Verteilerkopf |
| 9 | Keller 1 | 9 | Etage unter dem Sockel; Störfälle mit Kreuzung und Ventil; erste Logbuch-Funde von Dr. Lorentz | Kellerschacht |
| 10 | Doppelschaden | 9 | **neu:** zwei Störfälle zugleich (Bruch + Abnehmer, ggf. zwei Farben) | Messsonde |
| 11 | Wandernde Quellen | 8 | **neu:** Störfall „verlegt“ – eine Quelle springt an einen anderen Platz, das Netz wird angepasst | Steuerventil |
| 12 | Der Riss (Finale) | 6 | Hyper-Störfälle über 3–4 Etagen, Kopf 1; Ende: Unter dem Sockel liegt ein Werk, das in keinem Plan steht | – |

- **Logbuch:** 5 versteckte Einträge (Kapitel 8–12), u. a. Dr. Lorentz, HL-2, ein Bauprotokoll mit Vells Unterschrift.
- **Funkreserve in Akt II:** +5 Werkstatt, +5 Logbuch, bis zu +32 Störfall-Ziele.
- **XP-Vorschlag:** Kapitel 7–8 je 200, 9–10 je 300, 11 je 400, 12 je 800, Werkstatt 100 (nur erstes Lösen).

## Entscheidung 1 wirkt (HL-7)
- **Neu gestartet:** HL-7 spricht mit (knappe, technische Funksprüche) und schenkt zu Beginn von Akt II 2 Funksprüche.
- **Isoliert:** HL-7 schweigt; dafür kommentiert Brandt mehr, und in Kapitel 10 gibt es einen zusätzlichen Logbuch-Fund.
- Beide Wege sind gleich schwer; nur Texte und der kleine Ausgleich unterscheiden sich.

## Technische Arbeiten
1. Akt-Struktur: Story-Daten nach Akten, Übersicht mit Akt-Auswahl, Startkarte „AKT II“, Freischaltung, Funkspruch
   „Bisher …“ zu Beginn des Akts. Spielstand bleibt kompatibel (`story.done` nach Missions-ID).
2. Störfälle in der Story: `storybuild` erzeugt sie schon (Prototyp); Wertung `done=2` bei erreichtem Ziel ist vorbereitet.
3. Neue Störfall-Arten „doppelt“ und „verlegt“ in `faultgen`, mit Test auf genau eine Reparatur und kleinste Zahl an
   Eingriffen.
4. Texte (etwa 110 Funksprüche), Handbuch, Tests, `storyqa` für Akt II.

## Etappen
1. Akt-Gerüst + Kapitel 7 (eigene Version, Spieltest).
2. Kapitel 8–9, dann 10–11, dann Finale 12 – jeweils mit Spieltest.

## Fragen an den Projektinhaber (entschieden 17.12.2026: alle vier wie vorgeschlagen, Freigabe „K“; umgesetzt in V2.40.0–V2.45.0)
1. Passt die Mischung 2/3 Störfall, 1/3 Neubau?
2. Passen die neuen Störfall-Arten „Doppelschaden“ und „Wandernde Quellen“?
3. Soll Entscheidung 1 neben den Texten auch den kleinen spielerischen Ausgleich haben (2 Funksprüche bzw. ein
   Logbuch-Eintrag)?
4. Passt der Ablauf in Etappen, beginnend mit Akt-Gerüst und Kapitel 7?
