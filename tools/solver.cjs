// Solver: zählt alle Lösungen eines Levels per Tiefensuche (Mehrfarben möglich).
// Unterstützt: Gerade, Bogen, feste Portale, Splitter, Kreuzung (V2.19.0), Messpunkte, Ventile (V2.22.0).
// Nicht unterstützt (liefert unsupported): vom Spieler gesetzte Portale. Die Weiche gibt es seit V2.21.0 nicht mehr.
//
// Modell (entspricht src/engine.js):
// - Der Splitter hat den Eingang auf W+rotation, die Ausgänge auf E+rotation (geradeaus) und
//   N+rotation (Linksabzweig, von der Flussrichtung aus gesehen). Je Eintrittsrichtung gibt es genau eine Drehung.
// - Splitter: beide Ausgänge gleichzeitig; jeder Abzweig muss eine passende Senke erreichen.
// - Ein Feld trägt höchstens ein Bauteil und wird nur einmal durchlaufen (keine Zusammenführung von Abzweigen;
//   die Engine erlaubt sie bei derselben Quelle zwar, sie verschenken aber einen Ausgang).
// - Kreuzung: zwei getrennte Durchgänge (Nord–Süd, West–Ost); jeder Durchgang wird höchstens einmal benutzt, auch von
//   verschiedenen Farben. Eine Kreuzung mit nur einem benutzten Durchgang ist eine eigene Lösung (wie eine Gerade).
// - Messpunkte (V2.19.0): Die Leitung der Farbe des Messpunkts muss durch dessen Feld laufen (Prüfung je fertigem Brett).
// - Ventile (V2.22.0): festes Feld; nur die Leitung seiner Kennung darf hindurch, nur in Pfeilrichtung, höchstens einmal.
//   Seit V2.23.0 muss jedes Ventil durchlaufen werden (Prüfung je fertigem Brett).
// - Gezählt werden nur Teile auf den Flusswegen; übrige Inventarteile bleiben ungenutzt.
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

// Drehung des Splitters, dessen Eingang zur Eintrittsseite zeigt.
const forkRotation = entry => (entry + 1) % 4;

function setup(level) {
  const inv = level.inventory || {};
  if ((inv.portal || 0) > 0) return { reason: 'Vom Spieler gesetzte Portale werden vom Solver nicht unterstützt.' };
  if (level.switchChallenge || (inv.switch || 0) > 0) return { reason: 'Die Weiche wird nicht mehr unterstützt.' };
  return {};
}

