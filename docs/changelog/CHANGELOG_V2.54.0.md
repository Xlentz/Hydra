# Hydra-Logic V2.54.0 – Akt III, Kapitel 18 „Gekappt“ (Finale)

- **Neues Story-Kapitel 18 „Gekappt“** (6 Missionen, je 1.000 XP, ohne Werkstatt), Etagen „Tiefkanal“, „Schieber“ und „Torhaus“:
  - E1 „Schieberkammer“: Splitter und zwei Rohrposten über drei Etagen.
  - E2 „Gesprengt“: Störfall Riss mit Rohrpost über drei Etagen (Ziel 3 Eingriffe).
  - E3 „Notleitung“: Splitter und zwei Rohrposten über drei Etagen.
  - E4 „Doppelschlag“: Riss und neuer Abnehmer mit Rohrpost über zwei Etagen (Ziel 5 Eingriffe).
  - E5 „Letzte Akte“: zwei Rohrposten und Ventil über drei Etagen; Logbuch „Befehl Hauptschieber“ von Direktor Vell (L17).
  - E6 „Gekappt“ (Finale): neue Störfall-Art – die alte Quelle ist gekappt, an ihrer Stelle sind eine cyan- und eine orangefarbene Quelle aufgebrochen; das alte Netz wird auf beide umgebaut (Ziel 7 Eingriffe).
- Abschlusstext von Akt III, Abschluss-Feier „Akt III abgeschlossen“; Dienstgrad „Hochspannung“ ist damit erreichbar.
- Generator `tools/faultgen.cjs`: Störfall-Art `gekappt` (Spec `cut:["A","C"]`).
- **Korrektur Kapitel 16:** M6 „Verstellte Quelle“ hatte dasselbe Brett wie Z3 in Kapitel 12 (gleiche Spec, gleicher Seed). Neues Brett (drei Etagen mit Rohrpost, Ziel 2 Eingriffe), neue Hinweise. Ein neuer Test prüft, dass kein Story-Brett doppelt vorkommt. Wer M6 schon gelöst hat, behält es.
- **Korrektur Darstellung:** Der alte Platz einer umgezogenen Quelle war seit V2.44.0 im Spielbildschirm nicht gestrichelt umrandet (eine allgemeinere Regel überschrieb den Rand) und wurde vom Fluss-Pfeil verdeckt, wenn die neue Quelle direkt darauf zeigte. Beides behoben.
- Gespeicherte Story-Bretter: Rohrpost-Stationen gelten beim Wiederherstellen als belegt (betrifft nur Bretter eines geänderten Levels).
- Spielstand unverändert.
- Abweichung vom Plan: höchstens drei Etagen. Rohrpost-Bretter mit vier Etagen und „gekappt“ über drei Etagen fand der Generator nicht.
