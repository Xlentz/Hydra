# Hydra-Logic V2.39.0 – Dienstgrade „Energie“, Funkreserve für Story-Hinweise

## Dienstgrade: neue Namen (Rückmeldung 17.12.2026, Variante A „Energie“)
- Funke, Impuls, Strom, Spannung, Kreislauf, Netz, Leitstrom, Tiefenstrom, Hochspannung, Kraftwerk, Kernstrom,
  Hydrakraft (vorher Probezeit … Werkshut). XP-Schwellen und Meilensteine unverändert.
- Nur Anzeige; der Dienstgrad wird weiter berechnet, kein Feld im Spielstand.

## Story: Funkreserve als Gegenwert für Hinweise
- Hinweis 1 (Regel) bleibt frei. Hinweis 2 und 3 kosten **einmalig je 1 Funkspruch**; einmal bezahlte Hinweise einer
  Mission bleiben frei.
- Reserve: 3 zu Beginn, +1 je gefundenem Logbuch-Eintrag, +1 je erledigtem Werkstatt-Auftrag, +1 je erreichtem
  Störfall-Ziel (vorbereitet für Akt II, `story.done` = 2). Akt I vollständig: 12 Funksprüche.
- Bei leerer Reserve kein Kaufknopf; Mira erklärt, wie es neue Funksprüche gibt.
- Anzeige: im Hinweis-Dialog („📻 Funkreserve: n“), auf der Logbuch-Karte der Story-Übersicht, „+1 Funkspruch“ beim
  Logbuch-Fund und im Siegfenster der Werkstatt. Handbuch „Sterne“ ergänzt.
- Spielstand: neues optionales Feld `story.hints` = `{<Missions-ID>: 2–5}` (Zahl der freigeschalteten Hinweise).
  Die Reserve wird daraus berechnet, nie negativ. `storyClean` verwirft ungültige Einträge; Story-Zurücksetzen löscht
  es. Formatversion bleibt 2, keine Migration nötig (fehlendes Feld = nichts verbraucht).
- Einsätze und Störfall-Prototyp unverändert (Einsätze: Hinweis kostet einen Stern; Prototyp: Hinweise frei).
