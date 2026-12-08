# Hydra-Logic V2.7.0 – Neuer Spielbildschirm „Technische Leitwarte“

Umsetzung des freigegebenen Design-Entwurfs (Variante 1) für den Spielbildschirm.

## Aufbau
- Ein Bildschirm ohne Scrollen: Bei 390 × 844 px endet die Aktionsleiste in allen 20 Leveln spätestens bei 814 px (vorher musste gescrollt werden).
- Kopfzeile mit Mission, Sektor, Titel und XP; darunter eine kompakte Karte mit Schwierigkeit, Sternen, Auto-Ausrichtung, „Aufgabe“-Schalter und Zielchips.
- Die Aufgabenbeschreibung steht beim Öffnen eines Levels in der Statuszeile über den Bauteilen und ist jederzeit über „Aufgabe“ aufklappbar.
- Bauteile mit Restanzahl und Drehen-Taste im Daumenbereich; darunter Rückgängig, Neu starten, eine große „Fluss testen“-Taste und Hinweise mit Zähler (0/3).
- Doppelte Inventarzeile und Fortschrittsleiste entfallen.

## Spielfeld
- Größere Felder: Das Raster läuft fast bis zum Rand. Bei 390 px Breite sind die Felder nur noch in 2 von 20 Leveln (den 9-spaltigen) kleiner als 44 px, vorher in 6; kleine Raster sind auf 52 px je Feld begrenzt.
- Freie Felder: dunkle Mulden mit kleinem Punkt statt „+“.
- Hindernisse: verschraubte Stahlplatten.
- Quellen: gefüllter Flansch mit Austrittsstutzen in Flussrichtung. Senken: offener Ring mit Einlass. Buchstaben deutlich größer; bei mehreren Senken gleicher Farbe nummeriert ein Abzeichen die Senke passend zur Weichenphase.
- Rohre: mehrlagiger Metallkörper; der Kanal leuchtet beim gelösten Fluss in der Leitungsfarbe. Weiche und Splitter zeigen weiterhin Fließpfeile für den aktiven Abgang.

## Technik
- Keine externen Schriften: Die App bleibt offline und als Einzeldatei lauffähig. Titel und technische Angaben nutzen Systemschriften (auf dem iPhone SF Pro und SF Mono).
- Grafiktest auf den neuen Rohrstandard umgestellt.
- Start-, Missions-, Profil- und Einstellungsbildschirm sind noch im bisherigen Stil.
