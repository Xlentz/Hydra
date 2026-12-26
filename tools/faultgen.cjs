// Generator für Störfall-Missionen (Prototyp Akt II „Tiefenalarm“, seit V2.37.0). Hilfswerkzeug, nicht Teil des Builds.
// Idee: Das Brett startet mit einem funktionierenden alten Netz. Ein Störfall macht es ungültig, der Spieler repariert
// es mit möglichst wenigen Eingriffen. Vorgehen:
//   1. layergen erzeugt das Ziel-Level L2 (nach dem Störfall) mit genau einer Lösung S2.
//   2. Das Level vor dem Störfall L1 entsteht durch Rückgängigmachen des Störfalls:
//        bruch   – L2 hat an der Bruchstelle ein Hindernis; in L1 ist das Feld frei und das alte Netz läuft hindurch.
//        abnehmer – L2 hat eine zusätzliche Senke; in L1 fehlt sie (das alte Netz versorgt sie nicht).
//        doppelt  – (seit V2.44.0, „Doppelschaden“) beides zugleich: eine Bruchstelle und eine neue Senke.
//        verlegt  – (seit V2.44.0, „Wandernde Quellen“) eine Quelle ist umgezogen; in L1 stand sie auf einem nahen freien
//                   Feld (höchstens zwei Schritte entfernt, gleiche Etage, gleiche Richtung; mit spec.turn auch gedreht).
//                   Der alte Ort bleibt frei.
//        gekappt  – (seit V2.54.0, Finale Akt III) eine Quelle wurde gekappt, zwei neue sind aufgebrochen: L2 hat die Quellen
//                   spec.cut[0] und spec.cut[1] (z. B. "A" und "C") mit je einer Senke; in L1 stand dort, wo heute nichts ist,
//                   eine einzige Quelle der Farbe cut[0], die beide Senken versorgte (die Senke von cut[1] trug damals cut[0]).
//                   Der alte Ort liegt höchstens drei Schritte von beiden neuen Quellen entfernt, auf der Etage einer von ihnen.
//        schnitt  – (seit V2.84.0, Akt VII Kapitel 39) eine Quelle wurde gekappt: An ihrem alten Ort steht jetzt ein Stumpf ihrer Farbe
//                   (Spec stumps, Brett aus tools/stumpgen.cjs), die Quelle ist woanders aufgebrochen (höchstens vier Schritte entfernt, auch eine
//                   Etage höher oder tiefer). In L1 steht die Quelle am Ort des Stumpfs und dieser fehlt. Weitere Stümpfe standen schon vorher.
//   3. Unter den Lösungen von L1 wird das alte Netz N1 gewählt, das S2 am nächsten liegt (aber mindestens 2 Eingriffe
//      braucht). Startbrett = N1 ohne das Teil an der Bruchstelle.
//      spec.rebuild (V2.84.0) = nur alte Netze, die mindestens so viele Eingriffe brauchen.
//   4. Inventar T je Bauteil = max(Startbrett, S2); mit T muss L2 weiterhin genau eine Lösung haben.
//   5. Kleinste Zahl an Eingriffen (Felder, die sich gegenüber dem Start ändern; liegen gebliebene Teile sind erlaubt,
//      solange das Inventar reicht) wird berechnet und als Ziel gespeichert.
// Aufruf: node tools/faultgen.cjs '<spec>' [von bis]   spec = layergen-Spec plus fault:"bruch"|"abnehmer"|"doppelt"|"verlegt"|"gekappt" (mit cut:["A","C"])|"schnitt" (mit stumps)
const { generate } = require('./layergen.cjs');
const { gen: tubeGen } = require('./tubegen.cjs'); // V2.51.0: Störfälle mit Rohrpost (spec.tubes > 0, Kapitel 15)
const { gen: trafoGen } = require('./trafogen.cjs'); // V2.70.0: Störfälle mit Umspanner (spec.raw, Kapitel 27)
const { graft } = require('./graft.cjs'); // V2.72.0: Störfälle mit Umspanner und Rohrpost auf einem Brett (spec.trafo/spec.posts, Kapitel 29)
const { gen: mergeGen } = require('./mergegen.cjs'); // V2.77.0: Störfälle mit Sammler (spec.mergers/spec.reverse, Kapitel 33)
const { gen: stumpGen } = require('./stumpgen.cjs'); // V2.84.0: Störfälle mit Stümpfen (spec.stumps, Kapitel 39)
const { solve, toPlacements } = require('./layersolve.cjs');
global.window = global.window || global; require('../src/engine.js'); const E = window.HydraEngine;

