# Hydra-Logic V2.9.1 – Neues App-Icon und Logo

- Neues Logo (Rohr-„H“ mit drei Ausläufen) vom Projektinhaber, Quelldateien in `docs/icon/`.
- **Homescreen-Icon iPhone:** `assets/apple-touch-icon.png` (180 × 180, randlos, iOS rundet selbst ab).
- **Manifest (Android/Chrome):** Icons 192 und 512 (`purpose: any`) sowie ein maskierbares 512er-Icon (`purpose: maskable`, aus den Android-Adaptive-Vorlagen); Hintergrundfarbe an das Icon angepasst (`#0b0f1a`).
- **Browser-Tab:** `assets/favicon-64.png` (abgerundete Variante).
- **In der App:** Das Logo ersetzt das bisherige „H↗“-Zeichen oben auf dem Startbildschirm (`assets/hydra-logo.svg`).
- Service Worker speichert alle Icons offline; die Einzeldatei bettet Icons und Logo ein (Build bettet jetzt jeden Verweis auf `assets/` ein und bricht ab, wenn einer übrig bleibt). Die Build-Kennung umfasst alle Dateien in `assets/`.
- Neuer Test in `tests/startup.test.cjs`: Icon-Größen laut Manifest, iOS-Icon, Offline-Liste, Einbettung in der Einzeldatei.

Hinweis: iOS übernimmt das Homescreen-Icon beim Hinzufügen zum Home-Bildschirm. Eine bereits installierte App behält vermutlich das alte Icon, bis sie neu hinzugefügt wird (nicht auf dem Gerät geprüft).
