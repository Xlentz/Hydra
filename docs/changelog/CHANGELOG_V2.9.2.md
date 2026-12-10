# Hydra-Logic V2.9.2 – Kein Zoomen, Spielfeld passt sich der Bildschirmhöhe an

Anlass: Stichproben des Projektinhabers auf dem iPhone (Level 26, 45, 85, 105, 125). Der sichtbare Scrollbalken auf den Screenshots kam vom Herunterziehen für den Screenshot, nicht von zu hohem Inhalt. Gemeldet wurde außerdem: schnelles Antippen zoomt in die Seite.

- **Kein Zoomen mehr:** Doppeltipp-Zoom ist überall abgeschaltet (`touch-action: manipulation` für alle Elemente, vorher nur für Spielfelder – Lücken zwischen Feldern und Buttons lösten den Zoom aus). Pinch-Zoom wird abgefangen (Viewport `maximum-scale=1, user-scalable=no`, zusätzlich Safari-Gesten-Ereignisse, da iOS `user-scalable=no` ignoriert). Kein Markieren von Text und kein Kontextmenü beim langen Drücken auf Brett und Buttons.

- **Schutz gegen Scrollen (vorsorglich):** Ist die Seite höher als das Fenster, verkleinert die App das Brett (höchstens auf 60 % der Breite), bis alles passt. Berücksichtigt wird dabei die größte Höhe des Meldungsfelds (3 Zeilen). Neu berechnet beim Öffnen einer Mission und bei Größenänderung (z. B. Drehen, Safari-Leisten).
- **Meldungsfeld:** zeigt höchstens 3 Zeilen; die angeschnittene 4. Zeile ist weg.
- **Meldung „Bauteil-Limit erreicht“:** richtige Mehrzahl („Alle 9 Geraden dieser Mission sind verbaut …“ statt „alle 9 gerade“).
- **Neuer Browser-Test `npm run test:play`** (`tests/e2e_play.py`): löst jedes Level vom leeren Brett aus wie ein Spieler – Bauteil wählen, Feld antippen, mit „Drehen“ ausrichten, bei Weichenleveln Weiche umschalten und erneut testen.