const TYPES = ['straight', 'elbow', 'splitter', 'merger', 'cross', 'shaft'];
// Feldinhalt vergleichbar machen: Gerade 0/2 und 1/3 gleich, Kreuzung ohne Drehung, Schacht mit Gegenstück
function sig(p) { if (!p) return ''; if (p.type === 'straight') return 'S' + (p.rotation % 2); if (p.type === 'cross') return 'X';
  if (p.type === 'shaft') return 'H' + p.rotation + '>' + p.link; return (p.type === 'splitter' ? 'P' : p.type[0].toUpperCase()) + p.rotation; }
function count(map) { const c = Object.fromEntries(TYPES.map(t => [t, 0])); for (const p of map.values()) c[p.type] += p.type === 'shaft' ? 0.5 : 1; return c; }
// Kleinste Eingriffe: alle Felder von S2, die im Start anders aussehen, plus liegen gebliebene Teile, die für das Inventar weg müssen
function minChanges(start, s2, T) {
  let n = 0; const keep = Object.fromEntries(TYPES.map(t => [t, 0]));
  for (const [k, p] of s2) if (sig(start.get(k)) !== sig(p)) n++;
  for (const [k, p] of start) if (!s2.has(k)) {
    // V2.59.0: Wird ein Schachtende überbaut, verschwindet das andere Ende mit – das zählt als Eingriff und bleibt nicht liegen
    if (p.type === 'shaft' && s2.has(p.link) && sig(s2.get(p.link)) !== sig(start.get(p.link))) n++;
    else keep[p.type] += p.type === 'shaft' ? 0.5 : 1; }
  const need = count(s2);
  for (const t of TYPES) { const over = need[t] + keep[t] - T[t]; if (over > 0) n += t === 'shaft' ? over * 2 : over; }
  return n;
}
function diff(a, b) { let n = 0; for (const k of new Set([...a.keys(), ...b.keys()])) if (sig(a.get(k)) !== sig(b.get(k))) n++; return n; }

