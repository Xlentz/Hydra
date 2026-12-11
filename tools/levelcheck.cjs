// Qualitätsprüfung aller Level.  node tools/levelcheck.cjs [--id 17] [--quiet]
// Fehler (Exit-Code 1): ungültige Daten, Referenzlösung scheitert, Inventar != Referenz, Hinweis-Regeln, Stufen (levels/tiers.json).
// Warnungen: kürzere Lösungen als die Referenz, viele alternative Lösungen, nicht prüfbare Mechaniken.
const path = require('path');
const root = path.join(__dirname, '..');
global.window = global;
require(path.join(root, 'src/engine.js'));
require(path.join(root, 'src/levels.js'));
const { enumerate, referenceSignature } = require('./solver.cjs');
const E = global.HydraEngine, L = global.HydraLevels;
const args = process.argv.slice(2), quiet = args.includes('--quiet');
const onlyId = args.includes('--id') ? Number(args[args.indexOf('--id') + 1]) : null;
const DIFFS = ['Einfach', 'Mittel', 'Schwer', 'Experte'];
let errors = 0, warnings = 0;
const rows = [];

function check(level) {
  const err = [], warn = [], info = [];
  const v = E.validateLevel(level);
  if (!v.valid) err.push(...v.errors);
  // Referenzlösung
  if (level.switchChallenge) {
    for (const st of level.switchChallenge.stages) {
      const m = new Map(E.solutionMap(level)), i = E.indexOf(level.switchChallenge.cell.x, level.switchChallenge.cell.y, level.cols);
      if (!m.has(i)) { err.push('Referenzlösung ohne Weiche auf dem Weichenfeld.'); break; }
      m.set(i, { ...m.get(i), branch: st.branch });
      const r = E.simulate(level, m, { phaseBranch: st.branch });
      if (!r.ok) err.push(`Referenzlösung scheitert in Phase „${st.label}“: ${r.errors.join(' ')}`);
    }
  } else {
    const r = E.simulate(level, E.solutionMap(level));
    if (!r.ok) err.push('Referenzlösung scheitert: ' + r.errors.join(' '));
  }
  // Inventar == Referenz
  const used = {};
  for (const p of level.solution || []) used[p.type] = (used[p.type] || 0) + 1;
  const inv = Object.fromEntries(Object.entries(level.inventory || {}).filter(([, n]) => n > 0));
  if (JSON.stringify(Object.entries(used).sort()) !== JSON.stringify(Object.entries(inv).sort())) err.push(`Inventar ${JSON.stringify(inv)} entspricht nicht der Referenzlösung ${JSON.stringify(used)}.`);
  if (level.par !== (level.solution || []).length) err.push(`par (${level.par}) ungleich Teile der Referenzlösung (${(level.solution || []).length}).`);
  // Texte
  if (!DIFFS.includes(level.difficulty)) err.push(`Unbekannte Schwierigkeit „${level.difficulty}“.`);
  if (!level.title || !level.sector) err.push('Titel oder Sektor fehlt.');
  if (!Array.isArray(level.hints) || level.hints.length !== 3) err.push('Genau 3 Hinweise erforderlich.');
  for (const t of [level.description, ...(level.hints || [])]) {
    if (!t || t.length < 15) err.push('Beschreibung/Hinweis fehlt oder ist zu kurz.');
    else {
      if (/\(\s*\d+\s*,\s*\d+\s*\)|Spalte \d|Zeile \d/.test(t)) err.push(`Koordinaten im Text: „${t.slice(0, 60)}…“ (relativ beschreiben).`);
      if (/Referenzroute|Hindernisstruktur|TODO|Platzhalter/i.test(t)) err.push(`Platzhaltertext: „${t.slice(0, 60)}…“`);
    }
  }
  // Solver
  const s = enumerate(level, { cap: 500, maxNodes: 3e6, keep: 5, verify: true, referenceSig: referenceSignature(level) });
  if (s.unsupported) info.push('Solver: ' + s.reason);
  else if (s.rejected) err.push(`Solver und Engine uneinig: ${s.rejected} Solver-Lösung(en) von der Engine verworfen.`);
  else if (s.truncated) warn.push(`Solver abgebrochen (> ${s.count} Lösungen oder Suchlimit) – Level ist sehr offen.`);
  else {
    const ref = (level.solution || []).length;
    const shorter = Object.keys(s.sizes).map(Number).filter(n => n < ref);
    info.push(`Lösungen: ${s.count}`);
    if (s.count === 0) err.push('Solver findet keine Lösung (Engine-Referenz gültig?)');
    else if (!s.referenceFound) err.push('Referenzlösung ist nicht unter den Solver-Lösungen (Solver unvollständig oder Referenz mit überflüssigen Teilen).');
    if (shorter.length) warn.push(`Es gibt Lösungen mit weniger Teilen (${shorter.join(', ')}) als die Referenz (${ref}).`);
    if (s.count > 10) warn.push(`${s.count} Lösungen – Hinweise dürfen keinen bestimmten Weg voraussetzen.`);
  }
  return { err, warn, info };
}

const list = onlyId ? L.filter(l => l.id === onlyId) : L;
for (const level of list) {
  const r = check(level);
  errors += r.err.length; warnings += r.warn.length;
  rows.push({ level, ...r });
}
// Kampagnen-weite Regeln
if (!onlyId) {
  // Stufen (V2.12.0): jedes Level in genau einer Stufe, XP und Schwierigkeit wie die Stufe (levels/tiers.json)
  const T = globalThis.HydraTiers, inTier = new Map();
  if (!T || !Array.isArray(T.tiers)) { errors++; console.log('FEHLER: HydraTiers fehlt (levels/tiers.json).'); }
  else {
    for (const t of T.tiers) for (const id of t.ids) inTier.set(id, (inTier.get(id) || []).concat(t));
    for (const l of L) {
      const ts = inTier.get(l.id) || [];
      if (ts.length !== 1) { errors++; rows.push({ level: l, err: [`steht in ${ts.length} Stufen (erwartet: genau 1).`], warn: [], info: [] }); }
      else if (l.xp !== ts[0].xp || l.difficulty !== ts[0].title) { errors++; rows.push({ level: l, err: [`XP/Schwierigkeit passen nicht zur Stufe „${ts[0].title}“.`], warn: [], info: [] }); }
    }
  }
  const titles = new Map(); for (const l of L) { if (titles.has(l.title)) { warnings++; rows.push({ level: l, err: [], warn: [`Titel doppelt mit Level ${titles.get(l.title)}.`], info: [] }); } titles.set(l.title, l.id); }
}
for (const r of rows) {
  if (quiet && !r.err.length) continue;
  const head = `L${String(r.level.id).padStart(3, '0')} ${r.level.title}`;
  const status = r.err.length ? 'FEHLER' : r.warn.length ? 'WARNUNG' : 'OK';
  console.log(`${status.padEnd(8)} ${head}${r.info.length ? '  [' + r.info.join('; ') + ']' : ''}`);
  for (const m of r.err) console.log('   ✗ ' + m);
  if (!quiet) for (const m of r.warn) console.log('   ! ' + m);
}
console.log(`${errors ? 'FAIL' : 'PASS'} Levelcheck: ${list.length} Level, ${errors} Fehler, ${warnings} Warnungen.`);
process.exit(errors ? 1 : 0);
