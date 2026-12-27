// Lösungszähler für Ebenen-Level (Prototyp, seit V2.25.0 Schachtregel A): Gerade, Bogen, Schacht. Hilfswerkzeug, nicht Teil des Builds.
// Ein Schacht belegt dasselbe Feld auf zwei benachbarten Ebenen. Jedes Ende hat einen eigenen, drehbaren Anschluss:
// Der Strom tritt durch den Anschluss des einen Endes ein und verlässt das andere Ende in jede der vier Richtungen. Jede Quelle hat genau eine Senke. Gezählt werden alle Bretter, nicht nur solche mit
// vollem Inventar. Aufruf: node tools/layersolve.cjs  → Lösungsanzahl je Prototyp-Level (tools/layers-proto.cjs).
const fs = require('fs'), path = require('path');
const D = [[0,-1],[1,0],[0,1],[-1,0]];
// V2.71.0: limit = Obergrenze an Suchschritten (nur für Generatoren); wird sie erreicht, ist cut gesetzt und die Zählung unvollständig.
function solve(L, cap = 50, limit = Infinity) {
  const { cols, rows } = L, K = (x,y,z) => (z*rows + y)*cols + x;
  const block = new Set([...L.walls, ...L.sources, ...L.targets].map(o => K(o.x,o.y,o.z)));
  // Stümpfe (seit V2.81.0): Feld gesperrt, Strom derselben Farbe darf nicht durch die Nachbarfelder (auch darüber und darunter).
  // stumpZone nur für Generatoren: 'wall' = Stumpf wirkt wie eine Wand, 'flat' = Sperrzone nur auf derselben Etage.
  const forb = new Set();
  for (const s of L.stumps || []) { block.add(K(s.x,s.y,s.z)); if (L.stumpZone === 'wall' || s.zone === 'wall') continue;
    for (const [a,b,c] of [[0,-1,0],[1,0,0],[0,1,0],[-1,0,0],[0,0,1],[0,0,-1]]) { const x=s.x+a,y=s.y+b,z=s.z+c; if (x<0||y<0||z<0||x>=cols||y>=rows||z>=L.layers||(c&&L.stumpZone==='flat')) continue; forb.add(K(x,y,z)+s.id); } }
  // Ausbrennen (seit V2.88.0): Feuer (Quelle mit fire, Kennung F) endet in einem Stumpf, dessen Sperrzone dann entfällt. Feuerleitungen kommen zuerst.
  // Ohne Brenner bleiben Suche und Zahl der Suchschritte unverändert.
  const fire = L.sources.some(s => s.fire), burnt = new Set(), stumpAt = new Set((L.stumps || []).map(s => K(s.x,s.y,s.z)));
  const zoneBy = new Map(); if (fire) for (const s of L.stumps || []) { if (L.stumpZone === 'wall' || s.zone === 'wall') continue; const me = K(s.x,s.y,s.z);
    for (const e of forb) { const k = parseInt(e, 10), id = e.slice(-1); if (id !== s.id) continue; const x=k%cols,y=Math.floor(k/cols)%rows,z=Math.floor(k/(cols*rows)); if (Math.abs(x-s.x)+Math.abs(y-s.y)+Math.abs(z-s.z) !== 1) continue; if (!zoneBy.has(e)) zoneBy.set(e, []); zoneBy.get(e).push(me); } }
  const near = fire ? (k, id) => { const l = zoneBy.get(k + id); return !!l && l.some(s => !burnt.has(s)); } : forb.size ? (k, id) => forb.has(k + id) : () => false;
  const tgt = new Map(L.targets.map(t => [K(t.x,t.y,t.z), t]));
  // Ventile und Messpunkte (seit V2.29.0): Ventil = festes Feld (nur Farbe und Richtung), Messpunkt = Pflichtfeld der Farbe
  const valveAt = new Map((L.valves || []).map(v => [K(v.x,v.y,v.z), v])), vUsed = new Set();
  // Rohrpost (seit V2.46.0): feste Stationen mit fester Öffnung, eine Leitung je Rohrpost, beide Richtungen
  const tubeAt = new Map(); for (const t of L.tubes || []) { tubeAt.set(K(t.a.x,t.a.y,t.a.z), [t, t.a, t.b]); tubeAt.set(K(t.b.x,t.b.y,t.b.z), [t, t.b, t.a]); } const tUsed = new Set();
  // Umspanner (seit V2.67.0): festes Feld, nimmt nur Werksstrom (Quellen mit raw, Kennung W) und gibt ihn in seiner Farbe aus. id = Strom an dieser Stelle.
  const trAt = new Map((L.trafos || []).map(t => [K(t.x,t.y,t.z), t])), trUsed = new Set(), raw = trAt.size > 0;
  const allServed = () => L.targets.every(t => reached.has(K(t.x,t.y,t.z))) && (L.checkpoints || []).every(c => !active(c.id) || onColor(K(c.x,c.y,c.z), c.id)) && (L.valves || []).every(v => !active(v.id) || vUsed.has(K(v.x,v.y,v.z)));
  const active = id => id === 'W' || L.targets.some(t => t.id === id); // V2.71.0: Farben späterer Phasen zählen noch nicht
  const onColor = (k, id) => { const u = used.get(k); return u === 'X' ? pass.get(k+':0') === id || pass.get(k+':1') === id : !!u && u.endsWith(id); };
  const used = new Map(); const inv = { splitter: 0, cross: 0, ...L.inventory }; const pass = new Map(); const reached = new Set(); const sols = []; let nodes = 0;
  const srcs = fire ? [...L.sources.filter(s => s.fire), ...L.sources.filter(s => !s.fire)] : L.sources;
  // Sammler (V2.74.0): Die erste Leitung wartet (pend), die zweite läuft weiter; mask = Quellen im Strom. Jede Senke braucht alle Netzquellen ihrer Farbe.
  // Nur mit Sammlern im Inventar (mg); ohne sie bleiben Suche und Zahl der Suchschritte unverändert.
  const mg = (inv.merger || 0) > 0, pend = new Map(), need = {};
  if (mg) srcs.forEach((s, i) => { if (!s.raw) need[s.id] = (need[s.id] || 0) | 1 << i; });
  function color(i, pending) {
    if (i === srcs.length) { if ((raw || mg) && (!allServed() || [...pend.values()].some(p => !p.done))) return false; sols.push([...used].map(([k,v]) => k+':'+v).sort().join(' ')); return sols.length >= cap; }
    const s = srcs[i];
    const targets = L.targets.filter(t => t.id === s.id).map(t => K(t.x,t.y,t.z));
    const cps = (L.checkpoints || []).filter(c => c.id === s.id).map(c => K(c.x,c.y,c.z)), vls = (L.valves || []).filter(v => v.id === s.id).map(v => K(v.x,v.y,v.z));
    return walk(s.x, s.y, s.z, s.out, s.id, () => s.raw || mg ? color(i+1) : targets.every(k => reached.has(k)) && cps.every(k => onColor(k, s.id)) && vls.every(k => vUsed.has(k)) && color(i+1), 1 << i);
    function walk(x,y,z,out,id,done,mask) {
      if (++nodes > limit) return true;
      const nx = x + D[out][0], ny = y + D[out][1];
      if (nx<0||ny<0||nx>=cols||ny>=rows) return false;
      const k = K(nx,ny,z);
      if (near(k, id)) return false;
      const t = tgt.get(k);
      if (t) { if (t.id === id && t.entry === (out+2)%4 && !reached.has(k) && !(mg && (mask & need[id]) !== (need[id] || 0))) { reached.add(k); const r = done(); reached.delete(k); return r; } return false; }
      if (fire && id === 'F' && stumpAt.has(k)) { if (burnt.has(k)) return false; burnt.add(k); const r = done(); burnt.delete(k); return r; }
      const tb = tubeAt.get(k);
      if (tb) { const [t, e, o] = tb; if (e.dir !== (out+2)%4 || tUsed.has(t.id) || near(K(o.x,o.y,o.z), id)) return false; tUsed.add(t.id); const r = walk(o.x,o.y,o.z,o.dir,id,done,mask); tUsed.delete(t.id); return r; }
      const tr = trAt.get(k);
      if (tr) { if (id !== 'W' || tr.in !== (out+2)%4 || trUsed.has(k) || near(k, tr.id)) return false; trUsed.add(k); const q = walk(nx,ny,z,tr.out,tr.id,done,mask); trUsed.delete(k); return q; }
      if (block.has(k)) return false;
      const v = valveAt.get(k);
      if (v) { if (v.id !== id || v.dir !== out || vUsed.has(k)) return false; vUsed.add(k); const r = walk(nx,ny,z,out,id,done,mask); vUsed.delete(k); return r; }
      const p = pend.get(k);
      if (p) { if (p.done || p.id !== id || p.dir !== out) return false; p.done = true; const r = walk(nx,ny,z,p.out,id,done,mask | p.mask); p.done = false; return r; }
      // Kreuzung (seit V2.28.0): zwei getrennte Durchgänge; eine schon gesetzte Kreuzung nimmt eine zweite Leitung quer auf
      const pk = k + ':' + (out % 2);
      if (used.get(k) === 'X') { if (pass.has(pk)) return false; pass.set(pk, id); const r = walk(nx,ny,z,out,id,done,mask); pass.delete(pk); return r; }
      if (used.has(k)) return false;
      if (inv.cross > 0) { inv.cross--; used.set(k,'X'); pass.set(pk, id); if (walk(nx,ny,z,out,id,done,mask)) return true; pass.delete(pk); used.delete(k); inv.cross++; }
      // Gerade
      if (inv.straight > 0) { inv.straight--; used.set(k, 'S'+(out%2)+id); if (walk(nx,ny,z,out,id,done,mask)) return true; used.delete(k); inv.straight++; }
      if (inv.elbow > 0) for (const turn of [1,3]) { const no=(out+turn)%4; inv.elbow--; used.set(k,'E'+out+no+id); if (walk(nx,ny,z,no,id,done,mask)) return true; used.delete(k); inv.elbow++; }
      // Splitter (seit V2.26.0): Eingang = Westen + Drehung; Ausgänge geradeaus und – in Flussrichtung – links. Beide Äste müssen fertig werden.
      if (inv.splitter > 0) { const a = out, b = (out+3)%4; inv.splitter--; used.set(k,'P'+((out+3)%4)+id);
        // Drehung r: Eingang (3+r)%4 = Richtung, aus der der Strom kommt = (out+2)%4 → r = (out+3)%4
        if (walk(nx,ny,z,a,id,() => walk(nx,ny,z,b,id,done,mask),mask)) return true; used.delete(k); inv.splitter++; }
      // Sammler: Umkehrung des Splitters; Code M + Ausgang. dir = Fließrichtung, in der die zweite Leitung eintreffen muss
      if (inv.merger > 0) for (const o of [out, (out+1)%4]) { inv.merger--; used.set(k,'M'+o+id); pend.set(k, { id, mask, out: o, dir: o === out ? (o+3)%4 : o }); if (done()) return true; pend.delete(k); used.delete(k); inv.merger++; }
      if (inv.shaft > 0) for (const dz of [1,-1]) { const z2 = z+dz; if (z2<0||z2>=L.layers) continue; const k2=K(nx,ny,z2); if (near(k2, id)||block.has(k2)||used.has(k2)||tgt.has(k2)||valveAt.has(k2)||tubeAt.has(k2)||trAt.has(k2)) continue;
        for (let no = 0; no < 4; no++) { inv.shaft--; used.set(k,'H'+((out+2)%4)+id); used.set(k2,'H'+no+id); if (walk(nx,ny,z2,no,id,done,mask)) return true; used.delete(k); used.delete(k2); inv.shaft++; } }
      return false;
    }
  }
  color(0);
  return { count: sols.length, sols, nodes, cut: nodes > limit };
}
// Lösung (Text aus solve) in Bauteile für Engine.simulateLayers umwandeln. Schacht: Code = Richtung seines Anschlusses.
function toPlacements(L, sol, portsFor) {
  const N = L.cols * L.rows, m = new Map();
  const parts = sol.split(' ').map(e => { const [k, c] = e.split(':'); return [Number(k), c]; });
  for (const [k, c] of parts) {
    if (c[0] === 'P') m.set(k, { type: 'splitter', rotation: +c[1] });
    else if (c[0] === 'M') m.set(k, { type: 'merger', rotation: (+c[1] + 3) % 4 });
    else if (c[0] === 'X') m.set(k, { type: 'cross', rotation: 0 });
    else if (c[0] === 'S') m.set(k, { type: 'straight', rotation: c[1] === '1' ? 0 : 1 });
    else if (c[0] === 'E') { const out = +c[1], no = +c[2], want = [(out + 2) % 4, no].sort().join();
      const rotation = [0, 1, 2, 3].find(r => portsFor({ type: 'elbow', rotation: r }).slice().sort().join() === want);
      m.set(k, { type: 'elbow', rotation }); }
    else if (c[0] === 'H') { // Schächte einer Spalte von unten nach oben paarweise zuordnen: jeder Schacht reicht genau
      // eine Etage weit, Enden belegen verschiedene Felder; bei vier Enden übereinander sind es zwei Schächte (V2.31.0).
      const col = parts.filter(([k2, c2]) => c2[0] === 'H' && k2 % N === k % N).map(([k2]) => k2).sort((x, y) => x - y);
      const i = col.indexOf(k), link = col[i % 2 === 0 ? i + 1 : i - 1];
      m.set(k, { type: 'shaft', rotation: (+c[1] + 3) % 4, link }); }
  }
  return m;
}
module.exports = { solve, toPlacements };
// Übungslevel des früheren Ebenen-Prototyps (seit V2.36.0 in tools/layers-proto.cjs statt in src/app.js).
function protoLevels() { return require('./layers-proto.cjs').PROTO_LAYERS; }
module.exports.protoLevels = protoLevels;
if (require.main === module) protoLevels().forEach((l, i) => console.log(`Ebenen ${i + 1} „${l.title}“: ${solve({ ...l, inventory: { straight: 0, elbow: 0, shaft: 0, ...l.inventory } }).count} Lösung(en)`));
