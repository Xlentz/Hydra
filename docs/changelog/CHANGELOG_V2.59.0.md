# Hydra-Logic V2.59.0 – Akt IV, Kapitel 22 „Das Bauamt“

- **Kapitel 22 „Das Bauamt“:** 9 Missionen und die Werkstatt „Planschrank“, je 800 XP (Werkstatt 100). Erstmals Rohrpost und
  Ventile in Phasen. Neu als Rätsel: Eine Rohrpost trägt nur eine Farbe; wächst eine zweite nach, muss die erste sie räumen.
- **Geschichte:** Turm 10 soll über dem größten Hohlraum der Stadt entstehen. Logbuch-Einträge „Umlaufmappe Turm 10“ (L21),
  „Dritter Speicherauszug HL-7“ (L22, nur bei „HL-7 isoliert“) und „Baufeld Mitte, Blatt eins“ (L23).
- **Generator:** `tools/phasegen.cjs` setzt Rohrposten in Phasen-Missionen ein (`posts`, `decoys`, `handover`, `minWalls`).
- **Zielberechnung korrigiert** (`tools/faultgen.cjs`): Wird ein Schachtende überbaut, verschwindet das andere Ende mit und zählt
  als Eingriff. Bisher wäre das Ziel in solchen Fällen unerreichbar gewesen. Veröffentlichte Missionen waren nicht betroffen
  (Kapitel 7–12 und 15–21 neu erzeugt, unverändert). Neuer Test in `tests/fault.test.cjs`.
- Keine Änderung am Spielstand-Format.
