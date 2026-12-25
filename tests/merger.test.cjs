// Prototyp Sammler (seit V2.74.0): Regeln in Engine.simulateLayers, Lösungszähler tools/layersolve.cjs und „Auto“,
// Übungen in levels/proto-sammler.json (aus tools/story-src/sammler-proto.json über tools/mergegen.cjs write).
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs'), { gen } = require('../tools/mergegen.cjs');
const read = f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'));
const proto = read('levels/proto-sammler.json').missions, src = read('tools/story-src/sammler-proto.json').missions;
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS: ' : 'FAIL: ') + msg); if (!ok) fails++; };
const INV = { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0 }, BIG = { straight: 9, elbow: 9, shaft: 9, splitter: 9, merger: 9, cross: 9 };
const o = (id, x, y, r) => ({ id, x, y, z: 0, color: '#' + id, ...r }), W = (x, y, out) => o('W', x, y, { out, raw: true });
const M = r => ({ type: 'merger', rotation: r }), S = r => ({ type: 'straight', rotation: r }), why = r => r.routes.find(x => !x.ok)?.reason || '';

// 4 × 2: Quelle links → Sammler ← Quelle von unten, Ausgang nach Osten zur Senke
const L = { cols: 4, rows: 2, layers: 1, sources: [o('A', 0, 0, { out: 1 }), o('A', 1, 1, { out: 0 })], targets: [o('A', 3, 0, { entry: 3 })], walls: [], inventory: BIG };
const ok = new Map([[1, M(0)], [2, S(0)]]);
let r = E.simulateLayers(L, ok);
check(JSON.stringify(E.mergerDirections(M(1))) === '{"inputs":[0,3],"output":2}', 'Sammler um 90° gedreht: Eingänge Norden und Westen, Ausgang Süden');
check(r.ok && r.routes.every(x => x.ok) && !r.waits.length, 'zwei Quellen einer Farbe, gesammelt, erreichen die Senke');
check(E.simulateLayers({ ...L, sources: [...L.sources].reverse() }, ok).ok, 'Reihenfolge der Quellen spielt keine Rolle');
check(/Ausgang/.test(why(E.simulateLayers(L, new Map([[1, M(2)], [2, S(0)]])))), 'Leitung am Ausgang wird abgelehnt');
check(/keinen Eingang/.test(why(E.simulateLayers(L, new Map([[1, M(3)], [2, S(0)]])))), 'Leitung an der geschlossenen Seite wird abgelehnt');
const one = { ...L, sources: [L.sources[0]] };
r = E.simulateLayers(one, ok);
check(!r.ok && /wartet auf die zweite/.test(why(r)) && r.routes[0].errAt === 1 && r.waits.length === 1 && r.waits[0].missing === 2, 'fehlt die zweite Leitung, wartet der Sammler');
r = E.simulateLayers({ ...L, rows: 3, sources: [L.sources[0], o('A', 1, 2, { out: 0 })] }, ok);
check(!r.ok && r.routes.every(x => /unterbrochen/.test(x.reason)) && r.routes[1].open.length === 1, 'unterbrochene zweite Leitung wird als Ursache genannt, nicht der Sammler');
check(/derselben Farbe/.test(why(E.simulateLayers({ ...L, sources: [L.sources[0], o('B', 1, 1, { out: 0 })], targets: [...L.targets, o('B', 3, 1, { entry: 3 })] }, ok))), 'verschiedene Farben lassen sich nicht sammeln');
const two = { ...L, rows: 2, sources: [o('A', 0, 0, { out: 1 }), o('A', 0, 1, { out: 1 })], targets: [o('A', 2, 0, { entry: 3 }), o('A', 2, 1, { entry: 3 })] };
check(/alle Quellen A/.test(why(E.simulateLayers(two, new Map([[1, S(0)], [5, S(0)]])))), 'zwei Quellen, je eine Senke: nicht erlaubt, jede Quelle braucht jede Senke');
// Sammler, dann Splitter: zwei Quellen, zwei Senken
const both = { ...L, rows: 3, sources: [o('A', 0, 1, { out: 1 }), o('A', 1, 2, { out: 0 })], targets: [o('A', 3, 1, { entry: 3 }), o('A', 2, 0, { entry: 2 })] };
check(E.simulateLayers(both, new Map([[5, M(0)], [6, { type: 'splitter', rotation: 0 }]])).ok, 'erst sammeln, dann teilen');
check(/Nicht alle Senken/.test(why(E.simulateLayers(both, new Map([[5, M(0)], [6, S(0)]])))), 'gesammelt, aber nicht geteilt: fehlende Senke wird gemeldet');
// Rückführung des Ausgangs in den eigenen Eingang liefert keinen Strom
const loop = { cols: 4, rows: 3, layers: 1, sources: [o('A', 0, 0, { out: 1 })], targets: [o('A', 0, 2, { entry: 1 })], walls: [], inventory: BIG };
check(/wartet auf die zweite/.test(why(E.simulateLayers(loop, new Map([[1, M(0)], [2, { type: 'elbow', rotation: 2 }], [6, { type: 'elbow', rotation: 3 }], [5, { type: 'elbow', rotation: 0 }]])))), 'eigener Ausgang als zweiter Eingang zählt nicht');
// Stadt- und Werksstrom: hinter dem Umspanner dieselbe Farbe, davor nicht
const mix = { cols: 5, rows: 2, layers: 1, sources: [W(0, 0, 1), o('A', 2, 1, { out: 0 })], targets: [o('A', 4, 0, { entry: 3 })], walls: [], trafos: [o('A', 1, 0, { in: 3, out: 1 })], inventory: BIG };
r = E.simulateLayers(mix, new Map([[2, M(0)], [3, S(0)]]));
check(r.ok, 'umgespannter Werksstrom und Stadtstrom derselben Farbe');
check(E.simulateLayers({ ...mix, checkpoints: [o('A', 3, 0)] }, new Map([[2, M(0)], [3, S(0)]])).ok, 'Messpunkt hinter dem Sammler gilt für beide Leitungen');
check(/derselben Farbe/.test(why(E.simulateLayers({ ...mix, trafos: [o('A', 3, 0, { in: 3, out: 1 })] }, new Map([[1, S(0)], [2, M(0)]])))), 'Werksstrom und Stadtstrom vor dem Umspanner: nicht erlaubt');
check(E.simulateLayers({ ...mix, sources: [W(0, 0, 1), W(1, 1, 0)], trafos: [o('A', 2, 0, { in: 3, out: 1 })] }, new Map([[1, M(0)], [3, S(0)]])).ok, 'zwei Werksleitungen vor einem Umspanner gesammelt');
check(!E.validateLevel({ cols: 4, rows: 4, sources: [o('A', 0, 0, { out: 1 })], targets: [o('A', 3, 3, { entry: 0 })], inventory: { straight: 1, merger: 1 } }).valid, 'Einsätze (ohne Etagen) lehnen den Sammler ab');

