# Testprotokoll V2.59.0

Umgebung: Linux-Container, Node 22, Chromium (Playwright), Viewport 390 × 844. Nicht geprüft: echtes iPhone/Safari, installierte App.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | grün, neu: Zielberechnung bei überbautem Schachtende |
| `storybuild --check` Kapitel 7–22 und Phasen-Prototyp nach der Korrektur | unverändert zu den Quellen |
| `phase-play --story 22`, HL-7 neu gestartet und isoliert | je 10/10 per Antippen gelöst, jede Phase 2 mit genau dem Ziel (4–16 Eingriffe), Abschluss-Feier, kein Scrollen, keine Konsolenfehler |
| `phase-play` Prototyp, Kapitel 19, 20, 21 | 5/5, 9/9, 9/9, 10/10 |
| `npm run test:logbook` | 38 PASS; L21 und L23 immer, L22 nur bei „HL-7 isoliert“ |
| `story-audit` in drei parallelen Teilen | 0 Auffälligkeiten |
| `tests/e2e_ui.py`, App und Einzeldatei | je 164 PASS, 0 FAIL |
| `tests/e2e_update.py` | 15 PASS |
| `story-qa` | Q1–Q6 Mittel (1–16 T), Q7–Q9 Schwer (47–78 T), Werkstatt Einfach; alle eindeutig |

Befund: Im ersten Entwurf waren die Ziele von Q6 und Q8 unerreichbar (10 statt 8, 6 statt 4 Eingriffe). Ursache: `minChanges` in
`tools/faultgen.cjs` zählte das mitverschwindende zweite Schachtende nicht. Korrigiert, Bretter ersetzt, Test ergänzt.
Screenshots angesehen: Umadressiert, Zwei Röhren, Dienstweg, Fenster „Nachgewachsen“ in „Das Bauamt“.
