// Erzeugt aus den Quelldateien alle abgeleiteten Dateien.
// Quellen: index.html, styles.css, src/engine.js, src/app.js, levels/pack-*.json.
// Abgeleitet: src/levels.js (Level-Bundle) und die Standalone-HTML.
//   node tools/build.cjs          -> schreibt Standalone-HTML und Level-JSONs
//   node tools/build.cjs --check  -> bricht mit Fehler ab, wenn abgeleitete Dateien veraltet sind
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const read = p => fs.readFileSync(path.join(root, p), 'utf8');
const pkg = JSON.parse(read('package.json'));
const V = pkg.version;
const icon = 'data:image/png;base64,' + fs.readFileSync(path.join(root, 'assets/hydra-icon.png')).toString('base64');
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
const levelsJs = '(function(root){\n"use strict";\n// GENERIERT aus levels/*.json durch tools/build.cjs – nicht von Hand bearbeiten.\nconst levels = ' + JSON.stringify(allLevels, null, 2) + ';\nroot.HydraLevels = Object.freeze(levels);\nroot.HydraChapters = Object.freeze(' + JSON.stringify(chapters) + ');\n})(typeof window !== "undefined" ? window : globalThis);\n';
const levelsSource = levelsJs;
let html = read('index.html');
const swap = (from, to) => { if (!html.includes(from)) throw new Error('Build: Marker fehlt: ' + from); html = html.replace(from, () => to); };
swap('<link rel="stylesheet" href="styles.css">', '<style>\n' + read('styles.css') + '\n</style>');
for (const f of ['engine', 'levels', 'app']) swap(`<script src="src/${f}.js"></script>`, '<script>\n' + (f === 'levels' ? levelsSource : read(`src/${f}.js`)) + '\n</script>');
html = html.replace(/<link rel="manifest"[^>]*>\n?/, '');
html = html.replace(/href="assets\/hydra-icon\.png"/g, `href="${icon}"`);
const out = {
  'src/levels.js': levelsJs,
  [`Hydra-Logic_V${V}_Standalone.html`]: html
};
let stale = [];
for (const [file, content] of Object.entries(out)) {
  const p = path.join(root, file);
  if (process.argv.includes('--check')) { if (!fs.existsSync(p) || fs.readFileSync(p, 'utf8') !== content) stale.push(file); }
  else fs.writeFileSync(p, content);
}
if (stale.length) { console.error('FAIL: veraltet, bitte "node tools/build.cjs" ausführen: ' + stale.join(', ')); process.exit(1); }
console.log(process.argv.includes('--check') ? 'PASS: abgeleitete Dateien sind aktuell.' : 'Build abgeschlossen: ' + Object.keys(out).join(', '));
