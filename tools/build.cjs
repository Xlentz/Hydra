// Erzeugt aus den Quelldateien alle abgeleiteten Dateien.
// Quellen: index.html, styles.css, src/engine.js, src/app.js, levels/pack-*.json, levels/tiers.json, levels/story-*.json, levels/proto-stoerfall.json, levels/proto-rohrpost.json, levels/proto-phasen.json, levels/proto-umspanner.json, levels/proto-sammler.json.
// Abgeleitet: src/levels.js (Level-Bundle), src/build-info.js und version.json (Build-Kennung) sowie die Standalone-HTML.
//   node tools/build.cjs          -> schreibt Standalone-HTML und Level-JSONs
//   node tools/build.cjs --check  -> bricht mit Fehler ab, wenn abgeleitete Dateien veraltet sind
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const pkg = JSON.parse(read('package.json'));
const V = pkg.version;
// --- Level-Pakete (levels/*.json) -> src/levels.js
const packFiles = fs.readdirSync(path.join(root, 'levels')).filter(f => /^pack-\d+.*\.json$/.test(f)).sort();
const packs = packFiles.map(f => ({ file: f, ...JSON.parse(read('levels/' + f)) }));
const allLevels = [], chapters = [];
for (const p of packs) {
  if (!Number.isInteger(p.chapter) || !p.title || !Array.isArray(p.levels) || !p.levels.length) throw new Error(`Paket ${p.file}: chapter, title und levels sind Pflicht.`);
  chapters.push({ chapter: p.chapter, title: p.title, from: p.levels[0].id, to: p.levels[p.levels.length - 1].id });
  allLevels.push(...p.levels);
}
allLevels.forEach((l, i) => { if (l.id !== i + 1) throw new Error(`Level-IDs müssen lückenlos ab 1 laufen (Fehler bei Position ${i + 1}, ID ${l.id}).`); });
chapters.forEach((c, i) => { if (c.chapter !== i + 1) throw new Error(`Kapitelnummern müssen lückenlos ab 1 laufen (${packs[i].file}).`); });
// --- Stufen (levels/tiers.json, V2.12.0): jedes Level genau einmal; difficulty und xp passen zur Stufe (tools/tiers.cjs sync)
const tierData = JSON.parse(read('levels/tiers.json'));
const tierSeen = new Map();
for (const t of tierData.tiers) for (const id of t.ids) {
  if (tierSeen.has(id)) throw new Error(`levels/tiers.json: Level ${id} steht in zwei Stufen.`);
  tierSeen.set(id, t);
}
for (const l of allLevels) {
  const t = tierSeen.get(l.id);
  if (!t) throw new Error(`levels/tiers.json: Level ${l.id} steht in keiner Stufe.`);
  if (l.difficulty !== t.title || l.xp !== t.xp) throw new Error(`Level ${l.id}: difficulty/xp passen nicht zur Stufe „${t.title}“ (node tools/tiers.cjs sync).`);
}
if (tierSeen.size !== allLevels.length) throw new Error('levels/tiers.json nennt unbekannte Level-IDs.');
// --- Story-Kapitel (levels/story-NN-*.json, seit V2.26.0 Prototyp): Ebenen-Missionen mit Texten -> root.HydraStory
const storyFiles = fs.readdirSync(path.join(root, 'levels')).filter(f => /^story-\d+.*\.json$/.test(f)).sort();
const story = storyFiles.map(f => JSON.parse(read('levels/' + f)));
const logIds = new Set(), storyIds = new Set(), bonusLogs = []; // V2.56.0: Missions-IDs über alle Kapitel eindeutig
story.forEach((c, i) => {
  if ((c.act || 1) < (i ? (story[i - 1].act || 1) : 1)) throw new Error(`Story ${storyFiles[i]}: act darf nicht kleiner werden.`);
  if (c.chapter !== i + 1 || !c.title || !Array.isArray(c.missions) || !c.missions.length) throw new Error(`Story ${storyFiles[i]}: chapter (lückenlos ab 1), title und missions sind Pflicht.`);
  const ids = storyIds; if (c.bonusLog) bonusLogs.push(c.bonusLog); // V2.80.0: Bonus-Eintrag, wenn alle Einträge aus needs gefunden sind
  for (const m of c.missions) { if (!m.id || ids.has(m.id)) throw new Error(`Story ${storyFiles[i]}: Mission ohne id oder id ${m.id} schon vergeben (auch in anderen Kapiteln).`); ids.add(m.id);
    if (!m.title || !m.before || !m.after || !Array.isArray(m.hints) || m.hints.length !== 3) throw new Error(`Story ${storyFiles[i]}, ${m.id}: title, before, after und drei Hinweise sind Pflicht.`);
    // seit V2.33.0: Logbuch-Eintrag hinter einer Wand der Mission, Entscheidung mit zwei Möglichkeiten
    if (m.logbook) { const g = m.logbook; if (g.choice && !['restart', 'isolate'].includes(g.choice)) throw new Error(`Story: Logbuch ${g.id} mit unbekannter Entscheidung`); if (!g.id || logIds.has(g.id) || !g.title || !g.from || !g.text || !(m.walls || []).some(w => w.x === g.x && w.y === g.y && w.z === g.z)) throw new Error(`Story ${storyFiles[i]}, ${m.id}: logbook braucht eindeutige id, title, from, text und eine Wand der Mission als Ort.`); logIds.add(g.id); }
    // seit V2.40.0: Störfall in der Story (altes Netz + Ziel), Textvarianten je Entscheidung 1
    if (m.prebuilt && !(Array.isArray(m.prebuilt) && m.prebuilt.length && m.fault && m.fault.minChanges >= 1)) throw new Error(`Story ${storyFiles[i]}, ${m.id}: Störfall braucht prebuilt und fault.minChanges.`);
    if (m.variants) for (const k in m.variants) { if (!['restart', 'isolate'].includes(k)) throw new Error(`Story ${storyFiles[i]}, ${m.id}: unbekannte Variante ${k}.`);
      for (const w of ['before', 'after']) { const v = m.variants[k][w]; if (v && (!v.from || !v.text)) throw new Error(`Story ${storyFiles[i]}, ${m.id}: Variante ${k}.${w} braucht from und text.`); } }
    if (m.decision) { const d = m.decision; if (!d.id || !d.title || !d.text || !d.after || !Array.isArray(d.options) || d.options.length !== 2 || d.options.some(o => !o.id || !o.label || !o.result)) throw new Error(`Story ${storyFiles[i]}, ${m.id}: decision braucht id, title, text, after und genau zwei Möglichkeiten mit id, label, result.`); } }
});
// --- Prototyp Störfall (seit V2.37.0): levels/proto-stoerfall.json -> root.HydraFaultProto (nur über ?stoerfall erreichbar)
const faultProto = fs.existsSync(path.join(root, 'levels', 'proto-stoerfall.json')) ? JSON.parse(read('levels/proto-stoerfall.json')) : { missions: [] };
for (const m of faultProto.missions) {
  if (!m.id || !m.title || !m.before || !m.after || !Array.isArray(m.hints) || m.hints.length !== 3 || !Array.isArray(m.prebuilt) || !m.prebuilt.length || !m.fault || !(m.fault.minChanges >= 1))
    throw new Error(`Störfall ${m.id}: title, before, after, drei Hinweise, prebuilt und fault.minChanges sind Pflicht.`);
}
for (const b of bonusLogs) if (!b.id || logIds.has(b.id) || !b.title || !b.from || !b.text || !b.hint || !Array.isArray(b.needs) || !b.needs.length || b.needs.some(id => !logIds.has(id))) throw new Error(`Story: Bonus-Eintrag ${b.id} braucht eigene id, title, from, text, hint und vorhandene Einträge in needs.`);
// --- Prototyp Rohrpost (seit V2.46.0, Akt III): levels/proto-rohrpost.json -> root.HydraTubeProto (nur über ?rohrpost)
const tubeProto = fs.existsSync(path.join(root, 'levels', 'proto-rohrpost.json')) ? JSON.parse(read('levels/proto-rohrpost.json')) : { missions: [] };
for (const m of tubeProto.missions) {
  if (!m.id || !m.title || !m.before || !m.after || !Array.isArray(m.hints) || m.hints.length !== 3 || !Array.isArray(m.tubes) || !m.tubes.length)
    throw new Error(`Rohrpost ${m.id}: title, before, after, drei Hinweise und tubes sind Pflicht.`);
  for (const t of m.tubes) for (const e of [t.a, t.b]) if (!(e.dir >= 0 && e.dir <= 3) || e.z >= m.layers) throw new Error(`Rohrpost ${m.id}: Station von ${t.id} ungültig.`);
}
// --- Prototyp Umspanner (seit V2.67.0, Akt V): levels/proto-umspanner.json -> root.HydraTrafoProto (nur über ?umspanner)
const trafoProto = fs.existsSync(path.join(root, 'levels', 'proto-umspanner.json')) ? JSON.parse(read('levels/proto-umspanner.json')) : { missions: [] };
for (const m of trafoProto.missions) {
  if (!m.id || !m.title || !m.before || !m.after || !Array.isArray(m.hints) || m.hints.length !== 3 || !Array.isArray(m.trafos) || !m.trafos.length || !m.sources.some(s => s.raw && s.id === 'W'))
    throw new Error(`Umspanner ${m.id}: title, before, after, drei Hinweise, trafos und eine Werksquelle sind Pflicht.`);
  for (const t of m.trafos) if (![0, 1, 2, 3].includes(t.in) || ![0, 1, 2, 3].includes(t.out) || t.in === t.out || t.z >= m.layers || m.sources.some(s => s.id === t.id)) throw new Error(`Umspanner ${m.id}: Umspanner ${t.id} ungültig.`);
}
// --- Prototyp Sammler (seit V2.74.0, Akt VI): levels/proto-sammler.json -> root.HydraMergeProto (nur über ?sammler)
const mergeProto = fs.existsSync(path.join(root, 'levels', 'proto-sammler.json')) ? JSON.parse(read('levels/proto-sammler.json')) : { missions: [] };
for (const m of mergeProto.missions)
  if (!m.id || !m.title || !m.before || !m.after || !Array.isArray(m.hints) || m.hints.length !== 3 || !(m.inventory.merger > 0) || m.sources.length < 2)
    throw new Error(`Sammler ${m.id}: title, before, after, drei Hinweise, ein Sammler im Inventar und zwei Quellen sind Pflicht.`);
