# Hydra-Logic V2.5.2 – Fortsetzung der Audit-Optimierung

- **Portale umkoppeln:** Portal-Werkzeug wählen und ein gesetztes Portal antippen ordnet es dem nächsten Paar zu (bei vollem Paar wird getauscht). Falsch gekoppelte Paare in Level 19 müssen nicht mehr neu gesetzt werden.
- **Missionen werden nacheinander freigeschaltet:** Mission n ist spielbar, sobald Mission n-1 (oder eine spätere) gelöst ist. Bestehende Spielstände bleiben spielbar. Einstellung „Alle Missionen freischalten“ hebt die Sperre auf (Standard: aus).
- **Schwierigkeitslabels:** Level 18 und 19 jetzt „Schwer“, Level 20 bleibt „Experte“.
- Level 19, Hinweis 3 erklärt das Umkoppeln.
- Tests: E2E prüft Sperre, Freischalt-Einstellung und Umkoppeln; Regressionstest prüft die neuen Funktionen.

Siehe `CHANGELOG_V2.5.1.md` für die Audit-Korrekturen der Vorversion.
