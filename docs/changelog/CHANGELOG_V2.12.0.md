# Hydra-Logic V2.12.0 – Vier Stufen statt Kapitelkette

Anlass: Neue Level sollen sich in jeder Schwierigkeit ergänzen lassen, nicht nur hinter den Experten-Leveln.

## Aufbau
- Die Missionsübersicht zeigt vier **Stufen**: Einfach (33), Mittel (28), Schwer (53), Experte (36). Innerhalb einer Stufe
  stehen die Level in der bisherigen Reihenfolge (nach Thema/Mechanik), mit dem Kapitelnamen als Zwischenzeile.
- **Freischaltung:** In jeder Stufe Mission für Mission; die nächste Stufe öffnet nach 10 gelösten Missionen der
  vorherigen (oder sobald in ihr schon eine Mission gelöst ist). „Alle Missionen freischalten“ hebt die Sperren auf.
- **Anzeige:** Kopfzeile und Karten zeigen die Position in der Stufe („Mittel 7“) statt der Mission-Nummer.
- „Nächste Mission“ nach dem Sieg und „Mission starten“ folgen der Stufenreihenfolge.
- **XP je Stufe:** Einfach 100, Mittel 200, Schwer 400, Experte 800 (bisher 50 bis 7500 je nach Nummer).
- **Zuordnung:** einheitliche Kennzahl für alle 150 Level (Solver-Aufwand, Teile, Farben, Mechaniken; Grenzen 4 / 6,5 / 8),
  alle 14 Einführungslevel in „Einfach“. Bisherige Schwierigkeitsangaben ändern sich dadurch teilweise.
- **Neue Level** bekommen die nächste freie ID und kommen mit `node tools/tiers.cjs add <id> <Stufe>` ans Ende einer Stufe.

## Spielstand
- Speicherformat unverändert. Gelöste Level, Sterne und Bretter hängen weiter an der Level-ID und bleiben erhalten.
- Bereits gesammelte XP bleiben stehen; neue Lösungen bringen XP nach der neuen Tabelle.
- Kein gelöstes Level wird gesperrt.

## Technik
- Neu: `levels/tiers.json`, `tools/tiers.cjs`; der Build prüft Stufen und erzeugt `window.HydraTiers`.
- Levelcheck und Tests prüfen Stufen statt steigender XP; `tests/difficulty.test.cjs` → `tests/tiers.test.cjs`.
