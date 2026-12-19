# Testprotokoll V2.48.0 (19.12.2026)

Umgebung: Linux-Container, Node, Chromium (Playwright), Viewport 390 × 844. Kein echtes iPhone.

| Prüfung | Ergebnis |
|---|---|
| `npm test` | bestanden |
| `node tools/celebrate-play.cjs` (Kapitel 1, Kapitel 13, Ende Akt I mit Entscheidung, Ende Akt II mit Störfall) | Feier erscheint nach „Weiter“ (bei Akt I nach der Entscheidung), Titel, Abschlusstext, Bilanz und Verweis auf das nächste Kapitel bzw. den nächsten Akt korrekt; „Neuer Dienstgrad“ bei Akt I; Fenster passt ohne Scrollen (Karte 483–622 px bei 844 px Höhe); danach Story-Übersicht; keine Konsolenfehler |
| Screenshots der vier Fälle | angesehen |
| `tests/e2e_ui.py index.html` | 154 PASS, 0 FAIL |
| `tests/e2e_update.py` | bestanden |

Nicht geprüft: echtes iPhone/Safari, Wirkung der Animation auf älteren Geräten, Ton.
