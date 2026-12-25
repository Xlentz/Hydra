// Generator für Phasen-Missionen „Nachwachsen“ (Prototyp Akt IV „Zwei Köpfe“, seit V2.55.0). Hilfswerkzeug, nicht Teil des Builds.
// Idee: Eine Mission hat 2–3 Phasen. Ist das Netz einer Phase geschlossen, wachsen neue Quellen (mit Senken) nach; das gebaute
// Netz bleibt stehen und wird umgebaut. Vorgehen:
//   1. layergen erzeugt das Brett der letzten Phase LF mit genau einer Lösung SF (alle Farben).
//   2. spec.grow legt fest, welche Farben in welcher Phase nachwachsen, z. B. [["B"]] (2 Phasen) oder [["B"],["C"]] (3 Phasen)
//      oder [["B","C"]] (zwei neue Quellen auf einmal). Phase 1 enthält die übrigen Farben.
//   3. Rückwärts: Für jede frühere Phase k wird unter den Lösungen des Bretts ohne die später nachwachsenden Farben das Netz N_k
//      gewählt, das dem Netz der nächsten Phase am nächsten liegt (kleinste Eingriffe), keine späteren Quellen/Senken belegt und
//      (spec.rebuild) mindestens so viele eigene Felder umbauen muss.
//   (spec.budget, V2.71.0: Obergrenze an Suchschritten je Suche, damit einzelne Seeds die Suche nicht aufhalten.)
//   4. Vorwärts: Inventar T_1 = Teile von N_1 (Phase 1 eindeutig lösbar), T_{k+1} = max(T_k, Teile von N_{k+1}) je Bauteil
//      (Nachschub = Differenz). Jede Phase ab 2 muss mit T_{k+1} genau eine Lösung haben; Ziel = kleinste Zahl an Eingriffen
//      gegenüber dem Netz zu Beginn der Phase (wie beim Störfall, faultgen.minChanges).
// Aufruf: node tools/phasegen.cjs '<spec>' von bis   |   node tools/phasegen.cjs write [--check]
const fs = require('fs'), path = require('path');
const { generate } = require('./layergen.cjs');
const { solve, toPlacements } = require('./layersolve.cjs');
const { sig, minChanges } = require('./faultgen.cjs');
const { gen: trafoGen } = require('./trafogen.cjs'); // V2.71.0: Phasen mit Umspannern (spec.raw, Kapitel 28)
const { count, graftTrafos, graftTubes } = require('./graft.cjs'); // V2.72.0: ausgelagert, auch für Neubauten und Störfälle
global.window = global.window || global; require('../src/engine.js'); const E = window.HydraEngine;
const { gen: mergeGen } = require('./mergegen.cjs'); // V2.78.0: Phasen mit Sammlern (spec.mergers oder spec.reverse, Kapitel 34)
const TYPES = ['straight', 'elbow', 'splitter', 'merger', 'cross', 'shaft'];
// V2.71.0: Werksquellen heißen alle W; serves = Farben, die sie in der Lösung der letzten Phase versorgen. Sie erscheinen mit der ersten davon.
const inIds = (ids, o) => o.raw && !o.tok ? o.serves.some(id => ids.includes(id)) : ids.includes(o.tok || o.id);
// V2.78.0: Hat eine Farbe mehrere Quellen, heißt die zweite in spec.grow "+A", die dritte "++A"; sie kann später erscheinen als die erste.
// V2.79.0: "~A" = Werksquelle, die über einen Umspanner in die Stadtleitung derselben Farbe kommt (Kapitel 35).
const plain = ids => [...new Set(ids.map(t => t.replace(/^[+~]+/, '')))];
function tokens(L) { const n = {}; return { ...L, sources: L.sources.map(s => { if (s.raw) return s; const k = n[s.id] = (n[s.id] || 0) + 1; return k > 1 ? { ...s, tok: '+'.repeat(k - 1) + s.id } : s; }) }; }
const mergersOf = L => { const n = {}; for (const s of L.sources) if (!s.raw || s.tok) { const c = s.raw ? s.tok.slice(1) : s.id; n[c] = (n[c] || 0) + 1; } return Object.values(n).reduce((a, k) => a + k - 1, 0); };
const sub = (L, ids) => ({ ...L, sources: L.sources.filter(s => inIds(ids, s)), targets: L.targets.filter(t => ids.includes(t.id)) });
const rebuildOf = (a, b) => { let n = 0; for (const [k, p] of a) if (sig(b.get(k)) !== sig(p)) n++; return n; }; // Felder des alten Netzes, die sich ändern

