# Testprotokoll V2.78.0 (25.12.2026) – Kapitel 34 „Baustopp“

App-Stand `dbc1922`, Build `eedf74e71d`. Alle Browser-Prüfungen mit Chromium im Viewport 390 × 844, WebKit nur auf GitHub.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | 26 Teile grün; neu: Phasen mit Sammler (Generator, Feld `phase`, Kapitel 34) |
| Kapitel 34 per Antippen | bei beiden HL-7-Entscheidungen 9 von 9 Aufgaben, jede Phase mit genau dem Ziel, Wiedereinstieg in Phase 2, Höhe 844/844, keine Konsolenfehler, Abschluss-Feier; auch mit breiterer Ersatzschrift |
| Browser-Test App / Einzeldatei | je 211 Prüfungen bestanden (neu: Kapitel 34 in Phase 1 und 2, Fenster „Nachgewachsen“ mit Sammler) |
| Robustheit / Update | 20 / 15 Prüfungen bestanden |
| Story-Kapitel 1–33 per Antippen, alle Prototypen, Logbuch | keine Fehler |
| Darstellungsprüfung aller Story-Missionen | AUFFÄLLIG: 0 |
| Screenshots bei 390 × 780 und 390 × 844 (Funkspruch, Nachgewachsen, Hinweise, 3D, gebaute Phasen) | angesehen; zwei zu lange Hinweise gekürzt |

**Fund:** Beim Neuerzeugen schrieb das Werkzeug `graft.cjs` in den Kapiteln 29 und 30 einen Eintrag „0 Sammler“ ins Inventar; `storycheck` meldete deshalb Abweichungen, auch
auf GitHub. Die ausgelieferten Level waren nicht betroffen. Im Werkzeug behoben, danach ohne Abweichung geprüft: Kapitel 19–34 und die Übungen Nachwachsen.

**Nicht geprüft:** echtes iPhone, Spielgefühl.
