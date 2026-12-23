// V2.24.0/V2.25.0: Prototyp Ebenen (Schachtregel A) – jedes Level ist lösbar und eindeutig (Lösungszähler mit Schächten).
const assert = require('assert');
const { solve, protoLevels, toPlacements } = require('../tools/layersolve.cjs');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const L = protoLevels();
assert.strictEqual(L.length, 4, 'vier Prototyp-Level');
assert.ok(L.some(l => l.layers === 3), 'ein Level mit drei Ebenen');
// V2.63.0: Bauteil-Limit auf Etagen – fehlt ein Teil im Bestand, meldet die Engine es bei jedem Bauteil
L.forEach((l, i) => { const sol = solve({ ...l, inventory: { straight: 0, elbow: 0, shaft: 0, ...l.inventory } }).sols[0];
  for (const t of Object.keys(l.inventory).filter(k => l.inventory[k] > 0)) {
    const r = E.simulateLayers({ ...l, inventory: { ...l.inventory, [t]: l.inventory[t] - 1 } }, toPlacements(l, sol, E.portsFor));
    assert.ok(!r.ok && /Bauteil-Limit/.test(r.errors.join()), `Ebenen ${i + 1}: Limit für ${t}`); } });
L.forEach((l, i) => {
  const r = solve({ ...l, inventory: { straight: 0, elbow: 0, shaft: 0, ...l.inventory } });
  assert.strictEqual(r.count, 1, `Ebenen ${i + 1}: genau eine Lösung (gefunden ${r.count})`);
  assert.ok(l.cols <= 8 && l.rows <= 8 && l.layers <= 4, `Ebenen ${i + 1}: Größe im Rahmen`);
  const sim = E.simulateLayers(l, toPlacements(l, r.sols[0], E.portsFor));
  assert.ok(sim.ok, `Ebenen ${i + 1}: Solver-Lösung besteht die Engine (${JSON.stringify(sim.errors.concat(sim.routes.map(x => x.reason)))})`);
  const inv = { straight: 0, elbow: 0, shaft: 0, ...l.inventory }, used = { straight: 0, elbow: 0, shaft: 0 };
  for (const p of toPlacements(l, r.sols[0], E.portsFor).values()) used[p.type] += p.type === 'shaft' ? 0.5 : 1;
  assert.deepStrictEqual(used, inv, `Ebenen ${i + 1}: Inventar entspricht genau der Lösung`);
  assert.ok(l.hints.length === 3 && l.hints.every(h => !/\d/.test(h)), `Ebenen ${i + 1}: drei Hinweise ohne Koordinaten`);
});
// Schachtregel A: Anschluss des Austrittsendes bestimmt die Richtung; falscher Anschluss am Eintrittsende wird gemeldet.
{ const l = { cols: 3, rows: 1, layers: 2, sources: [{ id: 'A', x: 0, y: 0, z: 0, out: 1 }], targets: [{ id: 'A', x: 2, y: 0, z: 1, entry: 3 }], walls: [{ x: 2, y: 0, z: 0 }, { x: 0, y: 0, z: 1 }], inventory: { shaft: 1 } };
  const m = (r1, r2) => new Map([[1, { type: 'shaft', rotation: r1, link: 4 }], [4, { type: 'shaft', rotation: r2, link: 1 }]]);
  assert.ok(E.simulateLayers(l, m(2, 0)).ok, 'Schacht hinauf und nach Osten');
  assert.ok(!E.simulateLayers(l, m(2, 1)).ok, 'Austritt nach Süden verlässt das Feld');
  assert.match(E.simulateLayers(l, m(0, 0)).routes[0].reason, /Schacht zeigt nicht/, 'Eintrittsende falsch gedreht');
  assert.match(E.simulateLayers(l, new Map([[1, { type: 'shaft', rotation: 2, link: 4 }]])).errors.join(), /Gegenstück/, 'halber Schacht'); }
// V2.28.0: Kreuzung auf Etagen – zwei getrennte Durchgänge, je eine Leitung
{ const { solve, toPlacements } = require('../tools/layersolve.cjs');
  const l = { cols: 3, rows: 3, layers: 1, walls: [], inventory: { cross: 1, straight: 1 },
    sources: [{ id: 'A', x: 0, y: 1, z: 0, out: 1 }, { id: 'B', x: 1, y: 0, z: 0, out: 2 }],
    targets: [{ id: 'A', x: 2, y: 1, z: 0, entry: 3 }, { id: 'B', x: 1, y: 2, z: 0, entry: 0 }] };
  assert.ok(E.simulateLayers(l, new Map([[4, { type: 'cross', rotation: 0 }]])).ok, 'Kreuzung: beide Farben passieren getrennt');
  assert.ok(!E.simulateLayers(l, new Map([[4, { type: 'straight', rotation: 0 }]])).ok, 'Gerade statt Kreuzung: zweite Farbe blockiert');
  const r = solve({ ...l, inventory: { straight: 0, elbow: 0, shaft: 0, cross: 1 } });
  assert.strictEqual(r.count, 1, 'Solver: genau eine Lösung mit Kreuzung');
  assert.ok(E.simulateLayers(l, toPlacements(l, r.sols[0], E.portsFor)).ok, 'Solver-Lösung mit Kreuzung von der Engine bestätigt');
  const res = E.simulateLayers(l, new Map([[4, { type: 'cross', rotation: 0 }]]));
  assert.deepStrictEqual(res.routes.map(x => x.path.find(p => p.type === 'cross').axis), [1, 0], 'Durchgang je Farbe (West–Ost, Nord–Süd)'); }
