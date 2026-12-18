# Hydra-Logic V2.42.0 – Story startet in 3D, Schachtrichtung wählbar

Rückmeldung vom 18.12.2026 umgesetzt.

- **Story-Missionen mit mehreren Etagen beginnen in der 3D-Ansicht**, damit man sofort den Gesamtüberblick hat.
  Antippen einer Etage (oder ihrer Taste) wechselt zum Bauen auf diese Etage; „3D“ zeigt wieder alle. Das gilt
  auch beim Wiederbetreten mit gespeichertem Brett. Die Erklärung „Neu: Etagen“ nennt das. Einsätze und
  einlagige Missionen sind unverändert.
- **Schachtrichtung wählbar:** Der Schacht-Knopf zeigt rechts oben einen Pfeil ▲ (nach oben) oder ▼ (nach unten).
  Erneutes Antippen des bereits gewählten Schacht-Knopfs wechselt die Richtung. Ein neuer Schacht führt von der
  aktuellen Etage in die gewählte Richtung. Ist dort kein Platz (oberste bzw. unterste Etage oder Feld belegt),
  führt er in die andere Richtung, und die Meldung sagt das ausdrücklich. Bisher galt immer „nach oben, sonst nach
  unten“. Jede Mission beginnt mit „nach oben“. Handbuch-Text zum Schacht ergänzt.
- Spielstand unverändert (die Richtung wird nicht gespeichert).
- Werkzeuge `tools/story-play.cjs` und `tools/fault-play.cjs` wählen die Schachtrichtung ausdrücklich.
