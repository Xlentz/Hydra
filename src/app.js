(function(){
"use strict";
const Engine=window.HydraEngine, Levels=window.HydraLevels;
const $=s=>document.querySelector(s);
const DIRNAME=["Norden","Osten","Süden","Westen"];
const SAVE_KEY="hydra-logic-v2-save";
const cloneData=value=>JSON.parse(JSON.stringify(value));
const defaultSave={version:2,xp:0,levels:{},settings:{reducedMotion:false,sound:false,autoConnect:true,unlockAll:false}};
let saveData=loadSave(),view="home",currentLevel=null,placements=new Map(),history=[],selectedCell=null,selectedType="straight",rotation=0,lastResult=null,flowing=false,hintIndex=0,switchVerified=new Set(),hintsUsed=0,failedTests=0,lastFocus=null;
function loadSave(){try{const v=JSON.parse(localStorage.getItem(SAVE_KEY)||"null");if(v&&v.version===2)return {...defaultSave,...v,settings:{...defaultSave.settings,...v.settings}};}catch(e){}return cloneData(defaultSave)}
function persist(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(saveData));}catch(e){toast("Speichern nicht möglich","Der Browser blockiert möglicherweise lokalen Speicher.")}}
function levelProgress(id){return saveData.levels[id]||{completed:false,stars:0,bestPieces:null,board:[]}}
function inventoryUsed(type,map=placements){let n=0;for(const piece of map.values())if(piece.type===type)n++;return n}
function inventoryRemaining(type,map=placements){return Math.max(0,(currentLevel?.inventory?.[type]||0)-inventoryUsed(type,map))}
function inventorySummary(){return Object.entries(Engine.PIECES).filter(([type])=>(currentLevel.inventory[type]||0)>0).map(([type,p])=>`${p.label} ${inventoryRemaining(type)}/${currentLevel.inventory[type]}`).join(" · ")}
function saveBoard(){if(!currentLevel)return;const p=levelProgress(currentLevel.id);p.board=[...placements.entries()].map(([index,piece])=>({index,...piece}));if(currentLevel.boardVersion)p.boardVersion=currentLevel.boardVersion;if(currentLevel.switchChallenge)p.switchVerifiedBranches=[...switchVerified];else delete p.switchVerifiedBranches;saveData.levels[currentLevel.id]=p;persist()}
function resetSwitchVerification(){if(currentLevel?.switchChallenge)switchVerified.clear()}
function allCompleted(){return Levels.filter(l=>levelProgress(l.id).completed).length}
function nextSuggested(){return Levels.find(l=>!levelProgress(l.id).completed)||Levels[0]}
function toast(title,msg){const el=$("#toast");if(!el)return;el.innerHTML=`<strong>${esc(title)}</strong><span>${esc(msg)}</span>`;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),3000)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
let audioContext=null;
function tactile(kind="tap"){
 const patterns={tap:8,place:12,rotate:10,success:[18,35,28],error:[35,30,35]};
 try{if("vibrate" in navigator)navigator.vibrate(patterns[kind]||8)}catch(e){}
 if(!saveData.settings.sound)return;
 try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;audioContext=audioContext||new AudioCtx();if(audioContext.state==="suspended")audioContext.resume();const now=audioContext.currentTime;const notes=kind==="success"?[660,880,1100]:kind==="error"?[180,130]:kind==="rotate"?[420]:kind==="place"?[520,720]:[360];notes.forEach((freq,i)=>{const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type="sine";osc.frequency.setValueAtTime(freq,now+i*.075);gain.gain.setValueAtTime(.0001,now+i*.075);gain.gain.exponentialRampToValueAtTime(.055,now+i*.075+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+i*.075+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now+i*.075);osc.stop(now+i*.075+.13)})}catch(e){}
}

