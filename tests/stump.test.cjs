// Prototyp Stumpf (seit V2.81.0): Sperrzonen in Engine.simulateLayers, Lösungszähler tools/layersolve.cjs und „Auto“,
// Übungen in levels/proto-stumpf.json (aus tools/story-src/stumpf-proto.json über tools/stumpgen.cjs write).
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs'), { gen } = require('../tools/stumpgen.cjs');
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'));
const proto = read('levels/proto-stumpf.json').missions, src = read('tools/story-src/stumpf-proto.json').missions;
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS: ' : 'FAIL: ') + msg); if (!ok) fails++; };
const INV = { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0 }, BIG = { straight: 9, elbow: 9, shaft: 9, splitter: 9, merger: 9, cross: 9 };
const o = (id, x, y, z, r) => ({ id, x, y, z, color: '#' + id, ...r }), S = r => ({ type: 'straight', rotation: r }), why = r => (r.routes.find(x => !x.ok) || {}).reason || '';

// 5 × 3, Gerade von links nach rechts durch die Mitte
const L = { cols: 5, rows: 3, layers: 1, sources: [o('A', 0, 1, 0, { out: 1 })], targets: [o('A', 4, 1, 0, { entry: 3 })], walls: [], inventory: BIG }, line = new Map([[6, S(0)], [7, S(0)], [8, S(0)]]);
check(E.simulateLayers(L, line).ok, 'ohne Stumpf fließt der Strom');
let r = E.simulateLayers({ ...L, stumps: [o('A', 2, 0, 0)] }, line);
check(!r.ok && why(r) === 'Cyan fließt neben einem Cyan-Stumpf.' && r.routes[0].errAt === 7, 'eigene Farbe in der Sperrzone: Meldung und Feld');
r = E.simulateLayers({ ...L, stumps: [o('A', 2, 0, 0)] }, new Map([[6, S(0)]])); check(/^Neben dem Stumpf darf kein Cyan fließen/.test(why(r)) && r.routes[0].open.length === 1 && r.routes[0].open[0].x === 2, 'Leitung endet vor der Sperrzone: offenes Ende bleibt bekannt');
check(E.simulateLayers({ ...L, stumps: [o('B', 2, 0, 0)] }, line).ok, 'andere Farbe darf vorbei');
check(E.simulateLayers({ ...L, rows: 4, sources: [o('A', 0, 2, 0, { out: 1 })], targets: [o('A', 4, 2, 0, { entry: 3 })], stumps: [o('A', 2, 0, 0)] }, new Map([[11, S(0)], [12, S(0)], [13, S(0)]])).ok, 'zwei Felder Abstand genügen');
check(E.simulateLayers({ ...L, targets: [o('A', 3, 1, 0, { entry: 3 })], stumps: [o('A', 4, 0, 0)] }, new Map([[6, S(0)], [7, S(0)]])).ok, 'schräg daneben ist erlaubt');
check(/Stumpf/.test(why(E.simulateLayers({ ...L, stumps: [o('B', 2, 1, 0)] }, new Map([[6, S(0)]])))), 'Leitung in einen Stumpf hinein wird abgelehnt');
check(/Cyan-Stumpf/.test(why(E.simulateLayers({ ...L, stumps: [o('A', 4, 0, 0)] }, line))), 'auch das Feld der Senke zählt');
// Etagen: darüber und darunter gesperrt, zwei Etagen entfernt nicht
const up = (z, s) => ({ ...L, layers: 3, sources: [o('A', 0, 1, z, { out: 1 })], targets: [o('A', 4, 1, z, { entry: 3 })], stumps: [o('A', 2, 1, s)] }), at = z => new Map([6, 7, 8].map(k => [z * 15 + k, S(0)]));
check(!E.simulateLayers(up(0, 1), at(0)).ok && !E.simulateLayers(up(2, 1), at(2)).ok, 'Sperrzone wirkt direkt darüber und darunter');
check(E.simulateLayers(up(0, 2), at(0)).ok, 'zwei Etagen entfernt ist erlaubt');
const Z = E.stumpZones(up(0, 1)); check(Z.get(7)[0].dz === 1 && Z.get(37)[0].dz === -1 && Z.get(16 + 5)[0].dz === 0 && Z.size === 6, 'Lage des Stumpfs (darüber, darunter, daneben)');
// Schacht: das zweite Ende liegt in der Sperrzone
const sh = { ...L, layers: 2, targets: [o('A', 4, 1, 1, { entry: 3 })], stumps: [o('A', 1, 0, 1)] }, shaft = new Map([[6, { type: 'shaft', rotation: 2, link: 21 }], [21, { type: 'shaft', rotation: 0, link: 6 }], [22, S(0)], [23, S(0)]]);
check(E.simulateLayers({ ...sh, stumps: [] }, shaft).ok, 'Schacht ohne Stumpf'); r = E.simulateLayers(sh, shaft); check(!r.ok && r.routes[0].errAt === 21 && /Cyan-Stumpf/.test(why(r)), 'Schachtende in der Sperrzone');
// Rohrpost: unterwegs sicher, die Stationen zählen
const tb = s => ({ ...L, tubes: [{ id: 'R1', a: { x: 1, y: 1, z: 0, dir: 3 }, b: { x: 3, y: 1, z: 0, dir: 1 } }], stumps: s });
check(E.simulateLayers(tb([o('A', 2, 1, 0)]), new Map()).ok === false && E.simulateLayers(tb([o('B', 2, 1, 0)]), new Map()).ok, 'Station neben dem Stumpf: nur für die eigene Farbe gesperrt');
const far = { ...L, cols: 7, targets: [o('A', 6, 1, 0, { entry: 3 })], tubes: [{ id: 'R1', a: { x: 1, y: 1, z: 0, dir: 3 }, b: { x: 5, y: 1, z: 0, dir: 1 } }], stumps: [o('A', 3, 1, 0)] };
check(E.simulateLayers(far, new Map()).ok, 'Rohrpost führt unter dem Stumpf hindurch'); r = E.simulateLayers({ ...far, stumps: [o('A', 5, 0, 0)] }, new Map()); check(!r.ok && r.routes[0].errAt === 12, 'Gegenstation in der Sperrzone');
// Umspanner: davor Werksstrom, dahinter Netzfarbe, das Feld selbst zählt für beide
const tr = s => ({ ...L, sources: [o('W', 0, 1, 0, { out: 1, raw: true })], trafos: [o('A', 2, 1, 0, { in: 3, out: 1 })], stumps: s }), tl = new Map([[6, S(0)], [8, S(0)]]);
check(E.simulateLayers(tr([o('A', 1, 0, 0)]), tl).ok && E.simulateLayers(tr([o('W', 3, 0, 0)]), tl).ok, 'Umspanner: Cyan-Stumpf vor ihm und Werksstrom-Stumpf hinter ihm stören nicht');
check(/Werksstrom fließt/.test(why(E.simulateLayers(tr([o('W', 1, 0, 0)]), tl))) && !E.simulateLayers(tr([o('A', 3, 0, 0)]), tl).ok && !E.simulateLayers(tr([o('A', 2, 0, 0)]), tl).ok && !E.simulateLayers(tr([o('W', 2, 0, 0)]), tl).ok, 'Umspanner: gleiche Regel wie bei Messpunkt und Ventil');
check(!E.validateLevel({ cols: 4, rows: 4, sources: [o('A', 0, 0, 0, { out: 1 })], targets: [o('A', 3, 3, 0, { entry: 0 })], inventory: { straight: 1 }, stumps: [o('A', 1, 1, 0)] }).valid, 'Einsätze (ohne Etagen) lehnen Stümpfe ab');
// „Auto“ führt nicht in die Sperrzone der eigenen Farbe
const turn = stumps => E.portsFor({ type: 'elbow', rotation: E.suggestLayer({ ...L, stumps }, new Map(), 6, 'elbow', 0).rotation });
check(turn([]).includes(3) && turn([]).includes(2), 'Auto ohne Stumpf: Bogen zeigt hier nach Süden');
check(turn([o('A', 2, 2, 0)]).includes(3) && turn([o('A', 2, 2, 0)]).includes(0), 'Auto mit Stumpf: Süden ist gesperrt, der Bogen zeigt nach Norden');
check(turn([o('B', 2, 2, 0)]).includes(2), 'Auto: Stumpf einer anderen Farbe ändert nichts');

