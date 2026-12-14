(function (root) {
  "use strict";

  const DIR = Object.freeze({ N: 0, E: 1, S: 2, W: 3 });
  const DELTA = Object.freeze([{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}]);
  const OPP = d => (d + 2) % 4;
  const mod4 = n => ((n % 4) + 4) % 4;

  const PIECES = Object.freeze({
    straight: { label: "Gerade", ports: [DIR.E, DIR.W], cost: 1 },
    elbow:    { label: "Bogen",  ports: [DIR.N, DIR.E], cost: 1 },
    switch:   { label: "Weiche", ports: [DIR.W, DIR.E, DIR.N], cost: 2, interactive: true },
    splitter: { label: "Splitter", ports: [DIR.W, DIR.E, DIR.N], cost: 3 },
    // V2.19.0: Kreuzung – zwei Durchgänge (Nord–Süd und West–Ost), die sich nicht berühren. Zwei Leitungen, auch
    // verschiedener Farben, dürfen sie gleichzeitig nutzen, aber nicht denselben Durchgang. Drehung ohne Wirkung.
    cross:    { label: "Kreuzung", ports: [DIR.N, DIR.E, DIR.S, DIR.W], cost: 2 },
    portal:   { label: "Portal", ports: [DIR.N, DIR.E, DIR.S, DIR.W], cost: 3 }
  });

  function portsFor(piece) {
    if (!piece || !PIECES[piece.type]) return [];
    return PIECES[piece.type].ports.map(d => mod4(d + (piece.rotation || 0)));
  }

  function switchDirections(piece) {
    const r = mod4(piece.rotation || 0);
    return { input: mod4(DIR.W + r), outputs: [mod4(DIR.E + r), mod4(DIR.N + r)] };
  }

  function indexOf(x, y, cols) { return y * cols + x; }

  function validateLevel(level) {
    const errors = [];
    if (!level || !Number.isInteger(level.cols) || !Number.isInteger(level.rows) ||
        level.cols < 3 || level.rows < 3 || level.cols > 12 || level.rows > 12) {
      return { valid: false, errors: ["Ungültige Rastergröße."] };
    }
    const keySet = new Set();
    if (!Array.isArray(level.sources) || level.sources.length === 0) errors.push("Jedes Level benötigt mindestens eine Quelle.");
    if (!Array.isArray(level.targets) || level.targets.length === 0) errors.push("Jedes Level benötigt mindestens eine Senke.");
    if (!level.inventory || typeof level.inventory !== "object" || Array.isArray(level.inventory)) {
      errors.push("Jedes Level benötigt ein fest definiertes Bauteil-Inventar.");
    } else {
      for (const [type, count] of Object.entries(level.inventory)) {
        if (!PIECES[type]) errors.push(`Unbekannter Inventartyp: ${type}.`);
        if (!Number.isInteger(count) || count < 0) errors.push(`Ungültige Inventarmenge für ${type}.`);
      }
    }
    const add = (kind, item) => {
      if (!Number.isInteger(item.x) || !Number.isInteger(item.y) ||
          item.x < 0 || item.y < 0 || item.x >= level.cols || item.y >= level.rows) {
        errors.push(`${kind} liegt außerhalb des Rasters.`);
        return;
      }
      const key = `${item.x},${item.y}`;
      if (keySet.has(key)) errors.push(`Feld ${key} ist mehrfach belegt.`);
      keySet.add(key);
    };
    (level.sources || []).forEach(s => {
      add("Quelle", s);
      if (![0,1,2,3].includes(s.out)) errors.push("Quelle hat keine gültige Ausrichtung.");
      if (!s.id || !s.color) errors.push("Quelle benötigt Kennung und Farbe.");
    });
    (level.targets || []).forEach(t => {
      add("Senke", t);
      if (![0,1,2,3].includes(t.entry)) errors.push("Senke hat keine gültige Eingangsrichtung.");
      if (!t.id || !t.color) errors.push("Senke benötigt Kennung und Farbe.");
    });
    (level.walls || []).forEach(w => add("Hindernis", w));
    // V2.19.0: Messpunkte – freie Felder, durch die die Leitung der angegebenen Farbe laufen muss.
    if (level.checkpoints !== undefined) {
      if (!Array.isArray(level.checkpoints)) errors.push("checkpoints muss eine Liste sein.");
      else level.checkpoints.forEach(c => {
        add("Messpunkt", c);
        if (!(level.sources || []).some(s => s.id === c.id)) errors.push("Ein Messpunkt verweist auf eine unbekannte Quelle.");
      });
    }
    if (level.fixedPortals !== undefined) {
      if (!Array.isArray(level.fixedPortals)) errors.push("fixedPortals muss eine Liste sein.");
      else {
        const pairCount = new Map();
        level.fixedPortals.forEach(p => {
          add("Festes Portal", p);
          if (typeof p.pairId !== "string" || !p.pairId) errors.push("Ein festes Portal benötigt eine Paarkennung.");
          pairCount.set(p.pairId, (pairCount.get(p.pairId) || 0) + 1);
        });
        for (const [id, n] of pairCount) if (n !== 2) errors.push(`Festes Portalpaar ${id} muss aus genau zwei Portalen bestehen.`);
      }
    }
    (level.sources || []).forEach(source => {
      if (source.requiredTarget && (!Number.isInteger(source.requiredTarget.x) || !Number.isInteger(source.requiredTarget.y) || source.requiredTarget.x < 0 || source.requiredTarget.y < 0 || source.requiredTarget.x >= level.cols || source.requiredTarget.y >= level.rows)) errors.push("Vorgegebene Z Senke liegt außerhalb des Rasters.");
    });
    if (level.switchChallenge) {
      const challenge = level.switchChallenge;
      if (!challenge.cell || !Number.isInteger(challenge.cell.x) || !Number.isInteger(challenge.cell.y) || challenge.cell.x < 0 || challenge.cell.y < 0 || challenge.cell.x >= level.cols || challenge.cell.y >= level.rows) {
        errors.push("Die Weichenprüfung benötigt ein gültiges Weichenfeld.");
      }
      if (!Array.isArray(challenge.stages) || challenge.stages.length < 2) {
        errors.push("Die Weichenprüfung benötigt mindestens zwei Schaltstellungen.");
      } else {
        const branches = challenge.stages.map(stage => stage.branch);
        if (branches.some(branch => branch !== 0 && branch !== 1) || new Set(branches).size !== challenge.stages.length) errors.push("Die Weichenprüfung enthält ungültige oder doppelte Schaltstellungen.");
        for (const stage of challenge.stages) {
          const target = (level.targets || []).find(t => t.x === stage.target?.x && t.y === stage.target?.y);
          if (!target) errors.push("Ein Ziel der Weichenprüfung ist nicht als Senke definiert.");
          if (stage.sourceId && !(level.sources || []).some(source => source.id === stage.sourceId)) errors.push("Eine Weichenprüfung verweist auf eine unbekannte Quelle.");
        }
      }
    }
    const sourceIds = (level.sources || []).map(s => s.id);
    const targetIds = (level.targets || []).map(t => t.id);
    if (new Set(sourceIds).size !== sourceIds.length) errors.push("Quellenkennungen sind nicht eindeutig.");
    if (sourceIds.some(id => !targetIds.includes(id)) || targetIds.some(id => !sourceIds.includes(id))) {
      errors.push("Jede Quelle benötigt mindestens eine Senke mit derselben Kennung.");
    }
    return { valid: errors.length === 0, errors };
  }

  // Ergänzt die vom Spieler gesetzten Teile um die festen Portale des Levels (nur zur Auswertung/Anzeige).
  function withFixed(level, placements) {
    const base = placements instanceof Map ? placements : new Map(Object.entries(placements || {}).map(([k,v]) => [Number(k),v]));
    if (!Array.isArray(level && level.fixedPortals) || !level.fixedPortals.length) return base;
    const merged = new Map(base);
    for (const p of level.fixedPortals) merged.set(indexOf(p.x, p.y, level.cols), { type:"portal", rotation:0, pairId:p.pairId, fixed:true });
    return merged;
  }

  // Findet die gesetzte Weiche: bevorzugt auf dem Referenzfeld, sonst die einzige gesetzte Weiche.
  function findSwitch(level, placements) {
    const map = placements instanceof Map ? placements : new Map(Object.entries(placements || {}).map(([k,v]) => [Number(k),v]));
    const c = level.switchChallenge && level.switchChallenge.cell;
    if (c) { const i = indexOf(c.x, c.y, level.cols), p = map.get(i); if (p && p.type === "switch") return { index:i, piece:p }; }
    const all = [...map.entries()].filter(([,p]) => p && p.type === "switch");
    return all.length ? { index:all[0][0], piece:all[0][1] } : null;
  }

  function simulate(level, placements, options = {}) {
    const validation = validateLevel(level);
    if (!validation.valid) return { ok:false, errors:validation.errors, routes:[] };
    let placeMap = placements instanceof Map ? placements : new Map(Object.entries(placements || {}).map(([k,v]) => [Number(k),v]));
    const cols=level.cols, rows=level.rows, errors=[], routes=[];
    let phase = null, switchIndexFound = null;
    if (level.switchChallenge) {
      // V2.7.2: Die Weiche darf auf jedem Feld stehen; switchChallenge.cell ist nur die Position in der Referenzlösung.
      const found = findSwitch(level, placeMap);
      if (!found) return { ok:false, errors:["Setze die Weiche in die Leitung, bevor du den Fluss testest."], routes:[], phase:null };
      switchIndexFound = found.index;
      const switchPiece = found.piece;
      phase = level.switchChallenge.stages.find(stage => stage.branch === options.phaseBranch);
      if (!phase) return { ok:false, errors:["Wähle eine Weichenstellung und teste jeden Abgang einzeln."], routes:[], phase:null };
      if ((switchPiece.branch === 1 ? 1 : 0) !== phase.branch) return { ok:false, errors:[`Stelle die Weiche auf ${phase.label || (phase.branch === 1 ? "Norden" : "Osten")} und teste erneut.`], routes:[], phase };
    }
    const fixedAt=new Map();
    for(const s of level.sources) fixedAt.set(indexOf(s.x,s.y,cols),{kind:"source",data:s});
    for(const t of level.targets) fixedAt.set(indexOf(t.x,t.y,cols),{kind:"target",data:t});
    for(const w of level.walls||[]) fixedAt.set(indexOf(w.x,w.y,cols),{kind:"wall",data:w});
    const inventoryUsed=Object.fromEntries(Object.keys(PIECES).map(type=>[type,0]));
    for (const [idx, piece] of placeMap) {
      if (!piece || !PIECES[piece.type]) errors.push(`Unbekanntes Bauteil auf Feld ${idx}.`);
      else inventoryUsed[piece.type]++;
    }
    for (const type of Object.keys(PIECES)) {
      const limit = level.inventory[type] || 0;
      if (inventoryUsed[type] > limit) errors.push(`Bauteil-Limit überschritten: ${PIECES[type].label} (${inventoryUsed[type]}/${limit}).`);
    }
    for (const [idx] of placeMap) if (fixedAt.has(idx)) errors.push(`Feld ${idx} ist durch Quelle, Senke oder Hindernis belegt.`);
    if (Array.isArray(level.fixedPortals) && level.fixedPortals.length) {
      const fixedIdx = new Set(level.fixedPortals.map(p => indexOf(p.x, p.y, cols)));
      for (const [idx] of placeMap) if (fixedIdx.has(idx)) errors.push(`Feld ${idx} ist durch ein festes Portal belegt.`);
      placeMap = withFixed(level, placeMap);
    }
    const portals=new Map();
    for(const [idx,p] of placeMap) if(p.type==="portal"){
      if(!p.pairId){errors.push(`Portal auf Feld ${idx} hat keine Paar-Kennung.`);continue;}
      if(!portals.has(p.pairId))portals.set(p.pairId,[]);
      portals.get(p.pairId).push(idx);
    }
    const portalMate=new Map();
    for(const [id,arr] of portals){
      if(arr.length!==2){errors.push(`Portalpaar ${id} muss aus genau zwei Portalen bestehen.`);continue;}
      portalMate.set(arr[0],arr[1]);portalMate.set(arr[1],arr[0]);
    }
    const occupied=new Map();
    const activeSources = level.sources.map(source => phase && (!phase.sourceId || phase.sourceId === source.id)
      ? { ...source, requiredTarget: phase.target }
      : source);
    for(const source of activeSources){
      const route={id:source.id,color:source.color,ok:false,reason:"",path:[],branches:[]};
      const walk=(x,y,out,seen,path,branchNo)=>{
        const localPath=path.slice();
        for(let step=0;step<cols*rows*2;step++){
          const d=DELTA[out];x+=d.x;y+=d.y;
          if(x<0||y<0||x>=cols||y>=rows)return {ok:false,reason:"Der Fluss verlässt das Spielfeld.",path:localPath};
          let idx=indexOf(x,y,cols);
          // Kreuzung: jeder Durchgang zählt als eigenes Feld (Schlüssel jenseits der Feldnummern).
          const crossHere=placeMap.get(idx)?.type==="cross",seenKey=crossHere?cols*rows*(1+out%2)+idx:idx;
          if(seen.has(seenKey))return {ok:false,reason:"Kreislauf erkannt.",path:localPath};
          seen.add(seenKey);
          const fixed=fixedAt.get(idx);
          if(fixed?.kind==="wall")return {ok:false,reason:"Der Fluss trifft auf ein Hindernis.",path:localPath};
          if(fixed?.kind==="source")return {ok:false,reason:"Der Fluss trifft auf eine andere Quelle.",path:localPath};
          if(fixed?.kind==="target"){
            const t=fixed.data,entry=OPP(out);localPath.push({x,y,index:idx,kind:"target",entry,exit:null,id:t.id,color:source.color});
            if(t.id!==source.id)return {ok:false,reason:"Der Fluss erreicht die falsche Senke.",path:localPath};
            if(source.requiredTarget && (t.x!==source.requiredTarget.x || t.y!==source.requiredTarget.y)) return {ok:false,reason:"Der Fluss erreicht das falsche Ziel. Die Weiche muss anders gestellt werden.",path:localPath};
            if(t.color!==source.color)return {ok:false,reason:"Die Farbe passt nicht zur Senke.",path:localPath};
            if(t.entry!==entry)return {ok:false,reason:"Falsche Seite – der Strom muss durch den Stutzen in die Senke fließen.",path:localPath};
            return {ok:true,path:localPath};
          }
          const piece=placeMap.get(idx);
          if(!piece||!PIECES[piece.type])return {ok:false,reason:"Die Leitung ist unterbrochen – der Pfeil zeigt, wo es weitergeht.",path:localPath};
          const entry=OPP(out),ports=portsFor(piece);
          if(!ports.includes(entry))return {ok:false,reason:"Ein Bauteil zeigt nicht zur Leitung – drehe es.",path:localPath};
          if(piece.type==="portal"){
            const mate=portalMate.get(idx);
            if(mate===undefined)return {ok:false,reason:"Das Portal hat kein gültiges Gegenstück.",path:localPath};
            const mx=mate%cols,my=Math.floor(mate/cols);
            localPath.push({x,y,index:idx,kind:"portal",type:"portal",entry,exit:out,pairId:piece.pairId,id:source.id,color:source.color});
            if(seen.has(mate))return {ok:false,reason:"Portal-Schleife erkannt.",path:localPath};
            seen.add(mate);
            localPath.push({x:mx,y:my,index:mate,kind:"portal-exit",type:"portal",entry:null,exit:out,pairId:piece.pairId,id:source.id,color:source.color,teleport:true});
            x=mx;y=my;
            continue;
          }
          if(piece.type==="splitter"){
            const rotated={input:mod4(DIR.W+(piece.rotation||0)),outputs:[mod4(DIR.E+(piece.rotation||0)),mod4(DIR.N+(piece.rotation||0))]};
            if(entry!==rotated.input)return {ok:false,reason:"Splitter falsch gedreht – er teilt nur geradeaus und nach links (in Flussrichtung).",path:localPath};
            const splitSeg={x,y,index:idx,kind:"pipe",type:"splitter",rotation:mod4(piece.rotation||0),entry,exit:rotated.outputs[0],outputs:rotated.outputs,id:source.id,color:source.color};
            localPath.push(splitSeg);
            const results=rotated.outputs.map((branchOut,n)=>walk(x,y,branchOut,new Set(seen),[],n));
            const failed=results.find(r=>!r.ok);
            if(failed)return {ok:false,reason:`Splitter-Abzweig nicht vollständig: ${failed.reason}`,path:localPath.concat(...results.map(r=>r.path)),branches:results};
            return {ok:true,path:localPath.concat(...results.map(r=>r.path)),branches:results};
          }
          let nextOut;
          if(piece.type==="cross"){
            localPath.push({x,y,index:idx,kind:"pipe",type:"cross",rotation:0,axis:out%2,entry,exit:out,id:source.id,color:source.color});
            continue;
          }
          if(piece.type==="switch"){
            const directions=switchDirections(piece);
            if(entry!==directions.input)return {ok:false,reason:"Weiche falsch gedreht – sie lenkt nur geradeaus oder nach links (in Flussrichtung).",path:localPath};
            nextOut=directions.outputs[piece.branch===1?1:0];
          }else{
            const exits=ports.filter(p=>p!==entry);
            if(exits.length!==1)return {ok:false,reason:"Dieses Bauteil hat keinen eindeutigen Ausgang.",path:localPath};
            nextOut=exits[0];
          }
          localPath.push({x,y,index:idx,kind:"pipe",type:piece.type,rotation:mod4(piece.rotation||0),entry,exit:nextOut,branch:piece.branch===1?1:0,open:piece.open!==false,id:source.id,color:source.color});
          out=nextOut;
        }
        return {ok:false,reason:"Maximale Flusslänge überschritten.",path:localPath};
      };
      const startPath=[{x:source.x,y:source.y,index:indexOf(source.x,source.y,cols),kind:"source",entry:null,exit:source.out,id:source.id,color:source.color}];
      const result=walk(source.x,source.y,source.out,new Set([indexOf(source.x,source.y,cols)]),startPath,0);
      route.ok=result.ok;route.reason=result.reason||"";route.path=result.path;route.branches=result.branches||[];
      // V2.5.1: Alle Senken mit der Kennung der Quelle müssen versorgt werden (Ausnahme: Weichenphase, dort zählt das Phasenziel).
      const phaseSource=!!phase&&(!phase.sourceId||phase.sourceId===source.id);
      if(route.ok&&phaseSource&&switchIndexFound!==null&&!route.path.some(seg=>seg.index===switchIndexFound)){route.ok=false;route.reason="Der Strom muss über die Weiche laufen."}
      if(route.ok&&!phaseSource){
        const reached=new Set(route.path.filter(seg=>seg.kind==="target").map(seg=>seg.index));
        const missing=level.targets.filter(t=>t.id===source.id&&!reached.has(indexOf(t.x,t.y,cols)));
        if(missing.length){route.ok=false;route.reason=`Nicht alle Senken von Quelle ${source.id} werden versorgt: ${missing.map(t=>t.label||`Senke ${t.id}`).join(", ")}.`}
      }
      // V2.19.0: Jeder Messpunkt dieser Farbe muss auf dem Weg liegen.
      if(route.ok&&Array.isArray(level.checkpoints)){
        const onPath=new Set(route.path.map(seg=>seg.index));
        const miss=level.checkpoints.filter(c=>c.id===source.id&&!onPath.has(indexOf(c.x,c.y,cols)));
        if(miss.length){route.ok=false;route.reason=miss.length===1?`Die Leitung ${source.id} muss durch ihren Messpunkt laufen.`:`Die Leitung ${source.id} muss durch alle ${miss.length} offenen Messpunkte laufen.`}
      }
      routes.push(route);
      if(!route.ok)errors.push(`Route ${source.id}: ${route.reason}`);
      for(const seg of route.path){if(seg.kind!=="pipe"&&seg.kind!=="portal"&&seg.kind!=="portal-exit")continue;const key=seg.type==="cross"?`${seg.index}/${seg.axis}`:seg.index;const prior=occupied.get(key);if(prior&&prior!==source.id){errors.push(seg.type==="cross"?`Die Routen ${prior} und ${source.id} nutzen denselben Durchgang einer Kreuzung.`:`Die Routen ${prior} und ${source.id} teilen sich ein Rohr.`);route.ok=false;}else occupied.set(key,source.id);}
    }
    return {ok:errors.length===0&&routes.every(r=>r.ok),errors,routes,usedPipes:occupied.size,inventoryUsed,inventory:level.inventory,phase:phase||null};
  }

  // Find the best orientation for a newly placed pipe by matching ports
  // that already face the empty cell from adjacent sources, sinks or pipes.
  function suggestPlacement(level, placements, cellIndex, type, preferredRotation = 0) {
    if (!level || !PIECES[type] || !Number.isInteger(cellIndex) ||
        cellIndex < 0 || cellIndex >= level.cols * level.rows) {
      return { valid:false, snapped:false, rotation:mod4(preferredRotation), matches:0, required:[] };
    }
    const map = placements instanceof Map ? placements : new Map(
      Object.entries(placements || {}).map(([k,v]) => [Number(k),v])
    );
    const x = cellIndex % level.cols, y = Math.floor(cellIndex / level.cols);
    const fixed = new Map();
    for (const source of level.sources || []) fixed.set(indexOf(source.x,source.y,level.cols), {kind:"source", ports:[source.out]});
    for (const target of level.targets || []) fixed.set(indexOf(target.x,target.y,level.cols), {kind:"target", ports:[target.entry]});
    for (const wall of level.walls || []) fixed.set(indexOf(wall.x,wall.y,level.cols), {kind:"wall", ports:[]});

    const required = [];
    for (let direction=0; direction<4; direction++) {
      const nx=x+DELTA[direction].x, ny=y+DELTA[direction].y;
      if (nx<0 || ny<0 || nx>=level.cols || ny>=level.rows) continue;
      const ni=indexOf(nx,ny,level.cols);
      let neighbor=fixed.get(ni);
      if (!neighbor) {
        const placed=map.get(ni);
        if (placed && PIECES[placed.type]) neighbor={kind:"pipe",ports:portsFor(placed)};
      }
      if (!neighbor || neighbor.kind==="wall") continue;
      // The adjacent object must have an open connector pointing into this cell.
      if (neighbor.ports.includes(OPP(direction))) required.push(direction);
    }

    const candidates=[];
    const seen=new Set();
    for(let r=0;r<4;r++) {
      const candidatePorts=portsFor({type,rotation:r});
      const signature=[...candidatePorts].sort((a,b)=>a-b).join(",");
      if(seen.has(signature)) continue;
      seen.add(signature);
      const matches=required.filter(d=>candidatePorts.includes(d));
      candidates.push({rotation:r,ports:candidatePorts,matches:matches.length});
    }
    const best=Math.max(0,...candidates.map(c=>c.matches));
    const winners=candidates.filter(c=>c.matches===best);
    const preferred=mod4(preferredRotation);
    // V2.5.1: Bei Weiche und Splitter zählt die Rolle der Anschlüsse. Der Eingang (W) muss zu einem Nachbarn zeigen.
    let pool=winners;
    if((type==="switch"||type==="splitter")&&required.length){
      const withInput=winners.filter(c=>required.includes(mod4(DIR.W+c.rotation)));
      if(withInput.length) pool=withInput;
    }
    const chosen=pool.find(c=>c.rotation===preferred) || pool[0];
    return {
      valid:true,
      snapped:best>0,
      rotation:chosen ? chosen.rotation : preferred,
      matches:best,
      required:required.slice(),
      matched:chosen ? required.filter(d=>chosen.ports.includes(d)) : [],
      unmatched:chosen ? required.filter(d=>!chosen.ports.includes(d)) : []
    };
  }

  function solutionMap(level) {
    return new Map((level.solution || []).map(p => [
      indexOf(p.x,p.y,level.cols), { ...p, type:p.type, rotation:mod4(p.rotation||0) }
    ]));
  }

  root.HydraEngine = Object.freeze({ DIR, OPP, PIECES, portsFor, switchDirections, indexOf, validateLevel, simulate, suggestPlacement, solutionMap, withFixed, findSwitch });
})(typeof window !== "undefined" ? window : globalThis);
