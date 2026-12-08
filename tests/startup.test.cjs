const assert=require("node:assert/strict");
const fs=require("node:fs");
const html=fs.readFileSync("index.html","utf8");
const a=html.indexOf('<script src="src/engine.js"></script>');
const b=html.indexOf('<script src="src/levels.js"></script>');
const c=html.indexOf('<script src="src/app.js"></script>');
assert(a>=0&&b>a&&c>b,"Projekt muss Engine → Levels → App laden");
const standalone=fs.readFileSync("Hydra-Logic_V2.6.0_Standalone.html","utf8");
const e=standalone.indexOf("root.HydraEngine");
const l=standalone.indexOf("root.HydraLevels");
const app=standalone.indexOf("const Engine=window.HydraEngine, Levels=window.HydraLevels");
assert(e>=0&&l>e&&app>l,"Standalone muss Engine → Levels → App inline laden");
console.log("PASS V2.6.0: Startreihenfolge korrekt.");

assert(!standalone.includes('<script src="src/engine.js"></script>'), "Standalone darf keine externen Engine-Skripte benötigen");
assert(standalone.includes("switchChallenge") && standalone.includes("switchVerified"), "Standalone muss die Zwei-Phasen-Weiche enthalten");
assert(!standalone.includes("valve:"), "Standalone darf das Ventil nicht mehr anbieten");
console.log("PASS V2.6.0: Standalone bündelt Engine, Levels und Zwei-Phasen-Weiche ohne Ventil.");
