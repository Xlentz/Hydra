// V2.54.1: Logbuch-Einträge ab Akt II im Browser finden (Wand mit Kerbe antippen), je HL-7-Entscheidung.
// Einträge mit "choice" dürfen nur bei dieser Entscheidung erscheinen. Aufruf: npm run test:logbook (nicht in der CI).
const { chromium } = require('playwright'); const path = require('path'); const fs = require('fs');
global.window = global; require(path.join(__dirname, '..', 'src', 'levels.js'));
const all = HydraStory.flatMap(c => c.missions.map(m => ({ ...m, chapter: c.chapter })));
(async () => {
  const br = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined }); let fails = 0;
  for (const choice of ['restart', 'isolate']) for (const [i, m] of all.entries()) {
    if (!m.logbook || m.chapter < 7) continue;
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), pg = await ctx.newPage(); const errs = []; pg.on('pageerror', e => errs.push(String(e)));
    const done = Object.fromEntries(all.slice(0, i).map(x => [x.id, 1]));
    await pg.addInitScript(([d, c]) => { window.HYDRA_NO_INTRO = true; localStorage.setItem('hydra-logic-v2-save', JSON.stringify({ version: 2, xp: 0, levels: {}, settings: {}, story: { done: d, choices: { hl7: c }, hint: { radio: 1 } } })); }, [done, choice]);
    await pg.goto('file://' + path.join(__dirname, '..', 'index.html') + '?story'); await pg.waitForSelector('.story-next');
    await pg.click('.story-next'); await pg.waitForSelector('#modalBackdrop.show'); const title = await pg.$eval('#modalTitle', e => e.textContent);
    await pg.click('#modalBackdrop [data-modal-close]'); await pg.waitForTimeout(150);
    const g = m.logbook, gi = (g.z * m.rows + g.y) * m.cols + g.x;
    if (await pg.$('#layerTabs [data-layer]')) { await pg.click(`#layerTabs [data-layer="${g.z}"]`); await pg.waitForTimeout(60); }
    const notch = await pg.$eval(`[data-cell="${gi}"]`, e => e.classList.contains('notch')).catch(() => 'kein Feld');
    await pg.click(`[data-cell="${gi}"]`).catch(() => {}); await pg.waitForTimeout(250);
    const kicker = await pg.$eval('#modalBackdrop.show #modalKicker', e => e.textContent).catch(() => '');
    const expect = !g.choice || g.choice === choice; const ok = expect ? (notch === true && kicker.includes('LOGBUCH')) : (notch === false && !kicker.includes('LOGBUCH'));
    if (!ok || errs.length) fails++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${choice} ${m.id} (${title}) ${g.id}${g.choice ? ' nur ' + g.choice : ''}: Kerbe ${notch}, Dialog ${kicker || '–'}${errs.length ? ' Fehler ' + errs.join('|') : ''}`);
    await ctx.close();
  }
  await br.close(); console.log(fails ? 'FEHLER ' + fails : 'ALLE LOGBUCH-EINTRÄGE OK'); process.exit(fails ? 1 : 0);
})();
