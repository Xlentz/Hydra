// Einsetzen von Umspannern und Rohrposten in ein fertiges Leitungsbrett aus tools/layergen.cjs. Hilfswerkzeug, nicht Teil des Builds.
// Bis V2.71.0 Teil von tools/phasegen.cjs; seit V2.72.0 (Kapitel 29) auch für Neubauten und Störfälle: graft(spec).
//   spec = layergen-Spec plus trafo:{"A":["A"]} oder {"A":["A","B"]}, posts:["A"], decoys, tubeDecoys, minWalls, budget
// Suche:    node tools/graft.cjs '<spec>' von bis
const { generate } = require('./layergen.cjs');
const { solve, toPlacements } = require('./layersolve.cjs');
global.window = global.window || global; require('../src/engine.js'); const E = window.HydraEngine;
const TYPES = ['straight', 'elbow', 'splitter', 'merger', 'cross', 'shaft'];
const count = map => { const c = Object.fromEntries(TYPES.map(t => [t, 0])); for (const p of map.values()) c[p.type] += p.type === 'shaft' ? 0.5 : 1; return c; };
const bestand = map => { const { merger, ...c } = count(map); return merger ? { ...c, merger } : c; }; // V2.78.0: „0 Sammler“ nicht ins Level schreiben, sonst ändern sich veröffentlichte Kapitel

