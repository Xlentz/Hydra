const assert=require("node:assert/strict");
const fs=require("node:fs");
const html=fs.readFileSync("index.html","utf8");
const pos=f=>html.search(new RegExp('<script src="src/'+f+'\\.js(\\?v=[0-9a-f]+)?"></script>'));
const a=pos('engine'),b=pos('levels'),c=pos('app');
assert(a>=0&&b>a&&c>b,"Projekt muss Engine → Levels → App laden");
const standalone=fs.readFileSync("Hydra-Logic_V2.41.1_Standalone.html","utf8");
const e=standalone.indexOf("root.HydraEngine");
const l=standalone.indexOf("root.HydraLevels");
const app=standalone.indexOf("const Engine=window.HydraEngine, Levels=window.HydraLevels");
assert(e>=0&&l>e&&app>l,"Standalone muss Engine → Levels → App inline laden");
console.log("PASS V2.41.1: Startreihenfolge korrekt.");

assert(!standalone.includes('<script src="src/engine.js"></script>'), "Standalone darf keine externen Engine-Skripte benötigen");
assert(standalone.includes("splitterDirections") && !standalone.includes("findSwitch") && !standalone.includes("phaseBranch"), "Standalone enthält den Splitter, aber keine Weichenlogik mehr (V2.21.0)");
assert(!standalone.includes("valve:{") && !standalone.includes("valve: {"), "Standalone darf das Ventil nicht als setzbares Bauteil anbieten (seit V2.22.0 nur festes Feld)");
console.log("PASS V2.41.1: Standalone bündelt Engine und Levels, ohne Weiche und ohne Ventil-Bauteil.");

// App-Icon und Logo (V2.11.0)
const pngSize=f=>{const b=fs.readFileSync(f);assert.equal(b.toString("ascii",1,4),"PNG",f+" ist kein PNG");return [b.readUInt32BE(16),b.readUInt32BE(20)].join("x")};
const manifest=JSON.parse(fs.readFileSync("manifest.json","utf8"));
for(const i of manifest.icons) assert.equal(pngSize(i.src),i.sizes,`Manifest-Icon ${i.src} hat die angegebene Größe`);
assert(manifest.icons.some(i=>i.purpose==="maskable"),"Manifest enthält ein maskierbares Icon");
assert(/<link rel="apple-touch-icon" sizes="180x180" href="assets\/apple-touch-icon.png">/.test(html),"index.html verweist auf das iOS-Icon");
assert.equal(pngSize("assets/apple-touch-icon.png"),"180x180","iOS-Icon ist 180 × 180");
const sw=fs.readFileSync("sw.js","utf8");
for(const f of fs.readdirSync("assets")) assert(sw.includes(`"./assets/${f}"`),`Service Worker speichert assets/${f} offline`);
assert(!/["'(]assets\//.test(standalone)&&standalone.includes('rel="apple-touch-icon" sizes="180x180" href="data:image/png;base64,'),"Standalone bettet Icons und Logo ein");
assert(fs.readFileSync("src/app.js","utf8").includes('src="assets/hydra-logo.svg"'),"Startbildschirm zeigt das Logo");
console.log("PASS V2.11.0: App-Icon (iOS 180, Manifest 192/512/maskierbar) und Logo eingebunden, offline und in der Einzeldatei verfügbar.");
