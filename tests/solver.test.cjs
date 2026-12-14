// Solver: Weiche, Splitter und Weichenprüfung; Abgleich mit der Engine und mit einer vollständigen Brett-Aufzählung.
const assert = require('node:assert/strict');
require('../src/engine.js'); require('../src/levels.js');
const { enumerate, verify, referenceSignature } = require('../tools/solver.cjs');
const E = globalThis.HydraEngine, L = globalThis.HydraLevels;

// 1. Kampagne: jede Solver-Lösung besteht die Engine, die Referenzlösung wird gefunden.
for (const level of L) {
  const s = enumerate(level, { cap: 500, maxNodes: 3e6, verify: true, referenceSig: referenceSignature(level) });
  assert.ok(!s.unsupported, `Level ${level.id}: ${s.reason}`);
  assert.equal(s.rejected, 0, `Level ${level.id}: Engine verwirft Solver-Lösungen`);
  if (!s.truncated) assert.ok(s.referenceFound, `Level ${level.id}: Referenzlösung nicht gefunden`);
}
const count = id => enumerate(L.find(l => l.id === id), { verify: true }).count;
assert.equal(count(8), 1, 'Level 8: genau eine Lösung');
assert.equal(count(10), 1, 'Level 10: genau eine Lösung');
assert.equal(count(20), 1, 'Level 20: genau eine Lösung (seit V2.7.3)');