// „Auto“: Sammler richtet sich nach beiden ankommenden Leitungen aus, ein Bogen findet den offenen Eingang
let a = E.suggestLayer(L, new Map(), 1, 'merger', 0); check(a.rotation === 0 && a.aligned, 'Auto: Sammler zwischen zwei Leitungen');
a = E.suggestLayer(L, new Map([[1, M(0)]]), 2, 'straight', 1); check(a.rotation % 2 === 0, 'Auto: Gerade hinter dem Sammler');

// Löser gegen Spiel: auf kleinen Brettern alle Belegungen aus Geraden, Bögen, Splittern und Sammlern durchprobieren
let rs = 11; const R = n => { rs = (rs + 0x6D2B79F5) | 0; let t = Math.imul(rs ^ (rs >>> 15), 1 | rs); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return Math.floor(((t ^ (t >>> 14)) >>> 0) / 4294967296 * n); };
const KIND = [['straight', 2], ['elbow', 4], ['merger', 4], ['splitter', 4]], sig = m => [...m].map(([k, p]) => k + p.type[0] + p.type[1] + (p.type === 'straight' ? p.rotation % 2 : p.rotation)).sort().join();
let tries = 0, boards = 0, diff = 0, found = 0, split = 0;
while ((boards < 40 || split < 3) && tries++ < 400000) {
  const mode = boards < 40 ? R(3) : 1, cols = mode === 1 ? 4 : 3; // Sammler und Splitter zusammen brauchen vier Felder in der Breite
  const cells = [...Array(cols * 3).keys()].map(k => [R(1e6), k]).sort((x, y) => x[0] - y[0]).map(x => x[1]), at = () => { const k = cells.pop(); return [k % cols, Math.floor(k / cols)]; };
  const B = { cols, rows: 3, layers: 1, sources: [o('A', ...at(), { out: R(4) }), o('A', ...at(), { out: R(4) })], targets: [o('A', ...at(), { entry: R(4) })], walls: [], trafos: [], inventory: { ...INV, straight: 3, elbow: 3, merger: 1 } };
  if (mode === 1) { B.targets.push(o('A', ...at(), { entry: R(4) })); B.walls.push(o('#', ...at()), o('#', ...at())); Object.assign(B.inventory, { splitter: 1, straight: 1, elbow: 1 }); } else if (mode === 2) { B.sources[1] = W(B.sources[1].x, B.sources[1].y, B.sources[1].out); const q = R(4); B.trafos.push(o('A', ...at(), { in: q, out: (q + 1 + R(3)) % 4 })); } else B.walls.push(o('#', ...at()));
  const q = solve(B, 9999); if (!q.count && (mode === 1 || boards % 4 !== 3)) continue; boards++; if (mode === 1 && q.count) split++;
  const free = cells.slice(), got = new Set(), cnt = { straight: 0, elbow: 0, merger: 0, splitter: 0 };
  const rec = (i, m) => { if (i === free.length) { const e = E.simulateLayers(B, m); if (e.ok) { const flow = new Set(e.routes.flatMap(x => x.path.filter(p => p.kind === 'pipe').map(p => p.index))); if (flow.size === m.size) got.add(sig(m)); } return; }
    rec(i + 1, m); for (const [t, n] of KIND) if (cnt[t] < B.inventory[t]) { cnt[t]++; for (let k = 0; k < n; k++) { m.set(free[i], { type: t, rotation: k }); rec(i + 1, m); } m.delete(free[i]); cnt[t]--; } };
  rec(0, new Map()); found += got.size;
  const want = new Set(q.sols.map(s => sig(toPlacements(B, s, E.portsFor)))); if (want.size !== got.size || [...want].some(s => !got.has(s))) diff++;
}
check(!diff && found > 0 && split > 0, `Löser und Spiel finden dieselben Lösungen (${boards} Bretter, ${found} Lösungen, ${split} mit Splitter)`);