function show(viewName){if(view!==viewName)tactile("tap");view=viewName;render()}
function render(){
 document.body.dataset.view=view;
 const root=$("#app");
 if(view==="home")root.innerHTML=homeHTML();
 else if(view==="levels")root.innerHTML=levelsHTML();
 else if(view==="game")root.innerHTML=gameHTML();
 else if(view==="profile")root.innerHTML=profileHTML();
 else if(view==="settings")root.innerHTML=settingsHTML();
 bindCommon();
 if(view==="game")bindGame();
 if(view==="settings")bindSettings();
}
function homeHTML(){
 const p=nextSuggested(),progress=Math.round(allCompleted()/Levels.length*100);
 return `<section class="home-screen">
 <div class="topbrand"><div class="brandmark">H<span>↗</span></div><div><div class="eyebrow">FLOW PUZZLE SYSTEM</div><div class="brandname">HYDRA<span>LOGIC</span></div></div><button class="ghost-icon" data-nav="settings" aria-label="Einstellungen">⚙</button></div>
 <div class="hero">
   <div class="hero-orbit orbit-a"></div><div class="hero-orbit orbit-b"></div>
   <div class="hero-kicker">DAS PUZZLE BEGINNT MIT EINEM IMPULS</div>
   <h1>Lenke den<br><em>Fluss.</em></h1>
   <p>Verbinde Energiequellen mit den passenden Senken. Plane den Weg, setze die Rohre und bringe den Fluss ans Ziel.</p>
   <div class="hero-flow"><span class="flowdot cyan"></span><i></i><span class="flowdot cyan"></span><span class="flowdot violet"></span><i></i><span class="flowdot violet"></span></div>
   <button class="primary-btn large" id="continueBtn">${allCompleted()===Levels.length?"Erneut spielen":"Mission starten"} <span>→</span></button>
 </div>
 <div class="home-progress" aria-label="Kampagnenfortschritt"><div class="home-progress-head"><span>KAMPAGNENFORTSCHRITT</span><b>${progress}%</b></div><div class="home-progress-track"><i style="width:${progress}%"></i></div></div>
 <div class="home-stats"><div><strong>${allCompleted()}<small>/${Levels.length}</small></strong><span>Level gelöst</span></div><div><strong>${saveData.xp.toLocaleString("de-DE")}</strong><span>Erfahrungspunkte</span></div><div><strong>${progress}%</strong><span>Fortschritt</span></div></div>
 <div class="menu-grid"><button class="menu-card" data-nav="levels"><span class="menu-icon">▦</span><strong>Level auswählen</strong><small>${Levels.length} Missionen verfügbar</small></button><button class="menu-card" data-nav="profile"><span class="menu-icon">◈</span><strong>Dein Fortschritt</strong><small>XP und Erfolge</small></button></div>
 <div class="home-foot">OFFLINE SPIELBAR · LOKALER SPIELSTAND · V2.6.0</div>
 </section>`;
}
const Chapters=(window.HydraChapters&&window.HydraChapters.length)?window.HydraChapters:[{chapter:1,title:"Kampagne",from:1,to:Levels.length}];
const chapterOpen={};
function levelCardHTML(l){const p=levelProgress(l.id),lk=!isUnlocked(l.id);return `<button class="level-card ${p.completed?"done":""} ${lk?"locked":""}" data-level="${l.id}" ${lk?"disabled":""}><span class="level-number">${String(l.id).padStart(Levels.length>99?3:2,"0")}</span><span class="level-info"><strong>${esc(l.title)}</strong><small>${esc(l.sector)} · ${esc(l.difficulty)} · ${l.cols}×${l.rows}</small><span class="level-stars">${"★".repeat(p.stars)}<i>${"★".repeat(3-p.stars)}</i></span></span><span class="level-status ${p.completed?"complete":""}">${p.completed?"✓":lk?"🔒":"›"}</span></button>`}
function chaptersHTML(){
 if(Chapters.length===1)return `<div class="level-list">${Levels.map(levelCardHTML).join("")}</div>`;
 const next=nextSuggested();
 return Chapters.map(c=>{const ls=Levels.filter(l=>l.id>=c.from&&l.id<=c.to),done=ls.filter(l=>levelProgress(l.id).completed).length;
  const open=c.chapter in chapterOpen?chapterOpen[c.chapter]:(Levels.length<=40||(next&&next.id>=c.from&&next.id<=c.to));
  return `<details class="level-group" data-chapter="${c.chapter}" ${open?"open":""}><summary><span><b>Kapitel ${c.chapter}</b> · ${esc(c.title)}</span><small>${done}/${ls.length}${done===ls.length?" ✓":""}</small></summary><div class="level-list">${ls.map(levelCardHTML).join("")}</div></details>`}).join("");
}
function levelsHTML(){
 return `<section class="page-screen"><div class="page-head"><button class="back-btn" data-nav="home">←</button><div><div class="eyebrow">KAMPAGNENÜBERSICHT</div><h2>Missionen</h2></div><div class="head-spacer"></div><div class="small-progress">${allCompleted()}/${Levels.length}</div></div>
 <p class="page-intro">Jede Mission bringt eine neue Regel oder eine neue Herausforderung. Dein Fortschritt bleibt lokal gespeichert.</p><div class="campaign-progress"><div><b>${allCompleted()} / ${Levels.length}</b><span>Missionen abgeschlossen</span></div><div class="campaign-track"><i style="width:${Math.round(allCompleted()/Levels.length*100)}%"></i></div></div>
 ${chaptersHTML()}
 <div class="bottom-note">DEIN FORTSCHRITT WIRD AUTOMATISCH GESPEICHERT</div></section>`;
}
function gameHTML(){
 const l=currentLevel,p=levelProgress(l.id);
 return `<section class="game-screen">
 <header class="game-header"><button class="back-btn" id="exitGame" aria-label="Zurück">←</button><div class="game-title"><div class="eyebrow">${esc(l.sector)} · MISSION ${String(l.id).padStart(2,"0")}</div><h2>${esc(l.title)}</h2></div><div class="xp-pill">✦ ${saveData.xp} XP</div></header><div class="level-progress-line"><span>MISSION ${l.id} / ${Levels.length}</span><div><i style="width:${Math.round((l.id-1)/Levels.length*100)}%"></i></div><b>${Math.round((l.id-1)/Levels.length*100)}%</b></div>
 <div class="objective"><div class="obj-top"><span>MISSION ${String(l.id).padStart(2,"0")}</span><span>${esc(l.difficulty.toUpperCase())}</span></div><p>${esc(l.description)}</p><div class="pair-legend">${l.switchChallenge?l.switchChallenge.stages.map((stage,i)=>`<div class="pair-tag" style="--pair:var(--cyan)"><b>${i+1}</b><span>${esc(stage.label)} → ${esc((l.targets.find(t=>t.x===stage.target.x&&t.y===stage.target.y)||{}).label||"Senke")}</span><i data-switch-stage="${stage.branch}">${switchVerified.has(stage.branch)?"✓":"○"}</i></div>`).join(""):l.sources.map(s=>`<div class="pair-tag" style="--pair:${s.color}"><b>${esc(s.id)}</b><span>Quelle ${esc(s.id)}</span><i>→</i><span>Senke ${esc(s.id)}</span></div>`).join("")}</div></div>
 <div class="board-panel"><div class="board-header"><span>LEITUNGSRASTER <b>${l.cols} × ${l.rows}</b></span><span class="flow-state" id="flowState">● BEREIT</span></div><div class="board" id="board" style="--cols:${l.cols};--rows:${l.rows}" role="group" aria-label="Spielfeld">${boardHTML()}</div></div>
 <div class="control-panel"><div class="controls-title"><strong>ROHRMODULE</strong><span>Modul wählen · Feld antippen</span></div><div class="piece-picker">
  ${Object.entries(Engine.PIECES).filter(([type])=>(l.inventory[type]||0)>0).map(([type,p])=>`<button class="piece-btn ${selectedType===type?"active":""}" data-piece="${type}" ${inventoryRemaining(type)===0?"disabled":""}><span class="piece-preview">${pieceIcon(type)}</span><small>${p.label}</small><span class="piece-count" data-count="${type}">${inventoryRemaining(type)}/${l.inventory[type]}</span></button>`).join("")}
  <button class="piece-btn erase ${selectedType==="erase"?"active":""}" data-piece="erase"><span class="piece-preview">⌫</span><small>Entfernen</small></button>
 </div><div class="inventory-line"><span>INVENTAR</span><b id="inventorySummary">${esc(inventorySummary())}</b></div><div class="selected-line"><span>AKTIV</span><b id="selectedLabel">${selectedType==="erase"?"Entfernen":Engine.PIECES[selectedType].label}</b><span class="spacer"></span><button id="autoConnectBtn" class="auto-connect ${saveData.settings.autoConnect?"on":""}" aria-pressed="${!!saveData.settings.autoConnect}">AUTO ${saveData.settings.autoConnect?"AN":"AUS"}</button><span id="rotationLabel">${rotation*90}°</span><button id="rotateBtn" class="mini-rotate" aria-label="Ausgewähltes Bauteil drehen">↻</button></div>${l.switchChallenge?`<p class="module-help">WEICHE: Beide Abgänge müssen vollständig angeschlossen sein. Teste ${l.switchChallenge.stages.map(stage=>stage.label).join(" und ")} nacheinander. Tippe die Weiche an, um den Abzweig umzuschalten.</p>`:""}</div>
 <div class="game-actions"><button class="action-btn" id="undoBtn">↶ <span>Zurück</span></button><button class="action-btn" id="resetBtn">⟲ <span>Neu starten</span></button><button class="action-btn primary" id="testBtn">▶ <span>Fluss testen</span></button><button class="action-btn help" id="hintBtn">✧ <span>Hinweis</span></button></div>
 <div class="game-feedback" id="gameFeedback" role="status" aria-live="polite"><b>Bereit.</b> Quelle und Senke zeigen dir die Flussrichtung. Jedes Rohr muss an beiden Enden exakt anschließen.</div>
 <div class="game-foot"><span>${p.completed?`BESTLEISTUNG · ${p.stars} STERNE`:"NOCH NICHT ABGESCHLOSSEN"}</span><span>GESPEICHERT</span></div>
 </section>${modalHTML()}`;
}
function pieceIcon(type){
 if(type==="straight")return `<svg viewBox="0 0 48 36"><path d="M4 18H44"/></svg>`;
 if(type==="switch"||type==="splitter")return `<svg viewBox="0 0 48 36"><path d="M3 27H22L43 7M22 27H43"/><path d="M22 27V4"/></svg>`;
 if(type==="portal")return `<svg viewBox="0 0 48 36"><ellipse cx="24" cy="18" rx="17" ry="13"/><ellipse cx="24" cy="18" rx="9" ry="7"/></svg>`;
 return `<svg viewBox="0 0 48 36"><path d="M12 3V16Q12 18 15 18H44"/></svg>`;
}
function boardHTML(){
 const l=currentLevel,wallSet=new Set((l.walls||[]).map(w=>Engine.indexOf(w.x,w.y,l.cols))),sourceAt=new Map(l.sources.map(s=>[Engine.indexOf(s.x,s.y,l.cols),s])),targetAt=new Map(l.targets.map(t=>[Engine.indexOf(t.x,t.y,l.cols),t]));
 let html="";const fixedPortalAt=new Map((l.fixedPortals||[]).map(p=>[Engine.indexOf(p.x,p.y,l.cols),{type:"portal",rotation:0,pairId:p.pairId,fixed:true}]));
 for(let y=0;y<l.rows;y++)for(let x=0;x<l.cols;x++){const i=Engine.indexOf(x,y,l.cols),s=sourceAt.get(i),t=targetAt.get(i),piece=placements.get(i)||fixedPortalAt.get(i),wall=wallSet.has(i),route=routeSegment(i);
   let cls="cell"+(wall?" wall":"")+(s?" source":"")+(t?" target":"")+(piece&&piece.fixed?" fixed-portal":"")+(selectedCell===i?" selected":"")+(route?" flowed":"");
   let content=s?endpointHTML(s,true):t?endpointHTML(t,false):wall?'<span class="wall-glyph">▧</span>':piece?pipeHTML(piece,route,i):'<span class="empty-plus">+</span>';
   html+=`<button class="${cls}" data-cell="${i}" aria-label="${s?`Quelle ${s.id}, Richtung ${dirLabel(s.out)}`:t?`Senke ${t.label||t.id}, Eingang ${dirLabel(t.entry)}`:wall?"Hindernis":piece?`${Engine.PIECES[piece.type].label}, ${piece.rotation*90} Grad${piece.type==="switch"?(piece.branch===1?", Abzweig Norden":", Abzweig Osten"):piece.type==="portal"?`, ${piece.fixed?"festes ":""}Portal ${pairLabel(piece.pairId)}`:""}`:"Freies Feld"}">${content}</button>`;
 }
 return html;
}
function dirLabel(d){return ["N","E","S","W"][d]}
function endpointHTML(endpoint,isSource){
 const d=isSource?endpoint.out:endpoint.entry;
 const xy=[[50,5],[95,50],[50,95],[5,50]][d];
 const start=isSource?[50,50]:xy,end=isSource?xy:[50,50];
 const color=endpoint.color;
 return `<svg class="endpoint-svg" viewBox="0 0 100 100" style="--flow:${color}"><defs><marker id="ep${endpoint.id}${endpoint.label||""}${isSource?"s":"t"}" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${color}"/></marker></defs><circle cx="50" cy="50" r="31" fill="${color}" opacity=".11"/><path d="M${start[0]} ${start[1]} L${end[0]} ${end[1]}" stroke="${color}" stroke-width="8" stroke-linecap="round" fill="none" marker-end="url(#ep${endpoint.id}${endpoint.label||""}${isSource?"s":"t"})"/><circle cx="50" cy="50" r="12" fill="${color}"/></svg><span class="endpoint-label">${endpoint.label||((isSource?"Q":"S")+endpoint.id)}</span>`;
}
function routeSegment(index){if(!lastResult)return null;for(const r of lastResult.routes)for(const seg of r.path)if(seg.index===index)return {...seg,color:r.color,routeOk:r.ok};return null}
function coordsFor(dir){return [[50,0],[100,50],[50,100],[0,50]][dir]}
function pipeBasePath(type,rotation,id,active,piece={}){
 const d=type==="straight"?"M0 50H100":type==="switch"||type==="splitter"?"M0 50H50 M50 50V0 M50 50H100":type==="portal"?"":"M50 0V29Q50 50 71 50H100";
 const body="";
 const switchMarks=(type==="switch"||type==="splitter")?`<g transform="rotate(${rotation*90} 50 50)"><circle cx="50" cy="50" r="8" fill="#0a1a30" stroke="#d7e8f7" stroke-width="3"/><path d="M50 50L${piece.branch===1?"50 8":"92 50"}" stroke="#19e5ff" stroke-width="5" stroke-linecap="round"/><circle cx="50" cy="8" r="4" fill="${piece.branch===1?"#19e5ff":"#536d86"}"/><circle cx="92" cy="50" r="4" fill="${piece.branch===0?"#19e5ff":"#536d86"}"/></g>`:"";
 // Die beiden Lichtkanten liegen auf den Außenflanken desselben Rohrprofils.
 // Für Gerade und Bogen werden korrespondierende Offset-Pfade verwendet.
 const edgeA=(type==="straight")?"M0 42H100":"M43 0V29Q43 43 57 43H100";
 const edgeB=(type==="straight")?"M0 58H100":"M57 0V29Q57 57 71 57H100";
 return `<defs><linearGradient id="hydraMetal${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0f8ff"/><stop offset=".16" stop-color="#b9d0e4"/><stop offset=".42" stop-color="#718da8"/><stop offset=".68" stop-color="#38536e"/><stop offset=".88" stop-color="#6d89a4"/><stop offset="1" stop-color="#d6e7f5"/></linearGradient><linearGradient id="hydraFlowMetal${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3fdff"/><stop offset=".22" stop-color="var(--flow)"/><stop offset=".72" stop-color="var(--flow)"/><stop offset="1" stop-color="#31536f"/></linearGradient></defs><g transform="rotate(${rotation*90} 50 50)"><path class="pipe-metal-shadow" d="${d}"/><path class="pipe-metal" d="${d}" style="stroke:url(#${active?`hydraFlowMetal${id}`:`hydraMetal${id}`})"/><path class="pipe-inner" d="${d}"/><path class="pipe-edge-light" d="${edgeA}"/><path class="pipe-edge-light-soft" d="${edgeB}"/></g>${body}${switchMarks}`;
}
function directedPath(entry,exit){
 const p=coordsFor(entry),q=coordsFor(exit);
 if((entry+2)%4===exit)return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`;
 return `M${p[0]} ${p[1]}L${(p[0]+50)/2} ${(p[1]+50)/2}Q50 50 ${(q[0]+50)/2} ${(q[1]+50)/2}L${q[0]} ${q[1]}`;
}
function pipeHTML(piece,seg,index){
 const color=seg?.color||"#819ab6";
 let active=seg&&lastResult?.ok;
 const hasFlow=seg&&lastResult;
 let flowD=hasFlow?directedPath(seg.entry===null?seg.exit:seg.entry,seg.exit===null?seg.entry:seg.exit):"";
 const stateMark=piece.type==="portal"?`<circle cx="50" cy="50" r="29" fill="#102b48" stroke="${active?"var(--flow)":pairColor(piece.pairId)}" stroke-width="6"/><circle cx="50" cy="50" r="17" fill="none" stroke="#b28aff" stroke-width="4" stroke-dasharray="5 4"/><text x="50" y="58" text-anchor="middle" font-size="22" font-weight="900" fill="#f4f8ff">${pairLabel(piece.pairId)}</text>`:piece.type==="switch"||piece.type==="splitter"?`<g transform="rotate(${piece.rotation*90} 50 50)"><text x="50" y="77" text-anchor="middle" font-size="9" font-weight="900" fill="#dffaff">${piece.branch===1?"N":"O"}</text></g>`:"";
 return `<svg class="pipe-svg ${active?"flowing":""}" viewBox="0 0 100 100" style="--flow:${color}">${pipeBasePath(piece.type,piece.rotation,index,active,piece)}${stateMark}${active?`<defs><marker id="flowArrow${seg.index}" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L9 4.5L0 9Z" fill="${color}"/></marker></defs><path class="water-path" d="${flowD}" marker-end="url(#flowArrow${seg.index})"/>`:''}</svg>`;
}
function modalHTML(){return `<div class="modal-backdrop" id="modalBackdrop"><div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-kicker" id="modalKicker">HYDRA SYSTEM</div><h3 id="modalTitle"></h3><p id="modalBody"></p><div id="modalExtra"></div><div class="modal-actions" id="modalActions"></div></div></div>`}
function profileHTML(){const r=rankInfo(saveData.xp);
 return `<section class="page-screen"><div class="page-head"><button class="back-btn" data-nav="home">←</button><div><div class="eyebrow">PERSÖNLICHER STATUS</div><h2>Dein Fortschritt</h2></div></div><div class="profile-hero"><div class="profile-level">${esc(r.name.toUpperCase())}</div><strong>${saveData.xp.toLocaleString("de-DE")} <small>XP</small></strong><div class="profile-progress"><i style="width:${r.pct}%"></i></div><small>${esc(r.label)} · ${allCompleted()} von ${Levels.length} Missionen abgeschlossen</small></div><div class="profile-stats"><div><strong>${allCompleted()}</strong><span>Level gelöst</span></div><div><strong>${Levels.reduce((n,l)=>n+levelProgress(l.id).stars,0)}</strong><span>Sterne</span></div><div><strong>${saveData.xp}</strong><span>XP</span></div></div><button class="wide-btn" data-nav="levels">Missionen ansehen →</button></section>`;
}
function settingsHTML(){
 return `<section class="page-screen"><div class="page-head"><button class="back-btn" data-nav="home">←</button><div><div class="eyebrow">SYSTEM</div><h2>Einstellungen</h2></div></div><div class="settings-group"><label class="setting-row"><span><b>Animationen reduzieren</b><small>Weniger Bewegung und Effekte</small></span><input id="reducedMotion" type="checkbox" ${saveData.settings.reducedMotion?"checked":""}></label><label class="setting-row"><span><b>Soundeffekte</b><small>Kurzes Feedback bei Aktionen</small></span><input id="sound" type="checkbox" ${saveData.settings.sound?"checked":""}></label><label class="setting-row"><span><b>Rohre automatisch ausrichten</b><small>Neue Rohre drehen sich passend zu benachbarten offenen Anschlüssen</small></span><input id="autoConnectSetting" type="checkbox" ${saveData.settings.autoConnect?"checked":""}></label><label class="setting-row"><span><b>Alle Missionen freischalten</b><small>Sonst wird die nächste Mission erst nach der vorherigen frei</small></span><input id="unlockAll" type="checkbox" ${saveData.settings.unlockAll?"checked":""}></label></div><div class="settings-group"><h3>Spielstand</h3><button class="wide-btn" id="exportSave">Spielstand exportieren ↓</button><label class="wide-btn file-btn">Spielstand importieren ↑<input id="importSave" type="file" accept="application/json"></label><button class="wide-btn danger" id="resetAll">Gesamten Fortschritt zurücksetzen</button></div><p class="bottom-note">Hydra-Logic V2.6.0 · Läuft lokal ohne externe Bibliotheken. Mit levelbezogenem Bauteil-Inventar, Zwei-Phasen-Weiche, Splitter und Portalen.</p></section>`;
}
function bindCommon(){
 document.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>show(b.dataset.nav));
 if($("#continueBtn"))$("#continueBtn").onclick=()=>startLevel(nextSuggested().id);
 document.querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>startLevel(Number(b.dataset.level)));
 document.querySelectorAll("details.level-group").forEach(d=>d.addEventListener("toggle",()=>{chapterOpen[d.dataset.chapter]=d.open}));
}
function startLevel(id){
 if(!isUnlocked(id)){toast("Mission gesperrt","Schließe zuerst die vorherige Mission ab oder schalte alle Missionen in den Einstellungen frei.");return}
 currentLevel=Levels.find(l=>l.id===id);if(!currentLevel)return;
 const valid=Engine.validateLevel(currentLevel);if(!valid.valid){alert(valid.errors.join("\n"));return}
 const p=levelProgress(id),boardNeedsMigration=!!currentLevel.boardVersion&&p.boardVersion!==currentLevel.boardVersion,storedBoard=boardNeedsMigration?[]:p.board,loaded=(Array.isArray(storedBoard)?storedBoard:[]).filter(v=>Number.isInteger(v.index)&&v.index>=0&&v.index<currentLevel.cols*currentLevel.rows&&Engine.PIECES[v.type]&&Number.isInteger(v.rotation)&&v.rotation>=0&&v.rotation<=3);const accepted=[],counts={};for(const v of loaded){counts[v.type]=(counts[v.type]||0)+1;if(counts[v.type]<=(currentLevel.inventory[v.type]||0))accepted.push(v);}placements=new Map(accepted.map(v=>[v.index,{type:v.type,rotation:v.rotation,...(v.type==="switch"?{branch:v.branch===1?1:0}:{}),...(v.type==="portal"?{pairId:v.pairId}:{})}]));
 normalizePairIds();switchVerified=new Set(!boardNeedsMigration&&currentLevel.switchChallenge&&Array.isArray(p.switchVerifiedBranches)?p.switchVerifiedBranches.filter(v=>[0,1].includes(v)):[]);
 if(boardNeedsMigration){p.boardVersion=currentLevel.boardVersion;p.board=[];p.switchVerifiedBranches=[];saveData.levels[id]=p;persist()}
 history=[];selectedCell=null;selectedType="straight";rotation=0;lastResult=null;flowing=false;hintIndex=0;hintsUsed=0;failedTests=0;show("game");
}
function bindGame(){
 $("#exitGame").onclick=()=>{saveBoard();show("levels")};
 $("#board").querySelectorAll("[data-cell]").forEach(b=>b.onclick=()=>tapCell(Number(b.dataset.cell)));
 document.querySelectorAll("[data-piece]").forEach(b=>b.onclick=()=>{selectedType=b.dataset.piece;selectedCell=null;rotation=0;refreshGame();});
 $("#rotateBtn").onclick=rotateSelection;
 $("#autoConnectBtn").onclick=toggleAutoConnect;
 $("#undoBtn").onclick=undo;
 $("#resetBtn").onclick=()=>confirmModal("Mission neu starten","Alle aktuell platzierten Rohre dieses Levels entfernen?",()=>{placements.clear();history=[];selectedCell=null;lastResult=null;resetSwitchVerification();saveBoard();refreshGame();setFeedback("Raster zurückgesetzt.","Setze die Leitungen neu.")});
 $("#testBtn").onclick=runFlow;
 $("#hintBtn").onclick=showHint;
 $("#modalBackdrop").onclick=e=>{if(e.target.id==="modalBackdrop")closeModal()};
}
function refreshGame(){const old=$("#board");if(!old)return;old.innerHTML=boardHTML();old.querySelectorAll("[data-cell]").forEach(b=>b.onclick=()=>tapCell(Number(b.dataset.cell)));document.querySelectorAll("[data-piece]").forEach(b=>{b.classList.toggle("active",b.dataset.piece===selectedType);const isErase=b.dataset.piece==="erase";const left=isErase?null:inventoryRemaining(b.dataset.piece);b.disabled=isErase?false:left===0;const count=b.querySelector("[data-count]");if(count)count.textContent=`${left}/${currentLevel.inventory[b.dataset.piece]||0}`;});const inv=$("#inventorySummary");if(inv)inv.textContent=inventorySummary();document.querySelectorAll("[data-switch-stage]").forEach(el=>{el.textContent=switchVerified.has(Number(el.dataset.switchStage))?"✓":"○"});$("#selectedLabel").textContent=selectedType==="erase"?"Entfernen":Engine.PIECES[selectedType].label;$("#rotationLabel").textContent=(rotation*90)+"°";const autoBtn=$("#autoConnectBtn");if(autoBtn){autoBtn.textContent=`AUTO ${saveData.settings.autoConnect?"AN":"AUS"}`;autoBtn.classList.toggle("on",!!saveData.settings.autoConnect);autoBtn.setAttribute("aria-pressed",String(!!saveData.settings.autoConnect));}refreshFlowState();saveBoard()}
function tapCell(index){
 const x=index%currentLevel.cols,y=Math.floor(index/currentLevel.cols);
 const isFixed=currentLevel.sources.some(s=>s.x===x&&s.y===y)||currentLevel.targets.some(t=>t.x===x&&t.y===y)||(currentLevel.walls||[]).some(w=>w.x===x&&w.y===y)||(currentLevel.fixedPortals||[]).some(p=>p.x===x&&p.y===y);
 if(isFixed){setFeedback("Feld belegt.","Quelle, Senke, Hindernisse und feste Portale lassen sich nicht ändern.");return}
 const prior=placements.get(index);
 if(prior&&prior.type==="portal"&&selectedType==="portal"){repairPortal(index);return}
 if(prior){pushHistory();tactile(selectedType==="erase"?"tap":"rotate");if(selectedType==="erase"){placements.delete(index);resetSwitchVerification();selectedCell=null;setFeedback("Rohr entfernt.","Das Feld ist wieder frei.");}else if(prior.type==="switch"){prior.branch=prior.branch===1?0:1;selectedCell=index;rotation=prior.rotation;setFeedback("Weiche umgestellt.",prior.branch===1?"Der Abgang nach Norden ist jetzt aktiv. Teste diesen Weg mit ‚Fluss testen‘.":"Der Abgang nach Osten ist jetzt aktiv. Teste diesen Weg mit ‚Fluss testen‘.");}else{prior.rotation=(prior.rotation+1)%4;resetSwitchVerification();selectedCell=index;rotation=prior.rotation;setFeedback("Rohr gedreht.",`Neue Ausrichtung: ${rotation*90}°.`);}lastResult=null;refreshGame();return}
 if(selectedType==="erase"){setFeedback("Kein Rohr vorhanden.","Wähle ein belegtes Feld zum Entfernen.");return}
 if(inventoryRemaining(selectedType)<=0){setFeedback("Bauteil-Limit erreicht.",`Du hast alle ${currentLevel.inventory[selectedType]||0} ${Engine.PIECES[selectedType].label.toLowerCase()} dieser Mission eingesetzt. Entferne zuerst eines, um es zurückzuerhalten.`);return}
 let placedRotation=rotation, snap=null;
 if(saveData.settings.autoConnect){
  snap=Engine.suggestPlacement(currentLevel,Engine.withFixed(currentLevel,placements),index,selectedType,rotation);
  if(snap.valid&&snap.snapped)placedRotation=snap.rotation;
 }
 pushHistory();tactile("place");resetSwitchVerification();placements.set(index,{type:selectedType,rotation:placedRotation,...(selectedType==="switch"?{branch:0}:{}),...(selectedType==="portal"?{pairId:nextPairId()}:{})});selectedCell=index;rotation=placedRotation;lastResult=null;
 if(snap?.snapped&&selectedType!=="portal"){
  const directions=snap.matched.map(d=>DIRNAME[d]).join(" + ");
  const extra=snap.unmatched?.length?` ${snap.unmatched.length} weiterer Anschluss in der Umgebung bleibt offen.`:"";
  setFeedback("Rohr automatisch ausgerichtet.",`Passender Anschluss: ${directions}.${extra} Du kannst das Rohr weiterhin manuell drehen.`);
 }else{
  setFeedback(selectedType==="portal"?portalFeedback(index)[0]:"Rohr eingesetzt.",selectedType==="portal"?portalFeedback(index)[1]:saveData.settings.autoConnect?"Kein passendes offenes Rohrende in direkter Nachbarschaft gefunden; deine Ausrichtung bleibt erhalten.":"Automatische Ausrichtung ist ausgeschaltet.");
 }
 refreshGame();
}
function maxCompletedId(){return Levels.reduce((m,l)=>levelProgress(l.id).completed?Math.max(m,l.id):m,0)}
function isUnlocked(id){return !!saveData.settings.unlockAll||id<=maxCompletedId()+1}
function repairPortal(index){
 const ps=[...placements.entries()].filter(([,p])=>p.type==="portal"),k=Math.ceil(ps.length/2);
 if(k<2){setFeedback("Kein weiteres Paar vorhanden.","Setze mindestens drei Portale, um Portale einem anderen Paar zuzuordnen.");return}
 const piece=placements.get(index),old=piece.pairId,target=`P-${Number(pairLabel(old))%k+1}`;
 pushHistory();tactile("rotate");resetSwitchVerification();
 const mates=ps.filter(([i,p])=>i!==index&&p.pairId===target);
 if(mates.length>=2)mates[0][1].pairId=old;
 piece.pairId=target;selectedCell=index;lastResult=null;
 setFeedback(`Portal gehört jetzt zu Paar ${pairLabel(target)}.`,mates.length>=2?`Ein Portal von Paar ${pairLabel(target)} wurde dafür Paar ${pairLabel(old)} zugeordnet.`:"Tippe das Portal erneut an, um es dem nächsten Paar zuzuordnen.");
 refreshGame();
}
function nextPairId(){const counts={};for(const p of currentLevel.fixedPortals||[])counts[p.pairId]=2;for(const p of placements.values())if(p.type==="portal")counts[p.pairId]=(counts[p.pairId]||0)+1;const open=Object.keys(counts).find(k=>counts[k]===1);if(open)return open;let n=1;while(counts[`P-${n}`])n++;return `P-${n}`}
function pairLabel(id){const m=/(\d+)$/.exec(String(id||""));return m?m[1]:"?"}
function pairColor(id){const n=Number(pairLabel(id));return ["#ff7ab6","#c8ff4d","#f4f8ff","#ff6b6b"][(Number.isFinite(n)&&n>0?n-1:0)%4]}
function portalFeedback(index){const id=placements.get(index).pairId,n=[...placements.values()].filter(p=>p.type==="portal"&&p.pairId===id).length,l=pairLabel(id);return n>=2?[`Portal ${l} gesetzt.`,`Das Portalpaar ${l} ist geschlossen.`]:[`Portal ${l} gesetzt.`,`Setze jetzt das zweite Portal. Es erhält automatisch die Nummer ${l}.`]}
function normalizePairIds(){const map=new Map(),used=new Set((currentLevel.fixedPortals||[]).map(p=>p.pairId));const ids=[...placements.entries()].sort((x,y)=>x[0]-y[0]).filter(([,p])=>p.type==="portal").map(([,p])=>p.pairId);for(const id of ids)if(/^P-\d+$/.test(String(id)))used.add(id);for(const id of ids){if(map.has(id))continue;if(/^P-\d+$/.test(String(id))){map.set(id,id);continue}let n=1;while(used.has(`P-${n}`))n++;used.add(`P-${n}`);map.set(id,`P-${n}`)}for(const p of placements.values())if(p.type==="portal")p.pairId=map.get(p.pairId)}
const RANKS=[[0,"Rekrut"],[500,"Techniker"],[2000,"Ingenieur"],[5000,"Architekt"],[9000,"Hydra-Meister"]];
function rankInfo(xp){let i=0;for(let k=0;k<RANKS.length;k++)if(xp>=RANKS[k][0])i=k;const next=RANKS[i+1];return {name:RANKS[i][0]===0&&i===0?RANKS[0][1]:RANKS[i][1],pct:next?Math.round((xp-RANKS[i][0])/(next[0]-RANKS[i][0])*100):100,label:next?`Nächster Rang: ${next[1]} ab ${next[0].toLocaleString("de-DE")} XP`:"Höchster Rang erreicht"}}
function pushHistory(){history.push({placements:[...placements.entries()].map(([i,p])=>[i,{...p}]),selectedCell,rotation,selectedType});if(history.length>80)history.shift()}
function toggleAutoConnect(){
 saveData.settings.autoConnect=!saveData.settings.autoConnect;persist();
 const btn=$("#autoConnectBtn");
 if(btn){btn.textContent=`AUTO ${saveData.settings.autoConnect?"AN":"AUS"}`;btn.classList.toggle("on",saveData.settings.autoConnect);btn.setAttribute("aria-pressed",String(saveData.settings.autoConnect));}
 setFeedback(saveData.settings.autoConnect?"Auto-Ausrichtung aktiviert.":"Auto-Ausrichtung deaktiviert.",saveData.settings.autoConnect?"Neue Rohre richten ihre Anschlüsse an benachbarten Rohrenden aus.":"Neue Rohre behalten die manuell gewählte Drehung.");
}
function rotateSelection(){tactile("rotate");if(selectedCell!==null&&placements.has(selectedCell)){pushHistory();const p=placements.get(selectedCell);p.rotation=(p.rotation+1)%4;resetSwitchVerification();rotation=p.rotation;lastResult=null;setFeedback("Rohr gedreht.",`Ausrichtung ${rotation*90}°.`);refreshGame();}else{rotation=(rotation+1)%4;$("#rotationLabel").textContent=rotation*90+"°";setFeedback("Ausrichtung geändert.","Gilt für das nächste eingesetzte Rohr.")}}
function undo(){const s=history.pop();if(!s){setFeedback("Nichts rückgängig.","Es gibt keine vorherige Aktion.");return}placements=new Map(s.placements);resetSwitchVerification();selectedCell=s.selectedCell;rotation=s.rotation;selectedType=s.selectedType;lastResult=null;refreshGame();setFeedback("Aktion zurückgenommen.","Vorheriger Zustand wiederhergestellt.")}
function runFlow(){
 const challenge=currentLevel.switchChallenge;
 let phaseBranch;
 if(challenge){
  const sw=placements.get(Engine.indexOf(challenge.cell.x,challenge.cell.y,currentLevel.cols));
  phaseBranch=sw?.type==="switch"?(sw.branch===1?1:0):null;
  lastResult=Engine.simulate(currentLevel,placements,{phaseBranch});
 }else lastResult=Engine.simulate(currentLevel,placements);
 tactile(lastResult.ok?"success":"error");
 if(lastResult.ok&&challenge){
  switchVerified.add(phaseBranch);saveBoard();
  if(switchVerified.size<challenge.stages.length){
   const next=challenge.stages.find(stage=>!switchVerified.has(stage.branch));
   flowing=false;refreshGame();
   setFeedback(`Abgang ${lastResult.phase.label} erfolgreich geprüft.`,`Jetzt die Weiche auf ${next.label} umstellen und erneut „Fluss testen“ drücken. Der zweite Abgang muss ebenfalls funktionieren.`);
   return;
  }
 }
 flowing=lastResult.ok;
 refreshGame();
 if(lastResult.ok){
  const count=placements.size,stars=starRating(),pr=levelProgress(currentLevel.id),first=!pr.completed,previousStars=pr.stars;
  pr.completed=true;pr.stars=Math.max(previousStars,stars);pr.bestPieces=pr.bestPieces===null?count:Math.min(pr.bestPieces,count);pr.board=[...placements.entries()].map(([index,p])=>({index,...p}));
  if(first)saveData.xp+=currentLevel.xp;else if(stars>previousStars)saveData.xp+=Math.round(currentLevel.xp*.2);
  saveData.levels[currentLevel.id]=pr;persist();
  setFeedback(challenge?"Beide Weichenwege erfolgreich.":"Energiefluss stabil.",challenge?"Ost- und Nordstellung haben ihre jeweiligen Senken erreicht.":`Alle ${lastResult.routes.length} Routen erreichen die passende Senke.`);
  setTimeout(()=>showWin(stars,count),550);
 }else{
  failedTests++;const phaseLabel=lastResult.phase?.label;
  setFeedback("Kein gültiger Durchfluss.",lastResult.errors[0]||(phaseLabel?`Prüfe den ${phaseLabel}-Abgang.`:"Prüfe die Anschlüsse und die Ausrichtung deiner Rohre."));
 }
 refreshFlowState();
}
function refreshFlowState(){
 if(!$("#flowState"))return;
 if(currentLevel?.switchChallenge){
  const total=currentLevel.switchChallenge.stages.length,done=switchVerified.size;
  if(done===total){$("#flowState").textContent="● BEIDE WEGE GEPRÜFT";}
  else if(done>0){$("#flowState").textContent=`● WEICHENWEG ${done}/${total} GEPRÜFT`;}
  else if(lastResult){$("#flowState").textContent="● FLUSS UNTERBROCHEN";}
  else{$("#flowState").textContent="● BEREIT";}
  $("#flowState").classList.toggle("success",done===total);return;
 }
 if(lastResult?.ok){$("#flowState").textContent="● ALLE ROUTEN ERREICHT";$("#flowState").classList.add("success");}
 else{$("#flowState").textContent=lastResult?"● FLUSS UNTERBROCHEN":"● BEREIT";$("#flowState").classList.remove("success");}
}
function setFeedback(a,b){const el=$("#gameFeedback");if(el)el.innerHTML=`<b>${esc(a)}</b> ${esc(b)}`}
function showHint(){const hints=currentLevel.hints||[];hintIndex=Math.min(hintIndex,hints.length-1);hintsUsed=1;openModal(`HINWEIS ${hintIndex+1} / ${hints.length}`,hints[hintIndex],`<button class="action-btn" data-modal-close>Schließen</button>${hintIndex<hints.length-1?'<button class="action-btn primary" id="nextHint">Nächster Hinweis →</button>':''}`);$("#modalExtra").textContent="Hinweise senken die Sternewertung um einen Stern.";$("#nextHint")?.addEventListener("click",()=>{hintIndex=Math.min(hintIndex+1,hints.length-1);showHint()})}
function openModal(title,body,actions){tactile("tap");if(!$("#modalBackdrop").classList.contains("show"))lastFocus=document.activeElement;$("#modalTitle").textContent=title;$("#modalBody").textContent=body;$("#modalBody").classList.remove("win-message");$("#modalExtra").textContent="";$("#modalActions").innerHTML=actions||'<button class="action-btn" data-modal-close>Schließen</button>';$("#modalBackdrop").classList.add("show");document.querySelectorAll("[data-modal-close]").forEach(b=>b.onclick=closeModal);$("#modalActions button")?.focus()}
function closeModal(){$("#modalBackdrop")?.classList.remove("show");try{if(lastFocus&&document.contains(lastFocus))lastFocus.focus()}catch(e){}lastFocus=null}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#modalBackdrop")?.classList.contains("show"))closeModal()});
function confirmModal(title,body,yes){openModal(title,body,'<button class="action-btn" data-modal-close>Abbrechen</button><button class="action-btn primary" id="confirmYes">Bestätigen</button>');$("#confirmYes").onclick=()=>{closeModal();yes()}}
function starRating(){return Math.max(1,3-(hintsUsed>0?1:0)-(failedTests>3?1:0))}
function showWin(stars,count){
 const isLast=!Levels.find(l=>l.id>currentLevel.id),campaignDone=isLast&&allCompleted()===Levels.length;
 const rule=stars===3?"Ohne Hinweis und mit höchstens 3 Fehlversuchen gelöst.":"Für 3 Sterne: ohne Hinweis und mit höchstens 3 Fehlversuchen lösen.";
 openModal(campaignDone?"KAMPAGNE ABGESCHLOSSEN":"MISSION ERFÜLLT",`${campaignDone?`Du hast alle ${Levels.length} Missionen gelöst. `:"Alle Energieflüsse sind korrekt angekommen. "}Du hast ${stars} von 3 Sternen erreicht (${count} Rohre). ${rule}`,`<button class="action-btn" data-modal-close>Weiter ansehen</button><button class="action-btn primary" id="nextLevel">${isLast?"Zur Übersicht":"Nächste Mission →"}</button>`);
 const body=$("#modalBody");if(body)body.classList.add("win-message");
 $("#nextLevel").onclick=()=>{closeModal();const next=Levels.find(l=>l.id>currentLevel.id);if(next)startLevel(next.id);else show("levels")}
}
function bindSettings(){
 $("#reducedMotion").onchange=e=>{saveData.settings.reducedMotion=e.target.checked;persist();document.documentElement.classList.toggle("reduce-motion",e.target.checked);}
 $("#sound").onchange=e=>{saveData.settings.sound=e.target.checked;persist();if(e.target.checked)tactile("success")};
 $("#unlockAll").onchange=e=>{saveData.settings.unlockAll=e.target.checked;persist()};
 $("#autoConnectSetting").onchange=e=>{saveData.settings.autoConnect=e.target.checked;persist()};
 $("#exportSave").onclick=()=>{const blob=new Blob([JSON.stringify(saveData,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="hydra-logic-spielstand.json";a.click();URL.revokeObjectURL(url)};
 $("#importSave").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const v=JSON.parse(await file.text());if(v.version!==2||!v.levels||typeof v.levels!=="object"||!Number.isFinite(v.xp)||v.xp<0)throw new Error("Format");const clean=cloneData(defaultSave);clean.xp=Math.floor(v.xp);clean.settings={...clean.settings,...(v.settings||{})};for(const level of Levels){const item=v.levels[level.id];if(!item||typeof item!=="object")continue;clean.levels[level.id]={completed:!!item.completed,stars:Math.max(0,Math.min(3,Number(item.stars)||0)),bestPieces:Number.isInteger(item.bestPieces)&&item.bestPieces>=0?item.bestPieces:null,board:Array.isArray(item.board)?item.board.filter(b=>Number.isInteger(b.index)&&b.index>=0&&b.index<level.cols*level.rows&&Engine.PIECES[b.type]&&Number.isInteger(b.rotation)&&b.rotation>=0&&b.rotation<=3).map(b=>({index:b.index,type:b.type,rotation:b.rotation,...(b.type==="switch"?{branch:b.branch===1?1:0}:{}),...(b.type==="portal"&&typeof b.pairId==="string"?{pairId:b.pairId}:{})})):[],...(Number.isInteger(item.boardVersion)?{boardVersion:item.boardVersion}:{}),...(Array.isArray(item.switchVerifiedBranches)?{switchVerifiedBranches:item.switchVerifiedBranches.filter(n=>n===0||n===1)}:{})};}saveData=clean;persist();toast("Import erfolgreich","Spielstand wurde geprüft und übernommen.");show("profile")}catch(err){toast("Import fehlgeschlagen","Die Datei ist kein gültiger Hydra-Logic-V2-Spielstand.")}};
 $("#resetAll").onclick=()=>confirmModal("Fortschritt löschen?","Alle lokalen Levelergebnisse und XP werden entfernt.",()=>{saveData=cloneData(defaultSave);persist();show("home")});
}
if(saveData.settings.reducedMotion)document.documentElement.classList.add("reduce-motion");
render();
if("serviceWorker" in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js").catch(()=>{})})}
})();