// Erzeugt die Story-Kapitel levels/story-NN-*.json aus tools/story-src/kapitel-N.json (seit V2.32.0 im Repository).
// Aufruf: node tools/storybuild.cjs [N ...]   (ohne Angabe: alle Kapitel mit Quelldatei)
//         node tools/storybuild.cjs --check   (prüft, dass die Level-Dateien zu den Quellen passen)
// Eine Mission mit „spec“ wird mit tools/layergen.cjs aus dem Seed erzeugt (genau eine Lösung), eine mit „level“
// (Werkstatt) wird übernommen. Hinweis drei: von Hand („hint3“) oder aus dem Lösungsweg der Farbe Cyan, ohne Ziffern;
// Splitter-Äste werden getrennt beschrieben.
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { generate } = require('./layergen.cjs'); const { toPlacements } = require('./layersolve.cjs');
const { makeFault } = require('./faultgen.cjs');
const { graft } = require('./graft.cjs');
const { gen: cutGen } = require('./cutgen.cjs'); // V2.85.0: Phasen mit gekappter Quelle (Akt VII, spec.steps)
const { makePhases } = require('./phasegen.cjs'); // V2.56.0: Nachwachsen (Akt IV, spec.grow)
const { gen: tubeGen } = require('./tubegen.cjs'); // V2.47.0: Missionen mit Rohrpost (spec.tubes > 0)
const { gen: trafoGen } = require('./trafogen.cjs'); // V2.68.0: Missionen mit Umspanner (Akt V, spec.raw)
const { gen: mergeGen } = require('./mergegen.cjs'); // V2.75.0: Missionen mit Sammler (Akt VI, spec.mergers oder spec.reverse)
const { gen: stumpGen } = require('./stumpgen.cjs'); // V2.82.0
const SRC = path.join(__dirname, 'story-src'), LV = path.join(__dirname, '..', 'levels');
const NUM = ['', 'ein Feld', 'zwei Felder', 'drei Felder', 'vier Felder', 'fünf Felder', 'sechs Felder', 'sieben Felder', 'acht Felder'];
const COLW = { A: 'Cyan', B: 'Violett', C: 'Orange' };
const DIRW = ['Norden', 'Osten', 'Süden', 'Westen'], DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];

