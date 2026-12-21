# Hydra-Logic V2.54.1 – Story-Audit: Texte, Begriffe, Prüfwerkzeuge

Grundlage: `docs/STORY-AUDIT-V2.54.md` (Audit der Story auf Stand V2.54.0). Keine Änderung an Brettern, Lösungen, XP oder Spielstand.

- **Texte korrigiert** (Funksprüche, Hinweise und Titel, die nicht zum Brett passten): K6 Einleitung (keine eigene Stufe „Hyper“, stattdessen „höchste Schwierigkeit der Story“), N4, N5, N7 „Spitzenlast“, U4, U8, D4, V3, V4, P7, W4, M7, C4 „Umgesetzt“, E3 „Notstrang“, E6.
- **Einheitlicher Begriff „Etage“** statt „Ebene“ in Oberfläche, Handbuch, Ansagen und aria-Labels (kleiner Tastentext „Etage N“).
- **Kurzerklärung „Neu: Gekappt“** beim ersten Störfall der Art „gekappt“ (E6).
- **Prüfwerkzeuge repariert:** `tools/story-play.cjs` schließt die Abschluss-Feier (brach seit V2.48.0 nach Kapitel 1 ab); `tools/fault-play.cjs` zählt nach dem Aktende aus dem Spielstand.
- **Neuer Browser-Test** `npm run test:logbook` (`tools/logbook-play.cjs`): tippt jeden Logbuch-Eintrag ab Akt II je HL-7-Entscheidung an; Einträge mit `choice` nur bei dieser Entscheidung.
- **Entscheidungen 21.12.2026** dokumentiert (ROADMAP, STORY-KAMPAGNE, STORY-GESAMTBILD): keine Stufe Hyper; ab Akt IV steigt die Schwierigkeit wieder; geheimes Ende zählt die Logbuch-Einträge des gewählten HL-7-Wegs (15 bzw. 17). Offen: wonach die Abschlusskarte leuchtet (für Akt IX).
- `tools/story-audit.cjs` wählt die 3D-Taste unabhängig vom Wortlaut ihrer Beschriftung; `tests/e2e_ui.py` erwartet die Handbuch-Überschrift „Etagen“.
