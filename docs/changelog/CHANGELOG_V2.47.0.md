# Hydra-Logic V2.47.0 – Akt III: Kapitel 13 „Der Abstieg“

Erstes Kapitel von Akt III „Alte Kanäle“ nach `docs/STORY-AKT3-PLAN.md`; der Rohrpost-Prototyp (V2.46.0) wurde im
Spieltest abgenommen.

- **Akt III** erscheint in der Story-Übersicht und öffnet nach dem Finale von Akt II. Rückblick „Bisher …“ zu Beginn.
  Das Ende von Akt II verweist jetzt auf Akt III statt auf ein künftiges Update.
- **Kapitel 13 „Der Abstieg“** (8 Missionen + Werkstatt „Rohrpostkapsel“, je 400 XP, Werkstatt 100): Einführung der
  Rohrpost in der Story, eine Rohrpost je Brett, eine bis zwei Etagen („Kanal 1“ oben, „Kanal 2“ darunter). Von der
  ersten Station über die Frage, welche Farbe die Rohrpost nimmt, bis zur Rohrpost quer durch beide Kanäle.
  Alles Neubau; Störfälle mit Rohrpost folgen ab Kapitel 15.
- **Logbuch L11** „Rohrpostzettel“ von Dr. Lorentz (Mission „Postfach“): wozu die Kanäle gebaut wurden.
- **Kurzerklärung „Neu: Rohrpost“** in der ersten Story-Mission mit Rohrpost; die Rohrpost steht jetzt auch im
  Handbuch.
- **Darstellung:** Führt eine Rohrpost auf eine andere Etage, zeigt die Station ▲ (hinauf) oder ▼ (hinab) statt der
  Etagennummer, weil die Etagen-Namen („Kanal 1/2“, „Keller 1/2“) von oben zählen.
- **Werkzeuge:** `tools/storybuild.cjs` erzeugt Missionen mit Rohrpost über `tools/tubegen.cjs` und beschreibt den Weg
  durch die Rohrpost im dritten Hinweis; `tools/story-qa.cjs` nennt die Rohrpost.
- Spielstand unverändert (neue Missions-IDs A1–A8, R11, Teil „Rohrpostkapsel“).
