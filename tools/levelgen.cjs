// Entwurfsgenerator für neue Level (Hilfswerkzeug, nicht Teil des Builds).
// Ablauf: zufällige Geometrie -> Solver mit großzügigem Inventar -> passende Lösung wählen -> Inventar = diese Lösung
//         -> erneut zählen; behalten, wenn 1..maxSol Lösungen und keine mit weniger Teilen. Ausgabe: ASCII-Skizze + JSON.
// Aufruf: node tools/levelgen.cjs '{"cols":7,"rows":7,"colors":[["A",2],["B",1]],"splitters":1,"walls":[3,6],
//          "minParts":12,"minElbows":3,"seed":1,"want":4,"tries":3000,"maxSol":2,"maxClose":0}'
// colors: [Kennung, Anzahl Senken]; walls: [min, max]; maxClose: erlaubte Endpunkt-Paare mit Abstand < 3.
// Die Auswahl, Texte, Hinweise und XP bleiben Handarbeit (siehe docs/LEVEL-AUTHORING.md).
const { enumerate } = require('./solver.cjs');
const E = global.HydraEngine;
const spec = JSON.parse(process.argv[2]);
let seed = spec.seed || 1; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648; const ri = n => Math.floor(rnd() * n);
const COLORS = { A: '#19e5ff', B: '#b28aff', C: '#ffbd59' };
function edgeCell(cols, rows, taken) { // Endpunkte bevorzugt am Rand, Richtung nach innen
  for (;;) {
    const side = ri(4); let x, y, inward;
    if (side === 0) { x = ri(cols); y = 0; inward = 2; } else if (side === 1) { x = cols - 1; y = ri(rows); inward = 3; } else if (side === 2) { x = ri(cols); y = rows - 1; inward = 0; } else { x = 0; y = ri(rows); inward = 1; }
    const k = x + ',' + y; if (taken.has(k)) continue;
    // Nachbarfeld nach innen frei?
    const nx = x + [0, 1, 0, -1][inward], ny = y + [-1, 0, 1, 0][inward];
    if (taken.has(nx + ',' + ny)) continue;
    taken.add(k); return { x, y, inward };
  }
}
function render(l, pcs) {
  const g = []; for (let y = 0; y < l.rows; y++) g.push(Array(l.cols).fill('.'));
  for (const w of l.walls) g[w.y][w.x] = '#'; for (const s of l.sources) g[s.y][s.x] = s.id; for (const t of l.targets) g[t.y][t.x] = t.id.toLowerCase();
  for (const p of l.fixedPortals || []) g[p.y][p.x] = 'P';
  const sym = p => p.type === 'straight' ? (p.rotation % 2 ? '|' : '-') : p.type === 'elbow' ? ['└', '┌', '┐', '┘'][p.rotation] : p.type === 'splitter' ? 'S' : 'W';
  for (const p of pcs || []) g[p.y][p.x] = sym(p);
  return g.map(r => r.join(' ')).join('\n');
}
const out = []; const stat={};
for (let t = 0; t < (spec.tries || 3000) && out.length < (spec.want || 8); t++) {
  const { cols, rows } = spec; const taken = new Set();
  const lv = { id: 999, cols, rows, sources: [], targets: [], walls: [], inventory: {} };
  for (const [id, nt] of spec.colors) {
    const s = edgeCell(cols, rows, taken); lv.sources.push({ x: s.x, y: s.y, id, color: COLORS[id], out: s.inward });
    for (let i = 0; i < nt; i++) { const c = edgeCell(cols, rows, taken); lv.targets.push({ x: c.x, y: c.y, id, color: COLORS[id], entry: c.inward }); }
  }
  const nw = spec.walls[0] + ri(spec.walls[1] - spec.walls[0] + 1);
  for (let i = 0; i < nw; i++) { const x = 1 + ri(cols - 2), y = 1 + ri(rows - 2), k = x + ',' + y; if (!taken.has(k)) { taken.add(k); lv.walls.push({ x, y }); } }
  if (!E.validateLevel({ ...lv, inventory: { straight: 1 } }).valid) continue;
  lv.inventory = { straight: spec.maxStraight || 12, elbow: spec.maxElbow || 6, splitter: spec.splitters || 0 };
  const s = enumerate(lv, { cap: 3000, maxNodes: 2e6, keep: 3000 });
  stat[s.truncated?"trunc":s.count===0?"zero":"ok"]=(stat[s.truncated?"trunc":s.count===0?"zero":"ok"]||0)+1; if (s.truncated || s.count === 0) continue;
  // Kandidatenlösungen: alle Splitter benutzt, Mindestanzahl Teile
  const cands = s.solutions.filter(x => x.pieces.filter(p => p.type === 'splitter').length === (spec.splitters || 0) && x.parts >= (spec.minParts || 6) && x.pieces.filter(p => p.type === 'elbow').length >= (spec.minElbows || 0));
  for (const c of cands.slice(0, 40)) {
    const inv = {}; for (const p of c.pieces) inv[p.type] = (inv[p.type] || 0) + 1;
    const l2 = { ...lv, inventory: inv };
    const s2 = enumerate(l2, { cap: 50, maxNodes: 3e6, keep: 5 });
    if (s2.truncated || s2.count < 1 || s2.count > (spec.maxSol || 2)) continue;
    if (Object.keys(s2.sizes).some(n => Number(n) < c.parts)) continue;
    const ends = [...l2.sources, ...l2.targets];
    let close = 0; for (let a = 0; a < ends.length; a++) for (let b = a + 1; b < ends.length; b++) if (Math.abs(ends[a].x - ends[b].x) + Math.abs(ends[a].y - ends[b].y) < 3) close++;
    const s3 = enumerate({ ...l2, walls: [] }, { cap: 200, maxNodes: 3e6 });
    const wallsMatter = s3.truncated || s3.count > s2.count;
    const score = Math.round(c.parts + 2 * (inv.elbow || 0) - 3 * (s2.count - 1) + 4 * Math.log10(s2.nodes) - 6 * close + (wallsMatter ? 3 : -5));
    if (close > (spec.maxClose ?? 0)) continue;
    out.push({ score, nodes: s2.nodes, wallsMatter, count: s2.count, inv, lv: l2, sol: c.pieces, sols: s2.solutions });
    break;
  }
}
out.sort((a, b) => b.score - a.score);
for (const o of out) { console.log(`--- score ${o.score} Knoten ${o.nodes} Wände ${o.wallsMatter} Lösungen ${o.count} Inventar ${JSON.stringify(o.inv)}`); console.log(render(o.lv, o.sol)); if (o.count > 1) console.log('Alternative:\n' + render(o.lv, o.sols.find(x => x.sig !== o.sols[0].sig || true) && o.sols[1].pieces)); console.log('JSON ' + JSON.stringify({ ...o.lv, solution: o.sol.map(({ x, y, type, rotation }) => ({ x, y, type, rotation })) })); }
console.log("gefunden", out.length, JSON.stringify(stat));
