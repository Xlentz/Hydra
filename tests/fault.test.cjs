// V2.37.0: Prototyp „Störfall“ (Akt II) – Daten, Startbrett, eindeutige Reparatur, kleinste Zahl an Eingriffen.
const assert = require('assert'), fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('../tools/layersolve.cjs');
const { sig, minChanges } = require('../tools/faultgen.cjs');
const TYPES = ['straight', 'elbow', 'splitter', 'merger', 'cross', 'shaft'];
const proto = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'levels', 'proto-stoerfall.json'), 'utf8'));
assert.ok(proto.missions.length >= 3, 'mindestens drei Störfälle');
// V2.40.0: Störfälle der Story (Akt II) werden genauso geprüft
const LV = path.join(__dirname, '..', 'levels'), storyFaults = fs.readdirSync(LV).filter(f => /^story-\d+-.*\.json$/.test(f))
  .flatMap(f => JSON.parse(fs.readFileSync(path.join(LV, f), 'utf8')).missions.filter(m => m.fault));
const protoCount = proto.missions.length; proto.missions = proto.missions.concat(storyFaults);
const ids = new Set();
for (const m of proto.missions) {
  const tag = `Störfall ${m.id}`; assert.ok(!ids.has(m.id), `${tag}: id eindeutig`); ids.add(m.id);
  assert.ok(m.title && m.description && m.before && m.before.text && m.after && m.after.text, `${tag}: Texte vollständig`);
  assert.ok(m.hints.length === 3 && m.hints.every(h => !/\d/.test(h)), `${tag}: drei Hinweise ohne Ziffern`);
  assert.ok(['bruch', 'abnehmer', 'doppelt', 'verlegt', 'gekappt', 'schnitt'].includes(m.fault.type) && m.fault.minChanges >= 2, `${tag}: Art und Ziel des Störfalls`);
  const T = m.fault.type; // V2.44.0: doppelt = Bruch + Abnehmer, verlegt = umgezogene Quelle; V2.54.0: gekappt = zwei neue Quellen statt einer alten
  assert.strictEqual(m.walls.filter(w => w.crack).length, T === 'bruch' || T === 'doppelt' ? 1 : 0, `${tag}: Zahl der Bruchstellen`);
  assert.strictEqual(m.targets.filter(t => t.isNew).length, T === 'abnehmer' || T === 'doppelt' ? 1 : 0, `${tag}: Zahl der neuen Senken`);
  const moved = m.sources.filter(q => q.isMoved); assert.strictEqual(moved.length, T === 'verlegt' || T === 'schnitt' ? 1 : T === 'gekappt' ? 2 : 0, `${tag}: Zahl der umgezogenen bzw. neuen Quellen`);
  if (T === 'gekappt') { const [a, c] = moved; // V2.54.0: zwei neue Quellen verschiedener Farbe mit demselben alten Ort, höchstens drei Schritte entfernt
    assert.ok(a.id !== c.id && JSON.stringify(a.from) === JSON.stringify(c.from), `${tag}: zwei neue Quellen, ein alter Ort`);
    for (const q of moved) assert.ok(Math.abs(q.from.x - q.x) + Math.abs(q.from.y - q.y) + (q.from.z === q.z ? 0 : 9) <= 3, `${tag}: alter Ort nah an beiden neuen Quellen`); }
  if (T === 'schnitt') { const [q] = moved, f = q.from; // V2.84.0: am alten Ort steht ein Stumpf derselben Farbe, dort und in seiner Sperrzone lag das alte Netz noch
    assert.ok((m.stumps || []).some(o => o.id === q.id && o.x === f.x && o.y === f.y && o.z === f.z), `${tag}: Stumpf am alten Quellort`);
    assert.ok(Math.abs(f.x - q.x) + Math.abs(f.y - q.y) <= 4 && Math.abs(f.z - q.z) <= 1, `${tag}: neue Quelle in der Nähe`); }
  for (const q of moved) { const f = q.from; assert.ok(f && (T === 'gekappt' || T === 'schnitt' || (f.z === q.z && Math.abs(f.x - q.x) + Math.abs(f.y - q.y) <= 2)), `${tag}: alter Quellort nah und auf derselben Etage`);
    assert.ok(![...m.walls, ...m.sources, ...m.targets].some(o => o.x === f.x && o.y === f.y && (o.z || 0) === (f.z || 0)), `${tag}: alter Quellort ist frei`); }
  const K = o => (o.z * m.rows + o.y) * m.cols + o.x;
  const blocked = new Set([...m.walls, ...m.sources, ...m.targets, ...(m.stumps || [])].map(K));
  const start = new Map(m.prebuilt.map(o => [K(o), o.type === 'shaft' ? { type: 'shaft', rotation: o.rotation, link: K(o.link) } : { type: o.type, rotation: o.rotation }]));
  assert.ok([...start.keys()].every(k => !blocked.has(k)), `${tag}: altes Netz liegt nur auf freien Feldern`);
  const L = { ...m, inventory: Object.fromEntries(TYPES.map(t => [t, m.inventory[t] || 0])) };
  // Startbrett passt ins Inventar, ist ein gültiges Brett, löst die Mission aber noch nicht
  const used = Object.fromEntries(TYPES.map(t => [t, 0])); for (const p of start.values()) used[p.type] += p.type === 'shaft' ? 0.5 : 1;
  assert.ok(TYPES.every(t => used[t] <= L.inventory[t]), `${tag}: Startbrett im Inventar`);
  const r0 = E.simulateLayers(L, start); assert.ok(!r0.ok && !r0.errors.length, `${tag}: Startbrett gültig, aber ohne Durchfluss`);
  // genau eine Reparatur; Ziel = kleinste Zahl an Eingriffen; mit den liegen gelassenen Teilen fließt der Strom
  const r = solve(L, 3); assert.strictEqual(r.count, 1, `${tag}: genau eine Lösung`);
  const S2 = toPlacements(L, r.sols[0], E.portsFor);
  assert.strictEqual(minChanges(start, S2, L.inventory), m.fault.minChanges, `${tag}: Ziel = kleinste Zahl an Eingriffen`);
  const fin = new Map(S2); for (const [k, p] of start) if (!S2.has(k) && !(p.type === 'shaft' && S2.has(p.link) && sig(S2.get(p.link)) !== sig(start.get(p.link)))) fin.set(k, p); // V2.84.0: wird ein Schachtende überbaut, verschwindet das andere mit
  const over = TYPES.some(t => { let n = 0; for (const p of fin.values()) if (p.type === t) n += p.type === 'shaft' ? 0.5 : 1; return n > L.inventory[t]; });
  if (!over) assert.ok(E.simulateLayers(L, fin).ok, `${tag}: Reparatur mit liegen gelassenen Teilen fließt`);
  // Gerade um 180° gedreht zählt nicht als Eingriff
  assert.strictEqual(sig({ type: 'straight', rotation: 0 }), sig({ type: 'straight', rotation: 2 }));
  assert.notStrictEqual(sig({ type: 'straight', rotation: 1 }), sig({ type: 'splitter', rotation: 1 }), 'Splitter und Gerade unterscheidbar');
}
// V2.59.0: Wird ein Schachtende überbaut, verschwindet auch das andere Ende – beide Felder zählen (Ziel sonst unerreichbar)
{ const T = { straight: 1, elbow: 0, splitter: 0, cross: 0, shaft: 1 }, sh = link => ({ type: 'shaft', rotation: 0, link }), st = { type: 'straight', rotation: 0 };
  const start = new Map([[0, sh(9)], [9, sh(0)]]);
  assert.strictEqual(minChanges(start, new Map([[0, st]]), T), 2, 'überbautes Schachtende: zwei Eingriffe');
  assert.strictEqual(minChanges(start, new Map([[1, st]]), T), 1, 'Schacht daneben bleibt liegen: ein Eingriff'); }
console.log(`PASS V2.37.0/V2.40.0: ${protoCount} Prototyp- und ${storyFaults.length} Story-Störfälle mit gültigem Startbrett, eindeutiger Reparatur und kleinster Eingriffzahl.`);
