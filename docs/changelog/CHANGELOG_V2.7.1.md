# Hydra-Logic V2.7.1 – Automatische Updates der installierten App

## Problem
Die Online-Version zeigte Neuerungen, die installierte App (PWA) nicht. Ursachen im Code:
1. Die App suchte nur beim vollständigen Laden nach neuen Dateien. Eine auf dem iPhone installierte PWA wird meist nur aus dem Hintergrund fortgesetzt und nicht neu geladen.
2. Der Service Worker nutzte beim Abruf den normalen Browser-Cache; je nach Server-Einstellung kamen dadurch veraltete Dateien zurück.
3. Der Browser verwendet zudem eigene Zwischenspeicher für Skripte und Stylesheets, noch vor dem Service Worker (im Test nachgewiesen: Nach dem Neuladen wurden Skripte gar nicht beim Server angefragt).

## Lösung
- **Build-Kennung:** Der Build erzeugt einen Fingerabdruck aller ausgelieferten Dateien (`version.json`, `src/build-info.js`). Jede Änderung ergibt eine neue Kennung.
- **Update-Prüfung:** Beim Start, bei jeder Rückkehr in die App, wenn wieder Netz da ist, und alle 15 Minuten vergleicht die App die Kennung mit `version.json` (ohne Cache). Bei Abweichung lädt sie automatisch den neuen Stand, während einer Mission erst beim Verlassen (Hinweis „Update verfügbar“), danach erscheint „Aktualisiert“.
- **Versionsmarken:** Stylesheet und Skripte werden als `datei?v=<Kennung>` geladen; jede Version hat eigene Adressen. Das Update lädt `index.html?v=<Kennung>`, damit auch keine zwischengespeicherte Startseite ankommt.
- **Service Worker:** Fragt den Server immer nach dem aktuellen Stand (`no-cache`), speichert die geladene Version als Offline-Rückfall und entfernt ältere Fassungen. `version.json` wird nie zwischengespeichert; der Service Worker selbst wird ohne HTTP-Cache aktualisiert.
- **Schutz:** Kein Endlos-Neuladen; Spielstand und begonnene Mission bleiben erhalten.
- **Einstellungen:** Anzeige von Version und Build-Kennung, Schaltfläche „Nach Update suchen“.
- `version.json` wird beim Build zuletzt geschrieben und sollte zuletzt hochgeladen werden.

## Umstieg von V2.7.0
V2.7.0 enthält die Prüfung noch nicht. Die installierte App muss einmal vollständig geschlossen (im App-Umschalter nach oben wischen) und neu geöffnet werden. Ab V2.7.1 laufen Updates automatisch.
