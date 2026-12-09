# Roadmap und offene Punkte (Stand V2.7.2)

## Empfohlene Reihenfolge
1. **Redesign der übrigen Bildschirme** im freigegebenen Stil „Technische Leitwarte“: Start, Missionsübersicht (Kapitel), Profil, Einstellungen, Dialoge (Sieg, Hinweis, Bestätigung). Vorlage ist der Spielbildschirm (`gs-*`-Klassen).
2. **Kapitel 3 (Level 21–40)** als neues Paket `levels/pack-03-*.json`, mit dem Solver entworfen, 1–3 Lösungen je Level, abschließend Abnahme durch den Projektinhaber auf dem iPhone. Danach kapitelweise weiter bis höchstens 200 Level.

## Weitere offene Punkte
- **Feldgröße:** 9-spaltige Level (19, 20) haben bei 390 px Breite etwa 39 px große Felder (< 44 px). Neue Level möglichst mit höchstens 8 Spalten.
- **Level 20** hat laut Solver eine zweite Lösung mit 14 statt 16 Teilen: Die Weiche steht dabei direkt an der östlichen Senke, der Nordabgang führt über den Bogen zur oberen Senke (Levelcheck-Warnung). Entscheiden, ob das so gewollt ist oder das Level angepasst wird (dann `boardVersion` erhöhen).
- **Level 16** hat 16 Lösungen (Levelcheck-Warnung); die Hinweise sind bewusst allgemein gehalten. Optional neu gestalten.
- **Direktaufruf** eines Levels für Tests (z. B. `index.html?level=25`) – angeregt, noch nicht umgesetzt.
- **Mechaniken für spätere Kapitel** sammeln, bevor Kapitel 4+ entstehen (Vorschläge erst mit dem Projektinhaber abstimmen).
- **Continuous Integration:** `.github/workflows/test.yml` führt `npm test` aus. Die Playwright-Tests laufen dort noch nicht; sie sind lokal mit `npm run test:e2e` und `npm run test:update` ausführbar.
- **Hosting/Deployment:** Wo die Online-Version liegt, ist im Repository nicht dokumentiert. Bei Umstellung auf automatisches Deployment muss `version.json` weiterhin als letzte Datei veröffentlicht werden.

## Nicht geprüft (bekannte Testlücken)
- Echtes iPhone mit Safari/WebKit als installierte PWA (alle Browser-Tests liefen in Chromium mit iPhone-Emulation)
- Cache-Verhalten des tatsächlichen Webhosters
- Haptik und Sound

## Erledigt (Auszug)
- V2.5.1–2.5.3: Audit-Korrekturen (Level 10 ohne Splitter lösbar, Import-Datenverlust, wirkungslose Sterne, Hinweise, XP-Kurve, Portale)
- V2.6.0: Level-Pakete, Kapitelansicht, Levelcheck, Solver, feste Portale
- V2.6.1: Level 18 mit festem Portalpaar, neue Portal-Grafik
- V2.7.0: Spielbildschirm „Technische Leitwarte“
- V2.7.1: automatische Updates der installierten App
- V2.7.2: Weiche frei platzierbar (Level 8 und 20)
- Nach V2.7.2: Solver zählt auch Level mit Weiche und Splitter (Level 8: 1, Level 10: 1, Level 20: 2 Lösungen); Test `tests/solver.test.cjs`

Details je Version: `docs/changelog/`.