// --- Prototyp Stumpf (seit V2.81.0, Akt VII): levels/proto-stumpf.json -> root.HydraStumpProto (nur über ?stumpf)
const stumpProto = fs.existsSync(path.join(root, 'levels', 'proto-stumpf.json')) ? JSON.parse(read('levels/proto-stumpf.json')) : { missions: [] };
for (const m of stumpProto.missions) {
  if (!m.id || !m.title || !m.before || !m.after || !Array.isArray(m.hints) || m.hints.length !== 3 || !Array.isArray(m.stumps) || !m.stumps.length)
    throw new Error(`Stumpf ${m.id}: title, before, after, drei Hinweise und stumps sind Pflicht.`);
  for (const t of m.stumps) if (!['A', 'B', 'C', 'W'].includes(t.id) || !t.color || t.z >= m.layers || m.sources.some(o => o.id === t.id && Math.abs(o.x - t.x) + Math.abs(o.y - t.y) + Math.abs(o.z - t.z) === 1)) throw new Error(`Stumpf ${m.id}: Stumpf ${t.id} ungültig oder neben einer Quelle seiner Farbe.`);
}
// --- Prototyp Ausbrennen (seit V2.88.0, Akt VIII): levels/proto-feuer.json -> root.HydraFireProto (nur über ?feuer)
const fireProto = fs.existsSync(path.join(root, 'levels', 'proto-feuer.json')) ? JSON.parse(read('levels/proto-feuer.json')) : { missions: [] };
for (const m of fireProto.missions)
  if (!m.id || !m.title || !m.before || !m.after || !Array.isArray(m.hints) || m.hints.length !== 3 || !(m.stumps || []).length || !m.sources.some(s => s.fire && s.id === 'F'))
    throw new Error(`Feuer ${m.id}: title, before, after, drei Hinweise, ein Brenner und stumps sind Pflicht.`);
