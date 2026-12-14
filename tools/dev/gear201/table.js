// Phase 201: prints the record's tables from js/gear201.js (every piece by keeper and calling, with its numbers and its
// lore source, then each source line quoted, then the [PROPOSED] list).   node tools/dev/gear201/table.js > /tmp/tables.md
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..', '..', '..');
const M = require(path.join(ROOT, 'js', 'gear201.js'));
const CALL = { blade: 'Glass-Hand', cantor: 'Cantor', corsair: 'Corsair', archivist: 'Catalogue Clerk', penitent: 'Flambeau Penitent', quarry: 'Quarry-Hand' };
const WHO = { flint: 'The Flint-Back (the Antler Galleries)', note: 'The Standing Note (the Dry Flume)', lamp: 'The Lamplighter of the Seventh Chain (the Tiers)', nineteen: 'The Nineteen (the Winch-Deep)', sant: 'Brother-Captain Aurel Sant (the Pilgrim Chain)', tally: 'The Tallyman (the White Mile)', stray: 'The Stray (Magazine Four)',
  hiss: 'The Hiss (the Long Common) [PROPOSED]', queen: 'The Briar Queen (the Stride) [PROPOSED]', dog: 'The Hollow Dog (the Hundred Hollows) [PROPOSED]', bell: 'The Sunk Bell (the Sunk Lanes) [PROPOSED]' };
const dps = (w) => ((w.dmg[0] + w.dmg[1]) / 2 / w.speed).toFixed(1);
const cell = (id, K) => {
  const w = M.WEAPON_DEFS[id], a = M.ARMOR_DEFS[id];
  if (w) return '**' + w.name + '**' + (w.sung ? ' (sung, ' + w.voiceCost + ' Voice)' : '') + ': ' + w.dmg[0] + '–' + w.dmg[1] + ' at ' + w.speed + ' (' + dps(w) + ' a second), reach ' + w.reach + ', noise ' + w.noise + (w.twoHanded ? ', two hands' : '') + '. ' + w.desc + ' `' + M.SRC[id] + '`';
  if (a) return '**' + a.name + '**: ' + a.slot + ' ' + a.ar + (a.noise ? ', noise ' + a.noise : '') + '. ' + a.desc + ' `' + M.SRC[id] + '`';
  return '*' + (M.OLD_NAMES[id] || id) + '* (`' + id + '`): ' + (K.own.includes(id) ? 'already left by the keeper, as it is' : 'the place\'s own set piece, as it is; given with the pair if you have none');
};
const out = [];
for (const k of Object.keys(M.KEEPERS)) {
  const K = M.KEEPERS[k];
  out.push('### ' + WHO[k], '', 'Set in the inventory: "' + K.set + '". Given when flag `' + K.done + '` is set and you stand in `' + K.maps.join('`, `') + '`; flag `' + K.flag + '`.', '', '| Calling | Weapon | Armour |', '| --- | --- | --- |');
  for (const c of M.CALLINGS) out.push('| ' + CALL[c] + ' | ' + cell(K.pairs[c][0], K) + ' | ' + cell(K.pairs[c][1], K) + ' |');
  out.push('');
}
out.push('## The lore each piece is made from', '', 'Each line is quoted from the file and line the tables name.', '');
for (const s of Array.from(new Set(Object.values(M.SRC))).sort()) {
  const i = s.lastIndexOf(':'), file = s.slice(0, i), n = Number(s.slice(i + 1));
  const line = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n')[n - 1] || '';
  let t = line.replace(/^\s*\/\/\s*/, '').replace(/\s+/g, ' ').trim(); if (t.length > 330) t = t.slice(0, 330) + ' …';
  out.push('- `' + s + '`: ' + t.replace(/\|/g, '/'));
}
out.push('', '## Invented here [PROPOSED]', '', 'The four road keepers had no drawings. Every piece of theirs is invented from the lines above: its form, its name, its numbers and its gift.', '');
for (const k of ['hiss', 'queen', 'dog', 'bell']) out.push('- **' + WHO[k].replace(' [PROPOSED]', '') + ':** ' + M.CALLINGS.map((c) => M.KEEPERS[k].pairs[c]).flat().filter((id) => M.PROPOSED.includes(id)).map((id) => (M.WEAPON_DEFS[id] || M.ARMOR_DEFS[id]).name).join(', ') + '.');
process.stdout.write(out.join('\n') + '\n');
