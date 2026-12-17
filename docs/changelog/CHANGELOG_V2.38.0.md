# Hydra-Logic V2.38.0 – Neuer Startbildschirm, Dienstgrade, Story ohne Sterne

## Startbildschirm (Rückmeldung 17.12.2026)
- **Story oben** als eigene Karte im Violett der Story: dunkles Violett mit Leuchten, angedeutete Skyline der Stadt im
  Hintergrund, violetter Knopf „Story beginnen/fortsetzen“. Kopf „STORY · AKT I · KAPITEL n/6“.
- **Einsätze in einer Karte:** nächste Mission mit „Mission starten“ und darunter der Systemstatus der vier Stufen
  (vorher zwei getrennte Karten). Kopf „EINSÄTZE · NÄCHSTE MISSION“.
- Reihenfolge jetzt: Story, Einsätze, Dienstgrad, „Alle Missionen“ / „Fortschritt“. Bei 390 × 844 ohne Scrollen.

## Dienstgrade statt Ränge
- Die fünf Ränge (Rekrut bis Hydra-Meister, ab 9.000 XP schon am Ende) sind ersetzt durch **12 Dienstgrade der
  Leitwarte**: Probezeit, Wartungsdienst, Schichtdienst, Netzaufsicht, Schichtleitung, Leitstand, Werksaufsicht,
  Tiefendienst, Kanalwacht, Kopfwache, Brandwache, Werkshut.
- Aufstieg über **XP**, ab Dienstgrad 5 zusätzlich über einen **Meilenstein** (z. B. „Stufe Schwer abschließen oder
  Akt I abschließen“). Dienstgrade 8–12 verlangen spätere Akte und zeigen „(kommt noch)“.
- Karte auf dem Startbildschirm: Abzeichen mit Nummer, Name, Balken zur nächsten XP-Schwelle und die beiden
  Bedingungen für den nächsten Grad mit ✓ bzw. ○. „Dein Fortschritt“ zeigt zusätzlich die Liste aller Dienstgrade.
- Kein neues Feld im Spielstand; der Dienstgrad wird aus XP, Einsätzen und Story berechnet.

## Story und Störfall ohne Sterne
- In der Story gibt es keine Sterne mehr: Eine Mission ist **bestanden** (✓), Hinweise kosten nichts. Die Übersicht
  zeigt nur noch ✓, das Siegfenster „✓ BESTANDEN“ und die gewonnenen XP.
- Gespeichert wird weiter `story.done` (neue Lösungen mit 1, ältere Werte bleiben stehen); XP wie bisher nur beim ersten
  Lösen. Keine Migration nötig.
- Störfall-Prototyp: statt Sternen „Eingriffe: n · Ziel: höchstens m ✓“ bzw. „überschritten“; die Übersicht vermerkt
  „erreicht ✓“.
- Die Einsätze behalten ihre Sterne. Handbuch „Sterne“ entsprechend ergänzt.
