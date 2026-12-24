// Generator für Ebenen-Level (Prototyp, Schachtregel A). Hilfswerkzeug, nicht Teil des Builds.
// Konstruktiv: Für jede Farbe wird zuerst ein Leitungsweg durch das Ebenen-Brett gelegt (Rohre und Schächte), dann
// werden Hindernisse ergänzt, bis der Solver genau eine Lösung findet; überflüssige Hindernisse werden wieder entfernt.
// Aufruf: node tools/layergen.cjs '<spec als JSON>'   spec: {cols, rows, layers, colors:["A","B"], shafts:[min,max],
//         len:[min,max] (Bauteile je Farbe), splitters:[min,max] (je Farbe), startLayer, seed, tries}
const { solve } = require('./layersolve.cjs');
const COLORS = { A: '#19e5ff', B: '#b28aff', C: '#ffbd59' };
const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function generate(spec) {
  const { cols, rows, layers } = spec, R = rng(spec.seed || 1), pick = a => a[Math.floor(R() * a.length)];
  const K = (x, y, z) => (z * rows + y) * cols + x, inside = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;
  const [lmin, lmax] = spec.len || [4, 10], [smin, smax] = spec.shafts || [1, 2];
  for (let attempt = 0; attempt < (spec.tries || 400); attempt++) {
    const used = new Set(), sources = [], targets = [], paths = [], straightAt = new Map(), crossAt = new Set();
    let fail = false;
    for (const id of spec.colors) {
      let ok = false;
      for (let t = 0; t < 60 && !ok; t++) {
        // Startfeld (Quelle) und Wachstum des Leitungsbaums (Splitter teilen in zwei Äste, jeder Ast endet in einer Senke)
        const z0 = spec.startLayer != null ? spec.startLayer : Math.floor(R() * layers);
        const sx = Math.floor(R() * cols), sy = Math.floor(R() * rows);
        if (used.has(K(sx, sy, z0))) continue;
        const loc = new Set([K(sx, sy, z0)]), steps = [], ends = [], locX = new Set();
        const want = lmin + Math.floor(R() * (lmax - lmin + 1)), wantS = smin + Math.floor(R() * (smax - smin + 1));
        const [pmin, pmax] = spec.splitters || [0, 0], wantP = pmin + Math.floor(R() * (pmax - pmin + 1));
        const cnt = { s: 0, p: 0, x: 0 };
        const [xmin, xmax] = sources.length && spec.crosses ? spec.crosses : [0, 0], wantX = xmax > xmin ? xmin + Math.floor(R() * (xmax - xmin + 1)) : xmin;
        const free = (x, y, z) => inside(x, y) && !used.has(K(x, y, z)) && !loc.has(K(x, y, z));
        const grow = (x, y, z, out, len) => {
          let n = 0;
          while (n < len) {
            const nx = x + D[out][0], ny = y + D[out][1];
            // Kreuzung (seit V2.28.0): quer über eine Gerade einer früheren Farbe
            const kx = K(nx, ny, z);
            if (inside(nx, ny) && cnt.x < wantX && straightAt.has(kx) && straightAt.get(kx) !== out % 2 && !crossAt.has(kx) && !locX.has(kx) && len - n >= 2) {
              steps.push({ k: kx, code: 'C' }); locX.add(kx); cnt.x++; x = nx; y = ny; n++; continue; }
            if (!free(nx, ny, z)) return false;
            const zs = [z + 1, z - 1].filter(k => k >= 0 && k < layers && free(nx, ny, k));
            if (zs.length && cnt.s < wantS && R() < 0.3) {
              const z2 = pick(zs), outs = [0, 1, 2, 3].filter(d => free(nx + D[d][0], ny + D[d][1], z2));
              if (outs.length) { const no = pick(outs); steps.push({ k: K(nx, ny, z), code: 'H' + ((out + 2) % 4) }, { k: K(nx, ny, z2), code: 'H' + no });
                loc.add(K(nx, ny, z)); loc.add(K(nx, ny, z2)); x = nx; y = ny; z = z2; out = no; cnt.s++; n++; continue; }
            }
            if (cnt.p < wantP && n >= 1 && len - n >= 3 && R() < 0.35) {
              steps.push({ k: K(nx, ny, z), code: 'P' + ((out + 3) % 4) }); loc.add(K(nx, ny, z)); cnt.p++;
              const rest = len - n - 1, a = Math.max(1, Math.floor(rest / 2)), b = Math.max(1, rest - a);
              return grow(nx, ny, z, out, a) && grow(nx, ny, z, (out + 3) % 4, b);
            }
            const turn = R(), no = turn < 0.55 ? out : turn < 0.775 ? (out + 1) % 4 : (out + 3) % 4;
            steps.push({ k: K(nx, ny, z), code: no === out ? 'S' + (out % 2) : 'E' + out + no, d: out });
            loc.add(K(nx, ny, z)); x = nx; y = ny; out = no; n++;
          }
          const tx = x + D[out][0], ty = y + D[out][1];
          if (!free(tx, ty, z)) return false;
          loc.add(K(tx, ty, z)); ends.push({ x: tx, y: ty, z, entry: (out + 2) % 4 });
          return true;
        };
        const so = Math.floor(R() * 4);
        if (!grow(sx, sy, z0, so, want) || cnt.s < wantS || cnt.p < wantP || cnt.x < wantX || !steps.length) continue;
        for (const k of loc) used.add(k);
        for (const k of locX) crossAt.add(k);
        for (const st of steps) if (st.code[0] === 'S') straightAt.set(st.k, +st.code[1]);
        sources.push({ id, x: sx, y: sy, z: z0, out: so, color: COLORS[id] });
        for (const e of ends) targets.push({ id, ...e, color: COLORS[id] });
        paths.push(steps); ok = true;
      }
      if (!ok) { fail = true; break; }
    }
    if (fail) continue;
    // Ventile und Messpunkte (seit V2.29.0): je Farbe auf Geraden (Ventil, festes Feld) bzw. Rohren (Messpunkt) des Lösungswegs.
    // Zufallszahlen nur, wenn die Spec sie verlangt – sonst bleiben ältere Seeds gültig.
    const valves = [], checkpoints = [], P = (k) => ({ x: k % cols, y: Math.floor(k / cols) % rows, z: Math.floor(k / (cols * rows)) });
    paths.forEach((p, ci) => { const id = spec.colors[ci];
      for (const [key, list] of [['valves', valves], ['checkpoints', checkpoints]]) { if (!spec[key]) continue;
        const [a, b] = spec[key], want = a + Math.floor(R() * (b - a + 1));
        for (let n = 0; n < want; n++) {
          const cand = p.filter(st => !st.taken && !crossAt.has(st.k) && (key === 'valves' ? st.code[0] === 'S' : st.code[0] === 'S' || st.code[0] === 'E'));
          if (!cand.length) break; const st = pick(cand); st.taken = true;
          if (key === 'valves') { st.code = 'V'; list.push({ id, ...P(st.k), dir: st.d, color: COLORS[id] }); } else list.push({ id, ...P(st.k), color: COLORS[id] }); } } });
    const inv = { straight: 0, elbow: 0, shaft: 0 };
    for (const p of paths) for (const s of p) { if (s.code === 'C' || s.code === 'V') continue; const t = s.code[0] === 'S' && crossAt.has(s.k) ? 'cross' : { S: 'straight', E: 'elbow', H: 'shaft', P: 'splitter' }[s.code[0]]; inv[t] = (inv[t] || 0) + (t === 'shaft' ? 0.5 : 1); }
    const level = { cols, rows, layers, sources, targets, walls: [], inventory: inv, ...(valves.length ? { valves } : {}), ...(checkpoints.length ? { checkpoints } : {}) };
    const free = []; for (let z = 0; z < layers; z++) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) if (!used.has(K(x, y, z))) free.push({ x, y, z });
    // Hindernisse ergänzen, bis genau eine Lösung
    const order = free.map(f => [R(), f]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
    const lim = spec.genLimit || Infinity; // V2.72.0: Obergrenze an Suchschritten je Suche; gehört zur Spec, damit das Brett wiederholbar bleibt
    let r = solve(level, 2, lim);
    while (r.count > 1 && !r.cut && order.length) { level.walls.push(order.pop()); r = solve(level, 2, lim); }
    if (r.cut || r.count !== 1) continue;
    // überflüssige Hindernisse entfernen (Brett offen halten)
    for (let i = level.walls.length - 1; i >= 0; i--) { const w = level.walls.splice(i, 1)[0], t = solve(level, 2, lim); if (t.cut || t.count !== 1) level.walls.splice(i, 0, w); }
    const full = solve(level, 50);
    return { level, solution: full.sols[0], count: full.count, nodes: full.nodes, attempt };
  }
  return null;
}
module.exports = { generate };
if (require.main === module) {
  const spec = JSON.parse(process.argv[2] || '{"cols":5,"rows":5,"layers":2,"colors":["A","B"],"seed":1}');
  const t = Date.now(), r = generate(spec);
  console.log(r ? JSON.stringify({ count: r.count, nodes: r.nodes, attempt: r.attempt, walls: r.level.walls.length, inv: r.level.inventory, ms: Date.now() - t }) : 'kein Level gefunden');
}
