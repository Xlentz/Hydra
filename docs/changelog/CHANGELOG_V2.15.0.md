# Hydra-Logic V2.15.0 – Erweiterung 2 · Leitstand (26 neue Level, 200 Level erreicht)

Zweite Erweiterung: 26 neue Level, angehängt ans Ende der Stufen Einfach und Experte. Damit hat das Spiel 200 Level.

| Stufe | IDs | Position | Inhalte |
|---|---|---|---|
| Einfach | 175–187 | Einfach 34–46 | kleine Bretter (5 × 5 bis 6 × 6), eine oder zwei Farben, höchstens eine Mechanik (Splitter, Weiche oder ein festes Portal) |
| Experte | 188–200 | Experte 37–49 | 8 × 8, zwei oder drei Farben, kombinierte Mechaniken: Splitter oder Weiche hinter Portalen, zwei Portalpaare, Splitter-Kaskaden, zwei Splitter für zwei Farben |

- Jedes Level mit genau einer Lösung (Solver), höchstens 8 Spalten.
- Einstufung mit derselben Kennzahl wie seit V2.12.0: Einfach 2,1–3,1, Experte 8,5–8,9.
- Abweichungen vom Plan: Level 192 sollte drei Farben mit Portalen ohne Splitter/Weiche haben – diese Mischung erreicht
  höchstens die Kennzahl von „Schwer“ (etwa 7,4); jetzt zwei Splitter, drei Farben, zwei Portalpaare. Level 200 sollte zwei
  Farben mit drei Splittern haben – in knapp zwei Stunden kein eindeutiges Level gefunden; jetzt drei Farben, zwei mit Splitter.
- Titel und Hinweis 2 von Hand geschrieben; Beschreibung, Hinweis 1 (Regel) und Hinweis 3 (Weg der Hauptfarbe) aus
  `tools/campaign.cjs` (texts).
- Neues Paket `levels/pack-11-erweiterung-2.json` (Kapitel 11, Thema „Leitstand“); `tools/expansion.cjs` kennt jetzt
  mehrere Pakete (`apply <cacheDir> <kapitel>`).
- Levelcheck: Suchlimit des Solvers von 3 auf 10 Mio. Schritte angehoben (vier neue Experte-Level brauchen gut 3 Mio.).
- Korrektur Brettgröße (Fehler seit V2.9.2): Die Höhenanpassung hielt Platz für eine dreizeilige Meldung frei, ohne den
  freien Raum unter dem Inhalt anzurechnen (gemessen wurde `scrollHeight`, das ohne Überlauf der Fensterhöhe entspricht).
  Dadurch schrumpften auch Bretter, für die genug Platz war – z. B. Level 1 auf 47,6 px, Level 175 auf 43,8 px statt 52 px.
  Jetzt zählt die Unterkante des Inhalts; bei 390 × 844 haben 5- bis 7-spaltige Bretter wieder bis 52 px, 8-spaltige 44,5 px.
- Stufen jetzt: Einfach 46, Mittel 40, Schwer 65, Experte 49 (200 Level). Bisherige Positionen unverändert.
- Spielstand: unverändert, keine Migration nötig.