// Weg einer Farbe als Baum: von der Quelle über Rohre, Schächte und Splitter bis zu den Senken.
function describe(L, route) {
  const byIdx = new Map(); for (const p of route.path) if (!byIdx.has(p.index)) byIdx.set(p.index, p);
  const idx = (x, y, z) => (z * L.rows + y) * L.cols + x;
  const next = (p, d) => byIdx.get(idx(p.x + DX[d], p.y + DY[d], p.z));
  const walk = (p, seen) => { // Teilstücke bis zur Senke oder zum nächsten Splitter
    const parts = []; let cur = p, guard = 0;
    while (cur && guard++ < 200) {
      if (cur.kind === 'target') { parts.push({ t: 'end' }); break; }
      if (cur.kind === 'trafo') parts.push({ t: 'trafo', id: cur.id }); // V2.68.0
      if (cur.kind === 'tube') { parts.push({ t: 'tube', id: cur.tube }); cur = route.path.find(q => q.kind === 'tube-exit' && q.tube === cur.tube); if (!cur) break; const d = cur.exit; parts.push({ t: 'm', d, n: 1 }); cur = next(cur, d); continue; }
      if (cur.kind === 'shaft') { const ex = byIdx.get(cur.link); parts.push({ t: ex.z > cur.z ? 'up' : 'down' }); cur = ex; continue; }
      if (cur.type === 'splitter' && cur.outputs) { parts.push({ t: 'split', branches: cur.outputs.map(d => { const w = walk(next(cur, d), seen);
        if (w[0] && w[0].t === 'm' && w[0].d === d) w[0].n++; else w.unshift({ t: 'm', d, n: 1 }); return w; }) }); break; }
      if (cur.type === 'merger') parts.push({ t: 'merge' }); // V2.75.0
      const d = cur.exit; if (d == null) break;
      const last = parts[parts.length - 1];
      if (last && last.t === 'm' && last.d === d) last.n++; else parts.push({ t: 'm', d, n: 1 });
      cur = next(cur, d);
    }
    return parts;
  };
  const text = parts => {
    const out = []; let end = '';
    if (parts.length && parts[parts.length - 1].t === 'merge') { parts = parts.slice(0, -1); end = ' in den Sammler'; } // wartende Leitung endet im Sammler
    for (const s of parts) {
      if (s.t === 'm') out.push(`${NUM[s.n] || s.n + ' Felder'} nach ${DIRW[s.d]}`);
      else if (s.t === 'up') out.push('durch den Schacht eine Etage hinauf');
      else if (s.t === 'down') out.push('durch den Schacht eine Etage hinab');
      else if (s.t === 'tube') out.push((L.tubes || []).length > 1 ? `in die ${['erste', 'zweite', 'dritte', 'vierte'][+s.id.slice(1) - 1]} Rohrpost` : 'in die Rohrpost');
      else if (s.t === 'trafo') out.push(`in den Umspanner, als ${COLW[s.id]} weiter`);
      else if (s.t === 'merge') out.push('durch den Sammler');
      else if (s.t === 'end') end = ' in die Senke';
      else if (s.t === 'split') { end = ` in den Splitter. Ein Ast: ${text(s.branches[0]) || 'direkt in die Senke'}; der andere: ${text(s.branches[1]) || 'direkt in die Senke'}`; }
    }
    return out.join(', ') + end;
  };
  const src = route.path[0];
  return text(walk(src, new Set()));
}

// V2.69.0: bei mehreren Werksquellen das Ziel nennen („Werksstrom zu Cyan“)
const rawName = (L, x) => 'Werksstrom' + (L.sources.filter(s => s.raw).length < 2 ? '' : ' zu ' + [...new Set(x.path.filter(q => q.kind === 'trafo').map(q => COLW[q.id]))].sort().join(' und '));

