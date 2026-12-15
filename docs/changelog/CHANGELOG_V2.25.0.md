# Hydra-Logic V2.25.0 – Prototyp „Ebenen“, Runde 2

Rückmeldung des Projektinhabers zu V2.24.0 (15.12.2026): macht Spaß und hat Potential (auch 3–4 Etagen in der Story
denkbar); Grafik verbessern, Wischen funktioniert nicht sauber, Verbindungen beim Bauen schwer zu erkennen, Schacht im
Handbuch erklären, unklar, warum man vom Schacht aus nicht in alle Richtungen weiterbauen kann. Entscheidung: **Schachtregel A**.

## Prototyp (weiter nur über `index.html?ebenen` bzw. `?ebenen=2` … `?ebenen=4`)
- **Schachtregel A:** Jedes Schachtende hat einen eigenen Anschluss, den man durch Antippen dreht. Der Strom fließt
  durch den Anschluss des einen Endes hinein und durch den Anschluss des anderen Endes hinaus – in jede Richtung.
  Beim Setzen zeigen die Anschlüsse automatisch zum offenen Leitungsende und in Fortsetzungsrichtung.
  Ein Schacht verbindet zwei benachbarte Ebenen (gesetzt wird nach oben, wenn dort Platz ist, sonst nach unten).
- **Viertes Level „Drei Etagen“** (5 × 5 × 3): Orange muss über das Dach ausweichen. Einführungsdialog für drei Ebenen.
- Level 2 und 3 an Regel A angepasst (je ein zusätzliches Hindernis, Inventar genau wie die Lösung, neue Hinweise).
  Alle vier Level haben genau eine Lösung.
- **Vorschau beim Bauen:** Verbundene Rohre und Schachtenden erscheinen in der Farbe ihrer Leitung – auf dem Brett,
  in den Ebenen-Miniaturen und in der 3D-Ansicht. Ein Pfeil zeigt, wo die Leitung weitergeht.
- **Grafik:** dickere Rohre mit dunkler Hülle; Schachtende als Röhre mit Pfeil und Ziel-Ebene („E2“); 3D-Ansicht mit
  Plattenkanten, Hindernissen als Blöcken, Schächten als Röhren zwischen den Platten; Rohre ohne Lücken.
- **Wischen entfernt**; Ebenenwahl über die Ebenen-Tasten oder durch Antippen einer Ebene in 3D.
- **Handbuch:** neue Einträge „Ebenen (Prototyp)“ und „Schacht (Prototyp)“; der Einführungsdialog verweist darauf.

## Technik
- `src/engine.js`: neue Funktion `simulateLayers(level, placements)` für Bretter mit beliebig vielen Ebenen
  (Feldnummer `(z*rows+y)*cols+x`, Bauteile Gerade, Bogen, Schacht mit `link`); `shaftPort`. Die Kampagne nutzt sie nicht.
  Die Abbildung auf ein flaches Raster (V2.24.0) ist entfernt, damit entfällt die Grenze von 12 Zeilen.
- `tools/layersolve.cjs` auf Regel A umgestellt, dazu `toPlacements` (Solver-Lösung → Bauteile für die Engine).
- `tests/layers.test.cjs`: 4 Level, genau eine Lösung, die Engine bestätigt die Solver-Lösung, Inventar = Lösung,
  Einzelprüfungen der Schachtregel.
- Kampagne, Spielstand und Speicherformat unverändert.
