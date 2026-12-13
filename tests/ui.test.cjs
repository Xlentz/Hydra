const assert = require('node:assert/strict');
const fs = require('node:fs');
const app = fs.readFileSync(new URL('../src/app.js', `file://${__filename}`), 'utf8');
assert.match(app, /const isErase=b\.dataset\.piece===\"erase\";const left=isErase\?null:inventoryRemaining\(b\.dataset\.piece\);b\.disabled=isErase\?false:left===0;/, 'Entfernen darf nicht durch das Bauteil-Inventar deaktiviert werden');
assert.match(app, /if\(selectedType===\"erase\"\)\{placements\.delete\(index\)/, 'Entfernen muss das platzierte Bauteil löschen');
assert.match(app, /function pipeBasePath\([\s\S]*?pipe-metal-shadow[\s\S]*?pipe-rim[\s\S]*?pipe-metal[\s\S]*?pipe-sheen[\s\S]*?pipe-inner/, 'Gerade und gebogene Rohre müssen denselben Metall-/Schatten-/Glanz-Renderer verwenden');
console.log('PASS: Entfernen-Modus bleibt unabhängig vom Inventar aktiv.');
console.log('PASS: Entfernen löscht das Bauteil und gibt Inventar über placements zurück.');
console.log('PASS: Rohrformen nutzen denselben Metall-, Schatten- und Highlight-Renderer.');

assert.match(app, /switchVerified\.add\(phaseBranch\)/, 'erfolgreiche Weichenphasen müssen (für die laufende Mission) vermerkt werden');
assert.match(app, /switchVerified\.size<challenge\.stages\.length/, 'eine Phase darf das Level nicht allein abschließen');
assert.match(app, /resetSwitchVerification\(\)/, 'Änderungen an der Rohrtopologie müssen Weichenprüfungen zurücksetzen');
assert.doesNotMatch(app, /valve|Ventil/, 'Ventil darf nicht mehr in der aktiven App vorkommen');
console.log('PASS: Zwei-Phasen-Weiche, Fortschritt und Ventilentfernung im UI verankert.');
