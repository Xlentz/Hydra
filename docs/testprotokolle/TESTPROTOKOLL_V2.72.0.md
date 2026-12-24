# Testprotokoll V2.72.0

App-Stand `1921525` (Build `244914687c`). Umgebung: Linux-Container, Node 22, Chromium (Playwright); auf GitHub zusätzlich WebKit.
Nicht geprüft: echtes iPhone, installierte App, Spielgefühl und empfundene Schwierigkeit.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (24 Teile) | grün |
| Kapitel 29 per Antippen (`tools/phase-play.cjs --story 29`), beide HL-7-Entscheidungen, einmal mit breiterer Ersatzschrift | je 9 von 9, Störfälle und Phasen mit genau dem Ziel, Wiedereinstieg, Abschluss-Feier, Höhe 844/844, keine Konsolenfehler |
| Alle Kapitel 1–28 und die Prototypen Störfall, Rohrpost, Umspanner, Nachwachsen per Antippen | alle gelöst, 0 FAIL |
| `tests/e2e_ui.py`, App und Einzeldatei | je 192 PASS, 0 FAIL (zwei neue Prüfungen zu Kapitel 29) |
| `tests/e2e_robust.py`, `tests/e2e_update.py` | 20 und 15 PASS |
| `story-audit` in drei Teilen, mit Ersatzschrift | 0 Auffälligkeiten |
| Logbuch | 48 PASS |
| Generatoren: Kapitel 19–29 neu erzeugt | unverändert |
| Rohrpost und Umspanner zusammen: 1.412 Zufallsbretter, 4.586 Lösungen des Solvers in der Engine | keine Abweichung |

**Kapitel 29:** Ziele TE4 4, TE5 9 und 5, TE7 4, TE8 8 Eingriffe. Suchaufwand (`tools/story-qa.cjs`, bei Phasen die letzte, je genau eine Lösung):
R25 240 (Einfach); TE1 rund 7.000, TE5 31.000, TE7 24.000 (Mittel); TE2 92.000, TE3 48.000, TE4 86.000, TE6 127.000, TE8 107.000 (Schwer).

- Hinweise gegen die Lagepläne gelesen, Screenshots von Start, Lösung und 3D-Ansicht angesehen.
- **Prüfwerkzeug korrigiert:** `phase-play` erwartete in der Schlussauswertung auch bei Neubauten ein erreichtes Eingriffsziel und meldete deshalb
  beim ersten Lauf 4 von 9. Neubauten haben kein Ziel; die App war in Ordnung.