// Übungen: aus der Spec reproduzierbar, eindeutig, Hinweise ohne Ziffern; „Auto“ in Flussrichtung
check(proto.length === 5, '5 Übungen'); let parts = 0, right = 0;
for (const m of proto) {
  const Q = { ...m, inventory: { ...INV, ...m.inventory } }, s = solve(Q, 3), q = src.find(x => x.id === m.id), g = gen(q.spec, q.spec.seed);
  check(s.count === 1 && E.simulateLayers(Q, toPlacements(Q, s.sols[0], E.portsFor)).ok, `${m.id}: genau eine Lösung, vom Spiel bestätigt`);
  check(JSON.stringify([g.level.sources, g.level.targets, g.level.walls, g.level.trafos, g.level.inventory]) === JSON.stringify([m.sources, m.targets, m.walls, m.trafos, m.inventory]), `${m.id}: entspricht der Quelle`);
  check(m.hints.length === 3 && m.hints.every(h => !/\d/.test(h)) && m.description.length <= 65, `${m.id}: drei Hinweise ohne Ziffern, Aufgabe höchstens 65 Zeichen`);
  const sol = toPlacements(Q, s.sols[0], E.portsFor), map = new Map(), big = { ...Q, inventory: BIG };
  for (const rt of E.simulateLayers(Q, sol).routes) for (const p of rt.path) if (p.kind === 'pipe' && !map.has(p.index)) {
    const w = sol.get(p.index), t = E.suggestLayer(big, map, p.index, w.type, 0); parts++;
    if ((w.type === 'straight' ? t.rotation % 2 === w.rotation % 2 : t.rotation === w.rotation) || t.open) right++; else console.log(`  Auto anders: ${m.id} Feld ${p.index} ${w.type}`);
    map.set(p.index, { ...w }); } else if (p.kind === 'shaft') { map.set(p.index, sol.get(p.index)); map.set(p.link, sol.get(p.link)); }
}
check(right / parts > 0.9, `Auto: ${right} von ${parts} Teilen sofort richtig oder als offen erkannt`);
{ // V2.76.0: reverse mit only – nur eine Farbe wird umgekehrt, die andere teilt weiter; genau eine Lösung, vom Spiel bestätigt
  const spec = { reverse: { cols: 5, rows: 4, layers: 2, colors: ['A', 'B'], splitters: [1, 1], only: ['A'], shafts: [1, 1], len: [5, 9], tries: 3, genLimit: 60000 } }, g = gen(spec, 598), n = (o, id) => o.filter(q => q.id === id).length;
  check(g && [n(g.level.sources, 'A'), n(g.level.targets, 'A'), n(g.level.sources, 'B'), n(g.level.targets, 'B'), g.level.inventory.merger, g.level.inventory.splitter].join() === '2,1,1,2,1,1', 'only: Cyan sammelt, Violett teilt');
  check(solve(g.level, 3).count === 1 && E.simulateLayers(g.level, toPlacements(g.level, g.solution, E.portsFor)).ok, 'only: genau eine Lösung, vom Spiel bestätigt'); }
{ // V2.77.0: Störfälle mit Sammler – altes Netz ohne Durchfluss, Ziel = kleinste Zahl geänderter Felder, genau eine Lösung (Kapitel 33)
  if (!window.HydraStory) require('../src/levels.js');
  const { makeFault } = require('../tools/faultgen.cjs'), story = window.HydraStory.find(c => c.chapter === 33).missions.filter(m => m.fault);
  check(['bruch', 'abnehmer', 'verlegt', 'doppelt'].every(t => story.some(m => m.fault.type === t && m.inventory.merger)), 'Kapitel 33: vier Arten Störfall mit Sammler');
  const f = makeFault({ cols: 5, rows: 5, layers: 1, net: [['A', 2, 1]], mergers: 1, walls: 0.08, fault: 'bruch', seed: 4522 });
  check(f && f.level.prebuilt.some(p => p.type === 'merger') && f.level.walls.some(w => w.crack), 'Störfall-Generator: altes Netz mit Sammler und Riss');
  check(f && solve(f.level, 3).count === 1 && E.simulateLayers(f.level, toPlacements(f.level, f.solution, E.portsFor)).ok
    && !E.simulateLayers(f.level, new Map(f.level.prebuilt.map(p => [(p.z * f.level.rows + p.y) * f.level.cols + p.x, p]))).ok, 'Störfall-Generator: altes Netz gestört, Reparatur eindeutig');
  check(story.filter(m => m.sources.filter(q => q.id === m.sources[0].id).length > 1).some(m => m.hints[2].includes('Eine Leitung') && m.hints[2].includes('Die andere')), 'Kapitel 33: dritter Hinweis beschreibt beide Leitungen'); }
{ // V2.78.0: Nachwachsen mit Sammler – eine zweite Quelle derselben Farbe trägt phase und erscheint erst später (Kapitel 34)
  const { makePhases } = require('../tools/phasegen.cjs'), g = makePhases({ cols: 5, rows: 5, layers: 1, net: [['A', 2, 1]], mergers: 1, walls: 0.06, grow: [['+A']], rebuild: 1, budget: 60000, seed: 891 }), L = g && g.level;
  const s = L && L.sources.find(q => q.phase), t = L && L.targets[0];
  check(s && s.phase === 1 && !s.tok && !E.phaseHas(L, 0, s) && E.phaseNew(L, 1, s) && !E.phaseNew(L, 1, t) && L.sources.filter(q => E.phaseHas(L, 0, q)).length === 1, 'Phasen: zweite Quelle erst ab Phase zwei, Senke von Anfang an');
  check(L && !L.phases[0].inventory.merger && L.phases[1].inventory.merger === 1 && L.phases[1].minChanges === 4, 'Phasen: Sammler kommt als Nachschub, Ziel stimmt');
  const story = window.HydraStory.find(c => c.chapter === 34).missions;
  check(story.every(m => m.phases && m.sources.some(q => q.phase)) && story.some(m => m.phases.length === 3) && story.some(m => new Set(m.sources.filter(q => q.phase === 1).map(q => q.id)).size === 2), 'Kapitel 34: überall wächst eine Quelle derselben Farbe nach, einmal zwei zugleich, einmal drei Phasen'); }
{ // V2.79.0: Stadt- und Werksstrom in einer Farbe (Kapitel 35) – mix, Rohrpost auf Sammler-Brettern, Werksquelle wächst nach
  const { gen } = require('../tools/mergegen.cjs'), { solve } = require('../tools/layersolve.cjs'), { makePhases } = require('../tools/phasegen.cjs');
  const one = { cols: 5, rows: 5, layers: 1, net: [['A', 2, 1]], mergers: 1, walls: 0.04, mix: { A: 1 } }, g = gen(one, 239), L = g && g.level;
  check(L && L.sources.filter(s => s.raw).length === 1 && L.sources.filter(s => s.id === 'A').length === 1 && L.trafos.length === 1 && solve(L, 3).count === 1, 'mix: eine Cyan-Quelle wird Werksquelle mit Umspanner, genau eine Lösung');
  const noTrafo = { ...L, trafos: [], walls: [...L.walls, ...L.trafos.map(({ x, y, z }) => ({ x, y, z }))] }; check(L && solve(noTrafo, 2).count === 0, 'mix: ohne Umspanner nicht lösbar');
  const src = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '../tools/story-src/kapitel-35.json'), 'utf8')), two = gen(src.missions.find(m => m.id === 'UE4').spec, 513).level;
  check(two.sources.filter(s => s.raw).length === 2 && two.trafos.length === 1 && !two.sources.some(s => s.id === 'A'), 'mix: zwei Werksquellen, ein Umspanner hinter dem Sammler');
  const ms = window.HydraStory.find(c => c.chapter === 35).missions, col = m => m.trafos[0].id;
  check(ms.length === 9 && ms.every(m => m.sources.some(s => s.raw) && m.inventory.merger >= 1 && m.targets.some(t => t.id === col(m))), 'Kapitel 35: überall Werksstrom, Umspanner und Sammler');
  check(ms.filter(m => m.id !== 'UE4').every(m => m.sources.some(s => s.id === col(m)) && /Werksstrom/.test(m.hints[2]) && /Stadtleitung/.test(m.hints[2])), 'Kapitel 35: dritter Hinweis beschreibt Stadtleitung und Werksstrom');
  const p = ms.find(m => m.id === 'UE6'), w = p.sources.find(s => s.raw); check(w.phase === 1 && !E.phaseHas(p, 0, w) && E.phaseNew(p, 1, w) && p.phases[1].ids.join() === 'B' && !p.phases[0].inventory.merger, 'Phasen: Werksquelle wächst nach, Sammler als Nachschub'); }
console.log(fails ? `FEHLER: ${fails}` : 'Alle Sammler-Tests bestanden.'); process.exit(fails ? 1 : 0);
