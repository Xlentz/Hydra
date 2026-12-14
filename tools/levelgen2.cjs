// Konstruktiver Levelgenerator (Hilfswerkzeug, nicht Teil des Builds).
// 1. Eine Lösung wird zuerst gebaut: zufällige, sich nicht kreuzende Leitungen je Farbe, mit Splittern, Kreuzungen,
//    Messpunkten oder festen Portalen. Am Ende jedes Weges steht eine Senke.
// 2. Das Inventar entspricht exakt dieser Lösung.
// 3. Der Solver zählt alle Lösungen. Solange es zu viele gibt (oder kürzere), wird ein Hindernis auf ein Feld gesetzt,
//    das von möglichst vielen anderen Lösungen benutzt wird, aber nicht von der Referenz ("Wände schnitzen").
// 4. Ergebnis wird mit der Engine geprüft (verify) und bewertet.
// V2.19.0: spec.crosses = Anzahl Kreuzungen (ein Weg quert eine vorhandene Gerade senkrecht; die Gerade wird zur Kreuzung),
//          spec.checkpoints = Anzahl Messpunkte (Felder der Referenz, die die meisten Alternativen ausschließen).
// V2.22.0: spec.valves = Anzahl Ventile (eine Gerade der Referenz wird zum festen Ventil ihrer Farbe in Flussrichtung;
//          gewählt wird die Gerade, die die Lösungsanzahl am stärksten senkt).
// Modul: generate(spec, seed) -> Level-Objekt (ohne Texte) oder null.
const { enumerate, verify } = require('./solver.cjs');
const E = global.HydraEngine;
const D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
const COLORS = { A: '#19e5ff', B: '#b28aff', C: '#ffbd59' };

function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

function elbowRotation(entry, out) {
  const want = [entry, out].sort().join('');
  for (let r = 0; r < 4; r++) if ([0, 1].map(d => (d + r) % 4).sort().join('') === want) return r;
  return 0;
}

