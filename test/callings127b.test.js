// Phase 141: the Flambeau Penitent's text, its French pairs, and its seams. Node only, no browser: the module
// is read as source, so a lost line, a missing hook or a wrong script order is a red test without the game.
// The design's §5 names the test: every line is in the module's TEXTS with a French line, and none contains
// "Archivist of the Veil", "Dissonant Blade" or "Consecrated".
const fs = require('fs');
const read = (p) => fs.readFileSync(p, 'utf8');
let pass = 0, fail = 0;
const ok = (name, cond) => { if (cond) { pass++; console.log('ok ' + name); } else { fail++; console.log('not ok ' + name); } };

const src = read('js/callings127b.js');
const vm = require('vm');
// the module itself, run in a bare context: what the browser would execute, minus the browser
function loadBX(cls, ents) {
  const sandbox = {
    console, window: {}, msg: () => {}, journal: () => {},
    CALLINGS126: { register: () => {} },
    G: { mapId: 'oakhaven', map: {}, player: { cls: { id: cls } }, flags: {}, ents: ents || [] },
    MALTING61: { toldCount: () => 0, YARD: 'p61_yard' },
    CHURCH55: { COLUMN: [['crane', 'flambeau', 0, 0]], state: () => ({ run: true }) },
  };
  sandbox.window = sandbox;
  vm.runInNewContext(src, sandbox);
  return sandbox;
}
function loadB(cls, ents) { return loadBX(cls, ents).CALLINGS127B; }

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
ok('the relief is the Catalogue Clerk\'s, not the Penitent\'s', (() => { const B = loadB('archivist'), P = loadB('penitent'); return !!B.reliefQuest('talk') && !P.reliefQuest('talk'); })());
ok('the relief card keeps his talk', (() => { const B = loadB('archivist'); return B.reliefQuest('the talk').choices.some((c) => c.t === 'Ask him about the line'); })());
ok('C2 plays at the ninety-second return with four told', (() => { const s = loadBX('archivist'); s.MALTING61.toldCount = () => 4; s.G.mapId = 'p61_yard'; s.G.flags.p127_relief = 1; s.G.flags.p127_reliefT = 89.9; s.CALLINGS127B.clerkTick(0.25); return s.G.flags.p127_relief === 3 && s.G.flags.p127_believed === 1; })());
ok('the relief ends at two with fewer told', (() => { const s = loadBX('archivist'); s.G.mapId = 'p61_yard'; s.G.flags.p127_relief = 1; s.G.flags.p127_reliefT = 89.9; s.CALLINGS127B.clerkTick(0.25); return s.G.flags.p127_relief === 2; })());
ok('the believed visit ends when the yard is left', (() => { const s = loadBX('archivist'); s.G.mapId = 'p61_yard'; s.G.flags.p127_relief = 3; s.CALLINGS127B.clerkTick(0); s.G.mapId = 'oakhaven'; s.CALLINGS127B.clerkTick(0); return s.G.flags.p127_relief === 2; })());
ok('C3 is the book\'s entry, for the Clerk only', (() => { const A = loadB('archivist'), P = loadB('penitent'); return A.boardAppend({ use: 'p31_board', board: 'renn' }) === 'Entry 40,101, in the Whisper-Grove run.' && P.boardAppend({ use: 'p31_board', board: 'renn' }) === ''; })());
ok('P8 waits for the town and the note', /lidPlace\(\)/.test(read('js/touches75.js')) && (read('js/touches75.js').match(/&& lidPlace\(\)\) CALLINGS127B\.restOnce/g) || []).length === 2);
ok('C2 takes the four told and the believed visit', /p127_believed/.test(src) && /toldCount\(\)/.test(src) && /relief === 3/.test(read('js/malting61.js')));
ok('the clerk comes back when the ninety seconds end', /p127_relief\) === 1/.test(read('js/malting61.js')));
ok('the boards and tapes have real decos', /p31_board/.test(read('js/grove31.js')) && /p31_board/.test(src) && /'cloaks'/.test(read('js/maps.js')) && /tapes/.test(src));
ok('the boards and tapes are the Clerk\'s sight, not the Penitent\'s', (() => { const k = []; loadB('archivist', [{ use: 'p31_board' }, { sprite: 'cloaks' }, { sprite: 'deacon' }]).clerkMarks((x) => k.push(x.kind)); return k.join(',') === 'board,tapes' && !/return 'board'/.test(src); })());
ok('the Clerk\'s own registration reads the second landings', /CALLINGS127B\.clerkMarks/.test(read('js/callings127.js')) && /CALLINGS127B\.MARKS/.test(read('js/callings127.js')));
ok('P8 is said by the rest, not merely checked', /CALLINGS127B\.restOnce\(\)/.test(read('js/touches75.js')));
ok('RANK reads the Rite\'s own figures, and the censer is not a second Inquisitor', (() => { const B = loadB('penitent'); return B.RANK({ sprite: 'flambeau', _r43: 'crane' }) === 'inquisitor' && B.RANK({ sprite: 'p12_censer', _p55: 'cens' }) === 'censer' && B.RANK({ sprite: 'flambeau', _p55: 'crane' }) === 'inquisitor' && B.RANK({ sprite: 'townswoman', _r43: 'sis0' }) === 'sisters' && B.RANK({ sprite: 'deacon' }) === 'choir' && B.RANK({ sprite: 'proctor' }) === 'flambeaux' && B.RANK({ sprite: 'herald' }) === 'herald'; })());
ok('the column\'s bit exists, so P6 can be heard', /column: 1024/.test(read('js/audit54.js')) && /column: S\(/.test(read('js/audit54.js')) && /AUDIT54\.log\('column'\)/.test(src));
ok('R1 is said when the Quarry-Hand takes the stroke', /pumpStarted/.test(src) && /CALLINGS127B\.pumpStarted/.test(read('js/rite43.js')));
ok('the tail is unchallenged within 1.6 and straying runs the old rule beyond 2.5', /inPlace/.test(read('js/church55.js')) && /<= 1\.6/.test(read('js/church55.js')) && /Math\.hypot\([^)]*\) > 2\.5/.test(read('js/church55.js')) && /AUDIT54\.log\('gate'\)/.test(read('js/church55.js')) && !/Engine\.cam\.x = ROAD_X; Engine\.cam\.y = tail/.test(read('js/church55.js')));
ok('the gate has one card with a third choice', /choices\.push\(third\)/.test(read('js/church55.js')) && !/card\(TX\.journal/.test(src));

ok('the script tag carries a version, like every other', /js\/callings127b\.js\?v=\d+/.test(html));
ok('the flags are brought back into range on load', (() => {
  const X = loadBX('penitent'); const f = X.G.flags;
  Object.assign(f, { p127_tail: '1', p127_stave: 7, p127_lid: true, p127_pump: -1, p127_relief: 2.5, p127_believed: 'x', p127_reliefT: 1e9 });
  X.CALLINGS127B.sanitize();
  return f.p127_tail === 1 && f.p127_stave === 0 && f.p127_lid === 1 && f.p127_pump === 0 && f.p127_relief === 0 && f.p127_believed === 0 && f.p127_reliefT === 90;
})());
ok('the sanitizer runs from a loadMap wrapper', /loadMap = function/.test(src) && /sanitize\(\)/.test(src));
ok('the text is sixteen lines', lines.length === 16);
ok('no forbidden names in the text', !lines.some((t) => /Archivist of the Veil|Dissonant Blade|Consecrated/i.test(t)));

console.log((fail ? 'not ' : '') + 'ok — ' + pass + ' pass, ' + fail + ' fail');
process.exit(fail ? 1 : 0);
