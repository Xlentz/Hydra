(function (root) {
  "use strict";

  const DIR = Object.freeze({ N: 0, E: 1, S: 2, W: 3 });
  const DELTA = Object.freeze([{x:0,y:-1},{x:1,y:0},{x:0,y:1},{x:-1,y:0}]);
  const OPP = d => (d + 2) % 4;
  const mod4 = n => ((n % 4) + 4) % 4;

  const PIECES = Object.freeze({
    straight: { label: "Gerade", ports: [DIR.E, DIR.W], cost: 1 },
    elbow:    { label: "Bogen",  ports: [DIR.N, DIR.E], cost: 1 },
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

  // Splitter: Eingang (W) und die beiden Ausgänge geradeaus (E) und links (N), gedreht.
  function splitterDirections(piece) {
    const r = mod4(piece.rotation || 0);
    return { input: mod4(DIR.W + r), outputs: [mod4(DIR.E + r), mod4(DIR.N + r)] };
  }

  // V2.63.0: kurze Meldungen (höchstens zwei Zeilen); Fehler hinter einem Splitter ohne langen Vorsatz
  const forkReason = t => /unterbrochen/.test(t) ? "Splitter-Abzweig offen – am Pfeil geht es weiter." : t;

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
    // V2.22.0: Ventile – feste Felder, die nur die Leitung ihrer Kennung durchlassen, und nur in Pfeilrichtung (dir).
    // Seit V2.23.0 muss die Leitung jedes ihrer Ventile durchlaufen.
    if (level.valves !== undefined) {
      if (!Array.isArray(level.valves)) errors.push("valves muss eine Liste sein.");
      else level.valves.forEach(v => {
        add("Ventil", v);
        if (![0,1,2,3].includes(v.dir)) errors.push("Ein Ventil hat keine gültige Durchflussrichtung.");
        if (!(level.sources || []).some(s => s.id === v.id)) errors.push("Ein Ventil verweist auf eine unbekannte Quelle.");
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
    // V2.21.0: Die Weiche (Weichenprüfung) gibt es nicht mehr.
    if (level.switchChallenge || (level.inventory && level.inventory.switch)) errors.push("Die Weiche wird nicht mehr unterstützt.");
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

  function simulate(level, placements, options = {}) {
    const validation = validateLevel(level);
    if (!validation.valid) return { ok:false, errors:validation.errors, routes:[] };
    let placeMap = placements instanceof Map ? placements : new Map(Object.entries(placements || {}).map(([k,v]) => [Number(k),v]));
    const cols=level.cols, rows=level.rows, errors=[], routes=[];
    const fixedAt=new Map();
    for(const s of level.sources) fixedAt.set(indexOf(s.x,s.y,cols),{kind:"source",data:s});
    for(const t of level.targets) fixedAt.set(indexOf(t.x,t.y,cols),{kind:"target",data:t});
    for(const w of level.walls||[]) fixedAt.set(indexOf(w.x,w.y,cols),{kind:"wall",data:w});
    for(const v of level.valves||[]) fixedAt.set(indexOf(v.x,v.y,cols),{kind:"valve",data:v});
    const inventoryUsed=Object.fromEntries(Object.keys(PIECES).map(type=>[type,0]));
    for (const [idx, piece] of placeMap) {
      if (!piece || !PIECES[piece.type]) errors.push(`Unbekanntes Bauteil auf Feld ${idx}.`);
      else inventoryUsed[piece.type]++;
    }
    for (const type of Object.keys(PIECES)) {
      const limit = level.inventory[type] || 0;
      if (inventoryUsed[type] > limit) errors.push(`Bauteil-Limit überschritten: ${PIECES[type].label} (${inventoryUsed[type]}/${limit}).`);
    }
    for (const [idx] of placeMap) if (fixedAt.has(idx)) errors.push(`Feld ${idx} ist durch Quelle, Senke, Hindernis oder Ventil belegt.`);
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
    for(const source of level.sources){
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
          if(fixed?.kind==="valve"){
            const v=fixed.data,entry=OPP(out);
            if(v.id!==source.id)return {ok:false,reason:`Das Ventil ${v.id} sperrt Leitung ${source.id}, es ist nur für ${v.id}.`,path:localPath};
            if(v.dir!==out)return {ok:false,reason:`Das Ventil ${v.id} lässt Strom nur in Pfeilrichtung durch.`,path:localPath};
            localPath.push({x,y,index:idx,kind:"pipe",type:"valve",rotation:(v.dir+1)%2,entry,exit:out,id:source.id,color:source.color});
            continue;
          }
          if(fixed?.kind==="target"){
            const t=fixed.data,entry=OPP(out);localPath.push({x,y,index:idx,kind:"target",entry,exit:null,id:t.id,color:source.color});
            if(t.id!==source.id)return {ok:false,reason:"Der Fluss erreicht die falsche Senke.",path:localPath};
            if(t.color!==source.color)return {ok:false,reason:"Die Farbe passt nicht zur Senke.",path:localPath};
            if(t.entry!==entry)return {ok:false,reason:"Falsche Seite – die Senke nimmt Strom nur am Stutzen.",path:localPath};
            return {ok:true,path:localPath};
          }
          const piece=placeMap.get(idx);
          if(!piece||!PIECES[piece.type])return {ok:false,reason:"Leitung unterbrochen – am Pfeil geht es weiter.",path:localPath};
          const entry=OPP(out),ports=portsFor(piece);
          if(!ports.includes(entry))return {ok:false,reason:piece.type==="splitter"?"Splitter falsch gedreht – hier ist nicht sein Eingang.":"Ein Bauteil zeigt nicht zur Leitung – drehe es.",path:localPath};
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
            const rotated=splitterDirections(piece);
            if(entry!==rotated.input)return {ok:false,reason:"Splitter falsch gedreht – hier ist nicht sein Eingang.",path:localPath};
            const splitSeg={x,y,index:idx,kind:"pipe",type:"splitter",rotation:mod4(piece.rotation||0),entry,exit:rotated.outputs[0],outputs:rotated.outputs,id:source.id,color:source.color};
            localPath.push(splitSeg);
            const results=rotated.outputs.map((branchOut,n)=>walk(x,y,branchOut,new Set(seen),[],n));
            const failed=results.find(r=>!r.ok);
            if(failed)return {ok:false,reason:forkReason(failed.reason),path:localPath.concat(...results.map(r=>r.path)),branches:results};
            return {ok:true,path:localPath.concat(...results.map(r=>r.path)),branches:results};
          }
          if(piece.type==="cross"){
            localPath.push({x,y,index:idx,kind:"pipe",type:"cross",rotation:0,axis:out%2,entry,exit:out,id:source.id,color:source.color});
            continue;
          }
          const exits=ports.filter(p=>p!==entry);
          if(exits.length!==1)return {ok:false,reason:"Dieses Bauteil hat keinen eindeutigen Ausgang.",path:localPath};
          const nextOut=exits[0];
          localPath.push({x,y,index:idx,kind:"pipe",type:piece.type,rotation:mod4(piece.rotation||0),entry,exit:nextOut,id:source.id,color:source.color});
          out=nextOut;
        }
        return {ok:false,reason:"Maximale Flusslänge überschritten.",path:localPath};
      };
      const startPath=[{x:source.x,y:source.y,index:indexOf(source.x,source.y,cols),kind:"source",entry:null,exit:source.out,id:source.id,color:source.color}];
      const result=walk(source.x,source.y,source.out,new Set([indexOf(source.x,source.y,cols)]),startPath,0);
      route.ok=result.ok;route.reason=result.reason||"";route.path=result.path;route.branches=result.branches||[];
      // V2.5.1: Alle Senken mit der Kennung der Quelle müssen versorgt werden.
      if(route.ok){
        const reached=new Set(route.path.filter(seg=>seg.kind==="target").map(seg=>seg.index));
        const missing=level.targets.filter(t=>t.id===source.id&&!reached.has(indexOf(t.x,t.y,cols)));
        if(missing.length){route.ok=false;route.reason=`Nicht alle Senken von ${source.id} versorgt – ${missing.length<3&&missing.every(t=>t.label)?"offen: "+missing.map(t=>t.label).join(", "):missing.length+(missing.length===1?" fehlt":" fehlen")}.`}
      }
      // V2.19.0: Jeder Messpunkt dieser Farbe muss auf dem Weg liegen.
      if(route.ok&&Array.isArray(level.checkpoints)){
        const onPath=new Set(route.path.map(seg=>seg.index));
        const miss=level.checkpoints.filter(c=>c.id===source.id&&!onPath.has(indexOf(c.x,c.y,cols)));
        if(miss.length){route.ok=false;route.reason=miss.length===1?`Leitung ${source.id} muss durch ihren Messpunkt laufen.`:`Leitung ${source.id} muss durch ${miss.length} weitere Messpunkte laufen.`}
      }
      // V2.23.0: Jedes Ventil dieser Farbe muss durchlaufen werden.
      if(route.ok&&Array.isArray(level.valves)){
        const onPath=new Set(route.path.map(seg=>seg.index));
        const miss=level.valves.filter(v=>v.id===source.id&&!onPath.has(indexOf(v.x,v.y,cols)));
        if(miss.length){route.ok=false;route.reason=miss.length===1?`Leitung ${source.id} muss durch ihr Ventil laufen.`:`Leitung ${source.id} muss durch ${miss.length} weitere Ventile laufen.`}
      }
      routes.push(route);
      if(!route.ok)errors.push(`Route ${source.id}: ${route.reason}`);
      for(const seg of route.path){if(seg.kind!=="pipe"&&seg.kind!=="portal"&&seg.kind!=="portal-exit")continue;const key=seg.type==="cross"?`${seg.index}/${seg.axis}`:seg.index;const prior=occupied.get(key);if(prior&&prior!==source.id){errors.push(seg.type==="cross"?`Die Routen ${prior} und ${source.id} nutzen denselben Durchgang einer Kreuzung.`:`Die Routen ${prior} und ${source.id} teilen sich ein Rohr.`);route.ok=false;}else occupied.set(key,source.id);}
    }
    return {ok:errors.length===0&&routes.every(r=>r.ok),errors,routes,usedPipes:occupied.size,inventoryUsed,inventory:level.inventory};
  }

  function solutionMap(level) {
    return new Map((level.solution || []).map(p => [
      indexOf(p.x,p.y,level.cols), { ...p, type:p.type, rotation:mod4(p.rotation||0) }
    ]));
  }


  // V2.25.0 (Prototyp „Ebenen“): Brett aus mehreren Ebenen (level.layers), Feldnummer (z*rows+y)*cols+x.
  // Bauteile: Gerade, Bogen, Schacht. Ein Schacht besteht aus zwei Enden auf benachbarten Ebenen am selben Platz
  // (link = Feldnummer des anderen Endes). Jedes Ende hat einen eigenen Anschluss (Osten + rotation, im Uhrzeigersinn):
  // Der Strom tritt durch den Anschluss des einen Endes ein und durch den Anschluss des anderen Endes wieder aus.
  // Die Kampagne nutzt diese Funktion nicht.
  function shaftPort(piece) { return mod4(DIR.E + (piece.rotation || 0)); }
  function simulateLayers(level, placements) {
    const cols = level.cols, rows = level.rows, layers = level.layers, N = cols * rows;
    const at = (x, y, z) => (z * rows + y) * cols + x;
    const map = placements instanceof Map ? placements : new Map(Object.entries(placements || {}).map(([k, v]) => [Number(k), v]));
    const fixed = new Map(), errors = [], routes = [];
    for (const s of level.sources) fixed.set(at(s.x, s.y, s.z), { kind: "source", data: s });
    for (const t of level.targets) fixed.set(at(t.x, t.y, t.z), { kind: "target", data: t });
    for (const w of level.walls || []) fixed.set(at(w.x, w.y, w.z), { kind: "wall" });
    for (const v of level.valves || []) fixed.set(at(v.x, v.y, v.z), { kind: "valve", data: v }); // seit V2.29.0
    // Rohrpost (seit V2.46.0, Prototyp Akt III): zwei feste Stationen mit je einer festen Öffnung, beliebig weit
    // auseinander (auch andere Etage); neutral – jede Farbe, aber nur eine Leitung; in beide Richtungen; keine Pflicht.
    for (const t of level.tubes || []) for (const [e, o] of [["a", "b"], ["b", "a"]])
      fixed.set(at(t[e].x, t[e].y, t[e].z), { kind: "tube", data: t, end: t[e], other: t[o] });
    // Umspanner (seit V2.67.0, Prototyp Akt V): festes Feld mit Eingang (in) und Ausgang (out); nimmt nur Werksstrom (Quelle mit raw, Kennung W),
    // eine Leitung, und gibt ihn in der Netzfarbe seiner Kennung wieder aus. Die Farbe hängt bei Werksleitungen am Abschnitt (id/color je Pfadteil).
    for (const t of level.trafos || []) fixed.set(at(t.x, t.y, t.z), { kind: "trafo", data: t });
    // Feste Portale (seit V2.64.0, für die Einsätze über flat): Strom tritt am Partner in Eintrittsrichtung wieder aus.
    for (const p of level.fixedPortals || []) { const q = level.fixedPortals.find(o => o !== p && o.pairId === p.pairId); if (q) fixed.set(at(p.x, p.y, p.z), { kind: "portal", other: q }); }
    const LABEL = { straight: "Gerade", elbow: "Bogen", shaft: "Schacht", splitter: "Splitter", cross: "Kreuzung" };
    const used = { straight: 0, elbow: 0, shaft: 0, splitter: 0, cross: 0 };
    for (const [i, p] of map) {
      if (fixed.has(i)) errors.push(`Feld ${i} ist durch Quelle, Senke oder Hindernis belegt.`);
      if (p.type === "shaft") {
        const m = map.get(p.link);
        if (!m || m.type !== "shaft" || m.link !== i || p.link % N !== i % N || Math.abs(Math.floor(p.link / N) - Math.floor(i / N)) !== 1)
          errors.push("Ein Schacht hat kein gültiges Gegenstück.");
        used.shaft += 0.5;
      } else if (p.type in used) used[p.type]++;
      else errors.push(`Unbekanntes Bauteil auf Feld ${i}.`);
    }
    for (const type of Object.keys(used)) if (used[type] > ((level.inventory || {})[type] || 0))
      errors.push(`Bauteil-Limit überschritten: ${LABEL[type]} (${used[type]}/${(level.inventory || {})[type] || 0}).`);
    const owner = new Map();
    for (const [si, source] of level.sources.entries()) {
      const line = source.raw ? `W${si}` : source.id; // mehrere Werksquellen haben dieselbe Kennung, aber getrennte Leitungen
      const route = { id: source.id, color: source.color, ok: false, reason: "", path: [], open: [], errAt: null };
      const reached = new Set();
      const claim = i => { if (owner.has(i) && owner.get(i) !== line) return false; owner.set(i, line); return true; };
      // Ein Ast der Leitung (Splitter starten zwei Äste). Rückgabe: Fehlertext oder "" bei Erfolg.
      // cur = Strom an dieser Stelle; ändert sich nur bei Werksleitungen im Umspanner
      const walk = (x, y, z, out, seen, cur) => {
        const tag = source.raw ? g => Object.assign(g, { id: cur.id, color: cur.color }) : g => g;
        for (let step = 0; step < N * layers * 2; step++) {
          const px = x, py = y, pz = z;
          x += DELTA[out].x; y += DELTA[out].y;
          if (x < 0 || y < 0 || x >= cols || y >= rows) return "Der Fluss verlässt das Spielfeld.";
          const i = at(x, y, z), entry = OPP(out), f = fixed.get(i);
          const fail = t => { if (route.errAt === null) route.errAt = i; return t; };
          if (f && f.kind === "wall") return fail("Der Fluss trifft auf ein Hindernis.");
          if (f && f.kind === "source") return fail("Der Fluss trifft auf eine andere Quelle.");
          // Ventil (seit V2.29.0 auf Etagen): festes Feld, nur Leitung seiner Kennung, nur in Pfeilrichtung, Pflicht
          if (f && f.kind === "valve") {
            const v = f.data;
            if (v.id !== cur.id) return fail(`Das Ventil ${v.id} sperrt Leitung ${cur.id}, es ist nur für ${v.id}.`);
            if (v.dir !== out) return fail(`Das Ventil ${v.id} lässt Strom nur in Pfeilrichtung durch.`);
            if (seen.has(i)) return fail("Kreislauf erkannt.");
            seen.add(i); route.path.push(tag({ index: i, x, y, z, kind: "pipe", type: "valve", rotation: (v.dir + 1) % 2, entry, exit: out }));
            continue;
          }
          if (f && f.kind === "trafo") {
            const t = f.data;
            if (!cur.raw) return fail("Der Umspanner nimmt nur Werksstrom (W).");
            if (t.in !== entry) return fail("Hier ist nicht der Eingang des Umspanners.");
            if (!level.targets.some(q => q.id === t.id)) return fail(`Für ${t.id} gibt es noch keine Senke.`); // V2.71.0: Umspanner für eine spätere Phase
            if (seen.has(i)) return fail("Kreislauf erkannt.");
            seen.add(i);
            if (!claim(i)) return fail("Der Umspanner ist schon belegt.");
            cur = { id: t.id, color: t.color, raw: false }; out = t.out;
            route.path.push(tag({ index: i, x, y, z, kind: "trafo", type: "trafo", entry, exit: out }));
            continue;
          }
          if (f && f.kind === "tube") {
            if (f.end.dir !== entry) return fail(`Rohrpost ${f.data.id}: Strom muss durch die Öffnung hinein.`);
            const key = N * layers * 3 + at(f.data.a.x, f.data.a.y, f.data.a.z);
            if (seen.has(key)) return fail("Kreislauf erkannt.");
            seen.add(key);
            if (!claim(key)) return fail(`Die Rohrpost ${f.data.id} ist schon belegt.`);
            route.path.push(tag({ index: i, x, y, z, kind: "tube", type: "tube", tube: f.data.id, entry, exit: null }));
            const o = f.other; x = o.x; y = o.y; z = o.z; out = o.dir;
            route.path.push(tag({ index: at(x, y, z), x, y, z, kind: "tube-exit", type: "tube", tube: f.data.id, entry: null, exit: out }));
            continue;
          }
          if (f && f.kind === "portal") {
            const o = f.other, m = at(o.x, o.y, o.z); if (seen.has(i) || seen.has(m)) return fail("Portal-Schleife erkannt.");
            seen.add(i); seen.add(m); if (!claim(i) || !claim(m)) return fail("Zwei Farben dürfen sich kein Portal teilen.");
            route.path.push({ index: i, x, y, z, kind: "portal", type: "portal", entry, exit: out }, { index: m, x: o.x, y: o.y, z: o.z, kind: "portal-exit", type: "portal", entry: null, exit: out });
            x = o.x; y = o.y; z = o.z; continue;
          }
          if (f && f.kind === "target") {
            const t = f.data; route.path.push(tag({ index: i, x, y, z, kind: "target", entry, exit: null }));
            if (cur.raw) return fail("Senken nehmen keinen Werksstrom, erst umspannen.");
            if (t.id !== cur.id) return fail("Der Fluss erreicht die falsche Senke.");
            if (t.entry !== entry) return fail("Falsche Seite – die Senke nimmt Strom nur am Stutzen.");
            reached.add(i); return "";
          }
          const p = map.get(i);
          if (!p) { route.open.push(tag({ x, y, z, dir: out, from: at(px, py, pz) })); if (route.errAt === null) route.errAt = i; return "Leitung unterbrochen – am Pfeil geht es weiter."; }
          // Kreuzung (seit V2.28.0 auf Etagen): zwei getrennte Durchgänge Nord–Süd und West–Ost, je eine Leitung
          const key = p.type === "cross" ? N * layers * (1 + out % 2) + i : i;
          if (seen.has(key)) return fail("Kreislauf erkannt.");
          seen.add(key);
          if (!claim(key)) return fail("Zwei Farben dürfen sich kein Rohr teilen.");
          if (p.type === "cross") { route.path.push(tag({ index: i, x, y, z, kind: "pipe", type: "cross", rotation: 0, axis: out % 2, entry, exit: out })); continue; }
          if (p.type === "shaft") {
            if (shaftPort(p) !== entry) return fail("Der Schacht zeigt nicht zur Leitung – drehe ihn.");
            const m = map.get(p.link);
            if (!m) return fail("Der Schacht hat kein Gegenstück.");
            route.path.push(tag({ index: i, x, y, z, kind: "shaft", type: "shaft", entry, exit: null, link: p.link }));
            const mi = p.link; z = Math.floor(mi / N); out = shaftPort(m);
            if (seen.has(mi)) return fail("Kreislauf erkannt.");
            seen.add(mi);
            if (!claim(mi)) return fail("Zwei Farben dürfen sich kein Rohr teilen.");
            route.path.push(tag({ index: mi, x, y, z, kind: "shaft-exit", type: "shaft", entry: null, exit: out, link: i }));
            continue;
          }
          if (p.type === "splitter") {
            const sd = splitterDirections(p);
            if (sd.input !== entry) return fail("Splitter falsch gedreht – hier ist nicht sein Eingang.");
            route.path.push(tag({ index: i, x, y, z, kind: "pipe", type: "splitter", rotation: p.rotation, entry, exit: sd.outputs[0], outputs: sd.outputs }));
            const r1 = walk(x, y, z, sd.outputs[0], seen, cur), r2 = walk(x, y, z, sd.outputs[1], seen, cur);
            return forkReason(r1 || r2);
          }
          const ports = portsFor(p);
          if (!ports.includes(entry)) return fail("Ein Bauteil zeigt nicht zur Leitung – drehe es.");
          out = ports.find(d => d !== entry);
          route.path.push(tag({ index: i, x, y, z, kind: "pipe", type: p.type, rotation: p.rotation, entry, exit: out }));
        }
        return "Kreislauf erkannt.";
      };
      route.path.push({ index: at(source.x, source.y, source.z), x: source.x, y: source.y, z: source.z, kind: "source", entry: null, exit: source.out, ...(source.raw ? { id: source.id, color: source.color } : {}) });
      const reason = walk(source.x, source.y, source.z, source.out, new Set([at(source.x, source.y, source.z)]), { id: source.id, color: source.color, raw: !!source.raw });
      route.reason = reason;
      if (!reason && !source.raw) {
        const missing = level.targets.filter(t => t.id === source.id && !reached.has(at(t.x, t.y, t.z)));
        if (missing.length) route.reason = `Nicht alle Senken von ${source.id} versorgt – ${missing.length} ${missing.length === 1 ? "fehlt" : "fehlen"}.`;
      }
      // Messpunkte und Ventile (seit V2.29.0 auf Etagen): jede(s) dieser Farbe muss auf dem Weg liegen
      if (!route.reason && !source.raw) {
        const on = new Set(route.path.map(g => g.index));
        const cp = (level.checkpoints || []).filter(c => c.id === source.id && !on.has(at(c.x, c.y, c.z)));
        const vv = (level.valves || []).filter(v => v.id === source.id && !on.has(at(v.x, v.y, v.z)));
        if (cp.length) route.reason = `Leitung ${source.id} muss durch ${cp.length === 1 ? "ihren Messpunkt" : "alle Messpunkte"} laufen.`;
        else if (vv.length) route.reason = `Leitung ${source.id} muss durch ${vv.length === 1 ? "ihr Ventil" : "alle Ventile"} laufen.`;
        if (route.reason && route.errAt === null) { const o = cp[0] || vv[0]; route.errAt = at(o.x, o.y, o.z); }
      }
      route.ok = !route.reason;
      routes.push(route);
    }
    // Werksleitungen gemeinsam prüfen: Welche von ihnen eine Senke, einen Messpunkt oder ein Ventil versorgt, ist frei.
    const raw = routes.filter((r, i) => level.sources[i].raw);
    if (raw.length && raw.every(r => r.ok)) {
      // V2.71.0: Messpunkte und Ventile einer Farbe zählen erst, wenn es eine Senke dafür gibt (Phasen-Missionen)
      const ids = new Set(["W", ...(level.trafos || []).map(t => t.id).filter(id => level.targets.some(q => q.id === id))]), on = new Set(raw.flatMap(r => r.path.map(g => g.id + ":" + g.index)));
      const miss = list => (list || []).find(o => ids.has(o.id) && !on.has(o.id + ":" + at(o.x, o.y, o.z)));
      const t = miss(level.targets), c = miss(level.checkpoints), v = miss(level.valves), o = t || c || v, last = raw[raw.length - 1];
      if (o) Object.assign(last, { ok: false, errAt: at(o.x, o.y, o.z), reason: t ? `Senke ${o.id} bekommt noch keinen Strom.` : c ? `Strom ${o.id} muss durch seinen Messpunkt laufen.` : `Strom ${o.id} muss durch sein Ventil laufen.` });
    }
    const ok = !errors.length && routes.every(r => r.ok);
    return { ok, errors, routes };
  }

  // V2.62.0: Auto-Ausrichtung auf Etagen-Brettern (Story). Berücksichtigt stromführende Enden, Quellen, Senken (Stutzen und Farbe),
  // Ventile, Rohrpost-Öffnungen, lose Nachbarteile sowie Rand und Hindernisse. Rückgabe: rotation (bei Schacht zusätzlich
  // linkRotation), aligned = es gab einen Anhaltspunkt, open = der Ausgang ist nur geraten (kein Nachbar gibt ihn vor),
  // turned = {index, rotation}: ein früher geratenes Teil (guessed: Feld → Drehung), das nun zum neuen Teil zeigen soll.
  function suggestLayer(level, placements, index, type, preferred = 0, opts = {}) {
    const { cols, rows, layers } = level, N = cols * rows, map = new Map(placements);
    const at = (x, y, z) => (z * rows + y) * cols + x, pos = i => [i % cols, Math.floor(i % N / cols), Math.floor(i / N)];
    const key = o => at(o.x, o.y, o.z), fixed = new Map();
    for (const o of level.walls || []) fixed.set(key(o), { kind: "wall" });
    for (const o of level.sources) fixed.set(key(o), { kind: "source", o });
    for (const o of level.targets) fixed.set(key(o), { kind: "target", o });
    for (const o of level.valves || []) fixed.set(key(o), { kind: "valve", o });
    for (const t of level.tubes || []) for (const e of [t.a, t.b]) fixed.set(key(e), { kind: "tube", o: e });
    for (const o of level.trafos || []) fixed.set(key(o), { kind: "trafo", o });
    for (const p of level.fixedPortals || []) fixed.set(key(p), { kind: "portal", o: level.fixedPortals.find(q => q !== p && q.pairId === p.pairId) || p });
    const step = (i, d) => { const [x, y, z] = pos(i), nx = x + DELTA[d].x, ny = y + DELTA[d].y; return nx < 0 || ny < 0 || nx >= cols || ny >= rows ? -1 : at(nx, ny, z); };
    const analyse = () => { // offene Enden je Feld und Farbe der stromführenden Teile
      const tips = new Map(), color = new Map(), reached = new Set();
      for (const r of simulateLayers(level, map).routes) {
        for (const o of r.open) { const k = at(o.x, o.y, o.z); if (!fixed.has(k) && !tips.has(k)) tips.set(k, { dir: o.dir, id: o.id || r.id, from: o.from }); }
        for (const g of r.path) { if (g.kind === "target") reached.add(g.index); else if (!color.has(g.index)) color.set(g.index, g.id || r.id); }
      }
      return { tips, color, reached };
    };
    let A = analyse(), turned = null;
    const ports = p => p.type === "shaft" ? [shaftPort(p)] : p.type === "splitter" ? [splitterDirections(p).input, ...splitterDirections(p).outputs] : p.type === "cross" ? [0, 1, 2, 3] : portsFor(p);
    // Früher geratenes Teil neben dem neuen Feld nachführen: Eingang bleibt, der Ausgang zeigt zum neuen Teil
    const link = type === "shaft" ? opts.link : undefined;
    if (!A.tips.has(index) && opts.guessed && !(link !== undefined && A.tips.has(link))) for (let d = 0; d < 4 && !turned; d++) {
      const n = step(index, d), p = n < 0 ? null : map.get(n); if (!p || opts.guessed.get(n) !== p.rotation) continue;
      const tip = [...A.tips.values()].find(t => t.from === n); if (!tip) continue; // Ausgang muss noch ins Leere zeigen
      const want = OPP(d); let r = -1;
      if (p.type === "shaft") r = mod4(want - DIR.E);
      else if (p.type === "elbow") { const entry = portsFor(p).find(q => q !== tip.dir); r = [0, 1, 2, 3].find(q => { const c = portsFor({ type: "elbow", rotation: q }); return c.includes(entry) && c.includes(want); }); }
      if (r === undefined || r < 0) continue;
      map.set(n, { ...p, rotation: r }); turned = { index: n, rotation: r }; A = analyse();
    }
    // Bewertung einer Seite: >0 = Anschluss passt, <0 = Sackgasse; role "in"/"out" nur, wenn die Flussrichtung feststeht
    const side = (i, d, id, role) => {
      const n = step(i, d); if (n < 0) return -8;
      const f = fixed.get(n), foreign = o => id && o.id && o.id !== id;
      if (f) {
        if (f.kind === "wall") return -8;
        if (f.kind === "source") return f.o.out === OPP(d) && !foreign(f.o) && role !== "out" ? 10 : -8;
        if (f.kind === "target") return f.o.entry === OPP(d) && !foreign(f.o) && role !== "in" && !A.reached.has(n) ? 10 : -8;
        if (f.kind === "valve") return foreign(f.o) || f.o.dir % 2 !== d % 2 || (role === "out" && f.o.dir !== d) || (role === "in" && f.o.dir === d) ? -8 : 10;
        if (f.kind === "trafo") { // Eingang nur für Werksstrom, Ausgang nur für die Zielfarbe
          if (f.o.in === OPP(d)) return (!id || id === "W") && role !== "in" && !A.color.has(n) ? 10 : -8;
          return f.o.out === OPP(d) && (!id || id === f.o.id) && role !== "out" ? 10 : -8;
        }
        if (f.kind === "portal") { // schon genutzt oder am Partner geht es nicht weiter: Sackgasse
          if (A.color.has(n)) return -8;
          const m = step(key(f.o), role === "in" ? OPP(d) : d), g = m < 0 ? null : fixed.get(m); return m < 0 || (g && (g.kind === "wall" || g.kind === "source")) ? -8 : 6;
        }
        return f.o.dir === OPP(d) ? 6 : -8;
      }
      const p = map.get(n); if (!p) return 0;
      if (id && A.color.has(n) && A.color.get(n) !== id) return -8;
      return !ports(p).includes(OPP(d)) ? -6 : p.type === "cross" ? 4 : 9;
    };
    // Kleiner Zuschlag, wenn die Seite einer noch offenen Senke derselben Farbe auf dieser Etage näher kommt (nur bei Gleichstand wirksam)
    const pull = (i, d, id) => {
      const [x, y, z] = pos(i); let best = 0;
      const goals = id === "W" ? (level.trafos || []).filter(t => !A.color.has(key(t)) && level.targets.some(q => q.id === t.id)).map(t => ({ ...t, entry: t.in })) : level.targets.filter(t => t.id === id && !A.reached.has(key(t)));
      for (const t of goals) if (id && t.z === z) {
        const gx = t.x + DELTA[t.entry].x - x, gy = t.y + DELTA[t.entry].y - y; best = Math.max(best, gx * DELTA[d].x + gy * DELTA[d].y > 0 ? 1 : 0); }
      return best;
    };
    const pick = list => { let b = null; for (const c of list) if (!b || c.score > b.score + 1e-9) b = c; return b; };
    const order = [0, 1, 2, 3].map(k => mod4(preferred + k)), tip = A.tips.get(index), id = tip && tip.id;
    if (type === "shaft") {
      const other = A.tips.get(link), col = id || (other && other.id);
      const single = (i, t, avoid, role) => t ? { rotation: mod4(OPP(t.dir) - DIR.E), score: 10, hit: true }
        : pick([0, 1, 2, 3].map(k => mod4(avoid + k)).map(d => { const v = side(i, d, col, role); return { rotation: mod4(d - DIR.E), score: v + 0.5 * pull(i, d, col), hit: v > 0 }; }));
      // Der Ausgang läuft ohne anderen Anhaltspunkt in Flussrichtung weiter
      const a = single(index, tip, other ? other.dir : DIR.W, tip ? "in" : other ? "out" : undefined), b = single(link, other, tip ? tip.dir : DIR.E, other ? "in" : tip ? "out" : undefined);
      return { rotation: a.rotation, linkRotation: b.rotation, aligned: a.hit || b.hit, open: !!tip && !b.hit, turned };
    }
    if (type === "cross") return { rotation: 0, aligned: !!tip, open: false, turned };
    const cand = order.map(r => {
      const p = { type, rotation: r }, sd = type === "splitter" ? splitterDirections(p) : null, all = ports(p), entry = tip ? OPP(tip.dir) : sd ? sd.input : -1;
      if (tip && (sd ? sd.input !== entry : !all.includes(entry))) return null;
      let score = 0, hit = !!tip, out = 0;
      for (const d of all) { if (tip && d === entry) continue; const v = side(index, d, id, d === entry ? "in" : tip || sd ? "out" : undefined); score += v + 0.5 * pull(index, d, id); if (v > 0) { hit = true; if (d !== entry) out++; } }
      return { rotation: r, score, hit, out };
    }).filter(Boolean);
    const best = pick(cand);
    return { rotation: best.rotation, aligned: best.hit, open: !!tip && type === "elbow" && !best.out, turned };
  }

  // V2.64.0: Einsätze (eine Ebene, ohne z) für die Logik der Etagen-Bretter aufbereiten
  function flat(level) {
    const z = o => ({ ...o, z: 0 }), r = { ...level, layers: 1 };
    for (const k of ["sources", "targets", "walls", "valves", "checkpoints", "fixedPortals"]) r[k] = (level[k] || []).map(z);
    return r;
  }
  // V2.64.0: Feld, an dem es nach einem fehlgeschlagenen Test hakt (Einsätze); -1 = kein Fehler gefunden
  function faultCell(level, placements) {
    const L = flat(level), res = simulateLayers(L, placements), bad = res.routes.find(r => !r.ok); if (!bad) return -1;
    if (bad.errAt !== null) return bad.errAt;
    const on = new Set(bad.path.map(g => g.index)), miss = /^Nicht alle Senken/.test(bad.reason) && level.targets.find(t => t.id === bad.id && !on.has(indexOf(t.x, t.y, level.cols)));
    return miss ? indexOf(miss.x, miss.y, level.cols) : bad.path[bad.path.length - 1].index;
  }

  // V2.71.0: Quellen und Senken einer Phasen-Mission. Farben erscheinen mit ihrer Phase (phases[k].ids); Werksquellen heißen alle W und
  // tragen deshalb die Nummer ihrer Phase im Feld phase (fehlt = von Anfang an).
  function phaseHas(m, p, o) { return o.raw ? (o.phase || 0) <= p : m.phases.slice(0, p + 1).some(q => q.ids.includes(o.id)); }
  function phaseNew(m, p, o) { return p > 0 && phaseHas(m, p, o) && !phaseHas(m, p - 1, o); }

  root.HydraEngine = Object.freeze({ DIR, OPP, PIECES, portsFor, splitterDirections, indexOf, validateLevel, simulate, solutionMap, withFixed, simulateLayers, shaftPort, suggestLayer, flat, faultCell, phaseHas, phaseNew });
})(typeof window !== "undefined" ? window : globalThis);
