// V2.36.0: Story im Spielstand – Laden, Übernahme des Prototyp-Fortschritts, Bereinigung, XP je Mission, Import.
// Die Speicherfunktionen werden direkt aus src/app.js gelesen (Abschnitt loadSave … persist) und mit einem
// nachgebildeten localStorage ausgeführt.
const assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm');
const src = fs.readFileSync('src/app.js', 'utf8');
const a = src.indexOf('const SAVE_KEY='), b = src.indexOf('function persist(');
assert.ok(a >= 0 && b > a, 'Speicherabschnitt in src/app.js gefunden');
const code = src.slice(a, b).replace(/^let saveData=loadSave\(\),[^\n]*\n/m, '');
const win = {}; vm.runInNewContext(fs.readFileSync('src/levels.js', 'utf8'), { window: win });
const Story = win.HydraStory; assert.ok(Story && Story.length >= 6, 'Story-Daten geladen');
function run(store) {
  const ls = { d: { ...store }, getItem(k) { return k in this.d ? this.d[k] : null }, setItem(k, v) { this.d[k] = String(v) }, removeItem(k) { delete this.d[k] } };
  const ctx = { window: win, localStorage: ls, JSON, Math, Number, Object, Set, Array, String };
  vm.runInNewContext(code + '\nthis.api={loadSave,storyClean,storyXp,storyMissionXp,defaultSave,radioInfo};', ctx);
  const J = x => JSON.parse(JSON.stringify(x)); // Objekte aus dem VM-Kontext für deepEqual angleichen
  return { ...ctx.api, loadSave: () => J(ctx.api.loadSave()), storyClean: v => J(ctx.api.storyClean(v)), ls };
}
const SAVE = 'hydra-logic-v2-save', PROTO = 'hydra-logic-story-proto';
const ms = Story.flatMap(c => c.missions.map(m => ({ ...m, chapter: c.chapter })));

// XP-Tabelle: Kapitel 1–2 100, 3–4 200, 5 400, 6 800, Werkstatt 100; Summe Akt I
{ const { storyMissionXp, storyXp } = run({});
  for (const m of ms) assert.equal(storyMissionXp(m), m.kind === 'repair' ? 100 : { 1: 100, 2: 100, 3: 200, 4: 200, 5: 400, 6: 800, 7: 200, 8: 200, 9: 300, 10: 300, 11: 400, 12: 800, 13: 400, 14: 400, 15: 500, 16: 500, 17: 600, 18: 1000, 19: 700, 20: 700, 21: 800, 22: 800, 23: 900, 24: 1500, 25: 900, 26: 900, 27: 1000, 28: 1000, 29: 1100, 30: 1800, 31: 1200, 32: 1200, 33: 1300, 34: 1300, 35: 1400, 36: 2200, 37: 1500, 38: 1500, 39: 1600, 40: 1600, 41: 1700, 42: 2600 }[m.chapter], `XP ${m.id}`);
  const all = { done: Object.fromEntries(ms.map(m => [m.id, 3])) };
  assert.equal(storyXp(all), ms.reduce((s, m) => s + storyMissionXp(m), 0));
  console.log(`PASS V2.36.0: XP je Story-Mission nach Kapitel, Akt I zusammen ${storyXp(all)} XP.`); }

// Neuer Spieler und alter Spielstand ohne story
{ let r = run({}); let d = r.loadSave(); assert.deepEqual(d.story, { done: {} }); assert.equal(d.xp, 0);
  r = run({ [SAVE]: JSON.stringify({ version: 2, xp: 1234, levels: { 1: { completed: true, stars: 3, bestPieces: 4 } }, settings: { sound: true } }) });
  d = r.loadSave(); assert.deepEqual(d.story, { done: {} }); assert.equal(d.xp, 1234); assert.equal(d.levels[1].stars, 3); assert.equal(d.settings.sound, true);
  console.log('PASS V2.36.0: Spielstand ohne story wird mit leerem Story-Fortschritt geladen, Einsätze und XP bleiben.'); }

