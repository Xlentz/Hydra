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
const {solve,toPlacements}=require(H+'tools/layersolve.cjs'),{generate}=require(H+'tools/layergen.cjs'),{lageplan}=require(H+'tools/trafogen.cjs'),{graftTubes}=require(H+'tools/graft.cjs');
const COL={A:'#19e5ff',B:'#b28aff',C:'#ffbd59',W:'#c8ff3d'},ZERO={straight:0,elbow:0,splitter:0,merger:0,cross:0,shaft:0};
function rng(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function finish(L,pick,lim){const r=solve(L,3,lim);if(r.cut||r.count!==1||r.sols[0]!==pick||!E.simulateLayers(L,toPlacements(L,pick,E.portsFor)).ok)return null;return {level:L,solution:pick,nodes:r.nodes,pieces:pick.split(' ').length}}
function reverse(spec,seed,lim){const r0=generate({...spec,seed}),g=r0&&r0.level;if(!g)return null;const pos=({x,y,z})=>({x,y,z}),i=g.inventory,only=o=>!spec.only||spec.only.includes(o.id);
 const S=[...g.targets.filter(only).map(t=>({id:t.id,color:t.color,...pos(t),out:t.entry})),...g.sources.filter(o=>!only(o))],T=[...g.sources.filter(only).map(s=>({id:s.id,color:s.color,...pos(s),entry:s.out})),...g.targets.filter(o=>!only(o))];
 const forks=spec.only?g.targets.filter(t=>!only(t)).length-g.sources.filter(o=>!only(o)).length:0; // Splitter, die Splitter bleiben
 const L={cols:spec.cols,rows:spec.rows,layers:spec.layers,sources:S,targets:T,walls:g.walls,trafos:[],valves:[],checkpoints:[],inventory:{...ZERO,straight:i.straight||0,elbow:i.elbow||0,shaft:i.shaft||0,splitter:forks,merger:(i.splitter||0)-forks}};
 L.sources.sort((a,b)=>a.id<b.id?-1:a.id>b.id?1:0);const r=solve(L,2,lim);return r.cut||r.count!==1?null:finish(L,r.sols[0],lim)}
// V2.79.0 (Kapitel 35): fertiges Sammler-Brett weiterbauen. Reihenfolge und Zufall hängen nur von Spec und Seed ab.
//   mix:{"A":1}  Eine der Cyan-Quellen wird zur Werksquelle, ein Rohr vor ihrem Sammler zum Umspanner: Stadt- und Werksstrom in einer Farbe.
//   mix:{"A":2}  Alle Cyan-Quellen (hier zwei) werden Werksquellen, der Umspanner sitzt hinter dem letzten Sammler.
//   mix:{"*":1} wie mix:{"A":1}, aber für die Farbe, die gesammelt wird (bei reverse ist das je Seed Cyan oder Violett)
//   decoys = Täuschungs-Umspanner, posts/tubeDecoys = Rohrposten wie in tools/graft.cjs ("W" = Leitung einer Werksquelle)
function mix(g,spec,seed,lim){const R=rng(seed*104729+7),ri=n=>Math.floor(R()*n),L={...g.level,sources:g.level.sources.map(o=>({...o})),walls:[...g.level.walls],trafos:[...(g.level.trafos||[])]};
 const {cols,rows}=L,N=cols*rows,idx=o=>(o.z*rows+o.y)*cols+o.x,map=toPlacements(g.level,g.solution,E.portsFor),res=E.simulateLayers(g.level,map);if(!res.ok)return null;
 const plain=q=>q.kind==='pipe'&&(q.type==='straight'||q.type==='elbow');
 for(const [key,n] of Object.entries(spec.mix)){const id=key==='*'?['A','B','C'].find(c=>L.sources.filter(o=>o.id===c&&!o.raw).length>1):key,own=L.sources.map((s,i)=>i).filter(i=>L.sources[i].id===id&&!L.sources[i].raw),jobs=[];if(own.length<n)return null;
  if(n===own.length){const rt=res.routes[own.find(i=>res.routes[i].path.some(q=>q.kind==='target'))],p=rt.path,a=p.map(q=>q.type).lastIndexOf('merger'),b=p.findIndex(q=>q.type==='splitter');if(b>=0&&b<a)return null;jobs.push(p.slice(a+1,b<0?undefined:b).filter(plain));for(const i of own)Object.assign(L.sources[i],{id:'W',color:COL.W,raw:true})}
  else for(let k=0;k<n;k++){const i=own.splice(ri(own.length),1)[0],p=res.routes[i].path,m=p.findIndex(q=>q.type==='merger'||q.type==='splitter');jobs.push(p.slice(0,m<0?undefined:m).filter(plain).slice(1));Object.assign(L.sources[i],{id:'W',color:COL.W,raw:true})}
  for(const c of jobs){if(!c.length)return null;const q=c[ri(c.length)];map.delete(q.index);L.trafos.push({id,color:COL[id],x:q.x,y:q.y,z:q.z,in:q.entry,out:q.exit})}}
 const free=()=>{const b=new Set([...L.walls,...L.sources,...L.targets,...L.trafos].map(idx).concat([...map.keys()])),o=[];for(let k=0;k<N*L.layers;k++)if(!b.has(k))o.push({x:k%cols,y:Math.floor(k%N/cols),z:Math.floor(k/N)});return o};
 const dirs=o=>[0,1,2,3].filter(d=>{const x=o.x+[0,1,0,-1][d],y=o.y+[-1,0,1,0][d];return x>=0&&y>=0&&x<cols&&y<rows});
 for(let k=0;k<(spec.decoys||0);k++){const f=free(),t=L.trafos[ri(L.trafos.length)];if(!f.length)return null;const o=f[ri(f.length)],d=dirs(o),a=d.splice(ri(d.length),1)[0];L.trafos.push({id:t.id,color:t.color,...o,in:a,out:d[ri(d.length)]})}
 const inv={...ZERO};for(const p of map.values())inv[p.type]+=p.type==='shaft'?.5:1;L.inventory=inv;if(!E.simulateLayers(L,map).ok)return null;
 const order=free().map(f=>[R(),f]).sort((a,b)=>a[0]-b[0]).map(a=>a[1]);let q=solve(L,2,lim);while(q.count>1&&!q.cut&&order.length){L.walls.push(order.pop());q=solve(L,2,lim)}if(q.cut||q.count!==1)return null;
 for(let i=L.walls.length-1;i>=0;i--){const w=L.walls.splice(i,1)[0],t=solve(L,2,lim);if(t.cut||t.count!==1)L.walls.splice(i,0,w)}
 const r=solve(L,2);return {level:L,solution:r.sols[0],nodes:r.nodes,pieces:map.size}}
function gen(spec,seed){let g=base(spec,seed);if(!g||!(spec.mix||spec.posts))return g;const lim=spec.budget||60000;
 if(spec.mix)g=mix(g,spec,seed,lim);
 if(g&&spec.posts){const r=graftTubes(g,{...spec,seed,trafo:true,budget:lim});g=r&&r.count===1?{...r,pieces:r.solution.split(' ').length}:null}
 if(!g)return null;const L=g.level,N=L.cols*L.rows,res=E.simulateLayers(L,toPlacements(L,g.solution,E.portsFor));
 if(!res.ok||new Set(res.routes.flatMap(x=>x.path.map(q=>Math.floor(q.index/N)))).size<L.layers)return null;
 return {...g,tubeUse:res.routes.map(x=>x.id+':'+([...new Set(x.path.filter(q=>q.kind==='tube').map(q=>q.tube))].join('+')||'-')).join(' ')}}
function base(spec,seed){const lim=spec.budget||60000;if(spec.reverse)return reverse(spec.reverse,seed,spec.budget||2e6);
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
 else{const spec=JSON.parse(cmd);for(let s=+a;s<=+b;s++){const g=gen(spec,s);if(g)console.log(JSON.stringify({seed:s,nodes:g.nodes,pieces:g.pieces,inv:g.level.inventory,walls:g.level.walls.length,...(g.tubeUse?{tubes:g.tubeUse}:{})}))}console.log('ENDE')}}
