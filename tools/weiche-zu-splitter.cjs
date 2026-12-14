// Einmalige Umstellung (V2.19.0): Alle Weichenlevel verwenden einen Splitter statt der Weiche.
// Die Weichenprüfung verlangte ohnehin, dass beide Abgänge vollständig zu ihren Senken führen – das Leitungsnetz
// ist damit identisch mit einem Splitter (gleiche Ausgänge: geradeaus und links). Aufruf: node tools/weiche-zu-splitter.cjs
// Idempotent: Level ohne Weiche bleiben unverändert.
const fs = require('fs'), path = require('path');
const DIR = path.join(__dirname, '..', 'levels');

// Handgeschriebene Texte: vollständige Ersetzungen je Level (Titel, Beschreibung, Hinweise, nur wo nötig).
const MANUAL = {
  8: { title: 'Die doppelte Verteilung',
    description: 'Verbinde beide Abgänge des Splitters. Der Strom fließt gleichzeitig nach Osten zu SA2 und nach Norden zu SA1. Die Mission ist erfüllt, wenn beide Senken versorgt sind.',
    hints: ['Die Quelle führt von links zum Splitter. Platziere den Splitter so, dass sein Eingang nach Westen zeigt.',
      'Baue beide Abgänge vollständig: einen nach Osten zu SA2 und einen nach Norden zu SA1.',
      'Der Splitter teilt geradeaus nach Osten und – in Flussrichtung gesehen – links nach Norden. Beide Senken müssen gleichzeitig Strom bekommen.'] },
  20: { title: 'Die doppelte Verteilermission',
    description: 'Die cyanfarbene Leitung muss gleichzeitig zwei unterschiedliche Senken erreichen. Die violette Direktleitung muss dabei ebenfalls aktiv sein.',
    hints: ['Beide Leitungen müssen gleichzeitig funktionieren. Die Geraden sind knapp bemessen – ein Umweg ist nicht drin.',
      'Der Splitter gehört in die cyanfarbene Leitung und wird von Westen gespeist. Sein Ostabgang führt direkt zur Senke Ost, sein Nordabgang über einen Bogen zur Senke Nord.',
      'Der Splitter teilt geradeaus und – in Flussrichtung gesehen – nach links. Er versorgt beide cyanfarbenen Senken gleichzeitig.'] },
  31: { title: 'Zwei Ziele am Rand', descriptionPrefix: 'Übung Splitter: ',
    hints: ['Der Splitter teilt den Strom geradeaus und – in Flussrichtung gesehen – nach links, nie nach rechts. Beide Abzweige brauchen eine Senke.',
      'Der Splitter gehört direkt vor die Quelle.', null] },
  61: { title: 'Das Verteilerwerk', descriptionPrefix: 'Einführung Mehrfachnetze: ',
    hints: ['Der Splitter teilt den Strom geradeaus und – in Flussrichtung gesehen – nach links. Jeder Abzweig braucht eine eigene Senke.',
      'Cyan fließt erst nach Norden und biegt dann nach Westen; der Splitter liegt auf diesem Weg.', null] },
  62: { title: 'Verteilen mit Nachbar',
    hints: ['Der Splitter teilt geradeaus und nach links. Violett läuft ohne Bogen geradeaus – lass ihm seine Reihe frei.',
      'Cyan läuft am linken Rand nach unten; dort sitzt der Splitter.', null] },
  121: { title: 'Splitter im Portalnetz',
    hints: ['Der Splitter teilt geradeaus und nach links. Der linke Abzweig führt direkt in das Portal.',
      'Der Splitter liegt direkt über der Quelle von Cyan.', null] },
  155: { title: 'Splitter im Winkel',
    hints: [null, 'Der Splitter sitzt unter der Sperre. Geradeaus geht es nach unten und dann nach Westen, der Abzweig führt nach Osten. Violett läuft am oberen und linken Rand.', null] },
  156: { title: 'Verteiler an der Achse',
    hints: [null, 'Der Splitter liegt auf der Linie der Quelle. Sein Abzweig führt nach Norden zur oberen Senke, geradeaus geht es um die Sperre herum.', null] },
  159: { title: 'Verteiler hinter dem Sprung',
    hints: [null, 'Nach dem Sprung führt der Weg am rechten Rand nach unten und dann nach Westen in den Splitter. Sein Abzweig zeigt nach Süden.', null] },
  167: { title: 'Umweg zum Verteiler',
    hints: [null, 'Cyan läuft unten links herum und kommt von Westen in den Splitter; sein Abzweig führt nach Norden. Violett braucht nur einen kurzen Haken nach rechts oben.', null] },
  168: { title: 'Sprung in den Verteiler',
    hints: [null, 'Cyan springt vom rechten Rand in die Mitte und fließt nach unten in den Splitter. Geradeaus geht es links herum nach oben, der Abzweig nach Osten und dann hinauf.', null] },
  172: { title: 'Drei Netze, ein Verteiler',
    hints: [null, 'Cyan läuft hinauf an den oberen Rand und von Osten in den Splitter; sein Abzweig führt lange nach unten. Violett schiebt sich unter diesem Abzweig hindurch nach Westen.', null] },
  178: { title: 'Splitter oben',
    hints: [null, 'Der Splitter liegt in der obersten Reihe. Der Strom kommt von Osten hinein; geradeaus geht es nach Westen, der Abzweig führt nach Süden.', null] },
  182: { hints: [null, 'Der Splitter sitzt direkt über der Quelle. Beide Abzweige führen nach Westen – eine Reihe höher und in derselben Reihe.', null] },
  187: { title: 'Splitter mit Nachbar',
    hints: [null, 'Der Splitter liegt zwei Felder unter der Quelle. Violett läuft am linken Rand und kommt Cyan nicht in die Quere.', null] },
  190: { title: 'Sprung ins Verteilerfeld',
    hints: [null, 'Cyan springt nach links in die obere Mitte und läuft dann nach Süden in den Splitter. Geradeaus führt der Weg ganz nach unten, der Abzweig in einem kleinen Bogen zurück unter die Quelle. Orange steigt in einer langen Geraden zum oberen Rand.', null] },
  194: { title: 'Zwei Sprünge zum Splitter',
    hints: [null, 'Cyan springt zweimal nach Süden und kommt von Osten in den Splitter. Geradeaus geht es links herum nach oben, der Abzweig führt in einem kleinen Haken zurück unter die Quelle. Violett umrundet oben rechts einen Block.', null] },
  197: { title: 'Splitter im Kessel',
    hints: [null, 'Cyan steigt kurz nach oben und fällt von Norden in den Splitter. Geradeaus führt ein enger Haken unter der Sperre zur unteren Senke, der Abzweig läuft am rechten Rand hinauf und zurück. Violett nimmt den linken Rand, Orange quert das Brett oberhalb.', null] },
};
// Generierte Textbausteine
function gen(t) {
  return t
    .replace(/^Einführung (Weiche|Schaltwerke|Leitwarte): /, (m, w) => w === 'Leitwarte' ? m : '')
    .replace(/(\w+) schaltet zwischen zwei Senken um/g, '$1 versorgt zwei Senken gleichzeitig')
    .replace(/Die Weiche wird in beiden Stellungen geprüft: \S+ und \S+?\./g, 'Ein Splitter teilt den Strom.')
    .replace('Die Weiche hat einen Eingang und zwei Ausgänge: geradeaus und – in Flussrichtung gesehen – links. Jede Stellung muss ihre eigene Senke erreichen.',
      'Ein Splitter teilt den Strom geradeaus und – in Flussrichtung gesehen – nach links. Jeder Abzweig braucht eine eigene Senke.')
    .replace(/Weiche – geradeaus:/g, 'Splitter – geradeaus:');
}
let changed = 0;
for (const f of fs.readdirSync(DIR).filter(f => /^pack-.*\.json$/.test(f))) {
  const file = path.join(DIR, f), raw = fs.readFileSync(file, 'utf8'), pack = JSON.parse(raw);
  for (const l of pack.levels) {
    if (!l.switchChallenge && !(l.inventory.switch > 0)) continue;
    changed++;
    l.inventory.splitter = (l.inventory.splitter || 0) + (l.inventory.switch || 0); delete l.inventory.switch;
    // Reihenfolge im Inventar wie bei anderen Splitterleveln: straight, elbow, splitter, portal …
    const inv = {}; for (const k of ['straight', 'elbow', 'splitter', 'switch', 'portal']) if (l.inventory[k] !== undefined) inv[k] = l.inventory[k];
    for (const k of Object.keys(l.inventory)) if (!(k in inv)) inv[k] = l.inventory[k];
    l.inventory = inv;
    delete l.switchChallenge;
    l.solution = l.solution.map(p => p.type === 'switch' ? { x: p.x, y: p.y, type: 'splitter', rotation: p.rotation } : p);
    if (l.sector === 'Schaltlogik') l.sector = 'Mehrfachnetz';
    const m = MANUAL[l.id] || {};
    l.description = gen(l.description);
    if (m.descriptionPrefix) l.description = m.descriptionPrefix + l.description;
    if (m.description) l.description = m.description;
    l.hints = l.hints.map((h, i) => (m.hints && m.hints[i]) ? m.hints[i] : gen(h));
    if (m.title) l.title = m.title;
    l.boardVersion = (l.boardVersion || 1) + 1;
  }
  if (pack.title === 'Schaltwerke') pack.title = 'Mehrfachnetze';
  const out = JSON.stringify(pack, null, 2) + '\n';
  if (out !== raw) fs.writeFileSync(file, out);
}
console.log(changed + ' Level umgestellt.');
// Nachträglich von Hand (nicht durch dieses Skript): Level 194 hätte mit Splitter 4 Lösungen (kürzere Wege unten rechts);
// eine zusätzliche Sperre auf x=6, y=6 lässt nur die Referenzlösung übrig. Doppelte Titel 159/168 umbenannt (siehe MANUAL).
