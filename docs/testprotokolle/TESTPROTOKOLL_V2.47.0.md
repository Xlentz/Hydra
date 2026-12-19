# Testprotokoll V2.47.0 (19.12.2026)

Umgebung: Linux-Container, Node, Chromium (Playwright), Viewport 390 × 844. Kein echtes iPhone.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (storycheck inkl. Kapitel 13, story.test mit Werkstatt Rohrpostkapsel, story-save mit XP Kapitel 13–18, tube.test) | bestanden |
| `node tools/fault-play.cjs --story 13` (restart / isolate) | 9/9 je Lauf per Antippen gelöst, 844/844 px, keine Konsolenfehler |
| `npm run test:storyaudit` (alle 114 Story-Missionen, jede Etage + 3D) | 0 Auffälligkeiten, keine Konsolenfehler |
| `tests/e2e_ui.py index.html` | 154 PASS, 0 FAIL |
| `tests/e2e_update.py` | bestanden |
| Screenshots (Story-Übersicht Akt III, „Neu: Rohrpost“, A6 mit ▲, A8 Lösung und Sieg) | angesehen |
| Etagen in der Lösung | alle Etagen jeder Mission genutzt (Prüfung in `storybuild`) |

Suchaufwand (storyqa) Kapitel 13: A1 44, A2 335, A3 454, R11 27, A4 4 T, A5 2 T, A6 8 T, A7 36 T, A8 278 T
(Einfach bis Schwer; Einstieg in Akt III bewusst leicht, wie Kapitel 7).

Nicht geprüft: echtes iPhone/Safari, gefühlte Schwierigkeit.
