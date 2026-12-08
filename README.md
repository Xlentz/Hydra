# Hydra-Logic V2.7.0

Rohr-Puzzle über gerichtete Energieflüsse, 20 Level, lokal spielbar (iPhone-optimiert), ohne externe Bibliotheken.

## Starten
- `index.html` im Browser öffnen oder über einen lokalen/gehosteten Webserver ausliefern (dann ist der Service Worker aktiv und die App offline spielbar).
- `Hydra-Logic_V2.7.0_Standalone.html` ist eine einzelne Datei mit allem eingebettet.

## Entwicklung
- Quellen: `index.html`, `styles.css`, `src/engine.js`, `src/app.js` und die Level-Pakete in `levels/`.
- Generiert (nie von Hand ändern): `src/levels.js` und die Standalone-HTML – `npm run build`.
- `npm run levelcheck` prüft alle Level (Referenzlösung, Inventar, Texte, XP, Lösungsanzahl per Solver).
- Neue Level: siehe `docs/LEVEL-AUTHORING.md`.
- `npm test` führt alle Node-Tests aus und prüft, dass die abgeleiteten Dateien aktuell sind.
- Optional: `python3 tests/e2e_ui.py` (Playwright) spielt die App im emulierten iPhone-Viewport durch.

## Sternewertung (seit V2.5.1)
3 Sterne: ohne Hinweis und mit höchstens 3 Fehlversuchen gelöst. Ein genutzter Hinweis oder mehr als 3 Fehlversuche kostet je einen Stern (Minimum 1). Das Feld `par` in den Leveldaten ist nur noch die Teilezahl der Referenzlösung.
