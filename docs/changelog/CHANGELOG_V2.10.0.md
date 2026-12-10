# Hydra-Logic V2.10.0 – Regeln auf dem Brett sichtbar

Anlass: Die Stichproben des Projektinhabers (Level 26, 45, 85, 125) scheiterten an Regeln, die die App nicht zeigte: Portal-Austritt in Eintrittsrichtung, Splitter/Weiche nur geradeaus und links, Senke nur über ihren Stutzen, Quelle und Senke schwer zu unterscheiden.

- **Fluss-Vorschau:** Vor jedem offenen Leitungsende erscheint auf dem nächsten freien Feld ein pulsierender Pfeil in der Leitungsfarbe – dort will der Strom als Nächstes hin. Das gilt für Quellen (zeigt sofort, welches Feld die Quelle ist), Rohre, den Austritt fester Portale (Pfeil in Eintrittsrichtung hinter dem Partnerportal) und beide Ausgänge eines Splitters. Falsch gedrehte Teile erzeugen keinen Pfeil. Bei „Bewegung reduzieren“ pulsiert der Pfeil nicht. Die Vorschau ist eine reine Anzeige und kostet keinen Stern.
- **Quelle und Senke:** Der Stutzen der Quelle trägt einen Pfeil nach außen, der Stutzen der Senke einen Pfeil nach innen.
- **Verständlichere Fehlermeldungen** (passen in das dreizeilige Meldungsfeld):
  - „Splitter falsch gedreht – er teilt nur geradeaus und nach links (in Flussrichtung).“
  - „Weiche falsch gedreht – sie lenkt nur geradeaus oder nach links (in Flussrichtung).“
  - „Falsche Seite – der Strom muss durch den Stutzen in die Senke fließen.“
  - „Ein Bauteil zeigt nicht zur Leitung – drehe es.“
  - „Die Leitung ist unterbrochen – der Pfeil zeigt, wo es weitergeht.“
- Browser-Test: neue Prüfung der Fluss-Vorschau in Level 26 (Pfeil hinter dem Portalaustritt, wandert nach einem gesetzten Rohr weiter).