function makeFault(spec) {
  const mg = !!(spec.mergers || spec.reverse); // V2.77.0: Sammler-Brett; budget begrenzt auch die Suche nach dem alten Netz
  const r = spec.stumps ? (g => g && { ...g, count: 1 })(stumpGen(spec, spec.seed)) : mg ? (g => g && { ...g, count: 1 })(mergeGen(spec, spec.seed)) : spec.trafo || spec.posts ? graft(spec) : spec.raw || spec.tubes ? (g => g && { ...g, count: 1 })((spec.raw ? trafoGen : tubeGen)(spec, spec.seed)) : generate(spec); if (!r || r.count !== 1) return null;
  const L2 = { ...r.level, inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...r.level.inventory } };
  const N = L2.cols * L2.rows, idx = o => (o.z * L2.rows + o.y) * L2.cols + o.x;
  const S2 = toPlacements(L2, r.solution, E.portsFor);
  if (!E.simulateLayers(L2, S2).ok) return null;
  const extra = spec.fault === 'verlegt' ? { straight: 2, elbow: 2, shaft: 0, splitter: 0, merger: 0, cross: 0 } // V2.44.0: Umzug um höchstens zwei Felder braucht keinen Schacht mehr
    : { straight: 3, elbow: 3, shaft: 1, splitter: 0, merger: 0, cross: 0 };
  const Tbig = Object.fromEntries(TYPES.map(t => [t, L2.inventory[t] + extra[t]]));
  const variants = [];
  if (spec.fault === 'bruch') {
    // Hindernisse von L2, deren Feld in L1 frei wäre (nicht neben einer Quelle/Senke, damit der Bruch mitten im Netz liegt)
    for (const w of L2.walls) variants.push({ w, L1: { ...L2, walls: L2.walls.filter(o => o !== w), inventory: Tbig } });
  } else if (spec.fault === 'abnehmer' || spec.fault === 'doppelt') {
    const ids = [...new Set(L2.targets.map(t => t.id))].filter(id => L2.targets.filter(t => t.id === id).length >= 2
      || [...(spec.raw || []), ...Object.values(spec.trafo || {})].some(g => g.length > 1 && g.includes(id))); // V2.70.0: neue Senke hinter dem zweiten Umspanner einer geteilten Werksquelle
    const walls = spec.fault === 'doppelt' ? L2.walls : [null];
    for (const w of walls) for (const id of ids) for (const t of L2.targets.filter(o => o.id === id))
      variants.push({ t, ...(w ? { w } : {}), L1: { ...L2, walls: w ? L2.walls.filter(o => o !== w) : L2.walls, targets: L2.targets.filter(o => o !== t),
        inventory: { ...Tbig, splitter: Math.max(0, L2.inventory.splitter - 1) } } });
  }
  else if (spec.fault === 'verlegt') {
    const busy = new Set([...L2.walls, ...L2.sources, ...L2.targets, ...(L2.valves || []), ...(L2.checkpoints || []), ...(L2.tubes || []).flatMap(t => [t.a, t.b]), ...(L2.trafos || []), ...(L2.stumps || [])].map(idx));
    for (const s of L2.sources) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const d = Math.abs(dx) + Math.abs(dy), x = s.x + dx, y = s.y + dy; if (d < 1 || d > 2 || x < 0 || y < 0 || x >= L2.cols || y >= L2.rows) continue;
      const c = { x, y, z: s.z }; if (busy.has(idx(c))) continue;
      for (let out = 0; out < 4; out++) { if (!spec.turn && out !== s.out) continue; // turn:true = Quelle darf sich beim Umzug auch drehen (sonst gleiche Richtung, deutlich schneller)
        const nx = x + [0, 1, 0, -1][out], ny = y + [-1, 0, 1, 0][out];
        if (nx < 0 || ny < 0 || nx >= L2.cols || ny >= L2.rows || busy.has(idx({ x: nx, y: ny, z: s.z }))) continue; const o = { ...s, x, y, out };
        variants.push({ s, o, L1: { ...L2, sources: L2.sources.map(q => q === s ? o : q), inventory: Tbig } }); }
    }
  }
  else if (spec.fault === 'schnitt') { // V2.84.0
    const busy = new Set([...L2.walls, ...L2.sources, ...L2.targets, ...L2.stumps, ...(L2.valves || []), ...(L2.checkpoints || []), ...(L2.tubes || []).flatMap(t => [t.a, t.b]), ...(L2.trafos || [])].map(idx));
    for (const c of L2.stumps) for (const s of L2.sources) { if (s.id !== c.id || Math.abs(s.z - c.z) > 1 || Math.abs(s.x - c.x) + Math.abs(s.y - c.y) > 4) continue;
      for (let out = 0; out < 4; out++) { const nx = c.x + [0, 1, 0, -1][out], ny = c.y + [-1, 0, 1, 0][out];
        if (nx < 0 || ny < 0 || nx >= L2.cols || ny >= L2.rows || busy.has(idx({ x: nx, y: ny, z: c.z }))) continue; const o = { ...s, x: c.x, y: c.y, z: c.z, out };
        variants.push({ s, o, L1: { ...L2, stumps: L2.stumps.filter(q => q !== c), sources: L2.sources.map(q => q === s ? o : q), inventory: Tbig } }); } }
  }
  else if (spec.fault === 'gekappt') {
    const [ida, idc] = spec.cut, sa = L2.sources.find(q => q.id === ida), sc = L2.sources.find(q => q.id === idc);
    if (!sa || !sc || L2.targets.filter(t => t.id === idc).length !== 1) return null;
    const busy = new Set([...L2.walls, ...L2.sources, ...L2.targets, ...(L2.valves || []), ...(L2.checkpoints || []), ...(L2.tubes || []).flatMap(t => [t.a, t.b]), ...(L2.trafos || [])].map(idx));
    const md = (o, q) => Math.abs(o.x - q.x) + Math.abs(o.y - q.y) + (o.z === q.z ? 0 : 9);
    const old = L2.targets.find(t => t.id === idc), retag = { ...old, id: ida, color: sa.color };
    for (const z of new Set([sa.z, sc.z])) for (let y = 0; y < L2.rows; y++) for (let x = 0; x < L2.cols; x++) {
      const c = { x, y, z }; if (busy.has(idx(c)) || md(c, sa) > 3 || md(c, sc) > 3) continue;
      for (let out = 0; out < 4; out++) { const nx = x + [0, 1, 0, -1][out], ny = y + [-1, 0, 1, 0][out];
        if (nx < 0 || ny < 0 || nx >= L2.cols || ny >= L2.rows || busy.has(idx({ x: nx, y: ny, z }))) continue; const o = { ...sa, x, y, z, out };
        variants.push({ cut: o, L1: { ...L2, sources: [o, ...L2.sources.filter(q => q !== sa && q !== sc)], targets: L2.targets.map(t => t === old ? retag : t),
          inventory: { ...Tbig, splitter: L2.inventory.splitter + 1 } } }); }
    }
  }
  let best = null;
  for (const v of variants) {
    const s1 = solve(v.L1, 400, mg || spec.stumps ? spec.budget || 300000 : spec.trafo || spec.posts ? spec.budget || Infinity : Infinity);
    for (const sol of s1.sols) {
      const N1 = toPlacements(v.L1, sol, E.portsFor);
      if (v.w) { const k = idx(v.w); const p = N1.get(k); if (!p || p.type === 'shaft') continue; }
      if (v.t && N1.has(idx(v.t))) continue; // V2.43.0: die neue Senke darf nicht auf dem alten Netz liegen
      if (v.s && N1.has(idx(v.s))) continue; // verlegt: der neue Quellort darf nicht auf dem alten Netz liegen
      if (v.cut && L2.sources.some(q => N1.has(idx(q)))) continue; // gekappt: die neuen Quellen dürfen nicht auf dem alten Netz liegen
      const start = new Map(N1); if (v.w) start.delete(idx(v.w));
      if (E.simulateLayers(L2, start).ok) continue; // Start darf nicht schon eine Lösung sein
      const d = diff(start, S2);
      if (d < 2) continue;
      const cS = count(start), cT = count(S2), T = Object.fromEntries(TYPES.map(t => [t, Math.max(cS[t], cT[t])]));
      const m = minChanges(start, S2, T);
      if (spec.rebuild && m < spec.rebuild) continue; // V2.84.0: Mindestzahl an Eingriffen, sonst liegt das alte Netz oft schon fast richtig
      if (!best || m < best.m || (m === best.m && d < best.d)) best = { v, start, T, m, d };
    }
  }
  if (!best) return null;
  const check = solve({ ...L2, inventory: best.T }, 3);
  if (check.count !== 1) return null;
  const pos = k => { const z = Math.floor(k / N), r0 = k % N; return { x: r0 % L2.cols, y: Math.floor(r0 / L2.cols), z }; };
  const prebuilt = [...best.start].map(([k, p]) => ({ ...pos(k), type: p.type, rotation: p.rotation, ...(p.type === 'shaft' ? { link: pos(p.link) } : {}) }));
  const level = { cols: L2.cols, rows: L2.rows, layers: L2.layers, sources: L2.sources.map(q => best.v.s === q ? { ...q, isMoved: true, from: { x: best.v.o.x, y: best.v.o.y, z: best.v.o.z } }
      : best.v.cut && spec.cut.includes(q.id) ? { ...q, isMoved: true, from: { x: best.v.cut.x, y: best.v.cut.y, z: best.v.cut.z } } : q), targets: L2.targets.map(t => best.v.t === t ? { ...t, isNew: true } : t),
    walls: L2.walls.map(w => best.v.w === w ? { ...w, crack: true } : w), ...(L2.valves && L2.valves.length ? { valves: L2.valves } : {}), ...(L2.checkpoints && L2.checkpoints.length ? { checkpoints: L2.checkpoints } : {}),
    ...(L2.tubes && L2.tubes.length ? { tubes: L2.tubes } : {}), ...(L2.trafos && L2.trafos.length ? { trafos: L2.trafos } : {}), ...(L2.stumps && L2.stumps.length ? { stumps: L2.stumps } : {}), inventory: Object.fromEntries(TYPES.filter(t => best.T[t] > 0).map(t => [t, best.T[t]])), prebuilt,
    fault: { type: spec.fault, minChanges: best.m } };
  return { level, minChanges: best.m, startDiff: best.d, nodes: check.nodes, solution: r.solution };
}
module.exports = { makeFault, sig, minChanges };

if (require.main === module) {
  const spec = JSON.parse(process.argv[2]), from = +(process.argv[3] || spec.seed || 1), to = +(process.argv[4] || from);
  for (let seed = from; seed <= to; seed++) {
    let f = null; try { f = makeFault({ ...spec, seed }); } catch (e) { console.log(seed, 'Fehler', e.message); continue; }
    if (f) console.log(JSON.stringify({ seed, min: f.minChanges, diff: f.startDiff, nodes: f.nodes, inv: f.level.inventory, pre: f.level.prebuilt.length }));
  }
}