const tubesOf = (L, ids, net) => new Map(E.simulateLayers({ ...sub(L, ids), inventory: { straight: 99, elbow: 99, splitter: 99, cross: 99, shaft: 99 } }, net).routes.flatMap(rt => rt.path.filter(q => q.kind === 'tube').map(q => [q.tube, rt.id])));
function handsOver(L, idsA, netA, idsB, netB) { const a = tubesOf(L, idsA, netA), b = tubesOf(L, idsB, netB); return [...a].some(([t, id]) => b.has(t) && b.get(t) !== id); }

function makePhases(spec) {
  // V2.59.0: spec.posts = ["B"] oder ["A","B"] -> je Eintrag ersetzt eine Rohrpost ein Stück Leitungsweg dieser Farbe; spec.decoys = Zahl
  // der Täuschungs-Rohrposten. Ventile und Rohrposten stehen ab Phase 1 auf dem Brett; ein Ventil sperrt sein Feld für andere Farben.
  // V2.71.0: spec.raw/net wie bei trafogen, spec.grow nennt die Farben je Phase. Umspanner, Ventile und Messpunkte stehen ab Phase 1.
  const mg = !!(spec.mergers || spec.reverse);
  let r = mg ? (g => g && { level: tokens(g.level), solution: g.solution, count: 1 })(mergeGen(spec, spec.seed)) : spec.raw ? (g => g && { ...g, count: 1 })(trafoGen(spec, spec.seed)) : generate(spec); if (!r || r.count !== 1) return null;
  if (spec.trafo) { r = graftTrafos(r, spec); if (!r) return null; }
  if (spec.posts) { r = graftTubes(r, spec); if (!r) return null; }
  const LF = { ...r.level, inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...r.level.inventory } };
  const N = LF.cols * LF.rows, idx = o => (o.z * LF.rows + o.y) * LF.cols + o.x;
  const SF = toPlacements(LF, r.solution, E.portsFor), end = E.simulateLayers(LF, SF); if (!end.ok) return null;
  if (LF.trafos) LF.sources = LF.sources.map((s, i) => s.raw ? { ...s, serves: [...new Set(end.routes[i].path.filter(q => q.kind === 'trafo').map(q => q.id))] } : s);
  if (mg) LF.sources = LF.sources.map(s => s.raw && s.serves.length === 1 && LF.sources.some(o => !o.raw && o.id === s.serves[0]) ? { ...s, tok: '~' + s.serves[0] } : s);
  const grown = spec.grow.flat(), base = [...new Set([...LF.targets.map(t => t.id), ...LF.sources.filter(s => s.tok).map(s => s.tok)])].filter(id => !grown.includes(id));
  if (!base.length) return null;
  const idsAt = [base]; for (const g of spec.grow) idsAt.push([...idsAt[idsAt.length - 1], ...g]);
  const P = idsAt.length, nets = new Array(P); nets[P - 1] = SF;
  const big = Object.fromEntries(TYPES.map(t => [t, LF.inventory[t] + (t === 'straight' || t === 'elbow' ? 3 : t === 'shaft' ? 1 : 0)]));
  const minRebuild = spec.rebuild || 0, lim = spec.budget || Infinity;
  if (spec.fit) return fitPhases(LF, SF, idsAt, big, spec);
  for (let k = P - 2; k >= 0; k--) {
    const Lk = sub(LF, idsAt[k]), later = [...LF.sources, ...LF.targets].filter(o => !inIds(idsAt[k], o)).map(idx);
    let best = null;
    for (const sol of solve({ ...Lk, inventory: mg ? { ...big, merger: mergersOf(Lk) } : big }, 400, lim).sols) {
      if (!sol) continue; // Phase ganz ohne Bauteile
      const Nk = toPlacements(Lk, sol, E.portsFor);
      if (later.some(c => Nk.has(c))) continue;
      const rb = rebuildOf(Nk, nets[k + 1]); if (rb < minRebuild) continue;
      if (spec.handover && !handsOver(LF, idsAt[k], Nk, idsAt[k + 1], nets[k + 1])) continue; // V2.59.0: Rohrpost wechselt die Farbe
      const T = count(Nk), m = minChanges(Nk, nets[k + 1], Object.fromEntries(TYPES.map(t => [t, Math.max(T[t], count(nets[k + 1])[t])])));
      if (!best || m < best.m || (m === best.m && rb > best.rb)) best = { Nk, m, rb };
    }
    if (!best) return null; nets[k] = best.Nk;
  }
  // Vorwärts: Inventar und Eindeutigkeit je Phase
  const phases = []; let T = count(nets[0]);
  const q0 = solve({ ...sub(LF, idsAt[0]), inventory: T }, 3, 10 * lim); if (q0.cut || q0.count !== 1) return null;
  phases.push({ ids: idsAt[0], inventory: { ...T } });
  let nodes = 0;
  for (let k = 1; k < P; k++) {
    const C = count(nets[k]); T = Object.fromEntries(TYPES.map(t => [t, Math.max(T[t], C[t])]));
    const q = solve({ ...sub(LF, idsAt[k]), inventory: T }, 3, 10 * lim); if (q.cut || q.count !== 1) return null; nodes = Math.max(nodes, q.nodes);
    const m = minChanges(nets[k - 1], nets[k], T); if (m < 1) return null;
    phases.push({ ids: spec.grow[k - 1], inventory: { ...T }, minChanges: m, rebuild: rebuildOf(nets[k - 1], nets[k]) });
  }
  const used = new Set([...SF.keys()].map(k => Math.floor(k / N))); if (used.size < LF.layers) return null;
  return finish(LF, nets, idsAt, phases, nodes);
}
function finish(LF, nets, idsAt, phases, nodes) {
  const clean = inv => Object.fromEntries(TYPES.filter(t => inv[t] > 0).map(t => [t, inv[t]]));
  const level = { cols: LF.cols, rows: LF.rows, layers: LF.layers,
    sources: LF.sources.map(({ serves, tok, ...s }) => { const p = serves || tok ? idsAt.findIndex(ids => inIds(ids, { ...s, serves, tok })) : 0; return p ? { ...s, phase: p } : s; }), targets: LF.targets, walls: LF.walls,
    ...(LF.valves && LF.valves.length ? { valves: LF.valves } : {}), ...(LF.checkpoints && LF.checkpoints.length ? { checkpoints: LF.checkpoints } : {}), ...(LF.tubes && LF.tubes.length ? { tubes: LF.tubes } : {}), ...(LF.trafos && LF.trafos.length ? { trafos: LF.trafos } : {}),
    phases: phases.map(p => ({ ...p, ids: plain(p.ids), inventory: clean(p.inventory) })) };
  // Rohrpost-Nutzung je Phase, z. B. ["A:R1", "A:- B:R1"] (Violett übernimmt die Rohrpost von Cyan)
  const tubeUse = (LF.tubes || []).length ? nets.map((n, k) => E.simulateLayers({ ...sub(LF, idsAt[k]), inventory: phases[k].inventory }, n).routes.map(rt => rt.id + ':' + ([...new Set(rt.path.filter(q => q.kind === 'tube').map(q => q.tube))].join('+') || '-')).join(' ')) : null;
  return { level, nets, nodes, tubeUse };
}

