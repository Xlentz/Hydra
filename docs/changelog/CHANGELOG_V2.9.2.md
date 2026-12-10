# Hydra-Logic V2.9.2 – Spielfeld passt sich der Bildschirmhöhe an

Anlass: Stichproben des Projektinhabers auf dem iPhone (Level 26, 45, 85, 105, 125). Auf allen Screenshots war der Spielbildschirm scrollbar.

- **Kein Scrollen mehr durch Notch und Home-Leiste:** Ist die Seite höher als das Fenster, verkleinert die App das Brett (höchstens auf 60 % der Breite), bis alles passt. Berücksichtigt wird dabei die größte Höhe des Meldungsfelds (3 Zeilen). Neu berechnet beim Öffnen einer Mission und bei Größenänderung (z. B. Drehen, Safari-Leisten).
- **Meldungsfeld:** zeigt höchstens 3 Zeilen; die angeschnittene 4. Zeile ist weg.
- **Meldung „Bauteil-Limit erreicht“:** richtige Mehrzahl („Alle 9 Geraden dieser Mission sind verbaut …“ statt „alle 9 gerade“).
- **Neuer Browser-Test `npm run test:play`** (`tests/e2e_play.py`): löst jedes Level vom leeren Brett aus wie ein Spieler – Bauteil wählen, Feld antippen, mit „Drehen“ ausrichten, bei Weichenleveln Weiche umschalten und erneut testen.
