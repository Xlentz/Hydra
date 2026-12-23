// V2.62.0: Auto-Ausrichtung auf Etagen-Brettern (Engine.suggestLayer): Einzelfälle und Messung über alle Story-Bretter.
const assert = require('assert'); global.window = global;
require('../src/engine.js'); require('../src/levels.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs');
const base = { cols: 4, rows: 4, layers: 2, walls: [], inventory: { straight: 9, elbow: 9, shaft: 4, splitter: 2, cross: 1 },
  sources: [{ id: 'A', x: 0, y: 0, z: 0, out: 1 }, { id: 'B', x: 0, y: 3, z: 0, out: 1 }], targets: [{ id: 'A', x: 1, y: 2, z: 0, entry: 0 }, { id: 'B', x: 3, y: 3, z: 1, entry: 3 }] };
const at = (x, y, z = 0) => (z * 4 + y) * 4 + x, has = (type, r, ...d) => { const p = E.portsFor({ type, rotation: r }); return d.every(q => p.includes(q)); };
// Bogen am Leitungsende: Eingang zur Quelle, Ausgang ins Feld (Richtung Senke), nicht aus dem Brett hinaus
let s = E.suggestLayer(base, new Map(), at(1, 0), 'elbow', 0); assert.ok(has('elbow', s.rotation, 3, 2), 'Bogen am oberen Rand geht nach Süden'); assert.ok(s.aligned && s.open);
// Ohne Leitung davor: neben einer Senke am Stutzen ausrichten
s = E.suggestLayer(base, new Map(), at(1, 1), 'straight', 1); assert.ok(s.aligned && has('straight', s.rotation, 0, 2), 'Gerade zeigt zum Stutzen der Senke');
// Freies Feld ohne Nachbarn: gewählte Drehung bleibt
s = E.suggestLayer(base, new Map(), at(2, 1), 'elbow', 2); assert.ok(!s.aligned && s.rotation === 2, 'ohne Anhaltspunkt bleibt die Drehung');
// Zuletzt gesetzter Bogen mit geratenem Ausgang dreht sich mit
const l2 = { ...base, sources: [{ id: 'A', x: 0, y: 1, z: 0, out: 1 }], targets: [{ id: 'A', x: 3, y: 3, z: 0, entry: 0 }] };
const g = E.suggestLayer(l2, new Map(), at(1, 1), 'elbow', 0), m = new Map([[at(1, 1), { type: 'elbow', rotation: g.rotation }]]), up = has('elbow', g.rotation, 0);
s = E.suggestLayer(l2, m, at(1, up ? 2 : 0), 'straight', 1, { guessed: new Map([[at(1, 1), g.rotation]]) });
assert.ok(s.turned && s.turned.index === at(1, 1) && has('elbow', s.turned.rotation, 3, up ? 2 : 0) && has('straight', s.rotation, 0, 2), 'Bogen dreht sich zum nächsten Teil');
assert.ok(!E.suggestLayer(l2, m, at(1, up ? 2 : 0), 'straight', 1).turned, 'von Hand gedrehte Teile bleiben unberührt');
assert.strictEqual(m.get(at(1, 1)).rotation, g.rotation, 'die übergebenen Bauteile werden nicht verändert');
// Schacht: Eintritt zur Leitung, Austritt zur Senke auf der anderen Etage
const run = new Map([[at(1, 3), { type: 'straight', rotation: 0 }]]);
s = E.suggestLayer(base, run, at(2, 3), 'shaft', 0, { link: at(2, 3, 1) }); assert.strictEqual(E.shaftPort(s), 3); assert.strictEqual(E.shaftPort({ rotation: s.linkRotation }), 1, 'Austritt zeigt zur Senke');
// Alle Story-Bretter in Flussrichtung nachgebaut: Anteil der Teile, die ohne Nachdrehen richtig liegen
let n = 0, bad = 0, boards = 0; const canon = p => p.type === 'straight' ? p.rotation % 2 : p.type === 'cross' ? 0 : p.rotation;
for (const c of HydraStory) for (const q of c.missions) { if (q.fixed) continue;
  const L = { layers: 1, ...q, inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, cross: 0, ...(q.phases ? q.phases[q.phases.length - 1].inventory : q.inventory) } };
  const r = solve(L, 1); if (!r.count) continue; boards++; const S = toPlacements(L, r.sols[0], E.portsFor), map = new Map(), wrong = new Set(); let guessed = new Map(), rot = 0;
  const fix = keep => { for (const [i, p] of map) if (i !== keep && !(map.get(keep) && map.get(keep).link === i) && canon(p) !== canon(S.get(i))) { wrong.add(i); p.rotation = S.get(i).rotation; guessed.delete(i); } };
  for (const route of E.simulateLayers(L, S).routes) for (const step of route.path) { const i = step.index, p = S.get(i); if (!p || map.has(i)) continue;
    const a = E.suggestLayer(L, map, i, p.type, rot, { link: p.link, guessed }); if (a.turned) map.get(a.turned.index).rotation = a.turned.rotation;
    map.set(i, { ...p, rotation: a.rotation }); if (p.type === 'shaft') map.set(p.link, { type: 'shaft', rotation: a.linkRotation, link: i }); else rot = a.rotation;
    guessed = a.open ? new Map(p.type === 'shaft' ? [[p.link, a.linkRotation]] : [[i, a.rotation]]) : new Map(); fix(i); }
  fix(-1); n += map.size; bad += wrong.size; }
assert.ok(boards > 190, `genug Bretter gemessen (${boards})`);
assert.ok(bad / n < 0.01, `in Flussrichtung liegen mindestens 99 % der Teile richtig (${bad} von ${n} falsch)`);
console.log(`PASS V2.62.0: Auto-Ausrichtung in der Story – ${boards} Bretter, ${(100 - 100 * bad / n).toFixed(1)} % der ${n} Teile ohne Nachdrehen richtig.`);