// --- Prototyp Nachwachsen (seit V2.55.0, Akt IV): levels/proto-phasen.json -> root.HydraPhaseProto (nur über ?phasen)
const phaseProto = fs.existsSync(path.join(root, 'levels', 'proto-phasen.json')) ? JSON.parse(read('levels/proto-phasen.json')) : { missions: [] };
for (const m of phaseProto.missions) {
  if (!m.id || !m.title || !m.before || !m.after || !Array.isArray(m.hints) || m.hints.length !== 3 || !Array.isArray(m.phases) || m.phases.length < 2)
    throw new Error(`Phasen ${m.id}: title, before, after, drei Hinweise und mindestens zwei Phasen sind Pflicht.`);
  m.phases.forEach((p, k) => { if (!p.ids || !p.ids.length || !p.inventory || (k && (!(p.minChanges >= 1) || !p.text))) throw new Error(`Phasen ${m.id}: Phase ${k + 1} unvollständig.`); });
}
const tiersOut = { openAfter: tierData.openAfter, tiers: tierData.tiers.map(({ key, title, xp, ids }) => ({ key, title, xp, ids })) };
const levelsJs = '(function(root){\n"use strict";\n// GENERIERT aus levels/*.json durch tools/build.cjs – nicht von Hand bearbeiten.\nconst levels = [\n' + allLevels.map(l => JSON.stringify(l)).join(',\n') + '\n];\nroot.HydraLevels = Object.freeze(levels);\nroot.HydraChapters = Object.freeze(' + JSON.stringify(chapters) + ');\nroot.HydraTiers = Object.freeze(' + JSON.stringify(tiersOut) + ');\nroot.HydraStory = Object.freeze(' + JSON.stringify(story) + ');\nroot.HydraFaultProto = Object.freeze(' + JSON.stringify(faultProto) + ');\nroot.HydraTubeProto = Object.freeze(' + JSON.stringify(tubeProto) + ');root.HydraTrafoProto = Object.freeze(' + JSON.stringify(trafoProto) + ');\nroot.HydraMergeProto = Object.freeze(' + JSON.stringify(mergeProto) + ');\nroot.HydraStumpProto = Object.freeze(' + JSON.stringify(stumpProto) + ');\nroot.HydraFireProto = Object.freeze(' + JSON.stringify(fireProto) + ');\nroot.HydraPhaseProto = Object.freeze(' + JSON.stringify(phaseProto) + ');\n})(typeof window !== "undefined" ? window : globalThis);\n';
const levelsSource = levelsJs;
// --- Build-Kennung: Hash über alle ausgelieferten Quellen. Jede Änderung ergibt eine neue Kennung,
// an der die installierte App erkennt, dass sie neu laden muss (version.json vs. src/build-info.js).
const crypto = require('crypto');
const hash = crypto.createHash('sha256');
// index.html wird ohne Versionsmarken gehasht (die Marken leiten sich aus dem Hash ab).
const indexSource = read('index.html').replace(/\?v=[0-9a-f]+/g, '');
for (const part of [indexSource, read('styles.css'), read('src/engine.js'), levelsJs, read('src/app.js'), read('sw.js'), read('manifest.json')]) hash.update(part);
for (const f of fs.readdirSync(path.join(root, 'assets')).sort()) hash.update(fs.readFileSync(path.join(root, 'assets', f)));
const BUILD = hash.digest('hex').slice(0, 10);
const buildInfoJs = `// GENERIERT durch tools/build.cjs – nicht von Hand bearbeiten.\n(function(root){root.HydraBuild=Object.freeze(${JSON.stringify({ version: V, build: BUILD })});})(typeof window !== "undefined" ? window : globalThis);\n`;
const versionJson = JSON.stringify({ version: V, build: BUILD }, null, 2) + '\n';
// Versionsmarken (?v=<Build>) an Stylesheet und Skripten: jede Version hat eigene Adressen,
// daher kann weder Browser-Cache noch Server-Cache eine alte Datei an eine neue Seite ausliefern.
const indexOut = indexSource
  .replace(/<link rel="stylesheet" href="styles\.css">/, `<link rel="stylesheet" href="styles.css?v=${BUILD}">`)
  .replace(/<script src="(src\/[a-z-]+\.js)"><\/script>/g, (m, f) => `<script src="${f}?v=${BUILD}"></script>`);
