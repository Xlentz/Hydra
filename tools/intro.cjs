// Einführungslevel (V2.11.0): kleine, leichte Level am Anfang jedes Kapitels bzw. jeder neuen Mechanik.
// Hilfswerkzeug, nicht Teil des Builds.
//   node tools/intro.cjs gen <cacheDir> [id …]   erzeugt Kandidaten (Geometrie + Lösung, genau 1 Lösung) je ID
//   node tools/intro.cjs apply <cacheDir>         stillgelegt seit V2.21.0 (schrieb die ausgewählten Kandidaten in die Pakete)
require('../src/engine.js');
const fs = require('fs'), path = require('path');
const { generate, render } = require('./levelgen2.cjs');
const C = (id, o = {}) => ({ id, ...o });
// Brett, Farben, Portale, Teilezahl (min–max). Bewusst klein und mit wenig Suchaufwand.
const INTRO = {
  26: { cols: 6, rows: 6, colors: [C('A', { len: [4, 7] })], portals: 1, parts: [5, 10] },
  31: { cols: 6, rows: 6, colors: [C('A', { switch: true })], parts: [6, 11] },
  41: { cols: 7, rows: 6, colors: [C('A', { forks: 1 })], len: [3, 5], parts: [8, 12] },
  42: { cols: 7, rows: 7, colors: [C('A', { forks: 1 }), C('B', { len: [3, 6] })], len: [3, 5], parts: [10, 15] },
  61: { cols: 6, rows: 6, colors: [C('A', { switch: true })], parts: [7, 11] },
  62: { cols: 7, rows: 7, colors: [C('A', { switch: true }), C('B', { len: [3, 6] })], parts: [10, 16] },
  81: { cols: 6, rows: 6, colors: [C('A', { len: [3, 7] })], portals: 2, parts: [5, 10] },
  82: { cols: 7, rows: 7, colors: [C('A', { len: [3, 6] }), C('B', { len: [3, 6] })], portals: 2, parts: [8, 14] },
  101: { cols: 6, rows: 6, colors: [C('A', { forks: 2 })], len: [2, 4], parts: [8, 12] },
  102: { cols: 7, rows: 7, colors: [C('A', { forks: 1 }), C('B', { forks: 1 })], len: [2, 4], parts: [10, 16] },
  121: { cols: 7, rows: 7, colors: [C('A', { switch: true }), C('B', { len: [3, 6] })], portals: 1, parts: [10, 16] },
  122: { cols: 7, rows: 7, colors: [C('A', { forks: 1 }), C('B', { len: [3, 6] })], portals: 1, len: [2, 4], parts: [10, 16] },
  141: { cols: 7, rows: 7, colors: [C('A', { forks: 1 }), C('B', { len: [3, 5] }), C('C', { len: [3, 5] })], len: [2, 4], parts: [12, 18] },
  142: { cols: 7, rows: 7, colors: [C('A', { forks: 1 }), C('B', { forks: 1 }), C('C', { len: [3, 5] })], len: [2, 4], parts: [14, 20] }
};
function genIntro(id, tries = 160) {
  const s = INTRO[id], spec = { cols: s.cols, rows: s.rows, colors: s.colors, portals: s.portals || 0, len: s.len || [2, 5], turn: 0.38,
    minParts: s.parts[0], maxSol: 1, maxWallRatio: 0.22, maxNodes: 3e5, portalChance: 0.6 };
  const found = [];
  for (let t = 0; t < tries; t++) {
    const r = generate(spec, id * 100003 + t);
    if (!r || r.count !== 1 || r.par > s.parts[1]) continue;
    found.push(r);
  }
  // leicht = wenig Suchaufwand, wenige Hindernisse; trotzdem mindestens zwei Richtungswechsel
  found.sort((a, b) => (Math.log10(a.nodes) + a.walls * 0.15 - Math.min(a.turns, 4) * 0.2) - (Math.log10(b.nodes) + b.walls * 0.15 - Math.min(b.turns, 4) * 0.2));
  return found.slice(0, 3);
}

