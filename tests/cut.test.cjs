// Phasen mit gekappter Quelle (seit V2.85.0, Kapitel 40): Engine.phaseHas/phaseStumps/phaseBoard und Generator tools/cutgen.cjs.
'use strict';
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs'), { gen } = require('../tools/cutgen.cjs');
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS: ' : 'FAIL: ') + msg); if (!ok) fails++; };
const s = r => ({ id: 'A', color: '#19e5ff', z: 0, ...r });
const m = { cols: 5, rows: 3, layers: 1, sources: [s({ x: 0, y: 1, out: 1, until: 1 }), s({ x: 1, y: 2, out: 1, phase: 1, from: { x: 0, y: 1, z: 0 } })], targets: [s({ x: 4, y: 1, entry: 3 })], walls: [],
  stumps: [s({ x: 0, y: 1, phase: 1 })], phases: [{ ids: ['A'], inventory: { straight: 3 } }, { ids: ['A'], cut: true, inventory: { straight: 3, elbow: 2 }, minChanges: 1 }] };
const b0 = E.phaseBoard(m, 0), b1 = E.phaseBoard(m, 1);
check(b0.sources.length === 1 && b0.sources[0].x === 0 && !(b0.stumps || []).length, 'vor dem Schnitt: alte Quelle, kein Stumpf');
check(b1.sources.length === 1 && b1.sources[0].x === 1 && b1.stumps.length === 1, 'nach dem Schnitt: alte Quelle weg, neue Quelle und Stumpf da');
check(E.phaseHas(m, 0, m.sources[0]) && !E.phaseHas(m, 1, m.sources[0]) && !E.phaseHas(m, 0, m.sources[1]) && E.phaseNew(m, 1, m.sources[1]), 'phaseHas und phaseNew beachten until und phase');
check(b0.targets.length === 1 && b1.targets.length === 1 && !E.phaseNew(m, 1, m.targets[0]), 'die Senke bleibt und gilt nicht als neu');
const line = new Map([6, 7, 8].map(k => [k, { type: 'straight', rotation: 0 }]));
check(E.simulateLayers({ ...b0, inventory: m.phases[0].inventory }, line).ok, 'vor dem Schnitt fließt Strom am späteren Stumpf vorbei');
check(!E.simulateLayers({ ...b1, inventory: m.phases[1].inventory }, line).ok, 'nach dem Schnitt gilt die Sperrzone');
// Generator: drei Bauarten, jede Phase eindeutig, alte Quelle sitzt auf dem Platz des Stumpfs
const REV = { cols: 5, rows: 4, layers: 2, colors: ['A', 'B'], splitters: [1, 1], only: ['A'], shafts: [1, 1], len: [4, 9], tries: 3, genLimit: 60000 };
for (const [name, spec, seed, cuts] of [
  ['zwei Farben aus einer', require('../tools/story-src/kapitel-40.json').missions.find(q => q.id === 'VD1').spec, null, 1],
  ['zwei Schnitte in derselben Farbe', require('../tools/story-src/kapitel-40.json').missions.find(q => q.id === 'VD5').spec, null, 2],
  ['mehrere Etagen mit zweiter Farbe', { reverse: REV, loose: true, stumps: ['A'], steps: ['cut:A'], rebuild: 4, minPieces: 6, budget: 150000 }, 858, 1],
  ['zwei Farben im selben Augenblick', require('../tools/story-src/kapitel-42.json').missions.find(q => q.id === 'VF3').spec, null, 2]]) {
  const { seed: sd, ...q } = spec, g = gen(q, seed || sd); if (!g) { check(false, name + ': kein Brett'); continue; }
  const L = g.level, one = L.phases.every((ph, p) => { const b = { ...E.phaseBoard(L, p), inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...ph.inventory } }, r = solve(b, 3); return r.count === 1 && E.simulateLayers(b, toPlacements(b, r.sols[0], E.portsFor)).ok; });
  const old = L.sources.filter(x => x.until);
  check(one && new Set(old.map(x => x.until)).size === L.phases.filter(p => p.cut).length && old.length === cuts && old.every(x => L.stumps.some(t => t.phase === x.until && t.id === x.id && t.x === x.x && t.y === x.y && t.z === x.z)), `${name}: ${L.phases.length} Phasen eindeutig, Stumpf am alten Platz`);
  check(L.sources.filter(x => x.from).length === 2 * cuts, `${name}: je Schnitt zwei neue Quellen`);
}
if (fails) { console.log(`FEHLER: ${fails}`); process.exit(1); } console.log('PASS V2.85.0/V2.87.0: Phasen mit gekappter Quelle, auch zwei zugleich.');