function enumerate(level, opts = {}) {
  const cap = opts.cap || 2000, maxNodes = opts.maxNodes || 4e6;
  const cfg = setup(level);
  if (cfg.reason) return { unsupported: true, reason: cfg.reason };
  const inv = level.inventory || {};
  const { cols, rows } = level;
  const wall = new Set((level.walls || []).map(w => w.y * cols + w.x));
  const srcAt = new Map(level.sources.map(s => [s.y * cols + s.x, s]));
  const tgtAt = new Map(level.targets.map(t => [t.y * cols + t.x, t]));
  const fixed = new Map((level.fixedPortals || []).map(p => [p.y * cols + p.x, p.pairId]));
  const valveAt = new Map((level.valves || []).map(v => [v.y * cols + v.x, v]));
  const valveUsed = new Set();
  const mate = new Map();
  for (const [i, id] of fixed) for (const [j, id2] of fixed) if (i !== j && id === id2) mate.set(i, j);
  const left = { straight: inv.straight || 0, elbow: inv.elbow || 0, splitter: inv.splitter || 0, cross: inv.cross || 0 };
  const crossUsed = new Set(); // Feld*2+Achse
  const owner = new Map(); // Feld -> Kennungen der Leitungen, die es durchlaufen (für Messpunkte)
  const checkpoints = (level.checkpoints || []).map(c => ({ i: c.y * cols + c.x, id: c.id }));
  const via = (i, id, d) => { const o = owner.get(i) || new Map(); o.set(id, (o.get(id) || 0) + d); if (!o.get(id)) o.delete(id); owner.set(i, o); };
  const place = new Map(), portalOwner = new Set();
  const sols = [], kinds = new Map();
  let reached = new Set();
  let nodes = 0, truncated = false, count = 0, rejected = 0, referenceFound = false;
  const refSig = opts.referenceSig || null;

  function signature() {
    return [...place.entries()].sort((a, b) => a[0] - b[0])
      .map(([i, p]) => `${i}:${p.type}${p.rotation}`).join('|');
  }
  function record() {
    if (checkpoints.some(c => !(owner.get(c.i) && owner.get(c.i).has(c.id)))) return;
    if (valveAt.size && valveUsed.size !== valveAt.size) return; // V2.23.0: jedes Ventil muss durchlaufen werden
    const pieces = [...place.entries()].map(([i, p]) => ({ x: i % cols, y: Math.floor(i / cols), ...p }));
    if (opts.verify && !verify(level, pieces)) { rejected++; return; }
    count++;
    const sig = signature();
    if (refSig && sig === refSig) referenceFound = true;
    kinds.set(place.size, (kinds.get(place.size) || 0) + 1);
    if (sols.length < (opts.keep || 50)) sols.push({ sig, pieces, usesPortals: portalOwner.size > 0, parts: place.size });
  }
  function nextSource(si) {
    if (si === level.sources.length) { record(); return; }
    const s = level.sources[si];
    const saved = reached; reached = new Set();
    walk(s.x, s.y, s.out, s, si, []);
    reached = saved;
  }
  // Ein Abzweig ist fertig: nächsten offenen Abzweig derselben Quelle, sonst Quelle abschließen.
  function cont(s, si, pending) {
    if (pending.length) { const [h, ...rest] = pending; walk(h.x, h.y, h.out, s, si, rest); return; }
    if (level.targets.some(t => t.id === s.id && !reached.has(t.y * cols + t.x))) return;
    nextSource(si + 1);
  }
  function put(sid, i, piece, type) { left[type]--; place.set(i, piece); via(i, sid, 1); }
  function take(sid, i, type) { place.delete(i); left[type]++; via(i, sid, -1); }
  function walk(x, y, out, s, si, pending) {
    if (count > cap || nodes > maxNodes) { truncated = true; return; }
    nodes++;
    x += D[out][0]; y += D[out][1];
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const i = y * cols + x;
    if (wall.has(i) || srcAt.has(i)) return;
    if (tgtAt.has(i)) {
      const t = tgtAt.get(i);
      if (t.id !== s.id || t.entry !== (out + 2) % 4 || reached.has(i)) return;
      reached.add(i); cont(s, si, pending); reached.delete(i);
      return;
    }
    if (valveAt.has(i)) {
      const v = valveAt.get(i);
      if (v.id !== s.id || v.dir !== out || valveUsed.has(i)) return;
      valveUsed.add(i); via(i, s.id, 1); walk(x, y, out, s, si, pending); via(i, s.id, -1); valveUsed.delete(i);
      return;
    }
    if (fixed.has(i)) {
      const j = mate.get(i);
      if (portalOwner.has(i) || portalOwner.has(j)) return;          // jedes Portal nur einmal benutzbar
      portalOwner.add(i); portalOwner.add(j);
      walk(j % cols, Math.floor(j / cols), out, s, si, pending);
      portalOwner.delete(i); portalOwner.delete(j);
      return;
    }
    if (place.has(i)) {
      // Kreuzung: zweiter Durchgang auf der anderen Achse
      if (place.get(i).type !== 'cross' || crossUsed.has(i * 2 + out % 2)) return;
      crossUsed.add(i * 2 + out % 2); via(i, s.id, 1); walk(x, y, out, s, si, pending); via(i, s.id, -1); crossUsed.delete(i * 2 + out % 2);
      return;
    }
    const entry = (out + 2) % 4, turn = (out + 3) % 4;
    if (left.cross > 0) {
      put(s.id, i, { type: 'cross', rotation: 0 }, 'cross'); crossUsed.add(i * 2 + out % 2);
      walk(x, y, out, s, si, pending);
      crossUsed.delete(i * 2 + out % 2); take(s.id, i, 'cross');
    }
    if (left.straight > 0) { put(s.id, i, { type: 'straight', rotation: (out + 1) % 2 }, 'straight'); walk(x, y, out, s, si, pending); take(s.id, i, 'straight'); }
    if (left.elbow > 0) for (const n of [(out + 1) % 4, (out + 3) % 4]) {
      put(s.id, i, { type: 'elbow', rotation: elbowRotation(entry, n) }, 'elbow'); walk(x, y, n, s, si, pending); take(s.id, i, 'elbow');
    }
    if (left.splitter > 0) {
      put(s.id, i, { type: 'splitter', rotation: forkRotation(entry) }, 'splitter');
      walk(x, y, out, s, si, [{ x, y, out: turn }, ...pending]);
      take(s.id, i, 'splitter');
    }
  }
  nextSource(0);
  return { count, solutions: sols, nodes, truncated, rejected, referenceFound, sizes: Object.fromEntries(kinds) };
}

// Signatur der Referenzlösung im Format des Solvers.
function referenceSignature(level) {
  return (level.solution || []).map(p => {
    const i = p.y * level.cols + p.x, r4 = (((p.rotation || 0) % 4) + 4) % 4, rot = p.type === 'straight' ? r4 % 2 : p.type === 'cross' ? 0 : r4;
    return [i, `${i}:${p.type}${rot}`];
  }).sort((a, b) => a[0] - b[0]).map(e => e[1]).join('|');
}

// Prüft eine vom Solver gefundene Lösung mit der Engine.
function verify(level, pieces) {
  const m = new Map(pieces.map(p => [p.y * level.cols + p.x, { type: p.type, rotation: p.rotation }]));
  return E.simulate(level, m).ok;
}
module.exports = { enumerate, verify, elbowRotation, referenceSignature };
