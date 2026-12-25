// Umspanner-Prototyp (seit V2.67.0, Akt V): zufällige Bretter mit Werksquellen und Umspannern, genau eine Lösung.
// Suche:     node tools/trafogen.cjs '<spec>' von bis
//   spec: {cols,rows,layers,net:["B"],raw:[["A"],["B","C"]],decoy,walls,shafts,marks:[["checkpoint","W"],["valve","A"]]}
//   net = Farben mit normaler Quelle; raw = je Werksquelle die Zielfarben (zwei Farben = Splitter vor den Umspannern);
//   decoy = Zahl überzähliger Umspanner; marks = Messpunkte und Ventile auf dem Lösungsweg, W = vor dem Umspanner.
// Lageplan:  node tools/trafogen.cjs show '<spec>' seed
// Schreiben: node tools/trafogen.cjs write   (tools/story-src/umspanner-proto.json -> levels/proto-umspanner.json; --check vergleicht)
const path=require('path'),fs=require('fs');const H=path.join(__dirname,'..')+'/';global.window=global;require(H+'src/engine.js');const E=window.HydraEngine;
const {solve,toPlacements}=require(H+'tools/layersolve.cjs');
const COL={A:'#19e5ff',B:'#b28aff',C:'#ffbd59',W:'#c8ff3d'};
function rng(s){return()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function gen(spec,seed){const R=rng(seed*7919+13),ri=n=>Math.floor(R()*n),{cols,rows,layers}=spec,N=cols*rows,occ=new Set(),K=(x,y,z)=>(z*rows+y)*cols+x,pos=k=>({x:k%cols,y:Math.floor(k%N/cols),z:Math.floor(k/N)});
 const free=()=>{for(let t=0;t<200;t++){const k=ri(N*layers);if(!occ.has(k)){occ.add(k);return pos(k)}}return null};
 const dirs=o=>[0,1,2,3].filter(d=>{const x=o.x+[0,1,0,-1][d],y=o.y+[-1,0,1,0][d];return x>=0&&y>=0&&x<cols&&y<rows}),dir=o=>{const d=dirs(o);return d[ri(d.length)]};
 const L={cols,rows,layers,sources:[],targets:[],walls:[],trafos:[],valves:[],checkpoints:[]},ids=spec.raw.flat();
 if(ids.some(i=>spec.net.includes(i)))throw new Error('Eine Farbe kommt entweder aus einer Quelle oder aus einem Umspanner.');
 const src=(id,x)=>{const s=free();L.sources.push({id,color:COL[id],...s,out:dir(s),...x})},tgt=id=>{const t=free();L.targets.push({id,color:COL[id],...t,entry:dir(t)})};
 const tr=id=>{const o=free(),a=dir(o),b=dirs(o).filter(d=>d!==a);L.trafos.push({id,color:COL[id],...o,in:a,out:b[ri(b.length)]})};
 for(const id of spec.net){src(id);tgt(id)}
 for(const c of spec.raw){src('W',{raw:true});for(const id of c){tr(id);tgt(id)}}
 for(let i=0;i<(spec.decoy||0);i++)tr(ids[ri(ids.length)]);
 for(let i=0;i<Math.floor(N*layers*(spec.walls||0));i++)L.walls.push(free());
 const big={straight:12,elbow:12,splitter:spec.raw.reduce((n,c)=>n+c.length-1,0),cross:0,shaft:spec.shafts?3:0};
 const lim=spec.budget||Infinity; // V2.71.0: Seeds mit zu langer Suche überspringen (gehört zur Spec, damit das Brett wiederholbar bleibt)
 const r=solve({...L,inventory:big},300,lim);if(!r.count)return null;
 const lay=s=>new Set(s.split(' ').map(e=>Math.floor(+e.split(':')[0]/N))).size;
 const cand=r.sols.filter(s=>s&&lay(s)===layers).map(s=>({s,n:s.split(' ').length})).sort((a,b)=>a.n-b.n);if(!cand.length)return null;
 const pick=cand[ri(Math.min(cand.length,4))],inv={straight:0,elbow:0,splitter:0,cross:0,shaft:0};
 for(const e of pick.s.split(' ')){const c=e.split(':')[1][0];if(c==='S')inv.straight++;else if(c==='E')inv.elbow++;else if(c==='H')inv.shaft+=.5;else if(c==='P')inv.splitter++}
 if(spec.marks){const steps=E.simulateLayers({...L,inventory:big},toPlacements(L,pick.s,E.portsFor)).routes.flatMap(rt=>rt.path.filter(q=>q.kind==='pipe').map(q=>({id:rt.id,...q}))),taken=new Set();
  for(const [kind,id] of spec.marks){const c=steps.filter(q=>q.id===id&&!taken.has(q.index)&&(q.type==='straight'||(kind==='checkpoint'&&q.type==='elbow')));if(!c.length)return null;
   const q=c[ri(c.length)];taken.add(q.index);const o={id,color:COL[id],x:q.x,y:q.y,z:q.z};
   if(kind==='valve'){L.valves.push({...o,dir:q.exit});inv.straight--;pick.s=pick.s.split(' ').filter(e=>+e.split(':')[0]!==q.index).join(' ')}else L.checkpoints.push(o)}}
 const mine=new Set(pick.s.split(' ').map(e=>+e.split(':')[0]));let L2={...L,inventory:inv},q=null;
 for(let t=0;t<40;t++){q=solve(L2,50,lim);if(q.cut)return null;if(q.count===1)break;const o=q.sols.find(s=>s!==pick.s);if(!o)return null;const c=o.split(' ').map(e=>+e.split(':')[0]).filter(k=>!mine.has(k));if(!c.length)return null;L2={...L2,walls:[...L2.walls,pos(c[ri(c.length)])]}}
 if(!q||q.count!==1||q.sols[0]!==pick.s)return null;
 const re=solve(L2,3,lim);if(re.cut||re.count!==1||!E.simulateLayers(L2,toPlacements(L2,pick.s,E.portsFor)).ok)return null;
 return {level:L2,solution:pick.s,nodes:re.nodes,pieces:pick.n}}
function lageplan(L,solution){const {cols,rows,layers}=L,K=(x,y,z)=>(z*rows+y)*cols+x,m=toPlacements(L,solution,E.portsFor),cell=new Map(),D='NOSW';
 for(const rt of E.simulateLayers(L,m).routes)for(const p of rt.path)if(p.kind==='pipe'||p.kind.startsWith('shaft'))cell.set(p.index,(p.id||rt.id).toLowerCase()+(p.kind==='pipe'?({straight:'-',elbow:'+',splitter:'Y',merger:'M',valve:'>'})[p.type]:p.kind==='shaft'?'^'+D[p.entry]:'v'+D[p.exit]));
 const mark=(o,t)=>cell.set(K(o.x,o.y,o.z),t);for(const w of L.walls)mark(w,'##');for(const o of L.stumps||[])mark(o,'x'+o.id+'x');for(const t of L.trafos||[])mark(t,D[t.in]+t.id.toLowerCase()+D[t.out]);for(const s of L.sources)mark(s,'Q'+s.id+D[s.out]);for(const t of L.targets)mark(t,'S'+t.id+D[t.entry]);
 for(const c of L.checkpoints||[])mark(c,'<'+(cell.get(K(c.x,c.y,c.z))||c.id)+'>');
 const out=[];for(let y=0;y<rows;y++){const row=[];for(let z=0;z<layers;z++){let r='';for(let x=0;x<cols;x++)r+=(cell.get(K(x,y,z))||'.').padEnd(5);row.push(r)}out.push(row.join(' | '))}return out.join('\n')}
function show(spec,seed){const g=gen(spec,seed);return g?`${lageplan(g.level,g.solution)}\n${JSON.stringify(g.level.inventory)} Suchaufwand ${g.nodes}`:'kein Level'}
function write(check){const src=JSON.parse(fs.readFileSync(H+'tools/story-src/umspanner-proto.json','utf8'));
 const missions=src.missions.map(m=>{const g=gen(m.spec,m.spec.seed);if(!g)throw new Error('Umspanner '+m.id+': Seed liefert kein Level');const {spec,...rest}=m,L=g.level;
  return {...rest,cols:L.cols,rows:L.rows,layers:L.layers,sources:L.sources,targets:L.targets,walls:L.walls,trafos:L.trafos,valves:L.valves,checkpoints:L.checkpoints,inventory:L.inventory,nodes:g.nodes}});
 const txt=JSON.stringify({missions},null,1)+'\n',f=H+'levels/proto-umspanner.json';
 if(check){const same=fs.existsSync(f)&&fs.readFileSync(f,'utf8')===txt;console.log((same?'OK ':'ABWEICHUNG ')+'proto-umspanner.json');if(!same)process.exitCode=1}else{fs.writeFileSync(f,txt);console.log('geschrieben proto-umspanner.json ('+missions.length+')')}}
module.exports={gen,show,lageplan};
if(require.main===module){const [,,cmd,a,b]=process.argv;
 if(cmd==='show')console.log(show(JSON.parse(a),+b));else if(cmd==='write')write(process.argv.includes('--check'));
 else{const spec=JSON.parse(cmd);for(let s=+a;s<=+b;s++){const g=gen(spec,s);if(g)console.log(JSON.stringify({seed:s,nodes:g.nodes,pieces:g.pieces,inv:g.level.inventory,walls:g.level.walls.length}))}console.log('ENDE')}}
