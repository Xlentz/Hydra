// Solver für Level mit geraden Rohren, Bögen und festen Portalen (Mehrfarben möglich).
// Nicht unterstützt (liefert unsupported): Weiche, Splitter, vom Spieler gesetzte Portale.
const path = require('path');
const root = path.join(__dirname, '..');
global.window = global;
require(path.join(root, 'src/engine.js'));
const E = global.HydraEngine;
const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];

function elbowRotation(entry, out) {
  const want = [entry, out].sort().join('');
  for (let r = 0; r < 4; r++) if ([0, 1].map(d => (d + r) % 4).sort().join('') === want) return r;
  return 0;
}

function enumerate(level, opts = {}) {
  const cap = opts.cap || 2000, maxNodes = opts.maxNodes || 4e6;
  const inv = level.inventory || {};
  if ((inv.portal || 0) > 0 || (inv.switch || 0) > 0 || (inv.splitter || 0) > 0 || level.switchChallenge)
    return { unsupported: true, reason: 'Weiche, Splitter oder Spieler-Portale werden vom Solver nicht unterstützt.' };
  const { cols, rows } = level;
  const wall = new Set((level.walls || []).map(w => w.y * cols + w.x));
  const srcAt = new Map(level.sources.map(s => [s.y * cols + s.x, s]));
  const tgtAt = new Map(level.targets.map(t => [t.y * cols + t.x, t]));
  const fixed = new Map((level.fixedPortals || []).map(p => [p.y * cols + p.x, p.pairId]));
  const mate = new Map();
  for (const [i, id] of fixed) for (const [j, id2] of fixed) if (i !== j && id === id2) mate.set(i, j);
  const left = { straight: inv.straight || 0, elbow: inv.elbow || 0 };
  const place = new Map(), portalOwner = new Map();
  const sols = [], kinds = new Map();
  let nodes = 0, truncated = false, count = 0;

  function record() {
    count++;
    const sig = [...place.entries()].sort((a, b) => a[0] - b[0]).map(([i, p]) => `${i}:${p.type[0]}${p.rotation}`).join('|');
    const used = place.size;
    kinds.set(used, (kinds.get(used) || 0) + 1);
    if (sols.length < (opts.keep || 50)) sols.push({ sig, pieces: [...place.entries()].map(([i, p]) => ({ x: i % cols, y: Math.floor(i / cols), type: p.type, rotation: p.rotation })), usesPortals: [...portalOwner.keys()].length > 0, parts: used });
  }
  function nextSource(si) {
    if (si === level.sources.length) { record(); return; }
    const s = level.sources[si];
    walk(s.x, s.y, s.out, s, si, []);
  }
  function walk(x, y, out, s, si, touched) {
    if (count > cap || nodes > maxNodes) { truncated = true; return; }
    nodes++;
    x += D[out][0]; y += D[out][1];
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const i = y * cols + x;
    if (wall.has(i) || srcAt.has(i)) return;
    if (tgtAt.has(i)) { const t = tgtAt.get(i); if (t.id === s.id && t.entry === (out + 2) % 4) nextSource(si + 1); return; }
    if (fixed.has(i)) {
      const j = mate.get(i);
      if (portalOwner.has(i) || portalOwner.has(j)) return;          // jedes Portal nur einmal benutzbar
      portalOwner.set(i, s.id); portalOwner.set(j, s.id);
      walk(j % cols, Math.floor(j / cols), out, s, si, touched);
      portalOwner.delete(i); portalOwner.delete(j);
      return;
    }
    if (place.has(i)) return;
    const entry = (out + 2) % 4;
    if (left.straight > 0) { left.straight--; place.set(i, { type: 'straight', rotation: (out + 1) % 2 }); walk(x, y, out, s, si, touched); place.delete(i); left.straight++; }
    if (left.elbow > 0) for (const n of [(out + 1) % 4, (out + 3) % 4]) {
      left.elbow--; place.set(i, { type: 'elbow', rotation: elbowRotation(entry, n) }); walk(x, y, n, s, si, touched); place.delete(i); left.elbow++;
    }
  }
  nextSource(0);
  return { count, solutions: sols, nodes, truncated, sizes: Object.fromEntries(kinds) };
}

// Prüft eine vom Solver gefundene Lösung mit der Engine.
function verify(level, pieces) {
  const m = new Map(pieces.map(p => [p.y * level.cols + p.x, p]));
  return E.simulate(level, m).ok;
}
module.exports = { enumerate, verify, elbowRotation };
