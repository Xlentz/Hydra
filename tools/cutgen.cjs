// Generator für Phasen mit gekappter Quelle (seit V2.85.0, Akt VII Kapitel 40 „Aus eins mach zwei“). Hilfswerkzeug, nicht Teil des Builds.
// Idee: Zwischen zwei Phasen kappt Vell eine Quelle. An ihrem Platz sitzt danach ein Stumpf ihrer Farbe, und in der Nähe brechen zwei neue auf.
//   spec = Spec des Endbretts für tools/stumpgen.cjs, dazu steps = was zwischen den Phasen geschieht, z. B. ["cut:A"]:
//     "cut:A"   (auch zweimal hintereinander) Cyan wird gekappt, zwei neue Cyan-Quellen brechen auf (Endbrett braucht mergers, beide müssen über einen Sammler zusammen)
//     "cut:A+C" Cyan wird gekappt, eine neue Cyan-Quelle und eine orange Quelle mit eigener Senke
//     "cut:A&B" (seit V2.87.0, Kapitel 42) Cyan und Violett werden im selben Augenblick gekappt; jeder Teil wie oben, also auch "cut:A+C&B"
//     "B"       Violett wächst nach wie in Akt IV
//   rebuild = Mindestzahl an Eingriffen je Phase, near = größter Abstand der neuen Quellen vom Stumpf (Vorgabe 4), fit = geprüfte Vorgängernetze,
//   moreWalls = höchstens so viele zusätzliche Hindernisse, budget = Obergrenze der Suchschritte
// Vorgehen: rückwärts vom eindeutigen Endbrett. Ein Stumpf wird zum alten Ort der Quelle, die beiden neuen verschwinden; unter den Lösungen
// dieses früheren Bretts wird ein Netz gewählt, das dem späteren nahe liegt. Vorwärts: Bestand je Phase und Eindeutigkeit.
// Level: Quelle mit until (Nummer der Phase, ab der sie weg ist), neue Quelle mit phase und from, Stumpf mit phase.
// Aufruf: node tools/cutgen.cjs '<spec>' von bis
const path = require('path'); global.window = global.window || global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('./layersolve.cjs'), { sig, minChanges } = require('./faultgen.cjs'), { count } = require('./graft.cjs'), { gen: stumpGen } = require('./stumpgen.cjs'), { gen: mergeGen } = require('./mergegen.cjs'), { generate } = require('./layergen.cjs');
const TYPES = ['straight', 'elbow', 'splitter', 'merger', 'cross', 'shaft'], D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const mergersOf = L => { const n = {}; for (const s of L.sources) n[s.id] = (n[s.id] || 0) + 1; return Object.values(n).reduce((a, k) => a + k - 1, 0); };

