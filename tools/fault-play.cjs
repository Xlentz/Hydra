// Löst die Störfall-Missionen des Prototyps (?stoerfall) im Browser per Antippen mit der kleinsten Zahl an Eingriffen
// (seit V2.37.0, Entwicklerwerkzeug wie tools/story-play.cjs, nicht in der CI).
// Aufruf: node tools/fault-play.cjs [--shots <Ordner>]
//         node tools/fault-play.cjs --tube [--shots <Ordner>]   (seit V2.46.0: Übungen des Prototyps Rohrpost, ?rohrpost)
//         node tools/fault-play.cjs --trafo [--shots <Ordner>]  (seit V2.67.0: Übungen des Prototyps Umspanner, ?umspanner)
//         node tools/fault-play.cjs --merge [--shots <Ordner>]  (seit V2.74.0: Übungen des Prototyps Sammler, ?sammler)
//         node tools/fault-play.cjs --story <Kapitel> [--choice restart|isolate] [--shots <Ordner>]   (seit V2.40.0: Story-Kapitel
//         mit Störfällen und Neubau; vorherige Kapitel gelten als gelöst, Entscheidung 1 wie angegeben)
// Prüft je Mission: Startbrett zeigt 0 Eingriffe und besteht den Fluss-Test nicht; nach der Reparatur zeigt der Zähler
// genau das Ziel (fault.minChanges), der Fluss-Test gelingt („bestanden“, seit V2.38.0 ohne Sterne), kein Scrollen bei 390 × 844, keine Konsolenfehler.
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('./layersolve.cjs');
const { sig } = require('./faultgen.cjs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), DW = ['Norden', 'Osten', 'Süden', 'Westen'];
const argv = process.argv.slice(2), sti = argv.indexOf('--story'), STORY = sti >= 0 ? +argv[sti + 1] : 0, chi = argv.indexOf('--choice'), CHOICE = chi >= 0 ? argv[chi + 1] : 'restart', MODE = argv.includes('--tube') ? { file: 'proto-rohrpost.json', url: 'rohrpost', sel: 'data-tube', back: '#tubeBack', win: /ROHRPOST/ } : argv.includes('--trafo') ? { file: 'proto-umspanner.json', url: 'umspanner', sel: 'data-trafo', back: '#trafoBack', win: /UMSPANNER/ } : argv.includes('--merge') ? { file: 'proto-sammler.json', url: 'sammler', sel: 'data-merge', back: '#mergeBack', win: /SAMMLER/ } : argv.includes('--stump') ? { file: 'proto-stumpf.json', url: 'stumpf', sel: 'data-stump', back: '#stumpBack', win: /STUMPF/ } : argv.includes('--fire') ? { file: 'proto-feuer.json', url: 'feuer', sel: 'data-fire', back: '#fireBack', win: /AUSGEBRANNT/ } : { file: 'proto-stoerfall.json', url: 'stoerfall', sel: 'data-fault', back: '#faultBack', win: /BEHOBEN/ };
const storyFile = STORY ? fs.readdirSync(path.join(ROOT, 'levels')).find(f => f.startsWith(`story-${String(STORY).padStart(2, '0')}-`)) : null;
const proto = JSON.parse(fs.readFileSync(path.join(ROOT, 'levels', STORY ? storyFile : MODE.file), 'utf8'));
const TYPES = ['straight', 'elbow', 'splitter', 'merger', 'cross', 'shaft'];

(async () => {
  const args = process.argv.slice(2), si = args.indexOf('--shots'), shots = si >= 0 ? args[si + 1] : null;
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const br = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.addInitScript(() => { window.HYDRA_NO_INTRO = true; });
  if (STORY) { // Spielstand: alle Kapitel davor gelöst, Entscheidung 1 getroffen
    await pg.goto('file://' + path.join(ROOT, 'index.html')); await pg.waitForSelector('.home-screen');
    await pg.evaluate(([n, c]) => { const done = {}; for (const ch of window.HydraStory.slice(0, n - 1)) for (const m of ch.missions) done[m.id] = 1;
      localStorage.setItem('hydra-logic-v2-save', JSON.stringify({ version: 2, xp: 0, levels: {}, settings: {}, story: { done, choices: { hl7: c } } })); }, [STORY, CHOICE]);
    await pg.goto('file://' + path.join(ROOT, 'index.html') + '?story'); await pg.waitForSelector('.story-chapter');
  } else { await pg.goto('file://' + path.join(ROOT, 'index.html') + '?' + MODE.url); await pg.waitForSelector(`[${MODE.sel}]`); }
  const OPEN = mi => STORY ? `[data-story="${STORY - 1}:${mi}"]` : `[${MODE.sel}="${mi}"]`, BACK = STORY ? '#storyBack' : MODE.back, LIST = STORY ? '.story-chapter' : `[${MODE.sel}]`;
  const saveBefore = await pg.evaluate(() => localStorage.getItem('hydra-logic-v2-save'));
  if (shots) await pg.screenshot({ path: path.join(shots, 'uebersicht.png') });
  let fails = 0, celebrated = "";
  for (const [mi, m] of proto.missions.entries()) {
    const F = !!m.fault; await pg.click(OPEN(mi)); await pg.waitForSelector('#modalBackdrop.show');
    if (shots && mi === 0) await pg.screenshot({ path: path.join(shots, `${m.id}-funk.png`) });
    await pg.click('#modalBackdrop [data-modal-close]'); await pg.waitForTimeout(120);
    const N = m.cols * m.rows, K = o => (o.z * m.rows + o.y) * m.cols + o.x;
    const shaftUpTool = async () => { if (!await pg.$('[data-piece="portal"].active')) await pg.click('[data-piece="portal"]'); if ((await pg.textContent('[data-shaft-dir]')) !== '▲') await pg.click('[data-piece="portal"]'); }; // V2.42.0: erneutes Antippen wechselt die Schachtrichtung
    const layer = async z => { if (await pg.$('#layerTabs [data-layer]')) { await pg.click(`#layerTabs [data-layer="${z}"]`); await pg.waitForTimeout(30); } };
    const label = i => pg.$eval(`[data-cell="${i}"]`, e => e.getAttribute('aria-label'));
    const turnTo = async (i, w) => { for (let k = 0; k < 5; k++) { if ((' ' + await label(i)).includes(' ' + w)) return; await pg.click(`[data-cell="${i}"]`); await pg.waitForTimeout(30); } throw new Error(`${m.id}: Drehung ${i} ${w} / ${await label(i)}`); };
    const count = () => F ? pg.$eval('#faultCount', e => e.textContent) : Promise.resolve('–');
    // Startbrett: Zähler 0, Fluss-Test schlägt fehl
    await layer(0); const c0 = await count();
    if (shots) await pg.screenshot({ path: path.join(shots, `${m.id}-start.png`) });
    await pg.click('#testBtn'); await pg.waitForTimeout(400); const fb0 = await pg.$eval('#gameFeedback', e => e.textContent);
    const okStart = F ? c0 === `0/${m.fault.minChanges}` && /Kein gültiger/.test(fb0) : true;
    await pg.waitForSelector('#board [data-cell]', { timeout: 5000 }); await pg.waitForTimeout(200);
    // Ziel: Lösung des Levels nach dem Störfall; liegen gebliebene Teile nur entfernen, wenn das Inventar es verlangt
    const L = { ...m, inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...m.inventory } };
    const r = solve(L, 3); if (r.count !== 1) throw new Error(`${m.id}: ${r.count} Lösungen`);
    const S2 = toPlacements(L, r.sols[0], E.portsFor);
    const start = new Map((m.prebuilt || []).map(o => [K(o), o.type === 'shaft' ? { type: 'shaft', rotation: o.rotation, link: K(o.link) } : { type: o.type, rotation: o.rotation }]));
    const erase = new Set();
    for (const [k, p] of start) if (S2.has(k) && sig(S2.get(k)) !== sig(p)) { erase.add(k); if (p.type === 'shaft') erase.add(p.link); }
    const keep = Object.fromEntries(TYPES.map(t => [t, 0])), need = Object.fromEntries(TYPES.map(t => [t, 0]));
    for (const p of S2.values()) need[p.type] += p.type === 'shaft' ? 0.5 : 1;
    const left = [...start].filter(([k]) => !S2.has(k) && !erase.has(k)); // V2.87.0: schon entfernte Schachtenden zählen nicht mehr mit
    for (const [, p] of left) keep[p.type] += p.type === 'shaft' ? 0.5 : 1;
    for (const t of TYPES) { let over = need[t] + keep[t] - L.inventory[t]; for (const [k, p] of left) if (over > 0 && p.type === t && !erase.has(k)) { erase.add(k); if (t === 'shaft') erase.add(p.link); over -= t === 'shaft' ? 1 : 1; } }
    await pg.click('[data-piece="erase"]');
    for (const k of erase) { await layer(Math.floor(k / N)); if (!(await label(k)).startsWith('Freies')) { await pg.click(`[data-cell="${k}"]`); await pg.waitForTimeout(30); } }
    for (const [i, p] of S2) {
      const present = start.has(i) && !erase.has(i);
      if (p.type === 'shaft') { const z = Math.floor(i / N), zl = Math.floor(p.link / N); if (z > zl) continue;
        await layer(z); if (!present) { await shaftUpTool(); await pg.click(`[data-cell="${i}"]`); await pg.waitForTimeout(40); }
        await turnTo(i, 'Anschluss nach ' + DW[(1 + p.rotation) % 4]); const q = S2.get(p.link); await layer(zl); await turnTo(p.link, 'Anschluss nach ' + DW[(1 + q.rotation) % 4]); }
      else { await layer(Math.floor(i / N)); if (!present) { await pg.click(`[data-piece="${p.type}"]`); await pg.click(`[data-cell="${i}"]`); await pg.waitForTimeout(40); }
        if (p.type === 'straight') { const l = await label(i); if (!l.includes(`${p.rotation * 90} Grad`) && !l.includes(`${((p.rotation + 2) % 4) * 90} Grad`)) await turnTo(i, `${p.rotation * 90} Grad`); }
        else if (p.type !== 'cross') await turnTo(i, `${p.rotation * 90} Grad`); }
    }
    await layer(0); const c1 = await count();
    const sh = await pg.evaluate(() => [document.documentElement.scrollHeight, innerHeight]);
    if (shots) await pg.screenshot({ path: path.join(shots, `${m.id}-repariert.png`) });
    await pg.click('#testBtn'); await pg.waitForSelector(BACK, { timeout: 6000 }).catch(() => {}); await pg.waitForTimeout(150);
    const win = await pg.$eval('#modalTitle', e => e.textContent).catch(() => '');
    const stars = await pg.$eval('#modalExtra .story-pass', e => e.textContent).catch(() => '');
    const res = await pg.$eval('#modalExtra .fault-result', e => e.textContent).catch(() => '');
    if (shots) await pg.screenshot({ path: path.join(shots, `${m.id}-sieg.png`) });
    const goal = F ? await pg.$eval('#modalExtra', e => e.textContent.includes('Funkspruch')).catch(() => false) : true;
    const ok = okStart && (!F || c1 === `${m.fault.minChanges}/${m.fault.minChanges}`) && (STORY ? /ERFÜLLT|ABGESCHLOSSEN/ : MODE.win).test(win) && stars.includes('BESTANDEN') && sh[0] <= sh[1] && (!STORY || goal);
    if (!ok) fails++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${m.id} ${m.layers}E Start ${c0} (${fb0.slice(0, 26)}…) | nach Reparatur ${c1} | ${win} ${stars} | ${res} | Höhe ${sh.join('/')}`);
    if (await pg.$(BACK)) { await pg.click(BACK); await pg.waitForTimeout(300); if (await pg.$('#celBack')) { celebrated = await pg.$eval('#modalTitle', e => e.textContent).catch(() => '?'); await pg.click('#celBack'); } await pg.waitForSelector(LIST); } else break; // V2.50.0: Abschluss-Feier (seit V2.48.0) schließen
  }
  if (celebrated) console.log('Abschluss-Feier:', celebrated);
  let done = await pg.$$eval(STORY ? `.story-chapter[data-chapter="${STORY - 1}"] .level-status.complete` : `[${MODE.sel}] .level-status.complete`, e => e.length);
  // V2.54.1: Nach dem letzten Kapitel eines Akts zeigt die Übersicht den nächsten Akt; dann zählt der Spielstand
  if (STORY && !(await pg.$(`.story-chapter[data-chapter="${STORY - 1}"]`))) done = await pg.evaluate(ids => { const d = JSON.parse(localStorage.getItem('hydra-logic-v2-save')).story.done; return ids.filter(i => d[i]).length; }, proto.missions.map(m => m.id));
  const same = saveBefore === await pg.evaluate(() => localStorage.getItem('hydra-logic-v2-save'));
  if ((!STORY && !same) || errs.length || done !== proto.missions.length) fails++;
  if (STORY) console.log('Spielstand Story:', await pg.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('hydra-logic-v2-save')).story.done)));
  console.log(`Übersicht: ${done}/${proto.missions.length} erledigt; Spielstand unverändert: ${same}; Konsolenfehler: ${errs.length ? errs.join(' | ') : 'keine'}`);
  await br.close();
  console.log(fails ? `FEHLER: ${fails}` : 'ALLE STÖRFÄLLE MIT KLEINSTER EINGRIFFZAHL GELÖST'); process.exit(fails ? 1 : 0);
})();