// Übernahme des Prototyp-Schlüssels: bessere Sterne gewinnen, XP für neue Lösungen, Schlüssel gelöscht, unbekannte Einträge verworfen
{ const dec = ms.find(m => m.decision).decision, log = ms.find(m => m.logbook).logbook;
  const r = run({ [SAVE]: JSON.stringify({ version: 2, xp: 500, levels: {}, settings: {}, story: { done: { S1: 3, S2: 1 } } }),
    [PROTO]: JSON.stringify({ done: { S1: 2, S2: 3, S3: 2, XX: 3, S4: 7 }, logbook: { [log.id]: 1, LX: 1 }, choices: { [dec.id]: dec.options[1].id, foo: 'bar' }, hint: { layers: 1 } }) });
  const d = r.loadSave();
  assert.deepEqual(d.story.done, { S1: 3, S2: 3, S3: 2 }, 'bessere Sterne, nur bekannte Missionen, Sterne 1–3');
  assert.deepEqual(d.story.logbook, { [log.id]: 1 }); assert.deepEqual(d.story.choices, { [dec.id]: dec.options[1].id }); assert.deepEqual(d.story.hint, { layers: 1 });
  assert.equal(d.xp, 500 + r.storyMissionXp(ms.find(m => m.id === 'S3')), 'XP nur für die neu übernommene Mission S3');
  assert.equal(r.ls.getItem(PROTO), null, 'Prototyp-Schlüssel gelöscht');
  assert.deepEqual(JSON.parse(r.ls.getItem(SAVE)).story.done, d.story.done, 'Übernahme sofort gespeichert');
  const again = run(r.ls.d).loadSave(); assert.equal(again.xp, d.xp, 'zweites Laden schreibt keine XP doppelt gut');
  console.log('PASS V2.36.0: Prototyp-Fortschritt wird einmalig übernommen (bessere Sterne, XP-Gutschrift, alter Schlüssel gelöscht).'); }

// Nur Prototyp-Schlüssel, noch kein Spielstand; kaputter Prototyp-Schlüssel
{ let r = run({ [PROTO]: JSON.stringify({ done: { S1: 3, R1: 2 } }) }); let d = r.loadSave();
  assert.deepEqual(d.story.done, { S1: 3, R1: 2 }); assert.equal(d.xp, 200);
  r = run({ [PROTO]: '{kaputt' }); d = r.loadSave(); assert.deepEqual(d.story, { done: {} }); assert.equal(r.ls.getItem(PROTO), null);
  console.log('PASS V2.36.0: Übernahme ohne vorhandenen Spielstand; unlesbarer Prototyp-Schlüssel wird verworfen.'); }

// Bereinigung für Import: ungültige Typen
{ const { storyClean } = run({});
  assert.deepEqual(storyClean(null), { done: {} }); assert.deepEqual(storyClean('x'), { done: {} });
  assert.deepEqual(storyClean({ done: { S1: '2', S2: 0, S3: 3.7, H1: -1 }, endings: { a: 1, 'b c': 1 }, eggs: [1] }), { done: { S1: 2, S3: 3 }, endings: { a: 1 } });
  console.log('PASS V2.36.0: Story-Daten aus Import und Spielstand werden bereinigt.'); }

// V2.39.0 Funkreserve: Bereinigung von story.hints und Berechnung der Reserve
{ const { storyClean, radioInfo } = run({});
  assert.deepEqual(storyClean({ done: {}, hints: { S1: 3, S2: 1, S3: 9, XX: 2, S4: '2' } }), { done: {}, hints: { S1: 3, S4: 2 } });
  assert.deepEqual(storyClean({ done: {}, hints: 'x' }), { done: {} });
  const rep = ms.filter(m => m.kind === 'repair'), logs = ms.filter(m => m.logbook);
  let r = radioInfo({ done: {} }); assert.equal(r.earned, 3); assert.equal(r.left, 3);
  r = radioInfo({ done: { [rep[0].id]: 1 }, logbook: { [logs[0].logbook.id]: 1 }, hints: { S1: 3, S2: 2 } });
  assert.deepEqual([r.earned, r.spent, r.left], [5, 3, 2]);
  r = radioInfo({ done: {}, hints: { S1: 3, S2: 3, S3: 3 } }); assert.equal(r.left, 0, 'nie negativ');
  { // V2.80.0: Bonus-Eintrag wird nur berechnet; er steht nie im Spielstand und bringt keinen Funkspruch
    const b = Story.find(c => c.bonusLog).bonusLog, st = Object.fromEntries(b.needs.map(id => [id, 1]));
    assert.equal(b.needs.length, 6); assert.deepEqual(storyClean({ done: {}, logbook: { ...st, [b.id]: 1 } }).logbook, st); }
  const act1 = ms.filter(m => m.chapter <= 6), act1logs = act1.filter(m => m.logbook);
  const all = { done: Object.fromEntries(act1.map(m => [m.id, 1])), logbook: Object.fromEntries(act1logs.map(m => [m.logbook.id, 1])) };
  console.log(`PASS V2.39.0: Funkreserve bereinigt und berechnet (Akt I vollständig: ${radioInfo(all).earned} Funksprüche).`);
  // V2.40.0: HL-7 neu gestartet = +2; erreichtes Störfall-Ziel (done 2) = +1, bloß bestanden (1) = 0
  assert.equal(radioInfo({ done: {}, choices: { hl7: 'restart' } }).earned, 5);
  assert.equal(radioInfo({ done: {}, choices: { hl7: 'isolate' } }).earned, 3);
  assert.equal(radioInfo({ done: { RS1: 2, RS3: 1 } }).earned, 4);
  console.log('PASS V2.40.0: HL-7-Ausgleich und Störfall-Ziele in der Funkreserve.'); }

