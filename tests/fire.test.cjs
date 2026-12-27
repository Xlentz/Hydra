// Prototyp Ausbrennen (seit V2.88.0): Brenner und Feuerleitung in Engine.simulateLayers, Lösungszähler tools/layersolve.cjs und „Auto“,
// Übungen in levels/proto-feuer.json (aus tools/story-src/feuer-proto.json über tools/firegen.cjs write).
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs'), { gen, cold, targetsOf } = require('../tools/firegen.cjs');
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'));
const proto = read('levels/proto-feuer.json').missions, src = read('tools/story-src/feuer-proto.json').missions;
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS: ' : 'FAIL: ') + msg); if (!ok) fails++; };
const INV = { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0 }, BIG = { straight: 9, elbow: 9, shaft: 9, splitter: 9, merger: 9, cross: 9 };
const o = (id, x, y, z, r) => ({ id, x, y, z, color: '#' + id, ...r }), S = r => ({ type: 'straight', rotation: r }), why = (r, i) => i === undefined ? (r.routes.find(x => !x.ok) || {}).reason || '' : r.routes[i].reason;

// 5 × 4: Cyan läuft durch Zeile 2 am Stumpf (2,1) vorbei, das Feuer kommt in Zeile 1 von links
const L = { cols: 5, rows: 4, layers: 1, sources: [o('F', 0, 1, 0, { out: 1, fire: true }), o('A', 0, 2, 0, { out: 1 })], targets: [o('A', 4, 2, 0, { entry: 3 })], stumps: [o('A', 2, 1, 0)], walls: [], inventory: BIG };
const cyan = [[11, S(0)], [12, S(0)], [13, S(0)]], all = new Map([[6, S(0)], ...cyan]);
let r = E.simulateLayers(L, all);
check(r.ok && r.burnt.join() === '7' && r.routes[0].path[r.routes[0].path.length - 1].kind === 'burn', 'Feuer mündet in den Stumpf, Cyan darf danach daneben fließen');
r = E.simulateLayers(L, new Map(cyan)); check(!r.ok && why(r, 0) === 'Das Feuer erreicht keinen Stumpf.' && why(r, 1) === 'Cyan fließt neben einem Cyan-Stumpf.' && !r.burnt.length && r.routes[0].open.length === 1, 'ohne Feuerleitung: beide Ursachen, offenes Ende bekannt');
check(!E.simulateLayers({ ...L, sources: [L.sources[1]] }, new Map(cyan)).ok, 'ohne Brenner bleibt die Sperrzone');
r = E.simulateLayers({ ...L, sources: [L.sources[1], L.sources[0]] }, all); check(r.ok && r.routes[0].id === 'A' && r.routes[1].id === 'F', 'Reihenfolge der Quellen ist egal, routes folgt den Quellen');
check(E.simulateLayers({ ...L, stumps: [o('B', 2, 1, 0)] }, all).ok, 'Farbe des Stumpfs ist dem Feuer egal');
r = E.simulateLayers({ ...L, stumps: [...L.stumps, o('A', 3, 1, 0)] }, all); check(!r.ok && r.routes[1].errAt === 13, 'nur der ausgebrannte Stumpf verliert seine Sperrzone');
check(E.simulateLayers({ ...L, stumps: [...L.stumps, o('A', 1, 0, 0), o('F', 9, 9, 0)] }, all).ok, 'Sperrzonen halten Feuer nicht auf');
check(/trifft auf einen Stumpf/.test(why(E.simulateLayers({ ...L, sources: [L.sources[0], o('A', 4, 1, 0, { out: 3 })] }, new Map([[6, S(0)], [8, S(0)]])), 1)), 'auch ein ausgebrannter Stumpf bleibt im Weg');
// Teilen und Fehlschläge
const sp = { type: 'splitter', rotation: 0 }, up = { ...L, sources: [L.sources[0]], targets: [], stumps: [o('A', 2, 1, 0), o('B', 1, 0, 0)] };
check(E.simulateLayers(up, new Map([[6, sp]])).ok, 'Splitter teilt das Feuer auf zwei Stümpfe');
check(why(E.simulateLayers({ ...up, stumps: [up.stumps[0]] }, new Map([[6, sp]]))) === 'Das Feuer erreicht keinen Stumpf.', 'jeder Ast braucht einen Stumpf');
r = E.simulateLayers({ ...up, stumps: [o('A', 1, 0, 0)] }, new Map([[6, sp], [7, { type: 'elbow', rotation: 3 }], [2, { type: 'elbow', rotation: 2 }]])); check(why(r) === 'Dieser Stumpf ist schon ausgebrannt.', 'zwei Äste in denselben Stumpf: abgelehnt');
check(/kein Rohr teilen/.test(why(E.simulateLayers({ ...L, sources: [L.sources[0], o('A', 1, 0, 0, { out: 2 })] }, new Map([[6, S(0)]])), 1)), 'Feuer und Farbe teilen kein Rohr');
check(E.simulateLayers({ ...L, sources: [L.sources[0], o('A', 1, 0, 0, { out: 2 })], targets: [o('A', 1, 2, 0, { entry: 0 })] }, new Map([[6, { type: 'cross', rotation: 0 }]])).ok, 'Kreuzung: Feuer und Farbe queren sich');
check(why(E.simulateLayers({ ...L, targets: [o('A', 1, 1, 0, { entry: 3 })] }, new Map()), 0) === 'Das Feuer darf nicht in eine Senke.' && why(E.simulateLayers({ ...L, valves: [o('A', 1, 1, 0, { dir: 1 })] }, new Map()), 0) === 'Ein Ventil lässt kein Feuer durch.', 'Senke und Ventil nehmen kein Feuer');
// Etagen, Rohrpost, Sammler
const two = { ...L, layers: 2, sources: [o('F', 0, 1, 1, { out: 1, fire: true }), o('A', 0, 1, 0, { out: 1 })], targets: [o('A', 4, 1, 0, { entry: 3 })], stumps: [o('A', 2, 1, 1)] }, low = [[6, S(0)], [7, S(0)], [8, S(0)]];
check(E.simulateLayers(two, new Map([[26, S(0)], ...low])).ok && !E.simulateLayers(two, new Map(low)).ok, 'Ausbrennen hebt die Sperrzone auch auf der Etage darunter auf');
check(E.simulateLayers({ ...L, cols: 7, sources: [o('F', 0, 1, 0, { out: 1, fire: true })], targets: [], stumps: [o('A', 6, 1, 0)], tubes: [{ id: 'R1', a: { x: 1, y: 1, z: 0, dir: 3 }, b: { x: 5, y: 1, z: 0, dir: 1 } }] }, new Map()).ok, 'Feuer darf durch die Rohrpost');
const mg = { ...up, sources: [L.sources[0], o('F', 1, 3, 0, { out: 0, fire: true })], stumps: [o('A', 3, 1, 0)] }, m2 = new Map([[6, S(0)], [11, S(1)], [7, S(0)]]); m2.set(6, { type: 'merger', rotation: 0 });
check(E.simulateLayers(mg, m2).ok && solve({ ...mg, valves: [], checkpoints: [], inventory: { ...INV, straight: 2, merger: 1 } }, 9).count === 1, 'Sammler: zwei Brenner, ein Stumpf');
check(!E.validateLevel({ cols: 4, rows: 4, sources: [o('F', 0, 0, 0, { out: 1, fire: true })], targets: [o('A', 3, 3, 0, { entry: 0 })], inventory: { straight: 1 } }).valid, 'Einsätze (ohne Etagen) lehnen Brenner ab');
// „Auto“: Bogen des Feuers zeigt in den Stumpf; nach dem Ausbrennen führt Auto wieder durch die frühere Sperrzone
const at = (l, m, i) => E.portsFor({ type: 'elbow', rotation: E.suggestLayer(l, new Map(m), i, 'elbow', 0).rotation });
check(at({ ...L, stumps: [o('A', 1, 0, 0)] }, [], 6).includes(0) && at({ ...L, stumps: [o('A', 1, 3, 0)], sources: [L.sources[0]], targets: [], rows: 4 }, [], 6).includes(3), 'Auto: Feuer biegt in den Stumpf ab');
const A2 = { ...L, sources: [L.sources[0], o('A', 1, 3, 0, { out: 0 })], targets: [o('A', 4, 2, 0, { entry: 3 })] }, side = m => at(A2, m, 11);
check(side([[6, S(0)]]).includes(1) && !side([]).includes(1), 'Auto: Feld neben dem Stumpf erst nach dem Ausbrennen');

