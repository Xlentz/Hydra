// Prototyp Umspanner (seit V2.67.0): Regeln in Engine.simulateLayers, Lösungszähler tools/layersolve.cjs und „Auto“,
// Übungen in levels/proto-umspanner.json (aus tools/story-src/umspanner-proto.json über tools/trafogen.cjs write).
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs'), { gen } = require('../tools/trafogen.cjs');
const proto = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', 'proto-umspanner.json'), 'utf8')).missions;
const src = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'tools', 'story-src', 'umspanner-proto.json'), 'utf8')).missions;
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS: ' : 'FAIL: ') + msg); if (!ok) fails++; };
const INV = { straight: 0, elbow: 0, shaft: 0, splitter: 0, cross: 0 }, BIG = { straight: 9, elbow: 9, shaft: 9, splitter: 9, cross: 9 };
const o = (id, x, y, r) => ({ id, x, y, z: 0, color: '#' + id, ...r }), W = (x, y, out) => o('W', x, y, { out, raw: true });
const S = r => ({ type: 'straight', rotation: r }), why = r => r.routes.find(x => !x.ok)?.reason || '';

// Reihe 5 × 1: Werksquelle → Gerade → Umspanner A → Gerade → Senke A
const row = { cols: 5, rows: 1, layers: 1, sources: [W(0, 0, 1)], targets: [o('A', 4, 0, { entry: 3 })], walls: [], trafos: [o('A', 2, 0, { in: 3, out: 1 })], inventory: BIG };
const two = new Map([[1, S(0)], [3, S(0)]]);
let r = E.simulateLayers(row, two);
check(r.ok, 'Werksstrom wird umgespannt und erreicht die Senke');
const seg = i => r.routes[0].path.find(p => p.index === i);
check(seg(1).id === 'W' && seg(2).id === 'A' && seg(3).id === 'A' && seg(3).color === '#A', 'Farbe wechselt am Umspanner');
check(/keinen Werksstrom/.test(why(E.simulateLayers({ ...row, trafos: [] }, new Map([...two, [2, S(0)]])))), 'Senke lehnt Werksstrom ab');
check(/Eingang/.test(why(E.simulateLayers({ ...row, trafos: [o('A', 2, 0, { in: 1, out: 3 })] }, two))), 'Eingang gilt nur in einer Richtung');
check(/nur Werksstrom/.test(why(E.simulateLayers({ ...row, sources: [o('A', 0, 0, { out: 1 })] }, two))), 'Umspanner lehnt Netzstrom ab');
const wrong = { ...row, trafos: [o('B', 2, 0, { in: 3, out: 1 })] };
check(/falsche Senke/.test(why(E.simulateLayers({ ...wrong, rows: 2, targets: [...row.targets, o('B', 0, 1, { entry: 1 })] }, two))), 'Zielfarbe muss zur Senke passen');
check(/noch keine Senke/.test(why(E.simulateLayers(wrong, two))), 'Umspanner ohne Senke seiner Farbe (spätere Phase) wird gemeldet');
check(E.simulateLayers({ ...row, checkpoints: [o('W', 1, 0), o('A', 3, 0)] }, two).ok, 'Messpunkt W davor, Messpunkt A dahinter');
check(/Messpunkt/.test(why(E.simulateLayers({ ...row, checkpoints: [o('A', 1, 0)] }, two))), 'Messpunkt A vor dem Umspanner zählt nicht');
check(E.simulateLayers({ ...row, valves: [o('W', 1, 0, { dir: 1 })] }, new Map([[3, S(0)]])).ok, 'Ventil W lässt Werksstrom durch');
check(/sperrt Leitung W/.test(why(E.simulateLayers({ ...row, valves: [o('A', 1, 0, { dir: 1 })] }, new Map([[3, S(0)]])))), 'Ventil A sperrt Werksstrom');
// Zwei Werksquellen dürfen sich kein Rohr teilen; eine unversorgte Senke wird gemeldet
const pair = { ...row, rows: 2, sources: [W(0, 0, 1), W(0, 1, 1)], targets: [...row.targets, o('B', 4, 1, { entry: 3 })], trafos: [...row.trafos, o('B', 2, 1, { in: 3, out: 1 })] };
check(E.simulateLayers(pair, new Map([[1, S(0)], [3, S(0)], [6, S(0)], [8, S(0)]])).ok, 'zwei Werksquellen, zwei Umspanner');
r = E.simulateLayers({ ...pair, sources: [W(0, 0, 1)] }, two);
check(!r.ok && /Senke B/.test(why(r)) && r.routes[0].errAt === 9, 'unversorgte Senke wird mit Feld gemeldet');
// Beide Leitungen für sich gültig, treffen sich aber in der Geraden vor dem Umspanner
const meet = { ...row, cols: 6, sources: [W(0, 0, 1), W(2, 0, 3)], targets: [o('A', 5, 0, { entry: 3 })], trafos: [o('A', 4, 0, { in: 3, out: 1 })] };
r = E.simulateLayers(meet, new Map([[1, S(0)]]));
check(!r.ok && r.routes.some(x => /teilen/.test(x.reason || '')), 'zwei Werksleitungen teilen sich kein Rohr');

