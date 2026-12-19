// Prototyp Rohrpost (seit V2.46.0): Regeln in Engine.simulateLayers und im Lösungszähler tools/layersolve.cjs,
// Übungen in levels/proto-rohrpost.json (aus tools/story-src/rohrpost-proto.json über tools/tubegen.cjs write).
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs');
const proto = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', 'proto-rohrpost.json'), 'utf8'));
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS: ' : 'FAIL: ') + msg); if (!ok) fails++; };
const INV = { straight: 0, elbow: 0, shaft: 0, splitter: 0, cross: 0 };

// Kleines Brett 5 × 1: Quelle A links nach Osten, Station R1 bei x1 (Öffnung West), Gegenstation bei x3 (Öffnung Ost), Senke rechts.
const base = { cols: 5, rows: 1, layers: 1, sources: [{ id: 'A', x: 0, y: 0, z: 0, out: 1 }], targets: [{ id: 'A', x: 4, y: 0, z: 0, entry: 3 }], walls: [{ x: 2, y: 0, z: 0 }],
  tubes: [{ id: 'R1', a: { x: 1, y: 0, z: 0, dir: 3 }, b: { x: 3, y: 0, z: 0, dir: 1 } }], inventory: { ...INV } };
let r = E.simulateLayers(base, new Map());
check(r.ok, 'Strom läuft durch die Rohrpost über eine Wand hinweg zur Senke');
check(r.ok && r.routes[0].path.some(p => p.kind === 'tube') && r.routes[0].path.some(p => p.kind === 'tube-exit'), 'Pfad enthält Ein- und Austritt der Rohrpost');
const rev = { ...base, sources: [{ id: 'A', x: 4, y: 0, z: 0, out: 3 }], targets: [{ id: 'A', x: 0, y: 0, z: 0, entry: 1 }] };
check(E.simulateLayers(rev, new Map()).ok, 'Rohrpost funktioniert in beide Richtungen');
const wrong = { ...base, tubes: [{ id: 'R1', a: { x: 1, y: 0, z: 0, dir: 0 }, b: { x: 3, y: 0, z: 0, dir: 1 } }] };
r = E.simulateLayers(wrong, new Map());
check(!r.ok && /nur durch ihre Öffnung/.test(r.routes[0].reason || ''), 'Strom von der falschen Seite wird abgewiesen');
// Zwei Farben in derselben Rohrpost: Quelle A speist R1 von Westen, Quelle B die Gegenstation von Osten
const two = { ...base, rows: 2, sources: [{ id: 'A', x: 0, y: 0, z: 0, out: 1 }, { id: 'B', x: 4, y: 0, z: 0, out: 3 }],
  targets: [{ id: 'A', x: 0, y: 1, z: 0, entry: 0 }, { id: 'B', x: 4, y: 1, z: 0, entry: 0 }] };
r = E.simulateLayers(two, new Map());
check(!r.ok && r.routes.some(x => x.id === 'B' && /schon von einer anderen Farbe belegt/.test(x.reason || '')), 'Eine Rohrpost trägt nur eine Leitung');
// Solver zählt die Rohrpost mit
check(solve(base, 3).count === 1, 'Lösungszähler findet genau eine Lösung mit Rohrpost (leeres Brett)');
check(solve({ ...base, tubes: [] }, 3).count === 0, 'ohne Rohrpost keine Lösung (Wand dazwischen)');

// Übungen des Prototyps
check(proto.missions.length === 5, '5 Übungen');
for (const m of proto.missions) {
  const L = { ...m, inventory: { ...INV, ...m.inventory } };
  const s = solve(L, 3);
  check(s.count === 1, `${m.id}: genau eine Lösung (${s.count})`);
  if (s.count === 1) { const res = E.simulateLayers(L, toPlacements(L, s.sols[0], E.portsFor)); check(res.ok, `${m.id}: Engine bestätigt die Lösung`); }
  check(E.simulateLayers(L, new Map()).ok === false, `${m.id}: leeres Brett ist nicht gelöst`);
  check((m.hints || []).length === 3 && m.hints.every(h => !/\d/.test(h)), `${m.id}: drei Hinweise ohne Ziffern`);
}
console.log(fails ? `FEHLER: ${fails}` : 'Alle Rohrpost-Tests bestanden.'); process.exit(fails ? 1 : 0);
