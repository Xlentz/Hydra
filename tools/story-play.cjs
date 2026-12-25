// Löst Story-Kapitel im Browser vom leeren Brett aus per Antippen (seit V2.32.0, Entwicklerwerkzeug).
// Aufruf: node tools/story-play.cjs [N ...] [--shots <Ordner>]   (ohne N: alle Kapitel)
// Braucht Node-Playwright mit Chromium (nicht Teil der CI; dort laufen die Python-Browser-Tests).
// Prüft je Mission: Sieg, kein Scrollen bei 390 × 844, keine Konsolenfehler; am Ende: Ergebnisse der Einsätze unverändert (Story und XP liegen seit V2.36.0 im selben Spielstand).
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('./layersolve.cjs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), LV = path.join(ROOT, 'levels');
const DW = ['Norden', 'Osten', 'Süden', 'Westen'];
const chapters = fs.readdirSync(LV).filter(f => /^story-\d+.*\.json$/.test(f)).sort().map(f => JSON.parse(fs.readFileSync(path.join(LV, f), 'utf8')));

// Werkstatt: Drehungen der fest eingebauten Teile und freie Geraden/Bögen per Brute Force (wie tests/story.test.cjs)
function repairSolution(m) {
  const N = m.cols * m.rows, K = o => (o.z * m.rows + o.y) * m.cols + o.x;
  const base = new Map((m.fixed || []).map(o => [K(o), o.type === 'shaft' ? { type: 'shaft', rotation: o.rotation, link: K(o.link) } : { type: o.type, rotation: o.rotation || 0 }]));
  const fx = t => (m.fixed || []).filter(o => o.type === t).length;
  const lvl = { ...m, valves: m.valves || [], checkpoints: m.checkpoints || [], inventory: { straight: 0, elbow: 0, ...m.inventory, splitter: fx('splitter'), cross: fx('cross'), shaft: fx('shaft') / 2 } };
  const keys = [...base.keys()], blocked = new Set(m.walls.concat(m.sources, m.targets).map(K));
  const items = []; for (const t of ['straight', 'elbow']) for (let i = 0; i < (m.inventory[t] || 0); i++) items.push(t);
  let found = null;
  const place = (pm, i, from) => { if (found) return;
    if (i === items.length) { if (E.simulateLayers(lvl, pm).ok) found = new Map(pm); return; }
    for (let k = from; k < N * m.layers; k++) { if (pm.has(k) || blocked.has(k)) continue;
      for (let e = 0; e < (items[i] === 'straight' ? 2 : 4); e++) { pm.set(k, { type: items[i], rotation: e }); place(pm, i + 1, items[i + 1] === items[i] ? k + 1 : 0); pm.delete(k); } } };
  const rot = (j, pm) => { if (found) return; if (j === keys.length) return place(pm, 0, 0);
    for (let r = 0; r < (base.get(keys[j]).type === 'cross' ? 1 : 4); r++) { pm.set(keys[j], { ...base.get(keys[j]), rotation: r }); rot(j + 1, pm); } };
  rot(0, new Map(base));
  if (!found) throw new Error(`${m.id}: keine Werkstatt-Lösung`);
  for (const k of keys) found.set(k, { ...found.get(k), fixed: true });
  return found;
}

(async () => {
  const args = process.argv.slice(2), si = args.indexOf('--shots'), shots = si >= 0 ? args[si + 1] : null;
  const want = args.filter((a, i) => /^\d+$/.test(a) && (si < 0 || i !== si + 1)).map(Number);
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const br = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  let fails = 0;
  for (const [ci, ch] of chapters.entries()) {
    if (want.length && !want.includes(ch.chapter)) continue;
    if (ch.missions.some(m => m.phases)) { console.log(`== Kapitel ${ch.chapter} „${ch.title}“: Missionen mit Phasen – Durchlauf mit node tools/phase-play.cjs --story ${ch.chapter}`); continue; } // V2.56.0
    const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), pg = await ctx.newPage();
    const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const done = Object.fromEntries(chapters.slice(0, ci).flatMap(c => c.missions.map(m => [m.id, 3])));
    await pg.addInitScript(d => { window.HYDRA_NO_INTRO = true; if (!sessionStorage.getItem('sp')) { localStorage.setItem('hydra-logic-v2-save', JSON.stringify({ version: 2, xp: 0, levels: {}, settings: {}, story: { done: d } })); sessionStorage.setItem('sp', '1'); } }, done);
    await pg.goto('file://' + path.join(ROOT, 'index.html') + '?story'); await pg.waitForSelector('.story-chapter');
    const saveBefore = await pg.evaluate(() => localStorage.getItem('hydra-logic-v2-save'));
    console.log(`== Kapitel ${ch.chapter} „${ch.title}“`);
    for (const m of ch.missions) {
      await pg.click('.story-next'); await pg.waitForSelector('#modalBackdrop.show'); await pg.click('#modalBackdrop [data-modal-close]'); await pg.waitForTimeout(120);
      const N = m.cols * m.rows;
      const shaftUpTool = async () => { if (!await pg.$('[data-piece="portal"].active')) await pg.click('[data-piece="portal"]'); if ((await pg.textContent('[data-shaft-dir]')) !== '▲') await pg.click('[data-piece="portal"]'); }; // V2.42.0: erneutes Antippen wechselt die Schachtrichtung
      const layer = async z => { if (await pg.$('#layerTabs [data-layer]')) { await pg.click(`#layerTabs [data-layer="${z}"]`); await pg.waitForTimeout(30); } };
      const label = i => pg.$eval(`[data-cell="${i}"]`, e => e.getAttribute('aria-label'));
      const turnTo = async (i, w) => { for (let k = 0; k < 5; k++) { if ((' ' + await label(i)).includes(' ' + w)) return; await pg.click(`[data-cell="${i}"]`); await pg.waitForTimeout(30); } throw new Error(`${m.id}: Drehung ${i} ${w} / ${await label(i)}`); };
      let pm;
      if (m.kind === 'repair' && (m.fixed || []).length) pm = repairSolution(m); // V2.63.0: Werkstatt ohne fest eingebautes Teil (Kapitel 14) löst der Löser, sonst rechnet die Suche endlos
      else { const L = { ...m, inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...m.inventory } }; const r = solve(L); if (r.count !== 1) throw new Error(`${m.id}: ${r.count} Lösungen`); pm = toPlacements(L, r.sols[0], E.portsFor); }
      for (const [i, p] of pm) {
        if (p.type === 'shaft') { const z = Math.floor(i / N), zl = Math.floor(p.link / N); if (z > zl) continue;
          await layer(z); if (!p.fixed) { await shaftUpTool(); await pg.click(`[data-cell="${i}"]`); await pg.waitForTimeout(40); }
          await turnTo(i, 'Anschluss nach ' + DW[(1 + p.rotation) % 4]); const q = pm.get(p.link); await layer(zl); await turnTo(p.link, 'Anschluss nach ' + DW[(1 + q.rotation) % 4]); }
        else { await layer(Math.floor(i / N)); if (!p.fixed) { await pg.click(`[data-piece="${p.type}"]`); await pg.click(`[data-cell="${i}"]`); } await pg.waitForTimeout(40); if (p.type !== 'cross') await turnTo(i, `${p.rotation * 90} Grad`); }
      }
      if (m.logbook) { // Logbuch: Wand mit Kerbe antippen
        const g = m.logbook, gi = (g.z * m.rows + g.y) * m.cols + g.x; await layer(g.z);
        const notch = await pg.$eval(`[data-cell="${gi}"]`, e => e.classList.contains('notch')); await pg.click(`[data-cell="${gi}"]`); await pg.waitForSelector('#modalBackdrop.show');
        const lk = await pg.$eval('#modalKicker', e => e.textContent); const lok = notch && lk.includes('LOGBUCH'); if (!lok) fails++;
        console.log(`${lok ? 'PASS' : 'FAIL'} ${m.id} Logbuch ${g.id}: Kerbe ${notch}, ${lk}`); await pg.click('#modalBackdrop [data-modal-close]'); await pg.waitForTimeout(80);
      }
      await layer(0);
      const sh = await pg.evaluate(() => [document.documentElement.scrollHeight, innerHeight]);
      if (shots) await pg.screenshot({ path: path.join(shots, `k${ch.chapter}-${m.id}-bau.png`) });
      await pg.click('#testBtn'); await pg.waitForSelector('#storyBack', { timeout: 6000 }).catch(() => {}); await pg.waitForTimeout(150);
      const win = await pg.$eval('#modalTitle', e => e.textContent).catch(() => '');
      const xp = await pg.$eval('#modalExtra .story-xp', e => e.textContent).catch(() => '');
      if (shots) await pg.screenshot({ path: path.join(shots, `k${ch.chapter}-${m.id}-sieg.png`) });
      const ok = /ERFÜLLT|ABGESCHLOSSEN/.test(win) && sh[0] <= sh[1];
      if (!ok) fails++;
      console.log(`${ok ? 'PASS' : 'FAIL'} ${m.id} ${m.layers}E ${win}${xp ? ' ' + xp : ''} | Höhe ${sh.join('/')}`);
      if (await pg.$('#storyBack')) {
        await pg.click('#storyBack');
        if (m.decision) { // Entscheidung: erste Möglichkeit wählen, dann zur Übersicht
          await pg.waitForSelector('[data-choice]'); const n = (await pg.$$('[data-choice]')).length; await pg.click('[data-choice]'); await pg.waitForSelector('#storyBack');
          const end = await pg.$eval('#modalKicker', e => e.textContent); const dok = n === 2 && end.includes('ENDE VON AKT I'); if (!dok) fails++;
          console.log(`${dok ? 'PASS' : 'FAIL'} ${m.id} Entscheidung: ${n} Möglichkeiten, ${end}`); await pg.click('#storyBack');
        }
        await pg.waitForTimeout(300); // V2.54.1: Abschluss-Feier (seit V2.48.0) schließen, sonst wartet das Werkzeug vergeblich auf die Übersicht
        if (await pg.$('#celBack')) { console.log('Abschluss-Feier: ' + await pg.$eval('#modalTitle', e => e.textContent).catch(() => '?')); await pg.click('#celBack'); }
        await pg.waitForSelector('.story-chapter');
      } else break;
    }
    const same = JSON.stringify(JSON.parse(saveBefore).levels) === await pg.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem('hydra-logic-v2-save')).levels));
    if (!same || errs.length) fails++;
    console.log(`Spielstand der Einsätze unverändert: ${same}; Konsolenfehler: ${errs.length ? errs.join(' | ') : 'keine'}`);
    await ctx.close();
  }
  await br.close();
  console.log(fails ? `FEHLER: ${fails}` : 'ALLE STORY-MISSIONEN GELÖST'); process.exit(fails ? 1 : 0);
})();
