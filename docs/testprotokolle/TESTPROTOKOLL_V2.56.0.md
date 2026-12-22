# Testprotokoll V2.56.0 (22.12.2026)

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (u. a. `tests/phase.test.cjs` mit 9 Story-Missionen, `tests/story-save.test.cjs` mit `story.phases`, IDs über alle Kapitel eindeutig) | grün |
| `node tools/phase-play.cjs --story 19` (HL-7 neu gestartet) | 9/9 per Antippen gelöst, jede Phase 2 mit genau dem Ziel (8–11 Eingriffe); Wiederbetreten mitten in Phase 2 setzt fort (Zähler 1/9, „Nachgewachsen“); „Phase neu beginnen“ → 0/9, Netz 7/7; Abschluss-Feier „Kapitel 19 abgeschlossen“; keine Konsolenfehler |
| `node tools/phase-play.cjs --story 19 --choice isolate` | 9/9, wie oben |
| `node tools/phase-play.cjs` (Prototyp) | 5/5 |
| `npm run test:logbook` | alle Einträge, neu L18 „Baugenehmigung Turm 7“ bei beiden Entscheidungen |
| `node tools/story-audit.cjs` (neu: Kopfzeile abgeschnitten) | 0 Auffälligkeiten |
| `tests/e2e_ui.py` mit `index.html` und mit der Einzeldatei | je 164 PASS, 0 FAIL (neu: Wiedereinstieg in Phase 2 aus dem Spielstand) |
| `tests/e2e_update.py` | 15 PASS |
| `node tools/fault-play.cjs --story 18` | 6/6 |
| `node tools/story-qa.cjs` | Kapitel 19: T1–T2 Einfach, T3–T8 Mittel (Suchaufwand der letzten Phase), Werkstatt Einfach; alle eindeutig |

Befunde während der Entwicklung:
- Missions-IDs W1–W8 des ersten Entwurfs gab es schon in Kapitel 15; dadurch galten die Missionen als gelöst und der Phasen-Zustand wurde verworfen. Umbenannt in T1–T8; Build und Test prüfen IDs jetzt über alle Kapitel.
- Kopfzeile „KAPITEL 19 · MISSION 4 · PH…“ abgeschnitten; im Spielkopf jetzt „MISSION 4 · PHASE 2/2“ (Fenster zeigen weiter das Kapitel). Gemessen für alle 9 Aufgaben in Phase 2: nicht abgeschnitten.
- `node tools/story-play.cjs 17` bricht bei der ersten Störfall-Mission ab (C3): Das Werkzeug löst nur Neubauten, Störfälle prüft `fault-play --story`. Unabhängig von dieser Version, nicht behoben.

Screenshots angesehen: Story-Übersicht Akt IV mit Karte und Rückblick, „Nachgewachsen“ (T1), Phase 2 über zwei Etagen (T4), Abschluss mit Phasen-Ergebnis (T8).
