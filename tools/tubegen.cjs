// Rohrpost-Prototyp (seit V2.46.0, Akt III): zufällige Bretter mit eindeutiger Lösung, die die Rohrpost benutzt.
// Suche:     node tools/tubegen.cjs '<spec>' von bis   spec: {cols,rows,layers,colors,tubes,walls,shafts,decoy,minDist,optional}
// Lageplan:  node tools/tubegen.cjs show '<spec>' seed
// Schreiben: node tools/tubegen.cjs write   (tools/story-src/rohrpost-proto.json -> levels/proto-rohrpost.json; --check vergleicht)
const path=require('path'),fs=require('fs');const H=path.join(__dirname,'..')+'/';global.window=global;require(H+'src/engine.js');const E=window.HydraEngine;
const {solve,toPlacements}=require(H+'tools/layersolve.cjs');
const COL={A:'#19e5ff',B:'#b28aff',C:'#ffbd59'};
function rng(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}

function gen(spec,seed){const R=rng(seed*7919+13),ri=n=>Math.floor(R()*n);const {cols,rows,layers}=spec;
 const occ=new Set(),K=(x,y,z)=>(z*rows+y)*cols+x;const free=()=>{for(let t=0;t<200;t++){const x=ri(cols),y=ri(rows),z=ri(layers);if(!occ.has(K(x,y,z))){occ.add(K(x,y,z));return {x,y,z}}}return null};
 const inb=(o,d)=>{const nx=o.x+[0,1,0,-1][d],ny=o.y+[-1,0,1,0][d];return nx>=0&&ny>=0&&nx<cols&&ny<rows};
 const dirIn=o=>{const ds=[0,1,2,3].filter(d=>inb(o,d));return ds[ri(ds.length)]};
 const L={cols,rows,layers,sources:[],targets:[],walls:[],valves:[],checkpoints:[],tubes:[]};
 for(const id of spec.colors){const s=free(),t=free();L.sources.push({id,color:COL[id],...s,out:dirIn(s)});L.targets.push({id,color:COL[id],...t,entry:dirIn(t)})}
 for(let i=0;i<spec.tubes;i++){const a=free(),b=free();if(!a||!b)return null;if(Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.z-b.z)<(spec.minDist||3))return null;L.tubes.push({id:'R'+(i+1),a:{...a,dir:dirIn(a)},b:{...b,dir:dirIn(b)}})}
 const nw=Math.floor(cols*rows*layers*(spec.walls||0));for(let i=0;i<nw;i++){const w=free();if(w)L.walls.push(w)}
 // V2.53.0 (Kapitel 17 „Gegenstrom“): spec.splitters = Farben mit zweiter Senke, spec.crosses = Zahl der Kreuzungen; Zufallszahlen nur, wenn verlangt.
 if(spec.splitters)for(const id of spec.splitters){const t=free();if(!t)return null;L.targets.push({id,color:COL[id],...t,entry:dirIn(t)})}
 const big={straight:12,elbow:12,splitter:(spec.splitters||[]).length,cross:spec.crosses||0,shaft:spec.shafts?3:0};
 const r=solve({...L,inventory:big},400);if(!r.count)return null;
 const usesTube=sol=>{const res=E.simulateLayers({...L,inventory:big},toPlacements(L,sol,E.portsFor));if(!res.ok)return null;const u=new Set(res.routes.flatMap(rt=>rt.path.filter(q=>q.kind==='tube').map(q=>q.tube)));if(u.size!==spec.tubes-(spec.decoy||0))return null;const cs=sol.split(' ').map(e=>e.split(':')[1][0]);if(spec.crosses&&cs.filter(c=>c==='X').length!==spec.crosses)return null;if(spec.splitters&&cs.filter(c=>c==='P').length!==spec.splitters.length)return null;return res};
 const cand=r.sols.map(s=>({s,n:s.split(' ').length,res:usesTube(s)})).filter(c=>c.res).sort((a,b)=>a.n-b.n);if(!cand.length)return null;
 // Ziel: nicht die kürzeste (zu leicht), sondern eine mittlere Lösung
 const pick=cand[Math.min(cand.length-1,ri(Math.min(cand.length,4)))];
 const inv={straight:0,elbow:0,splitter:0,cross:0,shaft:0};for(const e of pick.s.split(' ')){const c=e.split(':')[1][0];if(c==='S')inv.straight++;else if(c==='E')inv.elbow++;else if(c==='H')inv.shaft+=.5;else if(c==='X')inv.cross++;else if(c==='P')inv.splitter++}
 // V2.51.0: Ventile und Messpunkte (Kapitel 15 „Schleusen“) auf dem Lösungsweg; Zufallszahlen nur, wenn die Spec sie verlangt (ältere Seeds bleiben gültig).
 // spec.valves / spec.checkpoints = Anzahl insgesamt; Ventil auf einer Geraden (festes Feld, Richtung = Flussrichtung), Messpunkt auf Gerade oder Bogen.
 if(spec.valves||spec.checkpoints){const steps=pick.res.routes.flatMap(rt=>rt.path.filter(q=>q.kind==='pipe').map(q=>({...q,id:rt.id})));const taken=new Set();
  for(const [key,n] of [['valves',spec.valves||0],['checkpoints',spec.checkpoints||0]])for(let i=0;i<n;i++){
   const cand=steps.filter(q=>!taken.has(q.index)&&(key==='valves'?q.type==='straight':q.type==='straight'||q.type==='elbow'));if(!cand.length)return null;
   const q=cand[ri(cand.length)];taken.add(q.index);const o={id:q.id,color:COL[q.id],x:q.x,y:q.y,z:q.z};
   if(key==='valves'){L.valves.push({...o,dir:q.exit});inv.straight--;pick.s=pick.s.split(' ').filter(e=>+e.split(':')[0]!==q.index).join(' ')}else L.checkpoints.push(o)}}
 const mine=new Set(pick.s.split(' ').map(e=>+e.split(':')[0]));
 let L2={...L,inventory:inv};
 const srt=x=>x.split(' ').sort().join(' ');
 for(let t=0;t<40;t++){const q=solve(L2,50);if(q.count===1)break;if(!q.count)return null;
  const other=q.sols.find(x=>srt(x)!==srt(pick.s));if(!other)break;const cells=other.split(' ').map(e=>+e.split(':')[0]).filter(k=>!mine.has(k));if(!cells.length)return null;
  const k=cells[ri(cells.length)],z=Math.floor(k/(cols*rows)),y=Math.floor(k%(cols*rows)/cols),x=k%cols;L2={...L2,walls:[...L2.walls,{x,y,z}]}}
 const q=solve(L2,5);if(q.count!==1||srt(q.sols[0])!==srt(pick.s))return null;pick.s=q.sols[0];
 // Ohne Rohrpost darf es keine Lösung geben (die Rohrpost ist Pflicht im Prototyp), außer spec.optional
 if(!spec.optional){const q0=solve({...L2,tubes:[]},2);if(q0.count)return null}
 const used=new Set(pick.res.routes.flatMap(rt=>rt.path.map(p=>Math.floor(p.index/(cols*rows)))));if(used.size<layers)return null;
 return {level:L2,solution:pick.s,nodes:q.nodes,pieces:pick.n}}
