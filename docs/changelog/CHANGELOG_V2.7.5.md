# Hydra-Logic V2.7.5 – Direktaufruf, Bauteilleiste, Veröffentlichung dokumentiert

## Neu
- **Direktaufruf einer Mission:** `index.html?level=N` öffnet Mission N, z. B. zur Abnahme neuer Level. Gesperrte Missionen bleiben gesperrt (dafür „Alle Missionen freischalten“), unbekannte Nummern ergeben einen Hinweis. Der Parameter wird danach aus der Adresse entfernt, damit ein automatisches Update nicht erneut in die Mission springt.

## Korrekturen
- **Bauteilleiste:** Bei vier Bauteilen (z. B. Level 20) waren „Gerade 12/12“ und „Weiche 1/1“ abgeschnitten. Bezeichnung und Anzahl stehen jetzt untereinander; unter 360 px Breite etwas kleinere Schrift.
- **Kein Scrollen im Spielbildschirm:** Level 9, 10 und 14 waren bei 390 × 844 px 2 px zu hoch. Der untere Abstand im Spielbildschirm ist kleiner (8 px statt 22 px, plus sicherer Bereich).
- **Adressbereinigung:** Das Entfernen der Versionsmarke `?v=` aus der Adresse schlug bisher stillschweigend fehl, weil die lokale Variable `history` (Rückgängig-Verlauf) das Browser-Objekt verdeckte. Jetzt über `window.history`; andere Parameter bleiben erhalten.
- Vibration und Töne nur nach einer ersten Berührung (vorher blockiert der Browser sie ohnehin und meldet Konsolenfehler).

## Dokumentation
- README und CLAUDE.md: Online-Version = GitHub Pages aus `main`; Ablauf der Veröffentlichung, Direktaufruf.
