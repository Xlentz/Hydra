// Prototyp Nachwachsen (seit V2.55.0): Übungen in levels/proto-phasen.json (aus tools/story-src/phasen-proto.json über
// tools/phasegen.cjs write). Je Phase: genau eine Lösung mit dem Bestand der Phase, Bestand wächst nie, Ziel = kleinste Eingriffe
// gegenüber der eindeutigen Lösung der Vorphase, nachgewachsene Quellen und Senken liegen nicht auf dem Netz der Vorphase.
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs');
const { minChanges } = require('../tools/faultgen.cjs');
const proto = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', 'proto-phasen.json'), 'utf8'));
// V2.56.0: auch die Story-Missionen mit Phasen
const storyPh = fs.readdirSync(path.join(__dirname, '..', 'levels')).filter(f => /^story-\d\d/.test(f)).flatMap(f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', f), 'utf8')).missions).filter(m => m.phases);
const TYPES = ['straight', 'elbow', 'splitter', 'cross', 'shaft'];
let fails = 0; const check = (ok, msg) => { console.log((ok ? 'PASS: ' : 'FAIL: ') + msg); if (!ok) fails++; };
check(proto.missions.length === 5, 'fünf Übungen');
for (const m of [...proto.missions, ...storyPh]) {
  const K = o => (o.z * m.rows + o.y) * m.cols + o.x; let prev = null, prevInv = null, ok = true, why = '';
  // V2.60.0: Hindernisse und feste Teile nie auf Quellen/Senken, auch nicht auf solchen, die erst später erscheinen
  const fixed = [...m.walls, ...m.sources, ...m.targets, ...(m.valves || []), ...(m.tubes || []).flatMap(t => [t.a, t.b])].map(K);
  if (new Set(fixed).size !== fixed.length) { ok = false; why = 'zwei feste Teile auf einem Feld'; }
  for (const [p, ph] of m.phases.entries()) {
    const ids = m.phases.slice(0, p + 1).flatMap(q => q.ids), inv = Object.fromEntries(TYPES.map(t => [t, ph.inventory[t] || 0]));
    const L = { ...m, sources: m.sources.filter(o => ids.includes(o.id)), targets: m.targets.filter(o => ids.includes(o.id)), inventory: inv };
    const r = solve(L, 3); if (r.count !== 1) { ok = false; why = `Phase ${p + 1}: ${r.count} Lösungen`; break; }
    const S = toPlacements(L, r.sols[0], E.portsFor);
    if (!E.simulateLayers(L, S).ok) { ok = false; why = `Phase ${p + 1}: Engine lehnt ab`; break; }
    if (prev) {
      if (TYPES.some(t => inv[t] < prevInv[t])) { ok = false; why = `Phase ${p + 1}: Bestand sinkt`; break; }
      const fresh = [...m.sources, ...m.targets].filter(o => ph.ids.includes(o.id));
      if (fresh.some(o => prev.has(K(o)))) { ok = false; why = `Phase ${p + 1}: neue Quelle/Senke auf altem Netz`; break; }
      if (E.simulateLayers(L, prev).ok) { ok = false; why = `Phase ${p + 1}: altes Netz löst schon`; break; }
      const mc = minChanges(prev, S, inv); if (mc !== ph.minChanges) { ok = false; why = `Phase ${p + 1}: Ziel ${ph.minChanges}, berechnet ${mc}`; break; }
      if (!ph.text) { ok = false; why = `Phase ${p + 1}: Funkspruch fehlt`; break; }
    }
    prev = S; prevInv = inv;
  }
  check(ok && m.hints.length === 3 && m.hints.every(h => !/\d/.test(h)), `${m.id} „${m.title}“: ${m.phases.length} Phasen eindeutig, Ziele stimmen, drei Hinweise ohne Ziffern${why ? ' – ' + why : ''}`);
}
if (fails) { console.log(`FEHLER: ${fails}`); process.exit(1); }
console.log(`PASS V2.55.0/V2.56.0: Nachwachsen – Prototyp und ${storyPh.length} Story-Missionen: alle Phasen eindeutig, Ziele und Nachschub stimmig.`);
