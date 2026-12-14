const assert = require('node:assert/strict');
require('../src/engine.js'); require('../src/levels.js');
const E = globalThis.HydraEngine, L = globalThis.HydraLevels;
const idx = (level, x, y) => E.indexOf(x, y, level.cols);
const WL = require('./fixtures/weiche-levels.json').levels; // Weichenlevel bis V2.18.0 (Weichenlogik bleibt geprüft)
const level7 = L.find(level => level.id === 7), level8 = WL.find(level => level.id === 8);
assert.equal(Object.hasOwn(E.PIECES, 'valve'), false);
assert.equal(Object.hasOwn(level7.inventory, 'valve'), false);
assert.equal(E.simulate(level7, E.solutionMap(level7)).ok, true, 'Level 7 route works without a special valve');
assert.equal(level7.requiredPieces, undefined, 'no artificially forced module field remains');
const board = E.solutionMap(level8);
for (const stage of level8.switchChallenge.stages) {
  const state = new Map(board);
  state.set(idx(level8, 2, 2), { type: 'switch', rotation: 0, branch: stage.branch });
  const result = E.simulate(level8, state, { phaseBranch: stage.branch });
  assert.equal(result.ok, true, `${stage.label} branch: ${result.errors.join(' | ')}`);
  const target = result.routes[0].path.at(-1);
  assert.deepEqual({ x: target.x, y: target.y }, stage.target);
}
const wrong = new Map(board);
wrong.set(idx(level8, 2, 2), { type: 'switch', rotation: 0, branch: 1 });
assert.equal(E.simulate(level8, wrong, { phaseBranch: 0 }).ok, false, 'wrong physical switch state is rejected');
const elbow = new Map(board);
elbow.set(idx(level8, 2, 2), { type: 'elbow', rotation: 0 });
assert.equal(E.simulate(level8, elbow, { phaseBranch: 0 }).ok, false, 'simple elbow cannot replace the switch');
const disconnected = new Map(board);
disconnected.delete(idx(level8, 4, 2));
disconnected.set(idx(level8, 2, 2), { type: 'switch', rotation: 0, branch: 0 });
assert.equal(E.simulate(level8, disconnected, { phaseBranch: 0 }).ok, false, 'east branch cannot be left unfinished');
console.log('PASS Level 7: Standard-Routing statt Ventil-Zwang.');
console.log('PASS Level 8: beide Weichenabgänge haben reale, getrennte Ziele und werden einzeln geprüft.');
