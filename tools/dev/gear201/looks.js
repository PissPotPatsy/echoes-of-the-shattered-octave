// Phase 201: writes the keepers' pieces into js/gearlook21.js (the shared look table is a frozen literal, so the
// entries are made from js/gear201.js's own table of shapes and colours and written between two marker comments).
//   node tools/dev/gear201/looks.js          rewrite the two blocks in js/gearlook21.js
//   node tools/dev/gear201/looks.js --check  exit 1 if js/gearlook21.js is not up to date
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..'), FILE = path.join(ROOT, 'js', 'gearlook21.js');
const M = require(path.join(ROOT, 'js', 'gear201.js'));
const tri = (name) => { const h = M.P[name]; if (!h) throw new Error('no colour ' + name); return [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); };
const lit = (c) => '[' + c.join(', ') + ']', rgb = (name) => lit(tri(name));
// two pieces of one slot and shape in the same cloth would be painted alike: the later one is a shade darker or lighter
const usedBase = new Set();
const own = (slot, shape, c) => { let k = 0, out = c; const dark = c[0] + c[1] + c[2] > 120 ? -1 : 1; while (usedBase.has(slot + '|' + shape + '|' + out.join())) { k++; out = c.map((v) => Math.max(0, Math.min(255, v + dark * 7 * k))); } usedBase.add(slot + '|' + shape + '|' + out.join()); return out; };
const q = (s) => '\'' + String(s).replace(/\\/g, '\\\\').replace(/'/g, '\\\'') + '\'';
const WHO = { flint: 'the Flint-Back', note: 'the Standing Note', lamp: 'the Lamplighter of the Seventh Chain', nineteen: 'the Nineteen', sant: 'Brother-Captain Aurel Sant', tally: 'the Tallyman', stray: 'the Stray', hiss: 'the Hiss', queen: 'the Briar Queen', dog: 'the Hollow Dog', bell: 'the Sunk Bell' };
const note = (id, L) => q(L.note + ': left by ' + WHO[L.keeper] + ' (Phase 201)' + (M.PROPOSED.includes(id) ? ' [PROPOSED]' : ''));
const armour = [], weapons = [], seen = new Set();
for (const id of Object.keys(M.ARMOR_DEFS)) {
  const L = M.LOOK[id], [m, l, k, a] = L.cols, base = own(L.slot, L.shape, tri(m));
  let extra = '';
  if (L.len != null) extra += ' len: ' + L.len + ',';
  // the forearm in first person: the piece's own cloth and cuff (a sleeveless piece shows the shirt under it, in its light colour)
  if (L.slot === 'body') extra += L.shape === 'jerkin' ? ' sleeve: F({ material: \'linen\', col: ' + lit(own('sleeve', 'jerkin', tri(l))) + ', cuff: ' + lit(base) + ', bracer: true }),' : ' sleeve: F({ material: ' + q(L.material) + ', col: ' + lit(base) + ', cuff: ' + rgb(a) + ' }),';
  if (L.slot === 'shield') extra += (L.shape === 'kite' ? ' width: 6.0, height: 11, cm: F({ w: 54, h: 100 }),' : ' radius: 1.67, cm: F({ w: 30, h: 30 }),') + ' face: F({ field: ' + rgb(m) + ', figure: ' + rgb(a) + ', rim: ' + rgb(k) + ', boss: ' + rgb(l) + ' }),';
  armour.push('    ' + id + ': F({ id: ' + q(id) + ', slot: ' + q(L.slot) + ', material: ' + q(L.material) + ', shape: ' + q(L.shape) + ', form: ' + q(L.form) + ', pattern: ' + q(L.pattern) + ',' + extra + ' col: C(' + lit(base) + ', ' + rgb(k) + ', ' + rgb(l) + ', null, ' + rgb(a) + '), notes: ' + note(id, L) + ' }),');
}
for (const id of Object.keys(M.WEAPON_DEFS)) {
  const L = M.LOOK[id], W = M.WEAPON_DEFS[id], [m, l, k, a] = L.cols;
  let len = L.len; const key = () => [L.kind, len, m, l, k, a, JSON.stringify(L.form)].join('|');
  while (seen.has(key())) len = Math.round((len + 0.1) * 10) / 10;
  seen.add(key());
  const img = { sword: 'fp_sword', knife: 'fp_knife', mace: 'fp_mace', hammer: 'fp_mace', maul: 'fp_maul', spear: 'fp_spear', pistol: 'fp_pistol' }[L.kind];
  weapons.push('    ' + id + ': W(' + q(id) + ', ' + q(L.kind) + ', ' + q(W.twoHanded ? 'two' : 'one') + ', ' + q(L.material) + ', ' + len + ', { blade: ' + rgb(m) + ', edge: ' + rgb(l) + ', grip: ' + rgb(k) + ', guard: ' + rgb(a) + ', head: ' + rgb(m) + ' }, ' + q(img) + ', ' + note(id, L) + '),');
}
const A0 = '    // >>> Phase 201: every keeper\'s gear (written by tools/dev/gear201/looks.js from js/gear201.js; do not edit by hand)', A1 = '    // <<< Phase 201';
let src = fs.readFileSync(FILE, 'utf8');
function put(src, anchor, lines) {
  const block = A0 + '\n' + lines.join('\n') + '\n' + A1 + '\n';
  const i = src.indexOf(anchor); if (i < 0) throw new Error('anchor not found: ' + anchor);
  const lineEnd = src.indexOf('\n', i) + 1, rest = src.slice(lineEnd);
  if (rest.startsWith(A0)) { const j = rest.indexOf(A1 + '\n') + A1.length + 1; return src.slice(0, lineEnd) + block + rest.slice(j); }
  return src.slice(0, lineEnd) + block + rest;
}
// after the Lead Mantlet's second line (armour) and after the Cannon-Brass Maul (weapons)
let out = put(src, '      face: F({ field: [125, 129, 137], figure: [13, 13, 16], rim: [90, 94, 102], boss: [167, 171, 179] }), notes: \'a lead mantlet', armour);
out = put(out, '    p114g_maul: W(\'p114g_maul\'', weapons);
if (process.argv.includes('--check')) { if (out !== src) { console.error('js/gearlook21.js is not up to date: run node tools/dev/gear201/looks.js'); process.exit(1); } console.log('gearlook21 is up to date (' + armour.length + ' armour, ' + weapons.length + ' weapons)'); }
else { fs.writeFileSync(FILE, out); console.log('wrote ' + armour.length + ' armour and ' + weapons.length + ' weapon looks'); }