// V2.75.0: alle Leitungen einer gesammelten Farbe beschreiben, die Leitung bis zur Senke zuletzt
// V2.79.0: Werksleitungen zählen zu der Farbe, in die sie umgespannt werden (Kapitel 35)
const rawRoute = (lv, routes, x) => !!lv.sources[routes.indexOf(x)].raw;
function flowColor(lv, routes, x) { if (!rawRoute(lv, routes, x)) return x.id; const c = r => (r.path.find(q => q.kind === 'trafo') || {}).id; return c(x) || routes.filter(r => rawRoute(lv, routes, r)).map(c).find(Boolean); }
const members = (lv, routes, id) => (lv.inventory.merger || 0) > 0 ? routes.filter(x => flowColor(lv, routes, x) === id) : routes.filter(x => x.id === id);
function gathered(lv, routes, id) {
  const ends = x => x.path.some(q => q.kind === 'target'), W = ['Eine Leitung', 'Die andere', 'Die dritte'], all = members(lv, routes, id), raws = all.filter(x => rawRoute(lv, routes, x)).length; let n = 0;
  return all.sort((a, b) => ends(a) - ends(b)).map(x => (raws === 1 && rawRoute(lv, routes, x) ? 'Der Werksstrom' : raws === 1 && all.length === 2 ? 'Die Stadtleitung' : W[n++]) + ' ' + describe(lv, x).replace(/\.$/, '') + '.').join(' ');
}
function build(n) {
  const T = JSON.parse(fs.readFileSync(path.join(SRC, typeof n === 'string' ? n : `kapitel-${n}.json`), 'utf8'));
  const out = { chapter: T.chapter || n, ...(T.act ? { act: T.act } : {}), ...(T.actTitle ? { actTitle: T.actTitle, actPlan: T.actPlan } : {}), title: T.title, intro: T.intro, ...(T.recap ? { recap: T.recap } : {}), ...(T.outro ? { outro: T.outro } : {}), ...(T.bonusLog ? { bonusLog: T.bonusLog } : {}), missions: [] };
  for (const m of T.missions) {
    let lv, h3, usedZ = null;
    if (m.spec && m.spec.grow) { // V2.56.0: Nachwachsen (Akt IV) – Phasen, Generator tools/phasegen.cjs
      const g = makePhases(m.spec); if (!g) throw new Error(`Kapitel ${n} ${m.id}: Seed liefert keine Phasen-Mission`);
      if ((m.growText || []).length !== g.level.phases.length - 1) throw new Error(`Kapitel ${n} ${m.id}: growText braucht einen Text je nachwachsender Phase`);
      lv = { ...g.level, inventory: g.level.phases[g.level.phases.length - 1].inventory, phases: g.level.phases.map((p, k) => k ? { ...p, text: m.growText[k - 1] } : p) };
      const res = E.simulateLayers(lv, g.nets[g.nets.length - 1]); if (!res.ok) throw new Error(`Kapitel ${n} ${m.id}: Engine lehnt das Netz der letzten Phase ab`);
      usedZ = res.routes; const gids = lv.phases[lv.phases.length - 1].ids; // V2.58.0: wachsen zwei Farben zugleich nach, beschreibt der Hinweis beide
      // V2.71.0: Kommt die Farbe aus einem Umspanner, beschreibt der Hinweis die Werksleitung, die ihn versorgt
      const isRaw = x => lv.sources[res.routes.indexOf(x)].raw, many = gids.filter(id => members(lv, res.routes, id).length > 1), show = [...new Set(gids.filter(id => !many.includes(id)).map(id => res.routes.find(x => isRaw(x) ? x.path.some(q => q.kind === 'trafo' && q.id === id) : x.id === id)))];
      h3 = [...many.map(id => COLW[id] + ' am Ende: ' + gathered(lv, res.routes, id)), // V2.78.0: gesammelte Farbe – alle Leitungen
        ...show.map(x => (isRaw(x) ? rawName(lv, x) : COLW[x.id]) + ' am Ende: ' + describe(lv, x).replace(/\.$/, '') + '.')].join(' ');
    } else if (m.spec && m.spec.steps) { // V2.85.0: Phasen mit gekappter Quelle (Kapitel 40); Hinweis drei beschreibt die Farben der letzten Phase am Ende
      const g = cutGen(m.spec, m.spec.seed); if (!g) throw new Error(`Kapitel ${n} ${m.id}: Seed liefert keine Phasen-Mission`);
      const P = g.level.phases, last = P.length - 1; if ((m.growText || []).length !== last) throw new Error(`Kapitel ${n} ${m.id}: growText braucht einen Text je Phase ab der zweiten`);
      lv = { ...g.level, inventory: P[last].inventory, phases: P.map((p, k) => k ? { ...p, text: m.growText[k - 1] } : p) };
      const end = { ...E.phaseBoard(lv, last), inventory: P[last].inventory }, res = E.simulateLayers(end, g.nets[last]); if (!res.ok) throw new Error(`Kapitel ${n} ${m.id}: Engine lehnt das Netz der letzten Phase ab`);
      usedZ = res.routes;
      h3 = P[last].ids.map(id => COLW[id] + ' am Ende: ' + (members(end, res.routes, id).length > 1 ? gathered(end, res.routes, id) : describe(end, res.routes.find(x => x.id === id)).replace(/\.$/, '') + '.')).join(' ');
    } else if (m.spec && m.spec.fault) { // Störfall (seit V2.37.0, Prototyp): Startbrett mit altem Netz, Ziel = kleinste Zahl an Eingriffen
      const f = makeFault(m.spec); if (!f) throw new Error(`${n} ${m.id}: Seed liefert keinen Störfall`);
      lv = f.level; const res = E.simulateLayers(lv, toPlacements(lv, f.solution, E.portsFor));
      if (!res.ok) throw new Error(`${n} ${m.id}: Engine lehnt die Reparatur ab`);
      // Hinweis drei beschreibt die Farbe, deren Weg sich bei der Reparatur ändert
      const K = o => (o.z * lv.rows + o.y) * lv.cols + o.x, start = new Map(lv.prebuilt.map(o => [K(o), o]));
      const fixedSol = toPlacements(lv, f.solution, E.portsFor), changed = new Set([...fixedSol].filter(([k, p]) => { const o = start.get(k);
        return !o || o.type !== p.type || (p.type === 'straight' ? o.rotation % 2 !== p.rotation % 2 : p.type !== 'cross' && o.rotation !== p.rotation); }).map(([k]) => k));
      const hit = res.routes.filter(x => x.path.some(q => changed.has(q.index))), isRaw = x => lv.sources[res.routes.indexOf(x)].raw;
      const show = hit.length && hit.every(isRaw) ? hit : [hit[0] || res.routes[0]]; // V2.70.0: ändern sich zwei Werksleitungen, beschreibt der Hinweis beide
      usedZ = res.routes;
      const hc = hit.length && flowColor(lv, res.routes, hit[0]), many = hit.length && members(lv, res.routes, hc).length > 1; // V2.77.0: Farbe mit mehreren Quellen – alle Leitungen bis zum Sammler beschreiben
      h3 = many ? COLW[hc] + ' nach der Reparatur: ' + gathered(lv, res.routes, hc)
        : show.map(x => (isRaw(x) ? rawName(lv, x) : COLW[x.id]) + ' nach der Reparatur: ' + describe(lv, x).replace(/\.$/, '') + '.').join(' ');
    } else if (m.spec && m.spec.stumps) { // V2.82.0: Stümpfe (Akt VII), Generator tools/stumpgen.cjs; Hinweis drei beschreibt die Farbe mit den meisten Stümpfen
      const r = stumpGen(m.spec, m.spec.seed); if (!r) throw new Error(`Kapitel ${n} ${m.id}: Seed liefert kein Stumpf-Level`);
      lv = r.level; const res = E.simulateLayers(lv, toPlacements(lv, r.solution, E.portsFor));
      if (!res.ok) throw new Error(`Kapitel ${n} ${m.id}: Engine lehnt die Solver-Lösung ab`);
      usedZ = res.routes; const cnt = id => lv.stumps.filter(o => o.id === id).length, id = ['A', 'B', 'C'].reduce((a, b) => cnt(b) > cnt(a) ? b : a);
      // V2.86.0 (Kapitel 41): mit Sammler, Umspanner oder Rohrpost beschreibt der Hinweis die gesammelte Farbe, den Werksstrom oder die Leitung durch die Röhre
      const isRaw = x => lv.sources[res.routes.indexOf(x)].raw, many = ['A', 'B', 'C'].find(c => members(lv, res.routes, c).length > 1), one = x => (isRaw(x) ? rawName(lv, x) : COLW[x.id]) + ': ' + describe(lv, x).replace(/\.$/, '') + '.';
      h3 = many ? COLW[many] + ': ' + gathered(lv, res.routes, many) : res.routes.some(isRaw) ? res.routes.filter(isRaw).map(one).join(' ') : one(res.routes.find(x => x.path.some(q => q.kind === 'tube')) || res.routes.find(x => x.id === id));
    } else if (m.spec && (m.spec.trafo || m.spec.posts) && !m.spec.mergers && !m.spec.reverse) { // V2.72.0: Neubau mit Umspanner und/oder Rohrpost auf einem Leitungsbrett (Kapitel 29), tools/graft.cjs
      const r = graft(m.spec); if (!r) throw new Error(`Kapitel ${n} ${m.id}: Seed liefert kein Level`);
      lv = r.level; const res = E.simulateLayers(lv, toPlacements(lv, r.solution, E.portsFor)), isRaw = x => lv.sources[res.routes.indexOf(x)].raw;
      if (!res.ok) throw new Error(`Kapitel ${n} ${m.id}: Engine lehnt die Solver-Lösung ab`);
      usedZ = res.routes; const raws = res.routes.filter(isRaw); // ohne Werksstrom beschreibt der Hinweis die Leitung durch die Rohrpost
      h3 = (raws.length ? raws : [res.routes.find(x => x.path.some(q => q.kind === 'tube')) || res.routes[0]]).map(x => (isRaw(x) ? rawName(lv, x) : COLW[x.id]) + ': ' + describe(lv, x).replace(/\.$/, '') + '.').join(' ');
    } else if (m.spec && m.spec.tubes) { // V2.47.0: Rohrpost (Akt III), Generator tools/tubegen.cjs
      const r = tubeGen(m.spec, m.spec.seed); if (!r) throw new Error(`Kapitel ${n} ${m.id}: Seed liefert kein Rohrpost-Level`);
      lv = r.level; const res = E.simulateLayers(lv, toPlacements(lv, r.solution, E.portsFor));
      if (!res.ok) throw new Error(`Kapitel ${n} ${m.id}: Engine lehnt die Solver-Lösung ab`);
      usedZ = res.routes;
      const rt = res.routes.find(x => x.path.some(q => q.kind === 'tube')) || res.routes[0];
      h3 = ({ A: 'Cyan', B: 'Violett', C: 'Orange' })[rt.id] + ': ' + describe(lv, rt).replace(/\.$/, '') + '.';
    } else if (m.spec && (m.spec.mergers || m.spec.reverse)) { // V2.75.0: Sammler; Hinweis drei beschreibt beide Leitungen der gesammelten Farbe
      const r = mergeGen(m.spec, m.spec.seed); if (!r) throw new Error(`Kapitel ${n} ${m.id}: Seed liefert kein Sammler-Level`);
      lv = r.level; const res = E.simulateLayers(lv, toPlacements(lv, r.solution, E.portsFor));
      if (!res.ok) throw new Error(`Kapitel ${n} ${m.id}: Engine lehnt die Solver-Lösung ab`);
      usedZ = res.routes; const id = ['A', 'B', 'C'].find(c => members(lv, res.routes, c).length > 1);
      h3 = COLW[id] + ': ' + gathered(lv, res.routes, id);
    } else if (m.spec && m.spec.raw) { // V2.68.0: Umspanner (Akt V), Generator tools/trafogen.cjs; Hinweis drei beschreibt die Werksleitungen
      const r = trafoGen(m.spec, m.spec.seed); if (!r) throw new Error(`Kapitel ${n} ${m.id}: Seed liefert kein Umspanner-Level`);
      lv = r.level; const res = E.simulateLayers(lv, toPlacements(lv, r.solution, E.portsFor));
      if (!res.ok) throw new Error(`Kapitel ${n} ${m.id}: Engine lehnt die Solver-Lösung ab`);
      usedZ = res.routes;
      h3 = res.routes.filter((x, i) => lv.sources[i].raw).map(x => rawName(lv, x) + ': ' + describe(lv, x).replace(/\.$/, '') + '.').join(' ');
    } else if (m.spec) {
      const r = generate(m.spec); if (!r || r.count !== 1) throw new Error(`Kapitel ${n} ${m.id}: Seed liefert kein eindeutiges Level`);
      lv = r.level; const res = E.simulateLayers(lv, toPlacements(lv, r.solution, E.portsFor));
      if (!res.ok) throw new Error(`Kapitel ${n} ${m.id}: Engine lehnt die Solver-Lösung ab`);
      usedZ = res.routes;
      h3 = 'Cyan: ' + describe(lv, res.routes.find(x => x.id === 'A')).replace(/\.$/, '') + '.';
    } else lv = m.level;
    const { spec, level, hint3, growText, ...rest } = m; const hints = [...m.hints];
    if (hints.length === 2) hints.push(hint3 || h3);
    if (usedZ && lv.layers > 1) { const per = lv.cols * lv.rows, zs = new Set(usedZ.flatMap(r => r.path.map(q => Math.floor(q.index / per))));
      for (let z = 0; z < lv.layers; z++) if (!zs.has(z)) throw new Error(`Kapitel ${n} ${m.id}: Etage ${z + 1} bleibt in der Lösung leer`); } // V2.43.0
    if (m.floors && m.floors.length !== lv.layers) throw new Error(`Kapitel ${n} ${m.id}: floors braucht einen Namen je Etage`); // V2.43.0: Etagen-Namen (z. B. Keller 1)
    if (hints.some(h => /\d/.test(h))) throw new Error(`Kapitel ${n} ${m.id}: Ziffer in einem Hinweis: ${hints.find(h => /\d/.test(h))}`);
    out.missions.push({ ...rest, hints, cols: lv.cols, rows: lv.rows, layers: lv.layers, sources: lv.sources, targets: lv.targets, walls: lv.walls, inventory: lv.inventory,
      ...(lv.fixed ? { fixed: lv.fixed } : {}), ...(lv.prebuilt ? { prebuilt: lv.prebuilt, fault: lv.fault } : {}), ...(lv.valves ? { valves: lv.valves } : {}), ...(lv.checkpoints && lv.checkpoints.length ? { checkpoints: lv.checkpoints } : {}), ...(lv.tubes && lv.tubes.length ? { tubes: lv.tubes } : {}), ...(lv.trafos && lv.trafos.length ? { trafos: lv.trafos } : {}), ...(lv.stumps && lv.stumps.length ? { stumps: lv.stumps } : {}), ...(lv.phases ? { phases: lv.phases } : {}) });
  }
  return out;
}
const fileFor = (n, title) => { const ex = fs.readdirSync(LV).find(f => f.startsWith(`story-${String(n).padStart(2, '0')}-`));
  return path.join(LV, ex || `story-${String(n).padStart(2, '0')}-${title.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^a-z0-9]+/g, '-').replace(/-$/, '')}.json`); };
