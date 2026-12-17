# CLAUDE.md – Projektanleitung Hydra-Logic

Diese Datei richtet sich an Claude (Claude Code) und an alle, die am Projekt weiterarbeiten.

## Zusammenarbeit
- Projektsprache ist **Deutsch**: Antworten, Spieltexte, Commit-Nachrichten, Dokumentation.
- Am Ende jeder Antwort steht eine **Empfehlung für den nächsten Schritt**.
- Nur gesicherte Aussagen; Geprüftes und Annahmen klar trennen. Was nicht getestet wurde (z. B. echtes iPhone/Safari), ausdrücklich so benennen.
- Zielgerät ist das **iPhone** (Hochformat, 390 × 844 px als Referenz). Die App läuft als installierte PWA und als Online-Version.

## Was ist Hydra-Logic?
Ein Rohr-Puzzle über gerichtete Energieflüsse. Quellen senden Strom in eine Richtung, der Spieler legt Bauteile aus einem begrenzten Level-Inventar, bis jede Quelle ihre gleichfarbigen Senken erreicht. Reines HTML/CSS/JavaScript, **keine externen Bibliotheken, keine Build-Abhängigkeiten** außer Node.js für Build und Tests.

Stand: **V2.40.0**, 256 Level in 13 Kapiteln und 4 Stufen (Level 26–256 generiert); Story: Akt I (Kapitel 1–6) und Akt II Kapitel 7. Weitere Level kommen als Erweiterungen ans Ende einer Stufe (siehe `docs/ROADMAP.md`).

## Befehle
| Befehl | Zweck |
|---|---|
| `npm run build` | Erzeugt alle abgeleiteten Dateien (siehe unten). Nach **jeder** Änderung an Quellen oder Leveln ausführen. |
| `npm test` | Alle Node-Tests, Levelcheck und Build-Aktualitätsprüfung. Muss vor jedem Commit grün sein. |
| `npm run levelcheck` | Prüft jedes Level ausführlich (Daten, Referenzlösung, Inventar, Texte, XP, Lösungsanzahl per Solver). |
| `npm run test:e2e` | Browser-Test im iPhone-Viewport (Python + Playwright + Chromium). |
| `npm run test:update` | Update-Ablauf der installierten App über lokalen Webserver mit Service Worker. |
| `npm run test:play` | Browser-Test: jedes Level vom leeren Brett aus per Antippen lösen (Bauteil wählen, Feld antippen, drehen). |
| `npm run test:story` | Story-Kapitel im Browser per Antippen lösen (Node-Playwright, nicht in der CI; `node tools/story-play.cjs 4 5` nur einzelne Kapitel, `--shots <Ordner>` für Screenshots). |
| `npm run test:fault` | Prototyp Störfall im Browser per Antippen mit der kleinsten Zahl an Eingriffen lösen (Node-Playwright, nicht in der CI, `--shots <Ordner>`; seit V2.40.0 `node tools/fault-play.cjs --story 7 [--choice isolate]` für Story-Kapitel mit Störfällen). |
| `npm run storyqa` | Story-Qualitätsprüfung ohne Durchspielen: Suchaufwand je Mission, Einordnung in die Stufen der Einsätze, eindeutige Lösung; mit `node tools/story-qa.cjs --facts` zusätzlich Hinweise neben den Wegen der Lösung. |

