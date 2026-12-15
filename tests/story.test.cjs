// V2.26.0: Prototyp Story „Hydra wächst“ – Daten, Eindeutigkeit, Werkstatt-Reparatur; Generator für Ebenen-Level.
const assert = require('assert'), fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs');
const { generate } = require('../tools/layergen.cjs');
const files = fs.readdirSync(path.join(__dirname, '..', 'levels')).filter(f => /^story-\d+.*\.json$/.test(f)).sort();
assert.ok(files.length >= 1, 'mindestens ein Story-Kapitel');
let missions = 0, repairs = 0;
for (const f of files) {
  const c = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', f), 'utf8'));
  const ids = new Set();
  c.missions.forEach((m, mi) => {
    const tag = `${f} ${m.id}`;
    assert.ok(!ids.has(m.id), `${tag}: id eindeutig`); ids.add(m.id);
    assert.ok(m.title && m.description && m.before && m.before.from && m.before.text && m.after && m.after.text, `${tag}: Texte vollständig`);
    assert.ok(m.hints.length === 3 && m.hints.every(h => !/\d/.test(h)), `${tag}: drei Hinweise ohne Koordinaten`);
    assert.ok(m.cols <= 8 && m.rows <= 8 && m.layers >= 1 && m.layers <= 4, `${tag}: Größe im Rahmen`);
    if (m.kind === 'repair') {
      repairs++;
      assert.ok(m.part && Array.isArray(m.fixed) && m.fixed.length === 2, `${tag}: Reparatur mit fest eingebautem Schacht`);
      assert.ok(c.missions.slice(0, mi).some(x => x.reward === m.part), `${tag}: Teil wurde vorher gefunden`);
      // fest eingebauter Schacht wie geliefert (verdreht) → kein Fluss; die beschriebene Lösung (Hinweis drei) → Fluss
      const N = m.cols * m.rows, K = o => (o.z * m.rows + o.y) * m.cols + o.x;
      const base = new Map(m.fixed.map(o => [K(o), { type: 'shaft', rotation: o.rotation, link: K(o.link) }]));
      const lvl = { ...m, inventory: { ...m.inventory, shaft: m.inventory.shaft + 1 } };
      assert.ok(!E.simulateLayers(lvl, base).ok, `${tag}: verdrehter Schacht leitet nicht`);
      let ok = 0;
      for (let r1 = 0; r1 < 4; r1++) for (let r2 = 0; r2 < 4; r2++) for (let k = 0; k < N * m.layers; k++) for (let e = 0; e < 4; e++) {
        const pm = new Map(base); const [a, b] = [...base.keys()];
        pm.set(a, { ...pm.get(a), rotation: r1 }); pm.set(b, { ...pm.get(b), rotation: r2 });
        if (pm.has(k) || m.walls.concat(m.sources, m.targets).some(o => K(o) === k)) continue;
        pm.set(k, { type: 'elbow', rotation: e });
        if (E.simulateLayers(lvl, pm).ok) ok++;
      }
      assert.strictEqual(ok, 1, `${tag}: Reparatur hat genau eine Lösung (gefunden ${ok})`);
      return;
    }
    missions++;
    const L = { ...m, inventory: { straight: 0, elbow: 0, shaft: 0, ...m.inventory } };
    const r = solve(L, 10);
    assert.strictEqual(r.count, 1, `${tag}: genau eine Lösung (gefunden ${r.count})`);
    const pm = toPlacements(L, r.sols[0], E.portsFor);
    assert.ok(E.simulateLayers(L, pm).ok, `${tag}: Engine bestätigt die Lösung`);
    const used = { straight: 0, elbow: 0, shaft: 0 };
    for (const p of pm.values()) used[p.type] += p.type === 'shaft' ? 0.5 : 1;
    assert.deepStrictEqual(used, L.inventory, `${tag}: Inventar entspricht genau der Lösung`);
  });
}
// Generator: deterministisch und eindeutig lösbar
const spec = { cols: 5, rows: 5, layers: 3, colors: ['A', 'B'], shafts: [1, 2], len: [5, 8], seed: 4242 };
const g1 = generate(spec), g2 = generate(spec);
assert.ok(g1 && g1.count === 1, 'Generator: Level mit genau einer Lösung');
assert.deepStrictEqual(g1.level, g2.level, 'Generator: gleicher Seed, gleiches Level');
assert.ok(E.simulateLayers(g1.level, toPlacements(g1.level, g1.solution, E.portsFor)).ok, 'Generator: Engine bestätigt die Lösung');
console.log(`PASS V2.26.0: Story – ${files.length} Kapitel, ${missions} Missionen (je genau eine Lösung) und ${repairs} Werkstatt-Reparatur; Generator für Ebenen-Level geprüft.`);
