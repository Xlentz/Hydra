// Stumpf-Prototyp (seit V2.81.0, Akt VII): Bretter mit farbigen Stümpfen, genau eine Lösung.
// Ein fertiges Brett (layergen, tubegen, mergegen oder trafogen) verliert seine Hindernisse. Von den vielen Lösungen, die es dann gibt, bleibt nur
// die gewünschte: zuerst durch Stümpfe, deren Sperrzone andere Lösungen ausschließt, den Rest erledigen Hindernisse.
// Wirkungslose Stümpfe werden aussortiert: Jeder Stumpf muss seine Sperrzone brauchen (als bloße Wand gäbe es weitere Lösungen).
// Suche:     node tools/stumpgen.cjs '<spec>' von bis
//   spec = Spec des Grundbretts, dazu stumps (Anzahl), vertical:true (mindestens eine Sperrzone muss über Etagen hinweg wirken),
//   cross:true (eine andere Farbe führt durch die Sperrzone eines Stumpfs), budget (Obergrenze der Suchschritte je Prüfung), maxWalls
// Lageplan:  node tools/stumpgen.cjs show '<spec>' seed
// Schreiben: node tools/stumpgen.cjs write   (tools/story-src/stumpf-proto.json -> levels/proto-stumpf.json; --check vergleicht)
const path=require('path'),fs=require('fs');const H=path.join(__dirname,'..')+'/';global.window=global;require(H+'src/engine.js');const E=window.HydraEngine;
const {solve,toPlacements}=require(H+'tools/layersolve.cjs'),{generate}=require(H+'tools/layergen.cjs'),{lageplan}=require(H+'tools/trafogen.cjs');
const COL={A:'#19e5ff',B:'#b28aff',C:'#ffbd59',W:'#c8ff3d'},ZERO={straight:0,elbow:0,splitter:0,merger:0,cross:0,shaft:0};
function rng(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function base(spec,seed){const {stumps,vertical,cross,maxWalls,tries2,seed:_,...b}=spec;
 if(b.tubes)return require(H+'tools/tubegen.cjs').gen(b,seed);
 if(b.raw)return require(H+'tools/trafogen.cjs').gen(b,seed);
 if(b.mergers||b.reverse)return require(H+'tools/mergegen.cjs').gen(b,seed);
 if(b.trafo||b.posts)return require(H+'tools/graft.cjs').graft({tries:3,...b,genLimit:b.genLimit||b.budget,seed}); // V2.86.0: Umspanner und Rohrpost auf einem Leitungsbrett
 const g=generate({tries:3,...b,genLimit:b.genLimit||b.budget,seed});return g&&{level:g.level,solution:g.solution}}
// Stümpfe in ein eindeutiges Brett setzen; null, wenn es mit diesem Zufall nicht gelingt
function addStumps(level,solution,spec,seed){const R=rng(seed*48271+11),lim=spec.budget||Infinity,L={...level,inventory:{...ZERO,...level.inventory},walls:[...level.walls],stumps:[]};
 const {cols,rows,layers}=L,K=o=>(o.z*rows+o.y)*cols+o.x,shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const res=E.simulateLayers(L,toPlacements(L,solution,E.portsFor));if(!res.ok)return null;
 const on={};res.routes.forEach((r,ri)=>r.path.forEach(q=>{const add=id=>(on[id]=on[id]||new Set()).add(q.index);add(q.id||r.id);if(q.kind==='trafo')add('W')}));for(const o of L.sources)on[o.id].add(K(o)); // auch die Quelle liegt nie in der eigenen Sperrzone
 // Felder je Strom, Umspanner zählen für beide
 const taken=new Set([...L.sources,...L.targets,...(L.valves||[]),...(L.checkpoints||[]),...(L.trafos||[]),...(L.tubes||[]).flatMap(t=>[t.a,t.b])].map(K));for(const id in on)for(const k of on[id])taken.add(k);
 const cells=[];for(let z=0;z<layers;z++)for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(!taken.has(K({x,y,z})))cells.push({x,y,z});
 const zone=o=>[...E.stumpZones({cols,rows,layers,stumps:[{...o,id:'A'}]}).keys()],ids=Object.keys(on),used=new Set();
 const parse=t=>t.split(' ').map(e=>[+e.split(':')[0],e.slice(-1)]); // Feld und Farbe je Bauteil einer Lösung (letztes Zeichen; Kreuzungen tragen zwei Farben und zählen hier nicht)
 const srt=t=>t.split(' ').sort().join(' '),want=srt(solution),q0=solve({...L,walls:[]},150,lim);if(q0.count<2)return null; // ohne Hindernisse schon eindeutig: Stümpfe wären wirkungslos
 L.walls=[];let others=q0.sols.filter(t=>srt(t)!==want).map(parse);
 for(let n=0;n<spec.stumps;n++){const list=[];for(const c of cells){if(L.stumps.some(o=>K(o)===K(c)))continue;const near=zone(c),kc=K(c);for(const id of ids){if(near.some(k=>on[id].has(k)))continue;
    const byZone=others.filter(o=>!o.some(e=>e[0]===kc)&&o.some(e=>e[1]===id&&near.includes(e[0]))).length;if(byZone)list.push({c,id,near,kc,score:byZone*(used.has(id)?1:1.5)*(.6+.8*R())})}}
  if(!list.length)return null;const b=list.reduce((m,o)=>o.score>m.score?o:m);used.add(b.id);L.stumps.push({id:b.id,color:COL[b.id],...b.c});others=others.filter(o=>!o.some(e=>e[0]===b.kc||(e[1]===b.id&&b.near.includes(e[0]))))}
 const one=l=>{const q=solve(l,2,lim);return !q.cut&&q.count===1},mine=new Set(solution.split(' ').map(e=>+e.split(':')[0]));
 for(let t=0;;t++){const q=solve(L,2,lim);if(q.cut||!q.count||t>12)return null;if(q.count===1)break;const o=q.sols.find(x=>srt(x)!==want),free=o.split(' ').map(e=>+e.split(':')[0]).filter(k=>!mine.has(k));if(!free.length)return null;
  const k=free[Math.floor(R()*free.length)];L.walls.push({x:k%cols,y:Math.floor(k/cols)%rows,z:Math.floor(k/(cols*rows))})}
 for(const w of shuffle([...L.walls])){const walls=L.walls.filter(o=>o!==w);if(one({...L,walls}))L.walls=walls}
 if(spec.maxWalls!=null&&L.walls.length>spec.maxWalls)return null;
 for(let i=0;i<L.stumps.length;i++){const q=solve({...L,stumps:L.stumps.map((s,j)=>j===i?{...s,zone:'wall'}:s)},2,lim);if(q.cut||q.count<2)return null}
 if(spec.vertical){const q=solve({...L,stumpZone:'flat'},2,lim);if(q.cut||q.count<2)return null}
 if(spec.cross&&!L.stumps.some(s=>zone(s).some(k=>ids.some(id=>id!==s.id&&on[id].has(k)))))return null;
 const q=solve(L,3,lim),traps=solve({...L,stumpZone:'wall'},50,lim);if(q.cut||q.count!==1||!E.simulateLayers(L,toPlacements(L,q.sols[0],E.portsFor)).ok)return null;
 L.stumps.sort((a,b)=>K(a)-K(b));return {level:L,solution:q.sols[0],nodes:q.nodes,pieces:q.sols[0].split(' ').length,traps:traps.count-1}}
// Je Grundbrett bis zu spec.tries2 Anordnungen (Vorgabe 4); das Grundbrett ist der teure Teil
function gen(spec,seed){let g=null;try{g=base(spec,seed)}catch(e){if(!(e instanceof TypeError))throw e} // tubegen: Quelle direkt vor der Senke, leere Lösung
 if(!g||!g.solution)return null;for(let k=0;k<(spec.tries2||4);k++){const r=addStumps(g.level,g.solution,spec,seed*100+k);if(r)return r}return null}
function show(spec,seed){const g=gen(spec,seed);return g?`${lageplan(g.level,g.solution)}\n${JSON.stringify(g.level.inventory)} Suchaufwand ${g.nodes}, Schein-Lösungen ${g.traps}`:'kein Level'}
function write(check){const src=JSON.parse(fs.readFileSync(H+'tools/story-src/stumpf-proto.json','utf8'));
 const missions=src.missions.map(m=>{const g=gen(m.spec,m.spec.seed);if(!g)throw new Error('Stumpf '+m.id+': Seed liefert kein Level');const {spec,...rest}=m,L=g.level;
  return {...rest,cols:L.cols,rows:L.rows,layers:L.layers,sources:L.sources,targets:L.targets,walls:L.walls,stumps:L.stumps,...(L.tubes&&L.tubes.length?{tubes:L.tubes}:{}),...(L.trafos&&L.trafos.length?{trafos:L.trafos}:{}),valves:L.valves||[],checkpoints:L.checkpoints||[],inventory:L.inventory,nodes:g.nodes}});
 const txt=JSON.stringify({missions},null,1)+'\n',f=H+'levels/proto-stumpf.json';
 if(check){const same=fs.existsSync(f)&&fs.readFileSync(f,'utf8')===txt;console.log((same?'OK ':'ABWEICHUNG ')+'proto-stumpf.json');if(!same)process.exitCode=1}else{fs.writeFileSync(f,txt);console.log('geschrieben proto-stumpf.json ('+missions.length+')')}}
module.exports={gen,addStumps,show};
if(require.main===module){const [,,cmd,a,b]=process.argv;
 if(cmd==='show')console.log(show(JSON.parse(a),+b));else if(cmd==='write')write(process.argv.includes('--check'));
 else{const spec=JSON.parse(cmd);for(let s=+a;s<=+b;s++){const g=gen(spec,s);if(g)console.log(JSON.stringify({seed:s,nodes:g.nodes,pieces:g.pieces,traps:g.traps,inv:g.level.inventory,walls:g.level.walls.length}))}console.log('ENDE')}}
