# Hydra-Logic V2.63.0 – Robustheit (Audit, Etappe 1)

Vollständige Fundliste: `docs/AUDIT-V2.62.md`.

- **Siege gehen nicht mehr verloren:** Wer gleich nach dem grünen Test „Zurück“ tippt, bekommt den Abschluss sofort. Wird das Netz in der
  Wartezeit umgebaut, zählt der Test nicht mehr (Nachwachsen übernahm sonst ein kaputtes Netz).
- **Start bei schlechtem Empfang:** Antwortet das Netz nicht innerhalb von 4 Sekunden oder mit einem Serverfehler, startet die App aus dem
  Offline-Cache. Das Update kommt dann beim nächsten Mal.
- **Spielstand:** Beschädigte Werte verhindern den Start nicht mehr; ein nicht lesbarer Stand bleibt als Kopie auf dem Gerät. Zwei offene
  Fenster überschreiben sich nicht mehr. Rückgängig und Neustart in der Story werden sofort gespeichert. Format unverändert.
- **Funkreserve:** Ein Doppeltipp kauft nur noch einen Hinweis.
- **Abschluss-Feier und Entscheidung** erscheinen auch, wenn man neben den Sieg-Dialog tippt.
- **Meldungen gekürzt**, damit die Ursache in die zwei Zeilen passt.
- Kleinere Korrekturen: Neustart-Text beim Störfall, Schreibweise „Auto an/aus“, Handbuch (Funkreserve, Störfall-Arten), erneuter Import
  derselben Datei, Eingriffe bei drei Phasen.
- **Tests:** neu `tests/e2e_robust.py` (`npm run test:robust`, läuft auch auf GitHub). `story-play` löst jetzt auch Kapitel 14.