// spec.reroute (V2.60.0): Vorgängernetze entstehen, indem genau eine Farbe um die übrigen herum neu verlegt wird – auch über drei Etagen schnell.
function reroutes(LF, ids, net, later) {
  const pos = c => ({ x: c % LF.cols, y: Math.floor(c / LF.cols) % LF.rows, z: Math.floor(c / (LF.cols * LF.rows)) }), idx = o => (o.z * LF.rows + o.y) * LF.cols + o.x;
  const any = { straight: 99, elbow: 99, splitter: 99, cross: 99, shaft: 99 }, routes = E.simulateLayers({ ...sub(LF, ids), inventory: any }, net).routes, out = [];
  const own = new Map(routes.map(r => [r.id, new Map(r.path.filter(q => net.has(q.index)).map(q => [q.index, net.get(q.index)]))])), post = new Map(routes.map(r => [r.id, r.path.filter(q => q.kind === 'tube').map(q => q.tube)]));
  for (const id of ids) {
    const rest = new Map(), gone = []; for (const o of ids) if (o !== id) { for (const [c, p] of own.get(o)) rest.set(c, p); gone.push(...post.get(o)); }
    const c = count(own.get(id)), tubes = (LF.tubes || []).filter(t => !gone.includes(t.id)), dead = (LF.tubes || []).filter(t => gone.includes(t.id)).flatMap(t => [t.a, t.b]);
    const L = { ...sub(LF, [id]), tubes, walls: [...LF.walls, ...dead, ...[...rest.keys(), ...later].map(pos), ...[...LF.sources, ...LF.targets].filter(o => o.id !== id && !later.includes(idx(o)))],
      inventory: { ...c, straight: c.straight + 3, elbow: c.elbow + 4, shaft: c.shaft + 1 } };
    for (const q of solve(L, 600).sols) out.push(new Map([...rest, ...toPlacements(L, q, E.portsFor)]));
  }
  return out;
}