// spec: { cols, rows, colors: [{id, forks}], portals, len:[min,max], turn, maxSol, minParts, maxWallRatio }
// forks = Anzahl Splitter dieser Farbe. Die Weiche (switch) gibt es seit V2.21.0 nicht mehr.
function build(spec, rnd) {
  const { cols, rows } = spec;
  const used = new Map(); // idx -> {kind}
  const idx = (x, y) => y * cols + x;
  const inb = (x, y) => x >= 0 && y >= 0 && x < cols && y < rows;
  const free = (x, y) => inb(x, y) && !used.has(idx(x, y));
  const ri = n => Math.floor(rnd() * n);
  const level = { cols, rows, sources: [], targets: [], walls: [], fixedPortals: [], solution: [] };
  let portalsLeft = spec.portals || 0, pairNo = 0;
  const lenR = spec.len || [2, 6];
  let crossesLeft = spec.crosses || 0;
  const pieceAt = (x, y) => level.solution.find(p => p.x === x && p.y === y);
  // Kann ein Weg in Richtung d das Feld (x,y) als Kreuzung queren? (senkrechte Gerade dort, dahinter frei)
  const crossable = (x, y, d) => {
    if (crossesLeft <= 0 || !inb(x, y) || used.get(idx(x, y)) !== 'piece') return false;
    const p = pieceAt(x, y);
    return !!p && p.type === 'straight' && p.rotation % 2 !== (d + 1) % 2 && free(x + D[d][0], y + D[d][1]);
  };

  // Läuft ab Feld (x,y) in Richtung dir. Legt Teile, endet mit Senke. Gibt false zurück, wenn es klemmt.
  function branch(color, x, y, dir, forksLeft, lenO) {
    const LR = lenO || lenR;
    let steps = LR[0] + ri(LR[1] - LR[0] + 1);
    let sinceTurn = 0;
    for (let guard = 0; guard < 60; guard++) {
      const nx = x + D[dir][0], ny = y + D[dir][1];
      if (!free(nx, ny)) {
        if (!crossable(nx, ny, dir)) return false;
        const p = pieceAt(nx, ny); p.type = 'cross'; p.rotation = 0; used.set(idx(nx, ny), 'cross'); crossesLeft--;
        x = nx; y = ny; steps--; sinceTurn++; continue;
      }
      const entry = (dir + 2) % 4;
      if (steps <= 0 && !(forksLeft > 0)) { // Senke
        used.set(idx(nx, ny), 'target');
        const t = { x: nx, y: ny, id: color, color: COLORS[color], entry };
        level.targets.push(t);
        return true;
      }
      // Portal?
      if (portalsLeft > 0 && rnd() < (spec.portalChance || 0.5) && sinceTurn >= 0) {
        const cands = [];
        for (let py = 0; py < rows; py++) for (let px = 0; px < cols; px++) {
          if (!free(px, py) || (px === nx && py === ny)) continue;
          if (Math.abs(px - nx) + Math.abs(py - ny) < 3) continue;
          const ox = px + D[dir][0], oy = py + D[dir][1];
          if (!free(ox, oy) || (ox === nx && oy === ny)) continue;
          cands.push([px, py]);
        }
        if (cands.length) {
          const [px, py] = cands[ri(cands.length)];
          const pairId = `P-${++pairNo}`;
          used.set(idx(nx, ny), 'portal'); used.set(idx(px, py), 'portal');
          level.fixedPortals.push({ x: nx, y: ny, pairId }, { x: px, y: py, pairId });
          portalsLeft--; x = px; y = py; steps--; continue;
        }
      }
      // Gabel (Splitter)?
      const wantFork = forksLeft > 0;
      const forkNow = wantFork && (steps <= 1 || (steps <= Math.max(1, Math.floor(lenR[1] / 2)) && rnd() < 0.5));
      if (forkNow) {
        const turn = (dir + 3) % 4;
        const tx = nx + D[turn][0], ty = ny + D[turn][1];
        if (free(tx, ty)) {
          used.set(idx(nx, ny), 'piece');
          const piece = { x: nx, y: ny, type: 'splitter', rotation: (entry + 1) % 4 };
          level.solution.push(piece);
          const order = rnd() < 0.5 ? [0, 1] : [1, 0];
          const rest = forksLeft - 1;
          const split = [ri(rest + 1)]; split.push(rest - split[0]); // Splitter auf beide Äste verteilen
          for (const o of order) {
            const d2 = o === 0 ? dir : turn;
            const ok = branch(color, nx, ny, d2, split[o]);
            if (!ok) return false;
          }
          return true;
        }
      }
      // Gerade oder Bogen
      let out = dir;
      if (sinceTurn >= 1 && rnd() < (spec.turn || 0.35)) out = rnd() < 0.5 ? (dir + 1) % 4 : (dir + 3) % 4;
      // Ausweichen, wenn geradeaus blockiert
      const ahead = (d) => { const ax = nx + D[d][0], ay = ny + D[d][1]; return free(ax, ay) || crossable(ax, ay, d); };
      // Kreuzungen gezielt suchen: quert ein möglicher Weg eine senkrechte Gerade, meist dorthin abbiegen.
      if (crossesLeft > 0 && steps > 1) {
        const cx = [dir, (dir + 1) % 4, (dir + 3) % 4].filter(d => crossable(nx + D[d][0], ny + D[d][1], d));
        if (cx.length && rnd() < 0.75) out = cx[ri(cx.length)];
      }
      if (!ahead(out)) { const alts = [(dir + 1) % 4, (dir + 3) % 4, dir].filter(ahead); if (!alts.length) return false; out = alts[ri(alts.length)]; }
      used.set(idx(nx, ny), 'piece');
      if (out === dir) level.solution.push({ x: nx, y: ny, type: 'straight', rotation: (dir + 1) % 2 });
      else { level.solution.push({ x: nx, y: ny, type: 'elbow', rotation: elbowRotation(entry, out) }); sinceTurn = -1; }
      sinceTurn++; x = nx; y = ny; dir = out; steps--;
    }
    return false;
  }

  for (const c of spec.colors) {
    let placed = false;
    for (let t = 0; t < 40 && !placed; t++) {
      const x = ri(cols), y = ri(rows), out = ri(4);
      if (!free(x, y) || !free(x + D[out][0], y + D[out][1])) continue;
      used.set(idx(x, y), 'source');
      level.sources.push({ x, y, id: c.id, color: COLORS[c.id], out });
      placed = true;
      if (!branch(c.id, x, y, out, c.forks || 0, c.len)) return null;
    }
    if (!placed) return null;
  }
  if (portalsLeft > 0 && !spec.portalsOptional) return null;
  if (spec.colors.some(c => c.switch)) throw new Error('Die Weiche (switch) wird nicht mehr unterstützt.');
  if ((spec.crosses || 0) !== level.solution.filter(p => p.type === 'cross').length) return null;
  const forksWanted = spec.colors.reduce((a, c) => a + (c.forks || 0), 0);
  if (level.solution.filter(p => p.type === 'splitter').length !== forksWanted) return null;
  if (!level.fixedPortals.length) delete level.fixedPortals;
  level.inventory = {};
  for (const p of level.solution) level.inventory[p.type] = (level.inventory[p.type] || 0) + 1;
  return { level, used };
}

