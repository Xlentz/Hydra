# Hydra-Logic V2.34.0 – Story: Einstieg in die Etagen, glattere Schwierigkeit

Weiterhin **versteckter Prototyp** (`index.html?story`); Kampagne und Spielstand der Missionen unverändert.
Anlass: Spieltest vom 16.12.2026 – der Sprung auf zwei Etagen war unverständlich, der Anfang zu schwer
(erstes Brett mit drei Etagen schon in Kapitel 1).

## Einstieg in die Etagen
- Beim ersten Brett mit Etagen (Werkstatt „Schacht instandsetzen“) erscheint im Funkspruch die Erklärung
  **„Neu: Etagen“** mit Grafik (zwei Etagen, dazwischen der Schacht).
- Die Etagen-Tasten und der 3D-Knopf **leuchten pulsierend**, bis man zum ersten Mal die Etage wechselt oder 3D öffnet
  (gemerkt im Story-Fortschritt unter `hint.layers`; mit „Bewegung reduzieren“ ohne Animation).
- Werkstatt-Funkspruch führt Schritt für Schritt: unteres Schachtende drehen, „Etage 2“ antippen, oberes Ende drehen.

## Schwierigkeit geglättet (Suchaufwand des Lösers, vorher → nachher)
| Mission | vorher | nachher |
|---|---|---|
| S7 „Doppeldecker“ | 141.809 | 18.174 |
| S8 „Richtfest“ | 517.085 (3 Etagen) | 30.673 (2 Etagen) |
| H6 | 1.963.550 | 456.680 |
| H8 | 6.027.915 | 841.699 |
| K2 | 14.629.631 | 335.942 |

- Die dritte Etage kommt jetzt wie geplant erst in Kapitel 3 („Dritte Etage“).
- Ersetzte Missionen haben neue Bretter, Beschreibungen und Hinweise; Titel und Anzahl bleiben. Jede hat genau eine
  Lösung. Bereits gelöste Missionen bleiben gelöst.
- Der Suchaufwand misst den Rechenaufwand des Lösers, nicht das gefühlte Spielen.

## Werkzeuge
- Kapitel 1 hat jetzt ebenfalls eine Quelldatei (`tools/story-src/kapitel-1.json`), aus der `tools/storybuild.cjs`
  die Story-Datei erzeugt.
- Browser-Test prüft Erklärung, Leuchten und dessen Ende nach dem ersten Etagenwechsel.
