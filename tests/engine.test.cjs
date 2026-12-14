const assert = require('node:assert/strict');
require('../src/engine.js');
require('../src/levels.js');
const E = globalThis.HydraEngine;
const L = globalThis.HydraLevels;
const idx = (level, x, y) => E.indexOf(x, y, level.cols);

assert.ok(L.length >= 20);
assert.equal(Object.hasOwn(E.PIECES, 'valve'), false, 'Ventil ist vollständig aus dem Bauteilkatalog entfernt');
for (const level of L) {
  const validation = E.validateLevel(level);
  assert.equal(validation.valid, true, `${level.title}: ${validation.errors.join(' | ')}`);
  const solution = E.solutionMap(level);
  const phases = level.switchChallenge ? level.switchChallenge.stages : [null];
  for (const phase of phases) {
    const board = new Map(solution);
    if (phase) { const si = idx(level, level.switchChallenge.cell.x, level.switchChallenge.cell.y); board.set(si, { ...solution.get(si), type: 'switch', branch: phase.branch }); }
    const result = phase ? E.simulate(level, board, { phaseBranch: phase.branch }) : E.simulate(level, board);
    assert.equal(result.ok, true, `${level.title}${phase ? ` (${phase.label})` : ''}: ${result.errors.join(' | ')}`);
    assert.equal(result.routes.length, level.sources.length);
    for (const route of result.routes) {
      assert.equal(route.ok, true, `${level.title} route ${route.id}`);
      assert.equal(route.path[0].kind, 'source');
      assert.equal(route.path.at(-1).kind, 'target');
      assert.equal(route.path.at(-1).id, route.id);
      for (let i = 1; i < route.path.length; i++) {
        const a = route.path[i - 1], b = route.path[i];
        if (b.teleport || a.kind === 'target' || b.kind === 'pipe' && a.type === 'splitter') continue;
        assert.equal(Math.abs(a.x - b.x) + Math.abs(a.y - b.y), 1, `${level.title} route must move orthogonally`);
      }
    }
  }
}

assert.equal(E.simulate(L[0], new Map()).ok, false, 'empty board must not solve');
const wrongPiece = new Map(E.solutionMap(L[0]));
wrongPiece.set(idx(L[0], 1, 2), { type: 'elbow', rotation: 0 });
assert.equal(E.simulate(L[0], wrongPiece).ok, false, 'wrong piece must fail');
const unknownPiece = new Map(E.solutionMap(L[0]));
unknownPiece.set(idx(L[0], 0, 0), { type: 'valve', rotation: 0 });
assert.equal(E.simulate(L[0], unknownPiece).ok, false, 'removed module must be rejected even if present in an old save');

// Smart placement: straight, elbow and switch keep their automatic alignment.
const snapLevel = { cols: 4, rows: 3, inventory: { straight: 3, elbow: 2, switch: 1, splitter: 1, portal: 2 }, sources: [{ x: 0, y: 1, id: 'A', color: '#19e5ff', out: 1 }], targets: [{ x: 3, y: 1, id: 'A', color: '#19e5ff', entry: 3 }], walls: [] };
const straightSnap = E.suggestPlacement(snapLevel, new Map(), idx(snapLevel, 1, 1), 'straight', 1);
assert.equal(straightSnap.snapped, true);
assert.equal(straightSnap.rotation, 0);
const elbowSnapLevel = { cols: 3, rows: 3, inventory: { straight: 2, elbow: 2, switch: 1, splitter: 1, portal: 2 }, sources: [{ x: 1, y: 0, id: 'A', color: '#19e5ff', out: 2 }], targets: [{ x: 2, y: 1, id: 'A', color: '#19e5ff', entry: 3 }], walls: [] };
const elbowSnap = E.suggestPlacement(elbowSnapLevel, new Map(), idx(elbowSnapLevel, 1, 1), 'elbow', 2);
assert.equal(elbowSnap.snapped, true);
assert.equal(elbowSnap.rotation, 0);
const WL = require('./fixtures/weiche-levels.json').levels; // Weichenlevel bis V2.18.0 (Weichenlogik bleibt geprüft)
const switchLevel = WL.find(level => level.id === 8);
const switchSnap = E.suggestPlacement(switchLevel, new Map([[idx(switchLevel, 1, 2), { type: 'straight', rotation: 0 }]]), idx(switchLevel, 2, 2), 'switch', 0);
assert.equal(switchSnap.snapped, true);
assert.equal(switchSnap.rotation, 0);
console.log('PASS Auto-Ausrichtung: Gerade, Bogen und Weiche.');

// Level 7 is now a conventional routing puzzle; no valve or forced module remains.
const level7 = L.find(level => level.id === 7);
assert.deepEqual(level7.inventory, { straight: 4, elbow: 2 });
assert.equal(level7.requiredPieces, undefined);
assert.equal(E.simulate(level7, E.solutionMap(level7)).ok, true);