console.log('PASS V2.28.0: Kreuzung auf Etagen (Engine und Solver).');
// V2.29.0: Ventil und Messpunkt auf Etagen
{ const { solve, toPlacements } = require('../tools/layersolve.cjs');
  const base = { cols: 4, rows: 2, layers: 1, walls: [], sources: [{ id: 'A', x: 0, y: 0, z: 0, out: 1 }], targets: [{ id: 'A', x: 3, y: 0, z: 0, entry: 3 }] };
  const lv = { ...base, valves: [{ id: 'A', x: 2, y: 0, z: 0, dir: 1 }], inventory: { straight: 1, elbow: 4, shaft: 0 } };
  assert.ok(E.simulateLayers(lv, new Map([[1, { type: 'straight', rotation: 0 }]])).ok, 'Ventil in Pfeilrichtung passierbar');
  assert.match(E.simulateLayers({ ...lv, valves: [{ id: 'A', x: 2, y: 0, z: 0, dir: 3 }] }, new Map([[1, { type: 'straight', rotation: 0 }]])).routes[0].reason, /Pfeilrichtung/, 'Ventil gegen den Pfeil gesperrt');
  assert.match(E.simulateLayers({ ...lv, valves: [{ id: 'B', x: 2, y: 0, z: 0, dir: 1 }] }, new Map([[1, { type: 'straight', rotation: 0 }]])).routes[0].reason, /sperrt/, 'Ventil fremder Farbe gesperrt');
  const r = solve({ ...lv }); assert.strictEqual(r.count, 1, 'Solver: Ventil');
  assert.ok(E.simulateLayers(lv, toPlacements(lv, r.sols[0], E.portsFor)).ok, 'Solver-Lösung mit Ventil bestätigt');
  const lc = { ...base, checkpoints: [{ id: 'A', x: 1, y: 1, z: 0 }], inventory: { straight: 2, elbow: 4, shaft: 0 } };
  assert.match(E.simulateLayers(lc, new Map([[1, { type: 'straight', rotation: 0 }], [2, { type: 'straight', rotation: 0 }]])).routes[0].reason, /Messpunkt/, 'Messpunkt ausgelassen');
  const rc = solve(lc); assert.strictEqual(rc.count, 1, 'Solver: Messpunkt erzwingt den Umweg');
  assert.ok(E.simulateLayers(lc, toPlacements(lc, rc.sols[0], E.portsFor)).ok, 'Solver-Lösung mit Messpunkt bestätigt'); }
console.log('PASS V2.29.0: Ventil und Messpunkt auf Etagen (Engine und Solver).');
// V2.31.0: vier Schachtenden übereinander (zwei Schächte einer Spalte) werden von unten nach oben paarweise verbunden
{ const { toPlacements } = require('../tools/layersolve.cjs');
  const L = { cols: 1, rows: 1, layers: 4 }, pm = toPlacements(L, '0:H0A 1:H0A 2:H0B 3:H0B', E.portsFor);
  assert.deepStrictEqual([0, 1, 2, 3].map(k => pm.get(k).link), [1, 0, 3, 2], 'Schachtpaare je Spalte');
  const { generate } = require('../tools/layergen.cjs');
  const g = generate({ cols: 4, rows: 4, layers: 4, colors: ['A', 'B'], shafts: [2, 3], splitters: [1, 1], valves: [1, 1], len: [4, 6], seed: 31, tries: 60 });
  assert.ok(g && g.count === 1 && E.simulateLayers(g.level, toPlacements(g.level, g.solution, E.portsFor)).ok, 'gestapelte Schächte: Engine bestätigt die Solver-Lösung'); }
console.log('PASS V2.31.0: Zwei Schächte übereinander in einer Spalte (Zuordnung der Enden).');
console.log('PASS V2.25.0: Prototyp Ebenen – 4 Level (eines mit 3 Ebenen), je genau eine Lösung, Engine bestätigt; Schachtregel A.');
