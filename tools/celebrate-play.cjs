// Prüft die Abschluss-Feier (seit V2.48.0, Entwicklerwerkzeug, nicht in der CI): letzte Mission eines Kapitels mit gespeichertem
// Lösungsbrett öffnen, Fluss testen, Feier prüfen. Aufruf: node tools/celebrate-play.cjs <Ordner für Screenshots>
const { chromium } = require('playwright'); const path = require('path'), fs = require('fs'); const ROOT = path.join(__dirname, '..'), P = process.argv[2];
global.window = global; require(ROOT + '/src/engine.js'); const E = window.HydraEngine; const { solve, toPlacements } = require(ROOT + '/tools/layersolve.cjs');
require(ROOT + '/src/levels.js');
(async () => {
  fs.mkdirSync(P, { recursive: true }); const b = await chromium.launch(); const pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 }); const errs = [];
  pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.addInitScript(() => { window.HYDRA_NO_INTRO = true; });
  for (const [chap, choice, tag, extra] of [[13, 'restart', 'kap13', 0], [12, 'restart', 'akt2', 0], [6, null, 'akt1', 0], [1, null, 'kap1', 0]]) {
    const ms = window.HydraStory[chap - 1].missions, m = ms[ms.length - 1];
    const L = { ...m, inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...m.inventory } }; const r = solve(L, 2);
    const board = [...toPlacements(L, r.sols[0], E.portsFor)].map(([k, p]) => p.type === 'shaft' ? [k, 'portal', p.rotation, p.link] : [k, p.type, p.rotation || 0]);
    await pg.goto('file://' + ROOT + '/index.html'); await pg.waitForSelector('.home-screen');
    const mi = await pg.evaluate(([n, c, id, board]) => {
      const done = {}; const S = window.HydraStory; for (const ch of S.slice(0, n - 1)) for (const x of ch.missions) done[x.id] = 1; const ms = S[n - 1].missions; for (const x of ms.slice(0, -1)) done[x.id] = 1;
      localStorage.setItem('hydra-logic-v2-save', JSON.stringify({ version: 2, xp: 54000, levels: {}, settings: {}, story: { done, boards: { [id]: board }, ...(c ? { choices: { hl7: c } } : {}) } })); return ms.length - 1;
    }, [chap, choice, m.id, board]);
    await pg.goto('file://' + ROOT + '/index.html?story'); await pg.waitForSelector('.story-chapter');
    const sel = `[data-story="${chap - 1}:${mi}"]`;
    if (!await pg.$(sel)) for (const x of await pg.$$('[data-act]')) { await x.click(); await pg.waitForTimeout(120); if (await pg.$(sel)) break; }
    await pg.click(sel); await pg.waitForSelector('#modalBackdrop.show'); await pg.click('#modalBackdrop [data-modal-close]'); await pg.waitForTimeout(200);
    await pg.click('#testBtn'); await pg.waitForSelector('#storyBack', { timeout: 8000 }); await pg.waitForTimeout(300);
    const btn = await pg.$eval('#storyBack', e => e.textContent); await pg.click('#storyBack');
    if (m.decision) { await pg.waitForSelector('[data-choice]'); await pg.click('[data-choice]'); await pg.waitForTimeout(300); await pg.click('#modalActions button'); await pg.waitForTimeout(200); }
    await pg.waitForSelector('#modalBackdrop.celebrate', { timeout: 5000 }).catch(async () => { console.log('KEINE FEIER', tag, btn, errs, await pg.$eval('#modalTitle', e => e.textContent).catch(() => '-')); }); await pg.waitForTimeout(2300);
    await pg.screenshot({ path: path.join(P, tag + '.png') });
    const dims = await pg.evaluate(() => { const c = document.querySelector('.modal-card'); return [document.documentElement.scrollHeight, innerHeight, c.scrollHeight, c.clientHeight]; });
    console.log(tag, '| Knopf:', btn, '|', await pg.$eval('#modalTitle', e => e.textContent), '|', await pg.$eval('#modalBody', e => e.textContent), '|', await pg.$eval('#modalExtra', e => e.innerText.replace(/\n+/g, ' / ')), '| Maße', dims.join('/'));
    await pg.click('#celBack'); await pg.waitForSelector('.story-chapter');
    // zweites Lösen derselben Mission: keine erneute Feier
    const again = await pg.evaluate(() => !document.querySelector('#modalBackdrop.celebrate'));
    console.log('  danach Story-Übersicht, Feier geschlossen:', again);
  }
  console.log('Fehler:', errs.length ? errs : 'keine'); await b.close();
})();
