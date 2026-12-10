# Hydra-Logic V2.11.0 – Einführungslevel und sortierte Schwierigkeit

## 14 Einführungslevel (ersetzen bisherige Level, IDs und XP bleiben)
Klein (6 × 6 bis 7 × 7), kaum Hindernisse, genau eine Lösung, Titel/Beschreibung/Hinweise 1–2 von Hand geschrieben (Hinweis 3: Weg der Hauptfarbe).

| Level | Titel | Stufe | zeigt |
|---|---|---|---|
| 26 | Der erste Sprung | Einfach | festes Portal: Austritt in Eintrittsrichtung |
| 31 | Die erste Weiche | Einfach | Weiche geradeaus/links, beide Stellungen |
| 41 | Die lange Teilung | Einfach | Splitter über lange Wege |
| 42 | Zwei Wege, ein Ziel | Mittel | Splitter + zweite Farbe |
| 61 | Das Stellwerk | Einfach | Weichenprüfung |
| 62 | Umschalten mit Nachbar | Mittel | Weiche + zweite Farbe |
| 81 | Doppelter Sprung | Einfach | zwei Portalpaare hintereinander |
| 82 | Getrennte Netze | Mittel | zwei Portalpaare, zwei Farben |
| 101 | Dreifach versorgt | Einfach | zwei Splitter hintereinander |
| 102 | Zwei Verteiler | Mittel | je Farbe ein Splitter |
| 121 | Weiche im Portalnetz | Mittel | Weiche + Portal |
| 122 | Splitter hinter dem Sprung | Mittel | Portal + Splitter |
| 141 | Drei Farben, ein Splitter | Mittel | drei Farben |
| 142 | Zwei Teilungen, drei Farben | Mittel | drei Farben, zwei Splitter |

Werkzeug: `tools/intro.cjs` (Kandidaten in `tools/data/intro-candidates/`).

## Schwierigkeit neu eingestuft und sortiert
- Kennzahl je Level: log10(Suchaufwand des Solvers) + 0,05 × Teile + 0,35 × (Farben − 1) + 0,15 × Mechaniken. Stufen: < 3 Einfach, < 5 Mittel, < 7,5 Schwer, sonst Experte. Werkzeug: `tools/difficulty.cjs`.
- Innerhalb jeder Gruppe (Kapitel 3: je Mechanik-Block; Kapitel 4–9: alle Level nach den Einführungen) nach dieser Kennzahl sortiert; „Experte“ steht jetzt am Gruppenende. 89 Level haben dabei ihre ID gewechselt; IDs und XP bleiben an ihrem Platz.

| Kapitel | Einfach | Mittel | Schwer | Experte |
|---|---|---|---|---|
| 3 Verzweigungen | 2 | 2 | 15 | 1 |
| 4 Fernleitungen | 1 | 1 | 18 | 0 |
| 5 Schaltwerke | 1 | 1 | 10 | 8 |
| 6 Portalnetz | 1 | 1 | 15 | 3 |
| 7 Lastverteilung | 1 | 1 | 2 | 16 |
| 8 Leitwarte | 0 | 2 | 0 | 18 |
| 9 Hochspannung | 0 | 2 | 0 | 8 |

## Spielstände
Bei allen 103 geänderten bzw. verschobenen Leveln ab 26 ist `boardVersion` erhöht: angefangene Bretter werden verworfen, „gelöst“, Sterne und XP bleiben (an der ID). Das Speicherformat ist unverändert.

## Tests
- Neu: `tests/difficulty.test.cjs` (Einführungslevel klein und Einfach/Mittel, Schwierigkeit fällt innerhalb keiner Gruppe).
- Browser-Test der Fluss-Vorschau auf das neue Level 26 umgestellt.
