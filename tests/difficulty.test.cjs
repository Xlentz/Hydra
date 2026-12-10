// V2.11.0: Einführungslevel am Kapitel- bzw. Mechanikanfang und steigende Schwierigkeit innerhalb der Gruppen.
const assert = require('node:assert/strict');
require('../src/engine.js'); require('../src/levels.js');
const L = globalThis.HydraLevels, rank = { Einfach: 0, Mittel: 1, Schwer: 2, Experte: 3 };
const lv = id => L.find(l => l.id === id);
const INTRO = [26, 31, 41, 42, 61, 62, 81, 82, 101, 102, 121, 122, 141, 142];
for (const id of INTRO) {
  const l = lv(id);
  assert.ok(rank[l.difficulty] <= 1, `Level ${id}: Einführung ist Einfach oder Mittel`);
  assert.ok(l.boardVersion >= 1, `Level ${id}: boardVersion verwirft alte Bretter`);
  assert.ok(l.cols <= 7 && l.rows <= 7, `Level ${id}: kleines Brett`);
}
for (const [a, b] of [[27, 30], [32, 35], [36, 40], [43, 60], [63, 80], [83, 100], [103, 120], [123, 140], [143, 150]])
  for (let i = a + 1; i <= b; i++) assert.ok(rank[lv(i).difficulty] >= rank[lv(i - 1).difficulty], `Level ${i}: Schwierigkeit fällt nicht gegenüber Level ${i - 1}`);
for (const c of globalThis.HydraChapters.filter(c => c.chapter >= 4)) assert.ok(rank[lv(c.from).difficulty] <= 1, `Kapitel ${c.chapter} beginnt mit einem Einfach- oder Mittel-Level`);
console.log(`PASS V2.11.0: ${INTRO.length} Einführungslevel, Schwierigkeit steigt innerhalb jeder Gruppe.`);