// V2.71.0: dasselbe je Quelle statt je Farbe, weil Werksquellen alle W heißen und zwei Farben versorgen können
function reroutesRaw(LF, ids, net, later) {
  const Lk = sub(LF, ids), any = { straight: 99, elbow: 99, splitter: 99, cross: 99, shaft: 99 }, routes = E.simulateLayers({ ...Lk, inventory: any }, net).routes, out = [];
  const idx = o => (o.z * LF.rows + o.y) * LF.cols + o.x, pos = c => ({ x: c % LF.cols, y: Math.floor(c / LF.cols) % LF.rows, z: Math.floor(c / (LF.cols * LF.rows)) });
  const own = routes.map(r => new Map(r.path.filter(q => net.has(q.index)).map(q => [q.index, net.get(q.index)]))), on = routes.map(r => new Set(r.path.map(q => q.index)));
  Lk.sources.forEach((s, i) => {
    const rest = new Map(own.flatMap((m, j) => j === i ? [] : [...m])), foreign = (LF.trafos || []).filter(t => on.some((o, j) => j !== i && o.has(idx(t))));
    const gone = new Set(routes.flatMap((o, j) => j === i ? [] : o.path.filter(q => q.kind === 'tube').map(q => q.tube))), tubes = (LF.tubes || []).filter(t => !gone.has(t.id)), dead = (LF.tubes || []).filter(t => gone.has(t.id)).flatMap(t => [t.a, t.b]); // V2.72.0: Rohrposten der übrigen Leitungen bleiben belegt
    const mineT = Lk.targets.filter(t => on[i].has(idx(t))), mark = l => (l || []).filter(o => on[i].has(idx(o))), c = count(own[i]);
    const L = { ...LF, ...(LF.tubes ? { tubes } : {}), sources: [s], targets: mineT, trafos: (LF.trafos || []).filter(t => !foreign.includes(t)), valves: mark(LF.valves), checkpoints: mark(LF.checkpoints),
      walls: [...LF.walls, ...foreign, ...dead, ...[...rest.keys(), ...later].map(pos), ...(LF.valves || []).filter(v => !on[i].has(idx(v))), ...Lk.sources.filter(o => o !== s), ...Lk.targets.filter(t => !mineT.includes(t))],
      inventory: { ...c, straight: c.straight + 3, elbow: c.elbow + 4, shaft: c.shaft + 1 } };
    for (const q of solve(L, 600, 2e6).sols) if (q) out.push(new Map([...rest, ...toPlacements(L, q, E.portsFor)]));
  });
  return out.filter(n => E.simulateLayers({ ...Lk, inventory: any }, n).ok);
}