## Dateien
**Quellen (von Hand bearbeiten):**
- `index.html` – Gerüst, Meta-Tags (Versionsmarken `?v=` werden vom Build gesetzt)
- `styles.css` – einzige CSS-Quelle
- `src/engine.js` – Spiellogik ohne DOM (`window.HydraEngine`): `PIECES`, `DIR`, `validateLevel`, `simulate`, `simulateLayers` (Prototyp Ebenen: Gerade, Bogen, Schacht, seit V2.27.0 Splitter, seit V2.28.0 Kreuzung, seit V2.29.0 Ventil und Messpunkt), `suggestPlacement`, `solutionMap`, `withFixed`, `splitterDirections`
- `src/app.js` – Oberfläche (eine IIFE, Rendering über Template-Strings; Ansichten `home`, `levels`, `game`, `profile`, `settings`, seit V2.23.0 `handbook`, seit V2.26.0 `story` (seit V2.36.0 fester Teil der App: Story-Karte auf dem Startbildschirm, Fortschritt im Spielstand unter `story`, XP zählen zum Rang; seit V2.40.0 Akte: Auswahl in der Story-Übersicht, `STORY_ACTS`/`actDone`, Akt II öffnet nach Akt I + Entscheidung 1, Kapitel-Felder `act`/`actTitle`/`actPlan`/`recap`, Missions-`variants` je HL-7-Entscheidung, Story-Störfälle mit `prebuilt`/`fault`; der frühere eigene Schlüssel `hydra-logic-story-proto` wird beim Laden übernommen und gelöscht, siehe `storyMigrate`); Kurzerklärung beim ersten Auftreten eines Bauteils über `maybeShowIntro`, in Browser-Tests mit `window.HYDRA_NO_INTRO=true` abschaltbar; Ebenen-Bretter (seit V2.24.0; der Prototyp-Link `?ebenen` entfiel mit V2.36.0, seine Übungslevel liegen als Prüffälle in `tools/layers-proto.cjs`; seit V2.25.0 eigene Logik `Engine.simulateLayers`, Feldnummer `(z*rows+y)*cols+x`, Schachtregel A: jedes Schachtende hat einen drehbaren Anschluss; in der Bauteilleiste heißt der Schacht intern `portal`, Inventar = 2 Enden je Schacht). Achtung: Die lokale Variable `history` ist der Rückgängig-Verlauf – Browser-History immer als `window.history` ansprechen. Direktaufruf `index.html?level=N`, Story-Übersicht `index.html?story`.
- `levels/pack-NN-name.json` – Level-Pakete, ein Kapitel (Thema) pro Datei
- `levels/tiers.json` – Stufen und Reihenfolge in der Missionsübersicht
- `levels/story-NN-name.json` – Story-Kapitel (Prototyp seit V2.26.0, Kapitel 2 seit V2.27.0, Kapitel 3 seit V2.28.0, Kapitel 4 seit V2.29.0, Kapitel 5 seit V2.30.0, Kapitel 6 seit V2.31.0, `index.html?story`; seit V2.33.0 = Akt I der Rahmenhandlung `docs/STORY-GESAMTBILD.md` mit `logbook` (versteckter Eintrag hinter einer Wand) und `decision` (Entscheidung, gespeichert unter `choices`); Konzept `docs/STORY-KAMPAGNE.md`, Format in `docs/LEVEL-AUTHORING.md`)
- `tools/story-src/stoerfall-proto.json` – Prototyp Störfall (Akt II, seit V2.37.0): Specs und Texte; daraus erzeugt `tools/storybuild.cjs` die Datei `levels/proto-stoerfall.json` (Build → `window.HydraFaultProto`, Ansicht `fault`, nur über `index.html?stoerfall`, ohne Spielstand). Felder `prebuilt` (altes Netz, frei veränderbar, zählt zum Inventar), `fault:{type:"bruch"|"abnehmer",minChanges}`, Wand mit `crack`, Senke mit `isNew`
- `sw.js`, `manifest.json`, `assets/` (App-Icons, `hydra-logo.svg`; Quelldateien des Logos in `docs/icon/`)

**Generiert (nie von Hand ändern, `npm run build`):**
- `src/levels.js` – Level-Bundle aus `levels/*.json` (`window.HydraLevels`, `window.HydraChapters`, `window.HydraTiers`, `window.HydraStory`)
- `src/build-info.js`, `version.json` – Build-Kennung (Hash über alle ausgelieferten Dateien)
- Versionsmarken in `index.html`
- `Hydra-Logic_V<Version>_Standalone.html` – Einzeldatei mit allem eingebettet

**Werkzeuge:** `tools/build.cjs`, `tools/levelcheck.cjs`, `tools/levelgen.cjs` (älterer Zufallsgenerator, nur Splitter), `tools/levelgen2.cjs` (konstruktiver Generator: baut erst die Lösung, dann Hindernisse bis zur Eindeutigkeit; Splitter, feste Portale, Kreuzungen, Messpunkte, Ventile), `tools/campaign.cjs` (Kampagnenplan Level 26–150, erzeugt Level und Entwurfstexte; `write` nicht mehr ausführen, siehe LEVEL-AUTHORING), `tools/intro.cjs` (Einführungslevel), `tools/difficulty.cjs` (Schwierigkeits-Kennzahl), `tools/tiers.cjs` (Stufen zuordnen, neue Level anhängen, difficulty/xp synchronisieren), `tools/expansion.cjs` (Erweiterungen: neue Level für bestimmte Stufen erzeugen und anhängen), `tools/layers-proto.cjs` (Übungslevel des früheren Ebenen-Prototyps, Prüffälle), `tools/layersolve.cjs` (Lösungszähler für Ebenen-Level mit Schacht nach Regel A, Splitter, Kreuzung, Ventil und Messpunkt, Prototyp), `tools/storybuild.cjs` (seit V2.32.0: erzeugt `levels/story-NN-*.json` aus `tools/story-src/kapitel-N.json`, seit V2.34.0 auch Kapitel 1 – Texte, Generator-Seeds, Werkstatt-Level; Story-Level nur so ändern, dann `npm run build`; `npm run storycheck` prüft die Übereinstimmung, läuft in der CI), `tools/faultgen.cjs` (seit V2.37.0: Störfall aus einem Ebenen-Level erzeugen, altes Netz und kleinste Zahl an Eingriffen), `tools/fault-play.cjs` (Störfälle per Antippen lösen), `tools/story-qa.cjs` (seit V2.35.1: Story einordnen und Hinweise gegen die Lösung prüfen, Bericht `docs/STORY-QUALITAET.md`), `tools/layergen.cjs` (Generator für Ebenen-Level; `splitters`, `crosses`, `valves`, `checkpoints` je Farbe; Achtung: neue Spec-Felder dürfen den Zufallsstrom bei fehlender Angabe nicht verändern, sonst ändern sich gespeicherte Seeds), `tools/solver.cjs` (zählt Lösungen inkl. Splitter, feste Portale, Kreuzung, Messpunkt, Ventil; nicht: vom Spieler gesetzte Portale)
**Tests:** `tests/*.test.cjs` (Node), `tests/e2e_ui.py`, `tests/e2e_update.py`, `tests/e2e_play.py` (Playwright). GitHub Actions (`.github/workflows/test.yml`) führt bei jedem Push `npm test` und die Browser-Tests aus (etwa 28 Minuten; alle Level per Antippen nur bei manuellem Start).
**Doku:** `docs/LEVEL-AUTHORING.md` (Levelformat), `docs/ROADMAP.md` (offene Punkte), `docs/KONZEPTE-ERWEITERUNG.md` (Konzepte für Spielmodi, Entwurf), `docs/changelog/`, `docs/testprotokolle/`

## Spielregeln und Datenmodell (Kurzfassung)
- Koordinaten `x` von links, `y` von oben, ab 0. Richtungen: 0 = Nord, 1 = Ost, 2 = Süd, 3 = West. `rotation` in 90°-Schritten im Uhrzeigersinn.
- Bauteile: Gerade, Bogen, Splitter (beide Ausgänge gleichzeitig), Kreuzung (seit V2.19.0: zwei getrennte Durchgänge Nord–Süd und West–Ost, je eine Leitung), Portal (Paar; Austritt in Eintrittsrichtung). Level können **feste Portale** (`fixedPortals`) **Messpunkte** (`checkpoints`, seit V2.19.0: freies Feld, das die Leitung seiner Kennung durchlaufen muss) und **Ventile** (`valves`, seit V2.22.0: festes Feld, nur die Leitung seiner Kennung darf hindurch, nur in Pfeilrichtung `dir`; seit V2.23.0 Pflicht: die Leitung muss hindurch) enthalten.
- Weiche: seit V2.19.0 in keinem Level mehr (alle 48 Weichenlevel auf Splitter umgestellt), seit V2.21.0 vollständig aus Engine, Oberfläche, Solver, Generator und Tests entfernt. `validateLevel` und der Solver lehnen Level mit Weiche ab.
- Jede Quelle muss **alle** Senken mit ihrer Kennung erreichen. Zwei Farben dürfen kein Rohr und kein Portal teilen – Ausnahme: die beiden Durchgänge einer Kreuzung.
- Sterne: 3 ohne Hinweis und mit höchstens 3 Fehlversuchen; je ein Stern Abzug für Hinweis bzw. mehr Fehlversuche.
- **Stufen** (seit V2.12.0, `levels/tiers.json`): Einfach, Mittel, Schwer, Experte. In jeder Stufe wird Mission für Mission freigeschaltet, die nächste Stufe nach 10 gelösten Missionen der vorherigen. Angezeigt wird „Stufe Position“ (z. B. „Mittel 7“), gespeichert wird weiter nach Level-ID. Einstellung „Alle Missionen freischalten“ hebt die Sperren auf.
- Spielstand in `localStorage` unter `hydra-logic-v2-save`: `{version:2, xp, levels:{<id>:{completed, stars, bestPieces, boardVersion?}}, settings:{reducedMotion, sound, autoConnect, unlockAll}, story:{done:{<Missions-ID>:<1–3; seit V2.38.0 ohne Sterne: 1 = bestanden, 2 = Störfall-Ziel erreicht>}, logbook?, choices?, hint?, hints?, endings?, eggs?}}` (`story` seit V2.36.0, beim Laden und Import mit `storyClean` bereinigt; `hints` seit V2.39.0 = Funkreserve: je Mission Zahl der freigeschalteten Hinweise, Reserve = 3 + Logbuch-Funde + Werkstatt + Störfall-Ziele (+2 bei HL-7 neu gestartet, seit V2.40.0) − Verbrauch, berechnet in `radioInfo`; `hint.radio` = Erklärung der Funkreserve gesehen, seit V2.39.1). `xp` enthält die Story-XP (Kapitel 1–2 100, 3–4 200, 5 400, 6 800, 7–8 200, 9–10 300, 11 400, 12 800, Werkstatt 100 je Mission, nur beim ersten Lösen); Story-Zurücksetzen zieht sie ab, „Fortschritt der Einsätze zurücksetzen“ lässt Story und Einstellungen stehen. Export/Import in den Einstellungen.
- **Bretter werden nicht gespeichert** (seit V2.15.1): Jede Mission beginnt leer, auch nach dem Verlassen oder einem Sieg (sonst ließen sich mit Hinweisen gelöste Level sofort für 3 Sterne wiederholen). Alte Bretter (`board`, `switchVerifiedBranches`) entfernen Laden und Import. `boardVersion` hat damit keine Wirkung mehr; bei geänderten Leveln trotzdem erhöhen (schadet nicht, dokumentiert die Änderung).

## Verbindliche Regeln
1. **Spielstände nie brechen.** Änderungen am Speicherformat brauchen eine Migration und einen Test.
2. **Level-IDs** laufen lückenlos ab 1; veröffentlichte Level nicht umnummerieren. XP und Schwierigkeit folgen der Stufe (`tools/tiers.cjs sync`). Neue Level nur **ans Ende** einer Stufe (`tools/tiers.cjs add`).
3. Neue Level: Format und Textregeln in `docs/LEVEL-AUTHORING.md`. Keine Koordinaten in Hinweisen, keine Platzhalter, höchstens 9 Spalten (besser 8, damit Felder ≥ 44 px bleiben). Mit dem Solver entwerfen; Ziel 1–3 Lösungen.
4. **Offline und Einzeldatei bleiben lauffähig:** keine CDN-Bibliotheken, keine externen Schriften, keine Netzabhängigkeit zur Laufzeit.
5. **Veröffentlichung:** Online-Version = **GitHub Pages aus `main`**. Ablauf: `npm run build`, `npm test` grün, Stand nach `main` bringen (nur mit Zustimmung des Projektinhabers). Bei Upload von Hand auf einen anderen Server: **`version.json` zuletzt**. Die installierte App erkennt neue Build-Kennungen und lädt selbst neu (beim Start, bei Rückkehr in die App, bei wieder vorhandenem Netz, alle 15 Minuten; während einer Mission erst beim Verlassen).
6. **Versionierung:** Version in `package.json` anheben, dann `npm run build`. Die Versionsnummer steht außerdem in `manifest.json`, `sw.js` (Cache-Name), `README.md` und einigen Testausgaben. Je Version ein Eintrag in `docs/changelog/` und ein Testprotokoll in `docs/testprotokolle/`.
7. **Design „Technische Leitwarte“** (freigegeben, V2.7.0): Spielbildschirm ohne Scrollen bei 390 × 844 px und in der installierten App (seit V2.18.0 kompakt: Ziele, Auto und Aufgabe in einer Zeile, Meldung höchstens zwei Zeilen; 8 × 8-Felder ≥ 44 px), Touch-Ziele ≥ 44 px, Leitungsfarben Cyan `#19e5ff`, Violett `#b28aff`, Orange `#ffbd59`; Portalpaar-Farben unterscheiden sich davon. Seit V2.17.0 alle Bildschirme in diesem Stil: Spielbildschirm `gs-*`, Start `hs-*`, Unterseiten `ps-*` (gemeinsame Kopfzeile `pageHead()` in `src/app.js`), Dialoge über `.modal-card`. Neue Bildschirme im selben Stil.
8. Nach Änderungen an der Oberfläche den Browser-Test ausführen und Screenshots ansehen; Messwerte (Höhe, Feldgröße) im Testprotokoll festhalten.