// Löser gegen Spiel: auf kleinen Brettern alle Belegungen durchprobieren
let rs = 5; const R = n => { rs = (rs + 0x6D2B79F5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n); };
const sig = m => [...m].map(([k, p]) => k + p.type[0] + p.type[1] + (p.type === 'straight' ? p.rotation % 2 : p.rotation)).sort().join();
let boards = 0, diff = 0, found = 0, hit = 0, tries = 0;
while (boards < 60 && tries++ < 20000) {
  const cells = [...Array(9).keys()].map(k => [R(1e6), k]).sort((x, y) => x[0] - y[0]).map(x => x[1]), at = r => { const k = cells.pop(); return { x: k % 3, y: Math.floor(k / 3), z: 0, ...r }; };
  const B = { cols: 3, rows: 3, layers: 1, sources: [o('A', 0, 0, 0, at({ out: R(4) }))], targets: [o('A', 0, 0, 0, at({ entry: R(4) }))], walls: [], stumps: [o(R(3) ? 'A' : 'B', 0, 0, 0, at())], inventory: { ...INV, straight: 3, elbow: 4 } };
  const open = solve({ ...B, stumpZone: 'wall' }, 9999), q = solve(B, 9999); if (!open.count) continue; boards++; if (q.count < open.count) hit++;
  const want = new Set(q.sols.filter(Boolean).map(s => sig(toPlacements(B, s, E.portsFor)))), got = new Set(), pos = cells;
  const go = (i, m, s, e) => { if (i === pos.length) { if (m.size && E.simulateLayers(B, m).ok) { const used = new Set(E.simulateLayers(B, m).routes[0].path.map(g => g.index)); if ([...m.keys()].every(k => used.has(k))) got.add(sig(m)); } return; }
    go(i + 1, m, s, e); if (s < 3) for (const t of [0, 1]) { m.set(pos[i], S(t)); go(i + 1, m, s + 1, e); } if (e < 4) for (const t of [0, 1, 2, 3]) { m.set(pos[i], { type: 'elbow', rotation: t }); go(i + 1, m, s, e + 1); } m.delete(pos[i]); };
  go(0, new Map(), 0, 0); found += got.size; if (got.size !== want.size || [...got].some(x => !want.has(x))) diff++;
}
check(boards === 60 && diff === 0 && hit > 5 && found > 5, `Löser und Spiel gleich: ${boards} Bretter, ${found} Lösungen, bei ${hit} Brettern sperrt der Stumpf Wege, Abweichungen ${diff}`);

