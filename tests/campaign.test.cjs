const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const context={};vm.createContext(context);
vm.runInContext(fs.readFileSync('src/engine.js','utf8'),context);
vm.runInContext(fs.readFileSync('src/levels.js','utf8'),context);
const E=context.HydraEngine, L=context.HydraLevels;
assert.ok(L.length>=20,'mindestens 20 Level müssen geladen werden');
assert.equal(L.map(x=>x.id).join(','),Array.from({length:L.length},(_,i)=>i+1).join(','),'Level-IDs müssen lückenlos ab 1 laufen');
const C=context.HydraChapters||[];assert.ok(C.length>=1&&C[0].from===1&&C[C.length-1].to===L.length,'Kapitel decken alle Level ab');
for(const level of L){
 const v=E.validateLevel(level);assert.equal(v.valid,true,`Level ${level.id}: ${v.errors.join('; ')}`);
 const map=E.solutionMap(level);
 if(level.switchChallenge){
  for(const stage of level.switchChallenge.stages){
   const adjusted=Object.fromEntries([...map.entries()].map(([k,p])=>[k,{...p}]));
   const idx=E.indexOf(level.switchChallenge.cell.x,level.switchChallenge.cell.y,level.cols);
   adjusted[idx].branch=stage.branch;
   const r=E.simulate(level,adjusted,{phaseBranch:stage.branch});
   assert.equal(r.ok,true,`Level ${level.id}, Phase ${stage.branch}: ${r.errors.join('; ')}`);
  }
 }else{
  const r=E.simulate(level,Object.fromEntries([...map.entries()]));
  assert.equal(r.ok,true,`Level ${level.id}: ${r.errors.join('; ')}`);
 }
 const used={};for(const p of level.solution)used[p.type]=(used[p.type]||0)+1;
 for(const [type,count] of Object.entries(used))assert.ok(count<=(level.inventory[type]||0),`Level ${level.id}: Inventar ${type} überschritten`);
 const cells=level.solution.map(p=>`${p.x},${p.y}`);assert.equal(new Set(cells).size,cells.length,`Level ${level.id}: doppelte Lösungspunkte`);
}
const l19=L.find(x=>x.id===19);
assert.equal((l19.fixedPortals||[]).length,4,'Level 19 muss vier feste Portale enthalten');
assert.equal(new Set(l19.fixedPortals.map(p=>p.pairId)).size,2,'Level 19 muss zwei getrennte feste Portalpaare enthalten');
const l18=L.find(x=>x.id===18);
assert.equal((l18.fixedPortals||[]).length,2,'Level 18 führt feste Portale mit einem Paar ein');
assert.equal(l18.solution.filter(p=>p.type==='portal').length,0,'Level 18 ohne vom Spieler gesetzte Portale');
const l20=L.find(x=>x.id===20);assert.equal(l20.switchChallenge,undefined,'V2.19.0: Level 20 nutzt einen Splitter statt der Weiche');assert.equal(l20.inventory.splitter,1);
console.log(`PASS Kampagne: ${L.length} Level gültig, alle Referenzlösungen erfolgreich, Weichenphasen einzeln geprüft, Inventare eingehalten, Level 18 mit einem festen Portalpaar, Level 19 mit zwei festen Portalpaaren.`);
