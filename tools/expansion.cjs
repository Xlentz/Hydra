// Erweiterungen: neue Level für bestimmte Stufen, angehängt ans Ende der Stufen.
//   Erweiterung 1 (V2.13.0): IDs 151–174, Mittel und Schwer, Paket pack-10.
//   Erweiterung 2 (V2.15.0): IDs 175–200, Einfach und Experte, Paket pack-11.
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
  11: { file: 'pack-11-erweiterung-2.json', title: 'Erweiterung 2 · Leitstand', sector: 'Leitstand', from: 175, to: 200 }
};
// Stufe, Brett, Farben (forks = Splitter, switch = Weichenprüfung), Portalpaare, Teilezahl (min–max)
const SLOTS = {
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
  192: [X, 8, 8, [C('A', { len: [4, 8] }), C('B', { len: [4, 8] }), C('C', { len: [4, 8] })], 2, [22, 34]],
  193: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 2, [18, 30]],
  194: [X, 8, 8, [C('A', { switch: true }), C('B')], 2, [18, 30]],
  195: [X, 8, 8, [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C')], 1, [20, 32]],
  196: [X, 8, 8, [C('A', { forks: 2 }), C('B'), C('C')], 0, [20, 32]],
  197: [X, 8, 8, [C('A', { switch: true }), C('B'), C('C')], 0, [20, 32]],
  198: [X, 8, 8, [C('A', { forks: 1 }), C('B', { forks: 1 })], 2, [18, 30]],
  199: [X, 8, 8, [C('A', { forks: 1 }), C('B'), C('C')], 0, [20, 32]],
  200: [X, 8, 8, [C('A', { forks: 2 }), C('B', { forks: 1 })], 0, [20, 32]]
};
function gen(id, tries = Number(process.env.TRIES) || 300, keep = 3) {
  const [tier, cols, rows, colors, portals, parts] = SLOTS[id], band = BAND[tier];
  const small = tier === E || tier === M;
  const spec = { cols, rows, colors, portals, len: tier === E ? [2, 5] : small ? [2, 6] : [3, 7], turn: small ? 0.4 : 0.5, minParts: parts[0], maxSol: 1, maxWallRatio: tier === E ? 0.2 : 0.25,
    maxNodes: Number(process.env.MAXNODES) || (small ? 2e6 : 8e6), portalChance: 0.6 };
  const found = [];
  for (let t = 0; t < tries && found.length < keep * 3; t++) {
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
const PICK = {151: 0, 152: 0, 153: 0, 154: 0, 155: 0, 156: 0, 157: 0, 158: 0, 159: 0, 160: 0, 161: 0, 162: 0, 163: 0, 164: 0, 165: 0, 166: 0, 167: 0, 168: 0, 169: 0, 170: 0, 171: 0, 172: 0, 173: 0, 174: 0};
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
  174: ["Fünf Senken", "Violett läuft am linken Rand nach unten und teilt dort, Cyan teilt oben rechts. Orange braucht nur einen kurzen Haken nach links."]
};
function apply(dir, chapter) {
  const P = PACKS[chapter]; if (!P) throw new Error('Aufruf: apply <cacheDir> <kapitel> (' + Object.keys(PACKS).join(', ') + ')');
  const { texts } = require('./campaign.cjs');
  const root = path.join(__dirname, '..'), levels = [];
  for (const id of Object.keys(SLOTS).map(Number).filter(id => id >= P.from && id <= P.to)) {
    if (!(id in PICK) || !T[id]) throw new Error(`Level ${id}: Auswahl oder Text fehlt.`);
    const l = JSON.parse(fs.readFileSync(path.join(dir, `X${id}.json`)))[PICK[id]].level, gen = texts(l, {});
    const out = { id, title: T[id][0], sector: P.sector, difficulty: SLOTS[id][0], inventory: l.inventory, cols: l.cols, rows: l.rows,
      description: gen.description, sources: l.sources, targets: l.targets, walls: l.walls };
    if (l.fixedPortals) out.fixedPortals = l.fixedPortals;
    Object.assign(out, { par: l.solution.length, xp: 0, hints: [gen.hints[0], T[id][1], gen.hints[2]] });
    if (l.switchChallenge) out.switchChallenge = l.switchChallenge;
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
