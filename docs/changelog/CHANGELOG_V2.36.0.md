# Hydra-Logic V2.36.0 – Story in der App

## Story „Hydra wächst“ ist Teil der App
- **Startbildschirm:** neue Karte „Story“ unter „Nächste Mission“ mit Kapitel, Fortschritt im Kapitel, nächster
  Mission und dem Knopf „Story beginnen“ bzw. „Story fortsetzen“. Der Knopf oben rechts in der Karte (z. B. „2/9 ›“)
  öffnet die Story-Übersicht. Der Systemstatus zeigt die vier Stufen jetzt als Kacheln in einer Zeile, damit alles
  bei 390 × 844 ohne Scrollen passt.
- Die Rang-Karte erscheint erst ab den ersten XP (neue Spieler sehen dafür die Einführung und die Story-Karte).
- **XP:** Story-Missionen zählen zum Rang. Kapitel 1–2: 100 XP, Kapitel 3–4: 200 XP, Kapitel 5: 400 XP,
  Kapitel 6 (Hyper): 800 XP, Werkstatt: 100 XP; nur beim ersten Lösen. Akt I zusammen 14.300 XP. Das Siegfenster
  zeigt die gewonnenen XP.
- **Spielstand:** Der Story-Fortschritt (gelöste Missionen mit Sternen, Logbuch, Entscheidungen, Etagen-Hinweis)
  liegt jetzt im Spielstand unter `story` und wird mit exportiert und importiert. Die Format-Version bleibt 2.
- **Übernahme:** Wer die Story vorher unter `?story` gespielt hat, behält den Fortschritt. Er wird beim ersten Start
  einmalig übernommen (bessere Sterne gewinnen), die XP dafür werden gutgeschrieben, der alte Speicherschlüssel wird
  gelöscht.
- **Zurücksetzen:** „Story-Fortschritt zurücksetzen“ gibt es in der Story-Übersicht und in den Einstellungen; dabei
  werden die mit der Story verdienten XP abgezogen. „Fortschritt der Einsätze zurücksetzen“ (bisher „Gesamten
  Fortschritt zurücksetzen“) lässt die Story und die Einstellungen unberührt.
- Handbuch: „Ebenen“ und „Schacht“ ohne den Zusatz „(Prototyp)“.
- Der Prototyp-Link `?ebenen` entfällt (Kapitel 1 deckt ihn ab); `?story` öffnet weiter direkt die Story-Übersicht.

## Story Kapitel 2 entschärft
- H4 „Treppenhaus“, H5 „Doppelsteiger“ und H8 „Zwei Türme“ auf Schwer-Niveau (vorher Experte). Kapitel 2 liegt
  damit zwischen Mittel und Schwer, wie Kapitel 3 und 4. Texte von H4 und Hinweis 2 von H8 angepasst; der
  Logbuch-Eintrag in H5 sitzt hinter einer anderen Wand.

## Technik
- Übungslevel des Ebenen-Prototyps nach `tools/layers-proto.cjs` verschoben (bleiben Prüffälle für Engine und
  Lösungszähler).
- Neuer Test `tests/story-save.test.cjs` (Laden, Übernahme, Bereinigung, XP).
