# Hydra-Logic V2.14.0 – App teilen

- **Startbildschirm:** neues Teilen-Symbol oben rechts neben den Einstellungen (beide Schaltflächen jetzt 44 × 44 px).
- **Einstellungen:** neuer Bereich „App teilen“ mit Schaltfläche und dem Link als Text.
- **Ablauf:** Auf dem iPhone öffnet sich das Teilen-Menü des Systems (Nachrichten, Mail, AirDrop, Kopieren …). Gibt es
  kein Teilen-Menü, wird der Link in die Zwischenablage kopiert; geht auch das nicht, zeigt ein Dialog den Link zum Markieren.
- **Geteilter Link:** die Adresse, unter der die App gerade läuft (Ordner der index.html, ohne Parameter wie `?level=`).
  Die Einzeldatei hat keine Webadresse und teilt `https://xlentz.github.io/hydra/` (in V2.14.1 korrigiert auf `…/Hydra/`; Annahme war: Standardadresse von
  GitHub Pages für dieses Repository; in `src/app.js` als `APP_URL` anpassbar).
- Kein Einfluss auf Spielstand und Level.
