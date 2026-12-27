// Feuer-Prototyp „Ausbrennen“ (seit V2.88.0, Akt VIII): Bretter mit Brenner und Stümpfen, genau eine Lösung über alle Wahlmöglichkeiten.
// Ein Leitungsbrett aus layergen bekommt das Feuer als zusätzliche Farbe F. Aus der Senke des Feuers wird ein Stumpf, dessen Sperrzone den Weg seiner
// eigenen Farbe berührt – ohne Ausbrennen ist dieser Weg verboten. Dazu kommen weitere Stümpfe, die stehen bleiben, den Rest erledigen Hindernisse.
// Suche:     node tools/firegen.cjs '<spec>' von bis
//   spec = Spec für layergen (colors ohne F), dazu stumps (Zahl der Stümpfe, die stehen bleiben), choice (so viele verschiedene Ziele hätte das Feuer
//   mindestens, wenn es keine Sperrzonen gäbe; Vorgabe 1), burn (Zahl der Stümpfe, die ausbrennen; über 1 teilt ein Splitter das Feuer; Vorgabe 1),
//   vertical:true (die Sperrzone eines ausgebrannten Stumpfs muss auf einer anderen Etage stören), maxWalls, budget (Obergrenze der Suchschritte je Prüfung)
// Lageplan:  node tools/firegen.cjs show '<spec>' seed
// Schreiben: node tools/firegen.cjs write   (tools/story-src/feuer-proto.json -> levels/proto-feuer.json; --check vergleicht)
const path=require('path'),fs=require('fs');const H=path.join(__dirname,'..')+'/';global.window=global;require(H+'src/engine.js');const E=window.HydraEngine;
const {solve,toPlacements}=require(H+'tools/layersolve.cjs'),{generate}=require(H+'tools/layergen.cjs'),{lageplan}=require(H+'tools/trafogen.cjs');
const COL={A:'#19e5ff',B:'#b28aff',C:'#ffbd59',F:'#ff4a2e'},ZERO={straight:0,elbow:0,splitter:0,merger:0,cross:0,shaft:0};
function rng(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
const burntOf=(L,sol)=>E.simulateLayers(L,toPlacements(L,sol,E.portsFor)).burnt.slice().sort((a,b)=>a-b);
// Anzahl verschiedener Ziele des Feuers, wenn die Sperrzonen nichts verböten (höchstens 200 Lösungen angesehen)
function targetsOf(L,lim){const X={...L,stumpZone:'wall'};return new Set(solve(X,200,lim).sols.map(s=>burntOf(L,s).join())).size}
// Dasselbe Brett ohne Feuer, mit allen Teilen: muss unlösbar sein
const cold=L=>({...L,sources:L.sources.filter(s=>!s.fire),walls:[...L.walls,...L.sources.filter(s=>s.fire)]});
function place(g,spec,seed){const R=rng(seed*48271+17),lim=spec.budget||200000,want=spec.burn||1,ends=g.level.targets.filter(t=>t.id==='F');if(ends.length!==want)return null;
 const L={cols:spec.cols,rows:spec.rows,layers:spec.layers,sources:g.level.sources.map(s=>s.id==='F'?{...s,color:COL.F,fire:true}:s),targets:g.level.targets.filter(t=>t.id!=='F'),walls:[],stumps:[],valves:[],checkpoints:[],inventory:{...ZERO,...g.level.inventory}};
 L.sources.sort((a,b)=>!!b.fire-!!a.fire);
 const {cols,rows,layers}=L,K=o=>(o.z*rows+o.y)*cols+o.x,shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const on={};for(const e of g.solution.split(' ')){const id=e.slice(-1);(on[id]=on[id]||new Set()).add(+e.split(':')[0])}for(const o of [...L.sources,...L.targets])(on[o.id]=on[o.id]||new Set()).add(K(o));
 const zone=(o,flat)=>[...E.stumpZones({cols,rows,layers,stumps:[{...o,id:'A'}]})].filter(([,z])=>!flat||z[0].dz===0).map(e=>e[0]),hit=(o,id,flat)=>zone(o,flat).some(k=>on[id].has(k)),src=(o,id)=>L.sources.some(s=>s.id===id&&zone(o).includes(K(s)));
 for(const t of ends){const o={x:t.x,y:t.y,z:t.z},ids=spec.colors.filter(id=>hit(o,id)&&!src(o,id)&&(!spec.vertical||!hit(o,id,true)));if(!ids.length)return null;const id=ids[Math.floor(R()*ids.length)];L.stumps.push({id,color:COL[id],...o})}
 const taken=new Set(L.stumps.map(K));for(const id in on)for(const k of on[id])taken.add(k);
 const free=[];for(let z=0;z<layers;z++)for(let y=0;y<rows;y++)for(let x=0;x<cols;x++)if(!taken.has(K({x,y,z})))free.push({x,y,z});
 const mine=new Set(g.solution.split(' ').map(e=>+e.split(':')[0])),srt=t=>t.split(' ').sort().join(' '),goal=srt(g.solution);
 // weitere Stümpfe: bevorzugt solche, deren Sperrzone andere Lösungen ausschließt
 if(spec.stumps){const q0=solve(L,150,lim);if(!q0.count)return null;let others=q0.sols.filter(t=>srt(t)!==goal).map(t=>t.split(' ').map(e=>[+e.split(':')[0],e.slice(-1)]));
  for(let n=0;n<spec.stumps;n++){let b=null;for(const o of free){if(L.stumps.some(s=>K(s)===K(o)))continue;const zo=zone(o),k0=K(o);for(const id of spec.colors){if(hit(o,id))continue;
     const v=(others.filter(p=>!p.some(e=>e[0]===k0)&&p.some(e=>e[1]===id&&zo.includes(e[0]))).length+.2)*(L.stumps.some(s=>s.id===id)?1:1.4)*(.5+R());if(!b||v>b.v)b={v,o,id,zo,k0}}}
   if(!b)return null;L.stumps.push({id:b.id,color:COL[b.id],...b.o});others=others.filter(p=>!p.some(e=>e[0]===b.k0||(e[1]===b.id&&b.zo.includes(e[0]))))}}
 const one=l=>{const q=solve(l,2,lim);return !q.cut&&q.count===1};
 for(let t=0;;t++){const q=solve(L,2,lim);if(q.cut||!q.count||t>12)return null;if(q.count===1)break;const o=q.sols.find(x=>srt(x)!==goal),fr=o.split(' ').map(e=>+e.split(':')[0]).filter(k=>!mine.has(k));if(!fr.length)return null;
  const k=fr[Math.floor(R()*fr.length)];L.walls.push({x:k%cols,y:Math.floor(k/cols)%rows,z:Math.floor(k/(cols*rows))})}
 for(const w of shuffle([...L.walls])){const walls=L.walls.filter(o=>o!==w);if(one({...L,walls}))L.walls=walls}
 if(spec.maxWalls!=null&&L.walls.length>spec.maxWalls)return null;
 // jeder stehengebliebene Stumpf braucht seine Sperrzone, ohne Feuer geht es nicht, und das Feuer hat genug andere Ziele
 for(let i=want;i<L.stumps.length;i++){const q=solve({...L,stumps:L.stumps.map((s,j)=>j===i?{...s,zone:'wall'}:s)},2,lim);if(q.cut||q.count<2)return null}
 const no=solve(cold(L),1,lim);if(no.cut||no.count)return null;const choice=targetsOf(L,lim);if(choice<(spec.choice||1))return null;
 const q=solve(L,3,lim);if(q.cut||q.count!==1)return null;const sim=E.simulateLayers(L,toPlacements(L,q.sols[0],E.portsFor));if(!sim.ok||sim.burnt.length!==want)return null;
 L.stumps.sort((a,b)=>K(a)-K(b));return {level:L,solution:q.sols[0],nodes:q.nodes,pieces:q.sols[0].split(' ').length,choice}}
function gen(spec,seed){const {stumps,choice,burn,vertical,maxWalls,budget,seed:_,...b}=spec;let g=null;
 g=generate({tries:3,...b,colors:[...spec.colors,'F'],genLimit:spec.genLimit||20000,seed});if(!g)return null;
 for(let k=0;k<4;k++){const r=place(g,spec,seed*100+k);if(r)return r}return null}
function show(spec,seed){const g=gen(spec,seed);return g?`${lageplan(g.level,g.solution)}\n${JSON.stringify(g.level.inventory)} Suchaufwand ${g.nodes}, mögliche Ziele ${g.choice}`:'kein Level'}
function write(check){const src=JSON.parse(fs.readFileSync(H+'tools/story-src/feuer-proto.json','utf8'));
 const missions=src.missions.map(m=>{const g=gen(m.spec,m.spec.seed);if(!g)throw new Error('Feuer '+m.id+': Seed liefert kein Level');const {spec,...rest}=m,L=g.level;
  return {...rest,cols:L.cols,rows:L.rows,layers:L.layers,sources:L.sources,targets:L.targets,walls:L.walls,stumps:L.stumps,valves:[],checkpoints:[],inventory:L.inventory,nodes:g.nodes}});
 const txt=JSON.stringify({missions},null,1)+'\n',f=H+'levels/proto-feuer.json';
 if(check){const same=fs.existsSync(f)&&fs.readFileSync(f,'utf8')===txt;console.log((same?'OK ':'ABWEICHUNG ')+'proto-feuer.json');if(!same)process.exitCode=1}else{fs.writeFileSync(f,txt);console.log('geschrieben proto-feuer.json ('+missions.length+')')}}
module.exports={gen,show,cold,targetsOf};
if(require.main===module){const [,,cmd,a,b]=process.argv;
 if(cmd==='show')console.log(show(JSON.parse(a),+b));else if(cmd==='write')write(process.argv.includes('--check'));
 else{const spec=JSON.parse(cmd);for(let s=+a;s<=+b;s++){const g=gen(spec,s);if(g)console.log(JSON.stringify({seed:s,nodes:g.nodes,pieces:g.pieces,choice:g.choice,inv:g.level.inventory,walls:g.level.walls.length}))}console.log('ENDE')}}
