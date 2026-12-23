// V2.19.0: Kreuzung und Messpunkt (Spiellogik)
const assert = require('node:assert/strict');
require('../src/engine.js');
const E = globalThis.HydraEngine;
const C = '#19e5ff', V = '#b28aff';
const at = (lv, arr) => new Map(arr.map(([x, y, type, rotation = 0]) => [E.indexOf(x, y, lv.cols), { type, rotation }]));

// Kreuzung: zwei Farben kreuzen sich auf einem Feld
const cross = { cols: 5, rows: 5, inventory: { straight: 4, cross: 1 }, walls: [],
  sources: [{ x: 0, y: 2, out: 1, id: 'A', color: C }, { x: 2, y: 0, out: 2, id: 'B', color: V }],
  targets: [{ x: 4, y: 2, entry: 3, id: 'A', color: C }, { x: 2, y: 4, entry: 0, id: 'B', color: V }] };
assert.equal(E.validateLevel(cross).valid, true);
const ok = E.simulate(cross, at(cross, [[1, 2, 'straight'], [3, 2, 'straight'], [2, 1, 'straight', 1], [2, 3, 'straight', 1], [2, 2, 'cross', 3]]));
assert.equal(ok.ok, true, ok.errors.join(' | '));
assert.deepEqual(ok.routes.map(r => r.path.find(g => g.type === 'cross').axis), [1, 0], 'A waagerecht, B senkrecht');
// Gerade statt Kreuzung: B kommt nicht durch
const noCross = E.simulate({ ...cross, inventory: { straight: 5 } }, at(cross, [[1, 2, 'straight'], [3, 2, 'straight'], [2, 1, 'straight', 1], [2, 3, 'straight', 1], [2, 2, 'straight']]));
assert.equal(noCross.ok, false);
// Dieselbe Leitung darf eine Kreuzung in beiden Richtungen durchlaufen (Schleife über die Brücke)
const loop = { cols: 4, rows: 4, inventory: { straight: 2, elbow: 4, cross: 1 }, walls: [],
  sources: [{ x: 0, y: 1, out: 1, id: 'A', color: C }], targets: [{ x: 1, y: 3, entry: 0, id: 'A', color: C }] };
// A: (1,1) Kreuzung waagerecht -> (2,1) Bogen nach oben? Weg: (1,1)x -> (2,1) Bogen W->N -> (2,0) Bogen S->W -> (1,0) Bogen O->S -> (1,1)x senkrecht -> (1,2) Gerade -> Senke (1,3)
const loopRun = E.simulate(loop, at(loop, [[1, 1, 'cross'], [2, 1, 'elbow', 3], [2, 0, 'elbow', 2], [1, 0, 'elbow', 1], [1, 2, 'straight', 1]]));
assert.equal(loopRun.ok, true, 'Leitung kreuzt sich selbst: ' + loopRun.errors.join(' | '));
console.log('PASS Kreuzung: zwei Farben, Gerade ersetzt sie nicht, Selbstkreuzung erlaubt.');

// Messpunkt: Leitung muss durch das markierte Feld
const cp = { cols: 5, rows: 3, inventory: { straight: 6, elbow: 4 }, walls: [],
  sources: [{ x: 0, y: 0, out: 1, id: 'A', color: C }], targets: [{ x: 4, y: 0, entry: 3, id: 'A', color: C }],
  checkpoints: [{ x: 2, y: 2, id: 'A' }] };
assert.equal(E.validateLevel(cp).valid, true);
const direct = E.simulate(cp, at(cp, [[1, 0, 'straight'], [2, 0, 'straight'], [3, 0, 'straight']]));
assert.equal(direct.ok, false); assert.match(direct.errors.join(' '), /Messpunkt/);
const around = E.simulate(cp, at(cp, [[1, 0, 'elbow', 2], [1, 1, 'straight', 1], [1, 2, 'elbow', 0], [2, 2, 'straight'], [3, 2, 'elbow', 3], [3, 1, 'straight', 1], [3, 0, 'elbow', 1]]));
assert.equal(around.ok, true, around.errors.join(' | '));
assert.equal(E.validateLevel({ ...cp, checkpoints: [{ x: 2, y: 2, id: 'Z' }] }).valid, false, 'Messpunkt mit unbekannter Farbe');
assert.equal(E.validateLevel({ ...cp, checkpoints: [{ x: 0, y: 0, id: 'A' }] }).valid, false, 'Messpunkt auf belegtem Feld');
console.log('PASS Messpunkt: Pflichtfeld geprüft, Umweg gelöst, ungültige Messpunkte abgelehnt.');

