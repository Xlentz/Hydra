# Story Akt I – Qualitätsprüfung ohne Durchspielen (16.12.2026, Stand V2.35.1)

> Hinweis (21.12.2026): Dieser Bericht behandelt nur Akt I. Den Stand über Akt I–III enthält `docs/STORY-AUDIT-V2.54.md`.

Anlass: Der Projektinhaber möchte die Story erst als Gesamtergebnis erleben und nicht vorab jedes Kapitel spielen.
Diese Prüfung ordnet Akt I deshalb mit automatischen Tests ein. Sie ersetzt keinen Spieltest: Gemessen wird, was
sich messen lässt (Rechenaufwand, Übereinstimmung von Text und Lösung, Darstellung, Robustheit), nicht Spaß oder
gefühlte Schwierigkeit. Wiederholbar mit `npm run storyqa` (Einordnung) und `node tools/story-qa.cjs --facts`
(Hinweise neben der Lösung).

## 1. Schwierigkeit im Vergleich zu den Einsätzen
Methode: Derselbe Löser misst den Suchaufwand der 151 Einsätze ohne Portale (als eine Etage) und aller
46 Story-Missionen. Die Grenzen zwischen den Stufen liegen zwischen den Medianen der Einsätze
(Einfach 130, Mittel 11 T, Schwer 184 T, Experte 2,0 Mio; höchster Einsatz 4,0 Mio).

| Kapitel | Missionen nach Stufe der Einsätze | schwerste Mission |
|---|---|---|
| 1 Der Sockel | 4 × Einfach, 4 × Mittel | S6 (Mittel) |
| 2 Hochhausviertel | 2 × Mittel, 3 × Schwer, **3 × Experte** (seit V2.36.0: 2 × Mittel, 6 × Schwer) | H5 (1,1 Mio; seit V2.36.0 H8 mit 485 T) |
| 3 Die Galerie | 1 × Mittel, 6 × Schwer | G7 (Schwer) |
| 4 Brückenbezirk | 8 × Schwer (+ Werkstatt) | B5 (Schwer) |
| 5 Turmkrone | 1 × Mittel, 3 × Schwer, 3 × Experte | K6 (1,7 Mio) |
| 6 Rechenzentrum | 4 × Schwer, 4 × Experte | X6 (2,7 Mio) |

Befunde:
- **Kapitel 2 ist schwerer als Kapitel 3 und 4.** H4, H5 und H8 liegen auf Experte-Niveau, Kapitel 3 und 4 nur
  auf Schwer. Wer die Story ohne die Einsätze beginnt, trifft schon im zweiten Kapitel auf Experte-Rätsel.
- **Das Finale ist nicht schwerer als die schweren Einsätze.** X6 liegt bei 2,7 Mio, also im Experte-Bereich,
  nicht darüber. „Hyper“ unterscheidet sich derzeit durch die Kombination von Mechaniken auf engem Raum, nicht
  durch den Rechenaufwand.
- Einschränkung: Etagen machen ein Rätsel für Menschen schwerer, als der Suchaufwand zeigt (man sieht nicht alles
  gleichzeitig). Story-Bretter sind dafür kleiner (meist 5 × 5 statt bis 8 × 8).

## 2. Hinweise und Texte gegen die Lösung
Für jede Mission wurde aus der Lösung ausgelesen, welche Etagen jede Farbe durchläuft, wo sie sich teilt, wie sie
Kreuzungen durchquert und wo Ventile und Messpunkte liegen. Diese Fakten wurden mit Beschreibung, Hinweis 1 und 2
und dem Funkspruch vor der Mission verglichen.
- Alle Aussagen zu Etagen, Splittern, Kreuzungen, Ventilen und Messpunkten stimmen.
- Zwei Unschärfen korrigiert (V2.35.1): B3 („Cyan bleibt unten“ – Cyan wechselt kurz ins Mittelgeschoss) und
  H2 (Hinweis 1 missverständlich formuliert).
- Nicht automatisch geprüft: Himmelsrichtungen und Formulierungen wie „am Rand“; bei den neu erzeugten Missionen
  von Hand am Brett geprüft.
- Umfang: 115 Funksprüche mit zusammen etwa 1.700 Wörtern (etwa 9 Minuten Lesezeit), alle Texte zusammen
  etwa 5.500 Wörter. Keine Ziffern in Hinweisen, keine Auffälligkeiten bei Anführungszeichen oder Leerzeichen.
- Figuren in der richtigen Reihenfolge: Brandt (S2), Hydra-Werk (S3), HL-7 (S6), Direktor Vell (K1); Dr. Lorentz
  nur im Logbuch.

## 3. Darstellung
- Jeder Funkspruch vor einer Mission passt ohne Scrollen ins Fenster: bei 390 × 844 höchstens 62 % der Höhe,
  bei 375 × 667 (kleineres iPhone) höchstens 78 % (beides R1 mit Etagen-Erklärung).
- Übersicht aller 51 Bretter angesehen: einheitlicher Stil, keine Darstellungsfehler.
- Befund: **wenig Abwechslung bei den Brettgrößen** – 33 von 46 Missionen sind 5 × 5.

## 4. Robustheit (Zufallsbedienung)
Je Mission 70 zufällige Aktionen (Felder, Bauteile, Etagen, 3D, Drehen, Rückgängig, Zurücksetzen, Fluss testen,
Aufgabe, Auto), zusammen etwa 2.800 Aktionen.
- **Fehler gefunden und behoben (V2.35.1):** Der Aufgabe-Knopf (ⓘ) erzeugte bei jedem Antippen einen
  JavaScript-Fehler, auch in den Einsätzen (seit V2.18.0). Sichtbar war nur, dass die Beschriftung für
  Bildschirmleser nicht wechselte; die Aufgabe klappte trotzdem auf und zu. Neuer Test im Oberflächentest.
- Nach der Korrektur: keine Konsolenfehler, kein Scrollen, Spielstand der Einsätze unverändert.

## 5. Was offen bleibt
- Spielspaß, Verständlichkeit der Geschichte und gefühlte Schwierigkeit – nur durch Spielen prüfbar.
- Echtes iPhone (alle Tests in Chromium).
- Spieldauer: Es gibt keine Messwerte. Eine Möglichkeit wäre, nach der Einbindung die Zeit je Mission lokal im
  Spielstand mitzuschreiben.

## 6. Empfehlungen
1. ~~Kapitel 2 entschärfen~~ – erledigt in V2.36.0: H4 206 T, H5 259 T, H8 485 T (alle Schwer); Kapitel 2 jetzt
   2 × Mittel, 6 × Schwer.
2. Mehr Abwechslung bei den Brettgrößen in künftigen Akten (4 × 4 bis 6 × 6 gemischt, gelegentlich 6 × 7).
3. Ob das Finale über Experte liegen soll („Hyper“), ist eine Entscheidung; derzeit liegt es im Experte-Bereich.