// Löser gegen Spiel: auf kleinen Brettern alle Belegungen aus Geraden und Bögen durchprobieren
let rs = 7; const R = n => { rs = (rs + 0x6D2B79F5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n); };
let tries = 0, boards = 0, diff = 0, found = 0;
while (boards < 90 && tries++ < 20000) {
  const cells = [...Array(9).keys()].map(k => [R(1e6), k]).sort((a, b) => a[0] - b[0]).map(a => a[1]), at = () => { const k = cells.pop(); return [k % 3, Math.floor(k / 3)]; };
  const a = R(4), L = { cols: 3, rows: 3, layers: 1, sources: [W(...at(), R(4))], targets: [o('A', ...at(), { entry: R(4) })], trafos: [o('A', ...at(), { in: a, out: (a + 1 + R(3)) % 4 })], walls: [o('#', ...at())], inventory: { ...INV, straight: 5, elbow: 5 } };
  const want = new Set(solve(L, 9999).sols), free = cells.slice(), got = new Set(); if (!want.size && boards % 3) continue; boards++;
  const rec = (i, m) => { if (i === free.length) { const q = E.simulateLayers(L, m); if (q.ok && q.routes[0].path.filter(p => p.kind === 'pipe').length === m.size) got.add([...m].map(([k, p]) => k + p.type[0] + (p.type === 'straight' ? p.rotation % 2 : p.rotation)).sort().join()); return; }
    rec(i + 1, m); for (const [t, n] of [['straight', 2], ['elbow', 4]]) for (let q = 0; q < n; q++) { m.set(free[i], { type: t, rotation: q }); rec(i + 1, m); } m.delete(free[i]); };
  rec(0, new Map()); found += got.size;
  const w2 = new Set([...want].map(s => s ? [...toPlacements(L, s, E.portsFor)].map(([k, p]) => k + p.type[0] + (p.type === 'straight' ? p.rotation % 2 : p.rotation)).sort().join() : ''));
  if (w2.size !== got.size || [...w2].some(s => !got.has(s))) diff++;
}
check(!diff && found > 0, `Löser und Spiel finden dieselben Lösungen (${boards} Bretter, ${found} Lösungen)`);

// Übungen: aus der Spec reproduzierbar, eindeutig, Hinweise ohne Ziffern; „Auto“ in Flussrichtung
check(proto.length === 5, '5 Übungen'); let parts = 0, right = 0;
for (const m of proto) {
  const L = { ...m, inventory: { ...INV, ...m.inventory } }, s = solve(L, 3), g = gen(src.find(x => x.id === m.id).spec, src.find(x => x.id === m.id).spec.seed);
  check(s.count === 1 && E.simulateLayers(L, toPlacements(L, s.sols[0], E.portsFor)).ok, `${m.id}: genau eine Lösung, vom Spiel bestätigt`);
  check(JSON.stringify([g.level.sources, g.level.targets, g.level.walls, g.level.trafos, g.level.inventory]) === JSON.stringify([m.sources, m.targets, m.walls, m.trafos, m.inventory]), `${m.id}: entspricht der Quelle`);
  check(m.hints.length === 3 && m.hints.every(h => !/\d/.test(h)), `${m.id}: drei Hinweise ohne Ziffern`);
  const sol = toPlacements(L, s.sols[0], E.portsFor), map = new Map(), big = { ...L, inventory: BIG };
  for (const rt of E.simulateLayers(L, sol).routes) for (const q of rt.path) if (q.kind === 'pipe' && q.type !== 'valve' && !map.has(q.index)) {
    const p = sol.get(q.index), a = E.suggestLayer(big, map, q.index, p.type, 0); parts++;
    const same = x => p.type === 'straight' ? x % 2 === p.rotation % 2 : x === p.rotation;
    if (same(a.rotation) || a.open) right++; map.set(q.index, { ...p }); } else if (q.kind === 'shaft') { map.set(q.index, sol.get(q.index)); map.set(q.link, sol.get(q.link)); }
}
check(right / parts > 0.9, `Auto: ${right} von ${parts} Teilen sofort richtig oder als offen erkannt`);
console.log(fails ? `FEHLER: ${fails}` : 'Alle Umspanner-Tests bestanden.'); process.exit(fails ? 1 : 0);
