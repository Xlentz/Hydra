// Rohrgrafik-Standard „Technische Leitwarte“ (freigegeben mit V2.7.0)
const fs = require('fs');
const app = fs.readFileSync('src/app.js', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
const fn = app.slice(app.indexOf('function pipeBasePath('), app.indexOf('function directedPath('));
for (const layer of ['pipe-metal-shadow', 'pipe-rim', 'pipe-metal', 'pipe-sheen', 'pipe-inner'])
  if (!fn.includes(`class="${layer}" d="\${d}"`)) throw new Error('Rohrschicht fehlt: ' + layer);
if (!fn.includes('const channel=active&&(type==="straight"||type==="elbow")?"var(--flow)":"#091421"')) throw new Error('Leuchtender Kanal im Fluss fehlt');
for (const rule of ['.gs .board .cell .pipe-rim{stroke:#2c4058;stroke-width:28}', '.gs .board .cell .pipe-metal{stroke:#7e97b1;stroke-width:22;filter:none}', '.gs .board .cell .pipe-inner{stroke-width:11}'])
  if (!css.includes(rule)) throw new Error('Rohrstil fehlt: ' + rule);
if (!app.includes('function portalSVG(') || !app.includes('const WALL_SVG=')) throw new Error('Portal- oder Hindernisgrafik fehlt');
if (/valve|Ventil/.test(fn)) throw new Error('Ventilgrafik ist noch vorhanden');
console.log('PASS: Rohr-, Portal- und Hindernisgrafik nach freigegebenem Leitwarten-Standard.');
