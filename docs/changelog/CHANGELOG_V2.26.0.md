# Hydra-Logic V2.26.0 – Prototyp Story-Kampagne „Hydra wächst“, Kapitel 1

Umsetzung der Entscheidungen vom 15.12.2026 (eigene Story-Kampagne, Werkstatt als Fortschrittssystem, Ebenen mit
Schächten, 3–4 Etagen im Verlauf der Story) als **versteckter Prototyp**. Konzept und offene Fragen:
`docs/STORY-KAMPAGNE.md`.

## Prototyp (nur über `index.html?story`)
- **Story-Übersicht** „Hydra wächst“ im Stil der Unterseiten: Rahmentext, Knopf zur nächsten Mission, Kapitel 1
  „Der Sockel“ mit 8 Missionen und einer Werkstatt-Reparatur, Fortschrittsbalken, Werkstatt-Karte mit Teilen
  (gefunden, repariert, noch unbekannt), Zurücksetzen des Story-Fortschritts.
- **Funksprüche:** vor jeder Mission ein kurzer Text (Schichtleiterin Mira Okafor, Werkmeister Brandt, Leitrechner
  HL-7), nach dem Sieg eine Rückmeldung mit Sternen.
- **Verlauf Kapitel 1:** drei Missionen auf einer Etage (Gerade, Bogen, zwei Farben) → Fund eines defekten Schachts →
  **Werkstatt-Reparatur** (fest eingebauter, verdrehter Schacht; die Enden lassen sich drehen, aber nicht entfernen) →
  vier Missionen auf zwei Etagen (Schacht, Abbiegen nach Regel A, Kreuzen über eine Etage) → „Richtfest“ mit drei Etagen.
- **Fortschritt** unter eigenem Schlüssel `hydra-logic-story-proto` auf dem Gerät, **getrennt vom Spielstand**
  (`hydra-logic-v2-save` bleibt unverändert, keine XP). Für die spätere echte Story ist eine Migration geplant
  (siehe Konzept, Abschnitt 5).
- Missionen auf einer Etage zeigen weder Ebenen-Tasten noch 3D-Knopf.

## Technik
- Neues Werkzeug `tools/layergen.cjs`: konstruktiver Generator für Ebenen-Level (Weg je Farbe mit Rohren und Schächten,
  dann Hindernisse bis zur Eindeutigkeit, überflüssige Hindernisse wieder entfernt). Erzeugt Level 5 × 5 × 3 in unter
  einer Sekunde. `tools/layersolve.cjs` zählt jetzt auch die Suchschritte (`nodes`).
- Story-Daten in `levels/story-NN-name.json` (Format in `docs/LEVEL-AUTHORING.md`); der Build bündelt sie als
  `window.HydraStory` in `src/levels.js` und prüft Pflichtfelder.
- Ebenen-Bretter unterstützen fest eingebaute Teile (`fixed`, nur Schacht): gesperrt gegen Entfernen, drehbar,
  zählen nicht zum Inventar; „Neu starten“ stellt sie wieder her.
- Neuer Test `tests/story.test.cjs`: Texte, Hinweise ohne Ziffern, je Mission genau eine Lösung (Solver), Bestätigung
  durch die Engine, Inventar = Lösung, Reparatur mit genau einer Lösung, Generator deterministisch.
- Browser-Test: Story-Übersicht, Freischaltung, Funkspruch, Werkstatt (fester Schacht nicht entfernbar, drehbar),
  Spielstand unverändert.
- Kampagne, Spielstand und Speicherformat unverändert.