// V2.60.0 (Kapitel 23, drei Phasen über mehrere Etagen): spec.fit = Zahl der geprüften Ketten. Statt nur das nächstliegende Vorgängernetz
// zu nehmen, werden mehrere Ketten N_1..N_P geprüft; ist eine Phase mehrdeutig, kommt ein Hindernis auf ein Feld, das nur die fremde
// Lösung benutzt (höchstens spec.maxWalls zusätzlich). Genommen wird die Kette mit dem größten Suchaufwand der letzten Phase.
function fitPhases(LF, SF, idsAt, big, spec) {
  const P = idsAt.length, idx = o => (o.z * LF.rows + o.y) * LF.cols + o.x, N = LF.cols * LF.rows;
  if (new Set([...SF.keys()].map(k => Math.floor(k / N))).size < LF.layers) return null;
  let chains = [[SF]];
  for (let k = P - 2; k >= 0; k--) {
    const Lk = sub(LF, idsAt[k]), later = [...LF.sources, ...LF.targets].filter(o => !inIds(idsAt[k], o)).map(idx);
    const all = spec.reroute ? null : solve({ ...Lk, inventory: big.merger ? { ...big, merger: mergersOf(Lk) } : big }, 400, spec.budget || Infinity).sols.filter(Boolean).map(q => toPlacements(Lk, q, E.portsFor)).filter(n => !later.some(c => n.has(c)));
    const next = [];
    for (const ch of chains) { const cand = [];
      for (const n of all || (LF.trafos ? reroutesRaw : reroutes)(LF, idsAt[k], ch[0], later)) { const rb = rebuildOf(n, ch[0]); if (rb < (spec.rebuild || 0) || (spec.minPieces && n.size < spec.minPieces)) continue;
        if (spec.handover && k === P - 2 && !handsOver(LF, idsAt[k], n, idsAt[k + 1], ch[0])) continue;
        const T = count(n), c = count(ch[0]); cand.push([minChanges(n, ch[0], Object.fromEntries(TYPES.map(t => [t, Math.max(T[t], c[t])]))), n]); }
      cand.sort((a, b) => a[0] - b[0]); for (const [m, n] of cand.slice(0, spec.fit)) next.push([m, [n, ...ch]]); }
    chains = next.sort((a, b) => a[0] - b[0]).slice(0, spec.fit * 2).map(x => x[1]); if (!chains.length) return null;
  }
  let best = null;
  for (const nets of chains) {
    // nie auf Felder des Netzes, auf Quellen und Senken (auch spätere), Ventile, Messpunkte oder Stationen bauen
    const L = { ...LF, walls: [...LF.walls] }, keep = new Set([...nets.flatMap(n => [...n.keys()]), ...[...LF.sources, ...LF.targets, ...(LF.valves || []), ...(LF.checkpoints || []), ...(LF.tubes || []).flatMap(t => [t.a, t.b]), ...(LF.trafos || [])].map(idx)]), T = []; let cur = count(nets[0]), ok = true, nodes = 0;
    for (let k = 0; k < P; k++) { const c = count(nets[k]); cur = Object.fromEntries(TYPES.map(t => [t, Math.max(cur[t], c[t])])); T.push(cur); }
    for (let k = 0; k < P && ok; k++) for (;;) {
      const Lk = { ...sub(L, idsAt[k]), inventory: T[k] }, q = solve(Lk, 2, 10 * (spec.budget || Infinity)); if (q.cut) { ok = false; break; } if (k === P - 1) nodes = q.nodes; if (q.count === 1) break;
      const same = m => m.size === nets[k].size && [...m].every(([c, p]) => sig(nets[k].get(c)) === sig(p));
      const alt = q.sols.map(x => toPlacements(Lk, x, E.portsFor)).find(m => !same(m)), cell = alt && [...alt.keys()].find(c => !keep.has(c));
      if (cell === undefined || L.walls.length - LF.walls.length >= (spec.maxWalls || 4)) { ok = false; break; }
      L.walls.push({ x: cell % L.cols, y: Math.floor(cell % N / L.cols), z: Math.floor(cell / N) });
    }
    if (!ok || (best && nodes <= best.nodes)) continue;
    const phases = nets.map((n, k) => k ? { ids: spec.grow[k - 1], inventory: { ...T[k] }, minChanges: minChanges(nets[k - 1], n, T[k]), rebuild: rebuildOf(nets[k - 1], n) } : { ids: idsAt[0], inventory: { ...T[0] } });
    if (phases.slice(1).some(p => p.minChanges < 1)) continue;
    best = { L, nets, phases, nodes };
  }
  return best && finish(best.L, best.nets, idsAt, best.phases, best.nodes);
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
    if (g) console.log(JSON.stringify({ seed, phases: g.level.phases.map(p => [p.ids.join(''), p.minChanges || 0, p.rebuild || 0, p.inventory]), nodes: g.nodes, walls: g.level.walls.length, ...(g.tubeUse ? { tubes: g.tubeUse } : {}) }));
  }
  console.log('ENDE');
}
