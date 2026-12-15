// Kampagnen-Generator für Level 26–150 (Hilfswerkzeug, nicht Teil des Builds).
//   node tools/campaign.cjs gen <von> <bis> <cacheDir>   erzeugt Level (Geometrie + Lösung) und legt sie als JSON im Cache ab
//   node tools/campaign.cjs write <cacheDir>             setzt Texte, XP, Schwierigkeit und schreibt levels/pack-03 … pack-09
// Die Texte (Titel, Beschreibung, Hinweise) entstehen regelbasiert aus der Referenzlösung und sind als Entwurf gedacht.
const fs = require('fs'), path = require('path');
const { best, render } = require('./levelgen2.cjs');
const E = global.HydraEngine;

// ---------------- Plan ----------------
// Blöcke zu je 5 Leveln: Brett, Farben (forks = Splitter, switch = Weichenprüfung), feste Portalpaare.
// Historischer Plan: Blöcke mit switch lassen sich seit V2.21.0 nicht mehr erzeugen (Weiche entfernt).
const C = (id, o = {}) => ({ id, ...o });
const BLOCKS = [
  // Kapitel 3 „Verzweigungen“ (Rest)
  { from: 26, cols: 7, rows: 7, colors: [C('A'), C('B')], portals: 1, theme: 'portal' },
  { from: 31, cols: 7, rows: 7, colors: [C('A', { switch: true }), C('B')], theme: 'switch' },
  { from: 36, cols: 7, rows: 7, colors: [C('A', { forks: 1 }), C('B')], portals: 1, theme: 'mix' },
  // Kapitel 4 „Fernleitungen“
  { from: 41, cols: 8, rows: 7, colors: [C('A', { forks: 1 }), C('B')], len: [3, 6], theme: 'long' },
  { from: 46, cols: 8, rows: 8, colors: [C('A', { forks: 1 }), C('B', { forks: 1 })], len: [2, 5], theme: 'long' },
  { from: 51, cols: 8, rows: 8, colors: [C('A', { forks: 2 }), C('B')], len: [2, 5], theme: 'long' },
  { from: 56, cols: 8, rows: 8, colors: [C('A', { forks: 1 }), C('B')], portals: 1, len: [3, 6], theme: 'long' },
  // Kapitel 5 „Schaltwerke“
  { from: 61, cols: 7, rows: 7, colors: [C('A', { switch: true }), C('B')], len: [2, 5], theme: 'switch' },
  { from: 66, cols: 8, rows: 7, colors: [C('A', { switch: true }), C('B')], portals: 1, theme: 'switch' },
  { from: 71, cols: 8, rows: 8, colors: [C('A', { switch: true }), C('B'), C('C')], theme: 'switch' },
  { from: 76, cols: 8, rows: 8, colors: [C('A', { switch: true }), C('B'), C('C')], portals: 1, theme: 'switch' },
  // Kapitel 6 „Portalnetz“
  { from: 81, cols: 7, rows: 7, colors: [C('A'), C('B')], portals: 2, theme: 'portal' },
  { from: 86, cols: 8, rows: 7, colors: [C('A', { forks: 1 }), C('B')], portals: 2, theme: 'portal' },
  { from: 91, cols: 8, rows: 8, colors: [C('A', { forks: 1 }), C('B', { forks: 1 })], portals: 2, theme: 'portal' },
  { from: 96, cols: 8, rows: 8, colors: [C('A'), C('B'), C('C')], portals: 2, theme: 'portal' },
  // Kapitel 7 „Lastverteilung“
  { from: 101, cols: 8, rows: 8, colors: [C('A', { forks: 2 }), C('B', { forks: 1 })], len: [2, 4], theme: 'split' },
  { from: 106, cols: 8, rows: 8, colors: [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C')], len: [2, 4], theme: 'split' },
  { from: 111, cols: 8, rows: 8, colors: [C('A', { forks: 2 }), C('B'), C('C')], len: [2, 4], theme: 'split' },
  { from: 116, cols: 8, rows: 8, colors: [C('A', { forks: 2 }), C('B', { forks: 1 }), C('C')], portals: 1, len: [2, 4], theme: 'split' },
  // Kapitel 8 „Leitwarte“
  { from: 121, cols: 8, rows: 8, colors: [C('A', { switch: true }), C('B'), C('C')], portals: 2, theme: 'mix' },
  { from: 126, cols: 8, rows: 8, colors: [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C', { forks: 1 })], len: [2, 4], theme: 'mix' },
  { from: 131, cols: 8, rows: 8, colors: [C('A', { forks: 2 }), C('B', { forks: 1 }), C('C')], portals: 2, len: [2, 4], theme: 'mix' },
  { from: 136, cols: 8, rows: 8, colors: [C('A', { switch: true }), C('B'), C('C')], portals: 2, len: [2, 5], theme: 'mix' },
  // Kapitel 9 „Hochspannung“ (141–150)
  { from: 141, cols: 8, rows: 8, colors: [C('A', { forks: 2 }), C('B', { forks: 1 }), C('C')], portals: 1, len: [2, 4], theme: 'mix' },
  { from: 146, cols: 8, rows: 8, colors: [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C', { forks: 1 })], portals: 1, len: [2, 4], theme: 'mix' }
];
const CHAPTERS = [
  { chapter: 3, title: 'Verzweigungen', file: 'pack-03-verzweigungen.json', from: 21, to: 40 },
  { chapter: 4, title: 'Fernleitungen', file: 'pack-04-fernleitungen.json', from: 41, to: 60 },
  { chapter: 5, title: 'Schaltwerke', file: 'pack-05-schaltwerke.json', from: 61, to: 80 },
  { chapter: 6, title: 'Portalnetz', file: 'pack-06-portalnetz.json', from: 81, to: 100 },
  { chapter: 7, title: 'Lastverteilung', file: 'pack-07-lastverteilung.json', from: 101, to: 120 },
  { chapter: 8, title: 'Leitwarte', file: 'pack-08-leitwarte.json', from: 121, to: 140 },
  { chapter: 9, title: 'Hochspannung', file: 'pack-09-hochspannung.json', from: 141, to: 160 }
];
const FIRST = 26, LAST = 150;

function specFor(id) {
  const b = BLOCKS.filter(x => x.from <= id).pop();
  const t = (id - FIRST) / (LAST - FIRST);            // 0 … 1 über die Kampagne
  const inBlock = id - b.from;                         // 0 … 4
  const logMin = 3.6 + 1.7 * t + 0.08 * inBlock;       // Suchaufwand des Solvers als Schwierigkeitsmaß
  const parts = 5 + b.colors.length * 3 + b.colors.reduce((a, c) => a + (c.forks || 0) * 2 + (c.switch ? 2 : 0), 0) + Math.round(6 * t) + Math.floor(inBlock / 2);
  const colors = b.colors.map(c => (c.forks || c.switch) ? c : { ...c, len: [5, b.cols + 3] });
  return { cols: b.cols, rows: b.rows, colors, portals: b.portals || 0, len: b.len || [2, 5], turn: 0.38,
    minParts: parts, maxSol: 1, maxWallRatio: 0.28, maxNodes: 1.5e6, nodeRange: [10 ** logMin, Math.min(1.4e6, 10 ** (logMin + 1.1))], theme: b.theme };
}

// ---------------- Erzeugung ----------------
function genOne(id) {
  const spec = specFor(id);
  // Wiederholung mit anderen Startwerten / gelockerten Vorgaben: HYDRA_SEEDOFF, HYDRA_RELAX (Teile weniger)
  const seedOff = Number(process.env.HYDRA_SEEDOFF || 0); spec.minParts -= Number(process.env.HYDRA_RELAX || 0);
  let pick = null, fallback = null; const t0 = Date.now(), budget = 300e3;
  for (let round = 0; round < 6 && !pick && Date.now() - t0 < budget; round++) {
    for (let t = 0; t < 12 && Date.now() - t0 < budget; t++) {
      const r = best(spec, id * 1000 + round * 37 + t + seedOff, 1);
      if (!r) continue;
      const inRange = r.nodes >= spec.nodeRange[0] && r.nodes <= spec.nodeRange[1];
      const score = r.turns * 1.5 + r.par * 0.4 - r.walls * 0.9;
      if (inRange) { if (!pick || score > pick._score) { pick = r; pick._score = score; } }
      else if (r.nodes <= 2e6) { const dist = Math.abs(Math.log10(r.nodes) - Math.log10(spec.nodeRange[0])); if (!fallback || dist < fallback._dist) { fallback = r; fallback._dist = dist; } }
    }
  }
  return pick || fallback;
}

// ---------------- Texte ----------------
const FARBE = { A: 'Cyan', B: 'Violett', C: 'Orange' };
const ZAHL = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs'];
const DIRN = ['Norden', 'Osten', 'Süden', 'Westen'];
const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];

// Verfolgt die Referenzlösung ab einer Quelle als Baum: Abschnitte gleicher Richtung, Portale, Gabeln.
function trace(level, src) {
  const at = new Map(level.solution.map(p => [p.y * level.cols + p.x, p]));
  const tg = new Map(level.targets.map(t => [t.y * level.cols + t.x, t]));
  const fp = new Map((level.fixedPortals || []).map(p => [p.y * level.cols + p.x, p]));
  const vv = new Set((level.valves || []).map(v => v.y * level.cols + v.x));
  function walk(x, y, dir) {
    // Jeder Schritt zählt in der Richtung, in der er gegangen wird (auch der Schritt in Bogen, Gabel, Portal oder Senke).
    const segs = []; let run = { dir, n: 0 };
    for (let g = 0; g < 200; g++) {
      x += D[dir][0]; y += D[dir][1]; run.n++;
      const i = y * level.cols + x;
      if (tg.has(i)) { segs.push(run); segs.push({ end: true }); return segs; }
      if (fp.has(i)) {
        segs.push(run); segs.push({ portal: true });
        const p = fp.get(i), m = level.fixedPortals.find(q => q.pairId === p.pairId && (q.x !== p.x || q.y !== p.y));
        x = m.x; y = m.y; run = { dir, n: 0 }; continue;
      }
      if (vv.has(i)) { segs.push(run); segs.push({ valve: true }); run = { dir, n: 0 }; continue; }
      const p = at.get(i); if (!p) return segs;
      const entry = (dir + 2) % 4;
      if (p.type === 'straight') continue;
      if (p.type === 'cross') { segs.push(run); segs.push({ cross: true }); run = { dir, n: 0 }; continue; }
      if (p.type === 'elbow') {
        const ports = [0, 1].map(d => (d + p.rotation) % 4), out = ports.find(d => d !== entry);
        segs.push(run); dir = out; run = { dir, n: 0 }; continue;
      }
      segs.push(run);
      const turn = (dir + 3) % 4;
      segs.push({ fork: p.type, straight: walk(x, y, dir), turn: walk(x, y, turn), dirs: [dir, turn] });
      return segs;
    }
    return segs;
  }
  return walk(src.x, src.y, src.out);
}
function fmtSegs(segs) {
  const out = [];
  for (const s of segs) {
    if (s.end) out.push('zur Senke');
    else if (s.portal) out.push('durch das Portal');
    else if (s.cross) out.push('über die Kreuzung');
    else if (s.valve) out.push('durch das Ventil');
    else if (s.fork) {
      out.push(`Splitter – geradeaus: ${fmtSegs(s.straight)}; Abzweig: ${fmtSegs(s.turn)}`);
    } else if (s.n) out.push(`${s.n}× ${DIRN[s.dir]}`);
  }
  return out.join(', ');
}
function firstLeg(segs) { const s = segs.find(x => x.n); return s ? `${s.n === 1 ? 'einem Feld' : s.n + ' Feldern'} nach ${DIRN[s.dir]}` : 'einem Sprung durch das Portal'; }

const ADJ = ['kurze', 'lange', 'enge', 'verdrehte', 'versteckte', 'doppelte', 'gespiegelte', 'schmale', 'weite', 'verschlungene', 'stille', 'geteilte', 'verborgene', 'schräge', 'dunkle', 'helle', 'ferne', 'nahe', 'kalte', 'heiße', 'alte', 'neue', 'leise', 'schnelle', 'tiefe', 'hohe', 'krumme', 'gerade', 'offene', 'blinde', 'rastlose', 'flüchtige', 'gezackte', 'äußere', 'innere', 'obere', 'untere', 'letzte', 'zweite', 'dritte'];
const NOUN = [['Der', 'Kanal'], ['Der', 'Knoten'], ['Der', 'Strang'], ['Der', 'Umweg'], ['Der', 'Kreis'], ['Der', 'Pfad'], ['Der', 'Abzweig'], ['Der', 'Sprung'], ['Der', 'Korridor'], ['Der', 'Verteiler'], ['Der', 'Schacht'], ['Der', 'Ring'], ['Der', 'Takt'], ['Der', 'Hof'], ['Der', 'Damm'], ['Die', 'Schleife'], ['Die', 'Leitung'], ['Die', 'Brücke'], ['Die', 'Kreuzung'], ['Die', 'Spur'], ['Die', 'Schleuse'], ['Die', 'Kammer'], ['Die', 'Passage'], ['Die', 'Achse'], ['Die', 'Wende'], ['Die', 'Linie'], ['Die', 'Kette'], ['Die', 'Gasse'], ['Die', 'Rampe'], ['Das', 'Netz'], ['Das', 'Raster'], ['Das', 'Tor'], ['Das', 'Gitter'], ['Das', 'Labyrinth'], ['Das', 'Relais'], ['Das', 'Signal'], ['Das', 'Feld'], ['Das', 'Nadelöhr'], ['Das', 'Viertel'], ['Das', 'Kabel']];
function titles(n, taken, seed) {
  const all = [];
  for (const a of ADJ) for (const [art, nn] of NOUN) all.push(`${art} ${a} ${nn}`);
  let s = seed; const r = () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  const res = [], usedNoun = new Map();
  for (const t of all) {
    if (res.length >= n) break;
    if (taken.has(t)) continue;
    const noun = t.split(' ').pop(); if ((usedNoun.get(noun) || 0) >= 4) continue;   // Abwechslung
    usedNoun.set(noun, (usedNoun.get(noun) || 0) + 1); res.push(t); taken.add(t);
  }
  return res;
}

function texts(level, meta) {
  const colors = level.sources.map(s => s.id);
  const nT = id => level.targets.filter(t => t.id === id).length;
  const splitters = level.solution.filter(p => p.type === 'splitter').length;
  const portals = (level.fixedPortals || []).length / 2;
  const crosses = level.solution.filter(p => p.type === 'cross').length, cps = (level.checkpoints || []).length;
  const valves = (level.valves || []).length;
  const parts = [];
  // Beschreibung
  const per = colors.map(id => `${FARBE[id]} ${nT(id) > 1 ? `versorgt ${ZAHL[nT(id)]} Senken gleichzeitig` : 'erreicht eine Senke'}`);
  parts.push(per.length > 1 ? per.slice(0, -1).join(', ') + ' und ' + per[per.length - 1] + '.' : per[0] + '.');
  if (splitters) parts.push(splitters === 1 ? 'Ein Splitter teilt den Strom.' : `${ZAHL[splitters][0].toUpperCase() + ZAHL[splitters].slice(1)} Splitter teilen den Strom.`);
  if (portals) parts.push(portals === 1 ? 'Ein festes Portalpaar verbindet zwei entfernte Felder.' : `${ZAHL[portals][0].toUpperCase() + ZAHL[portals].slice(1)} feste Portalpaare verbinden entfernte Felder.`);
  if (crosses) parts.push(crosses === 1 ? 'An einer Kreuzung queren sich zwei Leitungen.' : `An ${ZAHL[crosses]} Kreuzungen queren sich Leitungen.`);
  if (cps) parts.push(cps === 1 ? 'Ein Messpunkt muss durchlaufen werden.' : `${ZAHL[cps][0].toUpperCase() + ZAHL[cps].slice(1)} Messpunkte müssen durchlaufen werden.`);
  if (valves) parts.push(valves === 1 ? 'Ein Ventil muss von seiner Farbe in Pfeilrichtung durchlaufen werden.' : `${ZAHL[valves][0].toUpperCase() + ZAHL[valves].slice(1)} Ventile müssen von ihrer Farbe in Pfeilrichtung durchlaufen werden.`);
  if (colors.length > 1) parts.push(portals ? 'Die Leitungen dürfen sich kein Rohr und kein Portal teilen.' : crosses ? 'Außer an Kreuzungen dürfen sich die Leitungen kein Rohr teilen.' : 'Die Leitungen dürfen sich kein Rohr teilen.');
  const description = parts.join(' ');
  // Hinweise
  const general = [];
  if (splitters) general.push('Ein Splitter teilt den Strom geradeaus und – in Flussrichtung gesehen – nach links. Jeder Abzweig braucht eine eigene Senke.');
  if (portals) general.push('Ein festes Portal gibt den Strom am Partnerportal in derselben Richtung wieder aus, in der er eingetreten ist.');
  if (crosses) general.push('Eine Kreuzung hat zwei getrennte Durchgänge: Nord–Süd und West–Ost. Jeder Durchgang trägt nur eine Leitung.');
  if (cps) general.push('Ein Messpunkt (Raute) muss von der Leitung seiner Farbe durchlaufen werden.');
  if (valves) general.push('Ein Ventil ist ein festes Rohrstück: Die Leitung seiner Farbe muss hindurch, und zwar in Pfeilrichtung. Für alle anderen Farben ist es gesperrt.');
  if (!general.length) general.push('Zähle die Bögen im Inventar: Jeder Bogen ist eine Richtungsänderung, und alle werden gebraucht.');
  if (colors.length > 1) general.push('Setze zuerst die Farbe mit dem kürzesten Weg und lass den anderen Leitungen Platz.');
  const tr = level.sources.map(s => ({ id: s.id, segs: trace(level, s) }));
  const main = tr.slice().sort((a, b) => JSON.stringify(b.segs).length - JSON.stringify(a.segs).length)[0];
  const hint2 = `${FARBE[main.id]} verlässt die Quelle mit ${firstLeg(main.segs)}.` + (tr.length > 1 ? ' ' + tr.filter(x => x !== main).map(x => `${FARBE[x.id]} beginnt mit ${firstLeg(x.segs)}.`).join(' ') : '');
  const hint3 = `Weg von ${FARBE[main.id]}: ${fmtSegs(main.segs)}.`;
  return { description, hints: [general.join(' '), hint2, hint3] };
}

function difficultyOf(nodes) { return nodes < 2e4 ? 'Mittel' : nodes < 2.5e5 ? 'Schwer' : 'Experte'; }
const SECTOR = { portal: 'Portalfeld', switch: 'Schaltlogik', mix: 'Mischnetz', long: 'Fernleitung', split: 'Verteilernetz' };

// ---------------- CLI ----------------
module.exports = { specFor, texts, trace, BLOCKS, CHAPTERS };
const [cmd, a1, a2, a3] = require.main === module ? process.argv.slice(2) : [];
if (!cmd) { /* als Modul geladen */ } else if (cmd === 'gen') {
  const from = Number(a1), to = Number(a2), dir = a3; fs.mkdirSync(dir, { recursive: true });
  for (let id = from; id <= to; id++) {
    const f = path.join(dir, `L${id}.json`); if (fs.existsSync(f)) continue;
    const t0 = Date.now(); const r = genOne(id);
    if (!r) { console.log(`L${id} FEHLGESCHLAGEN`); continue; }
    fs.writeFileSync(f, JSON.stringify({ level: r.level, nodes: r.nodes, count: r.count, walls: r.walls, turns: r.turns, par: r.par }));
    console.log(`L${id} ok Knoten ${r.nodes} Teile ${r.par} Wände ${r.walls} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
  }
} else if (cmd === 'write') {
  throw new Error('campaign.cjs write ist stillgelegt (Level veröffentlicht, Weiche entfernt; siehe docs/LEVEL-AUTHORING.md).');
  const dir = a1, root = path.join(__dirname, '..');
  const existing = []; for (const f of fs.readdirSync(path.join(root, 'levels')).filter(f => /^pack-0[12]/.test(f) || f === 'pack-03-verzweigungen.json')) existing.push(...JSON.parse(fs.readFileSync(path.join(root, 'levels', f))).levels);
  const keep = existing.filter(l => l.id <= 25);
  const taken = new Set(keep.map(l => l.title));
  const gen = [];
  for (let id = FIRST; id <= LAST; id++) gen.push({ id, ...JSON.parse(fs.readFileSync(path.join(dir, `L${id}.json`))) });
  // Innerhalb eines Blocks nach Suchaufwand sortieren (Schwierigkeit steigt), IDs bleiben fortlaufend.
  for (const b of BLOCKS) {
    const grp = gen.filter(g => g.id >= b.from && g.id < b.from + 5).sort((x, y) => x.nodes - y.nodes);
    grp.forEach((g, i) => { g.slot = b.from + i; });
  }
  gen.sort((x, y) => x.slot - y.slot);
  const names = titles(gen.length, taken, 4242);
  let xp = keep[keep.length - 1].xp;
  const levels = gen.map((g, i) => {
    const l = g.level, id = g.slot; xp += 50;
    const block = BLOCKS.filter(x => x.from <= id).pop();
    const t = texts(l, {});
    const out = { id, title: names[i], sector: SECTOR[block.theme], difficulty: difficultyOf(g.nodes), inventory: l.inventory, cols: l.cols, rows: l.rows,
      description: t.description, sources: l.sources, targets: l.targets, walls: l.walls };
    if (l.fixedPortals) out.fixedPortals = l.fixedPortals;
    Object.assign(out, { par: l.solution.length, xp, hints: t.hints });
    out.solution = l.solution;
    return out;
  });
  for (const ch of CHAPTERS) {
    const lv = [...keep.filter(l => l.id >= ch.from && l.id <= ch.to), ...levels.filter(l => l.id >= ch.from && l.id <= ch.to)];
    if (!lv.length) continue;
    fs.writeFileSync(path.join(root, 'levels', ch.file), JSON.stringify({ chapter: ch.chapter, title: ch.title, levels: lv }, null, 2) + '\n');
    console.log(ch.file, lv.length);
  }
} else if (cmd === 'show') {
  const r = JSON.parse(fs.readFileSync(a1)); console.log(render(r.level)); console.log(texts(r.level, {}));
} else console.log('Aufruf: gen <von> <bis> <dir> | write <dir> | show <datei>');

