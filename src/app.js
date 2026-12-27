(function(){
"use strict";
const Engine=window.HydraEngine, Levels=window.HydraLevels;
const $=s=>document.querySelector(s);
const DIRNAME=["Norden","Osten","Süden","Westen"];
const SAVE_KEY="hydra-logic-v2-save";
const cloneData=value=>JSON.parse(JSON.stringify(value));
const defaultSave={version:2,xp:0,levels:{},settings:{reducedMotion:false,sound:false,autoConnect:true,unlockAll:false}};
let saveBroken=false,lastRaw=null;
let saveData=loadSave(),view="home",currentLevel=null,placements=new Map(),history=[],selectedCell=null,selectedType="straight",rotation=0,lastResult=null,flowing=false,hintIndex=0,hintsUsed=0,failedTests=0,lastFocus=null;
// V2.63.0: Werte beim Laden prüfen (ein beschädigter Eintrag darf den Start nicht verhindern). Ein nicht lesbarer Stand wird vor dem
// Überschreiben unter eigenem Schlüssel gesichert (saveBroken → Meldung beim Start).

function xpClean(x){return Number.isFinite(x)&&x>=0?Math.min(Math.floor(x),1e9):0}
function settingsClean(v){const o={...defaultSave.settings};if(v&&typeof v==="object")for(const k in o)if(typeof v[k]==="boolean")o[k]=v[k];return o}
function levelsClean(v){const o={};if(v&&typeof v==="object")for(const k of Object.keys(v)){const it=v[k];if(!/^\d{1,5}$/.test(k)||!it||typeof it!=="object")continue;o[k]={completed:!!it.completed,stars:Math.max(0,Math.min(3,Math.floor(Number(it.stars))||0)),bestPieces:Number.isInteger(it.bestPieces)&&it.bestPieces>=0?it.bestPieces:null,...(Number.isInteger(it.boardVersion)?{boardVersion:it.boardVersion}:{})}}return o}
function loadSave(){let d=null,raw=null;try{raw=localStorage.getItem(SAVE_KEY);const v=JSON.parse(raw||"null");if(v&&v.version===2)d={...defaultSave,...v,xp:xpClean(v.xp),levels:levelsClean(v.levels),settings:settingsClean(v.settings)}}catch(e){}
 if(!d&&raw){saveBroken=true;try{localStorage.setItem(SAVE_KEY+"-defekt",raw)}catch(e){}}
 if(!d)d=cloneData(defaultSave);d.story=storyClean(d.story);return storyMigrate(d)}
// V2.36.0: Story im Spielstand (Schlüssel story, Format-Version bleibt 2). Nur bekannte Missionen (Sterne 1–3), Logbuch-Einträge
// und Entscheidungen werden übernommen; unbekannte Einträge (z. B. aus manipulierten Dateien) fallen weg.
function storyIndex(){const ms=(window.HydraStory||[]).flatMap(c=>c.missions.map(m=>({...m,chapter:c.chapter})));
 return {ms,ids:new Set(ms.map(m=>m.id)),log:new Set(ms.filter(m=>m.logbook).map(m=>m.logbook.id)),dec:Object.fromEntries(ms.filter(m=>m.decision).map(m=>[m.decision.id,m.decision.options.map(o=>o.id)]))}}
function storyClean(v){const I=storyIndex(),o={done:{}};if(!v||typeof v!=="object")return o;
 if(v.done&&typeof v.done==="object")for(const k in v.done){const n=Math.floor(Number(v.done[k]));if(I.ids.has(k)&&n>=1&&n<=3)o.done[k]=n}
 if(v.logbook&&typeof v.logbook==="object"){const l={};for(const k in v.logbook)if(I.log.has(k)&&v.logbook[k])l[k]=1;if(Object.keys(l).length)o.logbook=l}
 if(v.choices&&typeof v.choices==="object"){const c={};for(const k in v.choices)if(I.dec[k]&&I.dec[k].includes(v.choices[k]))c[k]=v.choices[k];if(Object.keys(c).length)o.choices=c}
 if(v.hint&&typeof v.hint==="object"){const h={};if(v.hint.layers)h.layers=1;if(v.hint.radio)h.radio=1;if(Object.keys(h).length)o.hint=h}
 // V2.39.0 Funkreserve: je Mission die Zahl der freigeschalteten Hinweise (2–5); Hinweis 1 ist frei und wird nicht gespeichert.
 if(v.hints&&typeof v.hints==="object"){const h={};for(const k in v.hints){const n=Math.floor(Number(v.hints[k]));if(I.ids.has(k)&&n>=2&&n<=5)h[k]=n}if(Object.keys(h).length)o.hints=h}
 // V2.41.0: angefangene Story-Bretter (story.boards[id] = [[Feld,Typ,Drehung,Verbindung?],…]); nur gültige Einträge
 if(v.boards&&typeof v.boards==="object"&&!Array.isArray(v.boards)){const B={};for(const k in v.boards){if(!I.ids.has(k)||!Array.isArray(v.boards[k]))continue;const a=[];for(const e of v.boards[k].slice(0,400)){if(!Array.isArray(e))continue;const c=Math.floor(Number(e[0])),r=Math.floor(Number(e[2])),l=e[3]==null?null:Math.floor(Number(e[3]));if(c>=0&&c<1000&&["straight","elbow","splitter","merger","cross","portal"].includes(e[1])&&r>=0&&r<=3&&(l===null||(l>=0&&l<1000)))a.push(l===null?[c,e[1],r]:[c,e[1],r,l])}if(a.length)B[k]=a}if(Object.keys(B).length)o.boards=B}
 // V2.56.0: Phasen-Missionen (story.phases[id] = {p, start, r}); nur Missionen mit Phasen, p im gültigen Bereich
 if(v.phases&&typeof v.phases==="object"&&!Array.isArray(v.phases)){const P={};for(const k in v.phases){const m=I.ms.find(x=>x.id===k),e=v.phases[k];if(!m||!m.phases||!e||typeof e!=="object")continue;const p=Math.floor(Number(e.p));if(!(p>=1&&p<m.phases.length)||!Array.isArray(e.start))continue;
  const st=[];for(const q of e.start.slice(0,400)){if(!Array.isArray(q))continue;const c=Math.floor(Number(q[0])),r=Math.floor(Number(q[2])),l=q[3]==null?null:Math.floor(Number(q[3]));if(c>=0&&c<1000&&["straight","elbow","splitter","merger","cross","portal"].includes(q[1])&&r>=0&&r<=3&&(l===null||(l>=0&&l<1000)))st.push(l===null?[c,q[1],r]:[c,q[1],r,l])}
  const r=(Array.isArray(e.r)?e.r:[]).slice(0,p).map(x=>{const n=Math.floor(Number(x));return n>=0&&n<1000?n:0});P[k]={p,start:st,r}}if(Object.keys(P).length)o.phases=P}
 for(const k of ["endings","eggs"])if(v[k]&&typeof v[k]==="object"&&!Array.isArray(v[k])){const e={};for(const x in v[k])if(/^[a-z0-9_-]{1,40}$/i.test(x)&&v[k][x])e[x]=1;if(Object.keys(e).length)o[k]=e}
 return o}
// V2.39.0 Funkreserve: 3 zu Beginn, +1 je Logbuch-Fund, erledigter Werkstatt und erreichtem Störfall-Ziel (done=2).
// Verbraucht = Summe (freigeschaltete Hinweise − 1). Nur abgeleitet gespeichert (story.hints), daher nie negativ durch alte Daten.
const RADIO_START=3;
function radioChipUpdate(){const gr=$("#gsRadio");if(gr){const n=radioInfo().left;gr.textContent="📻 "+n;gr.setAttribute("aria-label","Funkreserve "+n)}}
function radioInfo(s){s=s||storyLoad();const I=storyIndex(),done=s.done||{};let earned=RADIO_START+Object.keys(s.logbook||{}).length;
 for(const m of I.ms)if(done[m.id]&&(m.kind==="repair"||((m.fault||m.phases)&&done[m.id]>=2)))earned++;
 if((s.choices||{}).hl7==="restart")earned+=2; // V2.40.0: HL-7 neu gestartet – zwei Funksprüche zu Beginn von Akt II
 let spent=0;for(const k in s.hints||{})spent+=Math.max(0,s.hints[k]-1);return {earned,spent,left:Math.max(0,earned-spent)}}
function radioPips(n){return `<span class="radio-pips" aria-hidden="true">${"▮".repeat(Math.min(n,12))}</span>`}
// XP je Story-Mission: Kapitel 1–2 100, 3–4 200, 5 400, 6 (Hyper) 800, Werkstatt 100 – nur beim ersten Lösen.
function storyMissionXp(m){return m.kind==="repair"?100:({1:100,2:100,3:200,4:200,5:400,6:800,7:200,8:200,9:300,10:300,11:400,12:800,13:400,14:400,15:500,16:500,17:600,18:1000,19:700,20:700,21:800,22:800,23:900,24:1500,25:900,26:900,27:1000,28:1000,29:1100,30:1800,31:1200,32:1200,33:1300,34:1300,35:1400,36:2200,37:1500,38:1500,39:1600,40:1600,41:1700,42:2600}[m.chapter]||100)}
function storyXp(st){const I=storyIndex();let x=0;for(const m of I.ms)if(st&&st.done&&st.done[m.id])x+=storyMissionXp(m);return x}
// Übernahme des Prototyp-Fortschritts (V2.26.0–V2.35.x unter hydra-logic-story-proto): einmalig, bessere Sterne gewinnen,
// XP für neu hinzugekommene Lösungen gutschreiben, alter Schlüssel wird danach gelöscht.
function storyMigrate(d){let raw=null;try{raw=localStorage.getItem("hydra-logic-story-proto")}catch(e){}if(raw===null)return d;
 let p=null;try{p=storyClean(JSON.parse(raw))}catch(e){}
 if(p){const st=d.story,before=storyXp(st);for(const k in p.done)st.done[k]=Math.max(st.done[k]||0,p.done[k]);
  if(p.logbook)st.logbook={...p.logbook,...(st.logbook||{})};if(p.choices)st.choices={...p.choices,...(st.choices||{})};if(p.hint)st.hint={...p.hint,...(st.hint||{})};
  d.xp=(Number(d.xp)||0)+storyXp(st)-before}
 try{localStorage.setItem(SAVE_KEY,JSON.stringify(d));localStorage.removeItem("hydra-logic-story-proto")}catch(e){}return d}
let persistOk=true;
function persist(){try{const raw=JSON.stringify(saveData);localStorage.setItem(SAVE_KEY,raw);lastRaw=raw;persistOk=true}catch(e){persistOk=false;toast("Speichern nicht möglich","Der Browser blockiert möglicherweise lokalen Speicher.")}}
// V2.63.0: Hat ein anderes Fenster gespeichert, dessen Stand übernehmen, statt ihn beim nächsten Speichern zu überschreiben.
function syncSave(){if(!persistOk)return;let raw=null;try{raw=localStorage.getItem(SAVE_KEY)}catch(e){return}if(!raw||raw===lastRaw)return;lastRaw=raw;saveData=loadSave();
 if(view==="game")radioChipUpdate();else if(!$("#modalBackdrop.show"))render()}
function levelProgress(id){return saveData.levels[id]||{completed:false,stars:0,bestPieces:null}}
function inventoryUsed(type,map=placements){let n=0;for(const piece of map.values())if(piece.type===type&&!piece.locked)n++;return n}
function inventoryRemaining(type,map=placements){return Math.max(0,(currentLevel?.inventory?.[type]||0)-inventoryUsed(type,map))}
function inventorySummary(){return Object.entries(Engine.PIECES).filter(([type])=>(currentLevel.inventory[type]||0)>0).map(([type])=>`${toolLabel(type)} ${countText(type)}`).join(" · ")}
// Bretter werden seit V2.15.1 nicht gespeichert: Wer eine Mission verlässt, beginnt beim nächsten Mal mit leerem Brett.
function allCompleted(){return Levels.filter(l=>levelProgress(l.id).completed).length}
function nextSuggested(){for(const id of tierOrder())if(!levelProgress(id).completed&&isUnlocked(id))return Levels.find(l=>l.id===id);return Levels.find(l=>!levelProgress(l.id).completed&&isUnlocked(l.id))||Levels[0]}
function toast(title,msg){const el=$("#toast");if(!el)return;el.innerHTML=`<strong>${esc(title)}</strong><span>${esc(msg)}</span>`;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),3000)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
let audioContext=null;
function tactile(kind="tap"){
 if(navigator.userActivation&&!navigator.userActivation.hasBeenActive)return; // V2.7.5: ohne vorherige Berührung keine Vibration/Töne (Browser blockiert sie ohnehin)
 const patterns={tap:8,place:12,rotate:10,success:[18,35,28],error:[35,30,35]};
 try{if("vibrate" in navigator)navigator.vibrate(patterns[kind]||8)}catch(e){}
 if(!saveData.settings.sound)return;
 try{const AudioCtx=window.AudioContext||window.webkitAudioContext;if(!AudioCtx)return;audioContext=audioContext||new AudioCtx();if(audioContext.state==="suspended")audioContext.resume();const now=audioContext.currentTime;const notes=kind==="success"?[660,880,1100]:kind==="error"?[180,130]:kind==="rotate"?[420]:kind==="place"?[520,720]:[360];notes.forEach((freq,i)=>{const osc=audioContext.createOscillator(),gain=audioContext.createGain();osc.type="sine";osc.frequency.setValueAtTime(freq,now+i*.075);gain.gain.setValueAtTime(.0001,now+i*.075);gain.gain.exponentialRampToValueAtTime(.055,now+i*.075+.012);gain.gain.exponentialRampToValueAtTime(.0001,now+i*.075+.12);osc.connect(gain);gain.connect(audioContext.destination);osc.start(now+i*.075);osc.stop(now+i*.075+.13)})}catch(e){}
}

const BUILD=window.HydraBuild||{version:"dev",build:"dev"},UPDATE_KEY="hydra-update-attempt";
let pendingUpdate=null,swReg=null,lastUpdateCheck=0;
function canUpdate(){return /^https?:$/.test(location.protocol)}
async function checkForUpdate(manual){
 if(!canUpdate())return false;
 const now=Date.now();if(!manual&&now-lastUpdateCheck<3000)return false;lastUpdateCheck=now;
 try{
  const r=await fetch(`version.json?t=${now}`,{cache:"no-store"});
  if(!r.ok)throw new Error("HTTP "+r.status);
  const v=await r.json();
  if(!v||!v.build||v.build===BUILD.build){if(manual)toast("Aktuell",`Du nutzt bereits die neueste Version (${BUILD.version}).`);return false}
  pendingUpdate=v;
  if(view==="game")toast("Update verfügbar",`Version ${v.version} wird geladen, sobald du die Mission verlässt.`);
  else applyUpdate();
  return true;
 }catch(e){if(manual)toast("Keine Verbindung","Nach Updates kann nur online gesucht werden.");return false}
}
async function applyUpdate(){
 if(!pendingUpdate)return;
 try{const last=JSON.parse(sessionStorage.getItem(UPDATE_KEY)||"null");if(last&&last.build===pendingUpdate.build&&Date.now()-last.t<60000)return;sessionStorage.setItem(UPDATE_KEY,JSON.stringify({build:pendingUpdate.build,t:Date.now()}))}catch(e){}
 try{if(swReg)await Promise.race([swReg.update(),new Promise(r=>setTimeout(r,3000))])}catch(e){}
 // Neue Adresse statt reload(): Kein Browser-, Server- oder CDN-Cache kann eine alte Startseite liefern.
 location.replace(`${location.pathname}?v=${encodeURIComponent(pendingUpdate.build)}`);
}
// Versionsmarke nach einem Update wieder aus der Adresszeile entfernen.
try{if(/[?&]v=/.test(location.search)){const q=new URLSearchParams(location.search);q.delete("v");const rest=q.toString();window.history.replaceState(null,"",location.pathname+(rest?"?"+rest:"")+location.hash)}}catch(e){}
function show(viewName){if(view!==viewName)tactile("tap");view=viewName;render();if(pendingUpdate&&viewName!=="game")applyUpdate()}
// Zoomen verhindern: iOS Safari ignoriert „user-scalable=no“, daher Pinch-Gesten (gesture*) und Doppeltipp abfangen.
["gesturestart","gesturechange","gestureend"].forEach(t=>document.addEventListener(t,e=>e.preventDefault(),{passive:false}));
document.addEventListener("dblclick",e=>e.preventDefault(),{passive:false});
document.addEventListener("touchmove",e=>{if(e.touches&&e.touches.length>1)e.preventDefault()},{passive:false});
// Spielbrett an die tatsächlich verfügbare Höhe anpassen (iPhone: Notch, Home-Leiste, Safari-Leisten).
// Ist die Seite höher als das Fenster, wird das Brett so weit verkleinert, dass nichts scrollt (höchstens auf 60 %).
function fitBoard(){fitBoardSize();fitNames()}
// V2.67.0: Etagen-Namen der 3D-Ansicht stehen links neben der Platte und so weit hereingerückt, dass sie nicht abgeschnitten werden
function fitNames(){const p=$("#board .ly-iso");if(!p)return;const k=p.getBoundingClientRect().width/p.viewBox.baseVal.width,min=(p.closest(".board-panel")||p).getBoundingClientRect().left+8;if(!(k>0))return;
 p.querySelectorAll(".ly-name").forEach(t=>{t.removeAttribute("dx");const d=min-t.getBoundingClientRect().left;if(d>0)t.setAttribute("dx",(d/k).toFixed(1))})}
function fitBoardSize(){const b=$("#board");if(!b||view!=="game")return;b.style.maxWidth="";b.style.marginInline="";
 const fb=$("#gameFeedback"),fbMax=fb?Math.ceil(parseFloat(getComputedStyle(fb).lineHeight)*2+20):0 /* Meldung höchstens 2 Zeilen (V2.18.0) */,fbNow=fb?fb.getBoundingClientRect().height:0;
 // Unterkante des Inhalts statt scrollHeight (V2.15.0): Ohne Überlauf ist scrollHeight = Fensterhöhe, der freie Raum darunter
 // wurde dann nicht angerechnet und kleine Bretter schrumpften unnötig.
 const app=$("#app"),bottom=app?app.getBoundingClientRect().bottom+window.scrollY:document.documentElement.scrollHeight;
 const over=bottom-window.innerHeight+Math.max(0,fbMax-fbNow);if(over<=0)return;
 const cols=Number(getComputedStyle(b).getPropertyValue("--cols"))||1,rows=Math.ceil(b.querySelectorAll("[data-cell]").length/cols)||1;
 const w=b.getBoundingClientRect().width,nw=Math.max(w*.6,w-(over+2)*cols/rows);b.style.maxWidth=Math.floor(nw)+"px";b.style.marginInline="auto";}
// V2.65.0: Titel und Kopfzeile so weit verkleinern, dass nichts mit „…“ abgeschnitten wird (vorher 66 von 463 Titeln bei 390 px).
function fitHead(){for(const [q,min,wrap] of [[".gs-title .gs-kicker",8.5],[".gs-title h2",13,1],[".hs .brandname",12]]){const e=$(q);if(!e)continue;const y=e.style;y.fontSize=y.letterSpacing=y.whiteSpace=y.lineHeight="";
 let f=parseFloat(getComputedStyle(e).fontSize);const over=()=>e.scrollWidth>e.clientWidth;if(over()&&!q.startsWith(".hs"))y.letterSpacing="0";while(over()&&f>min){f-=.5;y.fontSize=f+"px"}
 if(wrap&&over()){y.whiteSpace="normal";y.lineHeight="1.1"} /* breite Ersatzschrift: lieber zwei Zeilen als „…“ */}}
// V2.71.0: Zielanzeige passt sich der Breite an – gemessen mit vollem Zähler („10/10“), damit sie beim Bauen nicht springt; zu breit = nur Buchstaben, sonst enger
function fitChips(){const c=$(".gs-chips");if(!c||!c.lastElementChild)return;const n=$("#faultCount"),t=n&&n.textContent,m=currentLevel&&currentLevel.fault&&currentLevel.fault.minChanges;if(n&&m)n.textContent=`${m}/${m}`;
 const wide=()=>c.lastElementChild.getBoundingClientRect().right>c.getBoundingClientRect().right+.5;c.classList.remove("compact","tight");if(wide())c.classList.add("compact");if(wide())c.classList.add("tight");if(n)n.textContent=t}
window.addEventListener("resize",()=>{clearTimeout(fitBoard.t);fitBoard.t=setTimeout(()=>{fitHead();fitChips();fitBoard()},80)});
function render(){
 document.body.dataset.view=view;
 const root=$("#app");
 if(view==="home")root.innerHTML=homeHTML();
 else if(view==="levels")root.innerHTML=levelsHTML();
 else if(view==="game")root.innerHTML=gameHTML();
 else if(view==="profile")root.innerHTML=profileHTML();
 else if(view==="settings")root.innerHTML=settingsHTML();
 else if(view==="handbook")root.innerHTML=handbookHTML();
 else if(view==="story")root.innerHTML=storyHTML();
 else if(view==="fault")root.innerHTML=faultHTML();
 else if(view==="tubes")root.innerHTML=tubeListHTML();
 else if(view==="phases")root.innerHTML=phaseListHTML();
 else if(view==="trafos")root.innerHTML=trafoListHTML();
 else if(view==="merges")root.innerHTML=mergeListHTML();
 else if(view==="stumps")root.innerHTML=stumpListHTML();
 else if(view==="fires")root.innerHTML=fireListHTML();
 bindCommon();
 fitHead();if(view==="game"){bindGame();fitChips();fitBoard();}
 if(view==="settings")bindSettings();
 if(view==="story")bindStory();
 if(view==="fault")bindFault();
 if(view==="tubes")bindTubes();
 if(view==="phases")bindPhases();
 if(view==="trafos")bindTrafos();
 if(view==="merges")bindMerges();
 if(view==="stumps")bindStumps();
 if(view==="fires")bindFires();
}
// Startbildschirm im Stil „Technische Leitwarte“ (V2.17.0): nächste Mission, Systemstatus je Stufe, Rang.
// Handbuch (V2.23.0): alle Bauteile, Felder und Regeln an einer Stelle. Dieselben Einträge erscheinen als Kurzerklärung,
// wenn eine Mission ein Element zum ersten Mal (in Spielreihenfolge der Stufen) enthält – einmal je App-Sitzung, solange
// die Mission nicht gelöst ist. Kein neues Feld im Spielstand.
const HB_C="#19e5ff",HB_V="#b28aff";
const HB_ICON={
 goal:`<svg viewBox="0 0 48 48"><circle cx="11" cy="24" r="8" fill="${HB_C}"/><path d="M19 24H31" stroke="${HB_C}" stroke-width="5"/><path d="M28 18L35 24L28 30Z" fill="${HB_C}"/><circle cx="40" cy="24" r="6" fill="none" stroke="${HB_C}" stroke-width="3"/></svg>`,
 straight:`<svg viewBox="0 0 48 48"><path d="M4 24H44" stroke="#7e97b1" stroke-width="12"/><path d="M4 24H44" stroke="#091421" stroke-width="5"/></svg>`,
 elbow:`<svg viewBox="0 0 48 48"><path d="M24 4V18Q24 24 30 24H44" fill="none" stroke="#7e97b1" stroke-width="12"/><path d="M24 4V18Q24 24 30 24H44" fill="none" stroke="#091421" stroke-width="5"/></svg>`,
 splitter:`<svg viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M4 30H44M24 30V6" stroke="#7e97b1" stroke-width="10"/><path d="M36 24L43 30L36 36M18 13L24 6L30 13" stroke="${HB_C}" stroke-width="3.5"/><path d="M5 25L10 30L5 35" stroke="#f4f8ff" stroke-width="3.5"/></svg>`,
 cross:`<svg viewBox="0 0 48 48"><path d="M4 24H44" stroke="${HB_C}" stroke-width="9"/><path d="M24 4V44" stroke="#0b1c30" stroke-width="15"/><path d="M24 4V44" stroke="${HB_V}" stroke-width="9"/></svg>`,
 portal:`<svg viewBox="0 0 48 48" fill="none"><circle cx="24" cy="24" r="17" stroke="#ff6fb5" stroke-width="5"/><circle cx="24" cy="24" r="9" stroke="${HB_V}" stroke-width="3" stroke-dasharray="4 3"/></svg>`,
 checkpoint:`<svg viewBox="0 0 48 48"><path d="M24 4L44 24L24 44L4 24Z" fill="none" stroke="${HB_C}" stroke-width="3.5" stroke-dasharray="6 4"/><text x="24" y="31" text-anchor="middle" font-size="18" font-weight="800" fill="${HB_C}">A</text></svg>`,
 valve:`<svg viewBox="0 0 48 48"><path d="M24 2V46" stroke="#7e97b1" stroke-width="11"/><path d="M24 1L34 12H14Z" fill="${HB_C}"/><path d="M17 45L24 38L31 45" fill="none" stroke="${HB_C}" stroke-width="3.5" stroke-linecap="round"/><rect x="13" y="14" width="22" height="20" rx="6" fill="#0b1c30" stroke="${HB_C}" stroke-width="3"/><text x="24" y="29" text-anchor="middle" font-size="13" font-weight="900" fill="${HB_C}">A</text></svg>`,
 wall:`<svg viewBox="0 0 48 48"><rect x="4" y="4" width="40" height="40" rx="6" fill="#33465f" stroke="#7d93ad" stroke-width="2"/><path d="M12 36L36 12M22 40L40 22" stroke="#4a6180" stroke-width="3"/></svg>`,
 colors:`<svg viewBox="0 0 48 48"><path d="M4 16H44" stroke="${HB_C}" stroke-width="7"/><path d="M4 32H44" stroke="${HB_V}" stroke-width="7"/></svg>`,
 controls:`<svg viewBox="0 0 48 48" fill="none" stroke="#d7e8f7" stroke-width="3" stroke-linecap="round"><rect x="8" y="8" width="32" height="32" rx="7"/><path d="M30 18a8 8 0 1 0 2 8M32 12v6h-6"/></svg>`,
 layers:`<svg viewBox="0 0 48 48" fill="none" stroke-linejoin="round"><path d="M24 30L44 38L24 46L4 38Z" fill="#0d1e33" stroke="#3b6d96" stroke-width="2"/><path d="M24 17L44 25L24 33L4 25Z" fill="#0d1e33" stroke="#3b6d96" stroke-width="2"/><path d="M24 3L44 11L24 19L4 11Z" fill="#0d1e33" stroke="${HB_C}" stroke-width="2.5"/></svg>`,
 shaft:`<svg viewBox="0 0 48 48" fill="none"><path d="M24 24H46" stroke="#04101e" stroke-width="13"/><path d="M24 24H46" stroke="${HB_C}" stroke-width="7"/><circle cx="20" cy="24" r="14" fill="#06101f" stroke="${HB_C}" stroke-width="4"/><path d="M20 14l7 9H13z" fill="${HB_C}"/><text x="20" y="35" text-anchor="middle" font-size="9" font-weight="900" fill="${HB_C}">E2</text></svg>`,
 merger:`<svg viewBox="0 0 48 48" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M3 20H45M20 20V45" stroke="#7e97b1" stroke-width="8"/><path d="M10 7H25L38 20L25 33H10Z" fill="#0b1c30" stroke="${HB_C}" stroke-width="3.5"/><path d="M17 14L23 20L17 26" stroke="#f4f8ff" stroke-width="3.5"/></svg>`,
 trafo:`<svg viewBox="0 0 48 48" fill="none" stroke-width="3"><path d="M2 24H8" stroke="#c8ff3d" stroke-dasharray="3 2"/><circle cx="18" cy="24" r="10" stroke="#c8ff3d"/><circle cx="30" cy="24" r="10" stroke="#19e5ff"/><path d="M40 24H46" stroke="#19e5ff"/></svg>`,
 fire:`<svg viewBox="0 0 48 48"><path d="M2 32H26" stroke="#ff4a2e" stroke-width="10"/><path d="M4 32H26" stroke="#ffe27a" stroke-width="3" stroke-dasharray="5 4"/><path d="M22 26L31 32L22 38Z" fill="#ff4a2e"/><circle cx="38" cy="32" r="8" fill="#0b1c30" stroke="#6d7787" stroke-width="3" stroke-dasharray="4 3"/><path transform="translate(23 -2) scale(.3)" d="M50 14C57 32 77 40 77 62A27 27 0 0 1 23 62C23 50 31 45 34 34C41 40 43 43 44 48C50 41 53 30 50 14Z" fill="#ff4a2e"/></svg>`,
 stump:`<svg viewBox="0 0 48 48" fill="none"><path d="M2 14L14 2M2 30L30 2M2 46L46 2M18 46L46 18M34 46L46 34" stroke="${HB_C}" stroke-width="2.5" opacity=".45"/><circle cx="24" cy="24" r="14" fill="#0b1c30" stroke="${HB_C}" stroke-width="3.5"/><path d="M18 18L30 30M30 18L18 30" stroke="#ff7a59" stroke-width="4" stroke-linecap="round"/></svg>`,
 tube:`<svg viewBox="0 0 48 48" fill="none"><rect x="3" y="27" width="16" height="16" rx="6" stroke="#cfe0f2" stroke-width="2.5"/><rect x="29" y="5" width="16" height="16" rx="6" stroke="#cfe0f2" stroke-width="2.5"/><path d="M11 27C11 14 24 30 37 21" stroke="#cfe0f2" stroke-width="2.5" stroke-dasharray="4 3"/></svg>`,
phase:`<svg viewBox="0 0 48 48" fill="none"><path d="M14 34V18M14 18H34" stroke="${HB_C}" stroke-width="5"/><circle cx="14" cy="36" r="8" fill="#06101f" stroke="${HB_C}" stroke-width="3.5"/><circle cx="36" cy="12" r="8" fill="#06101f" stroke="${HB_V}" stroke-width="3.5" stroke-dasharray="4 3"/><path d="M36 24v12M30 30h12" stroke="${HB_V}" stroke-width="3.5" stroke-linecap="round"/></svg>`,
fault:`<svg viewBox="0 0 48 48" fill="none"><rect x="4" y="4" width="40" height="40" rx="6" fill="#33465f" stroke="#ff7a59" stroke-width="2"/><path d="M27 4L20 18L28 24L18 44" stroke="#ff7a59" stroke-width="3" stroke-linejoin="round"/></svg>`,
 stars:`<svg viewBox="0 0 48 48"><path d="M24 5l5.6 11.8 12.9 1.7-9.5 9 2.4 12.8L24 34l-11.4 6.3 2.4-12.8-9.5-9 12.9-1.7z" fill="#ffbd59"/></svg>`
};
const HB=[
 {k:"goal",t:"Ziel",x:"Jede Quelle sendet Strom in Pfeilrichtung. Lege Rohre, bis jede Quelle alle Senken ihrer Farbe erreicht. Der Strom muss durch den Stutzen in die Senke fließen."},
 {k:"controls",t:"Bedienung",x:"Bauteil unten wählen, freies Feld antippen. Ein gesetztes Rohr erneut antippen dreht es um 90°. „Entfernen“ räumt ein Feld, „Auto an“ richtet neue Teile passend zur Leitung aus; der zuletzt gesetzte Bogen dreht sich mit, wenn du daneben weiterbaust. „Fluss testen“ prüft das Netz; klappt es nicht, ist das Feld markiert, an dem es hakt. ⓘ zeigt die Aufgabe vollständig."},
 {k:"straight",t:"Gerade",x:"Leitet den Strom geradeaus weiter."},
 {k:"elbow",t:"Bogen",x:"Lenkt den Strom um 90° ab. Jeder Bogen ist eine Richtungsänderung – zähle die Bögen im Inventar."},
 {k:"splitter",t:"Splitter",x:"Teilt den Strom: geradeaus und – in Flussrichtung gesehen – nach links. Beide Abzweige brauchen eine eigene Senke. Die Pfeile auf dem Bauteil zeigen Eingang und Ausgänge."},
 {k:"cross",t:"Kreuzung",x:"Zwei getrennte Durchgänge, Nord–Süd und West–Ost. Hier dürfen sich zwei Leitungen queren, auch zwei verschiedene Farben."},
 {k:"portal",t:"Portal",x:"Portale arbeiten paarweise (gleiche Nummer). Der Strom tritt am Partnerportal in derselben Richtung aus, in der er eingetreten ist. Feste Portale liegen schon auf dem Brett."},
 {k:"checkpoint",t:"Messpunkt",x:"Raute in der Farbe einer Leitung. Diese Leitung muss über das Feld laufen – lege dort ein passendes Rohr."},
 {k:"valve",t:"Ventil",x:"Festes Rohrstück in der Farbe einer Leitung. Diese Leitung muss hindurch, und zwar in Pfeilrichtung (Spitze = Ausgang). Für andere Farben ist es gesperrt."},
 {k:"wall",t:"Hindernis",x:"Gesperrtes Feld. Hier kann kein Rohr liegen."},
 {k:"colors",t:"Mehrere Farben",x:"Zwei Farben dürfen kein Rohr und kein Portal teilen. Einzige Ausnahme: die beiden Durchgänge einer Kreuzung."},
 {k:"layers",t:"Etagen",x:"Manche Bretter haben zwei oder mehr Etagen übereinander. Über dem Brett wählst du die Etage, die du bearbeitest; „3D“ zeigt alle Etagen auf einmal. Auf verschiedenen Etagen können sich Leitungen kreuzen, ohne sich zu berühren. Splitter, Kreuzung, Messpunkt und Ventil funktionieren auf jeder Etage wie auf einem flachen Brett."},
 {k:"shaft",t:"Schacht",x:"Verbindet zwei benachbarte Etagen an derselben Stelle. Jedes Schachtende hat einen eigenen Anschluss, den du durch Antippen drehst. Der Strom fließt durch den Anschluss des einen Endes hinein und durch den Anschluss des anderen Endes hinaus – in jede Richtung. Der Pfeil zeigt, ob das andere Ende darüber oder darunter liegt. Ob ein neuer Schacht nach oben oder unten führt, wählst du mit dem Pfeil am Schacht-Knopf: Erneut auf „Schacht“ tippen wechselt die Richtung."},
 {k:"stars",t:"Sterne",x:"3 Sterne ohne Hinweis und mit höchstens 3 Fehlversuchen. Ein Hinweis kostet einen Stern, mehr Fehlversuche ebenfalls. In der Story gibt es keine Sterne: Eine Mission ist bestanden. Hinweis 1 ist frei, jeder weitere kostet einmalig einen Funkspruch aus der Funkreserve (3 zu Beginn, je +1 für Logbuch-Funde, Werkstatt-Aufträge und erreichte Eingriffsziele)."}
];
function hbItemHTML(e){return `<div class="hb-item" data-hb="${e.k}"><span class="hb-icon" aria-hidden="true">${HB_ICON[e.k]}</span><div><b>${esc(e.t)}</b><p>${esc(e.x)}</p></div></div>`}
function handbookHTML(){return `<section class="page-screen ps">${pageHead("SPIELREGELN","Handbuch")}<div class="gs-card hb-list">${[...HB,FAULT_HB,TUBE_HB,PHASE_HB,TRAFO_HB,MERGE_HB,STUMP_HB,FIRE_HB].map(hbItemHTML).join("")}</div><button class="gs-test ps-cta" data-nav="levels">Missionen ansehen</button></section>`}
// Elemente einer Mission (Schlüssel wie im Handbuch)
function levelElements(l){const inv=l.inventory||{},k=[];if(inv.straight)k.push("straight");if(inv.elbow)k.push("elbow");if(inv.splitter)k.push("splitter");if(inv.cross)k.push("cross");
 if(inv.portal||(l.fixedPortals||[]).length)k.push("portal");if((l.checkpoints||[]).length)k.push("checkpoint");if((l.valves||[]).length)k.push("valve");if((l.walls||[]).length)k.push("wall");if(l.sources.length>1)k.push("colors");return k}
// Für jedes Element die erste Mission in Spielreihenfolge (Stufen nacheinander); die allererste Mission erklärt zusätzlich Ziel und Bedienung.
let introCache=null;
const introAt=()=>introCache||(introCache=(()=>{const m=new Map(),seen=new Set();let first=true;for(const t of Tiers)for(const id of t.ids){const l=Levels.find(x=>x.id===id);if(!l)continue;const n=levelElements(l).filter(k=>!seen.has(k));if(first){n.unshift("goal","controls");first=false}n.forEach(k=>seen.add(k));if(n.length)m.set(id,n)}return m})());
const introShown=new Set();
function maybeShowIntro(){const l=currentLevel;if(window.HYDRA_NO_INTRO||!l||introShown.has(l.id)||levelProgress(l.id).completed)return;const keys=introAt().get(l.id);if(!keys)return;introShown.add(l.id);
 const items=keys.map(k=>HB.find(e=>e.k===k)).filter(Boolean);
 openModal(items.length===1?`Neu: ${items[0].t}`:"Neu in dieser Mission","",`<button class="action-btn secondary" data-hb-all>Alle Regeln</button><button class="action-btn primary" data-modal-close>Verstanden</button>`);
 $("#modalKicker").textContent="KURZERKLÄRUNG";$("#modalBody").hidden=true;$("#modalExtra").innerHTML=`<div class="hb-list hb-modal" data-intro>${items.map(hbItemHTML).join("")}</div>`;
 document.querySelectorAll("[data-modal-close]").forEach(b=>b.onclick=closeModal);$("[data-hb-all]").onclick=showHandbookModal;$("#modalActions [data-modal-close]")?.focus()}
function showHandbookModal(){openModal("Handbuch","");$("#modalKicker").textContent="SPIELREGELN";$("#modalBody").hidden=true;$("#modalExtra").innerHTML=`<div class="hb-list hb-modal">${HB.map(hbItemHTML).join("")}</div>`}
function homeHTML(){
 const p=nextSuggested(),all=allCompleted(),done=all===Levels.length,pct=Math.round(all/Levels.length*100),rk=rankInfo(saveData.xp),pp=levelProgress(p.id);
 const stars=[0,1,2].map(k=>`<span class="${k<pp.stars?"on":""}">★</span>`).join("");
 const tiers=Tiers.map((t,ti)=>{const d=tierDone(ti),n=t.ids.length,o=tierOpen(ti),w=n?Math.round(d/n*100):0;return `<button class="hs-tier ${o?"":"locked"}" data-tier-jump="${esc(t.key)}" aria-label="${esc(t.title)}: ${d} von ${n} gelöst${o?"":", gesperrt"}"><span class="hs-tier-name">${esc(t.title)}</span><span class="hs-tier-count">${o?`${d}/${n}`:`🔒 ${d}/${n}`}</span><span class="hs-bar"><i style="width:${w}%"></i></span></button>`}).join("");
 const icon=(d)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
 return `<section class="home-screen hs">
 <div class="topbrand"><div class="brandmark"><img src="assets/hydra-logo.svg" alt="" width="44" height="44"></div><div class="hs-brand"><div class="gs-kicker">LEITWARTE · ONLINE</div><div class="brandname">HYDRA<span>LOGIC</span></div></div><button class="gs-icon-btn hb-btn" data-nav="handbook" aria-label="Handbuch: Bauteile und Regeln">${icon('<path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM17 7h2v13M8 9h6M8 13h6"/>')}</button><button class="gs-icon-btn share-icon" data-share aria-label="App teilen">${icon('<path d="M12 3v12M7.5 7.5 12 3l4.5 4.5M8 11H6v9h12v-9h-2"/>')}</button><button class="gs-icon-btn" data-nav="settings" aria-label="Einstellungen">${icon('<path d="M18.5 9.3L21.4 10.1L21.4 13.9L18.5 14.7L20 17.3L17.3 20L14.7 18.5L13.9 21.4L10.1 21.4L9.3 18.5L6.7 20L4 17.3L5.5 14.7L2.6 13.9L2.6 10.1L5.5 9.3L4 6.7L6.7 4L9.3 5.5L10.1 2.6L13.9 2.6L14.7 5.5L17.3 4L20 6.7Z"/><circle cx="12" cy="12" r="3"/>')}</button></div>
 ${storyCardHTML(icon)}
 <div class="gs-card hs-mission hs-ops">
  <div class="hs-row"><span class="gs-kicker">${done?"EINSÄTZE · ALLE GELÖST":all?"EINSÄTZE · NÄCHSTE MISSION":"EINSÄTZE · ERSTE MISSION"}</span><span class="flow-state">● BEREIT</span></div>
  ${all?"":`<p class="hs-intro">Verbinde Energiequellen mit den passenden Senken. Plane den Weg, setze die Rohre und bringe den Fluss ans Ziel.</p>`}
  <div class="hs-next"><span class="hs-label">${esc(levelLabel(p.id).toUpperCase())} · ${esc(p.sector.toUpperCase())}</span><strong>${esc(p.title)}</strong><span class="hs-meta">${p.cols} × ${p.rows} · ${esc(p.difficulty)} <span class="hs-stars" aria-label="${pp.stars} von 3 Sternen">${stars}</span></span></div>
  <button class="gs-test" id="continueBtn">${icon('<path d="M8 5v14l11-7z"/>')} ${done?"Erneut spielen":"Mission starten"}</button>
  <div class="hs-ops-status"><div class="hs-row"><span class="gs-kicker">SYSTEMSTATUS</span><span class="hs-total">${all}/${Levels.length} · ${pct} %</span></div>
  <div class="hs-tiers">${tiers}</div></div>
 </div>
 ${saveData.xp>0?rankCardHTML(rk,"hs-rank","button"):""}
 <div class="hs-nav"><button class="gs-pill" data-nav="levels">${icon('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/>')} Alle Missionen</button><button class="gs-pill" data-nav="profile">${icon('<path d="M12 3l2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8z"/>')} Fortschritt</button></div>
 <div class="home-foot">OFFLINE SPIELBAR · LOKALER SPIELSTAND · V${(window.HydraBuild||{version:"dev"}).version}</div>
 </section>`;
}
const Chapters=(window.HydraChapters&&window.HydraChapters.length)?window.HydraChapters:[{chapter:1,title:"Kampagne",from:1,to:Levels.length}];
// Stufen (V2.12.0): Die Missionsübersicht ordnet die Level nach levels/tiers.json in vier Stufen. Die Level-ID bleibt
// Schlüssel im Spielstand; angezeigt wird die Position in der Stufe („Mittel 7“). In jeder Stufe wird Mission für Mission
// freigeschaltet (Position ≤ Zahl der gelösten Missionen der Stufe), eine Stufe öffnet sich nach openAfter gelösten
// Missionen der vorherigen (oder wenn in ihr schon etwas gelöst ist). Neue Level kommen ans Ende ihrer Stufe.
const TierData=window.HydraTiers&&Array.isArray(window.HydraTiers.tiers)?window.HydraTiers:{openAfter:10,tiers:[{key:"alle",title:"Missionen",xp:0,ids:Levels.map(l=>l.id)}]};
const Tiers=TierData.tiers.map(t=>({...t,ids:t.ids.filter(id=>Levels.some(l=>l.id===id))}));
const tierPos={};Tiers.forEach((t,ti)=>t.ids.forEach((id,i)=>{tierPos[id]={ti,i}}));
function tierOrder(){return Tiers.flatMap(t=>t.ids)}
function tierDone(ti){return Tiers[ti].ids.filter(id=>levelProgress(id).completed).length}
function tierNeed(ti){return ti===0?0:Math.min(TierData.openAfter||10,Tiers[ti-1].ids.length)}
function tierOpen(ti){return ti===0||!!saveData.settings.unlockAll||tierDone(ti-1)>=tierNeed(ti)||tierDone(ti)>0}
function levelLabel(id){const p=tierPos[id];return p?`${Tiers[p.ti].title} ${p.i+1}`:`Mission ${id}`}
function nextAfter(id){const o=tierOrder(),k=o.indexOf(id);for(const n of o.slice(k+1))if(isUnlocked(n))return n;return null}
function chapterOf(id){return Chapters.find(c=>id>=c.from&&id<=c.to)}
const tierOpenUI={};
function levelCardHTML(l,num){const p=levelProgress(l.id),lk=!isUnlocked(l.id);return `<button class="level-card ${p.completed?"done":""} ${lk?"locked":""}" data-level="${l.id}" ${lk?"disabled":""} aria-label="${esc(levelLabel(l.id))}: ${esc(l.title)}"><span class="level-number">${String(num).padStart(2,"0")}</span><span class="level-info"><strong>${esc(l.title)}</strong><small>${esc(l.sector)} · ${l.cols}×${l.rows}</small><span class="level-stars">${"★".repeat(p.stars)}<i>${"★".repeat(3-p.stars)}</i></span></span><span class="level-status ${p.completed?"complete":""}">${p.completed?"✓":lk?"🔒":"›"}</span></button>`}
function tiersHTML(){
 const next=nextSuggested(),nextTi=next&&tierPos[next.id]?tierPos[next.id].ti:0;
 return Tiers.map((t,ti)=>{const done=tierDone(ti),open=tierOpen(ti),show=t.key in tierOpenUI?tierOpenUI[t.key]:ti===nextTi;
  let list="",last=null;
  t.ids.forEach((id,i)=>{const l=Levels.find(x=>x.id===id),c=chapterOf(id);if(c&&c!==last&&Chapters.length>1){list+=`<div class="level-sub">${esc(c.title)}</div>`;last=c}list+=levelCardHTML(l,i+1)});
  const lock=open?"":`<p class="tier-lock">Öffnet nach ${tierNeed(ti)} gelösten Missionen in „${esc(Tiers[ti-1].title)}“ (${tierDone(ti-1)}/${tierNeed(ti)}).</p>`;
  return `<details class="level-group" data-tier="${esc(t.key)}" ${show?"open":""}><summary><span class="ps-tier-title"><b>${esc(t.title)}</b><small>${t.xp?`${t.xp} XP je Mission`:""}${open?"":" · gesperrt"}</small></span><span class="hs-bar"><i style="width:${t.ids.length?Math.round(done/t.ids.length*100):0}%"></i></span><small class="ps-tier-count">${open?"":"🔒 "}${done}/${t.ids.length}${done===t.ids.length?" ✓":""}</small></summary>${lock}<div class="level-list">${list}</div></details>`}).join("");
}
// Unterseiten im Stil „Technische Leitwarte“ (V2.17.0): gemeinsame Kopfzeile wie im Spielbildschirm.
function pageHead(kicker,title,extra){return `<div class="gs-head ps-head"><button class="gs-icon-btn back-btn" data-nav="home" aria-label="Zurück zum Start">${ICON.back}</button><div class="gs-title"><div class="gs-kicker">${kicker}</div><h2>${title}</h2></div>${extra||""}</div>`}
function levelsHTML(){
 return `<section class="page-screen ps">${pageHead("KAMPAGNENÜBERSICHT","Missionen",`<span class="gs-xp ps-count">${allCompleted()}/${Levels.length}</span>`)}
 <p class="ps-intro">Vier Stufen von Einfach bis Experte. In jeder Stufe wird Mission für Mission frei, die nächste Stufe nach ${TierData.openAfter||10} gelösten Missionen der vorherigen.</p>
 ${tiersHTML()}
 <div class="bottom-note">DEIN FORTSCHRITT WIRD AUTOMATISCH GESPEICHERT</div></section>`;
}
const ICON={
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
 info:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
 rotate:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/></svg>',
 undo:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
 reset:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.3-5.7"/><path d="M4 4v5h5"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
 hint:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>',
 star:'<svg viewBox="0 0 24 24" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/></svg>'
};
function starsHTML(n){return [0,1,2].map(i=>`<span class="gs-star ${i<n?"on":""}">${ICON.star}</span>`).join("")}
// Werksstrom (V2.67.0): je Zielfarbe eines Umspanners ein Eintrag „W → A“
function rawChips(l){const w=l.sources.filter(s=>s.raw).length,n=l.inventory&&l.inventory.merger>0&&new Set(l.trafos.map(t=>t.id)).size===1?w:1;if(!w)return [];/* V2.79.0: keine Werksquelle, keine Anzeige; mehrere vor einem Umspanner = W×2 */return [...new Set(l.targets.map(t=>t.id))].filter(id=>l.trafos.some(t=>t.id===id)).map(id=>`<div class="gs-chip" style="--pair:${l.targets.find(t=>t.id===id).color}" title="Werksstrom → Umspanner ${esc(id)} → Senke ${esc(id)}"><span class="dot"></span><span><b class="raw">W${n>1?`×${n}`:""}</b><i class="to"> → ${esc(id)}</i></span></div>`)}
// Brenner (V2.88.0): Flamme → Stumpf
function fireChip(l){const n=l.sources.filter(s=>s.fire).length;return n?`<div class="gs-chip fire-chip" style="--pair:${FIRE}" title="Feuer → in einen Stumpf"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="${FLAME}" fill="${FIRE}"/></svg><span>${n>1?`×${n}`:""}<i class="to"> → </i><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="38" fill="none" stroke="#c3d3e6" stroke-width="10"/><path d="M36 36L64 64M64 36L36 64" stroke="#ff7a59" stroke-width="11" stroke-linecap="round"/></svg></span></div>`:""}
function objectiveChipsHTML(l){
 return (l.fault?`<div class="gs-chip fault-chip" id="faultChip" title="Eingriffe / Ziel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3L9 11L15 14L9 21" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg><span id="faultCount">${faultChanges()}/${l.fault.minChanges}</span></div>`:"")+(l.trafos&&l.trafos.length?rawChips(l):[]).join("")+fireChip(l)+l.sources.filter((s,i)=>!s.raw&&!s.fire&&l.sources.findIndex(o=>o.id===s.id)===i).map(s=>{const n=l.sources.filter(o=>o.id===s.id).length,k=l.inventory&&l.inventory.merger>0?l.targets.filter(o=>o.id===s.id).length:1;/* V2.76.0: mit Sammler auch die Zahl der Senken */return `<div class="gs-chip" style="--pair:${s.color}" title="${n>1?`${n} Quellen`:"Quelle"} ${esc(s.id)} → alle Senken ${esc(s.id)}"><span class="dot"></span><span>${esc(s.id)}${n>1?`×${n}`:""}<i class="to"> → ${esc(s.id)}${k>1?`×${k}`:""}</i></span></div>`}).join("");
}
function hintCountLabel(){const n=(currentLevel.hints||[]).length;return `${hintsUsed?Math.min(hintIndex+1,n):0}/${n}`}
function gameHTML(){
 const l=currentLevel,p=levelProgress(l.id),auto=!!saveData.settings.autoConnect;
 const toolCount=Object.keys(Engine.PIECES).filter(type=>(l.inventory[type]||0)>0).length; // ab 4 Bauteilarten wird die Leiste enger (V2.20.0)
 const tools=Object.entries(Engine.PIECES).filter(([type])=>(l.inventory[type]||0)>0).map(([type,pc])=>`<button class="piece-btn ${selectedType===type?"active":""}" data-piece="${type}" ${inventoryRemaining(type)===0?"disabled":""}>${LY()&&type==="portal"?`<i class="shaft-dir" data-shaft-dir aria-hidden="true">${shaftUp?"▲":"▼"}</i>`:""}<span class="piece-preview">${pieceIcon(type)}</span><span class="gs-tile-label">${toolLabel(type)} <b data-count="${type}">${countText(type)}</b></span></button>`).join("");
 return `<section class="game-screen gs">
 <header class="gs-head"><button class="gs-icon-btn" id="exitGame" aria-label="Zurück zur Missionsübersicht">${ICON.back}</button><div class="gs-title"><div class="gs-kicker">${l.storyLabel?esc(l.headLabel||l.storyLabel):`${esc(levelLabel(l.id).toUpperCase())} · ${esc(l.sector.toUpperCase())}`}</div><h2${l.title.length>20?' class="long"':""} title="${esc(l.title)}">${esc(l.title)}</h2></div><div class="gs-side"><div class="gs-xp">${saveData.xp.toLocaleString("de-DE")} XP</div>${l.story?`<span class="radio-chip gs-radio" id="gsRadio" aria-label="Funkreserve ${radioInfo().left}">📻 ${radioInfo().left}</span>`:l.storyLabel?"":`<span class="gs-stars" aria-label="${p.stars} von 3 Sternen">${starsHTML(p.stars)}</span>`}</div></header>
 <div class="gs-card gs-bar">
  <div class="gs-row"><div class="gs-chips">${objectiveChipsHTML(l)}</div><button id="autoConnectBtn" class="gs-pill auto-connect ${auto?"on":""}" aria-pressed="${auto}">Auto ${auto?"an":"aus"}</button><button id="infoBtn" class="gs-pill gs-info" aria-expanded="false" aria-controls="gameDesc" aria-label="Aufgabe anzeigen">${ICON.info}</button></div>
  <div class="gs-desc" id="gameDesc" hidden><p>${esc(l.description)}</p></div>
 </div>
 ${boardPanelHTML()}
 <div class="game-feedback gs-msg" id="gameFeedback" role="status" aria-live="polite"><b>Aufgabe.</b> ${esc(l.description)}</div>
 <div class="gs-dock${toolCount>=4?" crowded":""}${toolCount>=5?" packed":""}">${tools}<button class="piece-btn erase ${selectedType==="erase"?"active":""}" data-piece="erase"><span class="piece-preview"><svg viewBox="0 0 48 30" aria-hidden="true"><path d="M16 7L32 23M32 7L16 23"/></svg></span><span class="gs-tile-label">Entfernen</span></button><button id="rotateBtn" class="gs-rotate" aria-label="Ausgewähltes Bauteil drehen">${ICON.rotate}<span id="rotationLabel">${rotation*90}°</span></button></div>
 <div class="gs-actions"><button class="gs-icon-btn lg" id="undoBtn" aria-label="Rückgängig">${ICON.undo}</button><button class="gs-icon-btn lg" id="resetBtn" aria-label="Neu starten">${ICON.reset}</button><button class="gs-test" id="testBtn">${ICON.play}<span>Fluss testen</span></button><button class="gs-hint" id="hintBtn" aria-label="Hinweis anzeigen">${ICON.hint}<span id="hintCount">${hintCountLabel()}</span></button></div>
 </section>${modalHTML()}`;
}
function toggleInfo(){const d=$("#gameDesc"),b=$("#infoBtn");if(!d||!b)return;const open=d.hidden;d.hidden=!open;b.setAttribute("aria-expanded",String(open));b.setAttribute("aria-label",open?"Aufgabe ausblenden":"Aufgabe anzeigen")}
// V2.66.0: Die Aufgabe liegt über dem Brett; Tippen daneben oder Escape schließt sie, ohne ein Teil zu setzen.
document.addEventListener("click",e=>{const d=$("#gameDesc");if(!d||d.hidden||e.target.closest("#infoBtn"))return;if(!e.target.closest("button:not([data-cell])")){e.preventDefault();e.stopPropagation()}toggleInfo()},true);
document.addEventListener("keydown",e=>{const d=$("#gameDesc");if(e.key==="Escape"&&d&&!d.hidden)toggleInfo()});

function pieceIcon(type){
 if(type==="cross")return `<svg viewBox="0 0 48 36" aria-hidden="true"><path d="M4 18H17M31 18H44"/><path d="M24 3V33"/><path d="M17 12V24M31 12V24" stroke-width="2"/></svg>`;
 if(type==="straight")return `<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M5 15H43"/></svg>`;
 if(type==="splitter")return `<svg viewBox="0 0 48 36" aria-hidden="true"><path d="M3 28H43M23 28V6"/><path d="M37 22L44 28L37 34M17 12L23 5L29 12M5 23L10 28L5 33"/></svg>`;
 if(type==="merger")return `<svg viewBox="0 0 48 36" aria-hidden="true"><path d="M2 14H12M20 27V34M36 14H46"/><path d="M12 3H25L36 14L25 25H12Z" fill="currentColor" fill-opacity=".28"/></svg>`;
 if(type==="portal"&&LY())return `<svg viewBox="0 0 48 36" aria-hidden="true"><path d="M18 6h12a5 5 0 0 1 5 5v14a5 5 0 0 1-5 5H18a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z"/><path d="M24 10l4 5h-8zM24 26l4-5h-8z" fill="currentColor" stroke="none"/></svg>`;
 if(type==="portal")return `<svg viewBox="0 0 48 36"><circle cx="24" cy="18" r="14"/><path d="M24 9A9 9 0 0 1 33 18M24 27A9 9 0 0 1 15 18"/></svg>`;
 return `<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M14 4V12Q14 15 17 15H43"/></svg>`;
}
// Fluss-Vorschau: Wo will der Strom als Nächstes hin? Pfeil auf dem ersten freien Feld vor jedem offenen Leitungsende
// (Quelle, Rohr, Portal-Austritt in Eintrittsrichtung, beide Splitter-Ausgänge). Hilft bei Quelle/Senke, Portalen und Splittern.
const TIP_D=[[0,-1],[1,0],[0,1],[-1,0]];
function flowTips(){const l=currentLevel,tips=new Map();if(!l)return tips;
 const blocked=new Set([...(l.walls||[]),...l.sources,...l.targets,...(l.fixedPortals||[]),...(l.valves||[])].map(p=>Engine.indexOf(p.x,p.y,l.cols)));
 let res;try{res=Engine.simulate(l,placements)}catch(e){return tips}
 for(const r of res.routes)for(const seg of r.path){if(!["source","pipe","portal-exit"].includes(seg.kind))continue;
  const outs=seg.type==="splitter"&&seg.outputs?seg.outputs:(seg.exit!=null?[seg.exit]:[]);
  for(const o of outs){const x=seg.x+TIP_D[o][0],y=seg.y+TIP_D[o][1];if(x<0||y<0||x>=l.cols||y>=l.rows)continue;const i=Engine.indexOf(x,y,l.cols);
   if(blocked.has(i)||placements.has(i)||tips.has(i))continue;tips.set(i,{dir:o,color:r.color});}}
 return tips}
function tipHTML(t){return `<svg class="flow-tip" viewBox="0 0 100 100" aria-hidden="true" style="--tip:${t.color}"><g transform="rotate(${t.dir*90} 50 50)"><path d="M50 22 L70 50 H58 V76 H42 V50 H30 Z"/></g></svg>`}
// Messpunkt (V2.19.0): Rautenrahmen in der Farbe der Leitung, die durch das Feld laufen muss; leuchtet, sobald sie es tut.
function checkpointHTML(cp,route){const hit=!!(lastResult&&lastResult.routes.some(r=>r.id===cp.id&&r.path.some(g=>g.index===Engine.indexOf(cp.x,cp.y,currentLevel.cols))));
 return `<svg class="cp-mark${hit?" hit":""}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6L94 50L50 94L6 50Z"/><text x="50" y="${route?84:60}" text-anchor="middle">${esc(cp.id)}</text></svg>`}
// Ventil (V2.22.0): festes Rohrstück in der Farbe seiner Leitung, Pfeil zeigt die einzige erlaubte Durchflussrichtung.
const DIR_WORD=["Norden","Osten","Süden","Westen"];
function valveHTML(v,route){const active=!!(route&&lastResult&&lastResult.ok),c=v.color;
 return `<svg class="pipe-svg valve-svg${active?" flowing":""}" viewBox="0 0 100 100" aria-hidden="true" style="--flow:${c}">${pipeBasePath("straight",(v.dir+1)%2,0,active)}<g transform="rotate(${v.dir*90} 50 50)"><path d="M50 1L72 25H28Z" fill="${c}" stroke="#06121f" stroke-width="3" stroke-linejoin="round"/><path d="M35 95L50 81L65 95" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></g><rect x="27" y="29" width="46" height="44" rx="11" fill="#0b1c30" stroke="${c}" stroke-width="5"/><text x="50" y="60" text-anchor="middle" font-size="26" font-weight="900" fill="${c}">${esc(v.id)}</text></svg>`}
function boardHTML(){
 if(LY())return isoView?isoHTML():lyBoardHTML();
 const l=currentLevel,wallSet=new Set((l.walls||[]).map(w=>Engine.indexOf(w.x,w.y,l.cols))),sourceAt=new Map(l.sources.map(s=>[Engine.indexOf(s.x,s.y,l.cols),s])),targetAt=new Map(l.targets.map(t=>[Engine.indexOf(t.x,t.y,l.cols),t]));
 let html="";const tips=flowTips();const fixedPortalAt=new Map((l.fixedPortals||[]).map(p=>[Engine.indexOf(p.x,p.y,l.cols),{type:"portal",rotation:0,pairId:p.pairId,fixed:true}]));
 const cpAt=new Map((l.checkpoints||[]).map(c=>[Engine.indexOf(c.x,c.y,l.cols),{...c,color:(l.sources.find(s=>s.id===c.id)||{}).color||"#ffffff"}]));
 const valveAt=new Map((l.valves||[]).map(v=>[Engine.indexOf(v.x,v.y,l.cols),{...v,color:(l.sources.find(s=>s.id===v.id)||{}).color||"#ffffff"}]));
 for(let y=0;y<l.rows;y++)for(let x=0;x<l.cols;x++){const i=Engine.indexOf(x,y,l.cols),s=sourceAt.get(i),t=targetAt.get(i),piece=placements.get(i)||fixedPortalAt.get(i),wall=wallSet.has(i),route=routeSegment(i);
   const cp=cpAt.get(i),valve=valveAt.get(i);
   let cls="cell"+(cp?" checkpoint":"")+(valve?" valve":"")+(wall?" wall":"")+(s?" source":"")+(t?" target":"")+(piece&&piece.fixed?" fixed-portal":"")+(selectedCell===i?" selected":"")+(route?" flowed":"")+(lyErr===i?" ly-err":"");
   let content=s?endpointHTML(s,true):t?endpointHTML(t,false):wall?WALL_SVG:valve?valveHTML(valve,route):piece?pipeHTML(piece,route,i):tips.has(i)?tipHTML(tips.get(i)):'<span class="cell-dot" aria-hidden="true"></span>';
   if(cp)content=checkpointHTML(cp,route)+content;
   html+=`<button class="${cls}" data-cell="${i}"${s||t?` style="--endpoint:${(s||t).color}"`:cp?` style="--cp:${cp.color}"`:valve?` style="--valve:${valve.color}"`:""} aria-label="${cp?`Messpunkt ${cp.id}, `:""}${valve?`Ventil ${valve.id}, Durchfluss nur nach ${DIR_WORD[valve.dir]}`:s?`Quelle ${s.id}, Richtung ${dirLabel(s.out)}`:t?`Senke ${t.label||t.id}, Eingang ${dirLabel(t.entry)}`:wall?"Hindernis":piece?`${Engine.PIECES[piece.type].label}, ${piece.rotation*90} Grad${piece.type==="portal"?`, ${piece.fixed?"festes ":""}Portal ${pairLabel(piece.pairId)}`:""}`:tips.has(i)?`Freies Feld, hier fließt Strom nach ${["Norden","Osten","Süden","Westen"][tips.get(i).dir]} weiter`:"Freies Feld"}">${content}</button>`;
 }
 return html;
}
function dirLabel(d){return ["N","E","S","W"][d]}
const WALL_SVG='<svg class="plate" viewBox="0 0 100 100" aria-hidden="true"><path d="M18 82L82 18M40 88L88 40M12 60L60 12" stroke="#4a6180" stroke-width="5" opacity=".55"/><circle cx="16" cy="16" r="6" fill="#7d93ad"/><circle cx="84" cy="16" r="6" fill="#7d93ad"/><circle cx="16" cy="84" r="6" fill="#7d93ad"/><circle cx="84" cy="84" r="6" fill="#7d93ad"/></svg>';
// Quelle: gefüllter Flansch mit Austrittsstutzen. Senke: offener Ring mit Einlass. Grundstellung Stutzen Ost, Einlass West.
function endpointHTML(endpoint,isSource){
 const c=endpoint.color,id=esc(endpoint.id);
 if(endpoint.fire)return `<svg class="endpoint-svg ep-source ep-fire" viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${((endpoint.out+3)%4)*90} 50 50)"><path d="M58 34H100V66H58Z" fill="${c}"/><path d="M83 39L97 50L83 61Z" fill="#06121f"/></g><rect x="21" y="21" width="58" height="58" rx="12" fill="#0b1c30" stroke="${c}" stroke-width="6"/><path d="${FLAME}" transform="translate(19 18) scale(.62)" fill="${c}"/><path d="${FLAME}" transform="translate(36.5 43) scale(.27)" fill="#ffe27a"/></svg>`; // V2.88.0: Brenner
 if(isSource){const r=((endpoint.out+3)%4)*90;
  return `<svg class="endpoint-svg ep-source" viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${r} 50 50)"><rect x="62" y="38" width="38" height="24" rx="4" fill="${c}"/><path d="M80 42 L94 50 L80 58 Z" fill="#06121f"/></g><circle cx="50" cy="50" r="33" fill="#0b1c30" stroke="${c}" stroke-width="6"/><circle cx="50" cy="50" r="22" fill="${c}"/><text x="50" y="61" text-anchor="middle" font-size="32" font-weight="800" fill="#06121f">${id}</text></svg>`}
 const r=((endpoint.entry+1)%4)*90;
 const dup=currentLevel.targets.filter(t=>t.id===endpoint.id).length>1;
 const badge=dup&&endpoint.label?((/(\d+)$/.exec(endpoint.label)||[])[1]||endpoint.label[0].toUpperCase()):"";
 return `<svg class="endpoint-svg ep-target" viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${r} 50 50)"><rect x="0" y="40" width="22" height="20" rx="3" fill="${c}"/><path d="M5 44 L16 50 L5 56 Z" fill="#06121f"/></g><circle cx="50" cy="50" r="31" fill="#08182a" stroke="${c}" stroke-width="5"/><circle cx="50" cy="50" r="22" fill="none" stroke="${c}" stroke-width="3" opacity=".45"/><text x="50" y="61" text-anchor="middle" font-size="32" font-weight="800" fill="${c}">${id}</text>${badge?`<circle cx="80" cy="20" r="16" fill="${c}"/><text x="80" y="26.5" text-anchor="middle" font-size="18" font-weight="800" fill="#06121f">${esc(badge)}</text>`:""}</svg>`;
}
function routeSegment(index){if(!lastResult)return null;for(const r of lastResult.routes)for(const seg of r.path)if(seg.index===index)return {...seg,color:r.color,routeOk:r.ok};return null}
function coordsFor(dir){return [[50,0],[100,50],[50,100],[0,50]][dir]}
function pipeBasePath(type,rotation,id,active,piece={}){
 const d=type==="straight"?"M0 50H100":type==="splitter"?"M0 50H50 M50 50V0 M50 50H100":"M50 0V29Q50 50 71 50H100";
 const splitterMark=type==="splitter"?`<g transform="rotate(${rotation*90} 50 50)"><circle cx="50" cy="50" r="8" fill="#0a1a30" stroke="#d7e8f7" stroke-width="3"/></g>`:"";
 // Ein Renderer für alle Rohrformen: Schatten, Mantel, Körper, Glanz, Kanal. Bei Gerade und Bogen leuchtet der Kanal im Fluss.
 const channel=active&&(type==="straight"||type==="elbow")?"var(--flow)":"#091421";
 return `<g class="pipe-body" transform="rotate(${rotation*90} 50 50)"><path class="pipe-metal-shadow" d="${d}"/><path class="pipe-rim" d="${d}"/><path class="pipe-metal" d="${d}"/><path class="pipe-sheen" d="${d}"/><path class="pipe-inner" d="${d}" style="stroke:${channel}"/></g>${splitterMark}`;
}
function directedPath(entry,exit){
 const p=coordsFor(entry),q=coordsFor(exit);
 if((entry+2)%4===exit)return `M${p[0]} ${p[1]}L${q[0]} ${q[1]}`;
 return `M${p[0]} ${p[1]}L${(p[0]+50)/2} ${(p[1]+50)/2}Q50 50 ${(q[0]+50)/2} ${(q[1]+50)/2}L${q[0]} ${q[1]}`;
}
function portalSVG(piece,seg,index){
 const c=pairColor(piece.pairId),lbl=pairLabel(piece.pairId),gid=`pglow${index}`;
 const active=seg&&lastResult?.ok,flow=seg?.color||c;
 const bolts=piece.fixed?[[11,11],[89,11],[11,89],[89,89]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.2" fill="#4d6784" stroke="#b7cde2" stroke-width="1.4"/><path d="M${x-2.4} ${y}H${x+2.4}" stroke="#1b2f46" stroke-width="1.3"/>`).join(""):"";
 let stub="";
 if(active){
  const edge=d=>coordsFor(d),rim=d=>[[50,21],[79,50],[50,79],[21,50]][d];
  if(seg.kind==="portal"&&seg.entry!==null){const p=edge(seg.entry),q=rim(seg.entry);stub=`<path class="portal-flow" d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${flow}" marker-end="url(#pin${index})"/>`}
  if(seg.kind==="portal-exit"&&seg.exit!==null){const p=rim(seg.exit),q=edge(seg.exit);stub=`<path class="portal-flow" d="M${p[0]} ${p[1]}L${q[0]} ${q[1]}" stroke="${flow}" marker-end="url(#pin${index})"/>`}
  if(stub)stub=`<defs><marker id="pin${index}" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8Z" fill="${flow}"/></marker></defs>`+stub;
 }
 return `<svg class="pipe-svg portal-svg ${active?"flowing":""}" viewBox="0 0 100 100" style="--pair:${c}"><defs><radialGradient id="${gid}"><stop offset="0" stop-color="${c}" stop-opacity=".6"/><stop offset=".6" stop-color="${c}" stop-opacity=".14"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient></defs>${bolts}<circle cx="50" cy="50" r="35" fill="#06182c" stroke="#24405f" stroke-width="2"/><circle cx="50" cy="50" r="33" fill="url(#${gid})"/>${stub}<circle cx="50" cy="50" r="31" fill="none" stroke="${c}" stroke-width="5"/><g class="portal-swirl"><path d="M50 27A23 23 0 0 1 73 50" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity=".85"/><path d="M50 73A23 23 0 0 1 27 50" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round" opacity=".85"/></g><circle cx="50" cy="50" r="14" fill="#051222" stroke="${c}" stroke-width="1.5" opacity=".95"/><text x="50" y="57.5" text-anchor="middle" font-size="20" font-weight="900" fill="#ffffff">${lbl}</text></svg>`;
}
// Splitter (V2.11.1): Pfeile zeigen Eingang und Ausgänge. Grundstellung: Eingang Westen, Ausgänge Osten (geradeaus)
// und Norden (links).
function forkArrows(piece){
 return `<g class="fork-arrows" transform="rotate(${piece.rotation*90} 50 50)" fill="#eafcff" stroke="#06121f" stroke-width="1.5" stroke-linejoin="round"><path d="M3 41L17 50L3 59Z"/><path d="M83 40L98 50L83 60Z"/><path d="M40 17L50 2L60 17Z"/></g>`}
// Sammler (V2.74.0): Grundstellung mit Eingängen Westen und Süden, Ausgang Osten. Seit V2.75.0 mit Gehäuse, das zum Ausgang spitz
// zuläuft, damit er sich auch ohne Pfeile vom Splitter unterscheidet.
function mergeArrows(piece){
 return `<g class="fork-arrows" transform="rotate(${piece.rotation*90} 50 50)" fill="#eafcff" stroke="#06121f" stroke-width="1.5" stroke-linejoin="round"><path class="merge-body" d="M25 25H54L79 50L54 75H25Z"/><path class="merge-tip" d="M38 37L52 50L38 63"/><path d="M2 41L16 50L2 59Z"/><path d="M84 40L99 50L84 60Z"/><path d="M41 98L50 84L59 98Z"/></g>`}
// Kreuzung (V2.19.0): waagerechter Durchgang unten, senkrechter als Brücke darüber. Jeder Durchgang leuchtet in der Farbe
// der Leitung, die ihn nutzt (zwei Farben möglich).
function crossSVG(index){
 const segs=lastResult?lastResult.routes.flatMap(r=>r.path.filter(g=>g.index===index&&g.type==="cross").map(g=>({...g,color:r.color}))):[],ok=!!lastResult?.ok;
 const layer=(axis,d)=>{const g=segs.find(x=>x.axis===axis),c=g?g.color:"#819ab6",ch=g&&ok?c:"#091421";
  return `<g style="--flow:${c}"><path class="pipe-metal-shadow" d="${d}"/><path class="pipe-rim" d="${d}"/><path class="pipe-metal" d="${d}"${g?` style="stroke:${c}"`:""}/><path class="pipe-sheen" d="${d}"/><path class="pipe-inner" d="${d}" style="stroke:${ch}"/></g>`};
 return `<svg class="pipe-svg cross-svg ${segs.length&&ok?"flowing":""}" viewBox="0 0 100 100">${layer(1,"M0 50H100")}<rect x="33" y="27" width="34" height="46" rx="8" fill="#06101d" opacity=".9"/>${layer(0,"M50 0V100")}</svg>`;
}
function pipeHTML(piece,seg,index){
 if(piece.type==="portal")return portalSVG(piece,seg,index);
 if(piece.type==="cross")return crossSVG(index);
 const color=seg?.color||"#819ab6";
 let active=seg&&lastResult?.ok;
 const hasFlow=seg&&lastResult;
 let flowD=hasFlow?directedPath(seg.entry===null?seg.exit:seg.entry,seg.exit===null?seg.entry:seg.exit):"";
 const stateMark=piece.type==="portal"?`<circle cx="50" cy="50" r="29" fill="#102b48" stroke="${active?"var(--flow)":pairColor(piece.pairId)}" stroke-width="6"/><circle cx="50" cy="50" r="17" fill="none" stroke="#b28aff" stroke-width="4" stroke-dasharray="5 4"/><text x="50" y="58" text-anchor="middle" font-size="22" font-weight="900" fill="#f4f8ff">${pairLabel(piece.pairId)}</text>`:piece.type==="splitter"?forkArrows(piece):"";
 return `<svg class="pipe-svg ${active?"flowing":""}" viewBox="0 0 100 100" style="--flow:${color}">${pipeBasePath(piece.type,piece.rotation,index,active,piece)}${stateMark}${active&&piece.type==="splitter"?`<defs><marker id="flowArrow${seg.index}" markerWidth="9" markerHeight="9" refX="7" refY="4.5" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L9 4.5L0 9Z" fill="${color}"/></marker></defs><path class="water-path" d="${flowD}" marker-end="url(#flowArrow${seg.index})"/>`:''}</svg>`;
}
function modalHTML(){return `<div class="modal-backdrop" id="modalBackdrop"><div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modalTitle"><div class="modal-kicker" id="modalKicker">HYDRA SYSTEM</div><h3 id="modalTitle"></h3><p id="modalBody"></p><div id="modalExtra"></div><div class="modal-actions" id="modalActions"></div></div></div>`}
function profileHTML(){const r=rankInfo(saveData.xp),stars=Levels.reduce((n,l)=>n+levelProgress(l.id).stars,0);
 const rows=Tiers.map((t,ti)=>{const d=tierDone(ti),st=t.ids.reduce((n,id)=>n+levelProgress(id).stars,0);return `<div class="ps-trow"><span>${esc(t.title)}</span><span class="hs-bar"><i style="width:${t.ids.length?Math.round(d/t.ids.length*100):0}%"></i></span><span class="ps-num">${d}/${t.ids.length}</span><span class="ps-num gold">★ ${st}</span></div>`}).join("");
 return `<section class="page-screen ps">${pageHead("PERSÖNLICHER STATUS","Dein Fortschritt")}${rankCardHTML(r,"profile-hero","div")}${gradeListHTML(r)}<div class="ps-stats"><div class="gs-card"><strong>${allCompleted()}</strong><span>Missionen gelöst</span></div><div class="gs-card"><strong>${stars}</strong><span>Sterne von ${Levels.length*3}</span></div><div class="gs-card"><strong>${Math.round(allCompleted()/Levels.length*100)} %</strong><span>Kampagne</span></div></div><div class="gs-card"><div class="hs-row"><span class="gs-kicker">STUFEN</span><span class="ps-legend">gelöst · Sterne</span></div>${rows}</div><button class="gs-test ps-cta" data-nav="levels">Missionen ansehen</button></section>`;
}
function settingsHTML(){
 return `<section class="page-screen ps">${pageHead("SYSTEM","Einstellungen")}<div class="settings-group"><h3>Spiel</h3><label class="setting-row"><span><b>Animationen reduzieren</b><small>Weniger Bewegung und Effekte</small></span><input id="reducedMotion" type="checkbox" ${saveData.settings.reducedMotion?"checked":""}></label><label class="setting-row"><span><b>Soundeffekte</b><small>Kurzes Feedback bei Aktionen</small></span><input id="sound" type="checkbox" ${saveData.settings.sound?"checked":""}></label><label class="setting-row"><span><b>Rohre automatisch ausrichten</b><small>Neue Teile drehen sich passend zu Leitung, Quellen, Senken und Nachbarteilen</small></span><input id="autoConnectSetting" type="checkbox" ${saveData.settings.autoConnect?"checked":""}></label><label class="setting-row"><span><b>Alle Missionen freischalten</b><small>Sonst wird in jeder Stufe Mission für Mission frei, die nächste Stufe nach 10 gelösten Missionen</small></span><input id="unlockAll" type="checkbox" ${saveData.settings.unlockAll?"checked":""}></label></div><div class="settings-group"><h3>Hilfe</h3><button class="wide-btn" data-nav="handbook">Handbuch – alle Bauteile und Regeln</button></div><div class="settings-group"><h3>App teilen und installieren</h3><button class="wide-btn" data-share>Link zur App teilen ↗</button><small class="share-url">${esc(shareUrl())}</small><button class="wide-btn" data-install>Auf den Home-Bildschirm – Anleitung</button></div><div class="settings-group"><h3>Spielstand</h3><button class="wide-btn" id="exportSave">Spielstand exportieren ↓</button><label class="wide-btn file-btn">Spielstand importieren ↑<input id="importSave" type="file" accept="application/json"></label>${Story.length?`<button class="wide-btn danger" id="storyResetSettings">Story-Fortschritt zurücksetzen</button>`:""}<button class="wide-btn danger" id="resetAll">Fortschritt der Einsätze zurücksetzen</button></div>${canUpdate()?`<button class="wide-btn" id="checkUpdate">Nach Update suchen</button>`:""}<p class="bottom-note">Hydra-Logic V${esc(BUILD.version)} · Build ${esc(BUILD.build)}${canUpdate()?" · Updates werden automatisch geladen":" · Einzeldatei ohne automatische Updates"}. Läuft ohne externe Bibliotheken.</p></section>`;
}
// App teilen (V2.14.0): Online und als installierte App wird die eigene Adresse geteilt (Ordner der index.html, ohne
// Parameter); die Einzeldatei (file://) hat keine Webadresse und teilt APP_URL. Teilen-Menü des Systems (Web Share API),
// sonst Zwischenablage, sonst Dialog mit dem Link zum Markieren.
const APP_URL="https://xlentz.github.io/Hydra/"; // Adresse laut GitHub-Pages-Deployment (Groß-/Kleinschreibung beachten)
function shareUrl(){return /^https?:$/.test(location.protocol)?location.origin+location.pathname.replace(/[^/]*$/,""):APP_URL}
async function shareApp(){const url=shareUrl();
 if(navigator.share){try{await navigator.share({title:"Hydra-Logic",text:"Hydra-Logic – ein Rohr-Puzzle über gerichtete Energieflüsse. Im Browser spielbar. Als App installieren: Link in Safari öffnen, Teilen antippen, „Zum Home-Bildschirm“ wählen.",url});return}catch(e){if(e&&e.name==="AbortError")return}}
 try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(url);toast("Link kopiert","Der Link zur App liegt in der Zwischenablage.");return}}catch(e){}
 openModal("Link zur App","Markiere den Link und kopiere ihn:");$("#modalExtra").innerHTML=`<input class="share-field" readonly value="${esc(url)}" aria-label="Link zur App">`;const f=$("#modalExtra .share-field");if(f){f.focus();f.select()}}
// Installationsanleitung (V2.16.0): Schritte für iPhone/iPad (Safari) und Android (Chrome). In der installierten App
// (display-mode standalone bzw. navigator.standalone) steht zusätzlich, dass sie schon installiert ist.
function isInstalled(){return !!(window.matchMedia&&matchMedia("(display-mode: standalone)").matches)||navigator.standalone===true}
function showInstallGuide(){
 openModal("AUF DEN HOME-BILDSCHIRM",isInstalled()?"Du nutzt Hydra-Logic bereits als installierte App. So installierst du sie auf einem weiteren Gerät:":"Als App auf dem Home-Bildschirm startet Hydra-Logic im Vollbild und läuft auch offline. So geht es:",'<button class="action-btn" data-modal-close>Schließen</button><button class="action-btn primary" id="installShare">Link teilen ↗</button>');
 $("#modalExtra").innerHTML=`<div class="install-guide"><h4>iPhone und iPad</h4><ol><li>Link in Safari öffnen.</li><li>Teilen-Symbol antippen (Quadrat mit Pfeil nach oben) – je nach iOS-Version in der unteren Leiste oder hinter „…“.</li><li>„Zum Home-Bildschirm“ wählen, falls nötig in der Liste nach unten scrollen.</li><li>„Hinzufügen“ antippen.</li></ol><h4>Android</h4><ol><li>Link in Chrome öffnen.</li><li>Menü ⋮ antippen.</li><li>„App installieren“ oder „Zum Startbildschirm hinzufügen“ wählen.</li></ol><p>Auf dem iPhone speichern Safari und die installierte App ihren Spielstand getrennt. Zum Übertragen in den Einstellungen exportieren und in der App importieren.</p></div>`;
 $("#installShare").onclick=()=>{closeModal();shareApp()}}
function bindCommon(){
 document.querySelectorAll("[data-nav]").forEach(b=>b.onclick=()=>show(b.dataset.nav));
 document.querySelectorAll("[data-share]").forEach(b=>b.onclick=shareApp);
 document.querySelectorAll("[data-install]").forEach(b=>b.onclick=showInstallGuide);
 document.querySelectorAll("[data-tier-jump]").forEach(b=>b.onclick=()=>{for(const t of Tiers)tierOpenUI[t.key]=t.key===b.dataset.tierJump;show("levels")});
 if($("#continueBtn"))$("#continueBtn").onclick=()=>startLevel(nextSuggested().id);
 if($("#storyContinue"))$("#storyContinue").onclick=()=>{const nx=storyNext();if(nx)startStory(nx[0],nx[1]);else show("story")};
 document.querySelectorAll("[data-level]").forEach(b=>b.onclick=()=>startLevel(Number(b.dataset.level)));
 document.querySelectorAll("details.level-group").forEach(d=>d.addEventListener("toggle",()=>{tierOpenUI[d.dataset.tier]=d.open}));
}
// ===== Ebenen-Bretter (seit V2.24.0, eigene Ebenen-Logik seit V2.25.0, Schachtregel A; genutzt von der Story) =====
let layerZ=0,isoView=false,lyErr=null,lyPre=null,shaftUp=true;
// V2.25.0: echtes Ebenen-Brett (Feldnummer (z*rows+y)*cols+x), eigene Engine-Funktion simulateLayers. Intern heißt der Schacht
// in der Bauteilleiste „portal“ (Inventar = 2 Enden je Schacht), für die Engine wird er zu „shaft“.
const LY=()=>currentLevel&&currentLevel.layered;
const lyN=()=>currentLevel.cols*currentLevel.rows;
const lyZ=i=>Math.floor(i/lyN());
const lyPos=i=>{const l=currentLevel,r=i%lyN();return [r%l.cols,Math.floor(r/l.cols),lyZ(i)]};
const lyIdx=(x,y,z)=>(z*currentLevel.rows+y)*currentLevel.cols+x;
const lyName=z=>{const l=LY(),L=l.layers;if(l.floors&&l.floors[z])return l.floors[z].toUpperCase();return z===L-1?"OBEN":z===0?"UNTEN":L===3?"MITTE":`MITTE ${z}`};
function lyFixed(i){const l=currentLevel,[x,y,z]=lyPos(i),m=o=>o.x===x&&o.y===y&&o.z===z;return l.sources.find(m)?"source":l.targets.find(m)?"target":l.walls.find(m)?"wall":(l.valves||[]).find(m)?"valve":lyTube(i)?"tube":(l.trafos||[]).find(m)?"trafo":(l.stumps||[]).find(m)?"stump":null}
// Rohrpost (seit V2.46.0, Prototyp Akt III): Station auf Feld i → {t,end,other} oder null
function lyTube(i){const l=currentLevel;if(!l||!l.tubes)return null;const [x,y,z]=lyPos(i);for(const t of l.tubes)for(const [e,o] of [[t.a,t.b],[t.b,t.a]])if(e.x===x&&e.y===y&&e.z===z)return {t,end:e,other:o};return null}
function tubeHTML(st,col){const c=col||"#cfe0f2",r=((st.end.dir+3)%4)*90,o=st.other,far=o.z>st.end.z?"▲":o.z<st.end.z?"▼":""; // V2.47.0: Pfeil statt Etagennummer (Etagen-Namen wie „Kanal 1“ zählen von oben)
 return `<svg class="tube-svg" viewBox="0 0 100 100" aria-hidden="true"><g transform="rotate(${r} 50 50)"><rect x="60" y="38" width="40" height="24" rx="4" fill="${c}"/></g><rect x="16" y="16" width="68" height="68" rx="22" fill="#0b1c30" stroke="${c}" stroke-width="6" stroke-dasharray="${col?"none":"10 6"}"/><text x="50" y="${far?54:61}" text-anchor="middle" font-size="${far?24:30}" font-weight="800" fill="${c}">${esc(st.t.id)}</text>${far?`<text x="50" y="76" text-anchor="middle" font-size="16" font-weight="700" fill="${c}" opacity=".9">${far}</text>`:""}</svg>`}
// Umspanner (seit V2.67.0, Prototyp Akt V): Eingang in der Farbe des Werksstroms, Ausgang in der Zielfarbe, Pfeile in Flussrichtung
const RAW="#c8ff3d";
// Ausbrennen (seit V2.88.0, Prototyp Akt VIII): Feuer = eigene Leitungsfarbe mit hellem, gestricheltem Kern, damit es sich auch ohne Farbsehen von Orange unterscheidet
const FIRE="#ff4a2e",FLAME="M50 14C57 32 77 40 77 62A27 27 0 0 1 23 62C23 50 31 45 34 34C41 40 43 43 44 48C50 41 53 30 50 14Z";
const spark=(d,col)=>col===FIRE?`<path d="${d}" class="ly-spark"/>`:"";
const lyBurnt=i=>{const r=lastResult||lyPre;return !!(r&&r.burnt&&r.burnt.includes(i))}; // Stumpf auf Feld i ist (in der Vorschau) ausgebrannt
function trafoHTML(t,on){const rot=d=>((d+3)%4)*90,o=(d,k)=>[[0,-k],[k,0],[0,k],[-k,0]][d],a=o(t.in,11),b=o(t.out,11);
 return `<svg class="trafo-svg${on?" on":""}" viewBox="0 0 100 100" aria-hidden="true" style="--c:${t.color}"><g transform="rotate(${rot(t.in)} 50 50)"><rect x="62" y="38" width="38" height="24" fill="${RAW}"/><path d="M96 41L82 50L96 59Z" fill="#06121f"/></g><g transform="rotate(${rot(t.out)} 50 50)"><rect x="62" y="38" width="38" height="24" fill="${t.color}"/><path d="M82 41L96 50L82 59Z" fill="#06121f"/></g><rect x="17" y="17" width="66" height="66" rx="10" fill="#0b1c30" stroke="#cfe0f2" stroke-width="4"/><circle cx="${50+a[0]}" cy="${50+a[1]}" r="18" fill="none" stroke="${RAW}" stroke-width="4" opacity=".5"/><circle cx="${50+b[0]}" cy="${50+b[1]}" r="18" fill="none" stroke="${t.color}" stroke-width="4" opacity=".5"/><text x="50" y="61" text-anchor="middle" class="trafo-lbl" fill="${t.color}">${esc(t.id)}</text></svg>`}
// Stumpf (seit V2.81.0, Prototyp Akt VII): gekappte Quelle in ihrer Farbe. Um sie herum liegt die Sperrzone (Engine.stumpZones): Schraffur in der
// Farbe des Stumpfs, je Farbe mit eigener Richtung. ▲/▼ = der Stumpf liegt eine Etage höher bzw. tiefer.
const ZONE_D={A:"M-5 30L30 -5M-5 65L65 -5M-5 100L100 -5M30 105L105 30M65 105L105 65",B:"M70 -5L105 30M35 -5L105 65M0 -5L105 100M-5 30L70 105M-5 65L35 105",C:"M0 15H100M0 38H100M0 62H100M0 85H100",W:"M15 0V100M38 0V100M62 0V100M85 0V100"};
function stumpHTML(o,burnt){if(burnt)return `<svg class="stump-svg burnt" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="33" fill="#12161d" stroke="#6d7787" stroke-width="6" stroke-dasharray="13 8"/><path d="${FLAME}" transform="translate(30 12) scale(.4)" fill="${FIRE}"/><path d="M29 55H71" stroke="#6d7787" stroke-width="3"/><text x="50" y="75" text-anchor="middle" class="stump-lbl burnt" fill="#8b98a8">${esc(o.id)}</text></svg>`;
 return `<svg class="stump-svg" viewBox="0 0 100 100" aria-hidden="true" style="--c:${o.color}"><circle cx="50" cy="50" r="33" fill="#0b1c30" stroke="${o.color}" stroke-width="7"/><path d="M38 26L62 48M62 26L38 48" stroke="#ff7a59" stroke-width="9" stroke-linecap="round"/><text x="50" y="77" text-anchor="middle" class="stump-lbl" fill="${o.color}">${esc(o.id)}</text></svg>`}
let lyZoneMemo=null;function lyZone(i){const l=currentLevel;if(!l||!(l.stumps||[]).length)return[];
 const r=lastResult||lyPre,b=(r&&r.burnt)||[],k=b.join();if(!lyZoneMemo||lyZoneMemo.l!==l||lyZoneMemo.k!==k)lyZoneMemo={l,k,m:Engine.stumpZones(l,new Set(b))}; // V2.88.0: ausgebrannte Stümpfe haben keine Sperrzone mehr
 const L=lyZoneMemo.m.get(i)||[],out=[];for(const q of L)if(!out.some(o=>o.id===q.id&&o.dz===q.dz))out.push(q);return out}
function zoneHTML(z){const ids=[...new Set(z.map(q=>q.id))];return `<svg class="zone-svg" viewBox="0 0 100 100" aria-hidden="true">${ids.map(id=>{const c=z.find(q=>q.id===id).color;return `<rect width="100" height="100" fill="${c}" opacity=".1"/><path d="${ZONE_D[id]||ZONE_D.A}" stroke="${c}" stroke-width="5" opacity=".42" fill="none"/>`}).join("")}${z.filter(q=>q.dz).map((q,k)=>`<path d="${q.dz>0?"M0 -13L14 11H-14Z":"M0 13L14 -11H-14Z"}" transform="translate(${80-k*32} 20)" fill="${q.color}" stroke="#06101f" stroke-width="3"/>`).join("")}</svg>`}
function zoneStopHTML(t){return `<svg class="flow-tip zone-stop" viewBox="0 0 100 100" aria-hidden="true" style="--tip:${t.color}"><circle cx="50" cy="50" r="24" fill="#06101f" stroke="${t.color}" stroke-width="9"/><path d="M34 34L66 66" stroke="${t.color}" stroke-width="9"/></svg>`}
function zoneAria(z){return z.length?", Sperrzone für "+[...new Set(z.map(q=>Engine.STUMP_COLOR[q.id]))].join(" und ")+(z.some(q=>q.dz>0)?", Stumpf darüber":"")+(z.some(q=>q.dz<0)?", Stumpf darunter":""):""}
// Messpunkt und Ventil auf Etagen (V2.29.0)
function lyAt(list,i){const [x,y,z]=lyPos(i);return (list||[]).find(o=>o.x===x&&o.y===y&&o.z===z)}
function lyCheckpointHTML(cp){const i=lyIdx(cp.x,cp.y,cp.z),hit=!!(lastResult&&lastResult.routes.some(r=>r.path.some(g=>g.index===i&&(g.id||r.id)===cp.id)));
 return `<svg class="cp-mark${hit?" hit":""}" viewBox="0 0 100 100" aria-hidden="true"><path d="M50 6L94 50L50 94L6 50Z"/><text x="50" y="84" text-anchor="middle">${esc(cp.id)}</text></svg>`}
const lyPort=p=>(1+(p.rotation||0))%4; // Anschluss eines Schachtendes: Osten + Drehung
function lySim(){const l=currentLevel,m=new Map();for(const [i,p] of placements)m.set(i,p.type==="portal"?{type:"shaft",rotation:p.rotation,link:p.link}:p);
 const fx=t=>(l.fixed||[]).filter(f=>f.type===t).length;
 return Engine.simulateLayers({...l,inventory:{straight:l.inventory.straight,elbow:l.inventory.elbow,splitter:(l.inventory.splitter||0)+fx("splitter"),merger:(l.inventory.merger||0)+fx("merger"),cross:(l.inventory.cross||0)+fx("cross"),shaft:l.inventory.portal/2+fx("shaft")/2}},m)}
function lySeg(i,res){if(!res)return null;for(const r of res.routes)for(const s of r.path)if(s.index===i)return {...s,color:s.color||r.color,routeOk:r.ok};return null} // s.color nur bei Werksleitungen (V2.67.0)
// Kreuzung (V2.28.0): Abschnitt je Durchgang (Achse 0 = Nord–Süd, 1 = West–Ost)
function lyCrossSeg(i,res,axis){if(!res)return null;for(const r of res.routes)for(const s of r.path)if(s.index===i&&s.axis===axis)return {...s,color:s.color||r.color,routeOk:r.ok};return null}
function lyCrossSVG(i,res){const part=(axis,d)=>{const g=lyCrossSeg(i,res,axis),st=g?(lastResult?(lastResult.ok||g.routeOk?"flow":"pre"):"pre"):"";
  return `<g class="ly-pipe2${st?" "+st:""}" style="--c:${g?g.color:"#7f9bbd"}"><path d="${d}" class="ly-hull"/><path d="${d}" class="ly-core"/>${spark(d,g&&g.color)}</g>`};
 return `<svg class="pipe-svg ly-cross" viewBox="0 0 100 100" aria-hidden="true">${part(0,"M50 0V100")}<circle cx="50" cy="50" r="17" class="ly-bridge"/>${part(1,"M0 50H100")}</svg>`}
// Vorschau: offene Leitungsenden → Pfeil auf dem nächsten freien Feld derselben Ebene.
function lyTips(res){const tips=new Map();if(!res)return tips;
 for(const r of res.routes)for(const o of r.open||[]){const i=lyIdx(o.x,o.y,o.z);if(lyFixed(i)||placements.has(i)||tips.has(i))continue;tips.set(i,{dir:o.dir,color:o.color||r.color})}
 return tips}
function toolLabel(type){return LY()&&type==="portal"?"Schacht":Engine.PIECES[type].label}
function countText(type){const inv=currentLevel.inventory[type]||0,left=inventoryRemaining(type);return LY()&&type==="portal"?`${left/2}/${inv/2}`:`${left}/${inv}`}
// Fest eingebaute Teile (Werkstatt-Reparatur): gesperrt gegen Entfernen, drehbar; zählen nicht zum Inventar.
function lyInitPlacements(){const m=new Map();for(const f of currentLevel.prebuilt||[])m.set(lyIdx(f.x,f.y,f.z),f.type==="shaft"?{type:"portal",rotation:f.rotation||0,link:lyIdx(f.link.x,f.link.y,f.link.z)}:{type:f.type,rotation:f.rotation||0});for(const f of currentLevel.fixed||[])m.set(lyIdx(f.x,f.y,f.z),f.type==="shaft"?{type:"portal",rotation:f.rotation||0,link:lyIdx(f.link.x,f.link.y,f.link.z),locked:true}:{type:f.type,rotation:f.rotation||0,locked:true});return m}
function startLayered(level){currentLevel=level;
 placements=lyInitPlacements();history=[];selectedCell=null;selectedType=level.inventory.straight?"straight":level.inventory.elbow?"elbow":"portal";rotation=0;lastResult=null;flowing=false;hintIndex=0;hintsUsed=0;failedTests=0;layerZ=0;isoView=!!(level.story&&level.layers>1);shaftUp=true;lyErr=null;show("game")}

function boardPanelHTML(){const l=currentLevel,L=l.layered;if(L)lyPre=lySim(); // V2.70.0: Vorschau neu berechnen, sonst zeigt das erste Bild Farben und Pfeile der vorigen Mission
 if(!L)return `<div class="board-panel gs-board"><div class="board-header"><span>LEITUNGSRASTER ${l.cols} × ${l.rows}</span><span class="flow-state" id="flowState">● BEREIT</span></div><div class="board" id="board" style="--cols:${l.cols};--rows:${l.rows}" role="group" aria-label="Spielfeld">${boardHTML()}</div></div>`;
 if(L.layers===1)return `<div class="board-panel gs-board ly-panel"><div class="board-header"><span>LEITUNGSRASTER ${L.cols} × ${L.rows}</span><span class="flow-state" id="flowState">● BEREIT</span></div><div class="board" id="board" style="--cols:${L.cols};--rows:${L.rows}" role="group" aria-label="Spielfeld">${boardHTML()}</div></div>`;
 return `<div class="board-panel gs-board ly-panel"><div class="board-header"><span>RASTER ${L.cols} × ${L.rows} × ${L.layers}</span><button class="ly-3d${isoView?" on":""}${storyTeach()?" teach":""}" id="ly3d" aria-pressed="${isoView}" aria-label="3D-Ansicht aller Etagen">3D</button><span class="flow-state" id="flowState">● BEREIT</span></div><div class="ly-tabs${L.layers>=3?" many":""}${L.layers>=4?" four":""}${storyTeach()?" teach":""}" id="layerTabs">${layerTabsHTML()}</div><div class="board${isoView?" iso":""}" id="board" style="--cols:${L.cols};--rows:${L.rows}" role="group" aria-label="Spielfeld">${boardHTML()}</div></div>`}
function layerTabsHTML(){const L=LY();let h="";for(let z=L.layers-1;z>=0;z--){const on=!isoView&&z===layerZ;h+=`<button class="ly-tab${on?" on":""}" data-layer="${z}" aria-pressed="${on}" aria-label="Etage ${z+1} bearbeiten"><span class="ly-mini">${layerMiniSVG(z)}</span><span class="ly-txt"><b>${lyName(z)}</b><small>Etage ${z+1}</small></span></button>`}return h}
function layerMiniSVG(z){const l=currentLevel,c=9,g=1.5,res=lastResult||lyPre;let s=`<svg viewBox="0 0 ${l.cols*(c+g)} ${l.rows*(c+g)}" aria-hidden="true">`;
 for(let y=0;y<l.rows;y++)for(let x=0;x<l.cols;x++){const i=lyIdx(x,y,z),px=x*(c+g),py=y*(c+g),f=lyFixed(i),e=f==="source"||f==="target"?[...l.sources,...l.targets].find(o=>o.x===x&&o.y===y&&o.z===z):null,p=placements.get(i),seg=p?lySeg(i,res):null;
  s+=`<rect x="${px}" y="${py}" width="${c}" height="${c}" rx="2" fill="${f==="wall"?"#2a3d57":"#0b1828"}" stroke="#1f3654" stroke-width=".6"/>`;
  const zn=lyZone(i),su=f==="stump"?lyAt(l.stumps,i):null;if(zn.length&&!su)s+=`<rect x="${px}" y="${py}" width="${c}" height="${c}" rx="2" fill="${zn[0].color}" opacity=".28"/>`; // V2.81.0: Sperrzone
  const cp=lyAt(l.checkpoints,i),vv=f==="valve"?lyAt(l.valves,i):null,tf=f==="trafo"?lyAt(l.trafos,i):null; // V2.41.2: Messpunkt (Raute) und Ventil (Quadrat) in ihrer Farbe
  if(e&&e.fire)s+=`<rect x="${px+1.2}" y="${py+1.2}" width="${c-2.4}" height="${c-2.4}" rx="1.6" fill="${e.color}"/><circle cx="${px+c/2}" cy="${py+c/2}" r="1.5" fill="#ffe27a"/>`;
  else if(e)s+=`<circle cx="${px+c/2}" cy="${py+c/2}" r="3.4" fill="${e.color}"/>`;
  else if(su)s+=`<path d="M${px+2} ${py+2}L${px+c-2} ${py+c-2}M${px+c-2} ${py+2}L${px+2} ${py+c-2}" stroke="${lyBurnt(i)?"#6d7787":su.color}" stroke-width="2"/>`;
  else if(tf)s+=`<circle cx="${px+3.3}" cy="${py+c/2}" r="2.4" fill="none" stroke="${RAW}" stroke-width="1.2"/><circle cx="${px+5.7}" cy="${py+c/2}" r="2.4" fill="none" stroke="${tf.color}" stroke-width="1.2"/>`;
  else if(vv)s+=`<rect x="${px+2}" y="${py+2}" width="${c-4}" height="${c-4}" rx="1" fill="none" stroke="${vv.color}" stroke-width="1.4"/>`;
  else if(cp&&!p)s+=`<path d="M${px+c/2} ${py+1.2}L${px+c-1.2} ${py+c/2}L${px+c/2} ${py+c-1.2}L${px+1.2} ${py+c/2}Z" fill="none" stroke="${cp.color}" stroke-width="1.2"/>`;
  else if(p)s+=p.type==="portal"?`<rect x="${px+1.5}" y="${py+1.5}" width="${c-3}" height="${c-3}" rx="1.5" fill="none" stroke="${seg?seg.color:"#a9bdd7"}" stroke-width="1.4"/>`:`<rect x="${px+2.5}" y="${py+2.5}" width="${c-5}" height="${c-5}" rx="1" fill="${seg?seg.color:"#6f88a5"}"/>`}
 return s+"</svg>"}
const LY_EDGE=[[50,0],[100,50],[50,100],[0,50]];
// Rohr im Ebenen-Brett: dunkle Hülle + farbiger Kern. state: "flow" (Fluss-Test bestanden), "pre" (verbunden, Vorschau) oder leer.
function lyPipeSVG(p,color,state){const d=p.type==="straight"?"M0 50H100":p.type==="splitter"?"M0 50H100M50 50V0":p.type==="merger"?"M0 50H100M50 50V100":"M50 0V29Q50 50 71 50H100";
 return `<svg class="pipe-svg ly-pipe2${state?" "+state:""}${color===RAW?" raw":""}" viewBox="0 0 100 100" aria-hidden="true" style="--c:${color||"#7f9bbd"}"><g transform="rotate(${(p.rotation||0)*90} 50 50)"><path d="${d}" class="ly-hull"/><path d="${d}" class="ly-core"/>${spark(d,color)}</g>${p.type==="splitter"?forkArrows(p):p.type==="merger"?mergeArrows(p):""}</svg>`}
function lyShaftSVG(i,p,color,state){const z=lyZ(i),zm=lyZ(p.link),up=zm>z,d=lyPort(p),col=color||"#a9bdd7";
 return `<svg class="pipe-svg ly-shaft${state?" "+state:""}${color===RAW?" raw":""}" viewBox="0 0 100 100" aria-hidden="true" style="--c:${col}"><path d="M50 50L${LY_EDGE[d][0]} ${LY_EDGE[d][1]}" class="ly-hull"/><path d="M50 50L${LY_EDGE[d][0]} ${LY_EDGE[d][1]}" class="ly-core"/>${spark(`M50 50L${LY_EDGE[d][0]} ${LY_EDGE[d][1]}`,color)}<circle cx="50" cy="50" r="27" class="ly-tube"/><circle cx="50" cy="50" r="17" class="ly-tube-in"/><path d="${up?"M50 37l11 15H39z":"M50 63l11-15H39z"}" fill="${col}"/><text x="50" y="${up?71:44}" text-anchor="middle" class="ly-tube-lbl" fill="${col}">E${zm+1}</text></svg>`}
function lyBoardHTML(){const l=currentLevel,res=lastResult||lyPre,tips=lyTips(lyPre);let html="";
 for(let y=0;y<l.rows;y++)for(let x=0;x<l.cols;x++){const i=lyIdx(x,y,layerZ),f=lyFixed(i),e=f==="source"?l.sources.find(o=>o.x===x&&o.y===y&&o.z===layerZ):f==="target"?l.targets.find(o=>o.x===x&&o.y===y&&o.z===layerZ):null,p=placements.get(i),seg=p?lySeg(i,res):null;
  const state=seg?(lastResult?(lastResult.ok?"flow":seg.routeOk?"flow":"pre"):"pre"):"";
  const notch=f==="wall"&&l.logbook&&l.logbook.x===x&&l.logbook.y===y&&l.logbook.z===layerZ;
  const crack=f==="wall"&&(l.walls||[]).some(w=>w.crack&&w.x===x&&w.y===y&&w.z===layerZ),isNew=f==="target"&&e&&e.isNew;
  const moved=f==="source"&&e&&e.isMoved,ghost=!f&&!p&&(l.sources||[]).find(o=>o.from&&o.from.x===x&&o.from.y===y&&o.from.z===layerZ); // V2.44.0: umgezogene Quelle und ihr alter Ort
  const zn=lyZone(i),su=f==="stump"?lyAt(l.stumps,i):null;
  const cls="cell"+(f==="wall"?" wall":"")+(crack?" crack":"")+(isNew||moved?" new-target":"")+(ghost?" old-source":"")+(notch?" notch":"")+(f==="valve"?" valve":"")+(f==="tube"?" tube":"")+(f==="trafo"?" trafo":"")+(f==="stump"?" stump"+(lyBurnt(i)?" burnt":""):"")+(zn.length&&!f?" zone":"")+(lyAt(l.checkpoints,i)?" checkpoint":"")+(f==="source"?" source":"")+(f==="target"?" target":"")+(selectedCell===i?" selected":"")+(seg?" flowed":"")+(lyErr===i?" ly-err":"");
  const vv=f==="valve"?lyAt(l.valves,i):null,cpp=lyAt(l.checkpoints,i),tb=f==="tube"?lyTube(i):null,tseg=tb?lySeg(i,res):null,tf=f==="trafo"?lyAt(l.trafos,i):null;
  let content=su?stumpHTML(su,lyBurnt(i)):tf?trafoHTML(tf,!!lySeg(i,res)):tb?tubeHTML(tb,tseg&&tseg.color):f==="source"?endpointHTML(e,true):f==="target"?endpointHTML(e,false):f==="wall"?(crack?CRACK_SVG:WALL_SVG):vv?valveHTML(vv,true):p?(p.type==="portal"?lyShaftSVG(i,p,seg&&seg.color,state):p.type==="cross"?lyCrossSVG(i,res):lyPipeSVG(p,seg&&seg.color,state)):ghost?`<span class="old-source-mark" aria-hidden="true">${ghost.id}</span>`:crabAt(i)?CRAB_SVG:tips.has(i)?(zn.some(q=>q.color===tips.get(i).color)?zoneStopHTML(tips.get(i)):tipHTML(tips.get(i))):'<span class="cell-dot" aria-hidden="true"></span>';
  if(zn.length&&f!=="wall"&&!su)content=zoneHTML(zn)+content;
  if(cpp)content=lyCheckpointHTML(cpp)+content;
  const aria=su&&lyBurnt(i)?`Stumpf ${Engine.STUMP_COLOR[su.id]}, ausgebrannt, keine Sperrzone mehr`:su?`Stumpf ${Engine.STUMP_COLOR[su.id]}, ${(l.sources||[]).some(o=>o.from&&o.from.x===x&&o.from.y===y&&o.from.z===layerZ)?"früherer Platz der Quelle, ":""}hier und auf den Nachbarfeldern darf kein Strom dieser Farbe fließen`:tf?`Umspanner ${tf.id}, Eingang im ${DIR_WORD[tf.in]}, Ausgang im ${DIR_WORD[tf.out]}, nimmt nur Werksstrom`:tb?`Rohrpost ${tb.t.id}, Öffnung nach ${DIR_WORD[tb.end.dir]}, führt ${tb.other.z===tb.end.z?"auf derselben Etage":(tb.other.z>tb.end.z?"hinauf":"hinab")+" nach "+lyName(tb.other.z)}, Feld ${tb.other.x+1} von links, ${tb.other.y+1} von oben`:((vv?`Ventil ${vv.id}, Durchfluss nach ${DIR_WORD[vv.dir]}`:"")+(cpp?`Messpunkt ${cpp.id}, `:"")+(vv?"":e?(e.fire?`Brenner, Richtung ${dirLabel(e.out)}, sein Feuer muss in einen Stumpf münden`:f==="source"?`${moved?(l.fault&&(l.fault.type==="gekappt"||l.fault.type==="schnitt"||l.fault.type==="phase")?"Neue ":"Umgezogene "):""}Quelle ${e.id}, Richtung ${dirLabel(e.out)}`:`${isNew?"Neue ":""}Senke ${e.id}, Eingang ${dirLabel(e.entry)}`):f==="wall"?(crack?"Bruchstelle, verschüttet":"Hindernis"):p?(p.type==="portal"?`Schachtende, Anschluss nach ${DIR_WORD[lyPort(p)]}, führt zu Etage ${lyZ(p.link)+1}`:(p.type==="cross"?"Kreuzung":`${Engine.PIECES[p.type].label}, ${p.rotation*90} Grad`)):crabAt(i)?"Freies Feld mit einem kleinen Krebs":tips.has(i)?`Freies Feld, ${zn.some(q=>q.color===tips.get(i).color)?"hier darf der ankommende Strom nicht fließen":`hier fließt ${tips.get(i).color===FIRE?"Feuer":"Strom"} nach ${DIR_WORD[tips.get(i).dir]} weiter`}`:ghost?`Freies Feld, früherer Ort der ${l.fault&&l.fault.type==="gekappt"?"gekappten ":""}Quelle ${ghost.id}`:"Freies Feld"));
  html+=`<button class="${cls}" data-cell="${i}"${e?` style="--endpoint:${e.color}"`:ghost?` style="--endpoint:${ghost.color}"`:cpp?` style="--cp:${cpp.color}"`:vv?` style="--valve:${vv.color}"`:""} aria-label="${aria}${su?"":zoneAria(zn)}">${content}</button>`}
 return html}
function isoHTML(){const l=currentLevel,L=l.layers,res=lastResult||lyPre,n=l.cols+l.rows,W=340,w=Math.min(68,318*4/(n*(1+.8*(L-1)))),h=w/2,T=Math.max(5,w*.14),H=.8*n*h/2,ox=(W+10-n*w/2)/2+l.rows*w/2,oy=14,total=Math.ceil(n*h/2+(L-1)*H+oy+T+18);
 const P=(x,y,z)=>[ox+(x-y)*w/2,oy+(x+y)*h/2+(L-1-z)*H].map(v=>+v.toFixed(1)),C=(x,y,z)=>P(x+.5,y+.5,z),ED=[[.5,0],[1,.5],[.5,1],[0,.5]];
 let hull="",core="",merge="";const stroke=(a,b,col,st,k)=>{hull+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="ly-ihull" style="stroke-width:${k*1.8}"/>`;core+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="ly-icore${st?" "+st:""}" style="stroke:${col};stroke-width:${k}"/>`;if(col===FIRE)core+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="ly-ispark"/>`;return ""};
 let s=`<svg class="ly-iso" viewBox="0 0 ${W+10} ${total}" role="img" aria-label="3D-Ansicht aller Etagen. Tippe auf eine Etage, um sie zu bearbeiten.">`;
 let names="";for(let z=0;z<L;z++){
  // Schächte von der Ebene darunter herauf (vor der Platte gezeichnet, damit die Platte sie teilweise verdeckt)
  if(z>0)for(const [i,p] of placements){if(p.type!=="portal"||lyZ(i)!==z-1||lyZ(p.link)!==z)continue;const [x,y]=lyPos(i),a=C(x,y,z-1),b=C(x,y,z),seg=lySeg(i,res)||lySeg(p.link,res),col=seg?seg.color:"#8aa3c2";
   s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="ly-riser-hull" style="stroke-width:${w*.36}"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="ly-riser" style="stroke:${col};stroke-width:${w*.16}"/>`}
  const c0=P(0,0,z),c1=P(l.cols,0,z),c2=P(l.cols,l.rows,z),c3=P(0,l.rows,z),dn=p=>[p[0],+(p[1]+T).toFixed(1)];
  s+=`<g class="ly-plane${z===layerZ&&!lastResult?" on":""}" data-layer="${z}"><polygon class="ly-side" points="${[c3,c2,dn(c2),dn(c3)].join(" ")}"/><polygon class="ly-side r" points="${[c2,c1,dn(c1),dn(c2)].join(" ")}"/><polygon class="ly-top" points="${[c0,c1,c2,c3].join(" ")}"/>`;
  for(let y=0;y<l.rows;y++)for(let x=0;x<l.cols;x++){const q=[P(x,y,z),P(x+1,y,z),P(x+1,y+1,z),P(x,y+1,z)].map(p=>p.join(",")).join(" "),f=lyFixed(lyIdx(x,y,z));
   s+=`<polygon points="${q}" class="ly-cell${f==="wall"?" wall":""}"/>`;
   if(f!=="wall"&&f!=="stump")for(const id of new Set(lyZone(lyIdx(x,y,z)).map(o=>o.id))){const col=lyZone(lyIdx(x,y,z)).find(o=>o.id===id).color;s+=`<polygon points="${q}" fill="${col}" opacity=".2"/>`; // V2.81.0: Sperrzone, schraffiert wie auf dem Brett
    for(const k of [.2,.5,.8]){const [a,b]=id==="A"?[P(x+k,y,z),P(x,y+k,z)]:id==="B"?[P(x+1-k,y,z),P(x+1,y+k,z)]:id==="C"?[P(x,y+k,z),P(x+1,y+k,z)]:[P(x+k,y,z),P(x+k,y+1,z)];s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${col}" stroke-width="1" opacity=".55"/>`}}}
  hull="";core="";let ends="";
  for(const [i,p] of placements){const [x,y,pz]=lyPos(i);if(pz!==z)continue;const seg=lySeg(i,res),col=seg?seg.color:"#7f9bbd",st=seg?(lastResult?"flow":"pre"):"",c=C(x,y,z);
   if(p.type==="cross"){for(const d of [0,1,2,3]){const g=lyCrossSeg(i,res,d%2);s+=stroke(c,P(x+ED[d][0],y+ED[d][1],z),g?g.color:"#7f9bbd",g?(lastResult?"flow":"pre"):"",w*.13)}continue}
   const ports=p.type==="portal"?[lyPort(p)]:Engine.portsFor(p);for(const d of ports)s+=stroke(c,P(x+ED[d][0],y+ED[d][1],z),col,st,w*.13);
   if(p.type==="merger"){const o=ED[Engine.mergerDirections(p).output],ux=(o[0]-.5)*2,uy=(o[1]-.5)*2,G=(a,b)=>P(x+.5+a*ux-b*uy,y+.5+a*uy+b*ux,z).join(","),q=P(x+.5+ux*.2,y+.5+uy*.2,z);merge+=`<polygon class="iso-merge" points="${G(-.27,-.27)} ${G(.05,-.27)} ${G(.32,0)} ${G(.05,.27)} ${G(-.27,.27)}" fill="#0b1c30" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/><circle cx="${q[0]}" cy="${q[1]}" r="${w*.05}" fill="#eafcff"/>`} // Sammler: Gehäuse spitz zum Ausgang (V2.75.0)
   if(p.type==="portal")ends+=`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${w*.2}" ry="${h*.2}" class="ly-iend" style="stroke:${col}"/>`}
  for(const v of l.valves||[]){if(v.z!==z)continue;const c=C(v.x,v.y,z);for(const d of [v.dir,(v.dir+2)%4])stroke(c,P(v.x+ED[d][0],v.y+ED[d][1],z),v.color,lastResult?"flow":"pre",w*.13);
   const tip=P(v.x+.5+(ED[v.dir][0]-.5)*.8,v.y+.5+(ED[v.dir][1]-.5)*.8,z);ends+=`<rect x="${c[0]-w*.14}" y="${c[1]-h*.22}" width="${w*.28}" height="${h*.44}" rx="3" fill="#0b1c30" stroke="${v.color}" stroke-width="2"/><circle cx="${tip[0]}" cy="${tip[1]}" r="${w*.06}" fill="${v.color}"/>`}
  for(const t of l.tubes||[])for(const e of [t.a,t.b]){if(e.z!==z)continue;const sg=lySeg(lyIdx(e.x,e.y,z),res),col=sg?sg.color:"#cfe0f2",c=C(e.x,e.y,z);stroke(c,P(e.x+ED[e.dir][0],e.y+ED[e.dir][1],z),col,sg?(lastResult?"flow":"pre"):"",w*.13);
   ends+=`<rect x="${c[0]-w*.2}" y="${c[1]-h*.26}" width="${w*.4}" height="${h*.52}" rx="${h*.2}" fill="#0b1c30" stroke="${col}" stroke-width="2.5"/><text x="${c[0]}" y="${c[1]+3.5}" text-anchor="middle" class="ly-lbl" fill="${col}">${esc(t.id)}</text>`}
  for(const t of l.trafos||[]){if(t.z!==z)continue;const c=C(t.x,t.y,z),on=lySeg(lyIdx(t.x,t.y,z),res),st=on?(lastResult?"flow":"pre"):"";for(const [d,k] of [[t.in,RAW],[t.out,t.color]])stroke(c,P(t.x+ED[d][0],t.y+ED[d][1],z),k,st,w*.13);
   ends+=`<rect x="${c[0]-w*.24}" y="${c[1]-h*.34}" width="${w*.48}" height="${h*.68}" rx="4" fill="#0b1c30" stroke="#cfe0f2" stroke-width="2"/><text x="${c[0]}" y="${c[1]+3.8}" text-anchor="middle" class="ly-lbl" fill="${t.color}">⇝${esc(t.id)}</text>`}
  for(const t of l.stumps||[]){if(t.z!==z)continue;const c=C(t.x,t.y,z),a=w*.13,b=h*.13;if(lyBurnt(lyIdx(t.x,t.y,z))){const k=w*.0052;ends+=`<ellipse class="iso-burnt" cx="${c[0]}" cy="${c[1]}" rx="${w*.3}" ry="${h*.34}" fill="#12161d" stroke="#6d7787" stroke-width="3" stroke-dasharray="6 4"/><path d="${FLAME}" transform="translate(${c[0]-50*k} ${c[1]-54*k}) scale(${k})" fill="${FIRE}"/>`;continue} // V2.88.0
   ends+=`<ellipse cx="${c[0]}" cy="${c[1]}" rx="${w*.3}" ry="${h*.34}" fill="#0b1c30" stroke="${t.color}" stroke-width="3"/><path class="iso-stump" d="M${c[0]-a} ${c[1]-b}L${c[0]+a} ${c[1]+b}M${c[0]+a} ${c[1]-b}L${c[0]-a} ${c[1]+b}" stroke="#ff7a59" stroke-width="3.5" stroke-linecap="round"/>`}
  for(const cp of l.checkpoints||[]){if(cp.z!==z)continue;const q=[P(cp.x+.5,cp.y+.12,z),P(cp.x+.88,cp.y+.5,z),P(cp.x+.5,cp.y+.88,z),P(cp.x+.12,cp.y+.5,z)].map(p=>p.join(",")).join(" ");ends+=`<polygon points="${q}" class="ly-icp" style="stroke:${cp.color||"#ffbd59"}"/>`}
  for(const o of [...l.sources.map(o=>[o,1]),...l.targets.map(o=>[o,0])]){const [e,src]=o;if(e.z!==z)continue;const [cx,cy]=C(e.x,e.y,z),d=src?e.out:e.entry;
   stroke([cx,cy],P(e.x+ED[d][0],e.y+ED[d][1],z),e.color,lastResult?"flow":"pre",w*.13);
   if(e.fire){const k=w*.0056;ends+=`<rect class="iso-fire" x="${cx-w*.24}" y="${cy-h*.36}" width="${w*.48}" height="${h*.72}" rx="4" fill="#0b1c30" stroke="${e.color}" stroke-width="2.5"/><path d="${FLAME}" transform="translate(${cx-50*k} ${cy-54*k}) scale(${k})" fill="${e.color}"/>`;continue} // V2.88.0
   ends+=`<ellipse cx="${cx}" cy="${cy}" rx="${w*.26}" ry="${h*.3}" fill="${src?e.color:"#06101f"}" stroke="${e.color}" stroke-width="2.5"/><text x="${cx}" y="${cy+3.5}" text-anchor="middle" class="ly-lbl" fill="${src?"#06101f":e.color}">${esc(e.id)}</text>`}
  s+=hull+core+ends+(lastResult?"":merge);if(!lastResult)merge="";const [lx,ly]=P(0,l.rows,z);if(L>1)names+=`<text x="${lx-2}" y="${ly-h*1.2}" text-anchor="end" class="ly-name">${lyName(z)}</text>`; // V2.67.0: zuletzt gezeichnet, damit nichts sie verdeckt; bei einer Etage kein Name
  s+="</g>";
  // Wände als Blöcke
  for(let y=0;y<l.rows;y++)for(let x=0;x<l.cols;x++){if(lyFixed(lyIdx(x,y,z))!=="wall")continue;const k=w*.18,a=P(x+.15,y+.15,z),b=P(x+.85,y+.15,z),c=P(x+.85,y+.85,z),d=P(x+.15,y+.85,z),u=p=>[p[0],+(p[1]-k).toFixed(1)];
   s+=`<polygon class="ly-blk s" points="${[d,c,u(c),u(d)].join(" ")}"/><polygon class="ly-blk r" points="${[c,b,u(b),u(c)].join(" ")}"/><polygon class="ly-blk t" points="${[a,b,c,d].map(u).join(" ")}"/>`}
 }
 // Rohrpost-Verbindungen (seit V2.46.0): gestrichelte Linie zwischen den Stationen
 for(const t of l.tubes||[]){const a=C(t.a.x,t.a.y,t.a.z),b=C(t.b.x,t.b.y,t.b.z),sg=lySeg(lyIdx(t.a.x,t.a.y,t.a.z),res);s+=`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="ly-tube" style="stroke:${sg?sg.color:"#cfe0f2"}"/>`}
 if(lastResult)for(const r of lastResult.routes){const P2=r.path,pts=P2.map(sg=>C(sg.x,sg.y,sg.z));if(pts.length<2)continue;
  // Verzweigte Leitung (Splitter): neuer Teilpfad, wenn ein Feld nicht an das vorige anschließt – Start am Splitter daneben.
  const adj=(a,b)=>a&&b&&a.kind!=="target"&&((a.kind==="tube"&&b.kind==="tube-exit")||(a.z===b.z&&Math.abs(a.x-b.x)+Math.abs(a.y-b.y)===1)||(a.x===b.x&&a.y===b.y&&Math.abs(a.z-b.z)===1));
  // Werksleitungen (V2.67.0): neuer Teilpfad in der Zielfarbe ab dem Umspanner und je Ast nach einem Splitter
  if(P2.some(q=>q.color)){const parts=[];let cur=null;P2.forEach((q,k)=>{const xy=pts[k].join(" ");if(k&&adj(P2[k-1],q)&&cur)cur.d+="L"+xy;else{const sp=P2.slice(0,k).reverse().find(o=>o.type==="splitter"&&adj(o,q));cur={d:sp?"M"+C(sp.x,sp.y,sp.z).join(" ")+"L"+xy:"M"+xy,c:sp?sp.color:q.color};parts.push(cur)}if(q.kind==="trafo"){cur={d:"M"+xy,c:q.color};parts.push(cur)}});
   for(const p of parts)s+=`<path d="${p.d}" pathLength="1" class="ly-flow${p.c===RAW?" raw":" late"}" style="stroke:${p.c};color:${p.c}${saveData.settings.reducedMotion?";animation:none;stroke-dashoffset:0":""}"/>`;
   if(!r.ok){const e=r.errAt!=null?C(...lyPos(r.errAt)):pts[pts.length-1];s+=`<circle cx="${e[0]}" cy="${e[1]}" r="9" class="ly-errdot"/>`}continue}
  let d="M"+pts[0].join(" ");for(let k=1;k<P2.length;k++){if(adj(P2[k-1],P2[k]))d+="L"+pts[k].join(" ");else{const sp=P2.slice(0,k).reverse().find(q=>q.type==="splitter"&&adj(q,P2[k]));d+=sp?"M"+C(sp.x,sp.y,sp.z).join(" ")+"L"+pts[k].join(" "):"M"+pts[k].join(" ")}}
  s+=`<path d="${d}" pathLength="1" class="ly-flow${lastResult.burnt&&l.sources.some(q=>q.fire)?(r.color===FIRE?" fire":" late"):""}" style="stroke:${r.color};color:${r.color}${saveData.settings.reducedMotion?";animation:none;stroke-dashoffset:0":""}"/>`;
  if(r.color===FIRE)s+=`<path d="${d}" class="ly-fspark"/>`; // V2.88.0: heller Kern auch im Fluss-Test
  if(!r.ok){const e=r.errAt!=null?C(...lyPos(r.errAt)):pts[pts.length-1];s+=`<circle cx="${e[0]}" cy="${e[1]}" r="9" class="ly-errdot"/>`}}
 return s+merge+names+"</svg>"} // Sammler-Gehäuse beim Fluss-Test über der leuchtenden Leitung (V2.75.0)
function bindLayers(){document.querySelectorAll("#board .ly-plane,#layerTabs [data-layer]").forEach(b=>b.onclick=()=>{layerZ=Number(b.dataset.layer);isoView=false;storyTaught();refreshGame();fitBoard()}); /* V2.54.1: Größe nach Wechsel aus 3D neu berechnen */
 const t=$("#ly3d");if(t)t.onclick=()=>{isoView=!isoView;refreshGame();fitBoard()}}
function updateLayerChrome(){lyPre=lySim();const tabs=$("#layerTabs");if(tabs)tabs.innerHTML=layerTabsHTML();const b=$("#board");if(b){b.classList.toggle("iso",isoView);b.setAttribute("aria-label",isoView?"Spielfeld, 3D-Ansicht":`Spielfeld, Etage ${layerZ+1}`)}const t=$("#ly3d");if(t){t.classList.toggle("on",isoView);t.setAttribute("aria-pressed",String(isoView))}}
// V2.62.0: Auto-Ausrichtung auf Etagen-Brettern (Engine.suggestLayer), seit V2.64.0 auch in den Einsätzen. lyGuessed = zuletzt gesetztes Teil mit nur geratenem
// Ausgang; es dreht sich mit, wenn das nächste Teil daneben gesetzt wird. Gilt nur für dieses eine Teil und nur unverändert.
let lyGuessed=null;
function lyGuess(auto,cell){lyGuessed=auto&&auto.open?{map:placements,cell,rotation:placements.get(cell).rotation}:null}
function lySuggest(index,type,link){if(!saveData.settings.autoConnect)return null;
 const g=lyGuessed&&lyGuessed.map===placements&&placements.has(lyGuessed.cell)?new Map([[lyGuessed.cell,lyGuessed.rotation]]):null,m=new Map();
 for(const [i,p] of placements)m.set(i,p.type==="portal"?{type:"shaft",rotation:p.rotation,link:p.link}:p);
 const s=Engine.suggestLayer(LY()?currentLevel:Engine.flat(currentLevel),m,index,type,rotation,{link,guessed:g});
 if(s.turned)placements.get(s.turned.index).rotation=s.turned.rotation;return s}
// V2.85.0 Easter Egg 8: In einer Werkstatt-Aufgabe sitzt ein kleiner Krebs auf einem freien Feld (Missions-Feld crab). Antippen vertreibt ihn, danach ist
// das Feld frei. Gemerkt unter story.eggs.krebs; ohne Einfluss auf Fortschritt, XP und Ende.
function crabAt(i){const c=currentLevel.crab;return !!(c&&!placements.has(i)&&lyIdx(c.x,c.y,c.z||0)===i&&!((storyLoad().eggs||{}).krebs))}
const CRAB_SVG='<svg class="crab-svg" viewBox="0 0 100 100" aria-hidden="true"><g fill="none" stroke="#ff7a59" stroke-width="5" stroke-linecap="round"><path d="M30 62L16 70M32 70L22 82M70 62L84 70M68 70L78 82M32 48L20 38M68 48L80 38"/><path d="M42 44V36M58 44V36"/></g><path d="M20 38C8 34 10 18 22 18L20 28L30 24C34 34 28 40 20 38ZM80 38C92 34 90 18 78 18L80 28L70 24C66 34 72 40 80 38Z" fill="#ff7a59"/><ellipse cx="50" cy="60" rx="24" ry="17" fill="#ff7a59"/><circle cx="42" cy="34" r="4" fill="#eafcff"/><circle cx="58" cy="34" r="4" fill="#eafcff"/><path d="M42 66Q50 72 58 66" fill="none" stroke="#7a2a18" stroke-width="3.5" stroke-linecap="round"/></svg>';
function lyTap(index){const l=currentLevel,f=lyFixed(index),prior=placements.get(index);
 if(crabAt(index)){const s=storyLoad();s.eggs={...(s.eggs||{}),krebs:1};storySave(s);tactile("tap");setFeedback("Ein Krebs!","Er wandert seitwärts davon. Brandt: „Der war schon bei Herakles lästig.“");refreshGame();return}
 if(f==="wall"&&l.logbook){const [x,y,z]=lyPos(index);if(l.logbook.x===x&&l.logbook.y===y&&l.logbook.z===z){storyLogFind(l.logbook);return}}
 if(f){setFeedback("Feld belegt.",lyAt(l.sources,index)&&lyAt(l.sources,index).fire?"Der Brenner ist fest eingebaut. Führe sein Feuer in einen Stumpf.":f==="stump"?(lyBurnt(index)?"Der Stumpf ist ausgebrannt. Seine Sperrzone ist weg.":l.sources.some(s=>s.fire)?"Neben dem Stumpf fließt seine Farbe nicht. Feuer brennt ihn aus.":`Ein Stumpf: Neben ihm darf kein Strom seiner Farbe fließen.`):f==="trafo"?"Der Umspanner ist fest eingebaut. Er nimmt nur Werksstrom (W).":f==="tube"?"Die Rohrpost ist fest eingebaut. Strom fließt nur durch ihre Öffnungen.":f==="valve"?"Das Ventil lässt nur seine Farbe durch, und nur in Pfeilrichtung.":"Quelle, Senke und Hindernisse lassen sich nicht ändern.");return}
 const done=(t,x)=>{lastResult=null;lyErr=null;setFeedback(t,x);refreshGame()};
 if(prior){pushHistory();lyGuessed=null;
  if(prior.locked&&selectedType==="erase"){history.pop();setFeedback("Fest eingebaut.",`Das reparierte Teil bleibt an seinem Platz. Antippen dreht ${prior.type==="portal"?"das Schachtende":"es"}.`);return}
  if(selectedType==="erase"){tactile("tap");placements.delete(index);if(prior.type==="portal")placements.delete(prior.link);selectedCell=null;return done(prior.type==="portal"?"Schacht entfernt.":"Rohr entfernt.",prior.type==="portal"?"Beide Enden sind entfernt, die Felder auf beiden Etagen wieder frei.":"Das Feld ist wieder frei.")}
  if(prior.type==="cross"){history.pop();selectedCell=index;return done("Kreuzung.","Zwei getrennte Durchgänge, drehen ist nicht nötig.")}
  tactile("rotate");prior.rotation=(prior.rotation+1)%4;selectedCell=index;rotation=prior.rotation;
  return done(prior.type==="portal"?"Schachtende gedreht.":prior.type==="splitter"?"Splitter gedreht.":prior.type==="merger"?"Sammler gedreht.":"Rohr gedreht.",prior.type==="portal"?`Der Anschluss zeigt jetzt nach ${DIR_WORD[lyPort(prior)]}.`:`Neue Ausrichtung: ${rotation*90}°.`)}
 if(selectedType==="erase"){setFeedback("Kein Bauteil vorhanden.","Wähle ein belegtes Feld zum Entfernen.");return}
 const tip=lyTips(lyPre).get(index);
 if(selectedType==="portal"){const [x,y,z]=lyPos(index),cand=(shaftUp?[z+1,z-1]:[z-1,z+1]).filter(k=>k>=0&&k<l.layers).map(k=>lyIdx(x,y,k)).find(m=>!lyFixed(m)&&!placements.has(m));
  if(inventoryRemaining("portal")<2){setFeedback("Bauteil-Limit erreicht.","Alle Schächte dieser Mission sind verbaut. Entferne zuerst einen.");return}
  if(cand===undefined){setFeedback("Kein Platz für einen Schacht.","Auf den benachbarten Etagen ist dieses Feld belegt.");return}
  pushHistory();tactile("place");const auto=lySuggest(index,"shaft",cand),din=tip?(tip.dir+2)%4:3,dout=tip?tip.dir:1;
  placements.set(index,{type:"portal",rotation:auto?auto.rotation:(din+3)%4,link:cand});placements.set(cand,{type:"portal",rotation:auto?auto.linkRotation:(dout+3)%4,link:index});selectedCell=index;lyGuess(auto,cand);
  const up=lyZ(cand)>z,want=shaftUp?"oben":"unten";return done("Schacht gesetzt.",up===shaftUp?`Er führt nach ${want} zu Etage ${lyZ(cand)+1}. Antippen dreht seinen Anschluss.`:`Nach ${want} ist hier kein Platz, er führt nach ${up?"oben":"unten"} zu Etage ${lyZ(cand)+1}.`)}
 if(inventoryRemaining(selectedType)<=0){setFeedback("Bauteil-Limit erreicht.",`Alle ${currentLevel.inventory[selectedType]} ${({straight:"Geraden",elbow:"Bögen",splitter:"Splitter",merger:"Sammler",cross:"Kreuzungen"})[selectedType]} dieser Mission sind verbaut.`);return}
 pushHistory();tactile("place");const auto=lySuggest(index,selectedType),r=auto&&auto.aligned?auto.rotation:rotation;
 placements.set(index,{type:selectedType,rotation:r});selectedCell=index;rotation=r;lyGuess(auto,index);
 if(tip&&lyZone(index).some(q=>q.color===tip.color)){const n=Engine.STUMP_COLOR[lyZone(index).find(q=>q.color===tip.color).id];return done("Sperrzone.",`Hier darf kein ${n} fließen, daneben liegt ein ${n}-Stumpf.`)}
 done(selectedType==="splitter"?"Splitter eingesetzt.":selectedType==="merger"?"Sammler eingesetzt.":selectedType==="cross"?"Kreuzung eingesetzt.":"Rohr eingesetzt.",selectedType==="cross"?"Zwei getrennte Durchgänge, drehen ist nicht nötig.":selectedType==="merger"?"Zwei Eingänge, ein Ausgang. Antippen dreht ihn.":auto&&auto.turned?"Das Teil davor hat sich mitgedreht. Antippen dreht das Rohr.":auto&&auto.aligned?"Passend zu den Nachbarn. Antippen dreht das Rohr.":"Antippen dreht das Rohr.")}
function runFlowLayers(){const l=currentLevel;lastResult=lySim();tactile(lastResult.ok?"success":"error");flowing=lastResult.ok;lyErr=null;
 isoView=true;refreshGame();clearTimeout(runFlowLayers.t);const ms=saveData.settings.reducedMotion?0:1300;
 if(lastResult.ok){setFeedback("Energiefluss stabil.",l.sources.some(s=>s.fire)?"Ausgebrannt! Alle Leitungen erreichen ihre Senke.":"Alle Leitungen erreichen ihre Senke – über alle Etagen.");winLater(ms+300,()=>{if(currentLevel.phaseProto)phaseWin();else if(currentLevel.faultProto)faultWin();else if(currentLevel.tubeProto)tubeWin();else if(currentLevel.trafoProto)trafoWin();else if(currentLevel.mergeProto)mergeWin();else if(currentLevel.stumpProto)stumpWin();else if(currentLevel.fireProto)fireWin();else storyWin()})}
 else{failedTests++;const bad=lastResult.routes.find(r=>!r.ok);let reason=bad?bad.reason:(lastResult.errors[0]||"Prüfe die Anschlüsse."),z=layerZ;
  if(bad){if(bad.errAt!=null){lyErr=bad.errAt;z=lyZ(bad.errAt)}else{const s=bad.path[bad.path.length-1];z=s.z}}
  setFeedback("Kein gültiger Durchfluss.",`Etage ${z+1}: ${reason}`);runFlowLayers.t=setTimeout(()=>{if(!isoView||view!=="game"||!LY())return;layerZ=z;isoView=false;lastResult=null;refreshGame()},ms+700)}
 refreshFlowState()}
// ===== Prototyp „Störfall“ (Akt II „Tiefenalarm“, seit V2.37.0) =====
// Nur über ?stoerfall erreichbar, ohne Spielstand (Fortschritt nur bis zum Neuladen). Daten: levels/proto-stoerfall.json
// (aus tools/story-src/stoerfall-proto.json mit tools/storybuild.cjs und tools/faultgen.cjs). Das Brett startet mit dem
// alten Netz (prebuilt, frei veränderbar, zählt zum Inventar). Eingriff = Feld, das anders aussieht als zu Beginn
// (Gerade um 180° gedreht und Kreuzung zählen nicht). Sterne: Hinweis −1, mehr als 3 Fehlversuche −1, Ziel überschritten −1.
const FaultProto=((window.HydraFaultProto||{}).missions)||[];
// Handbuch-Eintrag erst mit Akt II im allgemeinen Handbuch; bis dahin auf der Prototyp-Übersicht
const FAULT_HB={k:"fault",t:"Störfall",x:"Das Brett startet mit einem alten Netz, das nicht mehr funktioniert: Ein Rohr ist gebrochen (rissiges Feld), ein neuer Abnehmer ist dazugekommen (pulsierende Senke) oder eine Quelle liegt an einem neuen Ort (sie pulsiert, ihr alter Platz ist gestrichelt). Die vorhandenen Teile darfst du drehen, entfernen und umsetzen. Jedes Feld, das am Ende anders aussieht als zu Beginn, ist ein Eingriff. In der Story bringt ein erreichtes Ziel einen Funkspruch; wer es überschreitet, hat die Mission trotzdem bestanden."};let faultDone={},faultStart=null;
const CRACK_SVG='<svg class="plate" viewBox="0 0 100 100" aria-hidden="true"><path d="M18 82L82 18M40 88L88 40M12 60L60 12" stroke="#4a6180" stroke-width="5" opacity=".4"/><path d="M58 4L42 34L60 50L38 74L48 96" fill="none" stroke="#ff7a59" stroke-width="6" stroke-linejoin="round"/><path d="M42 34L24 40M60 50L80 58" stroke="#ff7a59" stroke-width="3.5"/></svg>';
function lySig(p){if(!p)return"";if(p.type==="straight")return"S"+p.rotation%2;if(p.type==="cross")return"X";if(p.type==="portal")return"H"+p.rotation+">"+p.link;return p.type+p.rotation}
function faultChanges(){if(!faultStart||!currentLevel||!currentLevel.fault)return 0;let n=0;for(const k of new Set([...faultStart.keys(),...placements.keys()]))if(faultStart.get(k)!==lySig(placements.get(k)))n++;return n}
function faultChipUpdate(){const c=$("#faultCount");if(!c||!currentLevel.fault)return;const n=faultChanges(),m=currentLevel.fault.minChanges;c.textContent=`${n}/${m}`;const chip=$("#faultChip");if(chip){chip.classList.toggle("over",n>m);chip.setAttribute("aria-label",`Eingriffe ${n}, Ziel höchstens ${m}`)}}
function faultLevel(i){const m=FaultProto[i];
 return {id:"F-"+m.id,faultProto:{i,id:m.id},fault:m.fault,prebuilt:m.prebuilt,storyLabel:`STÖRFALL · ${m.fault.type==="abnehmer"?"NEUER ABNEHMER":"ROHRBRUCH"} · ${i+1}/${FaultProto.length}`,layered:{cols:m.cols,rows:m.rows,layers:m.layers},title:m.title,description:m.description,hints:m.hints,sector:"Störfall",xp:0,
  cols:m.cols,rows:m.rows,layers:m.layers,sources:m.sources,targets:m.targets,walls:m.walls,fixed:[],valves:m.valves||[],checkpoints:m.checkpoints||[],inventory:{straight:m.inventory.straight||0,elbow:m.inventory.elbow||0,splitter:m.inventory.splitter||0,cross:m.inventory.cross||0,portal:2*(m.inventory.shaft||0)}}}
function startFault(i){const m=FaultProto[i];if(!m)return;startLayered(faultLevel(i));faultStart=new Map([...placements].map(([k,p])=>[k,lySig(p)]));faultChipUpdate();
 openModal(m.title,m.before.text,'<button class="action-btn primary" data-modal-close>Reparatur beginnen</button>');$("#modalKicker").textContent="FUNKSPRUCH · "+m.before.from.toUpperCase();
 $("#modalExtra").innerHTML=`<div class="story-teach"><b>Störfall: ${m.fault.type==="abnehmer"?"neuer Abnehmer":"Rohrbruch"}</b><p>${m.fault.type==="abnehmer"?"Die pulsierende Senke ist neu und muss mitversorgt werden.":"Das rissige Feld ist verschüttet, dort kann kein Rohr mehr liegen."} Das alte Netz liegt schon auf dem Brett. Jedes Feld, das du änderst, ist ein Eingriff – Ziel: höchstens ${m.fault.minChanges}.</p></div>`}
function faultWin(){if(view!=="game"||!LY()||!currentLevel.faultProto)return;const {i,id}=currentLevel.faultProto,m=FaultProto[i],n=faultChanges(),goal=m.fault.minChanges;
 faultDone[id]=Math.max(faultDone[id]||0,n<=goal?2:1);const nx=i+1<FaultProto.length?i+1:null;
 openModal("STÖRFALL BEHOBEN",`${m.after.from}: ${m.after.text}`,`<button class="action-btn" id="faultBack">Zur Übersicht</button>${nx!==null?'<button class="action-btn primary" id="nextLevel">Nächster Störfall →</button>':""}`);
 $("#modalKicker").textContent=currentLevel.storyLabel;$("#modalExtra").innerHTML=`<div class="story-pass" aria-label="Bestanden">✓ BESTANDEN</div><span class="fault-result${n>goal?" over":""}">Eingriffe: ${n} · Ziel: höchstens ${goal}${n<=goal?" ✓":" – überschritten"}</span>`;
 $("#faultBack").onclick=()=>{closeModal();show("fault")};const b=$("#nextLevel");if(b)b.onclick=()=>{closeModal();startFault(nx)}}
function faultHTML(){const items=FaultProto.map((m,i)=>{const st=faultDone[m.id]||0;return `<button class="level-card story-card${st?" done":""}" data-fault="${i}" aria-label="Störfall ${esc(m.title)}"><span class="level-number">T${i+1}</span><span class="level-info"><strong>${esc(m.title)}</strong><small>${m.fault.type==="abnehmer"?"Neuer Abnehmer":"Rohrbruch"} · ${m.layers===1?"1 Etage":`${m.layers} Etagen`} · Ziel ${m.fault.minChanges} Eingriffe${st===2?" · erreicht ✓":""}</small></span><span class="level-status ${st?"complete":""}">${st?"✓":"›"}</span></button>`}).join("");
 return `<section class="page-screen ps">${pageHead("PROTOTYP · AKT II","Tiefenalarm")}<p class="ps-intro">Störfall: Das alte Netz liegt schon auf dem Brett, aber es funktioniert nicht mehr. Repariere es mit möglichst wenigen Eingriffen. Ergebnisse werden nicht gespeichert.</p><div class="gs-card hb-list">${hbItemHTML(FAULT_HB)}</div><div class="gs-card"><div class="level-list">${items}</div></div><div class="bottom-note">PROTOTYP · KEIN SPIELSTAND · ?stoerfall</div></section>`}
function bindFault(){document.querySelectorAll("[data-fault]").forEach(b=>b.onclick=()=>startFault(Number(b.dataset.fault)))}
// ===== Prototyp „Rohrpost“ (Akt III „Alte Kanäle“, seit V2.46.0) =====
// Nur über ?rohrpost erreichbar, ohne Spielstand. Daten: levels/proto-rohrpost.json (aus tools/story-src/rohrpost-proto.json
// mit tools/tubegen.cjs write). Rohrpost: zwei feste Stationen mit je einer festen Öffnung, neutral, eine Leitung, beide Richtungen.
const TubeProto=((window.HydraTubeProto||{}).missions)||[];
const TUBE_HB={k:"tube",t:"Rohrpost",x:"Zwei feste Stationen mit gleicher Kennung (z. B. R1) sind durch ein Rohr verbunden, auch über weite Strecken und zwischen Etagen. Jede Station hat genau eine Öffnung (der Stutzen). Strom, der durch die Öffnung hineinfließt, kommt an der Gegenstation durch deren Öffnung wieder heraus. Jede Farbe darf die Rohrpost benutzen, aber nur eine Leitung je Rohrpost. Nicht jede Rohrpost wird gebraucht."};let tubeDone={};
function tubeLevel(i){const m=TubeProto[i];
 return {id:"R-"+m.id,tubeProto:{i,id:m.id},storyLabel:`ROHRPOST · ${i+1}/${TubeProto.length}`,layered:{cols:m.cols,rows:m.rows,layers:m.layers,floors:m.floors},floors:m.floors,title:m.title,description:m.description,hints:m.hints,sector:"Rohrpost",xp:0,
  cols:m.cols,rows:m.rows,layers:m.layers,sources:m.sources,targets:m.targets,walls:m.walls,tubes:m.tubes,fixed:[],valves:[],checkpoints:[],inventory:{straight:m.inventory.straight||0,elbow:m.inventory.elbow||0,splitter:m.inventory.splitter||0,cross:m.inventory.cross||0,portal:2*(m.inventory.shaft||0)}}}
function startTube(i){const m=TubeProto[i];if(!m)return;startLayered(tubeLevel(i));
 openModal(m.title,m.before.text,'<button class="action-btn primary" data-modal-close>Los geht’s</button>');$("#modalKicker").textContent="FUNKSPRUCH · "+m.before.from.toUpperCase();
 if(i===0)$("#modalExtra").innerHTML=`<div class="story-teach"><b>Neu: Rohrpost</b><p>${TUBE_HB.x}</p></div>`}
function tubeWin(){if(view!=="game"||!LY()||!currentLevel.tubeProto)return;const {i,id}=currentLevel.tubeProto,m=TubeProto[i];tubeDone[id]=1;const nx=i+1<TubeProto.length?i+1:null;
 openModal("ROHRPOST ANGESCHLOSSEN",`${m.after.from}: ${m.after.text}`,`<button class="action-btn" id="tubeBack">Zur Übersicht</button>${nx!==null?'<button class="action-btn primary" id="nextLevel">Nächste Übung →</button>':""}`);
 $("#modalKicker").textContent=currentLevel.storyLabel;$("#modalExtra").innerHTML='<div class="story-pass" aria-label="Bestanden">✓ BESTANDEN</div>';
 $("#tubeBack").onclick=()=>{closeModal();show("tubes")};const b=$("#nextLevel");if(b)b.onclick=()=>{closeModal();startTube(nx)}}
function tubeListHTML(){const items=TubeProto.map((m,i)=>{const st=tubeDone[m.id];return `<button class="level-card story-card${st?" done":""}" data-tube="${i}" aria-label="Übung ${esc(m.title)}"><span class="level-number">R${i+1}</span><span class="level-info"><strong>${esc(m.title)}</strong><small>${m.tubes.length===1?"1 Rohrpost":`${m.tubes.length} Rohrposten`} · ${m.layers===1?"1 Etage":`${m.layers} Etagen`} · ${m.cols} × ${m.rows}</small></span><span class="level-status ${st?"complete":""}">${st?"✓":"›"}</span></button>`}).join("");
 return `<section class="page-screen ps">${pageHead("PROTOTYP · AKT III","Alte Kanäle")}<p class="ps-intro">Rohrpost: feste Fernverbindungen zwischen zwei Stationen. Fünf Übungen zum Ausprobieren der Regeln. Ergebnisse werden nicht gespeichert.</p><div class="gs-card hb-list">${hbItemHTML(TUBE_HB)}</div><div class="gs-card"><div class="level-list">${items}</div></div><div class="bottom-note">PROTOTYP · KEIN SPIELSTAND · ?rohrpost</div></section>`}
function bindTubes(){document.querySelectorAll("[data-tube]").forEach(b=>b.onclick=()=>startTube(Number(b.dataset.tube)))}
// ===== Prototyp „Umspanner“ (Akt V „Die Talsperre“, seit V2.67.0) =====
// Nur über ?umspanner erreichbar, ohne Spielstand. Daten: levels/proto-umspanner.json (aus tools/story-src/umspanner-proto.json mit
// tools/trafogen.cjs write). Werksquelle (raw, Kennung W) → Umspanner (fest, Eingang/Ausgang) → Strom in der Farbe seiner Kennung.
const TrafoProto=((window.HydraTrafoProto||{}).missions)||[];
const TRAFO_HB={k:"trafo",t:"Umspanner",x:"Eine Werksquelle (W) liefert Werksstrom. Keine Senke nimmt ihn an. Erst ein Umspanner macht daraus Netzstrom in der Farbe, die auf ihm steht. Der Umspanner ist fest eingebaut: Strom fließt durch den grünen Eingang hinein und durch den farbigen Ausgang hinaus. Er nimmt nur Werksstrom und nur eine Leitung. Ein Splitter davor versorgt zwei Umspanner aus einer Quelle. Messpunkte und Ventile gelten für den Strom, der an ihrer Stelle fließt. Nicht jeder Umspanner wird gebraucht."};let trafoDone={};
const TRAFO_TEACH='<div class="story-teach"><b>Neu: Umspanner</b><p>Die Werksquelle (W) liefert Werksstrom, den keine Senke annimmt. Führe ihn durch den grünen Eingang in den Umspanner. Heraus kommt Strom in der Farbe, die auf dem Umspanner steht.</p></div>';
function trafoLevel(i){const m=TrafoProto[i];
 return {id:"UM-"+m.id,trafoProto:{i,id:m.id},storyLabel:`UMSPANNER · ${i+1}/${TrafoProto.length}`,layered:{cols:m.cols,rows:m.rows,layers:m.layers,floors:m.floors},floors:m.floors,title:m.title,description:m.description,hints:m.hints,sector:"Umspanner",xp:0,
  cols:m.cols,rows:m.rows,layers:m.layers,sources:m.sources,targets:m.targets,walls:m.walls,trafos:m.trafos,fixed:[],valves:m.valves||[],checkpoints:m.checkpoints||[],inventory:{straight:m.inventory.straight||0,elbow:m.inventory.elbow||0,splitter:m.inventory.splitter||0,cross:m.inventory.cross||0,portal:2*(m.inventory.shaft||0)}}}
function startTrafo(i){const m=TrafoProto[i];if(!m)return;startLayered(trafoLevel(i));
 openModal(m.title,m.before.text,'<button class="action-btn primary" data-modal-close>Los geht’s</button>');$("#modalKicker").textContent="FUNKSPRUCH · "+m.before.from.toUpperCase();
 if(i===0)$("#modalExtra").innerHTML=TRAFO_TEACH}
function trafoWin(){if(view!=="game"||!LY()||!currentLevel.trafoProto)return;const {i,id}=currentLevel.trafoProto,m=TrafoProto[i];trafoDone[id]=1;const nx=i+1<TrafoProto.length?i+1:null;
 openModal("UMSPANNER AM NETZ",`${m.after.from}: ${m.after.text}`,`<button class="action-btn" id="trafoBack">Zur Übersicht</button>${nx!==null?'<button class="action-btn primary" id="nextLevel">Nächste Übung →</button>':""}`);
 $("#modalKicker").textContent=currentLevel.storyLabel;$("#modalExtra").innerHTML='<div class="story-pass" aria-label="Bestanden">✓ BESTANDEN</div>';
 $("#trafoBack").onclick=()=>{closeModal();show("trafos")};const b=$("#nextLevel");if(b)b.onclick=()=>{closeModal();startTrafo(nx)}}
function trafoListHTML(){const items=TrafoProto.map((m,i)=>{const st=trafoDone[m.id];return `<button class="level-card story-card${st?" done":""}" data-trafo="${i}" aria-label="Übung ${esc(m.title)}"><span class="level-number">U${i+1}</span><span class="level-info"><strong>${esc(m.title)}</strong><small>${m.trafos.length} Umspanner · ${m.layers===1?"1 Etage":`${m.layers} Etagen`} · ${m.cols} × ${m.rows}</small></span><span class="level-status ${st?"complete":""}">${st?"✓":"›"}</span></button>`}).join("");
 return `<section class="page-screen ps">${pageHead("PROTOTYP · AKT V","Die Talsperre")}<p class="ps-intro">Umspanner: Aus Werksstrom wird Netzstrom. Fünf Übungen zum Ausprobieren der Regeln. Ergebnisse werden nicht gespeichert.</p><div class="gs-card hb-list">${hbItemHTML(TRAFO_HB)}</div><div class="gs-card"><div class="level-list">${items}</div></div><div class="bottom-note">PROTOTYP · KEIN SPIELSTAND · ?umspanner</div></section>`}
function bindTrafos(){document.querySelectorAll("[data-trafo]").forEach(b=>b.onclick=()=>startTrafo(Number(b.dataset.trafo)))}
// ===== Prototyp „Sammler“ (Akt VI „Die sechs Rechner“, seit V2.74.0) =====
// Nur über ?sammler erreichbar, ohne Spielstand. Daten: levels/proto-sammler.json (aus tools/story-src/sammler-proto.json mit
// tools/mergegen.cjs write). Sammler (merger) = Bauteil zum Selberlegen: zwei Leitungen derselben Farbe hinein, eine heraus.
const MergeProto=((window.HydraMergeProto||{}).missions)||[];
const MERGE_HB={k:"merger",t:"Sammler",x:"Das Gegenstück zum Splitter: Zwei Leitungen derselben Farbe laufen hinein, eine kommt heraus. Du brauchst ihn, wenn eine Farbe mehrere Quellen hat. Jede Quelle muss jede Senke ihrer Farbe erreichen, aber eine Senke nimmt nur eine Leitung an. Sein Gehäuse läuft spitz auf den Ausgang zu, die beiden anderen Pfeile sind die Eingänge. Strom fließt erst weiter, wenn beide Eingänge versorgt sind. Werksstrom lässt sich mit Werksstrom sammeln, hinter einem Umspanner auch mit Netzstrom derselben Farbe."};let mergeDone={};
const MERGE_TEACH='<div class="story-teach"><b>Neu: Sammler</b><p>Er führt zwei Leitungen derselben Farbe zu einer zusammen. Jede Quelle muss die Senke erreichen, aber der Stutzen nimmt nur eine Leitung an. Das Gehäuse läuft spitz auf den Ausgang zu, die beiden anderen Pfeile sind die Eingänge. Antippen dreht das Teil.</p></div>';
function mergeLevel(i){const m=MergeProto[i];
 return {id:"SA-"+m.id,mergeProto:{i,id:m.id},storyLabel:`SAMMLER · ${i+1}/${MergeProto.length}`,layered:{cols:m.cols,rows:m.rows,layers:m.layers,floors:m.floors},floors:m.floors,title:m.title,description:m.description,hints:m.hints,sector:"Sammler",xp:0,
  cols:m.cols,rows:m.rows,layers:m.layers,sources:m.sources,targets:m.targets,walls:m.walls,trafos:m.trafos,fixed:[],valves:m.valves||[],checkpoints:m.checkpoints||[],inventory:{straight:m.inventory.straight||0,elbow:m.inventory.elbow||0,splitter:m.inventory.splitter||0,merger:m.inventory.merger||0,cross:m.inventory.cross||0,portal:2*(m.inventory.shaft||0)}}}
function startMerge(i){const m=MergeProto[i];if(!m)return;startLayered(mergeLevel(i));
 openModal(m.title,m.before.text,'<button class="action-btn primary" data-modal-close>Los geht’s</button>');$("#modalKicker").textContent="FUNKSPRUCH · "+m.before.from.toUpperCase();
 if(i===0)$("#modalExtra").innerHTML=MERGE_TEACH}
function mergeWin(){if(view!=="game"||!LY()||!currentLevel.mergeProto)return;const {i,id}=currentLevel.mergeProto,m=MergeProto[i];mergeDone[id]=1;const nx=i+1<MergeProto.length?i+1:null;
 openModal("SAMMLER AM NETZ",`${m.after.from}: ${m.after.text}`,`<button class="action-btn" id="mergeBack">Zur Übersicht</button>${nx!==null?'<button class="action-btn primary" id="nextLevel">Nächste Übung →</button>':""}`);
 $("#modalKicker").textContent=currentLevel.storyLabel;$("#modalExtra").innerHTML='<div class="story-pass" aria-label="Bestanden">✓ BESTANDEN</div>';
 $("#mergeBack").onclick=()=>{closeModal();show("merges")};const b=$("#nextLevel");if(b)b.onclick=()=>{closeModal();startMerge(nx)}}
function mergeListHTML(){const items=MergeProto.map((m,i)=>{const st=mergeDone[m.id],n=m.sources.length;return `<button class="level-card story-card${st?" done":""}" data-merge="${i}" aria-label="Übung ${esc(m.title)}"><span class="level-number">S${i+1}</span><span class="level-info"><strong>${esc(m.title)}</strong><small>${n} Quellen · ${m.layers===1?"1 Etage":`${m.layers} Etagen`} · ${m.cols} × ${m.rows}</small></span><span class="level-status ${st?"complete":""}">${st?"✓":"›"}</span></button>`}).join("");
 return `<section class="page-screen ps">${pageHead("PROTOTYP · AKT VI","Die sechs Rechner")}<p class="ps-intro">Sammler: Zwei Leitungen derselben Farbe werden eine. Fünf Übungen zum Ausprobieren der Regeln. Ergebnisse werden nicht gespeichert.</p><div class="gs-card hb-list">${hbItemHTML(MERGE_HB)}</div><div class="gs-card"><div class="level-list">${items}</div></div><div class="bottom-note">PROTOTYP · KEIN SPIELSTAND · ?sammler</div></section>`}
function bindMerges(){document.querySelectorAll("[data-merge]").forEach(b=>b.onclick=()=>startMerge(Number(b.dataset.merge)))}
// ===== Prototyp „Stumpf“ (Akt VII „Ausnahmezustand“, seit V2.81.0) =====
// Nur über ?stumpf erreichbar, ohne Spielstand. Daten: levels/proto-stumpf.json (aus tools/story-src/stumpf-proto.json mit
// tools/stumpgen.cjs write). Stumpf = festes Feld einer gekappten Quelle; seine Farbe darf nicht durch die Sperrzone fließen.
const StumpProto=((window.HydraStumpProto||{}).missions)||[];
const STUMP_HB={k:"stump",t:"Stumpf und Sperrzone",x:"Ein Stumpf ist der Rest einer gekappten Quelle und fest eingebaut. Um ihn herum liegt die Sperrzone, schraffiert in seiner Farbe: die vier Felder neben ihm und die Felder direkt darüber und darunter. Ein kleiner Pfeil zeigt, dass der Stumpf eine Etage höher (▲) oder tiefer (▼) liegt. Strom derselben Farbe darf nicht durch die Sperrzone fließen, andere Farben schon. Auch Werksstrom kann einen Stumpf hinterlassen: Der reagiert nur auf Werksstrom, nicht auf den umgespannten Strom dahinter. In der Rohrpost ist Strom sicher, nur ihre Stationen dürfen nicht in der Sperrzone liegen. In manchen Missionen wird eine Quelle erst zwischen zwei Phasen gekappt: Dann sitzt an ihrem Platz plötzlich ein Stumpf, und zwei neue Quellen brechen in der Nähe auf."};let stumpDone={};
const STUMP_TEACH='<div class="story-teach"><b>Neu: Stumpf</b><p>Vell hat hier eine Quelle gekappt. Übrig bleibt ein Stumpf. Auf den schraffierten Feldern um ihn herum darf kein Strom seiner Farbe fließen. Andere Farben dürfen hindurch.</p></div>';
function stumpLevel(i){const m=StumpProto[i];
 return {id:"ST-"+m.id,stumpProto:{i,id:m.id},storyLabel:`STUMPF · ${i+1}/${StumpProto.length}`,layered:{cols:m.cols,rows:m.rows,layers:m.layers,floors:m.floors},floors:m.floors,title:m.title,description:m.description,hints:m.hints,sector:"Stumpf",xp:0,
  cols:m.cols,rows:m.rows,layers:m.layers,sources:m.sources,targets:m.targets,walls:m.walls,stumps:m.stumps,tubes:m.tubes||[],trafos:m.trafos||[],fixed:[],valves:m.valves||[],checkpoints:m.checkpoints||[],inventory:{straight:m.inventory.straight||0,elbow:m.inventory.elbow||0,splitter:m.inventory.splitter||0,merger:m.inventory.merger||0,cross:m.inventory.cross||0,portal:2*(m.inventory.shaft||0)}}}
function startStump(i){const m=StumpProto[i];if(!m)return;startLayered(stumpLevel(i));
 openModal(m.title,m.before.text,'<button class="action-btn primary" data-modal-close>Los geht’s</button>');$("#modalKicker").textContent="FUNKSPRUCH · "+m.before.from.toUpperCase();
 if(i===0)$("#modalExtra").innerHTML=STUMP_TEACH}
function stumpWin(){if(view!=="game"||!LY()||!currentLevel.stumpProto)return;const {i,id}=currentLevel.stumpProto,m=StumpProto[i];stumpDone[id]=1;const nx=i+1<StumpProto.length?i+1:null;
 openModal("STUMPF UMGANGEN",`${m.after.from}: ${m.after.text}`,`<button class="action-btn" id="stumpBack">Zur Übersicht</button>${nx!==null?'<button class="action-btn primary" id="nextLevel">Nächste Übung →</button>':""}`);
 $("#modalKicker").textContent=currentLevel.storyLabel;$("#modalExtra").innerHTML='<div class="story-pass" aria-label="Bestanden">✓ BESTANDEN</div>';
 $("#stumpBack").onclick=()=>{closeModal();show("stumps")};const b=$("#nextLevel");if(b)b.onclick=()=>{closeModal();startStump(nx)}}
function stumpListHTML(){const items=StumpProto.map((m,i)=>{const st=stumpDone[m.id];return `<button class="level-card story-card${st?" done":""}" data-stump="${i}" aria-label="Übung ${esc(m.title)}"><span class="level-number">K${i+1}</span><span class="level-info"><strong>${esc(m.title)}</strong><small>${m.stumps.length} Stümpfe · ${m.layers===1?"1 Etage":`${m.layers} Etagen`} · ${m.cols} × ${m.rows}</small></span><span class="level-status ${st?"complete":""}">${st?"✓":"›"}</span></button>`}).join("");
 return `<section class="page-screen ps">${pageHead("PROTOTYP · AKT VII","Ausnahmezustand")}<p class="ps-intro">Stumpf: Neben einer gekappten Quelle darf ihre Farbe nicht fließen. Fünf Übungen zum Ausprobieren der Regeln. Ergebnisse werden nicht gespeichert.</p><div class="gs-card hb-list">${hbItemHTML(STUMP_HB)}</div><div class="gs-card"><div class="level-list">${items}</div></div><div class="bottom-note">PROTOTYP · KEIN SPIELSTAND · ?stumpf</div></section>`}
function bindStumps(){document.querySelectorAll("[data-stump]").forEach(b=>b.onclick=()=>startStump(Number(b.dataset.stump)))}
// ===== Prototyp „Ausbrennen“ (Akt VIII „Brandts Feuer“, seit V2.88.0) =====
// Nur über ?feuer erreichbar, ohne Spielstand. Daten: levels/proto-feuer.json (aus tools/story-src/feuer-proto.json mit tools/firegen.cjs write).
// Brenner = Quelle mit fire; seine Leitung muss in einen Stumpf münden, dessen Sperrzone dann verschwindet.
const FireProto=((window.HydraFireProto||{}).missions)||[];
const FIRE_HB={k:"fire",t:"Brenner und Ausbrennen",x:"Der Brenner schickt Feuer in Pfeilrichtung los. Lege ihm eine eigene Leitung aus den normalen Bauteilen, die in einen Stumpf mündet; von welcher Seite, ist egal. Der Stumpf brennt aus: Er bleibt im Weg, aber seine Sperrzone verschwindet. Gibt es mehrere Stümpfe, entscheidest du, welcher ausbrennt. Ein Splitter teilt auch das Feuer, dann braucht jeder Ast einen eigenen Stumpf. Sperrzonen halten Feuer nicht auf, aber es darf kein Rohr mit einer Farbe teilen und nicht in eine Senke."};let fireDone={};
const FIRE_TEACH='<div class="story-teach"><b>Neu: Ausbrennen</b><p>Der Brenner schickt Feuer los. Führe es mit normalen Rohren in einen Stumpf. Der brennt aus, und seine Sperrzone verschwindet.</p></div>';
function fireLevel(i){const m=FireProto[i];
 return {id:"FE-"+m.id,fireProto:{i,id:m.id},storyLabel:`FEUER · ${i+1}/${FireProto.length}`,layered:{cols:m.cols,rows:m.rows,layers:m.layers,floors:m.floors},floors:m.floors,title:m.title,description:m.description,hints:m.hints,sector:"Feuer",xp:0,
  cols:m.cols,rows:m.rows,layers:m.layers,sources:m.sources,targets:m.targets,walls:m.walls,stumps:m.stumps,tubes:[],trafos:[],fixed:[],valves:m.valves||[],checkpoints:m.checkpoints||[],inventory:{straight:m.inventory.straight||0,elbow:m.inventory.elbow||0,splitter:m.inventory.splitter||0,merger:m.inventory.merger||0,cross:m.inventory.cross||0,portal:2*(m.inventory.shaft||0)}}}
function startFire(i){const m=FireProto[i];if(!m)return;startLayered(fireLevel(i));
 openModal(m.title,m.before.text,'<button class="action-btn primary" data-modal-close>Los geht’s</button>');$("#modalKicker").textContent="FUNKSPRUCH · "+m.before.from.toUpperCase();
 if(i===0)$("#modalExtra").innerHTML=FIRE_TEACH}
function fireWin(){if(view!=="game"||!LY()||!currentLevel.fireProto)return;const {i,id}=currentLevel.fireProto,m=FireProto[i];fireDone[id]=1;const nx=i+1<FireProto.length?i+1:null;
 openModal("AUSGEBRANNT",`${m.after.from}: ${m.after.text}`,`<button class="action-btn" id="fireBack">Zur Übersicht</button>${nx!==null?'<button class="action-btn primary" id="nextLevel">Nächste Übung →</button>':""}`);
 $("#modalKicker").textContent=currentLevel.storyLabel;$("#modalExtra").innerHTML='<div class="story-pass" aria-label="Bestanden">✓ BESTANDEN</div>';
 $("#fireBack").onclick=()=>{closeModal();show("fires")};const b=$("#nextLevel");if(b)b.onclick=()=>{closeModal();startFire(nx)}}
function fireListHTML(){const items=FireProto.map((m,i)=>{const st=fireDone[m.id],n=m.stumps.length;return `<button class="level-card story-card${st?" done":""}" data-fire="${i}" aria-label="Übung ${esc(m.title)}"><span class="level-number">F${i+1}</span><span class="level-info"><strong>${esc(m.title)}</strong><small>${n} ${n===1?"Stumpf":"Stümpfe"} · ${m.layers===1?"1 Etage":`${m.layers} Etagen`} · ${m.cols} × ${m.rows}</small></span><span class="level-status ${st?"complete":""}">${st?"✓":"›"}</span></button>`}).join("");
 return `<section class="page-screen ps">${pageHead("PROTOTYP · AKT VIII","Brandts Feuer")}<p class="ps-intro">Ausbrennen: Feuer macht einen Stumpf unschädlich. Fünf Übungen zum Ausprobieren der Regeln. Ergebnisse werden nicht gespeichert.</p><div class="gs-card hb-list">${hbItemHTML(FIRE_HB)}</div><div class="gs-card"><div class="level-list">${items}</div></div><div class="bottom-note">PROTOTYP · KEIN SPIELSTAND · ?feuer</div></section>`}
function bindFires(){document.querySelectorAll("[data-fire]").forEach(b=>b.onclick=()=>startFire(Number(b.dataset.fire)))}
// ===== Prototyp „Nachwachsen“ (Akt IV „Zwei Köpfe“, seit V2.55.0) =====
// Nur über ?phasen erreichbar, ohne Spielstand. Daten: levels/proto-phasen.json (aus tools/story-src/phasen-proto.json mit
// tools/phasegen.cjs write). Mission in Phasen: Ist das Netz einer Phase geschlossen, wachsen neue Quellen (mit Senken) nach.
// Das gebaute Netz bleibt stehen (wie das alte Netz beim Störfall), jede Phase bringt Nachschub mit (phases[k].inventory = Bestand
// insgesamt). Ab Phase 2 zählt jedes geänderte Feld als Eingriff, Ziel phases[k].minChanges; „Neu starten“ setzt auf den Beginn der Phase zurück.
const PhaseProto=((window.HydraPhaseProto||{}).missions)||[];
const PHASE_HB={k:"phase",t:"Nachwachsen",x:"Manche Missionen haben mehrere Phasen. Ist das Netz einer Phase geschlossen, bricht eine neue Quelle auf (sie pulsiert), manchmal auch zwei. Es kann auch nur ein neuer Abnehmer dazukommen. Dein Netz bleibt stehen, ungenutzte Teile gehen ins Lager zurück, und du bekommst Nachschub an Bauteilen. Baue es so um, dass alle Quellen ihre Senken erreichen. Ab der zweiten Phase ist jedes Feld, das du änderst, ein Eingriff. „Neu starten“ setzt auf den Beginn der Phase zurück."};let phaseDone={};
const PIECE_NAMES={straight:["Gerade","Geraden"],elbow:["Bogen","Bögen"],splitter:["Splitter","Splitter"],merger:["Sammler","Sammler"],cross:["Kreuzung","Kreuzungen"],shaft:["Schacht","Schächte"]};
function phaseNachschub(m,p){const a=p?m.phases[p-1].inventory:{},b=m.phases[p].inventory;return Object.keys(PIECE_NAMES).map(t=>{const d=(b[t]||0)-(a[t]||0);return d>0?`+${d} ${PIECE_NAMES[t][d===1?0:1]}`:""}).filter(Boolean).join(", ")||"keiner"}
function phaseEnds(m,p){const has=o=>Engine.phaseHas(m,p,o),neu=o=>Engine.phaseNew(m,p,o);return {...(m.stumps?{stumps:Engine.phaseStumps(m,p)}:{}),sources:m.sources.filter(has).map(o=>neu(o)?{...o,isMoved:true}:o),targets:m.targets.filter(has).map(o=>neu(o)?{...o,isNew:true}:o)}} // V2.71.0: auch Werksquellen
function phaseLevel(i,p,keep){const m=PhaseProto[i],ph=m.phases[p];
 const inv=ph.inventory,N=m.cols*m.rows,pos=k=>({z:Math.floor(k/N),y:Math.floor(k%N/m.cols),x:k%m.cols});
 const prebuilt=keep?[...keep].map(([k,q])=>({...pos(k),type:q.type==="portal"?"shaft":q.type,rotation:q.rotation,...(q.type==="portal"?{link:pos(q.link)}:{})})):[];
 return {id:"N-"+m.id,phaseProto:{i,id:m.id,p},...(p?{fault:{type:"phase",minChanges:ph.minChanges},prebuilt}:{}),storyLabel:`NACHWACHSEN · ${i+1}/${PhaseProto.length} · PHASE ${p+1}/${m.phases.length}`,
  layered:{cols:m.cols,rows:m.rows,layers:m.layers,floors:m.floors},floors:m.floors,title:m.title,description:m.description,hints:m.hints,sector:"Nachwachsen",xp:0,
  cols:m.cols,rows:m.rows,layers:m.layers,...phaseEnds(m,p),
  walls:m.walls,fixed:[],valves:m.valves||[],checkpoints:m.checkpoints||[],inventory:{straight:inv.straight||0,elbow:inv.elbow||0,splitter:inv.splitter||0,merger:inv.merger||0,cross:inv.cross||0,portal:2*(inv.shaft||0)}}}
let phaseResults=[];
function startPhase(i,p,keep){const m=PhaseProto[i];if(!m)return;if(!p)phaseResults=[];startLayered(phaseLevel(i,p||0,keep));
 if(p){faultStart=new Map([...placements].map(([k,q])=>[k,lySig(q)]));faultChipUpdate()}
 const ph=m.phases[p||0];
 if(!p){openModal(m.title,m.before.text,'<button class="action-btn primary" data-modal-close>Los geht’s</button>');$("#modalKicker").textContent="FUNKSPRUCH · "+m.before.from.toUpperCase();
  $("#modalExtra").innerHTML=`<div class="story-teach"><b>${i===0?"Neu: Nachwachsen · ":""}${m.phases.length} Phasen</b><p>${i===0?PHASE_HB.x:"Ist das Netz geschlossen, wächst etwas nach. Dein Netz bleibt stehen."}</p></div>`}
 else phaseGrowModal(m,p)}
function phaseLater(){return !!(currentLevel&&((currentLevel.phaseProto&&currentLevel.phaseProto.p)||(currentLevel.storyPhase&&currentLevel.storyPhase.p)))}
function phaseGrowModal(m,p){const ph=m.phases[p],d=m.level||m,src=d.sources.filter(o=>Engine.phaseNew(m,p,o)),ends=d.targets.filter(o=>Engine.phaseNew(m,p,o)).length,raw=src.length&&src.every(o=>o.raw),join=src.length&&!ends&&(raw?(ph.inventory.merger||0)>(m.phases[p-1].inventory.merger||0):src.every(o=>!o.raw&&d.sources.some(q=>q.id===o.id&&Engine.phaseHas(m,p-1,q)))); // V2.78.0: join = weitere Quelle einer Farbe, die schon da ist, muss über einen Sammler dazu; V2.71.0: neue Werksquelle oder nur ein neuer Abnehmer
 if(ph.cut){phaseCutModal(m,p,src,ends);return} // V2.85.0
 openModal("Nachgewachsen",ph.text,'<button class="action-btn primary" data-modal-close>Weiter bauen</button>');$("#modalKicker").textContent=`PHASE ${p+1}/${m.phases.length} · ${src.length>1?"ZWEI NEUE QUELLEN":src.length?raw?"NEUE WERKSQUELLE":"NEUE QUELLE":ends>1?"ZWEI NEUE ABNEHMER":"NEUER ABNEHMER"}`;
 $("#modalExtra").innerHTML=`<div class="story-teach"><b>Nachschub: ${phaseNachschub(m,p)} · Ziel: höchstens ${ph.minChanges} Eingriffe</b><p>${src.length>1?"Die neuen Quellen pulsieren":src.length?`Die neue ${raw?"Werksquelle":"Quelle"} pulsiert`:ends>1?"Die neuen Senken pulsieren":"Die neue Senke pulsiert"}${join?` und ${src.length>1?"müssen":"muss"} über ${raw?"Umspanner und":"einen"} Sammler in deine Leitung`:""}. Dein Netz bleibt stehen, ungenutzte Teile sind zurück im Lager; jedes Feld, das du änderst, ist ein Eingriff.</p></div>`}
const phaseCuts=(m,p)=>(m.level||m).sources.filter(o=>o.until===p).length;
// V2.85.0 (Kapitel 40): Zwischen zwei Phasen kappt Vell eine Quelle – an ihrem Platz sitzt ein Stumpf, zwei neue sind aufgebrochen
function phaseCutModal(m,p,src,ends){const ph=m.phases[p],two=phaseCuts(m,p)>1; // V2.87.0: zwei Quellen im selben Augenblick gekappt (Kapitel 42)

 openModal("Gekappt",ph.text,'<button class="action-btn primary" data-modal-close>Netz umbauen</button>');$("#modalKicker").textContent=`PHASE ${p+1}/${m.phases.length} · ${two?"AUS ZWEI MACH VIER":"AUS EINS MACH ZWEI"}`;
 $("#modalExtra").innerHTML=`<div class="story-teach"><b>Nachschub: ${phaseNachschub(m,p)} · Ziel: höchstens ${ph.minChanges} Eingriffe</b><p>${two?"An den Plätzen der alten Quellen sitzen jetzt zwei Stümpfe: Strom ihrer Farbe darf nicht direkt daneben, darüber oder darunter fließen. ":"Am Platz der alten Quelle sitzt jetzt ein Stumpf: Strom seiner Farbe darf nicht direkt daneben, darüber oder darunter fließen. "}${two?"Die vier neuen Quellen pulsieren. Jede Farbe braucht einen eigenen Sammler für ihre beiden Quellen.":ends?"Die zwei neuen Quellen und die neue Senke pulsieren, jede Farbe braucht ihren eigenen Weg.":`Die zwei neuen Quellen pulsieren. Beide führen ${Engine.STUMP_COLOR[src[0].id]} und müssen ${m.phases[p].inventory.merger>1?"mit der dritten über zwei":"über einen"} Sammler zusammen.`} Dein Netz bleibt stehen, jedes geänderte Feld ist ein Eingriff.</p></div>`}
// V2.60.0: Beim Nachwachsen bleibt nur das stromführende Netz stehen; ungenutzte Teile gehen ins Lager zurück. Sonst würde ein nach Phase 2
// liegen gebliebenes Teil in Phase 3 fehlen und deren Eingriffsziel unerreichbar machen (Ziele rechnen mit dem reinen Netz).
function phaseNet(){const on=new Set(lySim().routes.flatMap(r=>r.path.map(q=>q.index)));return new Map([...placements].filter(([k,p])=>on.has(k)||(p.link!=null&&on.has(p.link))))}
function phaseWin(){if(view!=="game"||!LY()||!currentLevel.phaseProto)return;const {i,id,p}=currentLevel.phaseProto,m=PhaseProto[i];
 if(p)phaseResults[p]=faultChanges();
 if(p+1<m.phases.length){const keep=phaseNet();startPhase(i,p+1,keep);return}
 const ok=m.phases.every((ph,k)=>!k||phaseResults[k]<=ph.minChanges);phaseDone[id]=Math.max(phaseDone[id]||0,ok?2:1);const nx=i+1<PhaseProto.length?i+1:null;
 openModal("ALLE QUELLEN VERSORGT",`${m.after.from}: ${m.after.text}`,`<button class="action-btn" id="phaseBack">Zur Übersicht</button>${nx!==null?'<button class="action-btn primary" id="nextLevel">Nächste Übung →</button>':""}`);
 $("#modalKicker").textContent=currentLevel.storyLabel;
 $("#modalExtra").innerHTML='<div class="story-pass" aria-label="Bestanden">✓ BESTANDEN</div>'+m.phases.map((ph,k)=>k?`<span class="fault-result${phaseResults[k]>ph.minChanges?" over":""}">Phase ${k+1}: ${phaseResults[k]} Eingriffe · Ziel ${ph.minChanges}${phaseResults[k]<=ph.minChanges?" ✓":" – überschritten"}</span>`:"").join("");
 $("#phaseBack").onclick=()=>{closeModal();show("phases")};const b=$("#nextLevel");if(b)b.onclick=()=>{closeModal();startPhase(nx,0)}}
function phaseListHTML(){const items=PhaseProto.map((m,i)=>{const st=phaseDone[m.id]||0,grow=m.phases.slice(1).some(q=>q.ids.length>1);return `<button class="level-card story-card${st?" done":""}" data-phase="${i}" aria-label="Übung ${esc(m.title)}"><span class="level-number">N${i+1}</span><span class="level-info"><strong>${esc(m.title)}</strong><small>${m.phases.length} Phasen${grow?" · zwei Quellen auf einmal":""} · ${m.layers===1?"1 Etage":`${m.layers} Etagen`} · ${m.cols} × ${m.rows}${st===2?" · Ziele erreicht ✓":""}</small></span><span class="level-status ${st?"complete":""}">${st?"✓":"›"}</span></button>`}).join("");
 return `<section class="page-screen ps">${pageHead("PROTOTYP · AKT IV","Zwei Köpfe")}<p class="ps-intro">Nachwachsen: Ist das Netz geschlossen, brechen neue Quellen auf. Dein Netz bleibt stehen und wird umgebaut. Fünf Übungen zum Ausprobieren der Regeln. Ergebnisse werden nicht gespeichert.</p><div class="gs-card hb-list">${hbItemHTML(PHASE_HB)}</div><div class="gs-card"><div class="level-list">${items}</div></div><div class="bottom-note">PROTOTYP · KEIN SPIELSTAND · ?phasen</div></section>`}
function bindPhases(){document.querySelectorAll("[data-phase]").forEach(b=>b.onclick=()=>startPhase(Number(b.dataset.phase),0))}
// ===== Story-Kampagne „Hydra wächst“ (seit V2.26.0, in der App seit V2.36.0) =====
// Daten: levels/story-NN-*.json (Build → window.HydraStory). Fortschritt seit V2.36.0 im Spielstand unter story
// (vorher eigener Schlüssel hydra-logic-story-proto, wird beim Laden übernommen, siehe storyMigrate). Werkstatt: Fund eines defekten Teils nach einer Mission
// (reward), Reparatur als kleines Rätsel mit fest eingebautem Teil (kind "repair"); erst danach geht es weiter.
const Story=window.HydraStory||[];
// V2.40.0: Akte – Kapitel tragen act (Standard 1); actTitle/actPlan (geplante Kapitelzahl) am ersten Kapitel des Akts
const STORY_ACTS=(()=>{const a=[];Story.forEach((c,ci)=>{const n=c.act||1;let x=a.find(o=>o.act===n);if(!x){x={act:n,title:"",plan:0,cis:[]};a.push(x)}if(c.actTitle&&!x.title)x.title=c.actTitle;if(c.actPlan)x.plan=c.actPlan;x.cis.push(ci)});return a})();
const actOf=ci=>(Story[ci]&&Story[ci].act)||1,actInfo=n=>STORY_ACTS.find(a=>a.act===n);
function actComplete(n){const a=actInfo(n);return !!a&&a.cis.length>=(a.plan||a.cis.length)}
function actDone(n){const a=actInfo(n);return actComplete(n)&&a.cis.every(ci=>Story[ci].missions.every(m=>storyDone(m.id)))}
let storyActSel=null;
const STORY_PARTS={"shaft":{name:"Schacht",ch:1},"splitter":{name:"Splitter",ch:2},"cross":{name:"Kreuzung",ch:3,f:1},"valve":{name:"Ventil",ch:4,n:1},"core":{name:"Steuerkern",ch:5},"seal":{name:"Dichtmanschette",ch:7,f:1},"head":{name:"Verteilerkopf",ch:8},"cellar":{name:"Kellerschacht",ch:9},"probe":{name:"Messsonde",ch:10,f:1},"ctrl":{name:"Steuerventil",ch:11,n:1},"capsule":{name:"Rohrpostkapsel",ch:13,f:1},"switchbox":{name:"Weichenstellwerk",ch:14,n:1},"lock":{name:"Schleusentor",ch:15,n:1},"cabinet":{name:"Archivschrank",ch:16},"pump":{name:"Rückstaupumpe",ch:17,f:1},"spare":{name:"Reserveverteiler",ch:19},"site":{name:"Baustromkasten",ch:20},"twin":{name:"Doppelanschluss",ch:21},"plans":{name:"Planschrank",ch:22},"genset":{name:"Notaggregat",ch:23,n:1},"coil":{name:"Trafospule",ch:25,f:1},"panel":{name:"Schaltfeld",ch:26,n:1},"gate":{name:"Schütztafel",ch:27,f:1},"bearing":{name:"Turbinenlager",ch:28,n:1},"handwheel":{name:"Handrad",ch:29,n:1},"busbar":{name:"Sammelschiene",ch:31,f:1},"tape":{name:"Bandlaufwerk",ch:32,n:1},"relay":{name:"Relais",ch:33,n:1},"estop":{name:"Notschalter",ch:34},"pacer":{name:"Taktgeber",ch:35},"isolator":{name:"Isolator",ch:37},"siren":{name:"Warnsirene",ch:38,f:1},"breaker":{name:"Trennschalter",ch:39},"reel":{name:"Kabeltrommel",ch:40,f:1},"firepump":{name:"Löschpumpe",ch:41,f:1}};
// V2.41.0: Story-Bretter bleiben erhalten (keine Sterne in der Story, daher kein Vorteil beim Wiederholen).
function storyBoardSave(){if(view!=="game"||!currentLevel||!currentLevel.story||currentLevel.boardDone||!LY())return;
 // aktuellen Spielstand neu einlesen, damit eine zwischenzeitliche Änderung (anderer Tab, Import) nicht überschrieben wird
 try{const raw=localStorage.getItem(SAVE_KEY);if(raw&&JSON.parse(raw).version===2)saveData=loadSave()}catch(e){}
const s=storyLoad(),id=currentLevel.story.id,a=[];for(const [k,p] of placements)if(!p.locked)a.push(p.type==="portal"?[k,p.type,p.rotation||0,p.link]:[k,p.type,p.rotation||0]);s.boards=s.boards||{};
 const init=[...lyInitPlacements()].filter(([,p])=>!p.locked).map(([k,p])=>k+lySig(p)).sort().join(),now=a.map(e=>e[0]+lySig({type:e[1],rotation:e[2],link:e[3]})).sort().join();
 const old=JSON.stringify(s.boards[id]||null),nw=now===init?"null":JSON.stringify(a);if(old===nw){if(!Object.keys(s.boards).length)delete s.boards;return}
 if(now===init)delete s.boards[id];else s.boards[id]=a;if(!Object.keys(s.boards).length)delete s.boards;storySave(s)}
function storyBoardRestore(){const s=storyLoad(),a=(s.boards||{})[currentLevel.story.id];if(!a)return false;const L=currentLevel,N=L.cols*L.rows*L.layers,m=new Map([...placements].filter(([,p])=>p.locked)),used={};
 const blocked=new Set([...(L.walls||[]),...(L.sources||[]),...(L.targets||[]),...(L.valves||[]),...(L.tubes||[]).flatMap(t=>[t.a,t.b]),...(L.trafos||[]),...(L.stumps||[])].map(o=>lyIdx(o.x,o.y,o.z||0))); // V2.54.0: auch Rohrpost-Stationen (gespeichertes Brett eines geänderten Levels)
 for(const [c,t,r,l] of a){if(c>=N||blocked.has(c)||m.has(c)||(t==="portal"&&(l==null||l>=N)))return false;m.set(c,t==="portal"?{type:t,rotation:r,link:l}:{type:t,rotation:r});used[t]=(used[t]||0)+1}
 for(const t in used)if(used[t]>(L.inventory[t]||0))return false;placements=m;return true}
function storyLoad(){if(!saveData.story||typeof saveData.story.done!=="object")saveData.story={done:{}};return saveData.story}
function storySave(s){saveData.story=s;persist()}
function storyDone(id){return storyLoad().done[id]||0}
// V2.33.0: Logbuch (versteckte Einträge hinter Wänden mit Kerbe) und Entscheidungen; Teil des Story-Fortschritts
const STORY_LOG=Story.flatMap(c=>c.missions.filter(m=>m.logbook).map(m=>({...m.logbook,mission:m.title})));
// V2.44.0: Logbuch-Eintrag mit `choice` gibt es nur nach dieser Entscheidung 1 (HL-7)
function logShown(e,s){return !e.choice||e.choice===(((s||storyLoad()).choices||{}).hl7)}
function storyLogs(s){return STORY_LOG.filter(e=>logShown(e,s))}
// V2.80.0 Easter Egg 10: Bonus-Eintrag (Kapitel-Feld bonusLog), sobald alle Einträge aus needs gefunden sind. Nur berechnet, nichts gespeichert;
// zählt weder für „n von m“ noch für das geheime Ende.
const STORY_BONUS=Story.flatMap(c=>c.bonusLog?[c.bonusLog]:[]);
function storyBonus(s){const f=(s||storyLoad()).logbook||{};return STORY_BONUS.filter(b=>b.needs.every(id=>f[id]))}
function storyLogOpen(e){openModal(e.title,`${e.from}: ${e.text}`,'<button class="action-btn primary" data-modal-close>Weiter</button>');$("#modalKicker").textContent="LOGBUCH · FUNDSTÜCK"}
function storyLogFind(e){const s=storyLoad();s.logbook=s.logbook||{};const neu=!s.logbook[e.id];s.logbook[e.id]=1;storySave(s);storyLogOpen(e);const bonus=neu&&storyBonus(s).find(b=>b.needs.includes(e.id));if(neu)$("#modalExtra").innerHTML=`<span class="story-reward">Neuer Logbuch-Eintrag (${storyLogs(s).filter(x=>s.logbook[x.id]).length} von ${storyLogs(s).length}) · +1 Funkspruch</span>${bonus?`<span class="story-reward log-bonus">${esc(bonus.hint)}</span>`:""}`}
function storyDecide(m,back){const d=m.decision;openModal(d.title,d.text,d.options.map(o=>`<button class="action-btn${o.id===d.options[0].id?" primary":""}" data-choice="${o.id}">${esc(o.label)}</button>`).join(""));$("#modalKicker").textContent="ENTSCHEIDUNG";modalEnd=()=>{closeModal();back()};
 document.querySelectorAll("[data-choice]").forEach(b=>b.onclick=()=>{const o=d.options.find(x=>x.id===b.dataset.choice),s=storyLoad();s.choices=s.choices||{};s.choices[d.id]=o.id;storySave(s);storyActSel=null;
  openModal(o.label,`${o.result} ${d.after}`,'<button class="action-btn primary" id="storyBack">Zur Übersicht</button>');$("#modalKicker").textContent="ENDE VON AKT I";modalEnd=$("#storyBack").onclick=()=>{closeModal();back()}})}
function storyOpen(ci,mi){if(mi>0)return !!storyDone(Story[ci].missions[mi-1].id);if(ci===0)return true;const p=Story[ci-1];if(!p.missions.every(m=>storyDone(m.id)))return false;
 if(actOf(ci)!==actOf(ci-1)){const d=p.missions.find(m=>m.decision);if(d&&!(storyLoad().choices||{})[d.decision.id])return false}return true}
// Funkspruch je nach Entscheidung 1 (HL-7 neu gestartet / isoliert), sonst der Standardtext
function storyText(m,key){const v=m.variants,c=(storyLoad().choices||{}).hl7;return (v&&c&&v[c]&&v[c][key])||m[key]}
function storyPart(part){let found=false,repaired=false;for(const c of Story)for(const m of c.missions){if(m.reward===part&&storyDone(m.id))found=true;if(m.kind==="repair"&&m.part===part&&storyDone(m.id))repaired=true}return repaired?"repaired":found?"found":"none"}
function storyMissionHTML(ci,mi){const m=Story[ci].missions[mi],d=m.level||m,st=storyDone(m.id),open=storyOpen(ci,mi),rep=m.kind==="repair";
 return `<button class="level-card story-card${st?" done":""}${open?"":" locked"}${rep?" repair":""}" data-story="${ci}:${mi}" ${open?"":"disabled"} aria-label="${rep?"Werkstatt":"Mission"} ${esc(m.title)}"><span class="level-number">${rep?"⚙":String(Story[ci].missions.slice(0,mi+1).filter(x=>x.kind!=="repair").length).padStart(2,"0")}</span><span class="level-info"><strong>${esc(m.title)}</strong><small>${rep?"Werkstatt · Reparatur":`${d.layers===1?"1 Etage":`${d.layers} Etagen`} · ${d.cols}×${d.rows}`}${m.reward&&st?" · Fund ✓":""}</small></span><span class="level-status ${st?"complete":""}">${st?"✓":open?"›":"🔒"}</span></button>`}
function storyDecisionMission(){for(const c of Story)for(const m of c.missions)if(m.decision)return m;return null}
function storyEndHTML(act){act=act||1;if(act>1){const A=actInfo(act),done=actDone(act);return `<div class="gs-card story-end"><span class="gs-kicker">${done?`ENDE VON AKT ${ROMAN[act]}`:`AKT ${ROMAN[act]} · FORTSETZUNG FOLGT`}</span><p class="ps-intro">${done?(()=>{const L=A&&Story[A.cis[A.cis.length-1]];const N=actInfo(act+1);return `${L&&L.outro?esc(L.outro)+" ":""}${N?`Weiter in Akt ${ROMAN[act+1]||""} „${esc(N.title)}“.`:`Akt ${ROMAN[act+1]||""} folgt mit einem Update.`}`})():`Alle bisher verfügbaren Kapitel von Akt ${ROMAN[act]} „${esc(A?A.title:"")}“ sind gelöst. Die nächsten Kapitel folgen mit einem Update.`}</p></div>`}
const m=storyDecisionMission(),s=storyLoad(),ch=m&&(s.choices||{})[m.decision.id],o=ch&&m.decision.options.find(x=>x.id===ch);
 return `<div class="gs-card story-end"><span class="gs-kicker">ENDE VON AKT I</span><p class="ps-intro">HL-7 hat die Steuerung übergeben. Doch seit die Dämpfung von Sektor null abgeschaltet ist, bebt es unter dem Sockel. ${actInfo(2)?(o?"Akt II „Tiefenalarm“ ist freigeschaltet.":"Triff deine Entscheidung, dann öffnet Akt II „Tiefenalarm“."):"Fortsetzung folgt in Akt II „Tiefenalarm“."}</p>${m?`<p class="story-choice">Deine Entscheidung: <b>${o?esc(o.label):"noch offen"}</b></p><button class="action-btn" id="storyDecide">${o?"Entscheidung ändern":"Entscheidung treffen"}</button>`:""}${o&&actInfo(2)?'<button class="action-btn primary story-to-act" data-act="2">Weiter zu Akt II</button>':""}</div>`}
function radioCardHTML(){const r=radioInfo();return `<div class="gs-card radio-card" id="radioCard"><div class="story-ch-head"><span class="gs-kicker">FUNKRESERVE</span><b class="radio-count">📻 ${r.left} ${r.left===1?"Funkspruch":"Funksprüche"}</b>${radioPips(r.left)}</div><p class="ws-note">Hinweis 1 ist immer frei. Hinweis 2 und 3 kosten je einen Funkspruch. <b>Sparsam einsetzen:</b> Nachschub gibt es nur für Logbuch-Funde, Werkstatt-Aufträge und erreichte Eingriffsziele${r.spent?` · bisher eingesetzt: ${r.spent}`:""}.</p></div>`}
function storyRadioIntro(){const s=storyLoad();if(window.HYDRA_NO_INTRO||(s.hint&&s.hint.radio))return;s.hint={...(s.hint||{}),radio:1};storySave(s);const r=radioInfo(s);
 openModal("FUNKRESERVE",`Mira: „Du hast ${r.left} Funksprüche für Rückfragen bei mir. Den ersten Hinweis jeder Mission gebe ich dir immer. Für den zweiten und dritten brauchst du einen Funkspruch – und die Leitung ist knapp. Nachschub gibt es nur, wenn du Logbuch-Einträge findest oder Brandt in der Werkstatt hilfst.“`,'<button class="action-btn primary" data-modal-close>Verstanden</button>');$("#modalKicker").textContent="NEU IN DER STORY";$("#modalExtra").innerHTML=radioPips(r.left)}
function storyLogHTML(){const LOGS=storyLogs();if(!LOGS.length)return "";const found=storyLoad().logbook||{},n=LOGS.filter(e=>found[e.id]).length;
 return `<div class="gs-card story-ws story-log"><div class="story-ch-head"><span class="gs-kicker">LOGBUCH · ${n}/${LOGS.length}</span><b>Fundstücke</b></div><p class="ws-note">${n?"Gefundene Einträge lassen sich hier erneut lesen.":"In manchen Missionen ist etwas versteckt. Achte auf Wände, die anders aussehen."}</p><div class="ws-list">${LOGS.map(e=>found[e.id]?`<button class="ws-part repaired log-entry" data-log="${e.id}"><span class="ws-icon" aria-hidden="true">✎</span><span><b>${esc(e.title)}</b><small>${esc(e.from)}</small></span></button>`:`<div class="ws-part none"><span class="ws-icon" aria-hidden="true">?</span><span><b>Verschollener Eintrag</b><small>noch nicht gefunden</small></span></div>`).join("")}${storyBonus().map(e=>`<button class="ws-part found log-entry" data-log="${e.id}"><span class="ws-icon" aria-hidden="true">★</span><span><b>${esc(e.title)}</b><small>Bonus · ${esc(e.from)}</small></span></button>`).join("")}</div></div>`}
function storyNext(){for(let ci=0;ci<Story.length;ci++)for(let mi=0;mi<Story[ci].missions.length;mi++)if(!storyDone(Story[ci].missions[mi].id)&&storyOpen(ci,mi))return [ci,mi];return null}
// V2.36.0: Story-Karte auf dem Startbildschirm (Kapitel, Fortschritt im Kapitel, nächste Mission)
function gradeListHTML(r){return `<div class="gs-card grade-list"><div class="hs-row"><span class="gs-kicker">DIENSTGRADE</span><span class="ps-legend">XP · Meilenstein</span></div>${GRADES.map((g,i)=>`<div class="grade-row${i<r.grade?" done":""}${i===r.grade-1?" cur":""}"><span class="grade-no">${i+1}</span><b>${esc(g.n)}</b><small>${g.xp.toLocaleString("de-DE")} XP${g.req?` · ${esc(g.req.map(gradeReqText).join(" oder "))}`:""}</small></div>`).join("")}</div>`}
// V2.49.0: Story-Karte – Schnittbild der Stadt (Datei story-karte.webp im Ordner assets, 3:4), Orte der neun Akte in Prozent des Bilds.
// Abgeschlossene Akte: Haken und Titel; laufender Akt: pulsierender Punkt; gesperrte und künftige Akte: Umriss ohne Namen.
const STORY_MAP="assets/story-karte.webp";
const MAP_SPOTS={1:[74,17],2:[27,33],3:[22,48],4:[20,16],5:[75,53],6:[20.5,62],7:[50,25],8:[80,33],9:[50,83]};
// V2.49.1: Verbindung zweier Orte als Bogen, der an allen anderen Orten vorbeiführt (Abstand im Bildmaß 300 × 400)
function mapArc(a,b){const P=n=>[MAP_SPOTS[n][0]*3,MAP_SPOTS[n][1]*4],[x1,y1]=P(a),[x2,y2]=P(b),dx=x2-x1,dy=y2-y1,others=Object.keys(MAP_SPOTS).map(Number).filter(n=>n!==a&&n!==b).map(P);let best=null;
 for(const k of [0,.15,-.15,.3,-.3,.45,-.45,.6,-.6,.75,-.75,.9,-.9]){const cx=(x1+x2)/2-dy*k,cy=(y1+y2)/2+dx*k;let d=1e9;for(let t=.08;t<.93;t+=.04){const u=1-t,x=u*u*x1+2*u*t*cx+t*t*x2,y=u*u*y1+2*u*t*cy+t*t*y2;for(const [ox,oy] of others)d=Math.min(d,Math.hypot(x-ox,y-oy))}
  if(!best||d>best.d+.5)best={d,cx,cy};if(d>=46)break}
 return `M${x1} ${y1}Q${best.cx.toFixed(1)} ${best.cy.toFixed(1)} ${x2} ${y2}`}
function mapState(n){const a=actInfo(n);if(!a||!a.cis.length||!storyOpen(a.cis[0],0))return "locked";return actDone(n)?"done":"open"}
function storyMapHTML(sel){const st={};for(let n=1;n<=9;n++)st[n]=mapState(n);const lit=Object.keys(MAP_SPOTS).map(Number).filter(n=>st[n]!=="locked");
 const holes=lit.map(n=>`<circle cx="${MAP_SPOTS[n][0]*3}" cy="${MAP_SPOTS[n][1]*4}" r="58"/>`).join(""),line=lit.length>1?`<path d="${lit.slice(1).map((n,i)=>mapArc(lit[i],n)).join(" ")}" fill="none" stroke="#19e5ff" stroke-width="1.4" stroke-dasharray="2 4" opacity=".7" vector-effect="non-scaling-stroke"/>`:"";
 const spots=Object.entries(MAP_SPOTS).map(([k,[x,y]])=>{const n=Number(k),a=actInfo(n),s=st[n],pos=`style="left:${x}%;top:${y}%"`;
  if(s==="locked")return a?`<button class="story-act map-spot locked" data-act="${n}" ${pos} disabled aria-label="Akt ${ROMAN[n]} gesperrt"><span class="map-dot">?</span></button>`:`<span class="map-spot locked" data-spot="${n}" ${pos} aria-hidden="true"><span class="map-dot">?</span></span>`;
  return `<button class="story-act map-spot ${s}${n===sel?" on":""}" data-act="${n}" ${pos} aria-pressed="${n===sel}" aria-label="Akt ${ROMAN[n]} ${esc(a.title)}${s==="done"?", abgeschlossen":""}"><span class="map-dot">${s==="done"?"✓":ROMAN[n]}</span><span class="map-label">${s==="done"?ROMAN[n]+" · ":""}${esc((a.title||"").toUpperCase())}</span></button>`}).join("");
 return `<div class="story-map"><img src="${STORY_MAP}" alt="Schnittbild der Stadt mit den Orten der Akte" draggable="false"><svg class="map-shade" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><defs><filter id="mapBlur"><feGaussianBlur stdDeviation="20"/></filter><mask id="mapMask"><rect width="300" height="400" fill="#fff"/><g fill="#000" filter="url(#mapBlur)">${holes}</g></mask></defs><rect width="300" height="400" fill="#020817" opacity=".64" mask="url(#mapMask)"/>${line}</svg>${spots}</div>`}
function storyCardHTML(icon){if(!Story.length)return "";const nx=storyNext(),started=Object.keys(storyLoad().done).length>0;
 const ci=nx?nx[0]:Math.max(0,...Story.map((c,i)=>storyOpen(i,0)?i:0)),A=actInfo(actOf(ci))||{act:1,title:"Hydra wächst",plan:Story.length,cis:[ci]},c=Story[ci],done=c.missions.filter(m=>storyDone(m.id)).length,m=nx?c.missions[nx[1]]:null,d=m?(m.level||m):null;
 const meta=m?(m.kind==="repair"?"Werkstatt · Reparatur":`${d.layers>1?`${d.layers} Etagen`:"1 Etage"} · ${d.cols} × ${d.rows}`):`Alle verfügbaren Kapitel von Akt ${ROMAN[A.act]} gelöst`;
 return `<div class="gs-card hs-mission hs-story"><img class="hs-map" src="${STORY_MAP}" alt="" aria-hidden="true" draggable="false">
  <div class="hs-row"><span class="gs-kicker">STORY · AKT ${ROMAN[A.act]} · KAPITEL ${A.cis.indexOf(ci)+1}/${A.plan||A.cis.length}</span><button class="hs-story-open" data-nav="story" aria-label="Story-Übersicht öffnen: Kapitel ${c.chapter}, ${done} von ${c.missions.length} gelöst"><span class="gs-xp">${done}/${c.missions.length} ›</span></button></div>
  <div class="hs-next"><span class="hs-label">${esc((A.title||"Hydra wächst").toUpperCase())} · ${esc(c.title.toUpperCase())}</span><strong>${esc(m?m.title:`Ende von Akt ${ROMAN[A.act]}`)}</strong><span class="hs-meta">${esc(meta)}<span class="radio-chip" aria-label="Funkreserve ${radioInfo().left}">📻 ${radioInfo().left}</span></span></div>
  <span class="hs-bar"><i style="width:${Math.round(done/c.missions.length*100)}%"></i></span>
  <button class="gs-test" id="storyContinue">${icon('<path d="M8 5v14l11-7z"/>')} ${nx?(started?"Story fortsetzen":"Story beginnen"):"Zur Story-Übersicht"}</button>
 </div>`}
function storyHTML(){
 const next=storyNext(),curAct=next?actOf(next[0]):(STORY_ACTS.filter(a=>storyOpen(a.cis[0],0)).pop()||STORY_ACTS[0]||{act:1}).act,act=storyActSel&&actInfo(storyActSel)?storyActSel:curAct,A=actInfo(act)||{act:1,title:"",cis:[]},aOpen=A.cis.length&&storyOpen(A.cis[0],0);
 const tabs=storyMapHTML(act);
 const chapters=Story.map((c,ci)=>{if(actOf(ci)!==act)return "";const done=c.missions.filter(m=>storyDone(m.id)).length;
  const open=storyOpen(ci,0),cur=next?next[0]===ci:ci===Story.length-1;
  return `<details class="gs-card story-chapter${open?"":" locked"}" data-chapter="${ci}"${cur?" open":""}><summary class="story-ch-head"><span class="gs-kicker">KAPITEL ${c.chapter}${open?"":" · 🔒"}</span><b>${esc(c.title)}</b><span class="hs-bar"><i style="width:${Math.round(done/c.missions.length*100)}%"></i></span><small>${done}/${c.missions.length}</small></summary>${(ci>0||act>1)&&c.intro?`<p class="story-ch-intro">${esc(c.intro)}</p>`:""}<div class="level-list">${c.missions.map((m,mi)=>storyMissionHTML(ci,mi)).join("")}</div></details>`}).join("");
 const parts=Object.entries(STORY_PARTS).filter(([k,p])=>Story[p.ch-1]&&actOf(p.ch-1)===act).map(([k,p])=>{const s=storyPart(k),known=Story.some(c=>c.missions.some(m=>m.reward===k||m.part===k));
  return `<div class="ws-part ${s}"><span class="ws-icon" aria-hidden="true">${s==="repaired"?"✓":s==="found"?"⚙":"?"}</span><span><b>${s==="none"&&!known?"Unbekanntes Teil":esc(p.name)}</b><small>${s==="repaired"?"repariert – im Einsatz":s==="found"?"defekt – Reparatur offen":`Fund in Kapitel ${p.ch}`}</small></span></div>`}).join("");
 return `<section class="page-screen ps">${pageHead(`STORY · AKT ${ROMAN[act]}`,A.title||"Hydra wächst")}
 ${tabs}
${!aOpen?`<div class="gs-card story-end"><span class="gs-kicker">AKT ${ROMAN[act]} GESPERRT</span><p class="ps-intro">Öffnet nach dem Finale von Akt ${ROMAN[act-1]||"I"} und deiner Entscheidung.</p></div>`:next&&actOf(next[0])===act?`<button class="gs-test ps-cta story-next" data-story="${next[0]}:${next[1]}">${ICON.play}<span>${esc(Story[next[0]].missions[next[1]].title)}</span></button>`:storyEndHTML(act)}
 <p class="ps-intro">${esc(act===1?(Story[0]?Story[0].intro:""):(Story[A.cis[0]].recap||Story[A.cis[0]].intro||""))}</p>
 ${radioCardHTML()}
 ${chapters}
 <div class="gs-card story-ws"><div class="story-ch-head"><span class="gs-kicker">WERKSTATT</span><b>Werkmeister Brandt</b></div><p class="ws-note">Defekte Teile aus den Missionen werden hier repariert und stehen danach in der Story zur Verfügung.</p><div class="ws-list">${parts}</div></div>
 ${storyLogHTML()}
 <button class="action-btn ps-reset" id="storyReset">Story-Fortschritt zurücksetzen</button>
 <div class="bottom-note">FORTSCHRITT IM SPIELSTAND · STORY-XP ZÄHLEN ZUM RANG</div></section>`}
function bindStory(){storyRadioIntro();document.querySelectorAll("[data-act]").forEach(b=>b.onclick=()=>{storyActSel=Number(b.dataset.act);render();window.scrollTo(0,0)});document.querySelectorAll("[data-story]").forEach(b=>b.onclick=()=>{const [ci,mi]=b.dataset.story.split(":").map(Number);startStory(ci,mi)});
 document.querySelectorAll("[data-log]").forEach(b=>b.onclick=()=>{const e=STORY_LOG.find(x=>x.id===b.dataset.log)||storyBonus().find(x=>x.id===b.dataset.log);if(e)storyLogOpen(e)});
 const dc=$("#storyDecide");if(dc)dc.onclick=()=>storyDecide(storyDecisionMission(),render);
 const r=$("#storyReset");if(r)r.onclick=()=>storyResetAsk(render)}
function storyResetAsk(after){const x=storyXp(storyLoad());confirmModal("Story zurücksetzen",`Den Story-Fortschritt löschen, einschließlich Logbuch und Entscheidungen? Die mit der Story verdienten ${x.toLocaleString("de-DE")} XP werden abgezogen. Die Einsätze bleiben unberührt.`,()=>{saveData.xp=Math.max(0,(Number(saveData.xp)||0)-x);storySave({done:{}});after()})}
function storyLevel(ci,mi){const m=Story[ci].missions[mi],d=m.level||m,num=Story[ci].missions.slice(0,mi+1).filter(x=>x.kind!=="repair").length;
 const o={id:"S-"+m.id,story:{ci,mi,id:m.id},logbook:m.logbook&&logShown(m.logbook)?m.logbook:null,...(m.crab?{crab:m.crab}:{}),storyLabel:`KAPITEL ${Story[ci].chapter} · ${m.kind==="repair"?"WERKSTATT":"MISSION "+num}`,layered:{cols:d.cols,rows:d.rows,layers:d.layers,...(m.floors?{floors:m.floors}:{})},title:m.title,description:m.description,hints:m.hints,sector:"Story",xp:0,
  cols:d.cols,rows:d.rows,layers:d.layers,sources:d.sources,targets:d.targets,walls:d.walls,fixed:d.fixed||[],valves:d.valves||[],checkpoints:d.checkpoints||[],tubes:d.tubes||[],...(d.trafos?{trafos:d.trafos}:{}),...(d.stumps?{stumps:d.stumps}:{}),...(d.prebuilt?{prebuilt:d.prebuilt,fault:d.fault}:{}),inventory:{straight:d.inventory.straight||0,elbow:d.inventory.elbow||0,splitter:d.inventory.splitter||0,merger:d.inventory.merger||0,cross:d.inventory.cross||0,portal:2*(d.inventory.shaft||0)}};
 return m.phases?storyPhaseLevel(o,m,d):o}
// V2.56.0: Nachwachsen in der Story – Zustand je Mission unter story.phases[id] = {p: aktuelle Phase (ab 1), start: Netz zu Beginn
// der Phase als [[Feld,Typ,Drehung,Verbindung?],…], r: Eingriffe je abgeschlossener Phase}; Phase 1 wird nicht gespeichert.
function storyPhaseState(m){const st=(storyLoad().phases||{})[m.id];return m.phases&&st&&st.p>0&&st.p<m.phases.length?st:{p:0,start:[],r:[]}}
function storyPhaseLevel(o,m,d){const st=storyPhaseState(m),p=st.p,ph=m.phases[p],N=d.cols*d.rows,pos=k=>({z:Math.floor(k/N),y:Math.floor(k%N/d.cols),x:k%d.cols}),inv=ph.inventory;
 Object.assign(o,phaseEnds({phases:m.phases,sources:d.sources,targets:d.targets,...(d.stumps?{stumps:d.stumps}:{})},p));
 o.inventory={straight:inv.straight||0,elbow:inv.elbow||0,splitter:inv.splitter||0,merger:inv.merger||0,cross:inv.cross||0,portal:2*(inv.shaft||0)};o.storyPhase={p,n:m.phases.length};o.headLabel=`${o.storyLabel.split(" · ").slice(1).join(" · ")} · PHASE ${p+1}/${m.phases.length}`;o.storyLabel+=` · PHASE ${p+1}/${m.phases.length}`; // Kopfzeile ohne Kapitel, sonst abgeschnitten
 if(p){o.fault={type:"phase",minChanges:ph.minChanges};o.prebuilt=st.start.map(([k,t,r,l])=>({...pos(k),type:t==="portal"?"shaft":t,rotation:r,...(t==="portal"?{link:pos(l)}:{})}))}return o}
function boardArr(map){const a=[];for(const [k,p] of map)if(!p.locked)a.push(p.type==="portal"?[k,p.type,p.rotation||0,p.link]:[k,p.type,p.rotation||0]);return a}
// V2.34.0: Einstieg in die Etagen – Erklärung bei der ersten Story-Mission mit mehreren Etagen, Etagen-Tasten und
// 3D-Knopf leuchten, bis zum ersten Mal die Etage gewechselt wurde (gespeichert als hint.layers im Story-Fortschritt)
function storyTeach(){const l=currentLevel;return !!(l&&l.story&&l.layers>1&&!((storyLoad().hint||{}).layers))}
function storyTaught(){if(!storyTeach())return;const s=storyLoad();s.hint={...(s.hint||{}),layers:1};storySave(s);document.querySelectorAll(".teach").forEach(e=>e.classList.remove("teach"))}
function storyFirstTube(ci,mi){for(let c=0;c<Story.length;c++)for(let i=0;i<Story[c].missions.length;i++){const m=Story[c].missions[i];if((m.tubes||[]).length)return c===ci&&i===mi}return false} // V2.47.0
function storyFirstMerge(ci,mi){for(let c=0;c<Story.length;c++)for(let i=0;i<Story[c].missions.length;i++)if((Story[c].missions[i].inventory||{}).merger)return c===ci&&i===mi;return false} // V2.75.0
function storyFirstTrafo(ci,mi){for(let c=0;c<Story.length;c++)for(let i=0;i<Story[c].missions.length;i++)if((Story[c].missions[i].trafos||[]).length)return c===ci&&i===mi;return false} // V2.68.0
function storyFirstStump(ci,mi){for(let c=0;c<Story.length;c++)for(let i=0;i<Story[c].missions.length;i++)if((Story[c].missions[i].stumps||[]).length)return c===ci&&i===mi;return false} // V2.82.0
function storyFirstLayered(ci,mi){for(let c=0;c<Story.length;c++)for(let i=0;i<Story[c].missions.length;i++){const m=Story[c].missions[i];if((m.layers||1)>1)return c===ci&&i===mi}return false}
const STORY_LAYERS_SVG=`<svg class="story-teach-svg" viewBox="0 0 220 120" aria-hidden="true"><polygon points="110,62 200,84 110,106 20,84" fill="#0b1828" stroke="#2e5e80" stroke-width="2"/><polygon points="110,14 200,36 110,58 20,36" fill="#0b1828" stroke="#2e5e80" stroke-width="2"/><line x1="110" y1="84" x2="110" y2="36" stroke="#19e5ff" stroke-width="6" stroke-linecap="round"/><circle cx="110" cy="84" r="7" fill="#19e5ff"/><circle cx="110" cy="36" r="7" fill="#19e5ff"/><text x="204" y="40" fill="#a9bdd7" font-size="13" text-anchor="end">Etage 2</text><text x="204" y="104" fill="#a9bdd7" font-size="13" text-anchor="end">Etage 1</text><text x="20" y="64" fill="#19e5ff" font-size="13">Schacht</text></svg>`;
function storyBegin(ci,mi){const m=Story[ci].missions[mi];startLayered(storyLevel(ci,mi));faultStart=currentLevel.fault?new Map([...placements].map(([k,p])=>[k,lySig(p)])):null;
 const restored=storyBoardRestore();if(restored)render();if(currentLevel.fault)faultChipUpdate();
 const paid=Math.max(1,(storyLoad().hints||{})[m.id]||1);if(paid>1){hintIndex=paid-1;hintsUsed=1;const hc=$("#hintCount");if(hc)hc.textContent=hintCountLabel()}}
function startStory(ci,mi){if(!Story[ci]||!Story[ci].missions[mi]||!storyOpen(ci,mi))return;const m=Story[ci].missions[mi],b=storyText(m,"before");
 storyBegin(ci,mi);if(m.phases&&currentLevel.storyPhase.p){phaseGrowModal(m,currentLevel.storyPhase.p);return}
 openModal(m.title,b.text,`<button class="action-btn primary" data-modal-close>${m.kind==="repair"?"Reparatur beginnen":m.fault?"Reparatur beginnen":"Los geht’s"}</button>`);
 $("#modalKicker").textContent="FUNKSPRUCH · "+b.from.toUpperCase();
 if(storyFirstTube(ci,mi))$("#modalExtra").innerHTML=`<div class="story-teach"><b>Neu: Rohrpost</b><p>${esc(TUBE_HB.x)}</p></div>`;
 if(storyFirstTrafo(ci,mi))$("#modalExtra").innerHTML=TRAFO_TEACH;
 if(storyFirstMerge(ci,mi))$("#modalExtra").innerHTML=MERGE_TEACH;
 if(storyFirstStump(ci,mi))$("#modalExtra").innerHTML=STUMP_TEACH;
 if(storyFirstLayered(ci,mi))$("#modalExtra").innerHTML=`<div class="story-teach"><b>Neu: Etagen</b>${STORY_LAYERS_SVG}<p>Ab jetzt hat das Brett zwei Etagen übereinander. Die Mission beginnt in der 3D-Ansicht mit beiden Etagen; tippe eine Etage an, um dort zu bauen. Mit den leuchtenden Tasten über dem Brett wechselst du die Etage, „3D“ zeigt wieder beide. Ein Schacht verbindet die Etagen an derselben Stelle.</p></div>`;
 else if(m.fault){const first=storyFirstFault(ci,mi),hl=first&&(storyLoad().choices||{}).hl7==="restart",cut=m.fault.type==="gekappt"&&storyFirstFault(ci,mi,"gekappt"),snip=m.fault.type==="schnitt"&&storyFirstFault(ci,mi,"schnitt");$("#modalExtra").innerHTML=`<div class="story-teach"><b>${first?"Neu: Störfall":cut?"Neu: Gekappt":snip?"Neu: Schnitt":"Störfall"} · Ziel: höchstens ${m.fault.minChanges} Eingriffe</b><p>${cut?"Die alte Quelle ist versiegt, ihr früherer Platz ist gestrichelt umrandet. Daneben sind zwei neue Quellen aufgebrochen, jede in ihrer eigenen Farbe. Bau das alte Netz so um, dass jede neue Quelle ihre Senke erreicht. Jedes geänderte Feld ist ein Eingriff.":snip?"Vell hat die alte Quelle gekappt. An ihrem Platz sitzt jetzt ein Stumpf, und sie ist woanders neu aufgebrochen. Bau das alte Netz um: Neben dem Stumpf darf kein Strom seiner Farbe mehr fließen. Jedes geänderte Feld ist ein Eingriff.":first?"Das alte Netz liegt schon auf dem Brett. Das rissige Feld ist verschüttet, dort kann kein Rohr mehr liegen. Vorhandene Teile darfst du drehen, entfernen und umsetzen. Jedes Feld, das am Ende anders aussieht als zu Beginn, ist ein Eingriff – der Zähler oben zeigt sie. Wer das Ziel erreicht, bekommt einen Funkspruch.":"Jedes geänderte Feld ist ein Eingriff. Erreichst du das Ziel, gibt es einen Funkspruch."}</p>${hl?'<p class="story-reward">📻 HL-7 hat dir zu Beginn von Akt II zwei Funksprüche überlassen.</p>':""}</div>`}
 if(m.phases){const first=storyFirstPhase(ci,mi);$("#modalExtra").innerHTML=`<div class="story-teach"><b>${first?"Neu: Nachwachsen · ":""}${m.phases.length} Phasen</b><p>${first?esc(PHASE_HB.x):m.phases.some(q=>q.cut)?(m.phases.some((q,k)=>phaseCuts(m,k)>1)?`Ist das Netz geschlossen, ${m.phases.length>2?"wächst Violett nach. Danach werden":"werden"} zwei Quellen zugleich gekappt, und vier neue brechen auf.`:"Ist das Netz geschlossen, wird eine Quelle gekappt, und zwei neue brechen auf.")+" Dein Netz bleibt stehen, ab der zweiten Phase zählt jedes geänderte Feld als Eingriff.":"Ist das Netz geschlossen, wächst etwas nach. Dein Netz bleibt stehen, ab der zweiten Phase zählt jedes geänderte Feld als Eingriff."}${phaseWaiting(m)?" Ein Umspanner ohne passende Senke wartet auf eine spätere Phase.":""}</p></div>`}}
function phaseWaiting(m){const d=m.level||m;return (d.trafos||[]).some(t=>!m.phases[0].ids.includes(t.id))} // V2.71.0
function storyFirstPhase(ci,mi){for(let c=0;c<Story.length;c++)for(let i=0;i<Story[c].missions.length;i++)if(Story[c].missions[i].phases)return c===ci&&i===mi;return false} // V2.56.0
function storyFirstFault(ci,mi,type){for(let c=0;c<Story.length;c++)for(let i=0;i<Story[c].missions.length;i++){const f=Story[c].missions[i].fault;if(f&&(!type||f.type===type))return c===ci&&i===mi}return false} // V2.54.1: optional erste Mission einer Störfall-Art (Kurzerklärung „Neu: Gekappt“)
function storyWin(){if(view!=="game"||!LY()||!currentLevel.story)return;const {ci,mi,id}=currentLevel.story,m=Story[ci].missions[mi];
 const sp=currentLevel.storyPhase,pr=sp?[...(currentLevel.phaseR||storyPhaseState(m).r||[])]:null;if(sp&&sp.p)pr[sp.p]=faultChanges();
 if(sp&&sp.p+1<sp.n){const s=storyLoad();s.phases=s.phases||{};s.phases[id]={p:sp.p+1,start:boardArr(phaseNet()),r:pr.map(x=>x==null?0:x)};if(s.boards){delete s.boards[id];if(!Object.keys(s.boards).length)delete s.boards}
  currentLevel.boardDone=true;storySave(s);storyBegin(ci,mi);phaseGrowModal(m,sp.p+1);return} // V2.56.0: nächste Phase, Netz bleibt stehen
 if(sp)currentLevel.phaseR=pr; // V2.63.0: erneuter Test nach dem Sieg zeigt dieselben Eingriffe
 const phOk=sp?m.phases.every((ph,k)=>!k||pr[k]<=ph.minChanges):false;
 const chWas=Story[ci].missions.every(x=>storyDone(x.id)),gradeWas=rankInfo(Number(saveData.xp)||0).grade; // V2.48.0: Abschluss-Feier
 const nf=m.fault&&currentLevel.fault?faultChanges():0,stars=sp?(phOk?2:1):m.fault&&currentLevel.fault?(nf<=m.fault.minChanges?2:1):1,s=storyLoad(),prev=s.done[id]||0,first=!prev,gain=first?storyMissionXp({...m,chapter:Story[ci].chapter}):0,goalNew=stars===2&&prev<2&&m.kind!=="repair";s.done[id]=Math.max(prev,stars);currentLevel.boardDone=true;if(s.boards){delete s.boards[id];if(!Object.keys(s.boards).length)delete s.boards}if(s.phases){delete s.phases[id];if(!Object.keys(s.phases).length)delete s.phases}if(gain)saveData.xp=(Number(saveData.xp)||0)+gain;storySave(s);radioChipUpdate();
 const nmi=mi+1<Story[ci].missions.length?[ci,mi+1]:ci+1<Story.length?[ci+1,0]:null;
 const reward=m.reward?`<span class="story-reward">⚙ Fund: ${(p=>p.f?"defekte":p.n?"defektes":"defekter")(STORY_PARTS[m.reward]||{})} ${esc((STORY_PARTS[m.reward]||{name:m.reward}).name)} – ab in die Werkstatt.</span>`:"";
 const chNow=!chWas&&Story[ci].missions.every(x=>storyDone(x.id)),A=actOf(ci),actNow=chNow&&actDone(A)&&actInfo(A).cis[actInfo(A).cis.length-1]===ci;
 const fin=chNow?()=>celebrate(ci,actNow,gradeWas):()=>show("story");
 const af=storyText(m,"after");openModal(m.kind==="repair"?"REPARATUR ABGESCHLOSSEN":"MISSION ERFÜLLT",`${af.from}: ${af.text}`,m.decision||chNow?'<button class="action-btn primary" id="storyBack">Weiter</button>':`<button class="action-btn" id="storyBack">Zur Übersicht</button>${nmi?`<button class="action-btn primary" id="nextLevel">${Story[nmi[0]].missions[nmi[1]].kind==="repair"?"Zur Werkstatt →":"Nächste Mission →"}</button>`:""}`);
 $("#modalKicker").textContent=currentLevel.storyLabel;$("#modalExtra").innerHTML=`<div class="story-pass" aria-label="Bestanden">✓ BESTANDEN</div>${m.fault?`<span class="fault-result${nf>m.fault.minChanges?" over":""}">Eingriffe: ${nf} · Ziel: höchstens ${m.fault.minChanges}${nf<=m.fault.minChanges?" ✓":" – überschritten"}</span>`:""}${sp?m.phases.map((ph,k)=>k?`<span class="fault-result${pr[k]>ph.minChanges?" over":""}">Phase ${k+1}: ${pr[k]} Eingriffe · Ziel ${ph.minChanges}${pr[k]<=ph.minChanges?" ✓":" – überschritten"}</span>`:"").join(""):""}${goalNew?`<span class="story-reward">📻 +1 Funkspruch für das erreichte Ziel</span>`:""}${gain?`<span class="story-xp">+${gain.toLocaleString("de-DE")} XP</span>`:""}${first&&m.kind==="repair"?`<span class="story-reward">📻 +1 Funkspruch</span>`:""}${reward}`;$("#storyBack").onclick=()=>{closeModal();if(m.decision)storyDecide(m,fin);else fin()};if(m.decision||chNow)modalEnd=$("#storyBack").onclick;const n=$("#nextLevel");if(n)n.onclick=()=>{closeModal();startStory(nmi[0],nmi[1])}}
// V2.48.0: Feierlicher Abschluss eines Kapitels und eines Akts (nur beim ersten Abschluss, Werte aus dem Spielstand berechnet)
const ACT_HEADS={1:0,2:1,3:2,4:3,5:4,6:5,7:6,8:8,9:9};
function storyStats(cis){const s=storyLoad(),r={n:0,xp:0,lg:0,lgAll:0,fg:0,fgAll:0,parts:[]};for(const ci of cis){const c=Story[ci];for(const m of c.missions){r.n++;r.xp+=storyMissionXp({...m,chapter:c.chapter});
 if(m.logbook&&logShown(m.logbook,s)){r.lgAll++;if((s.logbook||{})[m.logbook.id])r.lg++}if((m.fault||m.phases)&&m.kind!=="repair"){r.fgAll++;if((s.done[m.id]||0)>=2)r.fg++}if(m.kind==="repair"&&m.part)r.parts.push((STORY_PARTS[m.part]||{name:m.part}).name)}}return r}
function celebrateChapterSVG(n){const sp=Array.from({length:12},(_,k)=>{const a=k*30*Math.PI/180,c=["#19e5ff","#b28aff","#ffbd59"][k%3];return `<circle class="cel-spark" style="--dx:${Math.round(Math.cos(a)*74)}px;--dy:${Math.round(Math.sin(a)*74)}px;animation-delay:${.9+k*.03}s" cx="100" cy="100" r="3.5" fill="${c}"/>`}).join("");
 return `<svg class="cel-svg" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="62" fill="#0b1c30" stroke="#1d3d5c" stroke-width="10"/><circle class="cel-ring" cx="100" cy="100" r="62" fill="none" stroke="#19e5ff" stroke-width="10" stroke-linecap="round" pathLength="100" transform="rotate(-90 100 100)"/>${[0,90,180,270].map(r=>`<rect x="94" y="22" width="12" height="18" rx="3" fill="#19e5ff" transform="rotate(${r} 100 100)"/>`).join("")}<text x="100" y="99" text-anchor="middle" font-size="15" font-weight="800" fill="#a9bdd7" letter-spacing="2">KAPITEL</text><text class="cel-num" x="100" y="132" text-anchor="middle" font-size="40" font-weight="900" fill="#e8f6ff">${n}</text>${sp}</svg>`}
function celebrateActSVG(act){const lit=ACT_HEADS[act]||0,heads=Array.from({length:9},(_,k)=>{const a=(200+k*17.5)*Math.PI/180,x=150+Math.cos(a)*112,y=168+Math.sin(a)*112,on=k<lit,neu=on&&k===lit-1;
  return `<line x1="150" y1="168" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${on?"#b28aff":"#25405e"}" stroke-width="6" stroke-linecap="round"${neu?' class="cel-neck"':""}/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${neu?13:10}" fill="${on?"#b28aff":"#0b1c30"}" stroke="${on?"#e6d9ff":"#2e5e80"}" stroke-width="3"${neu?' class="cel-head"':""}/>`}).join("");
 return `<svg class="cel-svg cel-act" viewBox="0 0 300 200" aria-hidden="true"><path d="M20 196 Q150 120 280 196" fill="#0b1c30" stroke="#2e5e80" stroke-width="3"/>${heads}<circle cx="150" cy="168" r="22" fill="#132a44" stroke="#b28aff" stroke-width="3"/><text x="150" y="175" text-anchor="middle" font-size="${lit?16:18}" font-weight="900" fill="#e8f6ff">${lit?`${lit}/9`:"?"}</text></svg>`}
const headsText=n=>!n?"Unter der Stadt regt sich etwas.":n===1?"Der erste von neun Köpfen ist erwacht.":n===9?"Alle neun Köpfe sind erwacht.":`${["","","Zwei","Drei","Vier","Fünf","Sechs","Sieben","Acht"][n]} von neun Köpfen sind erwacht.`;
function celebrate(ci,act,gradeWas){const c=Story[ci],A=actOf(ci),info=actInfo(A),st=storyStats(act?info.cis:[ci]),gr=rankInfo(Number(saveData.xp)||0),up=gr.grade>gradeWas;
 const row=(k,v)=>`<div class="cel-row"><span>${k}</span><b>${v}</b></div>`;
 const stats=row(act?"Kapitel · Missionen":"Missionen",act?`${info.cis.length} · ${st.n}`:st.n)+row("XP",`+${st.xp.toLocaleString("de-DE")}`)+(st.lgAll?row("Logbuch",`${st.lg} von ${st.lgAll}`):"")+(st.fgAll?row("Eingriffsziele",`${st.fg} von ${st.fgAll}`):"")+(!act&&st.parts.length?row("Werkstatt",esc(st.parts.join(", "))):"");
 const nxt=ci+1<Story.length&&actOf(ci+1)===A?ci+1:null,N=act?actInfo(A+1):null,last=info&&Story[info.cis[info.cis.length-1]];
 const text=act?(last&&last.outro?last.outro:`Akt ${ROMAN[A]} „${info.title}“ ist abgeschlossen.`):`„${c.title}“ ist geschafft.${nxt!==null?` Als Nächstes: Kapitel ${Story[nxt].chapter} „${Story[nxt].title}“.`:""}`;
 openModal(act?`AKT ${ROMAN[A]} ABGESCHLOSSEN`:`KAPITEL ${c.chapter} ABGESCHLOSSEN`,text,`<button class="action-btn${nxt!==null?"":" primary"}" id="celBack">${act?"Zur Story":"Zur Übersicht"}</button>${!act&&nxt!==null?'<button class="action-btn primary" id="celNext">Nächstes Kapitel →</button>':""}`);
 $("#modalBackdrop").classList.add("celebrate");if(act)$("#modalBackdrop").classList.add("cel-act-wrap");
 $("#modalKicker").textContent=act?`STORY · ${info.title.toUpperCase()}`:`AKT ${ROMAN[A]} · ${(info?info.title:"").toUpperCase()}`;
 $("#modalExtra").innerHTML=`<div class="cel-emblem">${act?celebrateActSVG(A):celebrateChapterSVG(c.chapter)}</div>${act?`<p class="cel-heads">${headsText(ACT_HEADS[A])}${ACT_HEADS[A]>1?"<small>Der erste erwachte in Akt II.</small>":""}</p>`:""}<div class="cel-stats">${stats}</div>${up?`<span class="story-xp cel-grade">Neuer Dienstgrad: ${esc(gr.name)}</span>`:""}${act?`<span class="story-reward">${N?`Weiter in Akt ${ROMAN[A+1]} „${esc(N.title)}“.`:`Akt ${ROMAN[A+1]||""} folgt mit einem Update.`}</span>`:""}`;
 tactile("success");
 const off=()=>{$("#modalBackdrop").classList.remove("celebrate","cel-act-wrap");closeModal()};
 modalEnd=$("#celBack").onclick=()=>{off();show("story")};const nb=$("#celNext");if(nb)nb.onclick=()=>{off();startStory(nxt,0)}}
function startLevel(id){
 if(!isUnlocked(id)){const tp=tierPos[id];toast("Mission gesperrt",tp&&!tierOpen(tp.ti)?`Die Stufe „${Tiers[tp.ti].title}“ öffnet nach ${tierNeed(tp.ti)} gelösten Missionen in „${Tiers[tp.ti-1].title}“. Oder schalte alle Missionen in den Einstellungen frei.`:"Schließe zuerst die vorherige Mission dieser Stufe ab oder schalte alle Missionen in den Einstellungen frei.");return}
 currentLevel=Levels.find(l=>l.id===id);if(!currentLevel)return;
 const valid=Engine.validateLevel(currentLevel);if(!valid.valid){alert(valid.errors.join("\n"));return}
 // Jede Mission beginnt mit leerem Brett (V2.15.1); früher gespeicherte Bretter werden dabei entfernt.
 placements=new Map();
 const p=saveData.levels[id];if(p&&("board" in p||"switchVerifiedBranches" in p)){delete p.board;delete p.switchVerifiedBranches;persist()}
 history=[];selectedCell=null;selectedType="straight";rotation=0;lastResult=null;flowing=false;hintIndex=0;hintsUsed=0;failedTests=0;lyErr=null;show("game");maybeShowIntro();
}
function bindGame(){
 $("#exitGame").onclick=()=>{if(winNow())return;clearTimeout(runFlowLayers.t);storyBoardSave();show(currentLevel&&currentLevel.story?"story":currentLevel&&currentLevel.faultProto?"fault":currentLevel&&currentLevel.tubeProto?"tubes":currentLevel&&currentLevel.trafoProto?"trafos":currentLevel&&currentLevel.mergeProto?"merges":currentLevel&&currentLevel.stumpProto?"stumps":currentLevel&&currentLevel.fireProto?"fires":currentLevel&&currentLevel.phaseProto?"phases":LY()?"home":"levels")};if(LY())bindLayers()
 $("#board").querySelectorAll("[data-cell]").forEach(b=>b.onclick=()=>tapCell(Number(b.dataset.cell)));
 document.querySelectorAll("[data-piece]").forEach(b=>b.onclick=()=>{const pc=b.dataset.piece;if(LY()&&pc==="portal"){if(selectedType==="portal")shaftUp=!shaftUp;selectedType=pc;selectedCell=null;rotation=0;refreshGame();setFeedback(`Schacht nach ${shaftUp?"oben":"unten"} ${shaftUp?"▲":"▼"}.`,`Erneut antippen: nach ${shaftUp?"unten":"oben"}.`);return}selectedType=pc;selectedCell=null;rotation=0;refreshGame();});
 $("#rotateBtn").onclick=rotateSelection;
 $("#autoConnectBtn").onclick=toggleAutoConnect;
 $("#undoBtn").onclick=undo;
 $("#resetBtn").onclick=()=>confirmModal(phaseLater()?"Phase neu beginnen":"Mission neu starten",phaseLater()?"Zurück zum Netz zu Beginn dieser Phase?":currentLevel.fault?"Alle Änderungen verwerfen? Das alte Netz liegt danach wieder wie zu Beginn.":"Alle von dir gesetzten Teile entfernen?",()=>{placements=LY()?lyInitPlacements():new Map();history=[];selectedCell=null;lastResult=null;lyErr=null;refreshGame();storyBoardSave();if(currentLevel.fault)setFeedback("Altes Netz wiederhergestellt.","Alle Änderungen sind verworfen.");else setFeedback("Raster zurückgesetzt.","Setze die Leitungen neu.")});
 $("#testBtn").onclick=runFlow;
 $("#hintBtn").onclick=askHint;
 $("#infoBtn").onclick=toggleInfo;
 $("#modalBackdrop").onclick=e=>{if(e.target.id==="modalBackdrop")dismissModal()};
}
function refreshGame(){const old=$("#board");if(!old)return;if(LY())updateLayerChrome();old.innerHTML=boardHTML();if(LY()){bindLayers();fitNames()}old.querySelectorAll("[data-cell]").forEach(b=>b.onclick=()=>tapCell(Number(b.dataset.cell)));document.querySelectorAll("[data-piece]").forEach(b=>{b.classList.toggle("active",b.dataset.piece===selectedType);const isErase=b.dataset.piece==="erase";const left=isErase?null:inventoryRemaining(b.dataset.piece);b.disabled=isErase?false:left===0;const count=b.querySelector("[data-count]");if(count)count.textContent=countText(b.dataset.piece);});const inv=$("#inventorySummary");if(inv)inv.textContent=inventorySummary();document.querySelectorAll("[data-shaft-dir]").forEach(e=>e.textContent=shaftUp?"▲":"▼");const sel=$("#selectedLabel");if(sel)sel.textContent=selectedType==="erase"?"Entfernen":toolLabel(selectedType);$("#rotationLabel").textContent=(rotation*90)+"°";const autoBtn=$("#autoConnectBtn");if(autoBtn){autoBtn.textContent=`Auto ${saveData.settings.autoConnect?"an":"aus"}`;autoBtn.classList.toggle("on",!!saveData.settings.autoConnect);autoBtn.setAttribute("aria-pressed",String(!!saveData.settings.autoConnect));}faultChipUpdate();refreshFlowState()}
function tapCell(index){
 if(LY())return lyTap(index);
 const x=index%currentLevel.cols,y=Math.floor(index/currentLevel.cols);
 const isFixed=currentLevel.sources.some(s=>s.x===x&&s.y===y)||currentLevel.targets.some(t=>t.x===x&&t.y===y)||(currentLevel.walls||[]).some(w=>w.x===x&&w.y===y)||(currentLevel.fixedPortals||[]).some(p=>p.x===x&&p.y===y)||(currentLevel.valves||[]).some(v=>v.x===x&&v.y===y);
 if(isFixed){setFeedback("Feld belegt.","Quelle, Senke, Hindernisse, Portale und Ventile sind fest eingebaut.");return}
 const prior=placements.get(index);
 if(prior&&prior.type==="portal"&&selectedType==="portal"){repairPortal(index);return}
 if(prior){pushHistory();tactile(selectedType==="erase"?"tap":"rotate");if(selectedType==="erase"){placements.delete(index);selectedCell=null;setFeedback("Rohr entfernt.","Das Feld ist wieder frei.");}else{prior.rotation=(prior.rotation+1)%4;selectedCell=index;rotation=prior.rotation;setFeedback("Rohr gedreht.",`Neue Ausrichtung: ${rotation*90}°.`);}lastResult=null;lyErr=null;refreshGame();return}
 if(selectedType==="erase"){setFeedback("Kein Rohr vorhanden.","Wähle ein belegtes Feld zum Entfernen.");return}
 if(inventoryRemaining(selectedType)<=0){setFeedback("Bauteil-Limit erreicht.",`Alle ${currentLevel.inventory[selectedType]||0} ${({straight:"Geraden",elbow:"Bögen",splitter:"Splitter",cross:"Kreuzungen",portal:"Portale"})[selectedType]||Engine.PIECES[selectedType].label} sind verbaut. Entferne zuerst ein Teil dieser Art.`);return}
 const isPortal=selectedType==="portal",auto=!!saveData.settings.autoConnect;
 pushHistory();tactile("place");lyErr=null;
 // V2.64.0: dieselbe Ausrichtung wie in der Story (berücksichtigt Flussrichtung, Hindernisse, Farben und den Weg zur Senke)
 const snap=isPortal?null:lySuggest(index,selectedType),r=snap&&snap.aligned?snap.rotation:rotation;
 placements.set(index,{type:selectedType,rotation:r,...(isPortal?{pairId:nextPairId()}:{})});selectedCell=index;rotation=r;lastResult=null;lyGuess(snap,index);
 if(isPortal)setFeedback(...portalFeedback(index));
 else if(selectedType==="cross")setFeedback("Kreuzung eingesetzt.","Zwei getrennte Durchgänge, drehen ist nicht nötig.");
 else if(snap&&snap.turned)setFeedback("Rohr ausgerichtet.","Das Teil davor hat sich passend mitgedreht.");
 else if(snap&&snap.aligned)setFeedback("Rohr ausgerichtet.","Passend zu den Nachbarn. Antippen dreht das Rohr.");
 else setFeedback("Rohr eingesetzt.",auto?"Kein offenes Rohrende daneben. Antippen dreht das Rohr.":"Automatische Ausrichtung ist ausgeschaltet.");
 refreshGame();
}
function isUnlocked(id){if(saveData.settings.unlockAll||levelProgress(id).completed)return true;const p=tierPos[id];return !!p&&tierOpen(p.ti)&&p.i<=tierDone(p.ti)}
function repairPortal(index){
 const ps=[...placements.entries()].filter(([,p])=>p.type==="portal");
 const ids=[...new Set(ps.map(([,p])=>p.pairId))].sort((x,y)=>Number(pairLabel(x))-Number(pairLabel(y)));
 if(ids.length<2){setFeedback("Kein weiteres Paar vorhanden.","Umstellen geht erst ab drei Portalen.");return}
 const piece=placements.get(index),old=piece.pairId,target=ids[(ids.indexOf(old)+1)%ids.length];
 pushHistory();tactile("rotate");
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
// Dienstgrade der Leitwarte (seit V2.38.0, ersetzt die fünf Ränge): Aufstieg über XP und ab Grad 5 zusätzlich über einen
// Meilenstein (Stufe der Einsätze oder Story). Grade für spätere Akte zeigen „kommt mit Akt …“. Kein neues Feld im Spielstand.
const GRADES=[{n:"Funke",xp:0},{n:"Impuls",xp:1000},{n:"Strom",xp:4000},{n:"Spannung",xp:10000},
 {n:"Kreislauf",xp:20000,req:[["tier",1],["chapter",3]]},{n:"Netz",xp:35000,req:[["tier",2],["act",1]]},
 {n:"Leitstrom",xp:55000,req:[["act",1]]},{n:"Tiefenstrom",xp:80000,req:[["act",2]]},{n:"Hochspannung",xp:110000,req:[["act",3]]},
 {n:"Kraftwerk",xp:145000,req:[["act",5]]},{n:"Kernstrom",xp:190000,req:[["act",8]]},{n:"Hydrakraft",xp:240000,req:[["act",9]]}];
const ROMAN=["","I","II","III","IV","V","VI","VII","VIII","IX"];
function gradeReqOk(r){const [k,v]=r;if(k==="tier")return !!Tiers[v]&&tierDone(v)===Tiers[v].ids.length;
 if(k==="chapter")return !!Story[v-1]&&Story[v-1].missions.every(m=>storyDone(m.id));
 if(k==="act")return actDone(v);return false}
function gradeReqText(r){const [k,v]=r;return k==="tier"?`Stufe ${Tiers[v]?Tiers[v].title:"?"} abschließen`:k==="chapter"?`Story-Kapitel ${v} abschließen`:`Akt ${ROMAN[v]} abschließen${actComplete(v)?"":" (kommt noch)"}`}
function gradeOk(g,xp){return xp>=g.xp&&(!g.req||g.req.some(gradeReqOk))}
function rankInfo(xp){let i=0;while(i+1<GRADES.length&&gradeOk(GRADES[i+1],xp))i++;const g=GRADES[i],next=GRADES[i+1];
 const pct=next?Math.min(100,Math.round((xp-g.xp)/(next.xp-g.xp)*100)):100;
 const req=next&&next.req?{ok:next.req.some(gradeReqOk),text:next.req.map(gradeReqText).join(" oder ")}:null;
 const label=next?`Nächster: ${next.n} ab ${next.xp.toLocaleString("de-DE")} XP${req?` · ${req.text}`:""}`:"Höchster Dienstgrad";
 return {name:g.n,grade:i+1,total:GRADES.length,pct,next:next?{name:next.n,xp:next.xp,xpOk:xp>=next.xp}:null,req,label}}
function gradeBadge(n){const pips=Array.from({length:Math.min(n,12)},(_,k)=>{const row=Math.floor(k/4),col=k%4;return `<circle cx="${12+col*8}" cy="${33+row*5}" r="1.8"/>`}).join("");
 return `<svg class="grade-badge" viewBox="0 0 48 52" aria-hidden="true"><path d="M24 3L44 10V27C44 39 35 46 24 50C13 46 4 39 4 27V10Z" fill="#0d1e33" stroke="#ffd57a" stroke-width="2.2"/><text x="24" y="25" text-anchor="middle" font-size="15" font-weight="700" fill="#ffd57a" font-family="ui-monospace,Menlo,monospace">${n}</text><g fill="#ffd57a" opacity=".85">${pips}</g></svg>`}
function rankCardHTML(rk,cls,tag){const r=rk.req,nx=rk.next;
 return `<${tag} class="gs-card ${cls}"${tag==="button"?` data-nav="profile" aria-label="Dein Fortschritt: Dienstgrad ${rk.grade} von ${rk.total}, ${esc(rk.name)}, ${saveData.xp.toLocaleString("de-DE")} XP"`:""}>
  <div class="hs-row"><span class="gs-kicker">DIENSTGRAD ${rk.grade} / ${rk.total}</span><span class="gs-xp">${saveData.xp.toLocaleString("de-DE")} XP</span></div>
  <div class="hs-grade">${gradeBadge(rk.grade)}<div class="hs-grade-main"><div class="hs-rank-name">${esc(rk.name)}${tag==="button"?" <span>›</span>":""}</div><span class="hs-bar rank"><i style="width:${rk.pct}%"></i></span>
  <small class="hs-grade-next">${nx?`<span class="${nx.xpOk?"ok":""}">${nx.xpOk?"✓":"○"} ${esc(nx.name)} ab ${nx.xp.toLocaleString("de-DE")} XP</span>${r?`<span class="${r.ok?"ok":""}">${r.ok?"✓":"○"} ${esc(r.text)}</span>`:""}`:"Höchster Dienstgrad erreicht"}</small></div></div>
 </${tag}>`}
function pushHistory(){if(currentLevel&&currentLevel.story)setTimeout(()=>{if(view==="game"&&currentLevel&&currentLevel.story)storyBoardSave()},0);history.push({placements:[...placements.entries()].map(([i,p])=>[i,{...p}]),selectedCell,rotation,selectedType});if(history.length>80)history.shift()}
function toggleAutoConnect(){
 saveData.settings.autoConnect=!saveData.settings.autoConnect;persist();
 const btn=$("#autoConnectBtn");
 if(btn){btn.textContent=`Auto ${saveData.settings.autoConnect?"an":"aus"}`;btn.classList.toggle("on",saveData.settings.autoConnect);btn.setAttribute("aria-pressed",String(saveData.settings.autoConnect));}
 setFeedback(saveData.settings.autoConnect?"Auto-Ausrichtung aktiviert.":"Auto-Ausrichtung deaktiviert.",saveData.settings.autoConnect?"Neue Rohre richten ihre Anschlüsse an benachbarten Rohrenden aus.":"Neue Rohre behalten die manuell gewählte Drehung.");
}
function rotateSelection(){tactile("rotate");if(selectedCell!==null&&placements.has(selectedCell)){pushHistory();const p=placements.get(selectedCell);p.rotation=(p.rotation+1)%4;rotation=p.rotation;lastResult=null;setFeedback("Rohr gedreht.",`Ausrichtung ${rotation*90}°.`);refreshGame();}else{rotation=(rotation+1)%4;$("#rotationLabel").textContent=rotation*90+"°";setFeedback("Ausrichtung geändert.","Gilt für das nächste eingesetzte Rohr.")}}
function undo(){const s=history.pop();if(!s){setFeedback("Nichts rückgängig.","Es gibt keine vorherige Aktion.");return}placements=new Map(s.placements);selectedCell=s.selectedCell;rotation=s.rotation;selectedType=s.selectedType;lastResult=null;lyErr=null;refreshGame();storyBoardSave();setFeedback("Aktion zurückgenommen.","Vorheriger Zustand wiederhergestellt.")}
// V2.63.0: Abschluss nach der Fluss-Animation. Gilt nur, solange das geprüfte Netz unverändert ist (sonst übernähme die nächste Phase ein
// geändertes Netz); wer in der Wartezeit „Zurück“ tippt, bekommt den Abschluss sofort (winNow), statt ihn zu verlieren.
let winWait=null;
function winLater(ms,fn){if(winWait)clearTimeout(winWait.t);const w=winWait={r:lastResult,fn,t:setTimeout(()=>{if(winWait===w)winNow()},ms)}}
function winNow(){const w=winWait;winWait=null;if(!w)return false;clearTimeout(w.t);if(view!=="game"||!lastResult||lastResult!==w.r)return false;w.fn();return true}
function runFlow(){
 if(LY())return runFlowLayers();
 lastResult=Engine.simulate(currentLevel,placements);
 tactile(lastResult.ok?"success":"error");
 flowing=lastResult.ok;
 // V2.64.0: Fehlerstelle wie in der Story auf dem Brett markieren
 lyErr=lastResult.ok?null:Engine.faultCell(currentLevel,Engine.withFixed(currentLevel,placements));
 refreshGame();
 if(lastResult.ok){
  const count=placements.size,stars=starRating(),pr=levelProgress(currentLevel.id),first=!pr.completed,previousStars=pr.stars;
  pr.completed=true;pr.stars=Math.max(previousStars,stars);pr.bestPieces=pr.bestPieces===null?count:Math.min(pr.bestPieces,count);delete pr.board;delete pr.switchVerifiedBranches;
  if(first)saveData.xp+=currentLevel.xp;else if(stars>previousStars)saveData.xp+=Math.round(currentLevel.xp*.2);
  saveData.levels[currentLevel.id]=pr;persist();
  setFeedback("Energiefluss stabil.",lastResult.routes.length===1?"Die Route erreicht die passende Senke.":`Alle ${lastResult.routes.length} Routen erreichen die passende Senke.`);
  winLater(550,()=>showWin(stars,count));
 }else{
  failedTests++;
  setFeedback("Kein gültiger Durchfluss.",lastResult.errors[0]||"Prüfe die Anschlüsse und die Ausrichtung deiner Rohre.");
 }
 refreshFlowState();
}
function refreshFlowState(){
 if(!$("#flowState"))return;
 if(lastResult?.ok){$("#flowState").textContent="● ALLE ROUTEN ERREICHT";$("#flowState").classList.add("success");}
 else{$("#flowState").textContent=lastResult?"● FLUSS UNTERBROCHEN":"● BEREIT";$("#flowState").classList.remove("success");}
}
function setFeedback(a,b){const el=$("#gameFeedback");if(el)el.innerHTML=`<b>${esc(a)}</b> ${esc(b)}`}
// V2.63.0: lastBuy – ein Doppeltipp direkt nach einem Kauf kauft keinen zweiten Hinweis
let lastBuy=0;
// V2.64.0: In den Einsätzen kostet der erste Hinweis einen Stern – vorher nachfragen (nicht, wenn die 3 Sterne schon gesichert sind)
function askHint(){const free=currentLevel.story||currentLevel.storyLabel||hintsUsed>0||levelProgress(currentLevel.id).stars>=3;if(free)return showHint();
 const max=failedTests>3?1:2;
 openModal("Hinweis anzeigen?",`Danach ${max===1?"ist noch 1 Stern":"sind höchstens 2 Sterne"} möglich. Weitere Hinweise kosten nichts mehr. Beim nächsten Öffnen der Mission sind wieder 3 Sterne möglich.`,'<button class="action-btn" data-modal-close>Abbrechen</button><button class="action-btn primary" id="hintYes">Hinweis zeigen</button>');$("#hintYes").onclick=showHint}
function showHint(){const hints=currentLevel.hints||[];hintIndex=Math.min(hintIndex,hints.length-1);hintsUsed=1;const hc=$("#hintCount");if(hc)hc.textContent=hintCountLabel();
 const st=currentLevel.story,sv=st?storyLoad():null,paid=st?Math.max(1,(sv.hints||{})[st.id]||1):hints.length,ri=st?radioInfo(sv):null,more=hintIndex<hints.length-1,free=hintIndex+1<paid;
 let btn="";if(more)btn=free||!st?'<button class="action-btn primary" id="nextHint">Nächster Hinweis →</button>':ri.left>0?`<button class="action-btn primary radio-buy" id="nextHint" aria-label="Hinweis ${hintIndex+2} für 1 Funkspruch">Hinweis ${hintIndex+2} · 📻 1</button>`:"";
 openModal(`HINWEIS ${hintIndex+1} / ${hints.length}`,hints[hintIndex],`<button class="action-btn" data-modal-close>Schließen</button>${btn}`);
 const ex=$("#modalExtra");if(!st)ex.textContent=currentLevel.storyLabel?"Im Prototyp kosten Hinweise nichts.":"Hinweise senken die Sternewertung um einen Stern.";
 else ex.innerHTML=(hintIndex>0?`<div class="hint-prev">${hints.slice(0,hintIndex).map((h,i)=>`<p><b>Hinweis ${i+1}:</b> ${esc(h)}</p>`).join("")}</div>`:"")+`<span class="radio-info"><b class="radio-left">📻 Funkreserve: ${ri.left}</b><br>${more&&!free&&!ri.left?"<span class=\"radio-empty\">Mira: „Die Leitung ist belegt. Neue Funksprüche gibt es für Logbuch-Funde, Werkstatt-Aufträge und erreichte Eingriffsziele.“</span>":(more&&!free&&ri.left===1?"<span class=\"radio-empty\">Achtung: dein letzter Funkspruch.</span>":(more&&free?"Bereits bezahlt – kostet nichts mehr.":hintIndex>0&&!more?"Alle Hinweise dieser Mission sind freigeschaltet und bleiben es.":"Hinweis 1 ist frei, jeder weitere kostet einmalig 1 Funkspruch. Sparsam einsetzen."))}</span>`;
 $("#nextHint")?.addEventListener("click",()=>{if(st&&!free){if(Date.now()-lastBuy<500)return;const s2=storyLoad();if(radioInfo(s2).left<1)return;lastBuy=Date.now();s2.hints=s2.hints||{};s2.hints[st.id]=Math.max(s2.hints[st.id]||1,hintIndex+2);storySave(s2);const gr=$("#gsRadio");if(gr){const n=radioInfo(s2).left;gr.textContent="📻 "+n;gr.setAttribute("aria-label","Funkreserve "+n)}}hintIndex=Math.min(hintIndex+1,hints.length-1);showHint()})}
// V2.7.4: Der Dialog existiert nur im Spielbildschirm-HTML; in anderen Ansichten (z. B. Einstellungen) wird er bei Bedarf angelegt.
function ensureModal(){if($("#modalBackdrop"))return;$("#app").insertAdjacentHTML("beforeend",modalHTML());$("#modalBackdrop").onclick=e=>{if(e.target.id==="modalBackdrop")dismissModal()}}
// V2.63.0: modalEnd = Aktion, wenn der Dialog durch Tippen daneben oder Escape geschlossen wird (Feier und Entscheidung gehen sonst verloren)
let modalEnd=null;
function dismissModal(){const f=modalEnd;modalEnd=null;if(f)f();else closeModal()}
function openModal(title,body,actions){ensureModal();modalEnd=null;$("#modalBackdrop").classList.remove("celebrate","cel-act-wrap");tactile("tap");if(!$("#modalBackdrop").classList.contains("show"))lastFocus=document.activeElement;$("#modalTitle").textContent=title;$("#modalKicker").textContent="HYDRA SYSTEM";$("#modalBody").hidden=false;$("#modalBody").textContent=body;$("#modalBody").classList.remove("win-message");$("#modalExtra").textContent="";$("#modalActions").innerHTML=actions||'<button class="action-btn" data-modal-close>Schließen</button>';$("#modalBackdrop").classList.add("show");document.querySelectorAll("[data-modal-close]").forEach(b=>b.onclick=closeModal);$("#modalActions button")?.focus()}
function closeModal(){$("#modalBackdrop")?.classList.remove("show");try{if(lastFocus&&document.contains(lastFocus))lastFocus.focus()}catch(e){}lastFocus=null}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#modalBackdrop")?.classList.contains("show"))dismissModal()});
function confirmModal(title,body,yes){openModal(title,body,'<button class="action-btn" data-modal-close>Abbrechen</button><button class="action-btn primary" id="confirmYes">Bestätigen</button>');$("#confirmYes").onclick=()=>{closeModal();yes()}}
function starRating(){return Math.max(1,3-(hintsUsed>0?1:0)-(failedTests>3?1:0))}
function showWin(stars,count){
 const nextId=nextAfter(currentLevel.id),isLast=!nextId,campaignDone=isLast&&allCompleted()===Levels.length;
 const rule=stars===3?"Ohne Hinweis und mit höchstens 3 Fehlversuchen gelöst.":"Für 3 Sterne: ohne Hinweis und mit höchstens 3 Fehlversuchen lösen.";
 openModal(campaignDone?"KAMPAGNE ABGESCHLOSSEN":"MISSION ERFÜLLT",`${campaignDone?`Du hast alle ${Levels.length} Missionen gelöst. `:"Alle Energieflüsse sind korrekt angekommen. "}Du hast ${stars} von 3 Sternen erreicht (${count} Rohre). ${rule}`,`<button class="action-btn" data-modal-close>Weiter ansehen</button><button class="action-btn primary" id="nextLevel">${isLast?"Zur Übersicht":"Nächste Mission →"}</button>`);
 const body=$("#modalBody");if(body)body.classList.add("win-message");
 $("#nextLevel").onclick=()=>{closeModal();if(nextId)startLevel(nextId);else show("levels")}
}
function bindSettings(){
 const cu=$("#checkUpdate");if(cu)cu.onclick=()=>checkForUpdate(true);
 $("#reducedMotion").onchange=e=>{saveData.settings.reducedMotion=e.target.checked;persist();document.documentElement.classList.toggle("reduce-motion",e.target.checked);}
 $("#sound").onchange=e=>{saveData.settings.sound=e.target.checked;persist();if(e.target.checked)tactile("success")};
 $("#unlockAll").onchange=e=>{saveData.settings.unlockAll=e.target.checked;persist()};
 $("#autoConnectSetting").onchange=e=>{saveData.settings.autoConnect=e.target.checked;persist()};
 $("#exportSave").onclick=()=>{const blob=new Blob([JSON.stringify(saveData,null,2)],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="hydra-logic-spielstand.json";a.click();URL.revokeObjectURL(url)};
 $("#importSave").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const text=await file.text();e.target.value="" /* V2.63.0: dieselbe Datei erneut wählbar */;const v=JSON.parse(text);if(v.version!==2||!v.levels||typeof v.levels!=="object"||!Number.isFinite(v.xp)||v.xp<0)throw new Error("Format");const clean=cloneData(defaultSave);clean.xp=xpClean(v.xp);clean.settings=settingsClean(v.settings);const lv=levelsClean(v.levels);for(const level of Levels)if(lv[level.id])clean.levels[level.id]=lv[level.id];clean.story=storyClean(v.story);saveData=clean;persist();toast("Import erfolgreich","Spielstand wurde geprüft und übernommen.");show("profile")}catch(err){toast("Import fehlgeschlagen","Die Datei ist kein gültiger Hydra-Logic-V2-Spielstand.")}};
 $("#resetAll").onclick=()=>confirmModal("Fortschritt löschen?","Alle Ergebnisse der Einsätze und die damit verdienten XP werden entfernt. Der Story-Fortschritt bleibt erhalten.",()=>{const st=storyLoad();saveData={...cloneData(defaultSave),settings:saveData.settings,story:st,xp:storyXp(st)};persist();show("home")});
 const sr=$("#storyResetSettings");if(sr)sr.onclick=()=>storyResetAsk(()=>show("settings"));
}
if(saveData.settings.reducedMotion)document.documentElement.classList.add("reduce-motion");
render();
// V2.7.5: Direktaufruf einer Mission über index.html?level=N (z. B. zur Abnahme neuer Level). Sperren gelten weiter;
// der Parameter wird danach aus der Adresse entfernt, damit ein späteres Neuladen (Update) nicht erneut in die Mission springt.
{let q=null;try{q=new URLSearchParams(location.search).get("level")}catch(e){}if(q!==null){try{const rest=new URLSearchParams(location.search);rest.delete("level");const r=rest.toString();window.history.replaceState(null,"",location.pathname+(r?"?"+r:"")+location.hash)}catch(e){}const id=Number(q);if(Number.isInteger(id)&&Levels.some(l=>l.id===id))startLevel(id);else toast("Mission nicht gefunden",`Es gibt keine Mission „${q.slice(0,12)}“.`)}}
// Story direkt öffnen: index.html?story (seit V2.26.0; seit V2.36.0 auch über die Story-Karte auf dem Startbildschirm)
{let q=null;try{q=new URLSearchParams(location.search).get("rohrpost")}catch(e){}if(q!==null&&TubeProto.length){try{window.history.replaceState(null,"",location.pathname+location.hash)}catch(e){}show("tubes")}}
{let q=null;try{q=new URLSearchParams(location.search).get("umspanner")}catch(e){}if(q!==null&&TrafoProto.length){try{window.history.replaceState(null,"",location.pathname+location.hash)}catch(e){}show("trafos")}}
{let q=null;try{q=new URLSearchParams(location.search).get("sammler")}catch(e){}if(q!==null&&MergeProto.length){try{window.history.replaceState(null,"",location.pathname+location.hash)}catch(e){}show("merges")}}
{let q=null;try{q=new URLSearchParams(location.search).get("stumpf")}catch(e){}if(q!==null&&StumpProto.length){try{window.history.replaceState(null,"",location.pathname+location.hash)}catch(e){}show("stumps")}}
{let q=null;try{q=new URLSearchParams(location.search).get("feuer")}catch(e){}if(q!==null&&FireProto.length){try{window.history.replaceState(null,"",location.pathname+location.hash)}catch(e){}show("fires")}}
{let q=null;try{q=new URLSearchParams(location.search).get("phasen")}catch(e){}if(q!==null&&PhaseProto.length){try{window.history.replaceState(null,"",location.pathname+location.hash)}catch(e){}show("phases")}}
{let q=null;try{q=new URLSearchParams(location.search).get("stoerfall")}catch(e){}if(q!==null&&FaultProto.length){try{window.history.replaceState(null,"",location.pathname+location.hash)}catch(e){}show("fault")}}
{let q=null;try{q=new URLSearchParams(location.search).get("story")}catch(e){}if(q!==null&&Story.length){try{window.history.replaceState(null,"",location.pathname+location.hash)}catch(e){}show("story")}}
try{lastRaw=localStorage.getItem(SAVE_KEY)}catch(e){}
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")syncSave();else storyBoardSave()});window.addEventListener("pagehide",storyBoardSave);
window.addEventListener("storage",e=>{if(e.key===SAVE_KEY)syncSave()});
if(saveBroken)setTimeout(()=>toast("Spielstand nicht lesbar","Der gespeicherte Stand ist beschädigt. Eine Kopie bleibt auf diesem Gerät erhalten."),400);
// --- Automatische Updates (V2.7.2): version.json gegen den laufenden Build vergleichen und bei Abweichung neu laden.
if("serviceWorker" in navigator&&canUpdate()){navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"}).then(r=>{swReg=r}).catch(()=>{})}
if(canUpdate()){
 window.addEventListener("load",()=>setTimeout(()=>checkForUpdate(false),1200));
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")checkForUpdate(false)});
 window.addEventListener("pageshow",e=>{if(e.persisted)checkForUpdate(false)});
 window.addEventListener("online",()=>checkForUpdate(false));
 setInterval(()=>{if(document.visibilityState==="visible")checkForUpdate(false)},15*60*1000);
}
try{const done=JSON.parse(sessionStorage.getItem(UPDATE_KEY)||"null");if(done&&done.build===BUILD.build){sessionStorage.removeItem(UPDATE_KEY);setTimeout(()=>toast("Aktualisiert",`Hydra-Logic läuft jetzt in Version ${BUILD.version}.`),400)}}catch(e){}
})();