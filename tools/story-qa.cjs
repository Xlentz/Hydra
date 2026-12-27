#!/usr/bin/env node
// Qualitätsprüfung der Story ohne eigenes Durchspielen (seit V2.35.1).
//   node tools/story-qa.cjs            – Einordnung je Mission (Suchaufwand, Stufe), Wege je Farbe
//   node tools/story-qa.cjs --facts    – zusätzlich Beschreibung, Hinweise und Funkspruch neben den Fakten der Lösung
// Die Stufen-Grenzen werden aus den Einsätzen ohne Portale berechnet (gleicher Löser, als eine Etage).
// Der Suchaufwand misst den Rechenaufwand des Lösers, nicht das gefühlte Spielen.
global.window = global;
const fs = require('fs'); const path = require('path'); const ROOT = path.join(__dirname, '..');
require(path.join(ROOT, 'src/engine.js')); require(path.join(ROOT, 'src/levels.js'));
const E = window.HydraEngine; const { solve, toPlacements } = require('./layersolve.cjs');
const tiers = require(path.join(ROOT, 'levels/tiers.json')).tiers; const FACTS = process.argv.includes('--facts');
const INV = inv => ({ straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...inv });
const fmt = n => n >= 1e6 ? (n / 1e6).toFixed(1).replace('.', ',') + ' Mio' : n >= 1e3 ? Math.round(n / 1e3) + ' T' : String(n);
const median = a => { a = [...a].sort((x, y) => x - y); return a[Math.floor((a.length - 1) / 2)]; };

// 1. Kalibrierung an den Einsätzen
const tierOf = {}; for (const t of tiers) for (const id of t.ids) tierOf[id] = t.title;
const by = {}; for (const l of HydraLevels) { if (l.fixedPortals || l.inventory.portal > 0) continue;
  const z = o => ({ ...o, z: 0 });
  const L = { cols: l.cols, rows: l.rows, layers: 1, sources: l.sources.map(z), targets: l.targets.map(z), walls: l.walls.map(z), inventory: INV(l.inventory),
    ...(l.checkpoints ? { checkpoints: l.checkpoints.map(z) } : {}), ...(l.valves ? { valves: l.valves.map(z) } : {}) };
  (by[tierOf[l.id]] = by[tierOf[l.id]] || []).push(solve(L, 3).nodes); }
const order = tiers.map(t => t.title); const med = order.map(t => median(by[t])); const max = Math.max(...by[order[order.length - 1]]);
const bounds = med.slice(1).map((m, i) => Math.sqrt(m * med[i]));
const classify = n => { for (let i = 0; i < bounds.length; i++) if (n < bounds[i]) return order[i]; return n <= max ? order[order.length - 1] : 'über ' + order[order.length - 1]; };
console.log('Einsätze (Median Suchaufwand): ' + order.map((t, i) => `${t} ${fmt(med[i])}`).join(', ') + `; höchster Wert ${fmt(max)}`);

// 2. Story-Missionen
const NM = { A: 'Cyan', B: 'Violett', C: 'Orange' }; const D = 'NOSW'; let problems = 0;
for (const f of fs.readdirSync(path.join(ROOT, 'levels')).filter(f => /^story-\d\d/.test(f)).sort()) {
  const c = JSON.parse(fs.readFileSync(path.join(ROOT, 'levels', f))); console.log(`\n== Kapitel ${c.chapter} „${c.title}“`);
  for (const m of c.missions) {
    if (m.kind === 'workshop' || m.fixed) { console.log(`  ${m.id.padEnd(3)} Werkstatt: ${m.title}`); continue; }
    const L = { ...(m.phases ? E.phaseBoard(m, m.phases.length - 1) : m), inventory: INV(m.inventory) }; const s = solve(L, 3); const pm = toPlacements(L, s.sols[0], E.portsFor); const sim = E.simulateLayers(L, pm);
    const ok = s.count === 1 && sim.ok; if (!ok) problems++;
    const mech = [['splitter', 'Splitter'], ['merger', 'Sammler'], ['cross', 'Kreuzung']].filter(([k]) => m.inventory[k]).map(x => x[1]).concat((m.valves || []).length ? ['Ventil'] : [], (m.checkpoints || []).length ? ['Messpunkt'] : [], (m.tubes || []).length ? ['Rohrpost'] : [], (m.trafos || []).length ? ['Umspanner'] : [], (m.stumps || []).length ? ['Stumpf'] : [], m.sources.some(s => s.fire) ? ['Brenner'] : []);
    console.log(`  ${m.id.padEnd(3)} ${fmt(s.nodes).padStart(8)}  ${classify(s.nodes).padEnd(13)} ${L.layers} Et. ${L.cols}x${L.rows}  ${mech.join('+') || '–'}${ok ? '' : `  !! Lösungen ${s.count}, Fluss ${sim.ok}`}`);
    if (!FACTS) continue;
    console.log(`      Beschreibung: ${m.description}\n      H1: ${m.hints[0]}\n      H2: ${m.hints[1]}${m.hints[2] ? `\n      H3: ${m.hints[2]}` : ''}\n      Vorher: ${(m.before || {}).text || ''}`);
    const N = L.cols * L.rows;
    for (const r of sim.routes) { const p = r.path; const seq = []; for (const q of p) if (seq[seq.length - 1] !== q.z) seq.push(q.z);
      const src = L.sources.find(o => o.id === r.id); const extra = [];
      const sp = p.filter(q => q.type === 'splitter').map(q => 'z' + q.z); if (sp.length) extra.push('Splitter ' + sp.join(','));
      const cr = p.filter(q => q.type === 'cross').map(q => 'z' + q.z + (q.entry % 2 === 0 ? ' längs' : ' quer')); if (cr.length) extra.push('Kreuzung ' + cr.join(','));
      const v = (L.valves || []).filter(o => o.id === r.id).map(o => 'z' + o.z); if (v.length) extra.push('Ventil ' + v.join(','));
      const cp = (L.checkpoints || []).filter(o => o.id === r.id).map(o => 'z' + o.z); if (cp.length) extra.push('Messpunkt ' + cp.join(','));
      // V2.42.1: Weg Schritt für Schritt (N/O/S/W je Feld, ↑/↓ = Schacht, | = Abzweig hinter einem Splitter)
      let w = ''; for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i];
        if (a.z !== b.z && a.x === b.x && a.y === b.y) w += b.z > a.z ? ' ↑ ' : ' ↓ ';
        else if (a.z === b.z && Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1) w += b.y < a.y ? 'N' : b.x > a.x ? 'O' : b.y > a.y ? 'S' : 'W';
        else w += ' | '; }
      r.walk = w.replace(/([NOSW])\1+/g, (m, c) => m.length + c);
      console.log(`      ${NM[r.id]}: Quelle z${src.z} nach ${D[src.out]}, Senken ${L.targets.filter(o => o.id === r.id).map(o => 'z' + o.z).join(',')}, Etagen ${seq.join('>')}${extra.length ? ', ' + extra.join(', ') : ''} (z0 = unten)`); console.log(`        Weg: ${r.walk}`); }
  }
}
console.log(problems ? `\nFEHLER: ${problems} Missionen ohne eindeutige Lösung` : '\nAlle Missionen eindeutig lösbar.');
process.exit(problems ? 1 : 0);
