// V2.26.0: Prototyp Story „Hydra wächst“ – Daten, Eindeutigkeit, Werkstatt-Reparatur; Generator für Ebenen-Level.
const assert = require('assert'), fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs');
const { generate } = require('../tools/layergen.cjs');
const files = fs.readdirSync(path.join(__dirname, '..', 'levels')).filter(f => /^story-\d+.*\.json$/.test(f)).sort();
assert.ok(files.length >= 1, 'mindestens ein Story-Kapitel');
let missions = 0, repairs = 0;
const ids = new Set(); // V2.56.0: Missions-IDs über alle Kapitel eindeutig (vorher je Kapitel)
for (const f of files) {
  const c = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', f), 'utf8'));
  c.missions.forEach((m, mi) => {
    const tag = `${f} ${m.id}`;
    assert.ok(!ids.has(m.id), `${tag}: id eindeutig`); ids.add(m.id);
    assert.ok(m.title && m.description && m.before && m.before.from && m.before.text && m.after && m.after.text, `${tag}: Texte vollständig`);
    assert.ok(m.hints.length === 3 && m.hints.every(h => !/\d/.test(h)), `${tag}: drei Hinweise ohne Koordinaten`);
    assert.ok(m.cols <= 8 && m.rows <= 8 && m.layers >= 1 && m.layers <= 4, `${tag}: Größe im Rahmen`);
    if (m.kind === 'repair' && m.phases) { // V2.56.0: Werkstatt mit Phasen (Reserveverteiler): kein fest eingebautes Teil, Phasen prüft tests/phase.test.cjs
      repairs++; assert.ok(m.part && c.missions.slice(0, mi).some(x => x.reward === m.part), `${tag}: Teil wurde vorher gefunden`);
    } else if (m.kind === 'repair' && m.fault) { // V2.40.0: Werkstatt als Störfall (Dichtmanschette): kein fest eingebautes Teil
      repairs++; assert.ok(m.part && c.missions.slice(0, mi).some(x => x.reward === m.part), `${tag}: Teil wurde vorher gefunden`);
    } else if (m.kind === 'repair' && (m.tubes || []).length) { // V2.47.0: Werkstatt Rohrpostkapsel – die Rohrpost ist das geprüfte Teil
      repairs++; assert.ok(m.part && c.missions.slice(0, mi).some(x => x.reward === m.part), `${tag}: Teil wurde vorher gefunden`);
    } else if (m.kind === 'repair' && (m.trafos || []).length) { // V2.68.0: Werkstatt Trafospule – der Umspanner ist das geprüfte Teil
      repairs++; assert.ok(m.part && c.missions.slice(0, mi).some(x => x.reward === m.part), `${tag}: Teil wurde vorher gefunden`);
    } else if (m.kind === 'repair' && (m.inventory || {}).merger) { // V2.75.0: Werkstatt Sammelschiene – der Sammler ist das geprüfte Teil
      repairs++; assert.ok(m.part && c.missions.slice(0, mi).some(x => x.reward === m.part), `${tag}: Teil wurde vorher gefunden`);
    } else if (m.kind === 'repair' && (m.stumps || []).length) { // V2.82.0: Werkstatt Isolator – geprüft wird der Abstand zum Stumpf
      repairs++; assert.ok(m.part && c.missions.slice(0, mi).some(x => x.reward === m.part), `${tag}: Teil wurde vorher gefunden`);
    } else if (m.kind === 'repair') {
      repairs++;
      if (m.part === 'valve') { m.fixed = m.fixed || []; assert.ok((m.valves || []).length >= 1, `${tag}: Reparatur mit Ventil`); }
      else assert.ok(m.part && Array.isArray(m.fixed) && m.fixed.length >= 1, `${tag}: Reparatur mit fest eingebautem Teil`);
      // Steuerkern (Kapitel 5): ein Verbund aus fest eingebautem Splitter und Kreuzung
      assert.ok(m.fixed.every(o => o.type === m.part || (m.part === 'core' && (o.type === 'splitter' || o.type === 'cross'))), `${tag}: fest eingebaut ist das reparierte Teil`);
      if (m.part === 'core') assert.ok(new Set(m.fixed.map(o => o.type)).size === 2, `${tag}: Steuerkern aus Splitter und Kreuzung`);
      assert.ok(c.missions.slice(0, mi).some(x => x.reward === m.part), `${tag}: Teil wurde vorher gefunden`);
      // fest eingebautes Teil wie geliefert (verdreht) → kein Fluss; per Brute Force genau eine Lösung
      const N = m.cols * m.rows, K = o => (o.z * m.rows + o.y) * m.cols + o.x;
      const base = new Map(m.fixed.map(o => [K(o), o.type === 'splitter' || o.type === 'cross' ? { type: o.type, rotation: o.rotation || 0 } : { type: 'shaft', rotation: o.rotation, link: K(o.link) }]));
      const fx = t => m.fixed.filter(o => o.type === t).length;
      const lvl = { ...m, inventory: { straight: 0, elbow: 0, ...m.inventory, splitter: (m.inventory.splitter || 0) + fx('splitter'), cross: (m.inventory.cross || 0) + fx('cross'), shaft: (m.inventory.shaft || 0) + fx('shaft') / 2 } };
      assert.ok(!E.simulateLayers(lvl, base).ok, `${tag}: Teil wie geliefert (ohne freie Bauteile) leitet nicht`);
      const keys = [...base.keys()], blocked = new Set(m.walls.concat(m.sources, m.targets).map(K));
      const items = []; for (const t of ['straight', 'elbow']) for (let i = 0; i < (m.inventory[t] || 0); i++) items.push(t);
      assert.ok(!m.inventory.shaft && !m.inventory.splitter, `${tag}: Reparatur ohne freie Schächte/Splitter (Brute Force)`);
      let ok = 0; // Gerade: Drehung 0/2 und 1/3 sind gleichwertig und werden nur einmal gezählt
      const place = (pm, i, from) => {
        if (i === items.length) { if (E.simulateLayers(lvl, pm).ok) ok++; return; }
        for (let k = from; k < N * m.layers; k++) { if (pm.has(k) || blocked.has(k)) continue;
          for (let e = 0; e < (items[i] === 'straight' ? 2 : 4); e++) { pm.set(k, { type: items[i], rotation: e }); place(pm, i + 1, items[i + 1] === items[i] ? k + 1 : 0); pm.delete(k); } }
      };
      const rot = (j, pm) => { if (j === keys.length) return place(pm, 0, 0);
        for (let r = 0; r < (base.get(keys[j]).type === 'cross' ? 1 : 4); r++) { pm.set(keys[j], { ...base.get(keys[j]), rotation: r }); rot(j + 1, pm); } };
      rot(0, new Map(base));
      assert.strictEqual(ok, 1, `${tag}: Reparatur hat genau eine Lösung (gefunden ${ok})`);
      return;
    }
    missions++;
    const L = { ...(m.phases ? E.phaseBoard(m, m.phases.length - 1) : m), inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...m.inventory } };
    const r = solve(L, 10);
    assert.strictEqual(r.count, 1, `${tag}: genau eine Lösung (gefunden ${r.count})`);
    const pm = toPlacements(L, r.sols[0], E.portsFor);
    assert.ok(E.simulateLayers(L, pm).ok, `${tag}: Engine bestätigt die Lösung`);
    const used = { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0 };
    for (const p of pm.values()) used[p.type] += p.type === 'shaft' ? 0.5 : 1;
    if (m.fault || m.phases) { // Störfall (V2.40.0): Inventar = altes Netz; Phasen (V2.56.0): Bestand der letzten Phase – die Lösung braucht höchstens so viele Teile
      for (const k of Object.keys(used)) assert.ok(used[k] <= L.inventory[k], `${tag}: Lösung passt ins Inventar (${k})`);
    } else assert.deepStrictEqual(used, L.inventory, `${tag}: Inventar entspricht genau der Lösung`);
  });
}
// Generator: deterministisch und eindeutig lösbar
const spec = { cols: 5, rows: 5, layers: 3, colors: ['A', 'B'], shafts: [1, 2], len: [5, 8], seed: 4242 };
const g1 = generate(spec), g2 = generate(spec);
assert.ok(g1 && g1.count === 1, 'Generator: Level mit genau einer Lösung');
assert.deepStrictEqual(g1.level, g2.level, 'Generator: gleicher Seed, gleiches Level');
assert.ok(E.simulateLayers(g1.level, toPlacements(g1.level, g1.solution, E.portsFor)).ok, 'Generator: Engine bestätigt die Lösung');
// V2.33.0: Logbuch (Ort ist eine Wand der Mission, IDs eindeutig) und genau eine Entscheidung mit zwei Möglichkeiten (Ende Akt I)
{ const all = files.flatMap(f => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', f), 'utf8')).missions), logs = all.filter(m => m.logbook), dec = all.filter(m => m.decision);
  assert.strictEqual(new Set(logs.map(m => m.logbook.id)).size, logs.length, 'Logbuch: IDs eindeutig');
  for (const m of logs) assert.ok(m.walls.some(w => w.x === m.logbook.x && w.y === m.logbook.y && w.z === m.logbook.z), `${m.id}: Logbuch-Ort ist eine Wand`);
  assert.ok(logs.length >= 4, 'Logbuch: mindestens vier Einträge in Akt I');
  assert.strictEqual(dec.length, 1, 'genau eine Entscheidung'); assert.strictEqual(dec[0].decision.options.length, 2, 'Entscheidung: zwei Möglichkeiten'); }
console.log(`PASS V2.36.0: Story – ${files.length} Kapitel, ${missions} Missionen (je genau eine Lösung) und ${repairs} Werkstatt-Reparaturen; Generator für Ebenen-Level geprüft.`);
{ // V2.54.0: kein Brett doppelt (Kapitel 16 M6 hatte dasselbe Brett wie Kapitel 12 Z3, Spec und Seed waren gleich)
  const seen = new Map();
  for (const f of files) for (const m of JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', f), 'utf8')).missions) {
    const k = JSON.stringify([m.cols, m.rows, m.layers, m.sources, m.targets, m.walls, m.tubes || null, m.trafos || null, m.stumps || null]);
    assert.ok(!seen.has(k), `${f} ${m.id}: gleiches Brett wie ${seen.get(k)}`); seen.set(k, `${f} ${m.id}`); }
  console.log(`PASS V2.54.0: alle ${seen.size} Story-Bretter verschieden.`); }
{ // V2.69.0: Fundtext der Werkstatt-Teile – jedes gefundene Teil ist in STORY_PARTS bekannt, Kapitel und Geschlecht (f/n) stimmen
  const app = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.js'), 'utf8'), P = new Function('return ' + app.match(/const STORY_PARTS=(\{.*?\}\});/)[1])();
  const f = ['Kreuzung', 'Dichtmanschette', 'Messsonde', 'Rohrpostkapsel', 'Rückstaupumpe', 'Trafospule', 'Schütztafel', 'Sammelschiene', 'Warnsirene', 'Kabeltrommel', 'Löschpumpe'], n = ['Ventil', 'Steuerventil', 'Weichenstellwerk', 'Schleusentor', 'Notaggregat', 'Schaltfeld', 'Turbinenlager', 'Handrad', 'Bandlaufwerk', 'Relais'];
  for (const p of Object.values(P)) assert.deepStrictEqual([!!p.f, !!p.n], [f.includes(p.name), n.includes(p.name)], `${p.name}: Geschlecht für „defekte/defektes/defekter“`);
  let c = 0; for (const x of files) { const ch = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', x), 'utf8')); for (const m of ch.missions) if (m.reward) { c++; assert.ok(P[m.reward] && P[m.reward].ch === ch.chapter, `${m.id}: Fundstück ${m.reward} in STORY_PARTS`); } }
  console.log(`PASS V2.69.0: Fundtext für ${c} Werkstatt-Teile.`); }
{ // V2.85.0: Easter Egg 8 (Krebs) – genau ein Feld in der ganzen Story, frei in jeder Phase und in jeder Lösung
  const E = global.window.HydraEngine, { solve } = require('../tools/layersolve.cjs'), { toPlacements } = require('../tools/layersolve.cjs'), hit = [];
  for (const f of files) for (const m of JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', f), 'utf8')).missions) if (m.crab) hit.push(m);
  assert.strictEqual(hit.length, 1, 'genau ein Krebs'); const m = hit[0], at = o => (o.z * m.rows + o.y) * m.cols + o.x, c = at(m.crab);
  (m.phases || [m]).forEach((ph, p) => { const b = m.phases ? E.phaseBoard(m, p) : m, L = { ...b, inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...ph.inventory } };
    assert.ok(![...L.walls, ...L.sources, ...L.targets, ...(L.stumps || [])].some(o => at(o) === c), 'Krebs auf festem Feld'); assert.ok(!toPlacements(L, solve(L, 1).sols[0], E.portsFor).has(c), `Krebs liegt in Phase ${p + 1} auf dem Lösungsweg`); });
  console.log(`PASS V2.85.0: Krebs auf freiem Feld in ${m.id}.`); }