// V2.71.0: Umspanner einsetzen (Kapitel 28). layergen baut die Leitungen, spec.trafo macht aus einzelnen davon Werksleitungen:
//   {"A":["A"]}      Die Quelle von Cyan wird zur Werksquelle, ein Rohr vor dem ersten Splitter zum Umspanner für Cyan.
//   {"A":["A","B"]}  Cyan hat einen Splitter: Auf jedem Ast wird ein Rohr zum Umspanner, der zweite Ast heißt danach Violett.
// Messpunkte und Ventile vor dem Umspanner gelten für Werksstrom. Danach kommen Hindernisse dazu, bis wieder genau eine Lösung bleibt.
const COLS = { A: '#19e5ff', B: '#b28aff', C: '#ffbd59' };
function graftTrafos(r, spec) {
  let st = ((spec.seed + 77) * 2654435761) >>> 0 || 1; const R = () => { st ^= st << 13; st >>>= 0; st ^= st >> 17; st ^= st << 5; st >>>= 0; return st / 4294967296; };
  const pick = a => a[Math.floor(R() * a.length)], cp = l => (l || []).map(o => ({ ...o })), g = r.level, lim = spec.budget || Infinity;
  const L = { ...g, sources: cp(g.sources), targets: cp(g.targets), walls: cp(g.walls), valves: cp(g.valves), checkpoints: cp(g.checkpoints), trafos: [] };
  const idx = o => (o.z * L.rows + o.y) * L.cols + o.x, map = toPlacements(g, r.solution, E.portsFor);
  const at = list => new Map(list.map(o => [idx(o), o])), cps = at(L.checkpoints), vls = at(L.valves), tgs = at(L.targets), N = L.cols * L.rows;
  for (const [id, names] of Object.entries(spec.trafo)) {
    const s = L.sources.find(o => o.id === id), segs = [[]], ends = []; let bad = !s;
    const walk = (x, y, z, out, seg) => { // Leitung vom Generator verfolgen, Abschnitt 0 = vor dem Splitter
      for (;;) { x += [0, 1, 0, -1][out]; y += [-1, 0, 1, 0][out]; const k = idx({ x, y, z }), q = map.get(k);
        if (tgs.has(k)) { ends.push([seg, tgs.get(k)]); return; }
        const entry = (out + 2) % 4; if (vls.has(k)) { segs[seg].push({ k, x, y, z, valve: true }); continue; }
        if (!q) { bad = true; return; }
        if (q.type === 'cross') continue;
        if (q.type === 'shaft') { const o = map.get(q.link); z = Math.floor(q.link / N); out = E.shaftPort(o); continue; }
        if (q.type === 'splitter') { const [a, b] = E.splitterDirections(q).outputs, n = segs.length; segs.push([], []); walk(x, y, z, a, n); walk(x, y, z, b, n + 1); return; }
        out = E.portsFor(q).find(d => d !== entry); segs[seg].push({ k, x, y, z, in: entry, out }); }
    };
    if (!bad) walk(s.x, s.y, s.z, s.out, 0);
    if (bad || (names.length === 2 && segs.length !== 3)) return null;
    Object.assign(s, { id: 'W', color: '#c8ff3d', raw: true });
    const relabel = (list, to) => { for (const q of list) for (const o of [cps.get(q.k), vls.get(q.k)]) if (o) Object.assign(o, { id: to, color: to === 'W' ? '#c8ff3d' : COLS[to] }); };
    if (names.length === 2) relabel(segs[0], 'W');
    for (const [n, name] of names.entries()) {
      const seg = segs[names.length === 2 ? n + 1 : 0], cand = seg.map((q, i) => [q, i]).filter(([q, i]) => !q.valve && !cps.has(q.k) && (i > 0 || names.length === 2)); if (!cand.length) return null;
      const [q, i] = pick(cand); map.delete(q.k); L.trafos.push({ id: name, color: COLS[name], x: q.x, y: q.y, z: q.z, in: q.in, out: q.out });
      relabel(seg.slice(0, i), 'W'); relabel(seg.slice(i + 1), name);
      if (n) for (const [e, t] of ends) if (e === 2) Object.assign(t, { id: name, color: COLS[name] });
    }
  }
  const free = () => { const b = new Set([...L.walls, ...L.sources, ...L.targets, ...L.valves, ...L.checkpoints, ...L.trafos].map(idx).concat([...map.keys()])), out = []; for (let k = 0; k < N * L.layers; k++) if (!b.has(k)) out.push({ x: k % L.cols, y: Math.floor(k % N / L.cols), z: Math.floor(k / N) }); return out; };
  for (let n = 0; n < (spec.decoys || 0); n++) { const o = pick(free()), t = pick(L.trafos), d = pick([0, 1, 2, 3]); if (!o) return null; L.trafos.push({ id: t.id, color: t.color, ...o, in: d, out: (d + 1 + Math.floor(R() * 3)) % 4 }); }
  if (L.trafos.some(t => [t.in, t.out].some(d => { const x = t.x + [0, 1, 0, -1][d], y = t.y + [-1, 0, 1, 0][d]; return x < 0 || y < 0 || x >= L.cols || y >= L.rows; }))) return null;
  L.inventory = bestand(map); if (!E.simulateLayers(L, map).ok) return null;
  const order = free().map(f => [R(), f]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  let q = solve(L, 2, lim); while (q.count > 1 && !q.cut && order.length) { L.walls.push(order.pop()); q = solve(L, 2, lim); }
  if (q.cut || q.count !== 1) return null;
  for (let i = L.walls.length - 1; i >= 0; i--) { const w = L.walls.splice(i, 1)[0], t = solve(L, 2, lim); if (t.cut || t.count !== 1) L.walls.splice(i, 0, w); }
  if (spec.minWalls) { const f = free(); while (L.walls.length < spec.minWalls && f.length) L.walls.push(f.splice(Math.floor(R() * f.length), 1)[0]); }
  const full = solve(L, 3); return full.count === 1 ? { level: L, solution: full.sols[0], count: 1, nodes: full.nodes } : null;
}

// Rohrpost einsetzen: Zwei Rohre (Gerade/Bogen) auf demselben Leitungsstück werden zu Stationen, die Teile dazwischen entfallen.
// Danach kommen Hindernisse dazu, bis wieder genau eine Lösung bleibt. Zufall aus dem Seed, damit wiederholbar.
function graftTubes(r, spec) {
  let st = (spec.seed * 2654435761) >>> 0 || 1; const R = () => { st ^= st << 13; st >>>= 0; st ^= st >> 17; st ^= st << 5; st >>>= 0; return st / 4294967296; };
  const pick = a => a[Math.floor(R() * a.length)], big = { straight: 99, elbow: 99, splitter: 99, merger: 99, cross: 99, shaft: 99 }, lim = spec.budget && spec.trafo ? spec.budget : Infinity;
  const L = { ...r.level, walls: [...r.level.walls], tubes: [] }, idx = o => (o.z * L.rows + o.y) * L.cols + o.x;
  const map = toPlacements(L, r.solution, E.portsFor), minGap = spec.minGap || 3;
  const add = (a, b) => L.tubes.push({ id: 'R' + (L.tubes.length + 1), a, b });
  for (const id of spec.posts) {
    const res = E.simulateLayers({ ...L, inventory: big }, map); if (!res.ok) return null;
    const special = new Set((L.checkpoints || []).map(idx)), runs = [[]];
    const route = res.routes.find(x => x.id === id) || res.routes.find(x => x.path.some(q => q.kind === 'trafo' && q.id === id)); if (!route) return null; // Farbe aus einem Umspanner: die Werksleitung dorthin
    for (const q of route.path) {
      const plain = q.kind === 'pipe' && (q.type === 'straight' || q.type === 'elbow') && !special.has(q.index);
      if (plain || q.kind === 'shaft' || q.kind === 'shaft-exit') runs[runs.length - 1].push(q); else runs.push([]);
    }
    const cand = [];
    for (const run of runs) for (let i = 0; i < run.length; i++) for (let j = i + minGap - 1; j < run.length; j++)
      if (run[i].kind === 'pipe' && run[j].kind === 'pipe') cand.push([run, i, j]);
    if (!cand.length) return null;
    const [run, i, j] = pick(cand), pos = q => ({ x: q.x, y: q.y, z: q.z });
    for (let k = i; k <= j; k++) map.delete(run[k].index);
    add({ ...pos(run[i]), dir: run[i].entry }, { ...pos(run[j]), dir: run[j].exit });
  }
  const busy = () => new Set([...L.walls, ...L.sources, ...L.targets, ...(L.valves || []), ...(L.checkpoints || []), ...L.tubes.flatMap(t => [t.a, t.b]), ...(L.trafos || [])].map(idx).concat([...map.keys()]));
  const free = () => { const b = busy(), out = []; for (let z = 0; z < L.layers; z++) for (let y = 0; y < L.rows; y++) for (let x = 0; x < L.cols; x++) if (!b.has(idx({ x, y, z }))) out.push({ x, y, z }); return out; };
  const openDirs = o => [0, 1, 2, 3].filter(d => { const x = o.x + [0, 1, 0, -1][d], y = o.y + [-1, 0, 1, 0][d]; return x >= 0 && y >= 0 && x < L.cols && y < L.rows; });
  for (let n = 0; n < ((spec.trafo ? spec.tubeDecoys : spec.decoys) || 0); n++) { // mit Umspannern zählt decoys die Umspanner, tubeDecoys die Rohrposten
    const f = free(), a = f.length && pick(f), far = a ? f.filter(o => Math.abs(o.x - a.x) + Math.abs(o.y - a.y) + Math.abs(o.z - a.z) >= 3) : [];
    if (!far.length) return null; const b = pick(far); add({ ...a, dir: pick(openDirs(a)) }, { ...b, dir: pick(openDirs(b)) });
  }
  L.inventory = bestand(map); if (!E.simulateLayers(L, map).ok) return null;
  const order = free().map(f => [R(), f]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  let q = solve(L, 2, lim); while (q.count > 1 && !q.cut && order.length) { L.walls.push(order.pop()); q = solve(L, 2, lim); }
  if (q.cut || q.count !== 1) return null;
  for (let i = L.walls.length - 1; i >= 0; i--) { const w = L.walls.splice(i, 1)[0], t = solve(L, 2, lim); if (t.cut || t.count !== 1) L.walls.splice(i, 0, w); }
  // spec.minWalls: Mindestzahl an Hindernissen (Logbuch-Einträge brauchen eine Wand)
  if (spec.minWalls) { const f = free(); while (L.walls.length < spec.minWalls && f.length) L.walls.push(f.splice(Math.floor(R() * f.length), 1)[0]); }
  const full = solve(L, 5); return { level: L, solution: full.sols[0], count: full.count, nodes: full.nodes };
}

function graft(spec) {
  let r = generate(spec); if (!r || r.count !== 1) return null;
  if (spec.trafo) { r = graftTrafos(r, spec); if (!r) return null; }
  if (spec.posts) { r = graftTubes(r, spec); if (!r || r.count !== 1) return null; }
  const L = r.level, N = L.cols * L.rows, res = E.simulateLayers(L, toPlacements(L, r.solution, E.portsFor));
  if (!res.ok || new Set(res.routes.flatMap(x => x.path.map(q => Math.floor(q.index / N)))).size < L.layers) return null; // jede Etage wird gebraucht
  return { ...r, tubeUse: res.routes.map(x => x.id + ':' + ([...new Set(x.path.filter(q => q.kind === 'tube').map(q => q.tube))].join('+') || '-')).join(' ') };
}
module.exports = { count, graftTrafos, graftTubes, graft };

if (require.main === module) {
  const spec = JSON.parse(process.argv[2]);
  for (let seed = +process.argv[3]; seed <= +process.argv[4]; seed++) {
    let g = null; try { g = graft({ ...spec, seed }); } catch (e) { console.log(seed, 'Fehler', e.message); continue; }
    if (g) console.log(JSON.stringify({ seed, nodes: g.nodes, walls: g.level.walls.length, inv: g.level.inventory, tubes: g.tubeUse }));
  }
  console.log('ENDE');
}
