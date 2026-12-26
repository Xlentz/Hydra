// Löst die Übungen des Prototyps „Nachwachsen“ (?phasen, seit V2.55.0) im Browser per Antippen, Phase für Phase, ab Phase 2
// mit der kleinsten Zahl an Eingriffen (Entwicklerwerkzeug wie tools/fault-play.cjs, nicht in der CI).
// Aufruf: node tools/phase-play.cjs [--shots <Ordner>]
//         node tools/phase-play.cjs --story <Kapitel> [--choice restart|isolate] [--shots <Ordner>]   (seit V2.56.0: Story-Kapitel mit
//         Phasen, seit V2.60.0 auch gemischt mit Störfällen und Neubauten; Kapitel davor gelten als gelöst; prüft zusätzlich Verlassen und Wiederbetreten mitten in Phase 2)
// Prüft je Phase: Fluss-Test vor dem Bauen schlägt fehl, Eingriffszähler ab Phase 2 beginnt bei 0 und zeigt nach dem Umbau genau
// das Ziel, nachgewachsene Quellen pulsieren, Nachschub-Anzeige, nach der letzten Phase „bestanden“ mit allen Zielen erreicht;
// kein Scrollen bei 390 × 844, keine Konsolenfehler, Spielstand unverändert.
// Mit --part 1-5 (seit V2.85.0) nur die erste bis fünfte Aufgabe eines Story-Kapitels, für parallele Läufe; die davor gelten als gelöst.
'use strict';
const fs = require('fs'), path = require('path');
global.window = global; require('../src/engine.js'); const E = window.HydraEngine;
const { solve, toPlacements } = require('./layersolve.cjs');
const { sig } = require('./faultgen.cjs');
const { chromium } = require('playwright');
const ROOT = path.join(__dirname, '..'), DW = ['Norden', 'Osten', 'Süden', 'Westen'], TYPES = ['straight', 'elbow', 'splitter', 'merger', 'cross', 'shaft'];
const argv = process.argv.slice(2), sti = argv.indexOf('--story'), STORY = sti >= 0 ? +argv[sti + 1] : 0, chi = argv.indexOf('--choice'), CHOICE = chi >= 0 ? argv[chi + 1] : 'restart', pai = argv.indexOf('--part'), PART = pai >= 0 ? argv[pai + 1].split('-').map(Number) : [1, 99];
const storyFile = STORY ? fs.readdirSync(path.join(ROOT, 'levels')).find(f => f.startsWith(`story-${String(STORY).padStart(2, '0')}-`)) : null;
const proto = JSON.parse(fs.readFileSync(path.join(ROOT, 'levels', STORY ? storyFile : 'proto-phasen.json'), 'utf8'));
const OPEN = mi => STORY ? `[data-story="${STORY - 1}:${mi}"]` : `[data-phase="${mi}"]`, LIST = STORY ? '.story-chapter' : '[data-phase]';

