// Generator für Phasen-Missionen „Nachwachsen“ (Prototyp Akt IV „Zwei Köpfe“, seit V2.55.0). Hilfswerkzeug, nicht Teil des Builds.
// Idee: Eine Mission hat 2–3 Phasen. Ist das Netz einer Phase geschlossen, wachsen neue Quellen (mit Senken) nach; das gebaute
// Netz bleibt stehen und wird umgebaut. Vorgehen:
//   1. layergen erzeugt das Brett der letzten Phase LF mit genau einer Lösung SF (alle Farben).
//   2. spec.grow legt fest, welche Farben in welcher Phase nachwachsen, z. B. [["B"]] (2 Phasen) oder [["B"],["C"]] (3 Phasen)
//      oder [["B","C"]] (zwei neue Quellen auf einmal). Phase 1 enthält die übrigen Farben.
//   3. Rückwärts: Für jede frühere Phase k wird unter den Lösungen des Bretts ohne die später nachwachsenden Farben das Netz N_k
//      gewählt, das dem Netz der nächsten Phase am nächsten liegt (kleinste Eingriffe), keine späteren Quellen/Senken belegt und
//      (spec.rebuild) mindestens so viele eigene Felder umbauen muss.
//   4. Vorwärts: Inventar T_1 = Teile von N_1 (Phase 1 eindeutig lösbar), T_{k+1} = max(T_k, Teile von N_{k+1}) je Bauteil
//      (Nachschub = Differenz). Jede Phase ab 2 muss mit T_{k+1} genau eine Lösung haben; Ziel = kleinste Zahl an Eingriffen
//      gegenüber dem Netz zu Beginn der Phase (wie beim Störfall, faultgen.minChanges).
// Aufruf: node tools/phasegen.cjs '<spec>' von bis   |   node tools/phasegen.cjs write [--check]
const fs = require('fs'), path = require('path');
const { generate } = require('./layergen.cjs');
const { solve, toPlacements } = require('./layersolve.cjs');
const { sig, minChanges } = require('./faultgen.cjs');
global.window = global.window || global; require('../src/engine.js'); const E = window.HydraEngine;
const TYPES = ['straight', 'elbow', 'splitter', 'cross', 'shaft'];
const count = map => { const c = Object.fromEntries(TYPES.map(t => [t, 0])); for (const p of map.values()) c[p.type] += p.type === 'shaft' ? 0.5 : 1; return c; };
const sub = (L, ids) => ({ ...L, sources: L.sources.filter(s => ids.includes(s.id)), targets: L.targets.filter(t => ids.includes(t.id)) });
const rebuildOf = (a, b) => { let n = 0; for (const [k, p] of a) if (sig(b.get(k)) !== sig(p)) n++; return n; }; // Felder des alten Netzes, die sich ändern

