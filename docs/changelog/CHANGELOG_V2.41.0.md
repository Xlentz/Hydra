# Hydra-Logic V2.41.0 – Story-Bretter bleiben erhalten, bezahlte Hinweise sofort verfügbar

Rückmeldung 17.12.2026 (Akt I in der installierten App, Kapitel 3 Mission 3 „Galerie“):

- **Story-Bretter werden gespeichert:** Anders als in den Einsätzen beginnt eine Story-Mission nach dem Verlassen
  nicht mehr leer. Gespeichert wird bei jeder Änderung, beim Verlassen und wenn die App in den Hintergrund geht;
  nach dem Sieg wird das Brett gelöscht (Wiederholen beginnt neu). In der Story gibt es keine Sterne, daher bringt
  das keinen Vorteil. Beim Störfall zählt der Eingriffs-Zähler weiter gegen das ursprüngliche alte Netz.
- **Bezahlte Hinweise:** Wer Hinweise mit Funksprüchen freigeschaltet hat, sieht beim nächsten Öffnen direkt den
  höchsten freigeschalteten Hinweis, die früheren darüber, und den Vermerk „Alle Hinweise dieser Mission sind
  freigeschaltet und bleiben es“ bzw. „Bereits bezahlt – kostet nichts mehr“. Schon bisher wurde nichts doppelt
  abgebucht (geprüft), man musste sich aber wieder von Hinweis 1 aus durchklicken.
- Spielstand: neues optionales Feld `story.boards`; `storyClean` übernimmt nur gültige Einträge (bekannte Mission,
  Feld 0–999, bekannter Bauteiltyp, Drehung 0–3). Beim Öffnen wird ein gespeichertes Brett nur übernommen, wenn es
  zur aktuellen Mission passt (freie Felder, Inventar reicht); sonst beginnt die Mission wie bisher. Alte
  Spielstände ohne das Feld bleiben unverändert.

Prüfung „Galerie“ (G3): eindeutig lösbar (Solver: genau eine Lösung, Engine bestätigt), per Antippen im Browser
gelöst; Einordnung „Schwer“ (Suchaufwand 352 T).
