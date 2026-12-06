// Phase 141: the Flambeau Penitent's text, its French pairs, and its seams. Node only, no browser: the module
// is read as source, so a lost line, a missing hook or a wrong script order is a red test without the game.
// The design's §5 names the test: every line is in the module's TEXTS with a French line, and none contains
// "Archivist of the Veil", "Dissonant Blade" or "Consecrated".
const fs = require('fs');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('ok ' + name); } else { fail++; console.log('not ok ' + name); } };

const src = read('js/callings127b.js');
const lines = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const html = read('index.html');

ok('the calling registers in Phase 126\'s table', /register\('penitent'/.test(src) && /CALLINGS126/.test(src));
ok('the sight reaches ten paces', /radius:\s*10/.test(src));
ok('the draw has the five marks', ['inquisitor', 'herald', 'choir', 'sisters', 'flambeaux'].every((k) => src.includes(k + ':')));
ok('the four hooks are exported', /gateChoice/.test(src) && /answerStave/.test(src) && /lidSpared/.test(src) && /pumpMul/.test(src));
ok('the scenes call the hooks by name', read('js/church55.js').includes('CALLINGS127B.gateChoice') && read('js/rite43.js').includes('CALLINGS127B.answerStave') && read('js/rite43.js').includes('CALLINGS127B.pumpMul') && read('js/touches75.js').includes('CALLINGS127B.lidSpared'));
ok('the module loads after callings127 and before mast123', html.indexOf('js/callings127.js') >= 0 && html.indexOf('js/callings127.js') < html.indexOf('js/callings127b.js') && html.indexOf('js/callings127b.js') < html.indexOf('js/mast123.js'));


const tsv = read('tools/i18n/p141-callings127b.tsv').split('\n').filter((l) => l && !l.startsWith('#'));
const pairs = new Map(tsv.map((l) => l.split('\t')));
for (const t of lines) ok('fr: ' + t.slice(0, 44), (pairs.get(t) || '').length > 3);

ok('every mark has a real figure in the column', (() => {
  const church = read('js/church55.js');
  const tuple = (k, sp) => new RegExp("\\[\\s*'" + k + "'\\s*,\\s*'" + sp + "'").test(church);
  return tuple('crane', 'flambeau') && tuple('cens', 'p12_censer') && tuple('herald', 'herald') && /\[\s*'ch'\s*\+\s*r\s*\+\s*c\s*,\s*'deacon'/.test(church) && /\[\s*'fl'\s*\+\s*r\s*\+\s*\(s < 0 \? 'w' : 'e'\)\s*,\s*'proctor'/.test(church) && /townswoman/.test(church);
})());
ok('the tail is the staging\'s length, not a magic number', /CHURCH55\.COLUMN/.test(src) && !/- 6\.8/.test(src));
ok('the rest\'s once lives in the design\'s p127_lid', /p127_lid/.test(src) && !/p127_rest/.test(src) && !/p8said/.test(src));
ok('P8 plays on the branch a Penitent takes', (() => { const t = read('js/touches75.js'); return (t.match(/CALLINGS127B\.restOnce\(\)/g) || []).length >= 2 && t.indexOf('CALLINGS127B.restOnce()') > t.indexOf('restUnderLid(_d') && t.indexOf('CALLINGS127B.restOnce()', t.indexOf('restUnderLid(_ud')) > t.indexOf('restUnderLid(_ud'); })());
ok('the sisters are the rite\'s own, not every townswoman', /'sis0'|'sis1'/.test(src) && /'sis0'|'sis1'/.test(read('js/rite43.js')));
ok('P5 plays at the square before the warrant card', /CALLINGS127B.squareLanding\(\)/.test(read('js/church55.js')) && /function squareLanding/.test(src) && /21\.0, Engine\.cam\.y = 18\.0|Engine\.cam\.y = 18\.0/.test(src));
ok('being heard costs the place', /function losePlace/.test(src) && /CALLINGS127B.losePlace\(\)/.test(read('js/church55.js')));
ok('the column\'s tail place is read by the scene', /CALLINGS127B.tailPlace/.test(read('js/church55.js')) && /const tailPlace/.test(src));
ok('the Clerk can be relieved on the line', /reliefQuest/.test(src) && /CALLINGS127B.reliefQuest/.test(read('js/malting61.js')) && /p127_relief/.test(read('js/malting61.js')));
ok('the boards and tapes have real decos', /p31_board/.test(read('js/grove31.js')) && /p31_board/.test(src) && /'cloaks'/.test(read('js/maps.js')) && /tapes/.test(src));
ok('P8 is said by the rest, not merely checked', /CALLINGS127B\.restOnce\(\)/.test(read('js/touches75.js')));
ok('the gate has one card with a third choice', /choices\.push\(third\)/.test(read('js/church55.js')) && !/card\(TX\.journal/.test(src));

ok('the text is fifteen lines', lines.length === 15);
ok('no forbidden names in the text', !lines.some((t) => /Archivist of the Veil|Dissonant Blade|Consecrated/i.test(t)));

console.log((fail ? 'not ' : '') + 'ok — ' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
