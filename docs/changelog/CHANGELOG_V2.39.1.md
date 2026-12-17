# Hydra-Logic V2.39.1 – Funkreserve sichtbar machen

Rückmeldung 17.12.2026: Die Funkreserve war nicht zu sehen, bevor man einen Hinweis öffnete; es fehlte das Bewusstsein,
sparsam damit umzugehen. Bisher wurde keine benötigt.

- **Story-Übersicht:** eigene Karte „FUNKRESERVE“ ganz oben (vor dem Startknopf) mit Anzahl und Balken
  (▮ je Funkspruch), Regel und „Sparsam einsetzen: Nachschub gibt es nur für Logbuch-Funde und Werkstatt-Aufträge“,
  dazu die bisher eingesetzten Funksprüche. Der Hinweis auf der Logbuch-Karte entfällt.
- **Startbildschirm:** Anzeige „📻 n“ auf der Story-Karte.
- **Spielkopf in Story-Missionen:** „📻 n“ unter den XP (wo in den Einsätzen die Sterne stehen); sinkt sofort nach
  einem Kauf.
- **Einmalige Erklärung:** Beim ersten Öffnen der Story erklärt Mira die Funkreserve („die Leitung ist knapp“).
  Merker `story.hint.radio`; `storyClean` erhält ihn (vorher wurde nur `hint.layers` übernommen). Kein Bruch alter
  Spielstände: fehlender Merker = Erklärung erscheint einmal.
- Hinweis-Dialog: „Sparsam einsetzen.“ bzw. „Achtung: dein letzter Funkspruch.“ beim letzten Funkspruch.
