# Hydra-Logic V2.7.2

Rohr-Puzzle über gerichtete Energieflüsse, 20 Level in 2 Kapiteln, iPhone-optimiert, als installierbare PWA und als Einzeldatei lauffähig, ohne externe Bibliotheken.

- **Projektanleitung für die Weiterentwicklung:** `CLAUDE.md`
- **Offene Punkte und Reihenfolge:** `docs/ROADMAP.md`
- **Neue Level anlegen:** `docs/LEVEL-AUTHORING.md`
- **Änderungen je Version:** `docs/changelog/`, Testprotokolle in `docs/testprotokolle/`

## Voraussetzungen
- Node.js ab Version 18 für Build und Tests (keine npm-Pakete nötig)
- Optional für Browser-Tests: Python 3 mit Playwright und Chromium (`pip install playwright && playwright install chromium`)

## Starten
- `index.html` im Browser öffnen oder über einen lokalen/gehosteten Webserver ausliefern (dann ist der Service Worker aktiv und die App offline spielbar).
- `Hydra-Logic_V2.7.2_Standalone.html` ist eine einzelne Datei mit allem eingebettet.

## Veröffentlichen (Online-Version und installierte App)
1. `npm run build` – erzeugt u. a. `index.html` mit Versionsmarken (`?v=<Build>`) und `version.json`.
2. Alle Dateien hochladen, **`version.json` zuletzt**. Sie signalisiert der installierten App, dass der neue Stand vollständig bereitliegt.
3. Die installierte App (PWA) prüft beim Start, bei jeder Rückkehr in die App, wenn wieder Netz da ist, und alle 15 Minuten, ob `version.json` eine neue Build-Kennung meldet. Dann lädt sie automatisch neu, während einer Mission erst beim Verlassen. Ohne Netz startet die zuletzt geladene Version.
4. In den Einstellungen stehen Version und Build-Kennung; dort gibt es auch „Nach Update suchen“.
5. Optional: `npm run test:update` prüft den kompletten Update-Ablauf über einen lokalen Webserver.

## Entwicklung
- Quellen: `index.html`, `styles.css`, `src/engine.js`, `src/app.js` und die Level-Pakete in `levels/`.
- Generiert (nie von Hand ändern): `src/levels.js`, `src/build-info.js`, `version.json`, die Versionsmarken in `index.html` und die Standalone-HTML – `npm run build`.
- `npm run levelcheck` prüft alle Level (Referenzlösung, Inventar, Texte, XP, Lösungsanzahl per Solver).
- Neue Level: siehe `docs/LEVEL-AUTHORING.md`.
- `npm test` führt alle Node-Tests aus und prüft, dass die abgeleiteten Dateien aktuell sind.
- Optional: `npm run test:e2e` (Playwright) spielt die App im emulierten iPhone-Viewport durch; `npm run test:update` prüft automatische Updates.
- GitHub Actions führt bei jedem Push `npm test` aus (`.github/workflows/test.yml`).

## Sternewertung (seit V2.5.1)
3 Sterne: ohne Hinweis und mit höchstens 3 Fehlversuchen gelöst. Ein genutzter Hinweis oder mehr als 3 Fehlversuche kostet je einen Stern (Minimum 1). Das Feld `par` in den Leveldaten ist nur noch die Teilezahl der Referenzlösung.
