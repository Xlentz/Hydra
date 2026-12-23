// V2.64.0: Auto-Ausrichtung und Fehlerfeld in den Einsätzen (Engine.flat, suggestLayer, faultCell)
const assert = require('assert'); global.window = global;
require('../src/engine.js'); require('../src/levels.js'); const E = window.HydraEngine;
const canon = p => p.type === 'straight' ? p.rotation % 2 : p.type === 'cross' ? 0 : p.rotation;
let n = 0, bad = 0;
for (const l of HydraLevels) {
  const L = E.flat(l), S = E.solutionMap(l), map = new Map(), wrong = new Set(); let guessed = null, rot = 0;
  const fix = keep => { for (const [i, p] of map) if (i !== keep && canon(p) !== canon(S.get(i))) { wrong.add(i); p.rotation = S.get(i).rotation; if (guessed && guessed.has(i)) guessed = null; } };
  // gleiche Regeln wie auf Etagen: Referenzlösung stabil, feste Portale eingeschlossen
  const full = E.simulateLayers(L, S); assert.ok(full.ok, `Level ${l.id}: Lösung gilt auch als Etagen-Brett (${full.errors.concat(full.routes.map(r => r.reason)).join(' ')})`);
  assert.strictEqual(E.faultCell(l, S), -1, `Level ${l.id}: kein Fehlerfeld bei gelöstem Brett`);
  for (const r of full.routes) for (const g of r.path) { const i = g.index, p = S.get(i); if (!p || map.has(i)) continue;
    const a = E.suggestLayer(L, map, i, p.type, rot, { guessed }); if (a.turned) map.get(a.turned.index).rotation = a.turned.rotation;
    rot = a.aligned ? a.rotation : rot; map.set(i, { type: p.type, rotation: rot }); guessed = a.open ? new Map([[i, rot]]) : null; fix(i); }
  fix(-1); n += map.size; bad += wrong.size;
  // Fehlerfeld: ein fehlendes Teil auf dem Weg wird selbst gemeldet
  const first = full.routes[0].path.find(g => S.has(g.index)); const m = new Map(S); m.delete(first.index);
  assert.strictEqual(E.faultCell(l, m), first.index, `Level ${l.id}: Lücke hinter der Quelle wird markiert`);
}
assert.ok(bad / n < 0.01, `in Flussrichtung liegen mindestens 99 % der Teile richtig (${bad} von ${n} falsch)`);
// Fehlende zweite Senke und Leitung aus dem Brett
const two = { cols: 4, rows: 2, inventory: { straight: 4 }, walls: [], sources: [{ id: 'A', x: 0, y: 0, out: 1 }], targets: [{ id: 'A', x: 3, y: 0, entry: 3 }, { id: 'A', x: 3, y: 1, entry: 3 }] };
assert.strictEqual(E.faultCell(two, new Map([1, 2].map(i => [i, { type: 'straight', rotation: 0 }]))), 7, 'nicht versorgte Senke wird markiert');
const out = { cols: 3, rows: 2, inventory: { elbow: 1 }, walls: [], sources: [{ id: 'A', x: 0, y: 0, out: 1 }], targets: [{ id: 'A', x: 2, y: 1, entry: 3 }] };
const up = [0, 1, 2, 3].find(r => { const p = E.portsFor({ type: 'elbow', rotation: r }); return p.includes(3) && p.includes(0); });
assert.strictEqual(E.faultCell(out, new Map([[1, { type: 'elbow', rotation: up }]])), 1, 'Leitung aus dem Brett: letztes Teil wird markiert');
// Portal: ein Teil davor richtet sich nicht auf ein Portal aus, dessen Partner in dieser Richtung an der Wand endet
const pl = { cols: 5, rows: 3, inventory: { elbow: 2, straight: 4 }, walls: [], fixedPortals: [{ x: 1, y: 0, pairId: 'P' }, { x: 4, y: 0, pairId: 'P' }], sources: [{ id: 'A', x: 0, y: 1, out: 1 }], targets: [{ id: 'A', x: 1, y: 2, entry: 0 }] };
assert.ok(E.portsFor({ type: 'elbow', rotation: E.suggestLayer(E.flat(pl), new Map(), 6, 'elbow', 0).rotation }).includes(2), 'Bogen meidet Portal ohne Fortsetzung');
console.log(`PASS V2.64.0: Auto-Ausrichtung in den Einsätzen – ${HydraLevels.length} Level, ${(100 - 100 * bad / n).toFixed(1)} % der ${n} Teile ohne Nachdrehen richtig; Fehlerfeld geprüft.`);
