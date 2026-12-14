# Hydra-Logic V2.20.1 – Bauteilleiste robuster

## Anlass
Die Browser-Tests auf GitHub schlugen für V2.20.0 fehl (lokal bestanden): Bei 320 px Breite stand in den zehn Leveln
mit vier Bauteilarten die Beschriftung „Entfernen“ bzw. „Kreuzung“ 1 px über den Knopfrand.
Ursache: Auf GitHub ist die Schrift Inter nicht installiert, die Ersatzschrift DejaVu Sans ist breiter.
Auf dem iPhone gilt die Systemschrift; die Online-Version V2.20.0 war bei 390 px nicht betroffen (dort bestand der Test auch auf GitHub).

## Änderung
- Enge Bauteilleiste (vier Bauteilarten): Schrift 10 statt 10,5 px.
- Bis 360 px Breite: Schrift 8,5 px, Drehknopf 44 px, Abstand 2 px; Bauteilknöpfe dadurch 48 statt 45 px breit.
- Gemessen mit Inter, DejaVu Sans und Liberation Sans: längste Beschriftung bei 320 px höchstens 42 px im 46 px breiten Knopf,
  bei 390 px höchstens 48 px im 53 px breiten Knopf.
- Spielstand, Level und Regeln unverändert.

## Roadmap
- Stichproben V2.20.0 (Mittel 46/49, Schwer 69/73, Experte 55/58) vom Projektinhaber freigegeben.