// Übungen: eindeutig, jeder Stumpf nötig, Seeds wiederholbar
check(proto.length === 5 && src.length === 5, 'fünf Übungen');
for (const [i, m] of proto.entries()) {
  const q = solve(m, 3), g = gen(src[i].spec, src[i].spec.seed), eng = q.count && E.simulateLayers(m, toPlacements(m, q.sols[0], E.portsFor)).ok;
  const need = m.stumps.every((s, k) => solve({ ...m, stumps: m.stumps.map((t, j) => j === k ? { ...t, zone: 'wall' } : t) }, 2).count > 1);
  check(q.count === 1 && eng && q.nodes === m.nodes, `${m.id}: genau eine Lösung, Spiel nimmt sie an, Suchaufwand ${m.nodes}`);
  check(need, `${m.id}: jeder Stumpf braucht seine Sperrzone (als bloße Wand gäbe es weitere Lösungen)`);
  check(g && JSON.stringify(g.level.stumps) === JSON.stringify(m.stumps) && JSON.stringify(g.level.walls) === JSON.stringify(m.walls), `${m.id}: Seed liefert dasselbe Brett`);
  check(m.hints.length === 3 && !/\d/.test(m.hints.join(' ')) && m.description.length <= 65 && m.floors.length === m.layers && m.floors.every(f => f.length <= 9), `${m.id}: Texte`);
  check(!m.sources.some(s => (E.stumpZones(m).get((s.z * m.rows + s.y) * m.cols + s.x) || []).some(z => z.id === s.id)), `${m.id}: keine Quelle in der eigenen Sperrzone`);
}
check(solve({ ...proto[2], stumpZone: 'flat' }, 2).count > 1 && solve({ ...proto[4], stumpZone: 'flat' }, 2).count > 1, 'K3 und K5 brauchen die Sperrzone über Etagen hinweg');
// V2.86.0: Kapitel 41 – Rohrpost als einziger Weg am Stumpf vorbei, Werksstrom-Stumpf
{
  require('../src/levels.js'); const S41 = window.HydraStory.find(c => c.chapter === 41).missions, by = id => S41.find(m => m.id === id), lots = { ...INV, straight: 14, elbow: 14, shaft: 5 };
  for (const id of ['VE1', 'VE4']) { const m = by(id), no = { ...m, tubes: [], inventory: lots }, a = solve(no, 1, 3e5), b = solve({ ...no, stumpZone: 'wall' }, 1, 3e5);
    check(!a.cut && a.count === 0 && b.count === 1, `${id}: ohne Rohrpost unlösbar, und zwar nur wegen der Sperrzonen`); }
  check(by('VE2').stumps.some(s => s.id === 'W') && by('VE3').fault.type === 'schnitt' && by('VE3').sources.some(s => s.raw && s.isMoved), 'Kapitel 41: Werksstrom-Stumpf und gekappte Werksquelle');
}
console.log(fails ? `FEHLER: ${fails}` : 'STUMPF: ALLE PRÜFUNGEN BESTANDEN'); process.exit(fails ? 1 : 0);
