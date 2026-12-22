# Hydra-Logic V2.60.0 – Akt IV, Kapitel 23 „Wachstumsschub“

- **Kapitel 23 „Wachstumsschub“:** 8 Missionen und die Werkstatt „Notaggregat“, je 900 XP (Werkstatt 100). Erstmals drei Phasen in
  der Story: Zweimal wächst eine Quelle nach, und oft war die erste Lage von Cyan am Ende doch die richtige. Dazwischen zwei
  Störfälle: „Nebenwirkung“ (Riss und neuer Abnehmer) und „Umgepolt“ (gekappte Quelle).
- **Nachwachsen:** Beim Phasenwechsel gehen ungenutzte Teile ins Lager zurück, das stromführende Netz bleibt stehen. Bisher blieben sie
  liegen; bei drei Phasen hätte ein nach Phase 2 liegen gebliebenes Teil das Ziel von Phase 3 unerreichbar gemacht. Gilt auch für die
  Kapitel 19–22, deren Ziele sich nicht ändern. Erklärung im Handbuch und im Fenster „Nachgewachsen“ ergänzt.
- **Generator** `tools/phasegen.cjs`: Spec-Felder `fit`, `maxWalls`, `minPieces` und `reroute` finden drei Phasen auch über zwei und drei
  Etagen. `tools/phase-play.cjs` löst jetzt auch gemischte Kapitel mit Störfällen und Neubauten.
- **Test:** Hindernisse und feste Teile dürfen nie auf Quellen oder Senken liegen, auch nicht auf später erscheinenden.
- Keine Änderung am Spielstand-Format.
