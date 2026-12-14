// Solver: zählt alle Lösungen eines Levels per Tiefensuche (Mehrfarben möglich).
// Unterstützt: Gerade, Bogen, feste Portale, Splitter, Kreuzung (V2.19.0), Weiche (frei oder als Weichenprüfung mit switchChallenge).
// Nicht unterstützt (liefert unsupported): vom Spieler gesetzte Portale, Splitter in Level mit Weichenprüfung,
// Weichenprüfung mit mehr als einer Weiche oder mehreren Phasenquellen.
//
// Modell (entspricht src/engine.js):
// - Weiche und Splitter haben den Eingang auf W+rotation, die Ausgänge auf E+rotation (geradeaus) und
//   N+rotation (Linksabzweig, von der Flussrichtung aus gesehen). Je Eintrittsrichtung gibt es genau eine Drehung.
// - Splitter: beide Ausgänge gleichzeitig; jeder Abzweig muss eine passende Senke erreichen.
// - Weiche ohne Weichenprüfung: ein Ausgang je nach Schaltstellung (branch 0/1), beide Stellungen sind eigene Bretter.
// - Weichenprüfung: Die Phasenquelle muss vor jeder Senke über die Weiche laufen; geradeaus führt zum Ziel der
//   Phase mit branch 0, der Abzweig zum Ziel der Phase mit branch 1. Das Brett muss beide Phasen bestehen.
// - Ein Feld trägt höchstens ein Bauteil und wird nur einmal durchlaufen (keine Zusammenführung von Abzweigen;
//   die Engine erlaubt sie bei derselben Quelle zwar, sie verschenken aber einen Ausgang).
// - Kreuzung: zwei getrennte Durchgänge (Nord–Süd, West–Ost); jeder Durchgang wird höchstens einmal benutzt, auch von
//   verschiedenen Farben. Eine Kreuzung mit nur einem benutzten Durchgang ist eine eigene Lösung (wie eine Gerade).
// - Messpunkte (V2.19.0): Die Leitung der Farbe des Messpunkts muss durch dessen Feld laufen (Prüfung je fertigem Brett).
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

// Drehung von Weiche/Splitter, deren Eingang zur Eintrittsseite zeigt.
const forkRotation = entry => (entry + 1) % 4;

function setup(level) {
  const inv = level.inventory || {};
  if ((inv.portal || 0) > 0) return { reason: 'Vom Spieler gesetzte Portale werden vom Solver nicht unterstützt.' };
  const ch = level.switchChallenge;
  if (!ch) return { phase: null };
  if ((inv.splitter || 0) > 0) return { reason: 'Splitter in Level mit Weichenprüfung werden vom Solver nicht unterstützt.' };
  if ((inv.switch || 0) !== 1) return { reason: 'Weichenprüfung mit mehr oder weniger als einer Weiche wird vom Solver nicht unterstützt.' };
  const ids = new Set(ch.stages.map(st => st.sourceId || (level.sources.length === 1 ? level.sources[0].id : null)));
  if (ids.size !== 1 || ids.has(null)) return { reason: 'Weichenprüfung mit mehreren Phasenquellen wird vom Solver nicht unterstützt.' };
  const goal = {};
  for (const st of ch.stages) goal[st.branch] = st.target.y * level.cols + st.target.x;
  if (goal[0] === undefined || goal[1] === undefined) return { reason: 'Weichenprüfung braucht die Schaltstellungen 0 und 1.' };
  return { phase: { sourceId: [...ids][0], goal } };
}

