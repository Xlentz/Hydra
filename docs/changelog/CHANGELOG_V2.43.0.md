# Hydra-Logic V2.43.0 – Akt II: Kapitel 8 „Neue Abnehmer“ und Kapitel 9 „Keller 1“

Zweite Etappe von Akt II nach `docs/STORY-AKT2-PLAN.md`.

- **Kapitel 8 „Neue Abnehmer“** (8 Missionen + Werkstatt „Verteilerkopf“): Direktor Vell lässt neue Abnehmer an das
  alte Netz hängen. Störfall „Abnehmer“: Eine neue Senke wird mit einem Splitter und möglichst wenigen Eingriffen
  angeschlossen. Dazu Brüche und zwei Neubauten, Logbuch-Eintrag L5 „Betriebsbuch HL-2“.
- **Kapitel 9 „Keller 1“** (9 Missionen + Werkstatt „Kellerschacht“): erste Etage unter dem Sockel. Störfälle mit
  Ventil und Kreuzung, zwei Neubauten, ein vergessenes Labor mit Logbuch-Eintrag L6 von Dr. Lorentz, Finale in
  Keller 2.
- **Etagen-Namen:** Story-Missionen können ihre Etagen benennen (Feld `floors`), z. B. „Keller 1“ und „Sockel“. Die
  Etagen-Tasten und Meldungen zeigen diese Namen.
- **Hinweise von Akt I geprüft:** Alle Hinweise wurden gegen die Lösungswege abgeglichen (neues Werkzeug
  `tools/story-maps.cjs`). Fünf ungenaue Hinweise korrigiert (S7, B5, B7, K2, K7); die Bretter sind unverändert.
- **Generator:** Beim Störfall „Abnehmer“ liegt die neue Senke nie auf dem alten Netz. `storybuild` meldet Etagen,
  die in der Lösung leer bleiben. Bestehende Kapitel sind davon nicht betroffen (geprüft mit `storybuild --check`).
- XP wie geplant: Kapitel 8 je 200, Kapitel 9 je 300, Werkstatt 100. Spielstand unverändert (neue Missions-IDs
  N1–N8, R7, U1–U9, R8).
