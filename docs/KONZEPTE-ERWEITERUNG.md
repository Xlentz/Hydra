# Hydra-Logic – drei Konzepte zur Erweiterung (Entwurf, 15.12.2026)

Auftrag: das Spiel abwechslungsreicher machen, abseits neuer Level der Kampagne. Die drei Konzepte sind Vorschläge zur
Entscheidung, **nichts davon ist umgesetzt**. Aufwand und Laufzeiten sind Schätzungen, außer wo „gemessen“ steht.

Gemeinsame Grundlage, die alle drei nutzen: Spiellogik (`src/engine.js`), Solver und Generator sind reines JavaScript ohne
Abhängigkeiten. Gemessen (Node, Entwicklungsrechner, 20 Versuche je Größe): Der Generator baut ein eindeutiges 6 × 6-Level mit
zwei Farben im Median in 2 ms (höchstens 9 ms, 17 von 20 Versuchen erfolgreich), ein 7 × 7-Level mit Splitter im Median in
118 ms (höchstens 1,6 s, 15 von 20 erfolgreich). Auf dem iPhone ist das **nicht gemessen**; ich erwarte ein Vielfaches,
für kleine Bretter aber weiterhin unter einer Sekunde (Annahme).

---

## Konzept 1 · „Tagesschicht“ – ein gemeinsames Rätsel pro Tag

**Idee.** Jeden Tag gibt es eine Schicht aus drei Aufträgen (klein, mittel, groß). Alle Spieler bekommen an einem Datum
dieselben drei Bretter, weil sie aus dem Datum als Startwert erzeugt werden – ohne Server, auch offline.

**Ablauf.**
1. Startbildschirm: neue Karte „Tagesschicht 15.12.“ mit drei Feldern (○ ○ ○).
2. Die drei Aufträge werden nacheinander gelöst; gemessen werden Fehlversuche und Hinweise, optional die Zeit.
3. Ergebnis als teilbarer Text über das vorhandene Teilen-Menü, ohne das Rätsel zu verraten, z. B.
   `Hydra-Logic Tagesschicht 15.12. ★★★ ★★☆ ★★★ · Serie 6`.
4. **Serie** (aufeinanderfolgende Tage) und **Schichtbuch** (Kalender mit erledigten Tagen) im Profil.

**Warum es das Spiel abwechslungsreicher macht.** Ein fester täglicher Anlass zum Öffnen, auch wenn die Kampagne
durchgespielt ist; das Teilen bringt einen sozialen Vergleich ohne Konten oder Server.

**Technik.**
- Generator und Solver als Browser-Datei `src/daily.js` (aus `tools/levelgen2.cjs` und `tools/solver.cjs` abgeleitet), Startwert aus dem Datum.
- Bewährte Vorgaben je Auftrag (z. B. 6 × 6 zwei Farben · 7 × 7 mit Splitter oder Ventil · 7 × 7 drei Farben). Gelingt ein
  Startwert nicht, nimmt das Spiel deterministisch den nächsten – alle Geräte landen beim selben Brett.
- Spielstand: neuer Bereich `daily: { "2026-12-15": {stars:[3,2,3]} , streak }`; braucht eine Migration (Regel 1).
- Hinweistexte automatisch (wie Hinweis 1 und 3 der Erweiterungen).

**Risiken.**
- **Gleiche Bretter auf allen Geräten** hängen an exakt gleicher Rechnung; Zufallsgenerator ist schon deterministisch,
  Gleitkomma spielt keine Rolle (nur Ganzzahlen). Absichern mit einem Test, der für 365 Daten die Bretter festschreibt.
- Rechenzeit auf älteren iPhones (siehe oben, nicht gemessen); Abhilfe: Erzeugung im Hintergrund beim App-Start.
- Zeitzone: Datum lokal oder UTC? Vorschlag: lokales Datum, damit der Tag für den Spieler „richtig“ wechselt.

**Erster Schritt (klein).** Nur ein Auftrag pro Tag, ohne Kalender, mit Serie und Teilen-Text. Aufwand geschätzt 1–2 Sitzungen.

---

## Konzept 2 · „Störfall“ – Reparatur unter Druck

**Idee.** Ein neuer Spielmodus, der die Kampagne umkehrt: Das Brett startet mit einem **funktionierenden Netz**. Dann
meldet die Leitwarte einen Störfall, und der Spieler muss das Netz mit einem kleinen **Ersatzteilkoffer** wieder in Gang
bringen. Thematisch passt das genau zur „Technischen Leitwarte“.

**Störfall-Arten** (je Einsatz einer oder zwei):
- **Rohrbruch:** Ein Feld des Netzes wird zum Hindernis.
- **Neuer Abnehmer:** Eine zusätzliche Senke muss mitversorgt werden (z. B. per Splitter).
- **Ventil klemmt:** Ein Ventil dreht seine Richtung.
- **Sperrzone:** Eine Reihe darf nicht mehr benutzt werden.

**Ablauf.** Einsatzmeldung („Rohrbruch in Sektor C4“) → Netz zeigt die Unterbrechung → Spieler baut um: Er darf
vorhandene Teile entfernen und drehen, neue Teile nur aus dem Koffer. Wertung: wenige geänderte Felder = 3 Sterne
(„minimaler Eingriff“). Ein Einsatz besteht aus drei Störfällen hintereinander am selben Netz.

