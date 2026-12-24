# Testprotokoll V2.73.0

App-Stand `63eefbe` (Build `b69e92b166`). Umgebung: Linux-Container, Node 22, Chromium (Playwright); auf GitHub zusätzlich WebKit.
Nicht geprüft: echtes iPhone, installierte App, Spielgefühl und empfundene Schwierigkeit.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (24 Teile) | grün |
| Kapitel 30 per Antippen (`tools/phase-play.cjs --story 30`), beide HL-7-Entscheidungen, einmal mit breiterer Ersatzschrift | je 6 von 6, Störfälle und Phasen mit genau dem Ziel, Feier „Akt V abgeschlossen“, Höhe 844/844, keine Konsolenfehler |
| Alle Kapitel 1–29 und die Prototypen Störfall, Rohrpost, Umspanner, Nachwachsen per Antippen | alle gelöst, 0 FAIL |
| `tests/e2e_ui.py`, App und Einzeldatei | je 194 PASS, 0 FAIL (zwei neue Prüfungen zu Kapitel 30 und zum Ende von Akt V) |
| `tests/e2e_robust.py`, `tests/e2e_update.py` | 20 und 15 PASS |
| `story-audit` in drei Teilen, mit Ersatzschrift | 0 Auffälligkeiten |
| Logbuch | 50 PASS, L29 nur bei „HL-7 isoliert“ |
| Generatoren: Kapitel 19–30 neu erzeugt | unverändert |

**Kapitel 30:** Ziele TF2 4, TF3 11 und 10, TF5 8, TF6 10 und 7 Eingriffe. Suchaufwand (`tools/story-qa.cjs`, bei Phasen die letzte, je genau
eine Lösung): TF1 218.000, TF2 93.000, TF3 159.000, TF4 249.000, TF5 70.000 (Schwer); TF6 1,0 Mio. (Experte).

- Hinweise gegen die Lagepläne gelesen, Screenshots von Start, Lösung, 3D-Ansicht und Akt-Feier angesehen.
