# Hydra-Logic V2.35.1 – Fehlerkorrektur Aufgabe-Knopf, Story-Qualitätsprüfung

## Fehler behoben
- **Aufgabe-Knopf (ⓘ):** Jedes Antippen erzeugte seit V2.18.0 einen JavaScript-Fehler (in Einsätzen und Story).
  Die Aufgabe klappte trotzdem auf und zu, aber die Beschriftung für Bildschirmleser wechselte nicht. Gefunden
  durch die neue Zufallsbedienung; neuer Test im Oberflächentest.

## Story
- Zwei Texte an die Lösung angepasst: B3 (Beschreibung), H2 (Hinweis 1).
- Qualitätsprüfung von Akt I ohne Durchspielen: `docs/STORY-QUALITAET.md` (Einordnung gegen die Einsätze,
  Hinweise gegen die Lösung, Darstellung, Zufallsbedienung).

## Werkzeuge
- `tools/story-qa.cjs` (`npm run storyqa`): ordnet jede Story-Mission nach Suchaufwand in die Stufen der Einsätze
  ein und prüft die eindeutige Lösung; `--facts` zeigt Hinweise neben den Wegen der Lösung.

## Entscheidungen festgehalten (16.12.2026)
- Story-Karte auf dem Startbildschirm: ja. XP-Abzug beim Story-Zurücksetzen: ja. Werkstatt bleibt ein Rätsel.
  Damit ist die Einbindung der Story in die App freigegeben (`docs/STORY-INTEGRATION.md`).
