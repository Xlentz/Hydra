# Testprotokoll V2.49.0 – Story-Karte (19.12.2026)

| Prüfung | Ergebnis |
|---|---|
| `npm test` (Node-Tests, Levelcheck, Build aktuell) | bestanden |
| Browser-Test `tests/e2e_ui.py index.html` (Chromium, 390 × 844) | 156 PASS, 0 FAIL; neu: Story-Karte (Bild geladen, neun Orte, Zustände, künftige Akte ohne Namen), Orte ≥ 44 px |
| Update-Test `tests/e2e_update.py` | bestanden |
| `tools/celebrate-play.cjs` (Feier Kapitel 1, 13, Ende Akt I und II) | bestanden, keine Fehler |
| `tools/story-audit.cjs` (alle Story-Missionen) | 0 Auffälligkeiten, keine Konsolenfehler |
| Einzeldatei `Hydra-Logic_V2.49.0_Standalone.html` | Karte und Kachelbild sichtbar (Bild als data:-URI eingebettet, einmal) |

## Messwerte
- Bild `assets/story-karte.webp`: 780 × 1040 px, 89 KB. Einzeldatei 1,17 MB (vorher 1,04 MB).
- Story-Übersicht bei 390 × 844: Karte 374 × 498 px (gemessen, neuer Spielstand), Knopf zur nächsten Mission ohne Scrollen sichtbar (Unterkante 648 px).
- Orte auf der Karte: 46 × 46 px (erster Lauf mit 44 px ergab 43,99 px wegen Subpixel-Versatz → auf 46 px erhöht).
- Startbildschirm: weiterhin ohne Scrollen.

## Erster Lauf
- 2 FAIL, beide durch den Test bzw. die Größe: Test erwartete noch die gezeichnete Skyline (`.hs-skyline`, jetzt `.hs-map`);
  Orte 43,99 px statt 44 px. Beides korrigiert, zweiter Lauf ohne Fehler.

## Nicht geprüft
- Echtes iPhone und Safari, installierte App (Offline-Speicher des Bilds nur im Chromium-Test).
