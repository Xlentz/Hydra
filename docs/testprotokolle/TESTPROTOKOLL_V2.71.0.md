# Testprotokoll V2.71.0

App-Stand `de1a8f7` (Build `e130dcc2cc`). Umgebung: Linux-Container, Node 22, Chromium (Playwright); auf GitHub zusätzlich WebKit.
Nicht geprüft: echtes iPhone, installierte App, Spielgefühl und empfundene Schwierigkeit.

| Prüfung | Stand | Ergebnis |
|---|---|---|
| `npm test` (24 Teile) | `de1a8f7` | grün; Phasen-Datentest jetzt auch mit Umspannern |
| Kapitel 28 per Antippen (`tools/phase-play.cjs --story 28`), beide HL-7-Entscheidungen | `de1a8f7` | je 10 von 10, ab Phase 2 mit genau dem Ziel, Wiedereinstieg, Abschluss-Feier, Höhe 844/844, keine Konsolenfehler |
| Kapitel 19–24 und Prototyp Nachwachsen, mit breiterer Ersatzschrift (DejaVu Sans) | `de1a8f7` | alle gelöst, 0 FAIL |
| Kapitel 6, 8, 12, 16, 18, 26, 27, mit Ersatzschrift | `de1a8f7` | alle gelöst, 0 FAIL |
| `tests/e2e_ui.py`, App und Einzeldatei | `de1a8f7` | je 190 PASS, 0 FAIL (zwei neue Prüfungen zu Kapitel 28) |
| `tests/e2e_robust.py`, `tests/e2e_update.py` | `de1a8f7` | 20 und 15 PASS |
| `story-audit` in drei Teilen, mit Ersatzschrift | `de1a8f7` | 0 Auffälligkeiten |
| Übrige Story-Kapitel, Prototypen, Logbuch (46 PASS) | erster Stand von V2.71.0 | alle gelöst, 0 FAIL; danach auf GitHub erneut |
| Generatoren: Kapitel 19–27 und beide Prototypen neu erzeugt | `1b41892` | unverändert |
| Zielanzeige: 1.120 Messungen (alle Phasen, Störfälle, Umspanner-Missionen; 375, 390, 430 px; Inter und DejaVu Sans) | vor `6fdb108` | keine abgeschnitten |

**Kapitel 28:** Ziele TD1 6, TD2 7, TD3 9, R24 6, TD4 10, TD5 8, TD6 4 und 15, TD7 15, TD8 6 und 13, TD9 10 und 3 Eingriffe. Suchaufwand
(`tools/story-qa.cjs`, letzte Phase, je genau eine Lösung): R24 451 (Einfach); TD1 3.395, TD2 22.091, TD3 22.171, TD4 17.524 (Mittel); TD5 90.425,
TD6 76.828, TD7 56.607, TD8 143.649, TD9 402.735 (Schwer).

- Hinweise gegen die Lagepläne jeder Phase gelesen; einer beschrieb einen Weg falsch (TD3), korrigiert. Screenshots angesehen.
- **Abgeschnittene Zielanzeige** im Finale (Phase 3) nur auf dem Screenshot aufgefallen: `story-audit` öffnet nur Phase 1. `phase-play` prüft die
  Darstellung jetzt in jeder Phase.
- **GitHub-Lauf für `1b41892` rot:** Diese neue Prüfung fand in Kapitel 19 dieselbe Schwäche bei zweistelligem Zähler, dort mit breiterer Schrift.
  Die Anzeige misst sich seitdem selbst (`fitChips`).
- **GitHub-Lauf für `6fdb108` rot:** Die Meldung „Splitter eingesetzt …“ passte mit der breiteren Schrift nicht in zwei Zeilen; drei Meldungen gekürzt.
  Lokal lässt sich diese Schrift über eine eigene `fontconfig`-Datei ohne „Inter“ nachstellen.
