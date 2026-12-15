// Lösungszähler für Ebenen-Level (Prototyp V2.24.0): Gerade, Bogen, Schacht. Hilfswerkzeug, nicht Teil des Builds.
// Ein Schacht belegt dasselbe Feld auf zwei Ebenen; der Strom tritt auf der anderen Ebene aus und fließt in dieselbe
// Richtung weiter (wie ein Portal). Jede Quelle hat genau eine Senke. Gezählt werden alle Bretter, nicht nur solche mit
// vollem Inventar. Aufruf: node tools/layersolve.cjs  → Lösungsanzahl je Prototyp-Level (aus src/app.js, PROTO_LAYERS).
const fs = require('fs'), path = require('path');
const D = [[0,-1],[1,0],[0,1],[-1,0]];
function solve(L, cap = 50) {
  const { cols, rows } = L, K = (x,y,z) => (z*rows + y)*cols + x;
  const block = new Set([...L.walls, ...L.sources, ...L.targets].map(o => K(o.x,o.y,o.z)));
  const tgt = new Map(L.targets.map(t => [K(t.x,t.y,t.z), t]));
  const used = new Map(); const inv = { ...L.inventory }; const sols = [];
  const srcs = L.sources;
  function color(i, pending) {
    if (i === srcs.length) { sols.push([...used].map(([k,v]) => k+':'+v).sort().join(' ')); return sols.length >= cap; }
    const s = srcs[i];
    const targets = L.targets.filter(t => t.id === s.id);
    return walk(s.x, s.y, s.z, s.out, () => color(i+1));
    function walk(x,y,z,out,done) {
      const nx = x + D[out][0], ny = y + D[out][1];
      if (nx<0||ny<0||nx>=cols||ny>=rows) return false;
      const k = K(nx,ny,z);
      const t = tgt.get(k);
      if (t) { if (t.id === s.id && t.entry === (out+2)%4) return done(); return false; }
      if (block.has(k) || used.has(k)) return false;
      // Gerade
      if (inv.straight > 0) { inv.straight--; used.set(k, 'S'+(out%2)+s.id); if (walk(nx,ny,z,out,done)) return true; used.delete(k); inv.straight++; }
      if (inv.elbow > 0) for (const turn of [1,3]) { const no=(out+turn)%4; inv.elbow--; used.set(k,'E'+out+no+s.id); if (walk(nx,ny,z,no,done)) return true; used.delete(k); inv.elbow++; }
      if (inv.shaft > 0) for (const dz of [1,-1]) { const z2 = z+dz; if (z2<0||z2>=L.layers) continue; const k2=K(nx,ny,z2); if (block.has(k2)||used.has(k2)||tgt.has(k2)) continue;
        inv.shaft--; used.set(k,'H'+s.id); used.set(k2,'H'+s.id); if (walk(nx,ny,z2,out,done)) return true; used.delete(k); used.delete(k2); inv.shaft++; }
      return false;
    }
  }
  color(0);
  return { count: sols.length, sols };
}
module.exports = { solve };
// PROTO_LAYERS aus src/app.js lesen (zwischen „const PROTO_C=“ und „let layerZ“).
function protoLevels() {
  const src = fs.readFileSync(path.join(__dirname, '..', 'src', 'app.js'), 'utf8');
  const a = src.indexOf('const PROTO_C='), b = src.indexOf('let layerZ');
  return new Function(src.slice(a, b) + '\nreturn PROTO_LAYERS;')();
}
module.exports.protoLevels = protoLevels;
if (require.main === module) protoLevels().forEach((l, i) => console.log(`Ebenen ${i + 1} „${l.title}“: ${solve({ ...l, inventory: { straight: 0, elbow: 0, shaft: 0, ...l.inventory } }).count} Lösung(en)`));