// 2. Vollständige Aufzählung aller Bretter mit der Engine (nur Teile auf den Flusswegen) als Gegenprobe.
function brute(level) {
  const { cols, rows } = level, ch = !!level.switchChallenge;
  const fixed = new Set([...level.sources, ...level.targets, ...(level.walls || [])].map(p => p.y * cols + p.x));
  const free = [];
  for (let i = 0; i < cols * rows; i++) if (!fixed.has(i)) free.push(i);
  const opts = [null, { type: 'straight', rotation: 0 }, { type: 'straight', rotation: 1 }, { type: 'cross', rotation: 0 }];
  for (let r = 0; r < 4; r++) {
    opts.push({ type: 'elbow', rotation: r }, { type: 'splitter', rotation: r });
    if (ch) opts.push({ type: 'switch', rotation: r });
    else opts.push({ type: 'switch', rotation: r, branch: 0 }, { type: 'switch', rotation: r, branch: 1 });
  }
  const inv = { ...level.inventory }, cur = [];
  let n = 0;
  const runs = pieces => {
    const m = new Map(pieces.map(p => [p.y * cols + p.x, p]));
    if (!ch) return [E.simulate(level, m)];
    const sw = E.findSwitch(level, m);
    return level.switchChallenge.stages.map(st => { const s = new Map(m); s.set(sw.index, { ...sw.piece, branch: st.branch }); return E.simulate(level, s, { phaseBranch: st.branch }); });
  };
  const onPath = pieces => { const used = new Set(); for (const r of runs(pieces)) for (const rt of r.routes) for (const seg of rt.path) used.add(seg.index); return pieces.every(p => used.has(p.y * cols + p.x)); };
  (function rec(k) {
    if (k === free.length) {
      if (ch && cur.filter(p => p.type === 'switch').length !== 1) return;
      if (cur.length && verify(level, cur) && onPath(cur)) n++;
      return;
    }
    for (const o of opts) {
      if (o && !(inv[o.type] > 0)) continue;
      if (o) { inv[o.type]--; cur.push({ x: free[k] % cols, y: Math.floor(free[k] / cols), ...o }); }
      rec(k + 1);
      if (o) { cur.pop(); inv[o.type]++; }
    }
  })(0);
  return n;
}
const A = (x, y, extra) => ({ x, y, id: 'A', color: '#19e5ff', ...extra });
const B = (x, y, extra) => ({ x, y, id: 'B', color: '#b28aff', ...extra });
const cases = [
  { name: 'Splitter mit zwei Senken', level: { cols: 3, rows: 3, sources: [A(0, 1, { out: 1 })], targets: [A(2, 1, { entry: 3 }), A(1, 0, { entry: 2 })], walls: [], inventory: { straight: 2, elbow: 2, splitter: 1 } } },
  { name: 'Splitter mit Umweg', level: { cols: 3, rows: 3, sources: [A(0, 0, { out: 2 })], targets: [A(2, 2, { entry: 3 }), A(2, 0, { entry: 2 })], walls: [], inventory: { straight: 2, elbow: 3, splitter: 1 } } },
  { name: 'Freie Weiche', level: { cols: 3, rows: 3, sources: [A(0, 2, { out: 1 })], targets: [A(2, 0, { entry: 3 })], walls: [{ x: 2, y: 1 }], inventory: { straight: 2, elbow: 2, switch: 1 } } },
  { name: 'Zwei Quellen mit Splitter', level: { cols: 4, rows: 3, sources: [A(3, 0, { out: 3 }), B(3, 2, { out: 3 })], targets: [A(0, 0, { entry: 1 }), A(0, 1, { entry: 1 }), B(0, 2, { entry: 1 })], walls: [], inventory: { straight: 4, elbow: 1, splitter: 1 } } },
  { name: 'Kreuzung mit zwei Farben', level: { cols: 3, rows: 3, sources: [A(0, 1, { out: 1 }), B(1, 0, { out: 2 })], targets: [A(2, 1, { entry: 3 }), B(1, 2, { entry: 0 })], walls: [], inventory: { straight: 1, elbow: 2, cross: 1 } } },
  { name: 'Kreuzung mit Umweg', level: { cols: 4, rows: 3, sources: [A(0, 1, { out: 1 }), B(2, 0, { out: 2 })], targets: [A(3, 1, { entry: 3 }), B(1, 2, { entry: 1 })], walls: [], inventory: { straight: 2, elbow: 2, cross: 1 } } },
  { name: 'Messpunkt erzwingt Umweg', level: { cols: 3, rows: 3, sources: [A(0, 0, { out: 2 })], targets: [A(2, 0, { entry: 2 })], walls: [], checkpoints: [{ x: 1, y: 2, id: 'A' }], inventory: { straight: 2, elbow: 4 } } },
  { name: 'Weichenprüfung', level: { cols: 3, rows: 3, sources: [A(0, 1, { out: 1 })], targets: [A(2, 1, { entry: 3 }), A(1, 0, { entry: 2 })], walls: [], inventory: { straight: 2, elbow: 2, switch: 1 },
    switchChallenge: { cell: { x: 1, y: 1 }, stages: [{ branch: 0, label: 'Osten', target: { x: 2, y: 1 }, sourceId: 'A' }, { branch: 1, label: 'Norden', target: { x: 1, y: 0 }, sourceId: 'A' }] } } }
];
for (const { name, level } of cases) {
  level.id = 999;
  assert.equal(E.validateLevel(level).valid, true, `${name}: Testlevel ungültig`);
  const s = enumerate(level, { verify: true, cap: 1e6, maxNodes: 1e8 });
  assert.equal(s.rejected, 0, `${name}: Engine verwirft Solver-Lösungen`);
  const b = brute(level);
  assert.ok(b > 0, `${name}: Testlevel ohne Lösung`);
  assert.equal(s.count, b, `${name}: Solver ${s.count}, vollständige Aufzählung ${b}`);
}

// 3. Nicht unterstützte Mechanik wird gemeldet statt falsch gezählt.
assert.equal(enumerate({ ...L[0], inventory: { ...L[0].inventory, portal: 2 } }).unsupported, true);

console.log('PASS Solver: Weiche, Splitter, Kreuzung, Messpunkt und Weichenprüfung, Referenzlösungen gefunden, Gegenprobe mit vollständiger Aufzählung.');
