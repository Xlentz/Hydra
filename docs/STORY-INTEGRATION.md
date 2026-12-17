# Story in die App einbinden – Umsetzungsplan (16.12.2026, umgesetzt in V2.36.0)

Entscheidungsvorlage zu Frage 6 in `docs/STORY-KAMPAGNE.md`. **Umgesetzt in V2.36.0** (Abweichung: die Rang-Karte
erscheint erst ab den ersten XP, damit der Startbildschirm für neue Spieler mit Einführungstext ohne Scrollen passt). Heute ist die Story ein
versteckter Prototyp (`index.html?story`) mit eigenem Fortschritt unter `hydra-logic-story-proto`; der Spielstand
der Missionen bleibt unberührt.

## 1. Was sich für Spieler ändert
- **Startbildschirm:** neue Karte „Story · Hydra wächst“ unter „Nächste Mission“: Kapitel, Fortschrittsbalken,
  Knopf mit dem Titel der nächsten Story-Mission. Die Karte „Nächste Mission“ (Einsätze) bleibt darüber.
  Bei 390 × 844 muss der Startbildschirm weiter ohne Scrollen passen; dafür würde der Systemstatus je Stufe
  von vier Balken auf eine Zeile mit vier Kacheln verkleinert.
  Entwurf als Bild: `docs/entwurf/startbildschirm-story-entwurf.png` (links heute, rechts Entwurf; nur nachgestellt,
  nicht in der App). Gemessen bei 390 × 844: Inhalt 844 px, also ohne Scrollen. Bei 320 × 568 scrollt der
  Startbildschirm schon heute (806 px), mit Entwurf 879 px.
- **Story-Übersicht** wie im Prototyp (aufklappbare Kapitel, Werkstatt), Kopfzeile „STORY“ statt „STORY · PROTOTYP“.
- **XP und Sterne:** Story-Missionen bringen XP zum selben Rang wie die Einsätze; Sterne nach derselben Regel
  (3 ohne Hinweis und mit höchstens 3 Fehlversuchen).
- **Handbuch:** Einträge „Ebenen“ und „Schacht“ ohne „(Prototyp)“.
- Der Prototyp-Link `?ebenen` (4 Übungslevel) entfällt; seine Inhalte deckt Kapitel 1 ab. `?story` bleibt als
  Direktaufruf erhalten.

## 2. Spielstand (Regel 1: Spielstände nie brechen)
- Neuer optionaler Schlüssel im bestehenden Spielstand (`hydra-logic-v2-save`), Format-Version bleibt 2:
  `story: { done: { <Missions-ID>: <Sterne 1–3> } }` – dieselbe Form wie im Prototyp.
- **Migration beim Laden:** fehlt `story`, wird `{done:{}}` angelegt. Gibt es noch `hydra-logic-story-proto`,
  wird dessen Fortschritt einmalig übernommen (bessere Sterne gewinnen) und der alte Schlüssel gelöscht.
- **XP für übernommenen Fortschritt:** Vorschlag: einmalig gutschreiben (sonst hätten Prototyp-Spieler die
  Story „umsonst“ gespielt). Alternative: keine Gutschrift.
- **Export/Import:** `story` wird mit exportiert; ein Import ohne `story` (ältere Datei) ergibt `{done:{}}`,
  ungültige Einträge (unbekannte ID, Sterne außerhalb 1–3) werden verworfen.
- **Zurücksetzen getrennt** (Wunsch Projektinhaber 16.12.2026): Die Story lässt sich separat zurücksetzen, damit sie
  nach neuen Inhalten von vorn durchgespielt werden kann – Knopf „Story-Fortschritt zurücksetzen“ in der
  Story-Übersicht (gibt es schon im Prototyp) und zusätzlich in den Einstellungen. Entschieden (16.12.2026): Dabei werden auch die mit der Story
  verdienten XP abgezogen, sonst ließen sich durch Wiederholen beliebig XP sammeln. „Fortschritt zurücksetzen“ der
  Missionen lässt die Story unberührt.
- Bretter werden wie bei den Einsätzen nicht gespeichert.

## 3. XP-Vorschlag
| Kapitel | Missionen | XP je Mission | Summe |
|---|---|---|---|
| 1 Der Sockel, 2 Hochhausviertel | 16 | 100 | 1.600 |
| 3 Die Galerie, 4 Brückenbezirk | 15 | 200 | 3.000 |
| 5 Turmkrone | 7 | 400 | 2.800 |
| 6 Rechenzentrum (Hyper) | 8 | 800 | 6.400 |
| Werkstatt-Aufgaben | 5 | 100 | 500 |
| **Story gesamt** | 51 | | **14.300** |

Zum Vergleich: alle 256 Einsätze zusammen 99.900 XP; höchster Rang „Hydra-Meister“ ab 9.000 XP. Die Werte folgen
der Stufen-Logik (Einfach 100 … Experte 800). XP gibt es nur beim ersten Lösen, wie bei den Einsätzen.

## 4. Tests
- Node: Migration (ohne `story`, mit Prototyp-Schlüssel, mit ungültigen Einträgen), Export/Import-Rundlauf,
  XP-Vergabe nur beim ersten Lösen.
- Browser (`tests/e2e_ui.py`): Story-Karte auf dem Startbildschirm, kein Scrollen bei 390 × 844 und 320 px Breite,
  Übernahme des Prototyp-Fortschritts, XP nach einer Story-Mission, Zurücksetzen.
- Update-Test: installierte App mit altem Spielstand → neue Version → Spielstand und Story-Fortschritt erhalten.

## 5. Aufwand und Risiken
- Aufwand (Schätzung): eine Arbeitssitzung für Speicher, Migration und Tests, eine für Startbildschirm und
  Screenshots.
- Risiko Startbildschirm: Platz bei 390 × 844 ist knapp; deshalb zuerst ein Entwurf zur Freigabe.
- Risiko Rang: Wer die Story spielt, steigt schneller im Rang auf. Ist gewollt, sollte aber bewusst entschieden sein.

## 6. Später (nicht Teil dieses Schritts)
- **Hyper als eigene Stufe** in der Missionsübersicht (Frage 5): Die Hyper-Missionen sind Ebenen-Level und
  passen nicht ins Datenmodell der Einsätze (Level-IDs, `tools/tiers.cjs`, Solver). Vorschlag: eigener Abschnitt
  „Hyper“ in der Missionsübersicht, gespeist aus Kapitel 6 und späteren Hyper-Paketen, geöffnet nach Abschluss
  der Story.

## 7. Entscheidungen für den Projektinhaber
Entschieden am 16.12.2026: Nr. 2 (XP wie Abschnitt 3), Nr. 3 (Prototyp-Fortschritt übernehmen, XP gutschreiben)
und Nr. 4 (`?ebenen` entfällt) – jeweils ja, wie vorgeschlagen. Entschieden am 16.12.2026 (zweite Runde): Nr. 1 ja (Story-Karte auf dem Startbildschirm wie im Entwurf);
XP-Abzug beim Story-Zurücksetzen ja; Werkstatt bleibt ein kleines Rätsel. Damit ist die Einbindung freigegeben.

1. Story auf dem Startbildschirm einbinden (ja/nein)?
2. XP wie in Abschnitt 3 oder andere Werte?
3. Prototyp-Fortschritt übernehmen und XP dafür gutschreiben?
4. `?ebenen` entfernen?
