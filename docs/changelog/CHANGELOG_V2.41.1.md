# Hydra-Logic V2.41.1 – Messpunkte auf Etagen-Brettern sichtbar

Rückmeldung 18.12.2026 (Akt I, Kapitel 4, Mission 1 „Kontrollpunkt“): Nicht erkennbar, welche Farbe durch welchen
Messpunkt muss.

- **Fehler:** Auf Etagen-Brettern (Story) fehlte der Zelle die Farbangabe des Messpunkts. Statt der farbigen,
  gestrichelten Raute war nur ein weiß umrandetes Feld mit einem kaum lesbaren dunklen Buchstaben zu sehen. Seit
  V2.29.0 betroffen: alle Story-Missionen mit Messpunkt (B1, B2, B3, B7, B8, K4, X2, X6). Die Einsätze (flache
  Bretter) und die 3D-Ansicht waren nicht betroffen.
- **Korrektur:** Messpunkt-Felder bekommen ihre Leitungsfarbe; die Raute mit Kennbuchstabe erscheint in Cyan bzw.
  Violett, das Feld ist leicht eingefärbt. Ventil-Felder bekommen ihre Farbe auf demselben Weg.
- Prüfung B1: eindeutig lösbar (Solver: genau eine Lösung, Engine bestätigt). Messpunkt A liegt auf der unteren
  Etage in der Ecke rechts oben, Messpunkt B auf der oberen Etage am unteren Rand.
- Browser-Test: neue Prüfung, dass die Raute auf Etagen-Brettern in der Leitungsfarbe gezeichnet wird.