// loose:true – Endbrett ohne stumpgen: Stümpfe kommen auf freie Felder neben zwei Quellen ihrer Farbe, ihre Sperrzone muss nicht für die
// Eindeutigkeit nötig sein. Nur so finden sich Bretter mit zwei Schnitten in derselben Farbe (Finale von Kapitel 40).
function looseBoard(spec, seed) {
  const { stumps, budget, loose, ...b } = spec, g = b.mergers || b.reverse ? mergeGen(b, seed) : generate({ tries: 3, genLimit: budget, ...b, seed }); if (!g || !g.solution) return null;
  const L = { ...g.level, stumps: [] }, { cols, rows, layers } = L, K = o => (o.z * rows + o.y) * cols + o.x, S = toPlacements(L, g.solution, E.portsFor), res = E.simulateLayers(L, S); if (!res.ok) return null;
  const R = (s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)(seed * 48271 + 11), taken = new Set([...S.keys(), ...[...L.walls, ...L.sources, ...L.targets].map(K)]);
  const on = {}; res.routes.forEach((r, i) => { const s = on[r.id] = on[r.id] || new Set([K(L.sources[i])]); r.path.forEach(q => s.add(q.index)); });
  for (const id of stumps) { const src = L.sources.filter(s => s.id === id), c = [];
    for (let z = 0; z < layers; z++) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) { const o = { x, y, z }; if (taken.has(K(o)) || src.filter(s => Math.abs(s.x - x) + Math.abs(s.y - y) <= (spec.near || 4) && Math.abs(s.z - z) < 2).length < (spec.pairs || 2)) continue;
      if (![...E.stumpZones({ cols, rows, layers, stumps: [{ ...o, id }] }).keys()].some(k => on[id].has(k))) c.push(o); }
    if (!c.length) return null; const o = c[Math.floor(R() * c.length)]; taken.add(K(o)); L.stumps.push({ id, color: src[0].color, ...o }); }
  return { level: L, solution: g.solution };
}
function gen(spec, seed) {
  const { steps, rebuild = 3, near = 4, fit = 3, moreWalls = 3, ...base } = spec, lim = spec.budget || 60000, g = spec.loose ? looseBoard({ ...base, near }, seed) : stumpGen(base, seed); if (!g) return null;
  const LF = g.level, { cols, rows, layers } = LF, N = cols * rows, K = o => (o.z * rows + o.y) * cols + o.x, SF = toPlacements(LF, g.solution, E.portsFor);
  if (new Set([...SF.keys()].map(k => Math.floor(k / N))).size < layers) return null;
  const cF = count(SF), P = steps.length + 1; let chains = [{ L: [LF], nets: [SF], cost: 0 }];
  for (let k = P - 2; k >= 0; k--) {
    const next = [], parts = /^cut:/.test(steps[k]) ? steps[k].slice(4).split('&').map(p => p.split('+')) : null;
    for (const ch of chains) {
      const L0 = ch.L[0]; let opts = [L0];
      if (!parts) opts = [{ ...L0, sources: L0.sources.filter(s => s.id !== steps[k]), targets: L0.targets.filter(t => t.id !== steps[k]) }];
      else for (const [a, b] of parts) { const from = opts; opts = []; for (const L1 of from) { const of = id => L1.sources.filter(s => s.id === id), pairs = b ? of(a).flatMap(p => of(b).map(q => [p, q])) : of(a).flatMap((p, i) => of(a).slice(i + 1).map(q => [p, q])); // drei Quellen einer Farbe: jedes Paar kann aus der gekappten entstanden sein
        for (const pair of pairs) for (const c of L1.stumps) { if (c.id !== a || pair.some(q => Math.abs(q.x - c.x) + Math.abs(q.y - c.y) > near || Math.abs(q.z - c.z) > 1)) continue;
          for (let out = 0; out < 4; out++) { const x = c.x + D[out][0], y = c.y + D[out][1]; if (x < 0 || y < 0 || x >= cols || y >= rows) continue;
            opts.push({ ...L1, sources: [{ ...pair[0], x: c.x, y: c.y, z: c.z, out, pair }, ...L1.sources.filter(s => !pair.includes(s))], stumps: L1.stumps.filter(s => s !== c), targets: L1.targets.filter(t => !b || t.id !== b) }); } } } }
      const later = ch.L.flatMap(l => [...l.sources, ...l.targets, ...l.stumps]);
      for (const L of opts) {
        const own = new Set([...L.sources, ...L.targets, ...L.stumps].map(K)), late = later.map(K).filter(c => !own.has(c));
        const inv = { ...cF, straight: cF.straight + 2, elbow: cF.elbow + 2, shaft: cF.shaft + (cF.shaft ? 1 : 0), merger: mergersOf(L) };
        for (const q of solve({ ...L, inventory: inv }, 200, lim).sols) { if (!q) continue; const n = toPlacements(L, q, E.portsFor); if (late.some(c => n.has(c)) || (spec.minPieces && n.size < spec.minPieces)) continue;
          const T = count(n), c1 = count(ch.nets[0]), m = minChanges(n, ch.nets[0], Object.fromEntries(TYPES.map(t => [t, Math.max(T[t], c1[t])]))); if (m < rebuild) continue;
          next.push({ L: [L, ...ch.L], nets: [n, ...ch.nets], cost: ch.cost + m }); }
      }
    }
    chains = next.sort((a, b) => a.cost - b.cost).slice(0, fit * (k ? 3 : 1)); if (!chains.length) return null;
  }
  let best = null;
  for (const { L, nets } of chains) {
    const walls = [...LF.walls], keep = new Set([...nets.flatMap(n => [...n.keys()]), ...L.flatMap(l => [...l.sources, ...l.targets, ...l.stumps, ...(l.checkpoints || []), ...(l.valves || [])]).map(K), ...walls.map(K)]);
    let T = count(nets[0]), ok = true, nodes = 0; const Ts = nets.map(n => { const c = count(n); T = Object.fromEntries(TYPES.map(t => [t, Math.max(T[t], c[t])])); return T; });
    for (let k = 0; k < P && ok; k++) for (;;) {
      const l = { ...L[k], walls, inventory: Ts[k] }, q = solve(l, 2, 5 * lim); if (q.cut || !q.count) { ok = false; break; } if (k) nodes = Math.max(nodes, q.nodes); if (q.count === 1) break;
      const alt = q.sols.map(s => toPlacements(l, s, E.portsFor)).find(m => m.size !== nets[k].size || [...m].some(([c, p]) => sig(nets[k].get(c)) !== sig(p))), cell = alt && [...alt.keys()].find(c => !keep.has(c));
      if (cell === undefined || walls.length - LF.walls.length >= moreWalls) { ok = false; break; }
      walls.push({ x: cell % cols, y: Math.floor(cell % N / cols), z: Math.floor(cell / N) }); keep.add(cell);
    }
    if (!ok || (best && nodes <= best.nodes)) continue;
    const mc = nets.map((n, k) => k ? minChanges(nets[k - 1], n, Ts[k]) : 0); if (mc.slice(1).some(m => m < rebuild)) continue;
    if (L.some((l, k) => !E.simulateLayers({ ...l, walls, inventory: Ts[k] }, nets[k]).ok || (k && E.simulateLayers({ ...l, walls, inventory: Ts[k] }, nets[k - 1]).ok))) continue;
    // Zusammenführen: jede Quelle, Senke und jeder Stumpf einmal, mit der Phase, ab der er da ist bzw. verschwindet
    const at = (list, o) => list.findIndex(l => l.some(q => K(q) === K(o) && q.id === o.id)), sources = [], targets = [], stumps = [], has = (a, o) => a.some(q => K(q) === K(o) && q.id === o.id);
    L.forEach((l, k) => { for (const { pair, ...s } of l.sources) if (!has(sources, s)) { const gone = L.findIndex((m, j) => j > k && !has(m.sources, s)), old = k && L[k - 1].sources.find(q => q.pair && q.pair.some(r => K(r) === K(s)));
        sources.push({ ...s, ...(k ? { phase: k } : {}), ...(gone > 0 ? { until: gone } : {}), ...(old ? { from: { x: old.x, y: old.y, z: old.z } } : {}) }); }
      for (const t of l.targets) if (!has(targets, t)) targets.push({ ...t, ...(k ? { phase: k } : {}) });
      for (const t of l.stumps) if (!has(stumps, t)) stumps.push({ ...t, ...(k ? { phase: k } : {}) }); });
    const clean = inv => Object.fromEntries(TYPES.filter(t => inv[t] > 0).map(t => [t, inv[t]]));
    const ids = k => !k ? [...new Set(L[0].targets.map(t => t.id))] : steps[k - 1].startsWith('cut') ? steps[k - 1].slice(4).split(/[+&]/) : [steps[k - 1]];
    const phases = nets.map((n, k) => ({ ids: ids(k), ...(k && steps[k - 1].startsWith('cut') ? { cut: true } : {}), inventory: clean(Ts[k]), ...(k ? { minChanges: mc[k] } : {}) }));
    best = { level: { cols, rows, layers, sources, targets, walls, stumps, ...(LF.checkpoints && LF.checkpoints.length ? { checkpoints: LF.checkpoints } : {}), ...(LF.valves && LF.valves.length ? { valves: LF.valves } : {}), phases }, nets, nodes, boards: L.map((l, k) => ({ ...l, sources: l.sources.map(({ pair, ...s }) => s), walls, inventory: Ts[k] })) };
  }
  return best;
}
module.exports = { gen };
if (require.main === module) { const spec = JSON.parse(process.argv[2]);
  for (let s = +process.argv[3]; s <= +process.argv[4]; s++) { const g = gen(spec, s); if (g) console.log(JSON.stringify({ seed: s, mc: g.level.phases.map(p => p.minChanges || 0), nodes: g.nodes, size: g.nets.map(n => n.size), walls: g.level.walls.length, stumps: g.level.stumps.length, inv: g.level.phases[g.level.phases.length - 1].inventory })); }
  console.log('ENDE'); }
