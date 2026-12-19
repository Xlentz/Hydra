# Testprotokoll V2.46.0 (19.12.2026)

Umgebung: Linux-Container, Node, Chromium (Playwright), Viewport 390 × 844. Kein echtes iPhone.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (neu: `tests/tube.test.cjs`, `tubegen write --check`) | bestanden |
| `tests/tube.test.cjs` | Rohrpost über Wand, beide Richtungen, falsche Seite abgewiesen, zweite Farbe abgewiesen; Solver mit/ohne Rohrpost; je Übung genau eine Lösung, Engine bestätigt sie, leeres Brett ungelöst, drei Hinweise ohne Ziffern |
| `node tools/fault-play.cjs --tube` | 5/5 Übungen per Antippen gelöst, „ROHRPOST ANGESCHLOSSEN“, 844/844 px, Spielstand unverändert, keine Konsolenfehler |
| Screenshots Übersicht, Etagen- und 3D-Ansicht (P1, P3, P4, P5) | angesehen; Stationen, Kennung, „→E2“, Färbung nach Benutzung, gestrichelte Verbindung in 3D lesbar |
| `tests/e2e_ui.py index.html` | 154 PASS, 0 FAIL |
| `tests/e2e_update.py` | bestanden |

Bekannt: In der 3D-Ansicht werden lange Etagen-Namen („Oberer Kanal“) am linken Rand angeschnitten (nur Prototyp).
Nicht geprüft: echtes iPhone/Safari, Verständlichkeit der Regeln.
