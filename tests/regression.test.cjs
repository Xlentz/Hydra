// Regressionstests zu den Befunden des Audits (V2.5.0 -> V2.7.2)
const assert = require('node:assert/strict');
const fs = require('fs');
require('../src/engine.js'); require('../src/levels.js');
const E = globalThis.HydraEngine, L = globalThis.HydraLevels;
const WL = require('./fixtures/weiche-levels.json').levels; // Weichenlevel bis V2.18.0 (Weichenlogik bleibt geprüft)
const lvl = id => L.find(l => l.id === id), wlvl = id => WL.find(l => l.id === id);
// V2.19.0: kein Level nutzt mehr die Weiche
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
// Alle Referenzlösungen (außer Weichenlevel, dort phasenweise) bleiben gültig
for (const l of L) if (!l.switchChallenge) assert.equal(E.simulate(l, E.solutionMap(l)).ok, true, `Level ${l.id}`);
for (const l of L.filter(x => x.switchChallenge)) for (const st of l.switchChallenge.stages) {
  const m = new Map(E.solutionMap(l)); const i = E.indexOf(l.switchChallenge.cell.x, l.switchChallenge.cell.y, l.cols);
  m.set(i, { ...m.get(i), branch: st.branch });
  assert.equal(E.simulate(l, m, { phaseBranch: st.branch }).ok, true, `Level ${l.id} ${st.label}`);
}
// B2: fehlende Weiche meldet das korrekt
for (const id of [8, 20]) {
  const l = wlvl(id), m = new Map(E.solutionMap(l)); m.delete(E.indexOf(l.switchChallenge.cell.x, l.switchChallenge.cell.y, l.cols));
  const r = E.simulate(l, m, { phaseBranch: null });
  assert.equal(r.ok, false); assert.match(r.errors.join(' '), /Setze die Weiche/);
}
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
// B1: Auto-Ausrichtung von Weiche/Splitter richtet den Eingang zum Nachbarn aus
for (const [id, type, at, feeder] of [[8, 'switch', [2, 2], [1, 2]], [10, 'splitter', [2, 3], [1, 3]]]) {
  const l = type === 'switch' ? wlvl(id) : lvl(id), m = map(l, [S(...feeder)]);
  for (let pref = 0; pref < 4; pref++) {
    const s = E.suggestPlacement(l, m, E.indexOf(at[0], at[1], l.cols), type, pref);
    assert.equal(E.switchDirections({ rotation: s.rotation }).input, 3, `${type} Vorgabe ${pref}: Eingang muss nach Westen zeigen`);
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
assert.ok(app.includes('boardVersion:item.boardVersion'), 'Import übernimmt boardVersion');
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
assert.ok(/delete it\.board;delete it\.switchVerifiedBranches/.test(app), 'Laden entfernt gespeicherte Bretter');
assert.ok(/placements=new Map\(\);switchVerified=new Set\(\);/.test(app), 'Mission beginnt mit leerem Brett');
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
// Level 20: Die Weiche darf auch auf einem anderen Feld stehen (Lösung des Spielers, 12 statt 14 Geraden)
{
  const l = wlvl(20), S2 = (x, y, r = 0) => ({ x, y, type: 'straight', rotation: r });
  const base = [S2(1,3), S2(2,3), S2(3,3), S2(4,2,1), { x:4, y:1, type:'elbow', rotation:1 }, S2(5,1), ...[1,2,3,4,5,6,7].map(x => S2(x,6))];
  for (const branch of [0, 1]) {
    const m = map(l, [...base, { x:4, y:3, type:'switch', rotation:0, branch }]);
    const r = E.simulate(l, m, { phaseBranch: branch });
    assert.equal(r.ok, true, `Level 20 mit Weiche neben der Ostsenke, Phase ${branch}: ${r.errors.join(' ')}`);
  }
  // Weiche abseits der Leitung zählt nicht
  const off = map(l, [S2(1,3), S2(2,3), S2(3,3), S2(4,3), ...[1,2,3,4,5,6,7].map(x => S2(x,6)), { x:0, y:0, type:'switch', rotation:0, branch:0 }]);
  assert.equal(E.simulate(l, off, { phaseBranch: 0 }).ok, false, 'Weiche außerhalb der Leitung darf nicht genügen');
}
// V2.7.3: Level 20 verlangt die kurze Lösung (12 Geraden); die alte 16-Teile-Referenz passt nicht mehr ins Inventar.
{
  const l = wlvl(20), S2 = (x, y, r = 0) => ({ x, y, type: 'straight', rotation: r });
  assert.equal(l.boardVersion, 1, 'Level 20: boardVersion verwirft alte Bretter');
  assert.deepEqual(l.inventory, { straight: 12, elbow: 1, switch: 1 });
  const old = [S2(1,3), { x:2, y:3, type:'switch', rotation:0, branch:0 }, S2(3,3), S2(4,3), S2(2,2,1), { x:2, y:1, type:'elbow', rotation:1 }, S2(3,1), S2(4,1), S2(5,1), ...[1,2,3,4,5,6,7].map(x => S2(x,6))];
  const r = E.simulate(l, map(l, old), { phaseBranch: 0 });
  assert.equal(r.ok, false, 'alte Referenz mit 14 Geraden überschreitet das Inventar');
  assert.ok(r.errors.some(e => /Bauteil-Limit/.test(e)), 'Meldung nennt das Bauteil-Limit');
}
console.log('PASS V2.7.3: Regressionstests zu A1–A3, B1–B8, C1–C5 bestanden.');
