# Hydra-Logic V2.15.1 – Mission beginnt immer leer, obere Zeile in der installierten App

Rückmeldung des Projektinhabers zu V2.15.0 (13.12.2026).

- **Bretter werden nicht mehr gespeichert.** Wer eine Mission verlässt, beginnt beim nächsten Öffnen mit leerem Brett –
  auch nach einem Sieg. Vorher blieb die Lösung erhalten: Ein mit Hinweisen gelöstes Level ließ sich sofort erneut testen
  und brachte 3 Sterne. Auch eine halb bestandene Weichenprüfung wird nicht mehr gemerkt.
  - Spielstand: Abschluss, Sterne, beste Teilezahl und XP bleiben. Gespeicherte Bretter (`board`,
    `switchVerifiedBranches`) entfernen Laden, Import und Missionsstart; das Speicherformat bleibt `version: 2`.
  - `boardVersion` hat damit keine Wirkung mehr (Feld bleibt erlaubt).
  - Der Browser-Test `test:levels` (spielte die Lösung als gespeichertes Brett ein) entfällt; `test:play` löst jedes Level
    vom leeren Brett per Antippen und deckt das ab.
- **Obere Zeile in der installierten App:** iOS blendet den Bereich direkt unter der Statusleiste aus; die Kopfzeile
  (z. B. „EXPERTE 41 · LEITSTAND“) wirkte dadurch verblasst. In der installierten App (`display-mode: standalone`) beginnt
  der Inhalt jetzt 16 px tiefer. Annahme: Der ausgeblendete Bereich ist höchstens so hoch – auf dem Gerät zu prüfen.
- Level 192 (Experte 41) ist lösbar: Der vom Projektinhaber versuchte Weg funktioniert im Fluss, braucht aber 10 statt der
  verfügbaren 9 Bögen (per Engine geprüft). Keine Änderung am Level.