// Löser gegen Spiel: auf kleinen Brettern alle Belegungen durchprobieren
let rs = 11; const R = n => { rs = (rs + 0x6D2B79F5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n); };
const sig = m => [...m].map(([k, p]) => k + p.type[0] + p.type[1] + (p.type === 'straight' ? p.rotation % 2 : p.rotation)).sort().join();
let boards = 0, diff = 0, found = 0, need = 0, tries = 0;
while (boards < 60 && tries++ < 40000) {
  const cells = [...Array(9).keys()].map(k => [R(1e6), k]).sort((x, y) => x[0] - y[0]).map(x => x[1]), pt = r => { const k = cells.pop(); return { x: k % 3, y: Math.floor(k / 3), z: 0, ...r }; };
  const B = { cols: 3, rows: 3, layers: 1, sources: [o('A', 0, 0, 0, pt({ out: R(4) })), o('F', 0, 0, 0, pt({ out: R(4), fire: true }))], targets: [o('A', 0, 0, 0, pt({ entry: R(4) }))], walls: [], stumps: [o('A', 0, 0, 0, pt()), ...(R(2) ? [o(R(2) ? 'A' : 'B', 0, 0, 0, pt())] : [])], inventory: { ...INV, straight: 2, elbow: 3, splitter: 1 } };
  const q = solve(B, 9999); if (!q.count) continue; boards++; if (!solve(cold(B), 1).count) need++;
  const want = new Set(q.sols.map(s => s ? sig(toPlacements(B, s, E.portsFor)) : '')), got = new Set(), pos = cells, left = { ...B.inventory }, rot = { straight: 2, elbow: 4, splitter: 4 };
  const go = (i, m) => { if (i === pos.length) { const r = E.simulateLayers(B, m); if (r.ok) { const used = new Set(r.routes.flatMap(x => x.path.map(g => g.index))); if ([...m.keys()].every(k => used.has(k))) got.add(sig(m)); } return; }
    go(i + 1, m); for (const t of Object.keys(rot)) if (left[t] > 0) { left[t]--; for (let k = 0; k < rot[t]; k++) { m.set(pos[i], { type: t, rotation: k }); go(i + 1, m); } m.delete(pos[i]); left[t]++; } };
  go(0, new Map()); found += got.size; if (got.size !== want.size || [...got].some(x => !want.has(x))) diff++;
}
check(boards === 60 && diff === 0 && need > 5, `Löser und Spiel gleich: ${boards} Bretter, ${found} Lösungen, bei ${need} Brettern geht es nur mit Feuer, Abweichungen ${diff}`);

