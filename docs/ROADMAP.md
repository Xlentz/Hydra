# Roadmap und offene Punkte (Stand V2.7.5)

## Empfohlene Reihenfolge
1. **Redesign der übrigen Bildschirme** im freigegebenen Stil „Technische Leitwarte“: Start, Missionsübersicht (Kapitel), Profil, Einstellungen, Dialoge (Sieg, Hinweis, Bestätigung). Vorlage ist der Spielbildschirm (`gs-*`-Klassen).
2. **Kapitel 3 (Level 21–40)** als neues Paket `levels/pack-03-*.json`, mit dem Solver entworfen, 1–3 Lösungen je Level, abschließend Abnahme durch den Projektinhaber auf dem iPhone. Danach kapitelweise weiter bis höchstens 200 Level.

## Weitere offene Punkte
- **Feldgröße:** 9-spaltige Level (19, 20) haben bei 390 px Breite etwa 39 px große Felder (< 44 px). Neue Level möglichst mit höchstens 8 Spalten.
- **Level 16** hat 16 Lösungen (Levelcheck-Warnung); die Hinweise sind bewusst allgemein gehalten. Optional neu gestalten.
- **Mechaniken für spätere Kapitel** sammeln, bevor Kapitel 4+ entstehen (Vorschläge erst mit dem Projektinhaber abstimmen).
- **Continuous Integration:** `.github/workflows/test.yml` führt `npm test` aus. Die Playwright-Tests laufen dort noch nicht; sie sind lokal mit `npm run test:e2e` und `npm run test:update` ausführbar.

## Nicht geprüft (bekannte Testlücken)
- Echtes iPhone mit Safari/WebKit als installierte PWA (alle Browser-Tests liefen in Chromium mit iPhone-Emulation)
- Cache-Verhalten des tatsächlichen Webhosters
- Haptik und Sound
- Sichere Bereiche (Notch, Home-Leiste): In der Chromium-Emulation sind `env(safe-area-inset-*)` 0. Auf dem iPhone kommen oben und unten Abstände hinzu; ob der Spielbildschirm dort bei großen Brettern scrollt, ist nur auf dem Gerät prüfbar.

## Erledigt (Auszug)
- V2.5.1–2.5.3: Audit-Korrekturen (Level 10 ohne Splitter lösbar, Import-Datenverlust, wirkungslose Sterne, Hinweise, XP-Kurve, Portale)
- V2.6.0: Level-Pakete, Kapitelansicht, Levelcheck, Solver, feste Portale
- V2.6.1: Level 18 mit festem Portalpaar, neue Portal-Grafik
- V2.7.0: Spielbildschirm „Technische Leitwarte“
- V2.7.1: automatische Updates der installierten App
- V2.7.2: Weiche frei platzierbar (Level 8 und 20)
- V2.7.3: Solver zählt auch Level mit Weiche und Splitter; Level 20 auf die eindeutige 14-Teile-Lösung umgestellt
- V2.7.4: „Fortschritt zurücksetzen“ in den Einstellungen repariert
- V2.7.5: Direktaufruf `?level=N`, Bauteil-Beschriftung nicht mehr abgeschnitten, Spielbildschirm ohne Scrollen auch bei 7-/8-zeiligen Brettern, Veröffentlichung über GitHub Pages dokumentiert

Details je Version: `docs/changelog/`.