**Warum es das Spiel abwechslungsreicher macht.** Andere Denkrichtung: nicht „finde den Weg“, sondern „finde die
kleinste Änderung“. Bekannte Kampagnenbretter bekommen ein zweites Leben, ohne neue Level zu bauen.

**Technik.**
- Startnetz = Referenzlösung eines vorhandenen Levels (alle 256 haben eine). Störfall per Regel einsetzen, danach mit dem
  Solver prüfen, dass eine Reparatur mit dem Koffer möglich ist, und die minimale Änderungszahl bestimmen (Solver erweitern:
  vorhandene Teile zählen nicht gegen das Inventar, Änderungen werden gezählt).
- Oberfläche: vorhandener Spielbildschirm; neu sind die Einsatzmeldung, die Markierung der geänderten Felder und der
  Zähler „Eingriffe“.

**Risiken.** Der Solver muss „Änderungen zählen“ lernen – das ist der größte Teil der Arbeit. Spieler könnten das ganze
Netz abreißen und neu bauen; das ist erlaubt, kostet aber Sterne.

**Erster Schritt (klein).** Nur „Rohrbruch“, ein Störfall pro Einsatz, Startnetze aus den Leveln der Stufe Einfach und
Mittel. Aufwand geschätzt 2–3 Sitzungen.

---

## Konzept 3 · „Konstrukteur“ – eigene Rätsel bauen und per Link teilen

**Idee.** Ein Baukasten: Der Spieler setzt Quellen, Senken, Hindernisse, Portale, Messpunkte und Ventile auf ein leeres
Brett und legt seine Lösung. Die App prüft mit dem Solver, ob das Rätsel **eindeutig** lösbar ist, und erzeugt einen
**Link**, der das Rätsel enthält. Wer den Link öffnet, spielt das Rätsel – ohne Server und ohne Konto.

**Ablauf.**
1. Einstellungen oder Start → „Konstrukteur“. Brettgröße wählen (5 × 5 bis 8 × 8).
2. Bauen: Werkzeugleiste mit Quelle, Senke, Hindernis, Portal, Messpunkt, Ventil; Lösung wie im Spiel legen.
3. Prüfen: Solver zählt die Lösungen. Ergebnis: „eindeutig“, „3 Lösungen – setze ein Hindernis“ oder „nicht lösbar“.
   Als Hilfe schlägt die App das Feld vor, das die meisten Alternativen ausschließt (wie der Generator).
4. Teilen: Link `…/Hydra/?bau=<Code>` über das vorhandene Teilen-Menü. Der Empfänger bekommt die Karte
   „Rätsel von einem Freund“ und spielt es im normalen Spielbildschirm.

**Warum es das Spiel abwechslungsreicher macht.** Spieler werden selbst zu Rätselautoren; jedes geteilte Rätsel ist neu.
Gleichzeitig ein Werkzeug für dich als Projektinhaber, um Level am iPhone zu entwerfen.

**Technik.**
- Level kompakt kodieren (Brett, Endpunkte, Hindernisse, Inventar; ohne Lösung) und als Base64-URL anhängen; ein 8 × 8-
  Rätsel passt geschätzt in unter 100 Zeichen.
- Solver im Browser (wie Konzept 1). Für 8 × 8 mit mehreren Farben kann die Zählung lange dauern (in der Werkzeugkette
  bis zu Minuten); daher Abbruch nach einer festen Knotenzahl mit der Meldung „zu komplex zum Prüfen“.
- Geteilte Rätsel landen in einer Liste „Empfangene Rätsel“ (lokal); Speicherformat-Erweiterung mit Migration.

**Risiken.** Bedienung des Editors auf 390 px Breite ist die eigentliche Herausforderung (viele Werkzeuge, kleine Felder).
Geteilte Links können beliebigen Inhalt tragen: Der Import muss streng prüfen (`validateLevel`) und Texte maskieren.

**Erster Schritt (klein).** Nur Quellen, Senken, Hindernisse, Gerade und Bogen; Prüfen und Link teilen.
Aufwand geschätzt 2–3 Sitzungen.

---

## Weitere Ideen in Kurzform (nicht ausgearbeitet)

- **Netzkarte:** Die Kampagne als Stadtplan; jede gelöste Mission versorgt einen Block, Stufen sind Stadtteile.
- **Effizienz-Wertung:** Zusätzliches Abzeichen, wenn eine Mission mit weniger Teilen als vorgesehen gelöst wird
  (nur wo der Solver das zulässt).
- **Zen-Modus:** Endlos neue kleine Bretter aus dem Generator, ohne Sterne und ohne Zeit.

## Empfehlung

Zuerst **Konzept 1 (Tagesschicht)** im kleinen ersten Schritt: geringster Aufwand, sofort spürbarer Mehrwert, und der dafür
nötige Browser-Generator ist auch die Grundlage für Konzept 3 und den Zen-Modus. Danach Konzept 2 oder 3 nach deiner Wahl.
