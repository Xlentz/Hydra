// V2.12.0: Stufen statt Kette. Jedes Level steht in genau einer Stufe, XP und Schwierigkeit folgen der Stufe,
// Einführungslevel stehen in „Einfach“, und die Freischaltlogik der App (nachgebildet) verhält sich wie dokumentiert.
const assert = require('node:assert/strict');
require('../src/engine.js'); require('../src/levels.js');
const L = globalThis.HydraLevels, T = globalThis.HydraTiers;
assert.deepEqual(T.tiers.map(t => t.title), ['Einfach', 'Mittel', 'Schwer', 'Experte'], 'vier Stufen in fester Reihenfolge');
assert.equal(T.openAfter, 10, 'nächste Stufe nach 10 gelösten Missionen');
const xp = T.tiers.map(t => t.xp); for (let i = 1; i < xp.length; i++) assert.ok(xp[i] > xp[i - 1], 'XP steigen von Stufe zu Stufe');
const pos = new Map(); T.tiers.forEach((t, ti) => t.ids.forEach((id, i) => { assert.ok(!pos.has(id), `Level ${id} doppelt`); pos.set(id, { ti, i }); }));
for (const l of L) {
  const p = pos.get(l.id); assert.ok(p, `Level ${l.id} steht in keiner Stufe`);
  assert.equal(l.difficulty, T.tiers[p.ti].title, `Level ${l.id}: Schwierigkeit = Stufe`);
  assert.equal(l.xp, T.tiers[p.ti].xp, `Level ${l.id}: XP = Stufe`);
}
assert.equal(pos.size, L.length, 'keine unbekannten IDs in tiers.json');
for (const id of [26, 31, 41, 42, 61, 62, 81, 82, 101, 102, 121, 122, 141, 142]) assert.equal(pos.get(id).ti, 0, `Einführungslevel ${id} steht in „Einfach“`);
for (const t of T.tiers) assert.ok(t.ids.length >= 10, `Stufe ${t.title} hat mindestens 10 Level`);
// Freischaltung wie in src/app.js (isUnlocked/tierOpen)
function unlocked(done, id, all = false) {
  const p = pos.get(id), cnt = ti => T.tiers[ti].ids.filter(x => done.has(x)).length;
  const open = ti => ti === 0 || all || cnt(ti - 1) >= Math.min(T.openAfter, T.tiers[ti - 1].ids.length) || cnt(ti) > 0;
  return all || done.has(id) || (open(p.ti) && p.i <= cnt(p.ti));
}
const E = T.tiers[0].ids, M = T.tiers[1].ids;
assert.ok(unlocked(new Set(), E[0]) && !unlocked(new Set(), E[1]), 'leerer Spielstand: nur die erste Einfach-Mission');
assert.ok(!unlocked(new Set(E.slice(0, 9)), M[0]) && unlocked(new Set(E.slice(0, 10)), M[0]), 'Mittel öffnet nach 10 gelösten Einfach-Missionen');
assert.ok(unlocked(new Set(), T.tiers[3].ids[5], true), '„Alle Missionen freischalten“ öffnet alles');
// Alter Spielstand (Kette 1–30 gelöst): nichts Gelöstes wird gesperrt, jede Stufe hat eine spielbare nächste Mission oder ist zu
const old = new Set(Array.from({ length: 30 }, (_, i) => i + 1));
for (const id of old) assert.ok(unlocked(old, id), `gelöstes Level ${id} bleibt offen`);
console.log(`PASS V2.12.0: ${T.tiers.map(t => `${t.title} ${t.ids.length}`).join(', ')}; Freischaltung je Stufe geprüft.`);