// Übungen: eindeutig, Feuer nötig, Seeds wiederholbar
check(proto.length === 5 && src.length === 5, 'fünf Übungen');
for (const [i, m] of proto.entries()) {
  const q = solve(m, 3), g = gen(src[i].spec, src[i].spec.seed), sim = q.count ? E.simulateLayers(m, toPlacements(m, q.sols[0], E.portsFor)) : { ok: false, burnt: [] }, K = s => (s.z * m.rows + s.y) * m.cols + s.x;
  check(q.count === 1 && sim.ok && q.nodes === m.nodes, `${m.id}: genau eine Lösung über alle Stümpfe, Spiel nimmt sie an, Suchaufwand ${m.nodes}`);
  check(solve(cold(m), 1).count === 0 && sim.burnt.length === (src[i].spec.burn || 1), `${m.id}: ohne Feuer unlösbar`);
  check(targetsOf(m, 2e6) >= (src[i].spec.choice || 1) && m.stumps.filter(s => !sim.burnt.includes(K(s))).every(s => solve({ ...m, stumps: m.stumps.map(t => t === s ? { ...t, zone: 'wall' } : t) }, 2).count > 1), `${m.id}: echte Wahl, jeder übrige Stumpf braucht seine Sperrzone`);
  check(g && JSON.stringify([g.level.stumps, g.level.walls, g.level.sources]) === JSON.stringify([m.stumps, m.walls, m.sources]), `${m.id}: Seed liefert dasselbe Brett`);
  check(m.hints.length === 3 && !/\d/.test(m.hints.join(' ')) && m.description.length <= 65 && m.floors.length === m.layers && m.floors.every(f => f.length <= 9), `${m.id}: Texte`);
}
console.log(fails ? `AUSBRENNEN: ${fails} FEHLER` : 'AUSBRENNEN: ALLE PRÜFUNGEN BESTANDEN'); process.exit(fails ? 1 : 0);
