// V2.43.0: Lageplan je Etage mit dem Lösungsweg und den Texten jeder Story-Mission, zum Prüfen der Hinweise.
// Aufruf: node tools/story-maps.cjs [Missions-ID ...]   (ohne Angabe: alle). Kleinbuchstaben = Leitung, Q/S = Quelle/Senke,
// ^/~ = Schacht (Cyan/andere), * Splitter, + Kreuzung, V Ventil, M/m Messpunkt, # Wand, X Bruchstelle, N neue Senke; bei Störfällen zusätzlich die Reparatur.
// ASCII-Lageplan je Etage mit Lösungsweg (Kleinbuchstabe = Leitung, Großbuchstabe = Quelle/Senke)
const fs=require('fs'),path=require('path');const ROOT=path.join(__dirname,'..');global.window=global;
require(ROOT+'/src/engine.js');require(ROOT+'/src/levels.js');const E=window.HydraEngine;const {solve,toPlacements}=require('./layersolve.cjs');
const INV=i=>({straight:0,elbow:0,shaft:0,splitter:0,merger:0,cross:0,...i});const want=process.argv.slice(2);
for(const f of fs.readdirSync(ROOT+'/levels').filter(f=>/^story-\d\d/.test(f)).sort()){const c=JSON.parse(fs.readFileSync(ROOT+'/levels/'+f));
 for(const m of c.missions){if(m.kind==='workshop'||m.fixed)continue;if(want.length&&!want.includes(m.id))continue;
  const L={...(m.phases ? E.phaseBoard(m, m.phases.length - 1) : m),inventory:INV(m.inventory)};const s=solve(L,2);const pm=toPlacements(L,s.sols[0],E.portsFor);const sim=E.simulateLayers(L,pm);
  const g=[];for(let z=0;z<L.layers;z++){g.push([]);for(let y=0;y<L.rows;y++)g[z].push(Array(L.cols).fill('.'))}
  for(const w of L.walls||[])g[w.z||0][w.y][w.x]='#';
  for(const r of sim.routes)for(const q of r.path){const t=pm.get((q.z*L.rows+q.y)*L.cols+q.x);const ch=r.id.toLowerCase();g[q.z][q.y][q.x]=t&&t.type==='shaft'?(ch==='a'?'^':'~'):t&&t.type==='splitter'?'*':t&&t.type==='merger'?'M':t&&t.type==='cross'?'+':ch}
  for(const o of L.sources){g[o.z||0][o.y][o.x]='Q'+o.id;if(o.from)g[o.from.z||0][o.from.y][o.from.x]='o'+o.id}for(const o of L.targets)g[o.z||0][o.y][o.x]=(o.isNew?'N':'S')+o.id;for(const w of L.walls||[])if(w.crack)g[w.z||0][w.y][w.x]='X';
  for(const o of L.valves||[])g[o.z||0][o.y][o.x]='V'+o.id;for(const o of L.checkpoints||[])g[o.z||0][o.y][o.x]=(g[o.z||0][o.y][o.x]==='.'?'M':'m')+o.id;
  for(const o of L.stumps||[])g[o.z||0][o.y][o.x]='x'+o.id; // V2.82.0: Stumpf
  console.log(`== ${m.id} ${m.title}  (oben = Norden; ^ Schacht Cyan, ~ Schacht Violett)`);
  const rows=[];for(let y=0;y<L.rows;y++)rows.push(g.map((G,z)=>G[y].map(v=>v.padEnd(3)).join('')).join('   |   '));
  console.log(g.map((_,z)=>('Etage '+(z+1)).padEnd(L.cols*3)).join('   |   '));console.log(rows.join('\n'));if(m.prebuilt){const N=L.cols*L.rows;const diff=[];const pre=new Map(m.prebuilt.map(p=>[(((p.z||0)*L.rows+p.y)*L.cols+p.x),p]));for(const [i,p] of pm){const q=pre.get(i);const z=Math.floor(i/N),y=Math.floor(i%N/L.cols),x=i%L.cols;if(!q)diff.push(`neu ${p.type} z${z}(${x},${y})`);else if(q.type!==(p.type==='shaft'?'shaft':p.type)||q.rotation!==p.rotation)diff.push(`ändern z${z}(${x},${y}) ${q.type}${q.rotation}→${p.type}${p.rotation}`)}for(const [i,q] of pre)if(!pm.has(i))diff.push(`weg ${q.type} z${Math.floor(i/N)}(${i%L.cols},${Math.floor(i%N/L.cols)})`);console.log('  Reparatur: '+diff.join('; ')+'  | prebuilt: '+JSON.stringify(m.prebuilt).slice(0,300))}console.log('  B: '+m.description+'\n  H1: '+m.hints[0]+'\n  H2: '+m.hints[1]+'\n  V: '+((m.before||{}).text||'')+(m.variants?'\n  VAR: '+JSON.stringify(m.variants).slice(0,400):''));}}