// Level 8 requires two distinct successful switch configurations on the same board.
const level8 = switchLevel;
const baseBoard = E.solutionMap(level8);
assert.equal(E.simulate(level8, baseBoard).ok, false, 'challenge cannot be completed without explicitly testing a switch phase');
const eastBoard = new Map(baseBoard);
eastBoard.set(idx(level8, 2, 2), { type: 'switch', rotation: 0, branch: 0 });
const east = E.simulate(level8, eastBoard, { phaseBranch: 0 });
assert.equal(east.ok, true, `east phase must reach SA2: ${east.errors.join(' | ')}`);
assert.equal(east.routes[0].path.at(-1).x, 5);
const northBoard = new Map(baseBoard);
northBoard.set(idx(level8, 2, 2), { type: 'switch', rotation: 0, branch: 1 });
const north = E.simulate(level8, northBoard, { phaseBranch: 1 });
assert.equal(north.ok, true, `north phase must reach SA1: ${north.errors.join(' | ')}`);
assert.equal(north.routes[0].path.at(-1).y, 0);
assert.equal(E.simulate(level8, eastBoard, { phaseBranch: 1 }).ok, false, 'a mismatched active branch cannot count as a successful phase');
const noSwitch = new Map(eastBoard);
noSwitch.set(idx(level8, 2, 2), { type: 'elbow', rotation: 0 });
assert.equal(E.simulate(level8, noSwitch, { phaseBranch: 0 }).ok, false, 'an elbow cannot substitute for the two-way switch');
const missingNorth = new Map(eastBoard);
missingNorth.delete(idx(level8, 2, 1));
assert.equal(E.simulate(level8, missingNorth, { phaseBranch: 1 }).ok, false, 'both switch branches must be physically connected');
const missingEast = new Map(northBoard);
missingEast.delete(idx(level8, 4, 2));
assert.equal(E.simulate(level8, missingEast, { phaseBranch: 0 }).ok, false, 'both switch branches must be physically connected');
console.log('PASS Level 7: sinnvolle Umleitung ohne Ventil.');
console.log('PASS Level 8: Ost- und Nordabgang müssen als getrennte Schaltphasen beide funktionieren.');

// Portal pair and teleport direction preservation.
const portalLevel = { cols: 6, rows: 3, inventory: { straight: 0, elbow: 0, switch: 0, splitter: 0, portal: 2 }, sources: [{ x: 0, y: 1, id: 'A', color: '#19e5ff', out: 1 }], targets: [{ x: 5, y: 1, id: 'A', color: '#19e5ff', entry: 3 }], walls: [] };
const portalBoard = new Map([[idx(portalLevel, 1, 1), { type: 'portal', rotation: 0, pairId: 'P1' }], [idx(portalLevel, 4, 1), { type: 'portal', rotation: 0, pairId: 'P1' }]]);
assert.equal(E.simulate(portalLevel, portalBoard).ok, true);
assert.ok(E.simulate(portalLevel, portalBoard).routes[0].path.some(p => p.kind === 'portal-exit' && p.teleport));
assert.equal(E.simulate(portalLevel, new Map([[idx(portalLevel, 1, 1), { type: 'portal', rotation: 0, pairId: 'P1' }]])).ok, false);

// Splitter sends energy through both branches; both must reach a sink.
const splitLevel = { cols: 5, rows: 5, inventory: { straight: 3, elbow: 0, switch: 0, splitter: 1, portal: 0 }, sources: [{ x: 0, y: 2, id: 'A', color: '#19e5ff', out: 1 }], targets: [{ x: 4, y: 2, id: 'A', color: '#19e5ff', entry: 3 }, { x: 2, y: 0, id: 'A', color: '#19e5ff', entry: 2 }], walls: [] };
const splitBoard = new Map([[idx(splitLevel, 1, 2), { type: 'straight', rotation: 0 }], [idx(splitLevel, 2, 2), { type: 'splitter', rotation: 0 }], [idx(splitLevel, 3, 2), { type: 'straight', rotation: 0 }], [idx(splitLevel, 2, 1), { type: 'straight', rotation: 1 }]]);
const splitResult = E.simulate(splitLevel, splitBoard);
assert.equal(splitResult.ok, true);
assert.equal(splitResult.routes[0].branches.length, 2);
const blockedBranch = new Map(splitBoard); blockedBranch.delete(idx(splitLevel, 2, 1));
assert.equal(E.simulate(splitLevel, blockedBranch).ok, false);
console.log('PASS Portale und Splitter: bestehende Mechaniken unverändert.');

// Inventory limits.
for (const level of L) {
  const solution = E.solutionMap(level);
  const counts = {};
  for (const piece of solution.values()) counts[piece.type] = (counts[piece.type] || 0) + 1;
  for (const [type, count] of Object.entries(counts)) assert.ok(count <= (level.inventory[type] || 0), `${level.title}: ${type} within inventory`);
  const firstType = Object.keys(level.inventory).find(type => level.inventory[type] > 0);
  if (firstType) {
    const freeCell = Array.from({ length: level.cols * level.rows }, (_, i) => i).find(i => !solution.has(i) && !level.sources.some(s => idx(level, s.x, s.y) === i) && !level.targets.some(t => idx(level, t.x, t.y) === i) && !(level.walls || []).some(w => idx(level, w.x, w.y) === i));
    if (freeCell !== undefined) {
      const existing = [...solution.values()].find(piece => piece.type === firstType);
      const overflow = new Map(solution); overflow.set(freeCell, { ...existing });
      const options = level.switchChallenge ? { phaseBranch: 0 } : undefined;
      assert.equal(E.simulate(level, overflow, options).ok, false, `${level.title}: inventory overflow rejected`);
    }
  }
}
console.log(`PASS Inventargrenzen für alle ${L.length} Level.`);