// V2.22.0 Ventil: festes Feld, nur die Leitung seiner Kennung, nur in Pfeilrichtung
const vl = { cols: 5, rows: 3, inventory: { straight: 2 }, walls: [],
  sources: [{ x: 0, y: 0, out: 1, id: 'A', color: C }], targets: [{ x: 4, y: 0, entry: 3, id: 'A', color: C }],
  valves: [{ x: 2, y: 0, id: 'A', dir: 1 }] };
assert.equal(E.validateLevel(vl).valid, true);
const through = E.simulate(vl, at(vl, [[1, 0, 'straight'], [3, 0, 'straight']]));
assert.equal(through.ok, true, through.errors.join(' | '));
assert.ok(through.routes[0].path.some(g => g.type === 'valve'), 'Ventil liegt im Weg');
const reverse = E.simulate({ ...vl, valves: [{ x: 2, y: 0, id: 'A', dir: 3 }] }, at(vl, [[1, 0, 'straight'], [3, 0, 'straight']]));
assert.equal(reverse.ok, false); assert.match(reverse.errors.join(' '), /Pfeilrichtung/);
const two = { ...vl, sources: [...vl.sources, { x: 0, y: 2, out: 1, id: 'B', color: V }], targets: [...vl.targets, { x: 4, y: 2, entry: 3, id: 'B', color: V }],
  inventory: { straight: 6, elbow: 2 }, valves: [{ x: 2, y: 0, id: 'B', dir: 1 }] };
const blockedRun = E.simulate(two, at(two, [[1, 0, 'straight'], [3, 0, 'straight'], [1, 2, 'straight'], [2, 2, 'straight'], [3, 2, 'straight']]));
assert.equal(blockedRun.ok, false); assert.match(blockedRun.errors.join(' '), /sperrt Leitung A/);
assert.equal(E.validateLevel({ ...vl, valves: [{ x: 2, y: 0, id: 'Z', dir: 1 }] }).valid, false, 'Ventil mit unbekannter Farbe');
assert.equal(E.validateLevel({ ...vl, valves: [{ x: 0, y: 0, id: 'A', dir: 1 }] }).valid, false, 'Ventil auf belegtem Feld');
assert.equal(E.validateLevel({ ...vl, valves: [{ x: 2, y: 0, id: 'A', dir: 5 }] }).valid, false, 'Ventil ohne gültige Richtung');
assert.equal(E.simulate(vl, at(vl, [[1, 0, 'straight'], [2, 0, 'straight'], [3, 0, 'straight']])).ok, false, 'Ventilfeld nicht bebaubar');
assert.equal(E.suggestLayer(E.flat(vl), new Map(), E.indexOf(3, 0, 5), 'straight', 1).rotation % 2, 0, 'Auto-Ausrichtung am Ventil');
const { enumerate } = require('../tools/solver.cjs');
assert.equal(enumerate(vl, { verify: true }).count, 1, 'Solver: Ventil in Pfeilrichtung');
assert.equal(enumerate({ ...vl, valves: [{ x: 2, y: 0, id: 'A', dir: 3 }], inventory: { straight: 2 } }, { verify: true }).count, 0, 'Solver: Ventil gegen die Richtung');
// V2.23.0: Das Ventil muss durchlaufen werden
const must = { ...vl, inventory: { straight: 6, elbow: 4 }, valves: [{ x: 2, y: 2, id: 'A', dir: 1 }] };
const bypass = E.simulate(must, at(must, [[1, 0, 'straight'], [2, 0, 'straight'], [3, 0, 'straight']]));
assert.equal(bypass.ok, false); assert.match(bypass.errors.join(' '), /muss durch ihr Ventil/);
const via = E.simulate(must, at(must, [[1, 0, 'elbow', 2], [1, 1, 'straight', 1], [1, 2, 'elbow', 0], [3, 2, 'elbow', 3], [3, 1, 'straight', 1], [3, 0, 'elbow', 1]]));
assert.equal(via.ok, true, via.errors.join(' | '));
assert.equal(enumerate(must, { verify: true }).count, 1, 'Solver: nur der Weg durch das Ventil zählt');
console.log('PASS Ventil: Durchfluss, Gegenrichtung, fremde Farbe gesperrt, Pflicht zum Durchlaufen, ungültige Ventile abgelehnt, Solver.');
