// Sammler-Prototyp (seit V2.74.0, Akt VI): Bretter mit mehreren Quellen einer Farbe und Sammlern (merger), genau eine Lösung.
// Suche:     node tools/mergegen.cjs '<spec>' von bis
//   spec: {cols,rows,layers,net:[["A",2,1],["B",1,1]],raw:["A"],mergers,splitters,walls,shafts,budget}
//   net = je Farbe Zahl der Quellen und Senken; raw = je Eintrag eine Werksquelle und ein Umspanner dieser Farbe;
//   budget = Obergrenze der Suchschritte je Prüfung (gehört zur Spec, damit ein Seed wiederholbar bleibt).
//   {reverse:{…layergen-Spec mit splitters}} = Splitter-Brett aus layergen rückwärts gelesen: Quellen und Senken tauschen, Splitter werden
//   Sammler; mit only:["A"] nur bei diesen Farben, die anderen teilen weiter (seit V2.76.0). Ein Sammler ist genau die Umkehrung des Splitters, die Lösungszahl bleibt gleich. Für mehrere Etagen, wo die Zufallssuche versagt.
// Lageplan:  node tools/mergegen.cjs show '<spec>' seed
// Schreiben: node tools/mergegen.cjs write   (tools/story-src/sammler-proto.json -> levels/proto-sammler.json; --check vergleicht)
const path=require('path'),fs=require('fs');const H=path.join(__dirname,'..')+'/';global.window=global;require(H+'src/engine.js');const E=window.HydraEngine;
const {solve,toPlacements}=require(H+'tools/layersolve.cjs'),{generate}=require(H+'tools/layergen.cjs'),{lageplan}=require(H+'tools/trafogen.cjs');
const COL={A:'#19e5ff',B:'#b28aff',C:'#ffbd59',W:'#c8ff3d'},ZERO={straight:0,elbow:0,splitter:0,merger:0,cross:0,shaft:0};
function rng(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function finish(L,pick,lim){const r=solve(L,3,lim);if(r.cut||r.count!==1||r.sols[0]!==pick||!E.simulateLayers(L,toPlacements(L,pick,E.portsFor)).ok)return null;return {level:L,solution:pick,nodes:r.nodes,pieces:pick.split(' ').length}}
function reverse(spec,seed,lim){const r0=generate({...spec,seed}),g=r0&&r0.level;if(!g)return null;const pos=({x,y,z})=>({x,y,z}),i=g.inventory,only=o=>!spec.only||spec.only.includes(o.id);
 const S=[...g.targets.filter(only).map(t=>({id:t.id,color:t.color,...pos(t),out:t.entry})),...g.sources.filter(o=>!only(o))],T=[...g.sources.filter(only).map(s=>({id:s.id,color:s.color,...pos(s),entry:s.out})),...g.targets.filter(o=>!only(o))];
 const forks=spec.only?g.targets.filter(t=>!only(t)).length-g.sources.filter(o=>!only(o)).length:0; // Splitter, die Splitter bleiben
 const L={cols:spec.cols,rows:spec.rows,layers:spec.layers,sources:S,targets:T,walls:g.walls,trafos:[],valves:[],checkpoints:[],inventory:{...ZERO,straight:i.straight||0,elbow:i.elbow||0,shaft:i.shaft||0,splitter:forks,merger:(i.splitter||0)-forks}};
 L.sources.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);const r=solve(L,2,lim);return r.cut||r.count!==1?null:finish(L,r.sols[0],lim)}