module.exports={gen};
function show(spec,seed){const g=gen(spec,seed);if(!g)return 'kein Level';const L=g.level,{cols,rows,layers}=L,K=(x,y,z)=>(z*rows+y)*cols+x;
 const res=E.simulateLayers(L,toPlacements(L,g.solution,E.portsFor));const cell=new Map();
 for(const rt of res.routes)for(const p of rt.path)if(p.kind==='pipe'||p.kind==='shaft'||p.kind==='shaft-exit')cell.set(p.index,(p.kind==='pipe'?rt.id.toLowerCase():rt.id==='A'?'^':'~')+' ');
 const mark=(o,t)=>cell.set(K(o.x,o.y,o.z),t);for(const w of L.walls)mark(w,'# ');for(const t of L.tubes){mark(t.a,t.id[1]+'NESW'[t.a.dir]);mark(t.b,t.id[1]+'NESW'[t.b.dir])}
 for(const s of L.sources)mark(s,'Q'+s.id);for(const t of L.targets)mark(t,'S'+t.id);
 const out=[];for(let y=0;y<rows;y++){const row=[];for(let z=0;z<layers;z++){let r='';for(let x=0;x<cols;x++)r+=(cell.get(K(x,y,z))||'. ')+' ';row.push(r)}out.push(row.join('  |  '))}
 return out.join('\n')+'\nRohrpost-Nutzung: '+res.routes.map(r=>r.id+':'+(r.path.filter(p=>p.kind==='tube').map(p=>p.tube).join(',')||'-')).join(' ')+'\nQuellen '+JSON.stringify(L.sources.map(s=>[s.id,s.x,s.y,s.z,'NESW'[s.out]]))}
function write(check){const src=JSON.parse(fs.readFileSync(H+'tools/story-src/rohrpost-proto.json','utf8'));
 const missions=src.missions.map(m=>{const g=gen(m.spec,m.spec.seed);if(!g)throw new Error('Rohrpost '+m.id+': Seed liefert kein Level');const {spec,...rest}=m;const L=g.level;
  const res=E.simulateLayers(L,toPlacements(L,g.solution,E.portsFor));if(!res.ok)throw new Error('Rohrpost '+m.id+': Engine lehnt die Lösung ab');
  return {...rest,cols:L.cols,rows:L.rows,layers:L.layers,sources:L.sources,targets:L.targets,walls:L.walls,tubes:L.tubes,inventory:L.inventory,nodes:g.nodes}});
 const txt=JSON.stringify({missions},null,1)+'\n',f=H+'levels/proto-rohrpost.json';
 if(check){const same=fs.existsSync(f)&&fs.readFileSync(f,'utf8')===txt;console.log((same?'OK ':'ABWEICHUNG ')+'proto-rohrpost.json');if(!same)process.exitCode=1}else{fs.writeFileSync(f,txt);console.log('geschrieben proto-rohrpost.json ('+missions.length+')')}}
module.exports.show=show;
if(require.main===module&&process.argv[2]==='show')console.log(show(JSON.parse(process.argv[3]),+process.argv[4]));
else if(require.main===module&&process.argv[2]==='write')write(process.argv.includes('--check'));
else if(require.main===module){const spec=JSON.parse(process.argv[2]);for(let s=+process.argv[3];s<=+process.argv[4];s++){try{const g=gen(spec,s);if(g)console.log(JSON.stringify({seed:s,nodes:g.nodes,pieces:g.pieces,inv:g.level.inventory,walls:g.level.walls.length}))}catch(e){console.log(s,e.message)}}console.log('ENDE')}