// Ersetzt die Gerade auf dem Feld des Ventils durch das Ventil (Lösung und Inventar werden angepasst).
function withValve(level, v) {
  const solution = level.solution.filter(p => !(p.x === v.x && p.y === v.y));
  const inventory = { ...level.inventory, straight: (level.inventory.straight || 0) - 1 };
  if (!inventory.straight) delete inventory.straight;
  return { ...level, solution, inventory, valves: [...(level.valves || []), v] };
}

function refSig(level) {
  return level.solution.map(p => {
    const i = p.y * level.cols + p.x;
    return [i, `${i}:${p.type}${p.type === 'straight' ? p.rotation % 2 : p.type === 'cross' ? 0 : p.rotation}`];
  }).sort((a, b) => a[0] - b[0]).map(e => e[1]).join('|');
}

function generate(spec, seed) {
  const rnd = rng(seed);
  let b = null;
  for (let t = 0; t < (spec.buildTries || 400); t++) {
    const c = build(spec, rnd);
    if (!c || c.level.solution.length < (spec.minParts || 0)) continue;
    c.level.id = 999;
    if (!E.validateLevel(c.level).valid || !verify(c.level, c.level.solution)) continue;
    b = c; break;
  }
  if (!b) return null;
  const { level, used } = b;
  if (spec.valves) {
    level.valves = [];
    for (let k = 0; k < spec.valves; k++) {
      const run = E.simulate(level, E.solutionMap(level));
      const cands = [];
      for (const r of run.routes) for (const g of r.path) if (g.kind === 'pipe' && g.type === 'straight') cands.push({ i: g.index, id: r.id, dir: g.exit });
      let bestV = null;
      for (const c of cands) {
        const x = c.i % level.cols, y = Math.floor(c.i / level.cols);
        const trial = withValve(level, { x, y, id: c.id, dir: c.dir });
        const n = enumerate(trial, { cap: 400, maxNodes: spec.maxNodes || 1.5e6 }).count;
        if (!bestV || n < bestV.n || (n === bestV.n && rnd() < 0.5)) bestV = { n, v: { x, y, id: c.id, dir: c.dir } };
      }
      if (!bestV) return null;
      Object.assign(level, withValve(level, bestV.v));
      used.set(bestV.v.y * level.cols + bestV.v.x, 'valve');
    }
    if (!verify(level, level.solution)) return null;
  }
  const sig = refSig(level);
  const par = level.solution.length;
  const freeCells = cols => { const a = []; for (let i = 0; i < level.cols * level.rows; i++) if (!used.has(i)) a.push(i); return a; };
  const maxWalls = Math.floor((spec.maxWallRatio || 0.3) * level.cols * level.rows);
  // Messpunkte: je Runde das Referenzfeld wählen, das die Lösungsanzahl am stärksten senkt (muss sie senken).
  if (spec.checkpoints) {
    const run = E.simulate(level, E.solutionMap(level)), ownerOf = new Map();
    for (const r of run.routes) for (const g of r.path) if (g.kind === 'pipe' && g.type !== 'cross') ownerOf.set(g.index, r.id);
    level.checkpoints = [];
    for (let k = 0; k < spec.checkpoints; k++) {
      const base = enumerate(level, { cap: 400, maxNodes: spec.maxNodes || 1.5e6 }).count;
      let bestC = null;
      for (const [i, id] of ownerOf) {
        if (level.checkpoints.some(c => c.y * level.cols + c.x === i)) continue;
        const trial = { ...level, checkpoints: [...level.checkpoints, { x: i % level.cols, y: Math.floor(i / level.cols), id }] };
        const n = enumerate(trial, { cap: 400, maxNodes: spec.maxNodes || 1.5e6 }).count;
        if (n < base && (!bestC || n < bestC.n || (n === bestC.n && rnd() < 0.5))) bestC = { n, c: trial.checkpoints.at(-1) };
      }
      if (!bestC) return null;
      level.checkpoints.push(bestC.c);
    }
  }
  let last = null;
  for (let iter = 0; iter < 80; iter++) {
    const s = enumerate(level, { cap: 120, maxNodes: spec.maxNodes || 1.5e6, keep: 120 });
    last = s;
    if (s.unsupported) return null;
    const alts = s.solutions.filter(x => x.sig !== sig);
    const shorter = Object.keys(s.sizes).some(n => Number(n) < par);
    if (!s.truncated && s.count >= 1 && s.count <= (spec.maxSol || 1) && !shorter) break;
    if (level.walls.length >= maxWalls) return null;
    // Feld wählen, das viele Alternativen benutzen, die Referenz aber nicht.
    const freq = new Map();
    const pool = s.truncated && !alts.length ? [] : alts;
    for (const a of pool) for (const p of a.pieces) { const i = p.y * level.cols + p.x; if (!used.has(i)) freq.set(i, (freq.get(i) || 0) + 1); }
    let cell;
    if (freq.size) { const best = Math.max(...freq.values()); const top = [...freq].filter(([, n]) => n === best).map(([i]) => i); cell = top[Math.floor(rnd() * top.length)]; }
    else { const fc = freeCells(); if (!fc.length) return null; cell = fc[Math.floor(rnd() * fc.length)]; }
    used.set(cell, 'wall');
    level.walls.push({ x: cell % level.cols, y: Math.floor(cell / level.cols) });
  }
  if (!last || last.truncated || last.count < 1 || last.count > (spec.maxSol || 1)) return null;
  // Endkontrolle mit Engine-Prüfung aller Lösungen
  const fin = enumerate(level, { cap: 50, maxNodes: 4e6, verify: true, referenceSig: sig });
  if (fin.truncated || fin.rejected || !fin.referenceFound || fin.count > (spec.maxSol || 1)) return null;
  // Überflüssige Wände entfernen (die die Lösungsanzahl nicht ändern)
  for (let i = level.walls.length - 1; i >= 0; i--) {
    const w = level.walls[i];
    const trial = { ...level, walls: level.walls.filter((_, j) => j !== i) };
    const s = enumerate(trial, { cap: 50, maxNodes: 4e6, verify: true, referenceSig: sig });
    if (!s.truncated && !s.rejected && s.referenceFound && s.count <= fin.count && !Object.keys(s.sizes).some(n => Number(n) < par)) level.walls = trial.walls;
    void w;
  }
  const end = enumerate(level, { cap: 50, maxNodes: 4e6, verify: true, referenceSig: sig });
  if (end.truncated || end.rejected || !end.referenceFound || end.count > (spec.maxSol || 1)) return null;
  const turns = level.solution.filter(p => p.type === 'elbow').length;
  return { level, count: end.count, nodes: end.nodes, walls: level.walls.length, turns, par };
}

