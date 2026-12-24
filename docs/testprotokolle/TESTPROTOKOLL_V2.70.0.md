# Testprotokoll V2.70.0

App-Stand `a51ecba` (Build `13e75a4181`). Umgebung: Linux-Container, Node 22, Chromium (Playwright); auf GitHub zusätzlich WebKit.
Nicht geprüft: echtes iPhone, installierte App, Spielgefühl und empfundene Schwierigkeit.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (24 Teile) | grün; Datentest der Störfälle jetzt auch mit Umspanner |
| Kapitel 27 per Antippen (`tools/fault-play.cjs --story 27`), beide HL-7-Entscheidungen | je 10 von 10 gelöst, Störfälle mit genau dem Ziel, Abschluss-Feier, Höhe 844/844, keine Konsolenfehler |
| `tests/e2e_ui.py`, App und Einzeldatei | je 188 PASS, 0 FAIL (zwei neue Prüfungen zu Kapitel 27) |
| `tests/e2e_robust.py`, `tests/e2e_update.py` | 20 und 15 PASS |
| Story-Kapitel 1–27 per Antippen, Prototypen Störfall, Rohrpost, Nachwachsen, Umspanner | alle gelöst, 0 FAIL |
| `npm run test:logbook` | 44 PASS |
| `story-audit` in drei Teilen, neu mit Aufgabentexten | 0 Auffälligkeiten |
| Aufgabentexte aller 235 Story-Aufgaben bei 390 und 375 px | keiner abgeschnitten |

**Kapitel 27:** Ziele der Störfälle TC1 4, TC3 4, TC4 5, TC5 3, TC7 4, TC8 6 Eingriffe. Suchaufwand (`tools/story-qa.cjs`, je genau eine Lösung):
R23 294 (Einfach); TC1 3.752, TC2 29.838, TC3 6.717, TC4 34.863, TC5 6.570 (Mittel); TC6 63.895, TC7 101.616, TC8 72.700, TC9 200.692 (Schwer).

- **Fehler aus V2.25.0 gefunden:** Beim Öffnen einer Story-Mission blieb die Vorschau der vorigen Mission stehen. Gegenprobe an acht Störfällen der
  Kapitel 7 und 8: in V2.69.0 war das erste Bild bei allen acht falsch, in V2.70.0 bei keinem. Aufgefallen nur beim Ansehen der Screenshots;
  jetzt im Browser-Test.
- **Gekürzte Aufgabentexte:** 101 Texte alt gegen neu gelesen; Bretter, Hinweise und Ziele per Vergleich unverändert. In einigen Störfällen
  steht „mit wenigen Eingriffen“ nicht mehr im Text, das Ziel zeigt weiterhin der Zähler über dem Brett.
- Die neue Prüfung der Aufgabentexte meldet an den alten Texten von Kapitel 12 sechs Fälle, an den neuen keinen.
- Hinweise beider Stufen gegen die berechneten Lösungswege gelesen, Screenshots angesehen.
