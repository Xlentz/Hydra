# Hydra-Logic V2.21.0 – Weichenlogik entfernt

Roadmap-Punkt „Weichenlogik entfernen“, freigegeben durch den Projektinhaber (14.12.2026).
Die Weiche wird seit V2.19.0 von keinem Level mehr benutzt; jetzt ist sie auch aus dem Code entfernt.
Für Spieler ändert sich nichts Sichtbares.

## Entfernt
- **Engine** (`src/engine.js`): Bauteil `switch`, `findSwitch`, Weichenprüfung (`switchChallenge`, Phasen, `phaseBranch`,
  `requiredTarget`). `switchDirections` heißt jetzt `splitterDirections` und wird vom Splitter genutzt.
  `validateLevel` lehnt Level mit Weiche oder Weichenprüfung ab („Die Weiche wird nicht mehr unterstützt.“).
- **Oberfläche** (`src/app.js`, `styles.css`): Weichen-Ziele, Umschalten per Antippen, Phasenanzeige, Weichengrafik,
  Prüfstatus „Weichenweg“. Der Splitter zeigt seine drei Pfeile wie bisher.
- **Werkzeuge:** Solver und Generator ohne Weiche (der Generator erzeugt für dieselben Vorgaben weiterhin dieselben Level,
  geprüft an Level 215 und 216); Levelcheck, Kennzahl und Textbausteine ohne Weiche.
  `tools/weiche-zu-splitter.cjs` (einmalige Umstellung V2.19.0) gelöscht.
  `intro.cjs apply` und `campaign.cjs write` sind stillgelegt, `expansion.cjs apply` schreibt nur noch Kapitel ab 12:
  Sie hätten veröffentlichte, inzwischen umgestellte Level mit alten Weichen-Fassungen überschrieben.
- **Tests:** Fixture `tests/fixtures/weiche-levels.json` gelöscht; Weichentests durch Splitter-Tests (Level 8) und
  Prüfungen ersetzt, dass Katalog, Levelprüfung, Simulation und Solver die Weiche ablehnen.

## Spielstand
- Unverändert. Laden und Import entfernen weiterhin alte Einträge `board` und `switchVerifiedBranches`.

## Umfang
- `src/engine.js` 22,3 → 17,9 KB, `src/app.js` 63,5 → 59,8 KB.