function gen(spec,seed){const lim=spec.budget||60000;if(spec.reverse)return reverse(spec.reverse,seed,spec.budget||2e6);
 const R=rng(seed*7919+13),ri=n=>Math.floor(R()*n),{cols,rows,layers}=spec,N=cols*rows,occ=new Set(),pos=k=>({x:k%cols,y:Math.floor(k%N/cols),z:Math.floor(k/N)});
 const free=()=>{for(let t=0;t<200;t++){const k=ri(N*layers);if(!occ.has(k)){occ.add(k);return pos(k)}}return null};
 const dirs=o=>[0,1,2,3].filter(d=>{const x=o.x+[0,1,0,-1][d],y=o.y+[-1,0,1,0][d];return x>=0&&y>=0&&x<cols&&y<rows}),dir=o=>{const d=dirs(o);return d[ri(d.length)]};
 const L={cols,rows,layers,sources:[],targets:[],walls:[],trafos:[],valves:[],checkpoints:[]};
 for(const [id,q,t] of spec.net){for(let i=0;i<q;i++){const s=free();L.sources.push({id,color:COL[id],...s,out:dir(s)})}for(let i=0;i<t;i++){const s=free();L.targets.push({id,color:COL[id],...s,entry:dir(s)})}}
 for(const id of spec.raw||[]){const s=free();L.sources.push({id:'W',color:COL.W,...s,out:dir(s),raw:true});const o=free(),a=dir(o),b=dirs(o).filter(d=>d!==a);L.trafos.push({id,color:COL[id],...o,in:a,out:b[ri(b.length)]})}
 for(let i=0;i<Math.floor(N*layers*(spec.walls||0));i++)L.walls.push(free());
 const big={straight:12,elbow:12,splitter:spec.splitters||0,merger:spec.mergers||0,cross:0,shaft:spec.shafts?3:0},r=solve({...L,inventory:big},200,lim);if(!r.count)return null;
 const lay=s=>new Set(s.split(' ').map(e=>Math.floor(parseInt(e)/N))).size,num=(s,c)=>(s.match(new RegExp(':'+c,'g'))||[]).length;
 const cand=r.sols.filter(s=>s&&lay(s)===layers&&num(s,'M')===(spec.mergers||0)).map(s=>({s,n:s.split(' ').length})).sort((a,b)=>a.n-b.n);if(!cand.length)return null;
 const pick=cand[ri(Math.min(cand.length,4))].s,inv={...ZERO},T={S:'straight',E:'elbow',P:'splitter',M:'merger',H:'shaft'};
 for(const e of pick.split(' ')){const c=e.split(':')[1][0];inv[T[c]]+=c==='H'?.5:1}
 const mine=new Set(pick.split(' ').map(e=>parseInt(e)));let L2={...L,inventory:inv},q;
 for(let t=0;t<40;t++){q=solve(L2,50,lim);if(q.cut)return null;if(q.count===1)break;const o=q.sols.find(s=>s!==pick);if(!o)return null;const c=o.split(' ').map(e=>parseInt(e)).filter(k=>!mine.has(k));if(!c.length)return null;L2={...L2,walls:[...L2.walls,pos(c[ri(c.length)])]}}
 return finish(L2,pick,lim)}
function show(spec,seed){const g=gen(spec,seed);return g?`${lageplan(g.level,g.solution)}\n${JSON.stringify(g.level.inventory)} Suchaufwand ${g.nodes}`:'kein Level'}
function write(check){const src=JSON.parse(fs.readFileSync(H+'tools/story-src/sammler-proto.json','utf8'));
 const missions=src.missions.map(m=>{const g=gen(m.spec,m.spec.seed);if(!g)throw new Error('Sammler '+m.id+': Seed liefert kein Level');const {spec,...rest}=m,L=g.level;
  return {...rest,cols:L.cols,rows:L.rows,layers:L.layers,sources:L.sources,targets:L.targets,walls:L.walls,trafos:L.trafos,valves:L.valves,checkpoints:L.checkpoints,inventory:L.inventory,nodes:g.nodes}});
 const txt=JSON.stringify({missions},null,1)+'\n',f=H+'levels/proto-sammler.json';
 if(check){const same=fs.existsSync(f)&&fs.readFileSync(f,'utf8')===txt;console.log((same?'OK ':'ABWEICHUNG ')+'proto-sammler.json');if(!same)process.exitCode=1}else{fs.writeFileSync(f,txt);console.log('geschrieben proto-sammler.json ('+missions.length+')')}}
module.exports={gen,show};
if(require.main===module){const [,,cmd,a,b]=process.argv;
 if(cmd==='show')console.log(show(JSON.parse(a),+b));else if(cmd==='write')write(process.argv.includes('--check'));
 else{const spec=JSON.parse(cmd);for(let s=+a;s<=+b;s++){const g=gen(spec,s);if(g)console.log(JSON.stringify({seed:s,nodes:g.nodes,pieces:g.pieces,inv:g.level.inventory,walls:g.level.walls.length}))}console.log('ENDE')}}
