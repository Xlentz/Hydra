# Hydra-Logic V2.5.1 – Audit-Korrekturen

## Schwerwiegende Fehler behoben
- **Level 10** war ohne Splitter lösbar. Die Engine verlangt jetzt, dass alle Senken einer Quelle versorgt werden.
- **Import** setzte Level 7 und 8 zurück (fehlende `boardVersion`). Import übernimmt `boardVersion` und `switchVerifiedBranches`.
- **Sterne** waren immer 3 (Par = Inventar). Neue Wertung nach Hinweisen und Fehlversuchen, im Siegdialog erklärt.
- **Grafik:** Die ausgelieferte App lud nicht die freigegebenen Rohr-Styles (schwarze Keile an Bögen, fehlende Glanzkanten). `styles.css` wird jetzt eingebunden und ist die einzige CSS-Quelle.

## Kleine Fehler behoben
- Auto-Ausrichtung von Weiche/Splitter richtet den Eingang zum speisenden Nachbarn aus.
- Fehlende Weiche zeigt „Die Weiche fehlt …“ statt einer irreführenden Meldung.
- Portale: Paare sind nummeriert und farbig; Rückmeldung beim Setzen; alte Zeitstempel-IDs werden normalisiert.
- Portalpaar kann nicht mehr von zwei Farben gemeinsam genutzt werden.
- `simulate()` stürzt bei Leveln ohne Quelle/Senke nicht mehr ab; `validateLevel` meldet es.
- Service Worker wird registriert (nur über http/https), Network-first-Strategie, Cache-Version = Paketversion.
- Textfehler im Einstellungs-Fuß („V2.0“), toter Manifest-Link in der Standalone-Datei, Standalone-Icon eingebettet.

## Inhalte
- Level 11, 12, 13, 15, 16, 17: echte Beschreibungen und abgestufte Hinweise statt Platzhaltern.
- Koordinatenangaben in Hinweisen (Level 2, 3, 6, 14, 19, 20) durch relative Beschreibungen ersetzt; falscher Hinweis in Level 19 und ungenauer in Level 14 korrigiert.
- Zielbeschriftungen in Level 10, 19, 20 gekürzt (passen ins Feld).
- XP-Kurve streng ansteigend (Gesamt 10 700 XP, bereits erspielte XP bleiben erhalten).

## Bedienung / Barrierefreiheit
- Drehen-Button 44×44 px, Auto-Button 40 px hoch, Schriften mind. 11 px, mehr Platz für das Spielfeld (Felder bei 390 px: min. 35,9 px, in 6 statt 12 von 20 Leveln unter 44 px).
- Dialoge: Fokus, Escape, ARIA-Rollen des Spielfelds korrigiert.
- Abschluss-Dialog nach Level 20, Rangtitel im Profil.
- iOS: `apple-touch-icon` und Web-App-Meta-Tags.

## Entwicklung
- `tools/build.cjs` erzeugt Standalone und Level-JSONs; `npm test` prüft Aktualität.
- Neue Tests: `tests/regression.test.cjs`, optional `tests/e2e_ui.py`.