module.exports = { build, describe };
if (require.main === module) {
  const args = process.argv.slice(2), check = args.includes('--check');
  const ns = args.filter(a => /^\d+$/.test(a)).map(Number);
  const all = fs.readdirSync(SRC).map(f => /^kapitel-(\d+)\.json$/.exec(f)).filter(Boolean).map(x => +x[1]).sort((a, b) => a - b);
  let bad = 0;
  for (const n of ns.length ? ns : all) {
    const o = build(n), f = fileFor(n, o.title), txt = JSON.stringify(o, null, 1) + '\n';
    if (check) { const same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === txt; if (!same) bad++; console.log(`${same ? 'OK ' : 'ABWEICHUNG'} ${path.basename(f)}`); }
    else { fs.writeFileSync(f, txt); console.log(`geschrieben ${path.basename(f)} (${o.missions.length} Einträge)`); }
  }
  // Prototyp Störfall (seit V2.37.0): tools/story-src/stoerfall-proto.json -> levels/proto-stoerfall.json
  if (!ns.length && fs.existsSync(path.join(SRC, 'stoerfall-proto.json'))) {
    const o = build('stoerfall-proto.json'), f = path.join(LV, 'proto-stoerfall.json'), txt = JSON.stringify(o, null, 1) + '\n';
    if (check) { const same = fs.existsSync(f) && fs.readFileSync(f, 'utf8') === txt; if (!same) bad++; console.log(`${same ? 'OK ' : 'ABWEICHUNG'} proto-stoerfall.json`); }
    else { fs.writeFileSync(f, txt); console.log(`geschrieben proto-stoerfall.json (${o.missions.length} Einträge)`); }
  }
  if (bad) process.exit(1);
}
