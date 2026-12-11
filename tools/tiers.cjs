// Stufen (V2.12.0): levels/tiers.json legt fest, in welcher Stufe (Einfach, Mittel, Schwer, Experte) jedes Level steht
// und in welcher Reihenfolge es dort gespielt wird. Die Level-ID bleibt der Schlüssel im Spielstand und ändert sich nie.
//   node tools/tiers.cjs init     Erstzuordnung aller Level nach Kennzahl (tools/difficulty.cjs), Reihenfolge = ID
//   node tools/tiers.cjs sync     schreibt difficulty und xp aller Level aus tiers.json in die Pakete
//   node tools/tiers.cjs add <id> <Einfach|Mittel|Schwer|Experte>   hängt ein neues Level ans Ende einer Stufe und synchronisiert
// Neue Level kommen immer ans Ende ihrer Stufe; so wird kein bereits freigespieltes Level wieder gesperrt.
global.window = global; require('../src/engine.js');
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), dir = path.join(root, 'levels'), file = path.join(dir, 'tiers.json');
const TIERS = [['einfach', 'Einfach', 100], ['mittel', 'Mittel', 200], ['schwer', 'Schwer', 400], ['experte', 'Experte', 800]];
const TH = [4, 6.5, 8]; // Kennzahl-Grenzen der Erstzuordnung
const INTRO = new Set([26, 31, 41, 42, 61, 62, 81, 82, 101, 102, 121, 122, 141, 142]); // Einführungslevel stehen in „Einfach“
const packFiles = () => fs.readdirSync(dir).filter(f => /^pack-\d+.*\.json$/.test(f)).sort();
const loadPacks = () => packFiles().map(f => ({ f, p: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }));
function sync(tiers) {
  const packs = loadPacks(), seen = new Map();
  tiers.tiers.forEach(t => t.ids.forEach(id => { if (seen.has(id)) throw new Error(`Level ${id} steht in zwei Stufen.`); seen.set(id, t); }));
  for (const { f, p } of packs) {
    p.levels = p.levels.map(l => { const t = seen.get(l.id); if (!t) throw new Error(`Level ${l.id} steht in keiner Stufe.`); return { ...l, difficulty: t.title, xp: t.xp }; });
    fs.writeFileSync(path.join(dir, f), JSON.stringify(p, null, 2) + '\n');
  }
  fs.writeFileSync(file, JSON.stringify(tiers, null, 2).replace(/\[\s+([\d,\s]+?)\s+\]/g, (m, a) => '[' + a.split(/,\s*/).join(', ') + ']') + '\n');
}
const cmd = process.argv[2];
if (cmd === 'init') {
  const { score } = require('./difficulty.cjs');
  const tiers = { openAfter: 10, tiers: TIERS.map(([key, title, xp]) => ({ key, title, xp, ids: [] })) };
  for (const { p } of loadPacks()) for (const l of p.levels) {
    const s = score(l), k = INTRO.has(l.id) ? 0 : s < TH[0] ? 0 : s < TH[1] ? 1 : s < TH[2] ? 2 : 3;
    tiers.tiers[k].ids.push(l.id);
  }
  sync(tiers); console.log(tiers.tiers.map(t => `${t.title}: ${t.ids.length}`).join(', '));
} else if (cmd === 'sync') { sync(JSON.parse(fs.readFileSync(file, 'utf8'))); console.log('synchronisiert');
} else if (cmd === 'add') {
  const id = Number(process.argv[3]), tiers = JSON.parse(fs.readFileSync(file, 'utf8')), t = tiers.tiers.find(t => t.title === process.argv[4]);
  if (!Number.isInteger(id) || !t) throw new Error('Aufruf: node tools/tiers.cjs add <id> <Einfach|Mittel|Schwer|Experte>');
  if (tiers.tiers.some(x => x.ids.includes(id))) throw new Error(`Level ${id} ist bereits einer Stufe zugeordnet.`);
  t.ids.push(id); sync(tiers); console.log(`Level ${id} ans Ende von „${t.title}“ gesetzt.`);
} else console.log('Aufruf: node tools/tiers.cjs init|sync|add <id> <Stufe>');
