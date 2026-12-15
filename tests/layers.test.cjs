// V2.24.0: Prototyp Ebenen – jedes der drei Level ist lösbar und eindeutig (Lösungszähler mit Schächten).
const assert = require('assert');
const { solve, protoLevels } = require('../tools/layersolve.cjs');
const L = protoLevels();
assert.strictEqual(L.length, 3, 'drei Prototyp-Level');
L.forEach((l, i) => {
  const r = solve({ ...l, inventory: { straight: 0, elbow: 0, shaft: 0, ...l.inventory } });
  assert.strictEqual(r.count, 1, `Ebenen ${i + 1}: genau eine Lösung (gefunden ${r.count})`);
  assert.ok(l.cols <= 8 && l.layers * (l.rows + 1) - 1 <= 12, `Ebenen ${i + 1}: passt in das flache Raster der Engine`);
  assert.ok(l.hints.length === 3 && l.hints.every(h => !/\d/.test(h)), `Ebenen ${i + 1}: drei Hinweise ohne Koordinaten`);
});
console.log('PASS V2.24.0: Prototyp Ebenen – 3 Level, je genau eine Lösung.');