function enumerate(level, opts = {}) {
  const cap = opts.cap || 2000, maxNodes = opts.maxNodes || 4e6;
  const cfg = setup(level);
  if (cfg.reason) return { unsupported: true, reason: cfg.reason };
  const phase = cfg.phase;
  const inv = level.inventory || {};
  const { cols, rows } = level;
  const wall = new Set((level.walls || []).map(w => w.y * cols + w.x));
  const srcAt = new Map(level.sources.map(s => [s.y * cols + s.x, s]));
  const tgtAt = new Map(level.targets.map(t => [t.y * cols + t.x, t]));
  const fixed = new Map((level.fixedPortals || []).map(p => [p.y * cols + p.x, p.pairId]));
  const mate = new Map();
  for (const [i, id] of fixed) for (const [j, id2] of fixed) if (i !== j && id === id2) mate.set(i, j);
  const left = { straight: inv.straight || 0, elbow: inv.elbow || 0, switch: inv.switch || 0, splitter: inv.splitter || 0, cross: inv.cross || 0 };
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
      .map(([i, p]) => `${i}:${p.type}${p.rotation}${p.branch !== undefined ? 'b' + p.branch : ''}`).join('|');
  }
  function record() {
    if (checkpoints.some(c => !(owner.get(c.i) && owner.get(c.i).has(c.id)))) return;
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
    const isPhase = !!phase && phase.sourceId === s.id;
    const saved = reached; reached = new Set();
    walk(s.x, s.y, s.out, s, si, { needSwitch: isPhase, goal: null }, []);
    reached = saved;
  }
  // Ein Abzweig ist fertig: nächsten offenen Abzweig derselben Quelle, sonst Quelle abschließen.
  function cont(s, si, pending) {
    if (pending.length) { const [h, ...rest] = pending; walk(h.x, h.y, h.out, s, si, h.head, rest); return; }
    const isPhase = !!phase && phase.sourceId === s.id;
    if (!isPhase && level.targets.some(t => t.id === s.id && !reached.has(t.y * cols + t.x))) return;
    nextSource(si + 1);
  }
  function put(sid, i, piece, type) { left[type]--; place.set(i, piece); via(i, sid, 1); }
  function take(sid, i, type) { place.delete(i); left[type]++; via(i, sid, -1); }
  function walk(x, y, out, s, si, head, pending) {
    if (count > cap || nodes > maxNodes) { truncated = true; return; }
    nodes++;
    x += D[out][0]; y += D[out][1];
    if (x < 0 || y < 0 || x >= cols || y >= rows) return;
    const i = y * cols + x;
    if (wall.has(i) || srcAt.has(i)) return;
    if (tgtAt.has(i)) {
      const t = tgtAt.get(i);
      if (t.id !== s.id || t.entry !== (out + 2) % 4 || head.needSwitch || reached.has(i)) return;
      if (head.goal !== null && head.goal !== i) return;
      reached.add(i); cont(s, si, pending); reached.delete(i);
      return;
    }
    if (fixed.has(i)) {
      const j = mate.get(i);
      if (portalOwner.has(i) || portalOwner.has(j)) return;          // jedes Portal nur einmal benutzbar
      portalOwner.add(i); portalOwner.add(j);
      walk(j % cols, Math.floor(j / cols), out, s, si, head, pending);
      portalOwner.delete(i); portalOwner.delete(j);
      return;
    }
    if (place.has(i)) {
      // Kreuzung: zweiter Durchgang auf der anderen Achse
      if (place.get(i).type !== 'cross' || crossUsed.has(i * 2 + out % 2)) return;
      crossUsed.add(i * 2 + out % 2); via(i, s.id, 1); walk(x, y, out, s, si, head, pending); via(i, s.id, -1); crossUsed.delete(i * 2 + out % 2);
      return;
    }
    const entry = (out + 2) % 4, turn = (out + 3) % 4;
    if (left.cross > 0) {
      put(s.id, i, { type: 'cross', rotation: 0 }, 'cross'); crossUsed.add(i * 2 + out % 2);
      walk(x, y, out, s, si, head, pending);
      crossUsed.delete(i * 2 + out % 2); take(s.id, i, 'cross');
    }
    if (left.straight > 0) { put(s.id, i, { type: 'straight', rotation: (out + 1) % 2 }, 'straight'); walk(x, y, out, s, si, head, pending); take(s.id, i, 'straight'); }
    if (left.elbow > 0) for (const n of [(out + 1) % 4, (out + 3) % 4]) {
      put(s.id, i, { type: 'elbow', rotation: elbowRotation(entry, n) }, 'elbow'); walk(x, y, n, s, si, head, pending); take(s.id, i, 'elbow');
    }
    if (left.switch > 0) {
      const rotation = forkRotation(entry);
      if (phase) {
        if (head.needSwitch) {
          put(s.id, i, { type: 'switch', rotation }, 'switch');
          walk(x, y, out, s, si, { needSwitch: false, goal: phase.goal[0] },
            [{ x, y, out: turn, head: { needSwitch: false, goal: phase.goal[1] } }, ...pending]);
          take(s.id, i, 'switch');
        }
      } else for (const branch of [0, 1]) {
        put(s.id, i, { type: 'switch', rotation, branch }, 'switch'); walk(x, y, branch ? turn : out, s, si, head, pending); take(s.id, i, 'switch');
      }
    }
    if (left.splitter > 0) {
      put(s.id, i, { type: 'splitter', rotation: forkRotation(entry) }, 'splitter');
      walk(x, y, out, s, si, head, [{ x, y, out: turn, head }, ...pending]);
      take(s.id, i, 'splitter');
    }
  }
  nextSource(0);
  return { count, solutions: sols, nodes, truncated, rejected, referenceFound, sizes: Object.fromEntries(kinds) };
}

// Signatur der Referenzlösung im Format des Solvers (bei Weichenprüfung ohne Schaltstellung).
function referenceSignature(level) {
  const ch = !!level.switchChallenge;
  return (level.solution || []).map(p => {
    const i = p.y * level.cols + p.x, r4 = (((p.rotation || 0) % 4) + 4) % 4, rot = p.type === 'straight' ? r4 % 2 : p.type === 'cross' ? 0 : r4;
    const b = p.type === 'switch' && !ch ? 'b' + (p.branch === 1 ? 1 : 0) : '';
    return [i, `${i}:${p.type}${rot}${b}`];
  }).sort((a, b) => a[0] - b[0]).map(e => e[1]).join('|');
}

// Prüft eine vom Solver gefundene Lösung mit der Engine (bei Weichenprüfung jede Phase einzeln).
function verify(level, pieces) {
  const m = new Map(pieces.map(p => [p.y * level.cols + p.x, { type: p.type, rotation: p.rotation, ...(p.branch !== undefined ? { branch: p.branch } : {}) }]));
  if (!level.switchChallenge) return E.simulate(level, m).ok;
  const sw = E.findSwitch(level, m);
  if (!sw) return false;
  return level.switchChallenge.stages.every(st => {
    const state = new Map(m);
    state.set(sw.index, { ...sw.piece, branch: st.branch });
    return E.simulate(level, state, { phaseBranch: st.branch }).ok;
  });
}
module.exports = { enumerate, verify, elbowRotation, referenceSignature };
