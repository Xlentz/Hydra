// V2.41.2: Darstellungsprüfung aller Story-Missionen im Browser (390 × 844): jede Etage und die 3D-Ansicht.
// Prüft je Feld Farbe/Symbol von Quellen, Senken, Messpunkten, Ventilen, Wänden, festen Teilen und altem Netz,
// Feldgröße ≥ 44 px, kein Scrollen, Etagen-Tasten, Bauteil-Beschriftungen und (seit V2.51.0) Ziel-Anzeige nicht abgeschnitten, 3D-Zeichnung vorhanden, Etagen-Namen dort (seit V2.67.0) nicht abgeschnitten.
// Aufruf: node tools/story-audit.cjs [Ordner für Screenshots]   (ohne Ordner: keine Screenshots)
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const O=process.argv[2]||null;if(O)fs.mkdirSync(O,{recursive:true});const shot=async f=>{if(O)await pg.screenshot({path:path.join(O,f)})};
const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:1});await ctx.addInitScript('window.HYDRA_NO_INTRO=true');const pg=await ctx.newPage();
const errs=[];pg.on('pageerror',e=>errs.push(e.message));const R='file://'+path.join(__dirname,'..','index.html');
await pg.goto(R);await pg.waitForSelector('.home-screen');
const nCh=await pg.evaluate(()=>HydraStory.length);const issues=[];
const [si,sn]=(process.env.AUDIT_SHARD||'0/1').split('/').map(Number); // V2.58.0: AUDIT_SHARD=0/3 … 2/3 teilt die Prüfung auf parallele Läufe auf
for(let ci=0;ci<nCh;ci++){if(ci%sn!==si)continue;const ms=await pg.evaluate(ci=>HydraStory[ci].missions.length,ci);
 for(let mi=0;mi<ms;mi++){
  await pg.evaluate(([ci,mi])=>{const done={};HydraStory.forEach((c,i)=>c.missions.forEach((m,j)=>{if(i<ci||(i===ci&&j<mi))done[m.id]=1}));
   localStorage.setItem('hydra-logic-v2-save',JSON.stringify({version:2,xp:0,levels:{},settings:{},story:{done,choices:{hl7:'restart'},hint:{layers:1,radio:1}}}))},[ci,mi]);
  await pg.goto(R+'?story');await pg.waitForSelector('.story-chapter');
  const sel=`[data-story="${ci}:${mi}"]`;
  const act=await pg.evaluate(ci=>HydraStory[ci].act||1,ci);
  if(!await pg.$(sel)||await pg.$eval(sel,e=>e.disabled)){const t=await pg.$(`.story-act[data-act="${act}"]`);if(t){await t.click();await pg.waitForTimeout(150)}}
  const id=await pg.evaluate(([ci,mi])=>HydraStory[ci].missions[mi].id,[ci,mi]);
  if(!await pg.$(sel)||await pg.$eval(sel,e=>e.disabled)){issues.push(id+': Mission nicht öffenbar');continue}
  await pg.click(sel);await pg.waitForSelector('#modalBackdrop.show');await pg.click('#modalBackdrop [data-modal-close]');await pg.waitForTimeout(250);
  const msg=await pg.evaluate(()=>{const f=document.querySelector('#gameFeedback');return f&&f.scrollHeight>f.clientHeight+1?f.textContent:''});if(msg)issues.push(id+': Aufgabe in der Meldungszeile abgeschnitten: '+msg); // V2.70.0
  const L=await pg.evaluate(([ci,mi])=>{const m=HydraStory[ci].missions[mi],d=m.level||m;if(!m.phases)return d;const has=o=>HydraEngine.phaseHas(m,0,o);return {...d,sources:d.sources.filter(has),targets:d.targets.filter(has)}},[ci,mi]); // V2.56.0: Phasen-Missionen zeigen zu Beginn nur die Quellen der ersten Phase
  const layers=L.layers||1;
  for(let z=layers-1;z>=0;z--){
   if(layers>1){await pg.click(`#layerTabs [data-layer="${z}"]`);await pg.waitForTimeout(200)}
   await shot(`${String(ci+1)}-${String(mi+1).padStart(2,'0')}-${id}-e${z+1}.png`);
   const r=await pg.evaluate(([L,z])=>{const out=[];const N=L.cols*L.rows;const cell=(x,y)=>document.querySelector(`#board [data-cell="${(z*L.rows+y)*L.cols+x}"]`);
    const chk=(arr,kind,f)=>(arr||[]).filter(o=>(o.z||0)===z).forEach(o=>{const c=cell(o.x,o.y);if(!c){out.push(kind+' fehlt');return}const p=f(c,o);if(p)out.push(`${kind} ${o.id||''} (${o.x},${o.y}): ${p}`)});
    const vis=e=>e&&e.getBoundingClientRect().width>4;
    chk(L.sources,'Quelle',(c,o)=>!c.style.getPropertyValue('--endpoint')?'ohne Farbe':!vis(c.querySelector('svg,.endpoint,span'))?'unsichtbar':'');
    chk(L.targets,'Senke',(c,o)=>!c.style.getPropertyValue('--endpoint')?'ohne Farbe':'');
    chk(L.checkpoints,'Messpunkt',(c,o)=>{const p=c.querySelector('.cp-mark path');return !p?'keine Raute':getComputedStyle(p).stroke==='none'?'Raute ohne Farbe':''});
    chk(L.valves,'Ventil',(c,o)=>!c.querySelector('svg')?'kein Symbol':!c.style.getPropertyValue('--valve')?'ohne Farbe':'');
    chk(L.trafos,'Umspanner',(c,o)=>!c.querySelector('.trafo-svg')?'kein Symbol':''); // V2.68.0
    chk(L.stumps,'Stumpf',(c,o)=>!c.querySelector('.stump-svg')?'kein Symbol':''); // V2.81.0
    chk(L.walls,'Wand',(c,o)=>!c.classList.contains('wall')?'keine Wand-Klasse':'');
    chk(L.fixed,'Festes Teil',(c,o)=>!c.querySelector('svg')?'kein Symbol':'');
    chk(L.prebuilt,'Altnetz',(c,o)=>!c.querySelector('svg')?'kein Symbol':'');
    const cells=[...document.querySelectorAll('#board [data-cell]')];const sz=cells[0]?cells[0].getBoundingClientRect().width:0;
    if(cells.length!==N)out.push(`Felderzahl ${cells.length} statt ${N}`);if(sz<44)out.push('Feld '+sz.toFixed(1)+' px');
    if(document.documentElement.scrollHeight>window.innerHeight+1)out.push('scrollt '+document.documentElement.scrollHeight);
    [...document.querySelectorAll('[data-piece] .gs-tile-label, [data-piece] span')].forEach(e=>{if(e.scrollWidth>e.clientWidth+1)out.push('Beschriftung abgeschnitten: '+e.textContent.trim())});
    const cc=document.querySelector('.gs-chips');if(cc){const lc=[...cc.children].pop();if(lc&&lc.getBoundingClientRect().right>cc.getBoundingClientRect().right+0.5)out.push('Ziel-Anzeige abgeschnitten');} // V2.51.0
    const kk=document.querySelector('.gs-kicker');if(kk&&kk.scrollWidth>kk.clientWidth+1)out.push('Kopfzeile abgeschnitten: '+kk.textContent); // V2.56.0
    const lab=[...document.querySelectorAll('#layerTabs .ly-tab b')];if(lab.some(b=>b.scrollWidth>b.clientWidth+1))out.push('Etagen-Taste abgeschnitten');
    return out},[L,z]);
   r.forEach(x=>issues.push(`${id} Etage ${z+1}: ${x}`));
  }
  if(layers>1){await pg.click('[aria-label^="3D-Ansicht aller"]');await pg.waitForTimeout(500);await shot(`${String(ci+1)}-${String(mi+1).padStart(2,'0')}-${id}-3d.png`);
   const r3=await pg.evaluate(()=>{const s=document.querySelector('#board svg, .iso svg, svg.iso');if(!s)return 'keine 3D-Zeichnung';const n=[...s.querySelectorAll('.ly-name')].filter(t=>{const r=t.getBoundingClientRect(),b=t.closest('.board-panel').getBoundingClientRect();return r.left<b.left+2||r.right>b.right-2}).map(t=>t.textContent);return n.length?'Etagen-Name abgeschnitten: '+n.join(', '):''});if(r3)issues.push(id+' 3D: '+r3)}
  await pg.click('#exitGame');await pg.waitForSelector('.story-chapter');
  process.stdout.write(id+' ');
 }}
console.log('\nAUFFÄLLIG:',issues.length);issues.forEach(x=>console.log(' - '+x));console.log('Konsolenfehler:',errs);await b.close();process.exit(issues.length||errs.length?1:0)})();
