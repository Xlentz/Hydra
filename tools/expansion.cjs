// Erweiterung 1 (V2.13.0): 24 neue Level (IDs 151–174) für die Stufen Mittel und Schwer, angehängt ans Ende der Stufen.
// Hilfswerkzeug, nicht Teil des Builds.
//   node tools/expansion.cjs gen <cacheDir> [id …]   erzeugt je ID Kandidaten mit genau 1 Lösung im Kennzahl-Band der Stufe
//   node tools/expansion.cjs show <cacheDir> <id>    zeigt die Kandidaten als Text
//   node tools/expansion.cjs apply <cacheDir>        schreibt levels/pack-10-erweiterung-1.json (PICK, T) und hängt die IDs an die Stufen
global.window = global; require('../src/engine.js');
const fs = require('fs'), path = require('path');
const { generate, render } = require('./levelgen2.cjs');
const { score } = require('./difficulty.cjs');
const C = (id, o = {}) => ({ id, ...o });
const M = 'Mittel', S = 'Schwer';
const BAND = { Mittel: [4, 6.5], Schwer: [6.5, 8] };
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
  174: [S, 8, 7, [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C')], 0, [16, 28]]
};
function gen(id, tries = Number(process.env.TRIES) || 300, keep = 3) {
  const [tier, cols, rows, colors, portals, parts] = SLOTS[id], band = BAND[tier];
  const spec = { cols, rows, colors, portals, len: tier === M ? [2, 6] : [3, 7], turn: tier === M ? 0.4 : 0.5, minParts: parts[0], maxSol: 1, maxWallRatio: 0.25,
    maxNodes: Number(process.env.MAXNODES) || (tier === M ? 2e6 : 8e6), portalChance: 0.6 };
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
const PICK = {}, T = {};
function apply(dir) {
  const { texts } = require('./campaign.cjs');
  const root = path.join(__dirname, '..'), levels = [];
  for (const id of Object.keys(SLOTS).map(Number)) {
    if (!(id in PICK) || !T[id]) throw new Error(`Level ${id}: Auswahl oder Text fehlt.`);
    const l = JSON.parse(fs.readFileSync(path.join(dir, `X${id}.json`)))[PICK[id]].level, gen = texts(l, {});
    const out = { id, title: T[id][0], sector: 'Netzverbund', difficulty: SLOTS[id][0], inventory: l.inventory, cols: l.cols, rows: l.rows,
      description: gen.description, sources: l.sources, targets: l.targets, walls: l.walls };
    if (l.fixedPortals) out.fixedPortals = l.fixedPortals;
    Object.assign(out, { par: l.solution.length, xp: 0, hints: [gen.hints[0], T[id][1], gen.hints[2]] });
    if (l.switchChallenge) out.switchChallenge = l.switchChallenge;
    out.solution = l.solution; levels.push(out);
  }
  fs.writeFileSync(path.join(root, 'levels', 'pack-10-erweiterung-1.json'), JSON.stringify({ chapter: 10, title: 'Erweiterung 1 · Netzverbund', levels }, null, 2) + '\n');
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
  } else if (cmd === 'apply') apply(dir);
  else console.log('Aufruf: node tools/expansion.cjs gen|show|apply <cacheDir> …');
}
