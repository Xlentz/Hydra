# Hydra-Logic V2.55.0 – Prototyp „Nachwachsen“ (Akt IV „Zwei Köpfe“)

Grundlage: `docs/STORY-AKT4-PLAN.md` (Plan am 22.12.2026 freigegeben: Nachschub je Phase, Vorschau nur „Phase 1/2“,
ab Phase 2 Eingriffsziel wie beim Störfall, zuerst Prototyp).

- **Neue Mechanik „Nachwachsen“** als Prototyp, nur über `index.html?phasen` (ohne Spielstand, keine XP):
  - Eine Mission hat 2–3 Phasen. Ist das Netz einer Phase geschlossen, erscheint „Nachgewachsen“: neue Quelle(n) mit Senke(n),
    Nachschub an Bauteilen und das Ziel für die nächste Phase.
  - Das gebaute Netz bleibt stehen. Ab Phase 2 zählt jedes geänderte Feld als Eingriff (Zähler wie beim Störfall); neue
    Quellen und Senken pulsieren. „Neu starten“ heißt dort „Phase neu beginnen“ und setzt auf das Netz zu Beginn der Phase zurück.
  - Abschluss zeigt je Phase Eingriffe und Ziel.
  - Handbuch-Eintrag „Nachwachsen“ auf der Prototyp-Übersicht, Kurzerklärung beim ersten Start.
- **Fünf Übungen:** N1 „Erster Trieb“ (Ziel 4), N2 „Platz machen“ (Nachschub nur Bögen, Cyan muss Geraden abgeben, Ziel 8),
  N3 „Zwei für einen“ (zwei Quellen auf einmal, Ziel 11), N4 „Nachwuchs im Keller“ (zwei Etagen, Ziel 10),
  N5 „Wachstumsschub“ (drei Phasen, Ziele 8 und 7).
- **Generator** `tools/phasegen.cjs` (erzeugt das Brett der letzten Phase, wählt rückwärts die Netze der früheren Phasen,
  prüft vorwärts Eindeutigkeit und Ziel je Phase), Quelle `tools/story-src/phasen-proto.json`, Daten `levels/proto-phasen.json`.
- **Tests:** `tests/phase.test.cjs` und `phasegen write --check` in `npm test`; Browser-Durchlauf `npm run test:phases`
  (`tools/phase-play.cjs`); `tests/e2e_ui.py` prüft Übersicht, Erklärung und Phase 1.
- Spielstand, Einsätze und Story unverändert.
