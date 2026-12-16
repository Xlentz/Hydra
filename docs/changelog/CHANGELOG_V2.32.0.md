# Hydra-Logic V2.32.0 – Story aufgefüllt, Story-Quellen im Repository

Weiterhin **versteckter Prototyp** (`index.html?story`); Kampagne und Spielstand unverändert.

## Story (Prototyp)
- **6 neue Missionen**, jeweils vor der Abschlussmission ihres Kapitels (Kapitelplan: 8–10 Einträge je Kapitel):
  - Kapitel 4 „Brückenbezirk“: „Brückenwaage“ (Kreuzung und Ventile), „Messbrücke“ (Messpunkt vor dem Splitter),
    „Doppelkontrolle“ (Ventile und Messpunkte über drei Etagen).
  - Kapitel 5 „Turmkrone“: „Kreuzgang“ (Kreuzung im untersten Stock, vier Etagen).
  - Kapitel 6 „Rechenzentrum“: „Kaskade“ (zwei Splitter, Kreuzung, Ventil auf 4 × 4 × 3), „Doppelkreuz“ (drei Farben,
    zwei Kreuzungen nebeneinander).
- Zusammen jetzt **46 Missionen und 5 Werkstatt-Aufgaben** in 6 Kapiteln.

## Werkzeuge
- **`tools/storybuild.cjs`** und **`tools/story-src/kapitel-2…6.json`**: Die Story-Kapitel 2–6 (Texte, Generator-Seeds,
  Werkstatt-Level) liegen jetzt als Quellen im Repository und werden reproduzierbar erzeugt. Kapitel 1 bleibt von
  Hand gepflegt.
- Automatischer dritter Hinweis beschreibt jetzt auch Wege mit Splitter richtig (beide Äste getrennt, „Ein Ast: …;
  der andere: …“). Von Hand geschriebene Hinweise bleiben unverändert.
- `npm run storycheck` prüft, dass die Level-Dateien zu den Quellen passen (dauert etwa 2 Minuten); läuft in der CI
  im Job „npm test“.
