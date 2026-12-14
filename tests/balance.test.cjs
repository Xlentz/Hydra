const assert = require('node:assert/strict');
require('../src/engine.js');
require('../src/levels.js');
const E = globalThis.HydraEngine, L = globalThis.HydraLevels;
const expected = {
  1: { straight: 3 }, 2: { straight: 3, elbow: 2 }, 3: { straight: 4, elbow: 4 },
  4: { straight: 8 }, 5: { straight: 8, elbow: 4 }, 6: { straight: 8, elbow: 2 },
  7: { straight: 4, elbow: 2 }, 8: { straight: 4, splitter: 1 } // V2.19.0: Splitter statt Weiche
};
for (const level of L) {
  if (expected[level.id]) assert.deepEqual(level.inventory, expected[level.id], `Level ${level.id}: ursprüngliches Inventar bleibt unverändert`);
  const solution = E.solutionMap(level), counts = {};
  for (const p of solution.values()) counts[p.type] = (counts[p.type] || 0) + 1;
  assert.deepEqual(counts, level.inventory, `Level ${level.id}: Referenzlösung nutzt das Inventar vollständig`);
  const phases = level.switchChallenge ? level.switchChallenge.stages : [null];
  for (const phase of phases) {
    const board = new Map(solution);
    if (phase) { const si = E.indexOf(level.switchChallenge.cell.x, level.switchChallenge.cell.y, level.cols); board.set(si, { ...(solution.get(si) || { rotation: 0 }), type: 'switch', branch: phase.branch }); }
    const result = phase ? E.simulate(level, board, { phaseBranch: phase.branch }) : E.simulate(level, board);
    assert.equal(result.ok, true, `Level ${level.id}${phase ? ` ${phase.label}` : ''}: Referenzlösung bleibt lösbar`);
  }
}
assert.equal(Object.hasOwn(E.PIECES, 'valve'), false, 'Valve component removed globally');
console.log(`PASS: alle ${globalThis.HydraLevels.length} Inventare entsprechen den Referenzlösungen.`);
console.log('PASS Weichenlevel: beide Weichenstellungen sind einzeln lösbar.');
console.log('PASS Ventil vollständig aus dem Bauteilkatalog entfernt.');
