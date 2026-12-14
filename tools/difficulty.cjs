// Schwierigkeits-Kennzahl (score) für tools/tiers.cjs. Historisch (V2.11.0): Level innerhalb ihrer Kapitelgruppe sortieren.
// Seit V2.12.0 bestimmt levels/tiers.json Stufe und Reihenfolge; das Sortieren unten nicht mehr ausführen.
// Hilfswerkzeug, nicht Teil des Builds.   node tools/difficulty.cjs [--write]
// Kennzahl: log10(Suchaufwand des Solvers) + 0,05 × Teile + 0,35 × (Farben − 1) + 0,15 × Mechaniken
//   (Splitter, Kreuzung, Messpunkt und festes Portalpaar je 1).
// Stufen: < 3 Einfach, < 5 Mittel, < 7,5 Schwer, sonst Experte.
// Sortiert wird nur innerhalb der Gruppen unten (Einführungslevel bleiben vorn). IDs und XP bleiben an ihrem Platz;
// wandert ein Level auf eine andere ID, steigt dort boardVersion (angefangene Bretter werden verworfen, Abschluss bleibt).
global.window = global; require('../src/engine.js');
const fs = require('fs'), path = require('path');
const { enumerate } = require('./solver.cjs');
const root = path.join(__dirname, '..'), dir = path.join(root, 'levels');
const GROUPS = [[27, 30], [32, 35], [36, 40], [43, 60], [63, 80], [83, 100], [103, 120], [123, 140], [143, 150]];
const INTRO = new Set([26, 31, 41, 42, 61, 62, 81, 82, 101, 102, 121, 122, 141, 142]);
const label = s => s < 3 ? 'Einfach' : s < 5 ? 'Mittel' : s < 7.5 ? 'Schwer' : 'Experte';
function score(l) {
  const r = enumerate(l, { maxSolutions: 5, maxNodes: 3e6 });
  const mech = (l.inventory.splitter || 0) + (l.fixedPortals || []).length / 2
    + (l.inventory.cross || 0) + (l.checkpoints || []).length + (l.valves || []).length; // Kreuzung und Messpunkt seit V2.20.0, Ventil seit V2.22.0
  return Math.log10(Math.max(1, r.nodes)) + 0.05 * l.par + 0.35 * (l.sources.length - 1) + 0.15 * mech;
}
module.exports = { score };
if (require.main === module) {
const files = fs.readdirSync(dir).filter(f => /^pack-\d+/.test(f)).sort();
const packs = files.map(f => ({ f, p: JSON.parse(fs.readFileSync(path.join(dir, f))) }));
const byId = new Map(); for (const { p } of packs) for (const l of p.levels) byId.set(l.id, l);
const moved = [];
for (const [a, b] of GROUPS) {
  const ids = []; for (let i = a; i <= b; i++) if (!INTRO.has(i)) ids.push(i);
  const items = ids.map(i => ({ l: byId.get(i), s: score(byId.get(i)) })).sort((x, y) => x.s - y.s);
  ids.forEach((slot, k) => {
    const { l, s } = items[k], orig = byId.get(slot), n = { ...l };
    n.id = slot; n.xp = orig.xp; n.difficulty = label(s);
    if (l.id !== slot) { n.boardVersion = (orig.boardVersion || 0) + 1; moved.push(`${l.id}→${slot}`); }
    else if (orig.boardVersion) n.boardVersion = orig.boardVersion;
    if (!n.boardVersion) delete n.boardVersion;
    byId.set(slot, { __new: n });
  });
}
for (const { p } of packs) p.levels = p.levels.map(l => { const x = byId.get(l.id); return x && x.__new ? x.__new : l; });
// Schlüsselreihenfolge wie in den Paketen: boardVersion vor solution
for (const { p } of packs) p.levels = p.levels.map(l => { const { solution, ...rest } = l; return { ...rest, solution }; });
console.log(`${moved.length} Level verschoben: ${moved.join(', ')}`);
if (process.argv.includes('--write')) for (const { f, p } of packs) fs.writeFileSync(path.join(dir, f), JSON.stringify(p, null, 2) + '\n');
else console.log('(Probelauf – mit --write schreiben)');
}
