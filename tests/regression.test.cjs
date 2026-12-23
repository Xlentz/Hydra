// Regressionstests zu den Befunden des Audits (V2.5.0 -> V2.7.2)
const assert = require('node:assert/strict');
const fs = require('fs');
require('../src/engine.js'); require('../src/levels.js');
const E = globalThis.HydraEngine, L = globalThis.HydraLevels;
const lvl = id => L.find(l => l.id === id);
// V2.19.0: kein Level nutzt mehr die Weiche; V2.21.0: Weichenlogik entfernt
assert.ok(L.every(l => !l.switchChallenge && !(l.inventory.switch > 0)), 'Weiche in keinem Level mehr');
const map = (level, arr) => new Map(arr.map(p => [E.indexOf(p.x, p.y, level.cols), p]));
const S = (x, y) => ({ x, y, type: 'straight', rotation: 0 });

// A1: Level 10 darf nicht ohne Splitter/zweite Senke lösbar sein
{
  const l = lvl(10);
  const bypass = E.simulate(l, map(l, [1, 2, 3, 4, 5].map(x => S(x, 3))));
  assert.equal(bypass.ok, false, 'Level 10 ohne Splitter muss scheitern');
  assert.match(bypass.errors.join(' '), /Nicht alle Senken/);
  assert.equal(E.simulate(l, E.solutionMap(l)).ok, true, 'Referenzlösung Level 10 bleibt gültig');
}
// Alle Referenzlösungen bleiben gültig
for (const l of L) assert.equal(E.simulate(l, E.solutionMap(l)).ok, true, `Level ${l.id}`);
// B4: Portalpaar darf nicht von zwei Farben gemeinsam benutzt werden
{
  const mini = { cols: 7, rows: 5, inventory: { portal: 2 }, walls: [],
    sources: [{ x: 0, y: 1, id: 'A', color: '#1', out: 1 }, { x: 5, y: 4, id: 'B', color: '#2', out: 0 }],
    targets: [{ x: 6, y: 3, id: 'A', color: '#1', entry: 3 }, { x: 1, y: 0, id: 'B', color: '#2', entry: 2 }] };
  const r = E.simulate(mini, map(mini, [{ x: 1, y: 1, type: 'portal', rotation: 0, pairId: 'Z' }, { x: 5, y: 3, type: 'portal', rotation: 0, pairId: 'Z' }]));
  assert.equal(r.ok, false, 'geteiltes Portalpaar muss abgelehnt werden');
}
// B5: Level ohne Quellen darf nicht abstürzen
assert.doesNotThrow(() => { const r = E.simulate({ cols: 3, rows: 3, inventory: { straight: 1 }, targets: [], walls: [] }, new Map()); assert.equal(r.ok, false); });
// B1: Auto-Ausrichtung des Splitters richtet den Eingang zum Nachbarn aus
for (const [id, type, at, feeder] of [[8, 'splitter', [2, 2], [1, 2]], [10, 'splitter', [2, 3], [1, 3]]]) {
  const l = lvl(id), m = map(l, [S(...feeder)]);
  for (let pref = 0; pref < 4; pref++) {
    const s = E.suggestLayer(E.flat(l), m, E.indexOf(at[0], at[1], l.cols), type, pref);
    assert.equal(E.splitterDirections({ rotation: s.rotation }).input, 3, `${type} Vorgabe ${pref}: Eingang muss nach Westen zeigen`);
  }
}
// C1-C4: Hinweise
const seen = new Set();
for (const l of L) {
  assert.equal((l.hints || []).length, 3, `Level ${l.id}: genau 3 Hinweise`);
  const key = l.hints.join('|'); assert.ok(!seen.has(key), `Level ${l.id}: Hinweise doppelt`); seen.add(key);
  for (const t of [l.description, ...l.hints]) {
    assert.ok(t && t.length > 15, `Level ${l.id}: Text zu kurz`);
    assert.ok(!/Referenzroute|Hindernisstruktur/.test(t), `Level ${l.id}: Platzhaltertext`);
    assert.ok(!/\(\d+\s*,\s*\d+\)/.test(t), `Level ${l.id}: Koordinaten im Text`);
  }
}
assert.ok(!/Jede Route benötigt vor und nach dem Portal eine Gerade/.test(lvl(19).hints.join(' ')));
// C5 (seit V2.12.0): XP je Stufe statt streng steigender Kurve; geprüft in tests/tiers.test.cjs und im Levelcheck.
// Struktur: CSS-Quelle, Service Worker, Versionen
const html = fs.readFileSync('index.html', 'utf8'), app = fs.readFileSync('src/app.js', 'utf8'), pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
assert.ok(/<link rel="stylesheet" href="styles\.css(\?v=[0-9a-f]+)?">/.test(html) && !/<style>[^<]*\.pipe/.test(html), 'styles.css ist die einzige CSS-Quelle');
assert.ok(html.includes('apple-touch-icon'));
assert.ok(app.includes('serviceWorker.register'), 'Service Worker wird registriert');
assert.ok(fs.readFileSync('sw.js', 'utf8').includes(`hydra-logic-v${pkg.version}`), 'SW-Cache-Version = Paketversion');
assert.ok(JSON.parse(fs.readFileSync('manifest.json', 'utf8')).name.includes(pkg.version));
assert.ok(!/V2\.0 ·/.test(app), 'Versionstext');
assert.ok(app.includes('boardVersion:it.boardVersion'), 'Import übernimmt boardVersion');
assert.ok(app.includes('function repairPortal(')&&app.includes('function isUnlocked('),'Umkoppeln und Freischaltung vorhanden');
// Neugestaltete Level 17/19: alte triviale Lösungen scheitern, neue Referenz gilt
{
  const l17=lvl(17), old=[...[2,3,4,5,6].map(x=>S(x,0)),{x:7,y:0,type:'elbow',rotation:2},...[1,2,3,4,5].map(y=>({x:7,y,type:'straight',rotation:1})),{x:7,y:6,type:'elbow',rotation:3}];
  assert.equal(E.simulate(l17,map(l17,old)).ok,false,'alte Randroute in Level 17 muss scheitern');
  const l19=lvl(19), olds=[S(1,1),{x:2,y:1,type:'portal',rotation:0,pairId:'a'},{x:6,y:1,type:'portal',rotation:0,pairId:'a'},S(7,1),S(1,5),{x:2,y:5,type:'portal',rotation:0,pairId:'b'},{x:6,y:5,type:'portal',rotation:0,pairId:'b'},S(7,5)];
  assert.equal(E.simulate(l19,map(l19,olds)).ok,false,'Level 19 verlangt jetzt Bögen nach dem Portal');
  assert.ok(l19.inventory.elbow>=4&&l17.inventory.elbow>=6);
}
// V2.15.1: Bretter werden nicht mehr gespeichert; Laden, Import und Missionsstart entfernen alte Bretter, Abschluss bleibt.
assert.ok(!app.includes('function saveBoard') && !/\.board=\[/.test(app), 'Bretter werden nicht gespeichert');
{ // V2.63.0: Prüfung am Verhalten statt am Quelltext – Laden und Import übernehmen nur bekannte, gültige Werte
  const src = app.match(/^function levelsClean\(v\)\{.*\}$/m); assert.ok(src, 'levelsClean gefunden');
  const clean = new Function(src[0] + ';return levelsClean')();
  assert.deepEqual(clean({ 1: { completed: true, stars: 3, bestPieces: 4, boardVersion: 2, board: [1], switchVerifiedBranches: [] }, 2: { completed: 1, stars: -1, bestPieces: 'x' }, 3: null, 4: 7, 5: { completed: true, stars: 9 }, __proto__x: {} }),
    { 1: { completed: true, stars: 3, bestPieces: 4, boardVersion: 2 }, 2: { completed: true, stars: 0, bestPieces: null }, 5: { completed: true, stars: 3, bestPieces: null } }, 'Laden entfernt gespeicherte Bretter und ungültige Werte');
  for (const v of [null, undefined, 5, 'x', []]) assert.deepEqual(clean(v), {}, 'kaputte Level-Liste ergibt eine leere');
}
assert.ok(/\n placements=new Map\(\);\n/.test(app), 'Mission beginnt mit leerem Brett');
assert.ok(!/item\.board[^V]/.test(app) && !app.includes('item.switchVerifiedBranches'), 'Import übernimmt keine Bretter');
// Feste Portale und Solver
{
  const { enumerate } = require('../tools/solver.cjs');
  const l19 = lvl(19);
  assert.equal(enumerate(l19, { cap: 50 }).count, 1, 'Level 19 ist eindeutig lösbar');
  assert.equal(enumerate(lvl(17), { cap: 50 }).count, 2, 'Level 17 hat genau zwei Lösungen');
  assert.equal(enumerate(lvl(18), { cap: 50 }).count, 1, 'Level 18 ist eindeutig lösbar');
  const app2 = fs.readFileSync('src/app.js', 'utf8');
  assert.ok(/function portalSVG\(/.test(app2) && /if\(piece\.type==="portal"\)return portalSVG/.test(app2), 'Portale nutzen einen eigenen Renderer ohne Rohrstummel');
  const fp = l19.fixedPortals[0], m = new Map(); m.set(E.indexOf(fp.x, fp.y, l19.cols), { type: 'straight', rotation: 0 });
  assert.ok(E.simulate(l19, m).errors.some(e => /festes Portal/.test(e)), 'Teile auf festen Portalen werden abgelehnt');
  const bad = { ...l19, fixedPortals: [l19.fixedPortals[0]] };
  assert.equal(E.validateLevel(bad).valid, false, 'unvollständiges festes Paar wird erkannt');
  assert.equal(E.withFixed(l19, new Map()).size, 4);
}
// Automatische Updates: Versionsmarken, Build-Kennung und Update-Prüfung
{
  const ver = JSON.parse(fs.readFileSync('version.json', 'utf8'));
  assert.ok(/^[0-9a-f]{10}$/.test(ver.build) && ver.version === pkg.version, 'version.json mit Build-Kennung');
  assert.ok(fs.readFileSync('src/build-info.js', 'utf8').includes(ver.build), 'build-info.js passt zu version.json');
  for (const f of ['styles.css', 'src/engine.js', 'src/levels.js', 'src/build-info.js', 'src/app.js']) assert.ok(html.includes(`${f}?v=${ver.build}`), 'Versionsmarke fehlt: ' + f);
  assert.ok(/checkForUpdate/.test(app) && /visibilitychange/.test(app) && /updateViaCache:"none"/.test(app), 'Update-Prüfung beim Zurückkehren');
  assert.ok(/cache:"no-cache"/.test(fs.readFileSync('sw.js', 'utf8')), 'Service Worker fragt den Server immer nach dem aktuellen Stand');
}
console.log('PASS V2.7.3: Regressionstests zu A1–A3, B1–B8, C1–C5 bestanden.');
