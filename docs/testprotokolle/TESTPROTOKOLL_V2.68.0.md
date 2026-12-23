# Testprotokoll V2.68.0

App-Stand `6384fc1` (Build `9b11cd9e02`). Umgebung: Linux-Container, Node 22, Chromium (Playwright); auf GitHub zusätzlich WebKit.
Nicht geprüft: echtes iPhone, installierte App, Spielgefühl und empfundene Schwierigkeit.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (24 Teile), `npm run storycheck` | grün |
| Kapitel 25 per Antippen (`tools/story-play.cjs 25`) | 9 von 9 gelöst, Logbuch L24 gefunden, Abschluss-Feier, Höhe 844/844, keine Konsolenfehler |
| `tests/e2e_ui.py`, App und Einzeldatei | je 184 PASS, 0 FAIL (4 neue Prüfungen zu Kapitel 25) |
| `tests/e2e_robust.py`, `tests/e2e_update.py` | 20 und 15 PASS |
| Story-Kapitel 1–24 per Antippen, Prototypen Störfall, Rohrpost, Nachwachsen, Umspanner | alle gelöst, 0 FAIL |
| `npm run test:logbook` | 40 PASS |
| `story-audit` in drei Teilen (jede Etage, 3D, Feldgröße ≥ 44 px, Etagen-Namen) | 0 Auffälligkeiten |

**Suchaufwand Kapitel 25** (`tools/story-qa.cjs`, je genau eine Lösung): TA1 293 und R21 96 (Einfach); TA2 1.324, TA3 2.157, TA4 2.442,
TA5 7.607, TA6 6.480, TA7 12.855, TA8 41.294 (Mittel, Grenze zu Schwer rund 45.000).

- Hinweise beider Stufen gegen die Lagepläne der Lösungen gelesen; der dritte Hinweis wird aus dem Lösungsweg erzeugt.
- Screenshots angesehen: Story-Karte mit Akt V, Kurzerklärung, alle neun Aufgaben mit Lösung, drei Missionen in 3D.
- **WebKit-Lauf auf GitHub für `6384fc1` rot**, eine Prüfung in `e2e_robust.py` („Rückgängig und Neustart sind sofort gespeichert“, `(1, 1, None)`).
  Ursache im Test: Gesetzte Teile speichert die App über `setTimeout(0)`, der Test wartete fest 30 ms und las zu früh. Mit verspätetem zweitem
  Timer in Chromium nachgestellt (gleicher Wert). Der Test wartet jetzt auf den gespeicherten Stand; ohne Speichern beim Rückgängig schlägt er
  weiterhin an. Die App ist unverändert. Beim Schließen oder Wechsel in den Hintergrund speichert sie ohnehin sofort. Der nächste
  WebKit-Lauf (`76ecbba`, gleicher App-Stand, alter Test) war grün.