(async () => {
  const args = process.argv.slice(2), si = args.indexOf('--shots'), shots = si >= 0 ? args[si + 1] : null;
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const br = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined });
  const ctx = await br.newContext({ viewport: { width: 390, height: 844 } }), pg = await ctx.newPage();
  const errs = []; pg.on('pageerror', e => errs.push(String(e))); pg.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await pg.addInitScript(() => { window.HYDRA_NO_INTRO = true; });
  if (STORY) { await pg.goto('file://' + path.join(ROOT, 'index.html')); await pg.waitForTimeout(300);
    await pg.evaluate(([n, c, pre]) => { const done = {}; pre.forEach(([i, v]) => done[i] = v); for (const ch of window.HydraStory.filter(x => x.chapter < n)) for (const m of ch.missions) done[m.id] = 1;
      localStorage.setItem('hydra-logic-v2-save', JSON.stringify({ version: 2, xp: 0, levels: {}, settings: {}, story: { done, choices: { hl7: c } } })); }, [STORY, CHOICE, proto.missions.slice(0, PART[0] - 1).map(m => [m.id, m.fault || m.phases ? 2 : 1])]); // V2.87.0: Neubau davor gilt mit 1 als gelöst
    await pg.goto('file://' + path.join(ROOT, 'index.html') + '?story'); await pg.waitForSelector('.story-chapter'); }
  else { await pg.goto('file://' + path.join(ROOT, 'index.html') + '?phasen'); await pg.waitForSelector('[data-phase]'); }
  const saveBefore = await pg.evaluate(() => localStorage.getItem('hydra-logic-v2-save'));
  if (shots) await pg.screenshot({ path: path.join(shots, 'uebersicht.png') });
  let fails = 0, celebrated = '';
  for (const [mi, m] of proto.missions.entries()) { if (mi + 1 < PART[0] || mi + 1 > PART[1]) continue;
    await pg.click(OPEN(mi)); await pg.waitForSelector('#modalBackdrop.show');
    if (shots) await pg.screenshot({ path: path.join(shots, `${m.id}-p1-funk.png`) });
    await pg.click('#modalBackdrop [data-modal-close]'); await pg.waitForTimeout(150);
    const N = m.cols * m.rows;
    const shaftUpTool = async () => { if (!await pg.$('[data-piece="portal"].active')) await pg.click('[data-piece="portal"]'); if ((await pg.textContent('[data-shaft-dir]')) !== '▲') await pg.click('[data-piece="portal"]'); };
    const layer = async z => { if (await pg.$('#layerTabs [data-layer]')) { await pg.click(`#layerTabs [data-layer="${z}"]`); await pg.waitForTimeout(30); } };
    const label = i => pg.$eval(`[data-cell="${i}"]`, e => e.getAttribute('aria-label'));
    const turnTo = async (i, w) => { for (let k = 0; k < 5; k++) { if ((' ' + await label(i)).includes(' ' + w)) return; await pg.click(`[data-cell="${i}"]`); await pg.waitForTimeout(30); } throw new Error(`${m.id}: Drehung ${i} ${w} / ${await label(i)}`); };
    // V2.60.0: gemischte Kapitel – ein Störfall läuft wie eine einzelne Phase mit altem Netz und Eingriffsziel
    const F = m.fault ? 1 : 0, at = o => (o.z * m.rows + o.y) * m.cols + o.x, phasesOf = F ? [{ ids: [...new Set(m.sources.map(s => s.id))], inventory: m.inventory, minChanges: m.fault.minChanges }] : m.phases || [{ ids: m.sources.map(s => s.id), inventory: m.inventory }];
    let start = new Map(F ? m.prebuilt.map(o => [at(o), { type: o.type, rotation: o.rotation || 0, ...(o.link ? { link: at(o.link) } : {}) }]) : []), ok = true;
    for (const [p, ph] of phasesOf.entries()) {
      const L = { ...(m.phases ? E.phaseBoard(m, p) : m), inventory: { straight: 0, elbow: 0, shaft: 0, splitter: 0, merger: 0, cross: 0, ...ph.inventory } };
      const r = solve(L, 3); if (r.count !== 1) throw new Error(`${m.id} Phase ${p + 1}: ${r.count} Lösungen`);
      const S = toPlacements(L, r.sols[0], E.portsFor);
      await layer(0);
      const kicker = await pg.$eval('.gs-kicker', e => e.textContent);
      const c0 = p || F ? await pg.$eval('#faultCount', e => e.textContent) : '–';
      let pulse = 0; if (p) { for (let z = 0; z < m.layers; z++) { await layer(z); pulse += await pg.$$eval('#board .cell.new-target', e => e.length); } await layer(0); } // V2.58.0: alle Etagen
      const pulseWant = p ? [...m.sources, ...m.targets].filter(o => E.phaseNew(m, p, o)).length : 0;
      if (p === 1 && mi === 0) { // „Neu starten“ in Phase 2 setzt auf den Beginn der Phase zurück, das Netz bleibt
        const k0 = [...start.keys()][0]; await layer(Math.floor(k0 / N)); await pg.click(`[data-cell="${k0}"]`); await pg.waitForTimeout(60);
        const c1x = await pg.$eval('#faultCount', e => e.textContent);
        if (STORY) { // Verlassen und Wiederbetreten: Phase, Netz und Eingriffe bleiben erhalten
          await pg.click('#exitGame'); await pg.waitForSelector(LIST); await pg.click(OPEN(mi)); await pg.waitForSelector('#modalBackdrop.show');
          const kx = await pg.$eval('#modalKicker', e => e.textContent), tx = await pg.$eval('#modalTitle', e => e.textContent); await pg.click('#modalBackdrop [data-modal-close]'); await pg.waitForTimeout(200);
          const cx = await pg.$eval('#faultCount', e => e.textContent), kk = await pg.$eval('.gs-kicker', e => e.textContent), rOk2 = kx.startsWith('PHASE 2/') && tx === (phasesOf[1].cut ? 'Gekappt' : 'Nachgewachsen') && cx === c1x && kk.includes('PHASE 2/');
          if (!rOk2) ok = false; console.log(`  ${rOk2 ? 'ok ' : 'FEHLER'} ${m.id} Wiederbetreten in Phase 2: „${tx}“ (${kx}), Zähler ${cx}, Kopf ${kk.trim()}`); await layer(Math.floor(k0 / N)); }
        await pg.click('#resetBtn'); await pg.waitForTimeout(150);
        const ttl = await pg.$eval('#modalTitle', e => e.textContent).catch(() => ''); await pg.click('#modalActions .primary').catch(() => {}); await pg.waitForTimeout(150);
        const c2x = await pg.$eval('#faultCount', e => e.textContent), net = await pg.$$eval('#board [data-cell]', e => e.filter(b => /Grad/.test(b.getAttribute('aria-label'))).length);
        const rOk = c1x === `1/${ph.minChanges}` && ttl === 'Phase neu beginnen' && c2x === `0/${ph.minChanges}` && net === start.size; if (!rOk) ok = false;
        console.log(`  ${rOk ? 'ok ' : 'FEHLER'} ${m.id} Neu starten in Phase 2: ${c1x} → „${ttl}“ → ${c2x}, Netz ${net}/${start.size} Felder`); await layer(0); }
      await pg.click('#testBtn'); await pg.waitForTimeout(400); const fb0 = await pg.$eval('#gameFeedback', e => e.textContent);
      await pg.waitForSelector('#board [data-cell]', { timeout: 5000 }); await pg.waitForTimeout(200);
      // Umbau: wie beim Störfall; liegen gebliebene Teile nur entfernen, wenn das Inventar es verlangt
      const erase = new Set();
      for (const [k, q] of start) if (S.has(k) && sig(S.get(k)) !== sig(q)) { erase.add(k); if (q.type === 'shaft') erase.add(q.link); }
      const keep = Object.fromEntries(TYPES.map(t => [t, 0])), need = Object.fromEntries(TYPES.map(t => [t, 0]));
      for (const q of S.values()) need[q.type] += q.type === 'shaft' ? 0.5 : 1;
      const left = [...start].filter(([k]) => !S.has(k) && !erase.has(k)); // V2.87.0: schon entfernte Schachtenden zählen nicht mehr mit
      for (const [, q] of left) keep[q.type] += q.type === 'shaft' ? 0.5 : 1;
      for (const t of TYPES) { let over = need[t] + keep[t] - L.inventory[t]; for (const [k, q] of left) if (over > 0 && q.type === t && !erase.has(k)) { erase.add(k); if (t === 'shaft') erase.add(q.link); over -= 1; } }
      if (erase.size) { await pg.click('[data-piece="erase"]'); for (const k of erase) { await layer(Math.floor(k / N)); if (!(await label(k)).startsWith('Freies')) { await pg.click(`[data-cell="${k}"]`); await pg.waitForTimeout(30); } } }
      for (const [i, q] of S) {
        const present = start.has(i) && !erase.has(i);
        if (q.type === 'shaft') { const z = Math.floor(i / N), zl = Math.floor(q.link / N); if (z > zl) continue;
          await layer(z); if (!present) { await shaftUpTool(); await pg.click(`[data-cell="${i}"]`); await pg.waitForTimeout(40); }
          await turnTo(i, 'Anschluss nach ' + DW[(1 + q.rotation) % 4]); const o = S.get(q.link); await layer(zl); await turnTo(q.link, 'Anschluss nach ' + DW[(1 + o.rotation) % 4]); }
        else { await layer(Math.floor(i / N)); if (!present) { await pg.click(`[data-piece="${q.type}"]`); await pg.click(`[data-cell="${i}"]`); await pg.waitForTimeout(40); }
          if (q.type === 'straight') { const l = await label(i); if (!l.includes(`${q.rotation * 90} Grad`) && !l.includes(`${((q.rotation + 2) % 4) * 90} Grad`)) await turnTo(i, `${q.rotation * 90} Grad`); }
          else if (q.type !== 'cross') await turnTo(i, `${q.rotation * 90} Grad`); }
      }
      await layer(0); const c1 = p || F ? await pg.$eval('#faultCount', e => e.textContent) : '–';
      const sh = await pg.evaluate(() => [document.documentElement.scrollHeight, innerHeight]);
      const cut = await pg.evaluate(() => { const o = [], cc = document.querySelector('.gs-chips'), lc = cc && [...cc.children].pop(); // V2.71.0: Darstellung in jeder Phase
        if (lc && lc.getBoundingClientRect().right > cc.getBoundingClientRect().right + 0.5) o.push('Ziel-Anzeige abgeschnitten');
        document.querySelectorAll('[data-piece] .gs-tile-label, .gs-kicker').forEach(e => { if (e.scrollWidth > e.clientWidth + 1) o.push('abgeschnitten: ' + e.textContent.trim()); });
        const f = document.querySelector('#gameFeedback'); if (f && f.scrollHeight > f.clientHeight + 1) o.push('Meldung abgeschnitten: ' + f.textContent); return o; });
      if (cut.length) console.log(`  FEHLER Darstellung ${m.id} Phase ${p + 1}: ${cut.join('; ')}`);
      if (shots) await pg.screenshot({ path: path.join(shots, `${m.id}-p${p + 1}-gebaut.png`) });
      await pg.click('#testBtn'); await pg.waitForSelector('#modalBackdrop.show', { timeout: 6000 }).catch(() => {}); await pg.waitForTimeout(200);
      const title = await pg.$eval('#modalTitle', e => e.textContent).catch(() => ''), extra = await pg.$eval('#modalExtra', e => e.textContent).catch(() => '');
      if (shots) await pg.screenshot({ path: path.join(shots, `${m.id}-p${p + 1}-ende.png`) });
      const last = p === phasesOf.length - 1, nx = phasesOf[p + 1];
      const pOk = (!m.phases || kicker.includes(`PHASE ${p + 1}/${phasesOf.length}`)) && /Kein gültiger/.test(fb0) && sh[0] <= sh[1] && !cut.length
        && (!(p || F) || (c0 === `0/${ph.minChanges}` && c1 === `${ph.minChanges}/${ph.minChanges}` && (F || pulse === pulseWant)))
        && (last ? /ALLE QUELLEN VERSORGT|MISSION ERFÜLLT|REPARATUR ABGESCHLOSSEN/.test(title) && extra.includes('BESTANDEN') && !extra.includes('überschritten') : title === (nx.cut ? 'Gekappt' : 'Nachgewachsen') && extra.includes('Nachschub') && extra.includes(`höchstens ${nx.minChanges}`));
      if (!pOk) ok = false;
      console.log(`  ${pOk ? 'ok ' : 'FEHLER'} ${m.id} ${F ? 'Störfall' : m.phases ? 'Phase' : 'Neubau'} ${p + 1}/${phasesOf.length}: Start ${c0}, pulsierend ${pulse}, nach Bau ${c1} → ${title} | ${extra.replace(/\s+/g, ' ').slice(0, 110)} | Höhe ${sh.join('/')}`);
      start = S;
      if (!last) { await pg.click('#modalBackdrop [data-modal-close]'); await pg.waitForTimeout(200); }
    }
    if (!ok) fails++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${m.id} „${m.title}“ (${F ? 'Störfall' : m.phases ? phasesOf.length + ' Phasen' : 'Neubau'}, ${m.layers} Etage${m.layers > 1 ? 'n' : ''})`);
    if (STORY) { await pg.click('#storyBack'); await pg.waitForTimeout(300); if (await pg.$('#celBack')) { celebrated = await pg.$eval('#modalTitle', e => e.textContent).catch(() => '?'); if (shots) { await pg.waitForTimeout(2300); await pg.screenshot({ path: path.join(shots, 'feier.png') }); } await pg.click('#celBack'); if (shots) { await pg.waitForTimeout(400); await pg.screenshot({ path: path.join(shots, 'uebersicht.png'), fullPage: true }); } } await pg.waitForSelector(LIST); }
    else { await pg.click('#phaseBack'); await pg.waitForSelector('[data-phase]'); }
  }
  const done = STORY ? await pg.evaluate(ids => { const s = JSON.parse(localStorage.getItem('hydra-logic-v2-save')).story; return ids.filter(([i, soll]) => s.done[i] === soll).length + (s.phases ? 100 : 0); }, proto.missions.map(m => [m.id, m.fault || m.phases ? 2 : 1])) // V2.72.0: ein Neubau hat kein Eingriffsziel, er ist mit 1 fertig
    : await pg.$$eval('[data-phase] .level-status.complete', e => e.length);
  const same = STORY ? true : saveBefore === await pg.evaluate(() => localStorage.getItem('hydra-logic-v2-save'));
  if (celebrated) console.log('Abschluss-Feier:', celebrated);
  if (!same || errs.length || done !== Math.min(PART[1], proto.missions.length)) fails++;
  console.log(`Übersicht: ${done}/${proto.missions.length} erledigt${STORY ? ' (Story: Ziel erreicht bzw. Neubau gelöst, keine offene Phase)' : ''}; Spielstand unverändert: ${same}; Konsolenfehler: ${errs.length ? errs.join(' | ') : 'keine'}`);
  await br.close();
  console.log(fails ? `FEHLER: ${fails}` : 'ALLE PHASEN-ÜBUNGEN GELÖST'); process.exit(fails ? 1 : 0);
})();
