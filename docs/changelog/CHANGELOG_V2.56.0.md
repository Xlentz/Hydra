# Hydra-Logic V2.56.0 – Akt IV „Zwei Köpfe“, Kapitel 19 „Nachwuchs“

- **Akt IV beginnt:** Kapitel 19 „Nachwuchs“ mit 8 Missionen und der Werkstatt „Reserveverteiler“, alle in zwei Phasen
  (Mechanik „Nachwachsen“ aus dem Prototyp V2.55.0). Öffnet nach dem Finale von Akt III; Rückblick „Bisher …“, Logbuch-Eintrag
  „Baugenehmigung Turm 7“ (L18), Textvarianten je HL-7-Entscheidung, Abschluss-Feier, neues Teil „Reserveverteiler“.
- **XP:** Kapitel 19–20 je 700, 21–22 je 800, 23 je 900, 24 je 1.500 (Tabelle für den ganzen Akt), Werkstatt 100.
- **Phasen in der Story:** Ist das Netz geschlossen, erscheint „Nachgewachsen“ mit Nachschub und Ziel; das Netz bleibt
  stehen, ab Phase 2 zählt der Eingriffszähler. Verlassen und Wiederbetreten setzt in der laufenden Phase fort (Spielstand
  `story.phases`, bereinigt beim Laden und Import, gelöscht nach dem Sieg). Alle Phasen-Ziele erreicht = ein Funkspruch.
  Kurzerklärung „Neu: Nachwachsen“ bei der ersten Mission, Handbuch-Eintrag „Nachwachsen“.
- **Fehlerschutz:** Missions-IDs müssen über alle Kapitel eindeutig sein. Der erste Entwurf von Kapitel 19 benutzte W1–W8,
  die es in Kapitel 15 schon gibt; Build und Test prüften nur innerhalb eines Kapitels. Jetzt prüfen beide über alle Kapitel.
- **Werkzeuge:** `tools/storybuild.cjs` erzeugt Phasen-Missionen (`spec.grow`, `growText`); `tools/phase-play.cjs --story N`
  löst ein Kapitel und prüft den Wiedereinstieg; `tools/story-audit.cjs` berücksichtigt die Phase 1; `tools/story-play.cjs`
  verweist bei Phasen-Kapiteln auf `phase-play`.
- **Tests:** `tests/phase.test.cjs` prüft auch die Story-Missionen; `tests/story-save.test.cjs` prüft `story.phases` und den
  Funkspruch für Phasen-Ziele; `tests/e2e_ui.py` prüft den Wiedereinstieg in Phase 2.
- Bestehende Spielstände bleiben gültig (neues Feld nur optional).