function render(l) {
  const g = []; for (let y = 0; y < l.rows; y++) g.push(Array(l.cols).fill('.'));
  for (const w of l.walls) g[w.y][w.x] = '#'; for (const s of l.sources) g[s.y][s.x] = s.id; for (const t of l.targets) g[t.y][t.x] = t.id.toLowerCase();
  for (const p of l.fixedPortals || []) g[p.y][p.x] = p.pairId.slice(2);
  for (const p of l.solution) g[p.y][p.x] = p.type === 'straight' ? (p.rotation % 2 ? '|' : '-') : p.type === 'elbow' ? ['└', '┌', '┐', '┘'][p.rotation] : p.type === 'splitter' ? 'S' : p.type === 'cross' ? '+' : 'W';
  for (const c of l.checkpoints || []) g[c.y][c.x] = '◇';
  for (const v of l.valves || []) g[v.y][v.x] = '↑→↓←'[v.dir];
  return g.map(r => r.join(' ')).join('\n');
}

// Beste Variante aus mehreren Seeds wählen.
function best(spec, seedBase, tries, scoreFn) {
  let top = null;
  for (let t = 0; t < tries; t++) {
    const r = generate(spec, seedBase * 7919 + t);
    if (!r) continue;
    r.score = scoreFn ? scoreFn(r) : Math.log10(r.nodes) * 4 + r.turns * 1.5 + r.par * 0.5 - r.walls * 0.8 - (r.count - 1) * 3;
    if (!top || r.score > top.score) top = r;
  }
  return top;
}

module.exports = { generate, best, render, refSig, build, rng };

if (require.main === module) {
  const spec = JSON.parse(process.argv[2]);
  const r = best(spec, spec.seed || 1, spec.tries || 30);
  if (!r) { console.log('nichts gefunden'); process.exit(1); }
  console.log(`Lösungen ${r.count} Knoten ${r.nodes} Teile ${r.par} Bögen ${r.turns} Wände ${r.walls} Score ${r.score.toFixed(1)}`);
  console.log(render(r.level));
}
