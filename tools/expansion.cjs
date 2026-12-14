// Erweiterungen: neue Level für bestimmte Stufen, angehängt ans Ende der Stufen.
//   Erweiterung 1 (V2.13.0): IDs 151–174, Mittel und Schwer, Paket pack-10.
//   Erweiterung 2 (V2.15.0): IDs 175–200, Einfach und Experte, Paket pack-11.
//   Erweiterung 3 (V2.19.0): ab ID 201, neue Mechaniken Kreuzung und Messpunkt, Paket pack-12 (zuerst 201–206 Einführung).
//   Erweiterung 4 (V2.22.0): IDs 237–256, neue Mechanik Ventil, je 5 Level pro Stufe, Paket pack-13.
// Hilfswerkzeug, nicht Teil des Builds.
//   node tools/expansion.cjs gen <cacheDir> [id …]        erzeugt je ID Kandidaten mit genau 1 Lösung im Kennzahl-Band der Stufe
//   node tools/expansion.cjs show <cacheDir> <id>         zeigt die Kandidaten als Text
//   node tools/expansion.cjs apply <cacheDir> <kapitel>   schreibt das Paket der Erweiterung (PICK, T) und hängt die IDs an die Stufen
//   Umgebungsvariablen TRIES und MAXNODES begrenzen die Suche (teure Plätze, z. B. zwei Splitter oder Experte).
global.window = global; require('../src/engine.js');
const fs = require('fs'), path = require('path');
const { generate, render } = require('./levelgen2.cjs');
const { score } = require('./difficulty.cjs');
const C = (id, o = {}) => ({ id, ...o });
const E = 'Einfach', M = 'Mittel', S = 'Schwer', X = 'Experte';
const BAND = { Einfach: [1, 4], Mittel: [4, 6.5], Schwer: [6.5, 8], Experte: [8, 9.6] };
const PACKS = {
  10: { file: 'pack-10-erweiterung-1.json', title: 'Erweiterung 1 · Netzverbund', sector: 'Netzverbund', from: 151, to: 174 },
  11: { file: 'pack-11-erweiterung-2.json', title: 'Erweiterung 2 · Leitstand', sector: 'Leitstand', from: 175, to: 200 },
  12: { file: 'pack-12-erweiterung-3.json', title: 'Erweiterung 3 · Knotenpunkte', sector: 'Knotenpunkt', from: 201, to: 236 },
  13: { file: 'pack-13-erweiterung-4.json', title: 'Erweiterung 4 · Ventile', sector: 'Ventilstation', from: 237, to: 256 }
};
// Stufe, Brett, Farben (forks = Splitter; switch = Weichenprüfung, nur in den historischen Einträgen bis 197), Portalpaare, Teilezahl (min–max),
// optional weitere Vorgaben für den Generator (crosses = Kreuzungen, checkpoints = Messpunkte, len)
const SLOTS = {
  // Erweiterung 3: Einführung Kreuzung (201–203) und Messpunkt (204–206), ans Ende von Einfach
  201: [E, 5, 5, [C('A'), C('B')], 0, [5, 10], { crosses: 1 }],
  202: [E, 6, 6, [C('A'), C('B')], 0, [8, 14], { crosses: 1 }],
  203: [E, 6, 6, [C('A'), C('B')], 0, [9, 16], { crosses: 2 }],
  204: [E, 5, 5, [C('A')], 0, [7, 12], { checkpoints: 1, len: [6, 10] }],
  205: [E, 6, 6, [C('A'), C('B')], 0, [9, 16], { checkpoints: 2, len: [4, 8] }],
  206: [E, 6, 6, [C('A'), C('B')], 0, [9, 16], { crosses: 1, checkpoints: 1, len: [4, 8] }],
  151: [M, 6, 6, [C('A'), C('B'), C('C')], 0, [9, 16]],
  152: [M, 7, 6, [C('A'), C('B'), C('C')], 0, [10, 18]],
  153: [M, 7, 6, [C('A', { forks: 1 }), C('B')], 0, [10, 18]],
  154: [M, 7, 7, [C('A', { forks: 1 }), C('B')], 0, [11, 19]],
  155: [M, 6, 6, [C('A', { switch: true }), C('B')], 0, [9, 16]],
  156: [M, 7, 7, [C('A', { switch: true }), C('B')], 0, [10, 18]],
  157: [M, 7, 6, [C('A', { forks: 1 })], 1, [9, 16]],
  158: [M, 7, 7, [C('A', { forks: 1 }), C('B')], 1, [10, 18]],
  159: [M, 7, 6, [C('A', { switch: true })], 1, [9, 16]],
  160: [M, 7, 7, [C('A'), C('B'), C('C')], 1, [10, 18]],
  161: [M, 7, 7, [C('A', { forks: 2 }), C('B')], 0, [12, 20]],
  162: [M, 7, 7, [C('A', { forks: 1 }), C('B'), C('C')], 0, [12, 20]],
  163: [S, 8, 7, [C('A'), C('B'), C('C')], 0, [18, 28]],
  164: [S, 8, 7, [C('A'), C('B'), C('C')], 1, [17, 28]],
  165: [S, 7, 7, [C('A', { forks: 1 }), C('B', { forks: 1 })], 0, [14, 24]],
  166: [S, 8, 7, [C('A', { forks: 1 }), C('B')], 1, [13, 22]],
  167: [S, 8, 8, [C('A', { switch: true }), C('B')], 0, [14, 24]],
  168: [S, 8, 7, [C('A', { switch: true }), C('B')], 1, [13, 22]],
  169: [S, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 0, [15, 26]],
  170: [S, 7, 7, [C('A', { forks: 2 }), C('B')], 0, [15, 26]],
  171: [S, 8, 8, [C('A', { forks: 1 }), C('B')], 2, [14, 24]],
  172: [S, 8, 8, [C('A', { switch: true }), C('B'), C('C')], 0, [15, 26]],
  173: [S, 8, 8, [C('A'), C('B'), C('C')], 2, [17, 28]],
  174: [S, 8, 7, [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C')], 0, [16, 28]],
  // Erweiterung 2: Einfach (Übung zwischendurch, kleine Bretter, höchstens eine Mechanik)
  175: [E, 5, 5, [C('A')], 0, [5, 10]],
  176: [E, 6, 5, [C('A'), C('B')], 0, [6, 12]],
  177: [E, 6, 6, [C('A', { forks: 1 })], 0, [6, 12]],
  178: [E, 6, 6, [C('A', { switch: true })], 0, [6, 12]],
  179: [E, 6, 6, [C('A', { len: [4, 7] })], 1, [5, 11]],
  180: [E, 6, 6, [C('A'), C('B')], 0, [7, 12]],
  181: [E, 6, 6, [C('A', { forks: 1 })], 0, [7, 12]],
  182: [E, 6, 6, [C('A', { switch: true })], 0, [7, 12]],
  183: [E, 6, 6, [C('A'), C('B')], 1, [6, 12]],
  184: [E, 6, 6, [C('A', { forks: 1 }), C('B')], 0, [8, 13]],
  185: [E, 6, 6, [C('A', { len: [4, 7] })], 1, [6, 12]],
  186: [E, 6, 6, [C('A'), C('B'), C('C')], 0, [8, 13]],
  187: [E, 6, 6, [C('A', { switch: true }), C('B')], 0, [8, 13]],
  // Erweiterung 2: Experte (kombinierte Mechaniken, große Bretter)
  188: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 1, [18, 30]],
  189: [X, 8, 8, [C('A', { forks: 1 }), C('B', { forks: 1 })], 1, [18, 30]],
  190: [X, 8, 8, [C('A', { switch: true }), C('B'), C('C')], 1, [18, 30]],
  191: [X, 8, 8, [C('A', { forks: 2 }), C('B')], 1, [18, 30]],
  192: [X, 8, 8, [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C')], 2, [20, 32]],
  193: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 2, [18, 30]],
  194: [X, 8, 8, [C('A', { switch: true }), C('B')], 2, [18, 30]],
  195: [X, 8, 8, [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C')], 1, [20, 32]],
  196: [X, 8, 8, [C('A', { forks: 2 }), C('B'), C('C')], 0, [20, 32]],
  197: [X, 8, 8, [C('A', { switch: true }), C('B'), C('C')], 0, [20, 32]],
  198: [X, 8, 8, [C('A', { forks: 1 }), C('B', { forks: 1 })], 2, [18, 30]],
  199: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 0, [20, 32]],
  200: [X, 8, 8, [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C')], 0, [20, 32]],
  // Erweiterung 3: Mittel (Kreuzung, Messpunkt, einzeln oder mit Splitter/Portal)
  207: [M, 6, 6, [C('A'), C('B')], 0, [10, 20], { crosses: 1 }],
  208: [M, 6, 6, [C('A'), C('B')], 0, [10, 20], { checkpoints: 1, len: [3, 7] }],
  209: [M, 7, 7, [C('A'), C('B')], 0, [10, 20], { crosses: 2 }],
  210: [M, 7, 7, [C('A'), C('B')], 0, [10, 20], { checkpoints: 2, len: [3, 7] }],
  211: [M, 7, 7, [C('A', { forks: 1 }), C('B')], 0, [10, 20], { crosses: 1 }],
  212: [M, 7, 7, [C('A'), C('B')], 0, [10, 20], { crosses: 1, checkpoints: 1, len: [3, 7] }],
  213: [M, 6, 6, [C('A'), C('B'), C('C')], 0, [10, 20], { crosses: 1 }],
  214: [M, 7, 7, [C('A', { forks: 1 }), C('B')], 0, [10, 20], { checkpoints: 1, len: [3, 7] }],
  215: [M, 7, 7, [C('A'), C('B')], 1, [10, 20], { crosses: 1 }],
  216: [M, 7, 7, [C('A'), C('B'), C('C')], 0, [10, 20], { checkpoints: 1, len: [3, 7] }],
  // Erweiterung 3: Schwer (Kreuzung und Messpunkt kombiniert, dazu Splitter oder Portal)
  217: [S, 7, 7, [C('A'), C('B')], 0, [14, 26], { crosses: 2, checkpoints: 1 }],
  218: [S, 7, 7, [C('A', { forks: 1 }), C('B')], 0, [14, 26], { crosses: 1, checkpoints: 1 }],
  219: [S, 7, 7, [C('A'), C('B'), C('C')], 0, [14, 26], { crosses: 2 }],
  220: [S, 8, 8, [C('A'), C('B')], 1, [10, 26], { crosses: 1, checkpoints: 1 }],
  221: [S, 7, 7, [C('A', { forks: 1 }), C('B'), C('C')], 0, [14, 26], { crosses: 1 }],
  222: [S, 7, 7, [C('A'), C('B')], 0, [14, 26], { crosses: 1, checkpoints: 2 }],
  223: [S, 7, 7, [C('A'), C('B'), C('C')], 0, [14, 26], { checkpoints: 2 }],
  224: [S, 7, 7, [C('A', { forks: 1 }), C('B')], 1, [14, 26], { crosses: 2 }],
  225: [S, 7, 7, [C('A'), C('B'), C('C')], 0, [14, 26], { crosses: 1, checkpoints: 1 }],
  226: [S, 7, 7, [C('A', { forks: 1 }), C('B')], 0, [14, 26], { checkpoints: 2 }],
  // Erweiterung 3: Experte (drei Farben, mehrere Kreuzungen/Messpunkte, Splitter und Portale)
  227: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 0, [18, 32], { crosses: 2 }],
  228: [X, 8, 8, [C('A'), C('B'), C('C')], 0, [18, 32], { crosses: 2, checkpoints: 1 }],
  229: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 1, [18, 32], { crosses: 1 }],
  230: [X, 8, 8, [C('A', { forks: 1 }), C('B', { forks: 1 })], 0, [18, 32], { crosses: 1 }],
  231: [X, 8, 8, [C('A'), C('B'), C('C')], 0, [18, 32], { crosses: 1, checkpoints: 2 }],
  232: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 1, [18, 32], { crosses: 1, checkpoints: 1 }],
  233: [X, 8, 8, [C('A', { forks: 2 }), C('B')], 0, [18, 32], { crosses: 1 }],
  234: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 0, [18, 32], { checkpoints: 2 }],
  235: [X, 8, 8, [C('A'), C('B'), C('C')], 2, [14, 32], { crosses: 2 }],
  236: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 0, [18, 32], { crosses: 2, checkpoints: 1 }],
  // Erweiterung 4 (Ventil): Einfach 237–241 (Einführung), Mittel 242–246, Schwer 247–251, Experte 252–256
  237: [E, 5, 5, [C('A')], 0, [6, 12], { valves: 1, len: [5, 9] }],
  238: [E, 6, 6, [C('A'), C('B')], 0, [8, 14], { valves: 1 }],
  239: [E, 6, 6, [C('A'), C('B')], 0, [8, 14], { valves: 2 }],
  240: [E, 6, 6, [C('A', { forks: 1 })], 0, [7, 14], { valves: 1 }],
  241: [E, 6, 6, [C('A'), C('B')], 0, [8, 14], { valves: 1, crosses: 1 }],
  242: [M, 7, 7, [C('A'), C('B'), C('C')], 0, [10, 20], { valves: 1 }],
  243: [M, 7, 7, [C('A', { forks: 1 }), C('B')], 0, [10, 20], { valves: 1 }],
  244: [M, 7, 7, [C('A'), C('B')], 1, [10, 20], { valves: 1 }],
  245: [M, 7, 7, [C('A'), C('B')], 0, [10, 20], { valves: 2, checkpoints: 1, len: [3, 7] }],
  246: [M, 7, 7, [C('A'), C('B')], 0, [10, 20], { valves: 2, crosses: 1 }],
  247: [S, 7, 7, [C('A'), C('B'), C('C')], 0, [14, 26], { valves: 2 }],
  248: [S, 7, 7, [C('A', { forks: 1 }), C('B')], 0, [14, 26], { valves: 2, crosses: 1 }],
  249: [S, 7, 7, [C('A'), C('B'), C('C')], 0, [14, 26], { valves: 1, crosses: 1 }],
  250: [S, 7, 7, [C('A', { forks: 1 }), C('B')], 1, [14, 26], { valves: 1 }],
  251: [S, 7, 7, [C('A'), C('B'), C('C')], 0, [14, 26], { valves: 2, crosses: 1, checkpoints: 1 }],
  252: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 0, [18, 32], { valves: 2 }],
  253: [X, 8, 8, [C('A'), C('B'), C('C')], 0, [18, 32], { valves: 2, crosses: 2 }],
  254: [X, 8, 8, [C('A', { forks: 1 }), C('B', { forks: 1 })], 0, [18, 32], { valves: 2 }],
  255: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 1, [18, 32], { valves: 2 }],
  256: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 0, [18, 32], { valves: 3, crosses: 1 }]
};
function gen(id, tries = Number(process.env.TRIES) || 300, keep = 3) {
  const [tier, cols, rows, colors, portals, parts, extra = {}] = SLOTS[id], band = BAND[tier];
  const small = tier === E || tier === M;
  const spec = { cols, rows, colors, portals, len: tier === E ? [2, 5] : small ? [2, 6] : [3, 7], turn: small ? 0.4 : 0.5, minParts: parts[0], maxSol: 1, maxWallRatio: tier === E ? 0.2 : 0.25,
    maxNodes: Number(process.env.MAXNODES) || (small ? 2e6 : 8e6), portalChance: 0.6, ...extra };
  const found = [];
  for (let t = 0; t < tries && found.length < (Number(process.env.FOUND) || keep * 3); t++) {
    const r = generate(spec, id * 7919 + t * 31 + 5);
    if (!r || r.count !== 1 || r.par > parts[1]) continue;
    r.level.par = r.level.solution.length; const s = score(r.level);
    if (s < band[0] || s >= band[1]) continue;
    found.push({ ...r, s });
  }
  // Mitte des Bands bevorzugen, wenige Hindernisse
  const mid = (band[0] + band[1]) / 2;
  found.sort((a, b) => (Math.abs(a.s - mid) + a.walls * 0.05) - (Math.abs(b.s - mid) + b.walls * 0.05));
  return found.slice(0, keep);
}
// Auswahl (Index des Kandidaten) und Texte: [Titel, Hinweis 2]. Beschreibung, Hinweis 1 und Hinweis 3 (Weg der Hauptfarbe)
// kommen aus campaign.texts und beschreiben die Mechanik bzw. die Lösung sachlich.
const PICK = {151: 0, 152: 0, 153: 0, 154: 0, 155: 0, 156: 0, 157: 0, 158: 0, 159: 0, 160: 0, 161: 0, 162: 0, 163: 0, 164: 0, 165: 0, 166: 0, 167: 0, 168: 0, 169: 0, 170: 0, 171: 0, 172: 0, 173: 0, 174: 0,
  175: 0, 176: 0, 177: 0, 178: 0, 179: 0, 180: 0, 181: 0, 182: 0, 183: 0, 184: 0, 185: 0, 186: 0, 187: 0, 188: 0, 189: 0, 190: 0, 191: 0, 192: 0, 193: 0, 194: 0, 195: 0, 196: 0, 197: 0, 198: 0, 199: 0, 200: 0,
  201: 0, 202: 2, 203: 0, 204: 2, 205: 2, 206: 0,
  207: 0, 208: 0, 209: 2, 210: 1, 211: 0, 212: 1, 213: 0, 214: 1, 215: 0, 216: 0, 217: 0, 222: 0, 227: 0, 228: 0, 229: 0, 232: 1, 218: 0, 219: 0, 220: 0, 221: 0, 223: 0, 224: 0, 225: 0, 226: 0, 235: 0, 230: 0, 231: 0, 233: 1, 234: 0, 236: 0,
  237: 1, 238: 0, 239: 0, 240: 0, 241: 0, 242: 0, 243: 0, 244: 0, 245: 0, 246: 0, 247: 0, 248: 2, 249: 0, 250: 0, 251: 1, 252: 0, 253: 0, 254: 0, 255: 1, 256: 0};