function makePhases(spec) {
  const r = generate(spec); if (!r || r.count !== 1) return null;
  const LF = { ...r.level, inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, cross: 0, ...r.level.inventory } };
  const N = LF.cols * LF.rows, idx = o => (o.z * LF.rows + o.y) * LF.cols + o.x;
  const SF = toPlacements(LF, r.solution, E.portsFor); if (!E.simulateLayers(LF, SF).ok) return null;
  const grown = spec.grow.flat(), base = [...new Set(LF.sources.map(s => s.id))].filter(id => !grown.includes(id));
  if (!base.length) return null;
  const idsAt = [base]; for (const g of spec.grow) idsAt.push([...idsAt[idsAt.length - 1], ...g]);
  const P = idsAt.length, nets = new Array(P); nets[P - 1] = SF;
  const big = Object.fromEntries(TYPES.map(t => [t, LF.inventory[t] + (t === 'straight' || t === 'elbow' ? 3 : t === 'shaft' ? 1 : 0)]));
  const minRebuild = spec.rebuild || 0;
  for (let k = P - 2; k >= 0; k--) {
    const Lk = sub(LF, idsAt[k]), later = [...LF.sources, ...LF.targets].filter(o => !idsAt[k].includes(o.id)).map(idx);
    let best = null;
    for (const sol of solve({ ...Lk, inventory: big }, 400).sols) {
      const Nk = toPlacements(Lk, sol, E.portsFor);
      if (later.some(c => Nk.has(c))) continue;
      const rb = rebuildOf(Nk, nets[k + 1]); if (rb < minRebuild) continue;
      const T = count(Nk), m = minChanges(Nk, nets[k + 1], Object.fromEntries(TYPES.map(t => [t, Math.max(T[t], count(nets[k + 1])[t])])));
      if (!best || m < best.m || (m === best.m && rb > best.rb)) best = { Nk, m, rb };
    }
    if (!best) return null; nets[k] = best.Nk;
  }
  // Vorwärts: Inventar und Eindeutigkeit je Phase
  const phases = []; let T = count(nets[0]);
  if (solve({ ...sub(LF, idsAt[0]), inventory: T }, 3).count !== 1) return null;
  phases.push({ ids: idsAt[0], inventory: { ...T } });
  let nodes = 0;
  for (let k = 1; k < P; k++) {
    const C = count(nets[k]); T = Object.fromEntries(TYPES.map(t => [t, Math.max(T[t], C[t])]));
    const q = solve({ ...sub(LF, idsAt[k]), inventory: T }, 3); if (q.count !== 1) return null; nodes = Math.max(nodes, q.nodes);
    const m = minChanges(nets[k - 1], nets[k], T); if (m < 1) return null;
    phases.push({ ids: spec.grow[k - 1], inventory: { ...T }, minChanges: m, rebuild: rebuildOf(nets[k - 1], nets[k]) });
  }
  const used = new Set([...SF.keys()].map(k => Math.floor(k / N))); if (used.size < LF.layers) return null;
  const clean = inv => Object.fromEntries(TYPES.filter(t => inv[t] > 0).map(t => [t, inv[t]]));
  const level = { cols: LF.cols, rows: LF.rows, layers: LF.layers, sources: LF.sources, targets: LF.targets, walls: LF.walls,
    ...(LF.valves && LF.valves.length ? { valves: LF.valves } : {}), ...(LF.checkpoints && LF.checkpoints.length ? { checkpoints: LF.checkpoints } : {}),
    phases: phases.map(p => ({ ...p, inventory: clean(p.inventory) })) };
  return { level, nets, nodes };
}
module.exports = { makePhases };

const H = path.join(__dirname, '..') + path.sep;
function write(check) {
  const src = JSON.parse(fs.readFileSync(H + 'tools/story-src/phasen-proto.json', 'utf8'));
  const missions = src.missions.map(m => { const g = makePhases(m.spec); if (!g) throw new Error('Phasen ' + m.id + ': Seed liefert kein Level');
    const { spec, growText, ...rest } = m; if ((growText || []).length !== g.level.phases.length - 1) throw new Error('Phasen ' + m.id + ': growText braucht einen Text je nachwachsender Phase');
    return { ...rest, ...g.level, phases: g.level.phases.map((p, k) => k ? { ...p, text: growText[k - 1] } : p) }; });
  const txt = JSON.stringify({ missions }, null, 1) + '\n', f = H + 'levels/proto-phasen.json';
  if (check) { const same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === txt; console.log((same ? 'OK ' : 'ABWEICHUNG ') + 'proto-phasen.json'); if (!same) process.exitCode = 1; }
  else { fs.writeFileSync(f, txt); console.log('geschrieben proto-phasen.json (' + missions.length + ')'); }
}
if (require.main === module && process.argv[2] === 'write') write(process.argv.includes('--check'));
else if (require.main === module) {
  const spec = JSON.parse(process.argv[2]);
  for (let seed = +process.argv[3]; seed <= +process.argv[4]; seed++) {
    let g = null; try { g = makePhases({ ...spec, seed }); } catch (e) { console.log(seed, 'Fehler', e.message); continue; }
    if (g) console.log(JSON.stringify({ seed, phases: g.level.phases.map(p => [p.ids.join(''), p.minChanges || 0, p.rebuild || 0, p.inventory]), nodes: g.nodes, walls: g.level.walls.length }));
  }
  console.log('ENDE');
}