// V2.39.1: Merker „Funkreserve erklärt“ (story.hint.radio) bleibt erhalten, Unbekanntes fällt weg
{ const { storyClean } = run({});
  assert.deepEqual(storyClean({ done: {}, hint: { layers: 1, radio: 1, x: 1 } }), { done: {}, hint: { layers: 1, radio: 1 } });
  assert.deepEqual(storyClean({ done: {}, hint: { radio: true } }), { done: {}, hint: { radio: 1 } });
  assert.deepEqual(storyClean({ done: {}, hint: { x: 1 } }), { done: {} });
  console.log('PASS V2.39.1: Merker für die Funkreserve-Erklärung wird bereinigt und erhalten.'); }

// V2.41.0: angefangene Story-Bretter (story.boards) werden bereinigt und erhalten
{ const { storyClean } = run({});
  const c = storyClean({ done: {}, boards: { S1: [[3, 'elbow', 1], [7, 'portal', 2, 32], [5, 'weiche', 0], [-1, 'straight', 0], [9, 'straight', 7], [11, 'merger', 3], 'x'], XX: [[1, 'elbow', 0]], S2: [] } });
  assert.deepEqual(c.boards, { S1: [[3, 'elbow', 1], [7, 'portal', 2, 32], [11, 'merger', 3]] }); // Sammler seit V2.74.0
  assert.deepEqual(storyClean({ done: {}, boards: [1, 2] }), { done: {} });
  assert.deepEqual(storyClean({ done: {} }), { done: {} }, 'ohne boards bleibt der Spielstand wie bisher');
  console.log('PASS V2.41.0: Story-Bretter werden bereinigt; alte Spielstände ohne boards unverändert.'); }


// V2.56.0: Phasen-Missionen (story.phases[id] = {p, start, r}) werden bereinigt und erhalten; Funkreserve zählt erreichte Phasen-Ziele
{ const { storyClean, radioInfo } = run({});
  const c = storyClean({ done: {}, phases: { T1: { p: 1, start: [[3, 'elbow', 1], [7, 'portal', 2, 32], [5, 'weiche', 0]], r: [0, 'x'] }, T2: { p: 5, start: [] }, S1: { p: 1, start: [] }, XX: { p: 1, start: [] }, T3: { p: 1 } } });
  assert.deepEqual(c.phases, { T1: { p: 1, start: [[3, 'elbow', 1], [7, 'portal', 2, 32]], r: [0] } }, 'nur Missionen mit Phasen, gültige Phase und Einträge');
  assert.deepEqual(storyClean({ done: {}, phases: [1] }), { done: {} });
  assert.deepEqual(storyClean({ done: {} }), { done: {} }, 'ohne phases bleibt der Spielstand wie bisher');
  assert.equal(radioInfo({ done: { T1: 2 } }).left - radioInfo({ done: { T1: 1 } }).left, 1, 'erreichtes Phasen-Ziel gibt einen Funkspruch');
  console.log('PASS V2.56.0: Phasen-Zustand der Story wird bereinigt; alte Spielstände ohne phases unverändert.'); }