let html = indexSource;
const swap = (from, to) => { if (!html.includes(from)) throw new Error('Build: Marker fehlt: ' + from); html = html.replace(from, () => to); };
swap('<link rel="stylesheet" href="styles.css">', '<style>\n' + read('styles.css') + '\n</style>');
swap('<script src="src/build-info.js"></script>', '<script>\n' + buildInfoJs + '</script>');
for (const f of ['engine', 'levels', 'app']) swap(`<script src="src/${f}.js"></script>`, '<script>\n' + (f === 'levels' ? levelsSource : read(`src/${f}.js`)) + '\n</script>');
html = html.replace(/<link rel="manifest"[^>]*>\n?/, '');
// Einzeldatei: alle Verweise auf assets/* (Icons, Logo) als data:-URI einbetten.
html = html.replace(/assets\/([a-z0-9-]+\.(png|svg|webp))/g, (m, f, ext) => `data:image/${ext === 'svg' ? 'svg+xml' : ext};base64,` + fs.readFileSync(path.join(root, 'assets', f)).toString('base64'));
if (/["'(]assets\//.test(html)) throw new Error('Build: Einzeldatei verweist noch auf assets/.');
const out = {
  'src/levels.js': levelsJs,
  'src/build-info.js': buildInfoJs,
  'index.html': indexOut,
  [`Hydra-Logic_V${V}_Standalone.html`]: html,
  // version.json IMMER zuletzt schreiben (und beim Hochladen zuletzt veröffentlichen):
  // Sie signalisiert der installierten App, dass alle anderen Dateien bereitliegen.
  'version.json': versionJson
};
let stale = [];
for (const [file, content] of Object.entries(out)) {
  const p = path.join(root, file);
  if (process.argv.includes('--check')) { if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== content) stale.push(file); }
  else fs.writeFileSync(p, content);
}
if (stale.length) { console.error('FAIL: veraltet, bitte "node tools/build.cjs" ausführen: ' + stale.join(', ')); process.exit(1); }
console.log(process.argv.includes('--check') ? 'PASS: abgeleitete Dateien sind aktuell.' : 'Build abgeschlossen: ' + Object.keys(out).join(', '));
