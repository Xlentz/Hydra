# Hydra-Logic V2.71.0 – Akt V, Kapitel 28 „Probelauf“

- **Kapitel 28:** 9 Missionen (je 1.000 XP) und die Werkstatt „Turbinenlager“ (100 XP), alle in Phasen. Erstmals Nachwachsen mit Umspannern: Nach einer
  Phase bricht eine neue Werksquelle auf (oder zwei), oder an derselben Quelle kommt ein neuer Abnehmer dazu. Ein bis zwei Etagen, drei Aufgaben mit drei Phasen.
- **Logbuch:** Eintrag „Probelauf, Blatt drei“.
- **HL-7:** Wer den Leitrechner neu gestartet hat, bekommt in zwei Missionen dessen Funksprüche.
- **Fenster „Nachgewachsen“:** unterscheidet neue Quelle, neue Werksquelle und neuen Abnehmer. Der Funkspruch erklärt, dass ein Umspanner ohne passende
  Senke auf eine spätere Phase wartet; leitet man trotzdem Werksstrom hinein, nennt die Meldung den Grund.
- **Behoben:** Die Zielanzeige über dem Brett wurde abgeschnitten, wenn eine geteilte Werksquelle, eine weitere Farbe und der Eingriffszähler zusammenkommen, mit
  breiterer Schrift auch in Kapitel 19 bei zweistelligem Zähler („10/10“). Sie misst sich jetzt selbst: erst nur Buchstaben, dann enger gesetzt.
- **Meldungen gekürzt:** drei Texte beim Einsetzen und Antippen, die mit breiterer Schrift nicht in zwei Zeilen passten.
- **Werkzeuge:** `tools/phasegen.cjs` erzeugt Phasen mit Umspannern (Spec `trafo`); `tools/phase-play.cjs` prüft Zielanzeige, Kopfzeile, Bauteil-Namen und Meldung
  in jeder Phase statt nur in der ersten.
- Kapitel 1–27, Einsätze und Format des Spielstands unverändert.
