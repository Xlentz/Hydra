# Hydra-Logic V2.40.0 – Akt II beginnt: Akt-Gerüst und Kapitel 7 „Risse im Sockel“

Grundlage: freigegebener Kapitelplan `docs/STORY-AKT2-PLAN.md` (17.12.2026), Etappe 1.

## Akt-Gerüst
- **Akte in der Story-Übersicht:** Auswahl „AKT I · Hydra wächst“ und „AKT II · Tiefenalarm“. Gezeigt werden nur die
  Kapitel des gewählten Akts; Akt II beginnt mit einem Rückblick („Bisher: …“) statt der Einleitung von Akt I.
- **Freischaltung:** Akt II öffnet, wenn Akt I gelöst ist **und** Entscheidung 1 (HL-7) getroffen wurde. Ohne
  Entscheidung ist der Akt gesperrt (🔒); am Ende von Akt I führt „Weiter zu Akt II“ direkt dorthin.
- **Story-Karte auf dem Startbildschirm:** „STORY · AKT II · KAPITEL 1/6“ mit Akt-Titel.
- **Dienstgrade:** Meilensteine „Akt n abschließen“ zählen erst, wenn der Akt vollständig veröffentlicht ist; bis
  dahin steht „(kommt noch)“.
- Datenformat: Kapitel tragen `act`, beim ersten Kapitel eines Akts `actTitle`/`actPlan` (geplante Kapitelzahl),
  optional `recap`. Missionen können Funksprüche je Entscheidung haben (`variants.restart` / `variants.isolate`).
  Der Build prüft Akt-Reihenfolge, Störfall-Daten und Varianten.

## Kapitel 7 „Risse im Sockel“ (9 Missionen, 200 XP je Mission, Werkstatt 100 XP)
- 5 Störfälle (Bruchstelle umgehen, Ziel 2–3 Eingriffe), 3 Neubau-Missionen mit einer und zwei Etagen und der
  Werkstatt-Auftrag „Dichtmanschette“ (ebenfalls als Störfall).
- Beim ersten Story-Störfall erklärt das Briefing die Regel („Neu: Störfall · Ziel: höchstens n Eingriffe“).
- **Störfall-Ziel in der Story:** Wer das Ziel erreicht, bekommt **+1 Funkspruch** (Siegfenster zeigt es an);
  bestanden ist die Mission auch mit mehr Eingriffen.
- **Entscheidung 1 wirkt:** HL-7 neu gestartet → HL-7 funkt mit und schenkt 2 Funksprüche; HL-7 isoliert → Brandt
  und Mira kommentieren (der zusätzliche Logbuch-Eintrag folgt in Kapitel 10). Beide Wege sind gleich schwer.
- Handbuch: Abschnitt „Störfall“.

## Werkzeuge und Tests
- `tools/fault-play.cjs --story <Kapitel> [--choice restart|isolate]` löst Story-Kapitel per Antippen, Störfälle
  mit der kleinsten Eingriffszahl.
- `tests/fault.test.cjs` prüft jetzt auch alle Story-Störfälle (gültiges Startbrett, eindeutige Reparatur,
  kleinste Eingriffszahl); `tests/story.test.cjs` und `tests/story-save.test.cjs` kennen Störfälle, Akt II-XP und den
  HL-7-Ausgleich; Browser-Test: Akt-Auswahl, Sperre ohne Entscheidung, Störfall in der Story.

Spielstand: keine Formatänderung (Akte werden berechnet; Störfall-Ziel = `story.done[id] = 2` wie seit V2.38.0).
