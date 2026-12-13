# Hydra-Logic V2.18.0 – Kompakter Spielbildschirm

Roadmap-Punkt „Feldgröße auf dem iPhone“. Entwurf vom Projektinhaber freigegeben (13.12.2026).

- **Ziel:** In der installierten App (Abstand für Notch/Dynamic Island und Home-Leiste) wurden 8 × 8-Bretter bisher auf
  etwa 34 px je Feld verkleinert. Jetzt bleiben sie bei 44,5 px (nachgestellt für 47 px und 59 px Abstand oben).
- **Eine Zeile statt Karte:** Ziele, „Auto“ und Aufgabe (ⓘ, 44 px breit) stehen in einer Zeile (99 → 40 px).
  - Schwierigkeits-Schild entfällt; die Stufe steht bereits in der Kopfzeile („SCHWER 46 · …“).
  - Sterne stehen klein unter der XP-Anzeige.
  - Ziele kurz: „A → A“; bei der Weichenprüfung „1 Westen ○“ (Haken nach bestandener Stellung). Volltext als Tooltip.
  - Bei 320 px Breite rutschen die Ziele in eine eigene Zeile.
- **Meldungsfeld:** höchstens zwei Zeilen (vorher drei); der volle Aufgabentext bleibt über ⓘ erreichbar.
  `fitBoard` rechnet entsprechend mit zwei Zeilen.
- **Fehler behoben:** Unter der letzten Meldungszeile schaute die nächste Zeile im unteren Innenabstand hervor
  (`overflow:hidden` schneidet an der Innenkante des Rahmens). Oberer/unterer Abstand ist jetzt Rahmen in Hintergrundfarbe.
- **Bauteilleiste** 70 → 62 px, Abstände 10 → 8 px. Touch-Ziele bleiben ≥ 44 px.
- Spielregeln, Level und Spielstand unverändert.
