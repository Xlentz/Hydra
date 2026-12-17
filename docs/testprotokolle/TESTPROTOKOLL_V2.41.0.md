# Testprotokoll V2.41.0 – Story-Bretter bleiben erhalten, bezahlte Hinweise sofort verfügbar

Datum: 17.12.2026 · Umgebung: Chromium (Playwright) im iPhone-Viewport 390 × 844, Node 22. **Nicht geprüft:** echtes
iPhone/Safari, installierte App.

| Prüfung | Ergebnis |
|---|---|
| `npm test` (inkl. neuer Test: `story.boards` wird bereinigt, alte Spielstände ohne Feld unverändert) | bestanden |
| Nachstellung der Rückmeldung (Hinweise in G3 gekauft, Mission verlassen, erneut geöffnet, Seite neu geladen) | bisheriger Stand: kein doppeltes Abbuchen, aber Neustart bei Hinweis 1; neu: Dialog öffnet bei Hinweis 3, Hinweise 1–2 darüber, Reserve unverändert |
| Brett: zwei Bögen gesetzt, verlassen, wieder geöffnet, Seite neu geladen | Teile bleiben (Bogen 4/6), gespeichert als `story.boards.G3` |
| Browser-Test `tests/e2e_ui.py index.html` | 149 PASS, 0 FAIL (neu: Störfall-Brett bleibt erhalten, Zähler 1/2 nach Wiederbetreten; bezahlte Hinweise öffnen bei Hinweis 3; zwei ältere Prüfungen auf das neue Verhalten umgestellt) |
| Update-Test `tests/e2e_update.py` | bestanden |
| `node tools/fault-play.cjs --story 7` | 9/9, Störfälle mit kleinster Eingriffszahl |
| G3 „Galerie“: Solver | genau eine Lösung, Engine bestätigt; per Antippen gelöst (`story-play.cjs 3`) |

Geändert außerdem: Hinweis 2 von G3 beschrieb Violett ungenau („bleibt am östlichen Rand“) und beschreibt jetzt den
tatsächlichen Weg in groben Zügen.

GitHub-Lauf für `d5e275a`: Oberfläche `index.html` mit 1 Fehler („Story Kapitel 5: vier Ebenen-Tasten ohne Umbruch“, gemessene Liste leer), Einzeldatei bestanden, lokal bestanden. Ursache: Messung, bevor die Ebenen-Tasten gezeichnet waren. Der Test wartet jetzt auf die Tasten; geprüft wird unverändert dasselbe.

Zweiter GitHub-Lauf (`ad5318e`): 4 Fehler in beiden Oberflächen-Läufen (Werkstatt-Abschnitt). Ursache im App-Code: Beim Verlassen der Seite (`pagehide`) schrieb `storyBoardSave` den ganzen Spielstand aus dem Speicher zurück und überschrieb so eine zwischenzeitliche Änderung von außen (im Test: direkt gesetzter Spielstand vor dem Neuladen; im Alltag z. B. ein zweiter Tab). Korrektur: geschrieben wird nur, wenn sich das Brett gegenüber dem gespeicherten Stand geändert hat. Danach lokal: `npm test` grün, Browser-Test `index.html` 149 PASS, 0 FAIL, Nachstellung Brett/Hinweise wie oben.

Nachbesserung: Auch direkt nach einer Änderung (Brett noch nicht gespeichert) hätte das Verlassen der Seite eine Änderung von außen überschreiben können. `storyBoardSave` liest jetzt vor dem Speichern den aktuellen Spielstand neu ein. Nachstellung (Teil setzen, Spielstand von außen ändern, sofort neu laden): Änderung von außen und Brett bleiben beide erhalten. Danach lokal: `npm test` grün, Browser-Test `index.html` 149 PASS, 0 FAIL, Update-Test bestanden.
