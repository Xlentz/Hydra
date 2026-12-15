// V2.24.0/V2.25.0: Prototyp Ebenen (Schachtregel A) – jedes Level ist lösbar und eindeutig (Lösungszähler mit Schächten).
const assert = require('assert');
const { solve, protoLevels, toPlacements } = require('../tools/layersolve.cjs');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const L = protoLevels();
assert.strictEqual(L.length, 4, 'vier Prototyp-Level');
assert.ok(L.some(l => l.layers === 3), 'ein Level mit drei Ebenen');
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
console.log('PASS V2.25.0: Prototyp Ebenen – 4 Level (eines mit 3 Ebenen), je genau eine Lösung, Engine bestätigt; Schachtregel A.');
