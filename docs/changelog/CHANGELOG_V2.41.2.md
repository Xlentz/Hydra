# Hydra-Logic V2.41.2 – Darstellungsprüfung aller Story-Missionen

Nach dem Messpunkt-Fehler (V2.41.1) wurden alle 60 Story-Missionen (Akt I und Kapitel 7) auf jeder Etage und in der
3D-Ansicht im Browser geprüft: automatisch je Feld und per Durchsicht aller 184 Screenshots.

- **Bauteilleiste mit sieben Knöpfen** (fünf Bauteile, Entfernen, Drehen; Kapitel 6: X1, X6, X7): „Kreuzung“ und
  „Entfernen“ waren abgeschnitten. Der Drehknopf ist dort jetzt schmaler, die Abstände kleiner; alle Beschriftungen
  passen, jeder Knopf ist 50 statt 45 px breit (bei 390 px Bildschirmbreite).
- **Mini-Karten der Etagen-Tasten** zeigen jetzt auch Messpunkte (Raute) und Ventile (Quadrat) in ihrer Farbe;
  bisher waren dort nur Quellen, Senken, Wände und gesetzte Teile zu sehen.
- Sonst keine Auffälligkeiten: Quellen, Senken, Messpunkte, Ventile, Wände, feste Teile und altes Netz farbig bzw.
  sichtbar, Felder ≥ 44 px, kein Scrollen, Etagen-Tasten vollständig, 3D-Ansicht vorhanden, keine Konsolenfehler.
  Bei vier Etagen ist die 3D-Ansicht klein (Überblick, gebaut wird in der Etagen-Ansicht).
- **Neues Werkzeug** `tools/story-audit.cjs` (`npm run test:storyaudit [Ordner]`): wiederholt diese Prüfung für alle
  Story-Missionen, optional mit Screenshots; für jedes neue Kapitel vor der Veröffentlichung.