const T = {
  151: ["Die Schleife unten", "Orange erreicht seine Senke nicht direkt, sondern läuft eine Schleife eine Reihe höher. Cyan nimmt den rechten Rand, Violett den linken."],
  152: ["Gegenläufig", "Violett läuft am linken Rand ganz nach unten, Orange nimmt die unterste Reihe in Gegenrichtung. Cyan bleibt oben in der Mitte."],
  153: ["Teilung am Rand", "Cyan läuft um die Ecke an den linken Rand. Dort sitzt der Splitter: geradeaus geht es nach unten, der Abzweig führt nach Osten."],
  154: ["Abzweig unter der Sperre", "Der Splitter liegt unter der Sperre. Sein gerader Ausgang zeigt nach Osten, der Abzweig nach Norden zur oberen Senke."],
  155: ["Weiche im Winkel", "Die Weiche sitzt unter der Sperre. Geradeaus geht es nach unten und dann nach Westen, der Abzweig führt nach Osten. Violett läuft am oberen und linken Rand."],
  156: ["Stellwerk an der Achse", "Die Weiche liegt auf der Linie der Quelle. Ihr Abzweig führt nach Norden zur oberen Senke, geradeaus geht es um die Sperre herum."],
  157: ["Sprung vor der Teilung", "Nach dem Sprung läuft Cyan in einem kleinen Bogen über die Portalreihe und kommt von oben in den Splitter. Geradeaus geht es nach unten, der Abzweig nach Osten."],
  158: ["Rücksprung", "Cyan springt vom Westrand zurück in die Mitte und läuft gleich weiter nach Westen in den Splitter. Violett braucht nur zwei Bögen."],
  159: ["Weiche hinter dem Sprung", "Nach dem Sprung führt der Weg am rechten Rand nach unten und dann nach Westen in die Weiche. Ihr Abzweig zeigt nach Süden."],
  160: ["Drei Netze, ein Sprung", "Cyan springt durch das Portal nach oben und biegt dort zweimal ab. Violett läuft am linken Rand nach unten, Orange in einem Haken nach oben."],
  161: ["Doppelte Randteilung", "Beide Splitter liegen untereinander am linken Rand unter der Quelle; ihre Abzweige zeigen nach Osten. Violett läuft am rechten Rand ganz nach unten."],
  162: ["Kurze Wege zuerst", "Orange und Violett haben kurze Wege unten links – lege sie zuerst. Cyans Splitter liegt direkt hinter der Quelle, der Abzweig führt nach Norden."],
  163: ["Verschachtelt", "Orange läuft fast die ganze Höhe gerade nach oben. Violett und Cyan verschachteln sich links davon; Violett nimmt den äußeren Weg zum linken Rand."],
  164: ["Treppe nach dem Sprung", "Cyan springt durch das Portal nach Osten und läuft dann treppenförmig nach unten. Violett nimmt den oberen Rand, Orange windet sich am rechten Rand nach oben."],
  165: ["Parallele Verteiler", "Beide Splitter liegen direkt vor ihrer Quelle und teilen nach Westen und Süden. Cyans südlicher Abzweig muss am linken Rand um die Sperre herum."],
  166: ["Eckensprung", "Cyan springt in die obere linke Ecke und läuft am linken Rand in den Splitter; der Abzweig zeigt nach Osten. Violett schlängelt sich durch die Mitte nach unten."],
  167: ["Umweg ins Stellwerk", "Cyan läuft unten links herum und kommt von Westen in die Weiche; ihr Abzweig führt nach Norden. Violett braucht nur einen kurzen Haken nach rechts oben."],
  168: ["Sprung ins Stellwerk", "Cyan springt vom rechten Rand in die Mitte und fließt nach unten in die Weiche. Geradeaus geht es links herum nach oben, der Abzweig nach Osten und dann hinauf."],
  169: ["Dreierteilung", "Cyan läuft oben links um die Sperre in den Splitter. Unten teilen sich Orange und Violett den Platz: Orange nimmt den linken Rand, Violett kommt von unten."],
  170: ["Kaskade", "Cyan läuft am rechten Rand hinauf und von Osten in den ersten Splitter. Der zweite Splitter sitzt eine Stufe tiefer im Abzweig und teilt nach Süden und Osten."],
  171: ["Doppelsprung mit Teilung", "Cyan springt zweimal, bevor es den Splitter erreicht. Danach führt der Abzweig in einem großen Bogen über die Sperre nach Westen."],
  172: ["Drei Netze, eine Weiche", "Cyan läuft hinauf an den oberen Rand und von Osten in die Weiche; ihr Abzweig führt lange nach unten. Violett schiebt sich unter diesem Abzweig hindurch nach Westen."],
  173: ["Zwei Sprünge, drei Farben", "Cyan springt zweimal und landet ganz unten. Violett und Orange teilen sich die linke obere Ecke; Orange windet sich um seine eigene Senke herum."],
  174: ["Fünf Senken", "Violett läuft am linken Rand nach unten und teilt dort, Cyan teilt oben rechts. Orange braucht nur einen kurzen Haken nach links."],
  175: ["Kurzer Haken", "Die Senke liegt hinter der Quelle. Der Weg führt erst ganz nach links an den Rand und dann am Rand hinauf."],
  176: ["Ober- und Unterlauf", "Violett läuft ohne Bogen am unteren Rand entlang. Cyan braucht nur zwei Bögen."],
  177: ["Die kleine Teilung", "Der Splitter liegt in der Reihe der Quelle. Sein Abzweig zeigt nach Norden, geradeaus geht es weiter nach Osten."],
  178: ["Weiche oben", "Die Weiche liegt in der obersten Reihe. Der Strom kommt von Osten hinein; geradeaus geht es nach Westen, der Abzweig führt nach Süden."],
  179: ["Der weite Sprung", "Der Strom springt an den linken Rand und läuft von dort die ganze Reihe nach Osten, bevor er um die Sperre biegt."],
  180: ["Zwei Ränder", "Cyan läuft am rechten Rand gerade nach oben. Violett biegt zuerst nach unten und kommt am linken Rand zurück."],
  181: ["Teilung im Aufstieg", "Cyan läuft unten nach Osten und dann nach oben in den Splitter. Geradeaus geht es weiter nach Norden, der Abzweig nach Westen."],
  182: ["Parallele Wege", "Die Weiche sitzt direkt über der Quelle. Beide Stellungen führen nach Westen – eine Reihe höher oder in derselben Reihe."],
  183: ["Sprung in die Tiefe", "Cyan springt direkt hinter der Quelle in die untere Reihe und läuft dort geradeaus. Violett braucht nur zwei Bögen."],
  184: ["Zwei Senken, ein Rand", "Cyan läuft an den linken Rand und biegt nach unten in den Splitter. Beide Ausgänge führen nach Osten, in zwei Reihen übereinander."],
  185: ["Fall durch das Portal", "Nach dem Sprung läuft der Strom von oben gerade hinunter und biegt erst kurz vor der Senke ab."],
  186: ["Drei Wege, drei Ränder", "Cyan läuft gerade nach unten, Violett mit einem Bogen nach oben links. Orange nimmt den langen Weg am linken und unteren Rand."],
  187: ["Weiche mit Nachbar", "Die Weiche liegt zwei Felder unter der Quelle. Violett läuft am linken Rand und kommt Cyan nicht in die Quere."],
  188: ["Sprung zum Verteiler", "Cyan springt durch das Portal in den unteren linken Bereich und läuft von dort in einem Haken in den Splitter. Violett schlägt einen kleinen Bogen unter seiner Quelle hindurch, Orange läuft unten rechts in einem Haken zur Senke."],
  189: ["Verteiler links und mittig", "Cyan springt an den linken Rand und teilt sich direkt hinter dem Austritt. Violett läuft von unten rechts nach oben in seinen Splitter in der Mitte; ein Ausgang führt zum linken, einer zum rechten Rand."],
  190: ["Sprung ins Schaltfeld", "Cyan springt nach links in die obere Mitte und läuft dann nach Süden in die Weiche. Geradeaus führt der Weg ganz nach unten, der Abzweig in einem kleinen Bogen zurück unter die Quelle. Orange steigt in einer langen Geraden zum oberen Rand."],
  191: ["Kaskade nach dem Sprung", "Hinter dem Portal liegen zwei Splitter direkt übereinander. Der untere schickt einen Strom in einer großen Schleife unten herum, der obere verteilt auf die beiden Senken in der Mitte. Violett läuft am oberen Rand nach Westen."],
  192: ["Verteiler über Kreuz", "Cyan springt nach unten und läuft nach Osten in den Splitter; sein gerader Ausgang nimmt das zweite Portal an den linken Rand. Violett teilt sich in der unteren Reihe, beide Ausgänge laufen zum rechten Rand. Orange braucht nur einen Haken nach Westen."],
  193: ["Doppelsprung", "Cyan nimmt beide Portalpaare nacheinander und landet unten links vor dem Splitter. Sein Abzweig nimmt den langen Weg nach oben zur Senke am linken Rand. Violett läuft am rechten Rand hinunter, Orange am linken."],
  194: ["Zwei Sprünge zur Weiche", "Cyan springt zweimal nach Süden und kommt von Osten in die Weiche. Geradeaus geht es links herum nach oben, der Abzweig führt in einem kleinen Haken zurück unter die Quelle. Violett umrundet oben rechts einen Block."],
  195: ["Verteiler unter Druck", "Cyan springt am linken Rand nach unten in die Mitte und läuft nach Norden in den Splitter. Violett teilt sich gleich neben seiner Quelle am oberen Rand; beide Ausgänge führen in kleinen Schleifen zu seinen Senken. Orange läuft nach unten links."],
  196: ["Kette am Rand", "Cyan teilt sich direkt über der Quelle. Der gerade Ausgang läuft am rechten Rand hoch, der Abzweig quer nach Westen in den zweiten Splitter, der nach oben und links um die Sperren herum verteilt. Orange läuft in einer Geraden am unteren Rand."],
  197: ["Weiche im Kessel", "Cyan steigt kurz nach oben und fällt von Norden in die Weiche. Geradeaus führt ein enger Haken unter der Sperre zur unteren Senke, der Abzweig läuft am rechten Rand hinauf und zurück. Violett nimmt den linken Rand, Orange quert das Brett oberhalb."],
  198: ["Gekreuzte Verteiler", "Cyan springt in die obere linke Ecke und teilt sich sofort: geradeaus geht es ganz nach unten, der Abzweig nimmt das zweite Portal in die Mitte. Violetts Splitter liegt in der Mitte; sein Abzweig führt oben links herum."],
  199: ["Verteiler im Winkel", "Cyan läuft am unteren Rand nach Westen und dann nach oben in den Splitter. Geradeaus geht es hinauf und nach rechts, der Abzweig umrundet die Sperre unten links. Violett braucht nur einen kurzen Haken, Orange einen großen Bogen über den oberen Rand."],
  200: ["Leitstand", "Cyan steigt am rechten Rand auf und teilt sich in der obersten Reihe: geradeaus geht es nach Westen und am linken Bereich hinunter, der Abzweig führt nach Süden und um die Sperre nach rechts. Violett teilt sich direkt neben seiner Quelle am unteren Rand. Orange läuft im Haken durch die Mitte."],
  // Erweiterung 3, Einführung: [Titel, Hinweis 2, Beschreibung, Hinweis 1]
  201: ["Die erste Kreuzung", "Die Kreuzung gehört direkt über die Cyan-Quelle. Cyan läuft senkrecht hindurch nach Norden, Violett waagerecht nach Osten.",
    "Neues Bauteil: die Kreuzung. Auf ihr queren sich zwei Leitungen – eine waagerecht, eine senkrecht. Bringe Cyan und Violett zu ihren Senken."],
  202: ["Unter der Brücke", "Cyan läuft von seiner Quelle gerade nach Süden über die Kreuzung. Violett biegt weiter unten nach Westen ab und quert Cyan dort."],
  203: ["Die doppelte Querung", "Violett steigt in einer Spalte senkrecht durch beide Kreuzungen auf. Cyan schlägt einen Bogen nach rechts und quert Violett dabei zweimal."],
  204: ["Der Prüfpunkt", "Der direkte Weg zur Senke ist zu kurz. Cyan muss zuerst nach Westen und dann weit nach unten, um den Messpunkt mitzunehmen.",
    "Neues Feld: der Messpunkt (Raute). Die Leitung seiner Farbe muss über dieses Feld laufen – auch wenn ein kürzerer Weg frei wäre. Bringe Cyan über den Messpunkt zur Senke."],
  205: ["Zwei Messstellen", "Cyan holt seinen Messpunkt über einen Bogen am oberen Rand ab. Violett läuft nach unten, nimmt seinen Messpunkt in der untersten Reihe mit und steigt am rechten Rand zur Senke auf."],
  206: ["Kreuzung mit Messpunkt", "Cyan biegt am Messpunkt nach Norden ab, quert Violett auf der Kreuzung und erreicht die Senke über die oberste Reihe. Violett läuft gerade nach Westen."],
  207: ["Querung am Rand", "Cyan läuft nach Westen und dann am linken Rand hinunter. Violett kreuzt diesen Weg direkt über seiner Quelle und schlägt danach einen Haken unter der Sperre hindurch."],
  208: ["Umweg zum Prüfpunkt", "Cyan läuft zuerst gerade nach unten bis zum Messpunkt und erreicht die Senke erst danach rechts herum. Violett weicht der Sperre oben aus."],
  209: ["Zwei Brücken", "Violett läuft fast gerade nach unten und wird dabei zweimal von Cyan gekreuzt. Cyan zieht eine Schleife nach rechts und kommt von Osten zu seiner Senke."],
  210: ["Je ein Messpunkt", "Jede Farbe hat ihren eigenen Messpunkt. Violett läuft nach Osten bis an den rechten Rand und dort hinauf; Cyan biegt nach Westen ab und läuft über seinen Messpunkt nach unten."],
  211: ["Teilung und Querung", "Der Splitter sitzt direkt hinter der Quelle; sein Abzweig führt nach Norden und kreuzt dabei den Weg von Violett. Violett läuft eine Reihe unter dem oberen Rand nach Osten."],
  212: ["Die eigene Spur", "Cyan kreuzt seinen eigenen Weg: Es läuft nach Westen zum Messpunkt in der Ecke, kehrt eine Reihe tiefer zurück und quert dann die Kreuzung nach Norden. Violett macht oben rechts einen Bogen um die Sperre."],
  213: ["Drei Farben, eine Brücke", "Orange läuft nach Westen über die Kreuzung und am linken Rand hinauf. Cyan quert diesen Weg nach Norden. Violett braucht nur einen kurzen Haken nach unten."],
  214: ["Abzweig über den Prüfpunkt", "Der Splitter sitzt direkt über der Quelle; geradeaus geht es nach oben, der Abzweig läuft nach Westen über den Messpunkt und dann hinauf. Violett nimmt den linken und den oberen Rand."],
  215: ["Sprung zur Kreuzung", "Cyan springt durch das Portal an den linken Rand und läuft von oben in die Kreuzung. Violett kommt von Westen und biegt hinter der Kreuzung nach unten ab."],
  216: ["Messpunkt am Rand", "Violett muss am linken Rand bis zum Messpunkt hinunter und kehrt dann nach Osten und oben zu seiner Senke zurück. Orange läuft darunter am linken Rand nach unten, Cyan direkt nach oben."],
  217: ["Doppelt verknotet", "Cyan läuft nach Osten über beide Kreuzungen, holt unten rechts den Messpunkt und kreuzt auf dem Rückweg nach Norden seinen eigenen Weg. Violett umrundet die linke untere Ecke und kreuzt Cyan von unten."],
  222: ["Zwei Prüfstellen, ein Knoten", "Violett läuft nach Westen und über beide Messpunkte in einem Haken nach unten, bevor es auf der Kreuzung nach Osten zur Senke quert. Cyan nimmt den Weg unten herum und kommt von unten durch die Kreuzung."],
  227: ["Verteiler im Knoten", "Cyans Splitter sitzt zwei Felder unter der Quelle; der Abzweig führt nach Osten und in einem Haken zurück zur oberen Senke. Orange kreuzt Cyans geraden Weg zweimal auf dem Weg nach Westen. Violett läuft am rechten Rand hinauf."],
  228: ["Brückenbogen", "Violett holt seinen Messpunkt direkt über der Quelle und schlägt dann einen Bogen über Cyans Leitung, die es zweimal kreuzt. Cyan läuft gerade nach Osten und am rechten Rand hinauf. Orange umrundet die Sperre unten links."],
  229: ["Verteiler hinter dem Portal", "Cyan springt durch das Portal nach links, läuft am linken Rand hinauf und von Westen in den Splitter; der Abzweig zeigt nach Norden. Orange steigt von unten durch die Kreuzung auf, Violett quert sie nach Osten."],
  232: ["Messpunkt hinter dem Sprung", "Cyan springt durch das Portal nach links und trifft gleich auf den Splitter. Geradeaus geht es über die Kreuzung nach Osten, der Abzweig führt nach oben und über den Messpunkt in die linke obere Ecke. Violett steigt durch die Kreuzung auf, Orange läuft nach unten und links herum."],
  218: ["Messpunkt vor dem Verteiler", "Cyan quert gleich hinter der Quelle Violetts Weg und läuft dann über den Messpunkt nach Osten in den Splitter; sein Abzweig steigt nach Norden zur oberen Senke. Violett schlägt einen kleinen Bogen über die Kreuzung zurück nach Osten."],
  219: ["Doppelschleife", "Orange kreuzt Violetts senkrechte Leitung zweimal: erst nach Westen, dann eine Reihe höher zurück nach Osten. Cyan läuft für sich am rechten Rand hinunter."],
  220: ["Sprung über die Brücke", "Cyan springt durch das Portal und läuft auf der anderen Seite in einem Bogen nach Osten über die Kreuzung. Violett holt zuerst seinen Messpunkt am rechten Rand und steigt dann senkrecht durch die Kreuzung auf."],
  221: ["Verteiler über der Brücke", "Cyan läuft hinauf an den oberen Rand und von Osten in den Splitter. Geradeaus geht es nach Westen und am linken Rand hinunter, der Abzweig läuft senkrecht nach unten und kreuzt Violett. Orange macht rechts einen kleinen Bogen."],
  223: ["Zwei Prüfstellen in Folge", "Cyan läuft nach Westen und nimmt auf dem Weg nach unten beide Messpunkte mit. Violett windet sich oben links um seine eigene Senke herum, Orange läuft weit nach rechts und am Ende nach unten."],
  224: ["Sprung in die Teilung", "Cyan springt durch das Portal an den oberen Rand und trifft dort sofort auf den Splitter. Geradeaus geht es nach Westen und am linken Rand hinunter, der Abzweig läuft nach unten und kreuzt Violett zweimal."],
  225: ["Prüfstelle am Fuß", "Cyan läuft nach Norden und dann über die Kreuzung die ganze Reihe nach Westen. Violett biegt vor der Kreuzung nach Süden ab und kehrt eine Reihe tiefer zurück. Orange holt seinen Messpunkt direkt über der Quelle und läuft links herum zur Senke."],
  226: ["Zwei Messpunkte, ein Verteiler", "Cyan läuft am oberen Rand nach Osten über den ersten Messpunkt und dann nach unten in den Splitter. Geradeaus geht es zurück nach Westen, der Abzweig führt nach Osten über den zweiten Messpunkt. Violett macht unten links nur einen kurzen Haken."],
  235: ["Doppelsprung im Knoten", "Cyan springt zweimal hintereinander: Das erste Portal setzt es direkt vor das zweite, erst danach geht es unten rechts weiter zur Senke. Oben verschlingen sich Violett und Orange – beide Kreuzungen werden von beiden Farben genutzt."],
  230: ["Zwei Verteiler, ein Knoten", "Beide Farben teilen sich je einmal. Violetts Splitter sitzt kurz hinter der Quelle am oberen Rand; sein Abzweig läuft nach unten und dann die ganze Reihe nach Westen. Cyans Abzweig steigt senkrecht auf und kreuzt dabei diesen Weg."],
  231: ["Zickzack über zwei Prüfstellen", "Orange steigt im Zickzack über beide Messpunkte auf und quert dabei ganz unten Violetts Weg. Violett läuft hinunter und nach Westen zur Senke am linken Rand. Cyan nimmt einen weiten Bogen von rechts."],
  233: ["Kaskade über der Brücke", "Cyan steigt durch die Kreuzung auf und teilt sich zweimal hintereinander. Der zweite Splitter liegt im Abzweig des ersten; sein eigener Abzweig führt nach unten und zurück nach Osten über die Kreuzung. Violett braucht nur einen kurzen Haken unten links."],
  234: ["Messpunkte in zwei Farben", "Cyans Splitter sitzt direkt neben der Quelle. Geradeaus geht es über den Messpunkt am linken Rand nach unten, der Abzweig läuft weit nach Süden und unten herum. Orange holt seinen Messpunkt gleich neben Cyans Quelle, Violett läuft die oberste Reihe entlang."],
  236: ["Knotenpunkt mit Prüfstelle", "Cyan läuft senkrecht nach unten, quert dabei Violett und teilt sich dann. Der Abzweig holt rechts den Messpunkt und kehrt über die zweite Kreuzung nach Westen zurück. Violett läuft am rechten Rand hinunter, Orange links herum."],
  // Erweiterung 4 (Ventil). 237: [Titel, Hinweis 2, Beschreibung, Hinweis 1]
  237: ["Das erste Ventil", "Cyan läuft zuerst nach Norden an den oberen Rand und dann nach Osten, bis es von oben in das Ventil fließen kann.",
    "Neues Feld: das Ventil. Es ist ein festes Rohrstück in der Farbe seiner Leitung; der Pfeil zeigt die einzige erlaubte Durchflussrichtung. Bringe Cyan durch das Ventil zur Senke.",
    "Ein Ventil lässt nur die Leitung seiner Farbe durch, und nur in Pfeilrichtung. Es lässt sich weder drehen noch überbauen."],
  238: ["Gesperrt für Cyan", "Das Ventil in der obersten Reihe gehört Violett. Violett läuft am linken Rand hinauf und von Westen hindurch; Cyan biegt darunter nach Süden ab."],
  239: ["Je ein Ventil", "Violett läuft nach Westen durch sein Ventil bis an den linken Rand und biegt dann nach oben zurück zur Senke. Cyan fließt am linken Rand nach Süden durch sein Ventil."],
  240: ["Teilung vor dem Ventil", "Der Splitter sitzt in der obersten Reihe. Sein gerader Ausgang führt an den linken Rand und dort durch das Ventil nach unten; der Abzweig fällt direkt nach Süden."],
  241: ["Ventil vor der Brücke", "Violett läuft nach Westen durch sein Ventil und in kleinen Stufen nach unten durch die Kreuzung. Cyan nimmt den linken Rand und quert Violett dort waagerecht."],
  242: ["Drei Farben, ein Ventil", "Cyan fließt zuerst nach unten und dann nach Westen durch sein Ventil, um seine Senke von links zu erreichen. Orange steigt daneben in einer Spalte auf, Violett biegt am rechten Rand nach oben."],
  243: ["Umweg zum Ventil", "Cyans Splitter sitzt unter der Quelle. Geradeaus geht es nach Süden und in einem Haken von unten durch das Ventil, der Abzweig führt nach Osten. Violett braucht nur zwei Bögen."],
  244: ["Sprung und Sperre", "Violett fließt nach Osten durch sein Ventil und umrundet seine eigene Senke. Cyan springt durch das Portal und fällt von oben in einer langen Geraden nach unten."],
  245: ["Prüfstelle vor dem Ventil", "Cyan läuft gerade nach unten bis zum Messpunkt in der untersten Reihe und steigt am rechten Rand durch sein Ventil zur Senke auf. Violett macht einen Haken um die Sperre und kommt von Osten durch sein Ventil."],
  246: ["Ventile über Kreuz", "Violett fließt am linken Rand nach Süden durch sein Ventil und quert unten nach Osten die Kreuzung. Cyan steigt senkrecht durch dieselbe Kreuzung und biegt dann nach Osten durch sein Ventil."],
  247: ["Drei Kreise", "Cyan steigt durch sein Ventil auf und kehrt in einem Bogen von rechts zu seiner Senke zurück. Violett läuft nach oben und dann nach Westen durch sein Ventil. Orange umrundet seine eigene Quelle."],
  248: ["Verteiler im Ventilnetz", "Cyan fließt nach Westen durch sein Ventil, steigt am linken Rand auf und läuft von Westen in den Splitter. Geradeaus geht es über die Kreuzung nach Osten, der Abzweig steigt in die obere linke Ecke. Violett steigt senkrecht durch die Kreuzung und sein Ventil auf."],
  249: ["Kreisverkehr", "Cyan steigt durch die Kreuzung auf und läuft am rechten Rand hinunter. Violett kommt von unten und quert die Kreuzung nach Westen. Orange umrundet seine eigene Quelle und fließt am linken Rand nach Süden durch sein Ventil."],
  250: ["Ventil hinter dem Sprung", "Cyan springt durch das Portal an den linken Rand, läuft unten nach Osten und in den Splitter. Geradeaus geht es am rechten Rand durch das Ventil nach oben, der Abzweig macht einen kleinen Haken nach oben. Violett schlängelt sich am linken Rand nach oben."],
  251: ["Prüfstelle im Kreisel", "Orange läuft nach unten, quert die Kreuzung nach Osten, holt den Messpunkt am rechten Rand und kommt unten herum senkrecht durch dieselbe Kreuzung zu seiner Senke. Cyan und Violett steigen nach oben und fließen durch ihre Ventile am oberen Rand nach außen."],
  252: ["Ventil vor dem Verteiler", "Cyan steigt auf und fließt von unten durch sein Ventil direkt in den Splitter. Geradeaus geht es über den oberen Rand nach rechts und hinunter, der Abzweig kehrt in die linke obere Ecke zurück. Orange macht einen Haken nach oben und fällt durch sein Ventil zur Senke; Violett läuft den unteren Rand entlang."],
  253: ["Zwei Brücken, zwei Ventile", "Orange läuft nach Westen und senkrecht durch die erste Kreuzung, dann unten durch sein Ventil nach Osten über die zweite Kreuzung. Violett quert die erste Kreuzung nach Westen; Cyan quert die zweite nach Süden und kommt am rechten Rand durch sein Ventil zurück."],
  254: ["Ventile im Verteilerstrang", "Cyan fließt von seiner Quelle nach Süden durch zwei Ventile; zwischen ihnen sitzt der Splitter. Geradeaus geht es hinunter und am unteren Rand nach Westen, der Abzweig führt nach Osten und hinab. Violett läuft am oberen und rechten Rand und teilt sich auf dem Rückweg nach Westen."],
  255: ["Hin und zurück", "Cyan fließt nach Osten durch sein erstes Ventil und biegt nach unten in den Splitter. Geradeaus geht es nach unten und am linken Rand durch das zweite Ventil zurück nach oben; der Abzweig springt durch das Portal nach rechts unten. Violett nimmt den oberen Rand, Orange fällt senkrecht nach unten."],
  256: ["Ventilstation", "Cyan läuft nach Süden über die Kreuzung in den Splitter. Geradeaus geht es nach Osten zur rechten Senke, der Abzweig kehrt nach Norden und Westen über dieselbe Kreuzung zurück. Violett und Orange umrunden ihre Quellen oben links und fallen durch ihre Ventile nach unten."],
};
function apply(dir, chapter) {
  // Veröffentlichte Erweiterungen 1 und 2 nicht neu schreiben: Ihre Level wurden in V2.19.0 von der Weiche auf Splitter
  // umgestellt, die Einträge hier beschreiben noch die alten Fassungen.
  if (Number(chapter) < 12) throw new Error('Kapitel ' + chapter + ' ist veröffentlicht und wird nicht neu geschrieben.');
  const P = PACKS[chapter]; if (!P) throw new Error('Aufruf: apply <cacheDir> <kapitel> (' + Object.keys(PACKS).join(', ') + ')');
  const { texts } = require('./campaign.cjs');
  const root = path.join(__dirname, '..'), levels = [];
  for (const id of Object.keys(SLOTS).map(Number).filter(id => id >= P.from && id <= P.to)) {
    if (!(id in PICK) || !T[id]) throw new Error(`Level ${id}: Auswahl oder Text fehlt.`);
    const l = JSON.parse(fs.readFileSync(path.join(dir, `X${id}.json`)))[PICK[id]].level, gen = texts(l, {});
    const out = { id, title: T[id][0], sector: P.sector, difficulty: SLOTS[id][0], inventory: l.inventory, cols: l.cols, rows: l.rows,
      description: T[id][2] || gen.description, sources: l.sources, targets: l.targets, walls: l.walls };
    if (l.fixedPortals) out.fixedPortals = l.fixedPortals;
    if (l.checkpoints && l.checkpoints.length) out.checkpoints = l.checkpoints;
    if (l.valves && l.valves.length) out.valves = l.valves;
    Object.assign(out, { par: l.solution.length, xp: 0, hints: [T[id][3] || gen.hints[0], T[id][1], T[id][4] || gen.hints[2]] });
    out.solution = l.solution; levels.push(out);
  }
  fs.writeFileSync(path.join(root, 'levels', P.file), JSON.stringify({ chapter: Number(chapter), title: P.title, levels }, null, 2) + '\n');
  const tf = path.join(root, 'levels', 'tiers.json'), tiers = JSON.parse(fs.readFileSync(tf));
  for (const l of levels) { const t = tiers.tiers.find(t => t.title === l.difficulty); if (!tiers.tiers.some(x => x.ids.includes(l.id))) t.ids.push(l.id); }
  fs.writeFileSync(tf, JSON.stringify(tiers));
  require('child_process').execFileSync('node', [path.join(__dirname, 'tiers.cjs'), 'sync'], { stdio: 'inherit' });
}
module.exports = { SLOTS, gen, PICK, T, apply };
if (require.main === module) {
  const [cmd, dir, ...ids] = process.argv.slice(2);
  if (cmd === 'gen') {
    fs.mkdirSync(dir, { recursive: true });
    for (const id of (ids.length ? ids.map(Number) : Object.keys(SLOTS).map(Number))) {
      const t0 = Date.now(), c = gen(id);
      fs.writeFileSync(path.join(dir, `X${id}.json`), JSON.stringify(c.map(r => ({ level: r.level, s: r.s, nodes: r.nodes, walls: r.walls, turns: r.turns, par: r.par }))));
      console.log(`X${id} ${SLOTS[id][0]}: ${c.length} Kandidaten ${c.map(r => `s=${r.s.toFixed(2)} T=${r.par} W=${r.walls}`).join(' | ')} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
    }
  } else if (cmd === 'show') {
    const c = JSON.parse(fs.readFileSync(path.join(dir, `X${ids[0]}.json`)));
    c.forEach((r, i) => { console.log(`--- Kandidat ${i}: s=${r.s.toFixed(2)} Teile ${r.par} Wände ${r.walls}`); console.log(render(r.level, true)); });
  } else if (cmd === 'apply') apply(dir, ids[0]);
  else console.log('Aufruf: node tools/expansion.cjs gen|show|apply <cacheDir> …');
}
