const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync(new URL('../src/app.js', `file://${__filename}`), 'utf8');
assert.match(app, /const isErase=b\.dataset\.piece===\"erase\";const left=isErase\?null:inventoryRemaining\(b\.dataset\.piece\);b\.disabled=isErase\?false:left===0;/, 'Entfernen darf nicht durch das Bauteil-Inventar deaktiviert werden');
assert.match(app, /if\(selectedType===\"erase\"\)\{placements\.delete\(index\)/, 'Entfernen muss das platzierte Bauteil löschen');
assert.match(app, /function pipeBasePath\([\s\S]*?pipe-metal-shadow[\s\S]*?pipe-rim[\s\S]*?pipe-metal[\s\S]*?pipe-sheen[\s\S]*?pipe-inner/, 'Gerade und gebogene Rohre müssen denselben Metall-/Schatten-/Glanz-Renderer verwenden');
console.log('PASS: Entfernen-Modus bleibt unabhängig vom Inventar aktiv.');
console.log('PASS: Entfernen löscht das Bauteil und gibt Inventar über placements zurück.');
console.log('PASS: Rohrformen nutzen denselben Metall-, Schatten- und Highlight-Renderer.');

assert.doesNotMatch(app, /switchVerified(?!Branches)|resetSwitchVerification|findSwitch|phaseBranch|switchChallenge/, 'Weichenlogik ist aus der App entfernt (V2.21.0)');
// Das frühere setzbare Ventil-Bauteil bleibt entfernt. Seit V2.22.0 gibt es das Ventil als festes Feld (level.valves).
assert.doesNotMatch(app, /valve:\{|data-piece="valve"|PIECES\.valve/, 'Ventil darf kein setzbares Bauteil sein');
assert.match(app, /function valveHTML\(/, 'festes Ventil (V2.22.0) wird gezeichnet');
console.log('PASS: Weiche entfernt; Ventil nur als festes Feld, nicht als Bauteil.');
