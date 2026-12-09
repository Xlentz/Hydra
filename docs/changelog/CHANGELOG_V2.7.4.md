# Hydra-Logic V2.7.4 – Fortschritt zurücksetzen funktioniert wieder

## Fehler
„Gesamten Fortschritt zurücksetzen“ in den Einstellungen tat nichts. Der Bestätigungsdialog war nur im HTML des Spielbildschirms enthalten; außerhalb davon brach das Öffnen mit einem JavaScript-Fehler ab.

## Korrektur
- Der Dialog wird bei Bedarf in jeder Ansicht angelegt (`ensureModal` in `src/app.js`).
- Browser-Test ergänzt: Zurücksetzen öffnet die Bestätigung, „Abbrechen“ ändert nichts, „Bestätigen“ löscht Levelergebnisse und XP.