// Auswahl (Index des Kandidaten) und von Hand geschriebene Texte. Hinweis 3 kommt aus campaign.texts (Weg der Hauptfarbe).
const PICK = { 26: 2, 31: 0, 41: 0, 42: 0, 61: 2, 62: 0, 81: 0, 82: 0, 101: 0, 102: 2, 121: 0, 122: 2, 141: 0, 142: 0 };
const T = {
  26: ['Der erste Sprung', 'Einfach', 'Einführung Portale: Cyan erreicht eine Senke. Ein festes Portalpaar verbindet zwei entfernte Felder – der Strom tritt am Partnerportal in derselben Richtung aus, in der er hineinfließt.',
    'Folge dem Pfeil: Sobald der Strom das Portal erreicht, zeigt er hinter dem Partnerportal, wohin es weitergeht.', 'Der Strom muss von oben in das Portal fließen. Dafür brauchst du direkt an der Quelle einen Bogen.'],
  31: ['Die erste Weiche', 'Einfach', 'Einführung Weiche: Cyan schaltet zwischen zwei Senken um. Die Weiche wird in beiden Stellungen geprüft: Westen und Süden.',
    'Die Weiche lenkt den Strom geradeaus oder – in Flussrichtung gesehen – nach links, nie nach rechts. Tippe sie nach dem ersten Test an, um umzuschalten.', 'Die Weiche gehört direkt vor die Quelle.'],
  41: ['Die lange Teilung', 'Einfach', 'Einführung Fernleitungen: Cyan versorgt zwei weit entfernte Senken gleichzeitig. Ein Splitter teilt den Strom.',
    'Ein Splitter teilt den Strom geradeaus und – in Flussrichtung gesehen – nach links. Jeder Abzweig braucht seine eigene Senke.', 'Führe den Strom zuerst nach unten und lass ihn mit einem Bogen nach Osten in den Splitter laufen.'],
  42: ['Zwei Wege, ein Ziel', 'Mittel', 'Cyan versorgt zwei Senken gleichzeitig und Violett erreicht eine Senke. Ein Splitter teilt den Strom. Die Leitungen dürfen sich kein Rohr teilen.',
    'Violett hat einen geraden Weg – lege ihn zuerst. Der Splitter teilt Cyan geradeaus und nach links.', 'Cyan fließt zuerst nach Norden und biegt dann nach Westen in den Splitter.'],
  61: ['Das Stellwerk', 'Einfach', 'Einführung Schaltwerke: Cyan schaltet zwischen zwei Senken um. Die Weiche wird in beiden Stellungen geprüft: Westen und Süden.',
    'Die Weiche lenkt den Strom geradeaus oder – in Flussrichtung gesehen – nach links. Jede Stellung muss ihre eigene Senke erreichen.', 'Cyan fließt erst nach Norden und biegt dann nach Westen; die Weiche liegt auf diesem Weg.'],
  62: ['Umschalten mit Nachbar', 'Mittel', 'Cyan schaltet zwischen zwei Senken um und Violett erreicht eine Senke. Die Weiche wird in beiden Stellungen geprüft: Süden und Osten. Die Leitungen dürfen sich kein Rohr teilen.',
    'Die Weiche lenkt den Strom geradeaus oder nach links. Violett läuft ohne Bogen geradeaus – lass ihm seine Reihe frei.', 'Cyan läuft am linken Rand nach unten; dort sitzt die Weiche.'],
  81: ['Doppelter Sprung', 'Einfach', 'Einführung Portalnetz: Cyan erreicht eine Senke. Zwei feste Portalpaare verbinden entfernte Felder – der Strom springt zweimal.',
    'Jedes Portal gibt den Strom in derselben Richtung aus, in der er hineinfließt. Der Pfeil zeigt dir nach jedem Sprung, wo es weitergeht.', 'Nach dem zweiten Sprung braucht der Strom zwei Bögen, um zur Senke zurückzulaufen.'],
  82: ['Getrennte Netze', 'Mittel', 'Cyan erreicht eine Senke und Violett erreicht eine Senke. Zwei feste Portalpaare verbinden entfernte Felder. Die Leitungen dürfen sich kein Rohr und kein Portal teilen.',
    'Violett braucht kein Portal und läuft am Rand geradeaus. Cyan springt durch beide Portalpaare.', 'Cyan fließt von der Quelle direkt in das erste Portal.'],
  101: ['Dreifach versorgt', 'Einfach', 'Einführung Lastverteilung: Cyan versorgt drei Senken gleichzeitig. Zwei Splitter teilen den Strom.',
    'Zwei Splitter hintereinander teilen den Strom dreimal. Jeder Splitter zweigt geradeaus und – in Flussrichtung gesehen – nach links ab.', 'Beide Splitter liegen direkt untereinander unter der Quelle.'],
  102: ['Zwei Verteiler', 'Mittel', 'Cyan versorgt zwei Senken gleichzeitig und Violett versorgt zwei Senken gleichzeitig. Zwei Splitter teilen den Strom. Die Leitungen dürfen sich kein Rohr teilen.',
    'Jede Farbe braucht ihren eigenen Splitter. Beide zweigen geradeaus und nach links ab.', 'Violetts Splitter liegt direkt unter seiner Quelle, Cyans Splitter direkt neben seiner Quelle.'],
  121: ['Weiche im Portalnetz', 'Mittel', 'Einführung Leitwarte: Cyan schaltet zwischen zwei Senken um und Violett erreicht eine Senke. Die Weiche wird in beiden Stellungen geprüft: Norden und Westen. Ein festes Portalpaar verbindet zwei entfernte Felder. Die Leitungen dürfen sich kein Rohr und kein Portal teilen.',
    'Die Weiche lenkt geradeaus oder nach links. Der linke Abzweig führt direkt in das Portal.', 'Die Weiche liegt direkt über der Quelle von Cyan.'],
  122: ['Splitter hinter dem Sprung', 'Mittel', 'Cyan versorgt zwei Senken gleichzeitig und Violett erreicht eine Senke. Ein Splitter teilt den Strom. Ein festes Portalpaar verbindet zwei entfernte Felder. Die Leitungen dürfen sich kein Rohr und kein Portal teilen.',
    'Cyan springt zuerst durch das Portal; der Splitter folgt erst danach.', 'Violett läuft mit einem Bogen am linken Rand nach unten.'],
  141: ['Drei Farben, ein Splitter', 'Mittel', 'Einführung Hochspannung: Cyan versorgt zwei Senken gleichzeitig, Violett erreicht eine Senke und Orange erreicht eine Senke. Ein Splitter teilt den Strom. Die Leitungen dürfen sich kein Rohr teilen.',
    'Violett läuft ohne Bogen geradeaus. Lege es zuerst, dann Orange, dann Cyan mit dem Splitter.', 'Der Splitter liegt direkt über der Quelle von Cyan.'],
  142: ['Zwei Teilungen, drei Farben', 'Mittel', 'Cyan versorgt zwei Senken gleichzeitig, Violett versorgt zwei Senken gleichzeitig und Orange erreicht eine Senke. Zwei Splitter teilen den Strom. Die Leitungen dürfen sich kein Rohr teilen.',
    'Orange läuft ohne Bogen am Rand geradeaus. Cyan und Violett brauchen je einen Splitter.', 'Violetts Splitter liegt direkt unter seiner Quelle, Cyans Splitter direkt neben dem Bogen unter seiner Quelle.']
};
// Schreibt die ausgewählten Einführungslevel in die Pakete: gleiche ID, XP und Sektor, boardVersion +1
// (angefangene Bretter werden verworfen, Abschluss und Sterne bleiben).
function apply(dir) {
  // Seit V2.19.0/V2.21.0 nicht mehr ausführen: Die Einführungslevel 31, 61, 62 und 121 nutzen inzwischen Splitter statt Weiche;
  // ein erneutes Schreiben würde die alten Fassungen und Texte zurückbringen.
  throw new Error('intro.cjs apply ist stillgelegt (Level veröffentlicht, Weiche entfernt).');
  const { texts } = require('./campaign.cjs');
  const root = path.join(__dirname, '..'), packs = fs.readdirSync(path.join(root, 'levels')).filter(f => /^pack-\d+/.test(f));
  for (const f of packs) {
    const file = path.join(root, 'levels', f), pack = JSON.parse(fs.readFileSync(file)); let changed = 0;
    pack.levels = pack.levels.map(old => {
      if (!PICK.hasOwnProperty(old.id)) return old;
      const l = JSON.parse(fs.readFileSync(path.join(dir, `I${old.id}.json`)))[PICK[old.id]].level, t = T[old.id], gen = texts(l, {});
      const out = { id: old.id, title: t[0], sector: old.sector, difficulty: t[1], inventory: l.inventory, cols: l.cols, rows: l.rows, description: t[2],
        sources: l.sources, targets: l.targets, walls: l.walls };
      if (l.fixedPortals) out.fixedPortals = l.fixedPortals;
      Object.assign(out, { par: l.solution.length, xp: old.xp, hints: [t[3], t[4], gen.hints[2]] });
        out.boardVersion = (old.boardVersion || 0) + 1;
      out.solution = l.solution; changed++; return out;
    });
    if (changed) { fs.writeFileSync(file, JSON.stringify(pack, null, 2) + '\n'); console.log(f, changed, 'Level ersetzt'); }
  }
}
module.exports = { INTRO, genIntro, PICK, T, apply };
if (require.main === module) {
  const [cmd, dir, ...ids] = process.argv.slice(2);
  if (cmd === 'apply') { apply(dir); process.exit(0); }
  if (cmd !== 'gen') { console.log('Aufruf: node tools/intro.cjs gen <cacheDir> [id …] | apply <cacheDir>'); process.exit(1); }
  fs.mkdirSync(dir, { recursive: true });
  for (const id of (ids.length ? ids.map(Number) : Object.keys(INTRO).map(Number))) {
    const t0 = Date.now(), c = genIntro(id);
    fs.writeFileSync(path.join(dir, `I${id}.json`), JSON.stringify(c.map(r => ({ level: r.level, nodes: r.nodes, walls: r.walls, turns: r.turns, par: r.par }))));
    console.log(`I${id}: ${c.length} Kandidaten, ${c.map(r => `Knoten ${r.nodes} Teile ${r.par} Wände ${r.walls}`).join(' | ')} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  }
}
