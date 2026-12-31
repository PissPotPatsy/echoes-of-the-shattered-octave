// Phase 230 B: the one place where a blow is dealt. No browser and no lock:   node test/blowseam230.test.js
// 1. Nothing but js/blow230.js takes health from a foe in a blow: every other line that writes a foe's health is named here, with why.
// 2. The seam itself: what it takes, writes down and tells; no dice; no kill.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm'), assert = require('node:assert/strict');
const ROOT = path.join(__dirname, '..'), read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let passed = 0; const step = (name, fn) => { fn(); passed++; console.log('PASS ' + name); };

// what may write a health that is not the player's: file -> what the line must hold (and why it is not a blow)
const MAY = {
  'blow230.js': [/e\.hp -= /],                                     // the seam
  'party.js': [/\bP\.hp\b/, /G\.party\.hp/], 'callings126.js': [/G\.party\.hp/], 'pair229.js': [/\bs\.hp = P\.hp/],   // a companion's own health
  'boots125.js': [/S\.hp = null/, /S\.hp = G\.player\.hp/], 'longnight17.js': [/hp: /], 'drowned225.js': [/o\.hp = w\.hp/, /HV\.hp = /], 'mods.js': [/o\.hp = N\(/, /a\.hp = hp/], 'sync19.js': [/P\.hp = e\.hp/, /pl\.hp/, /e\.hp = \(e\.hpMax \|\| 1\) \* t\[4\]/],   // notes of a health; the guest's copy
  'game.js': [/e\.hp = d\.hp/], 'antler85.js': [/hpMax = 130/], 'dryflume85.js': [/hpMax = 150/], 'howe79.js': [/hpMax = 110/], 'roads86.js': [/function revive/, /e\.hpMax = K\.hp/, /r\.column/], 'daily18.js': [/_d18hp/], 'upgrades.js': [/e\.elite = true/],   // set up, or made whole
  'souls91.js': [/e\.dead = false/], 'boar48.js': [/function kill/], 'cliffs96.js': [/e\.hp = e\.hpMax/], 'rift100.js': [/e\.hp = 900/], 'unended226.js': [/function whole/], 'weaver226.js': [/m\.hp = e\.hp/], 'slag228.js': [/_m228f/],   // cannot die, or a figure in a scene
  'partner19.js': [/\* k\)/, /unscaledHp/, /held\[i\]/], 'rules88.js': [/f\.hp/], 'life155.js': [/hydrate\(e\)/, /a trooper's blow/],   // measured for two; carried through a door; the troopers' own fight, as the hour has it
  'quiet226.js': [/B\.waste/, /const h = Math\.min\(e\.hpMax - e\.hp/], 'wearer226.js': [/B\.mends/],        // wasting in water; healing
};
step('no other line in the game takes health from a foe', () => {
  const bad = [];
  for (const f of fs.readdirSync(path.join(ROOT, 'js')).filter((n) => n.endsWith('.js'))) read('js/' + f).split('\n').forEach((line, i) => {
    const code = line.replace(/\/\/ .*$/, ''); if (!/\.hp\s*(?:[-+*/]=|=(?!=))/.test(code)) return;
    const m = [...code.matchAll(/([\w$.[\]]+)\.hp\s*(?:[-+*/]=|=(?!=))/g)].map((q) => q[1]).filter((o) => !/^(p|pp|S\.pp|G\.player|ps\.pp|G\.party|q|me|player)$/.test(o)); if (!m.length) return;
    if (!(MAY[f] || []).some((r) => r.test(line))) bad.push(f + ':' + (i + 1) + '  ' + line.trim().slice(0, 140));
  });
  assert.deepEqual(bad, []);
});

step('and nobody finds out that a blow has landed by comparing health around one', () => {   // (js/anim.js, js/look10.js, js/moves214.js and js/sync19.js go on comparing: a guest's page has only the health)
  const bad = []; for (const f of ['hud11', 'flourish11', 'partner19', 'gear87', 'lanes85', 'dryflume85', 'gear114d', 'gear201', 'strike200', 'warden225', 'dirge225', 'nineteen226', 'wearer226', 'quiet226']) read('js/' + f + '.js').split('\n').forEach((l, i) => { if (/\bhp0?\b\s*[-<>]\s*e\.hp|e\.hp\s*[<]\s*(hp|was|h|before)\b|e\.hp \/=|e\.hp \*=/.test(l.replace(/\/\/ .*$/, '').replace(/e\.hp < e\.hpMax/g, ''))) bad.push(f + ':' + (i + 1) + ' ' + l.trim().slice(0, 120)); });
  assert.deepEqual(bad, []);
});

step('no script is loaded twice, and the seam stands before whoever signs in to it', () => {
  const L = [...read('index.html').matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]); assert.deepEqual(L.filter((s, i) => L.indexOf(s) !== i), []); const at = (s) => L.indexOf('js/' + s + '.js');
  assert.ok(at('game') < at('blow230') && ['partner19', 'gear87', 'gear114d', 'gear201', 'dirge225', 'press219'].every((s) => at('blow230') < at(s)) && at('strike200') < at('paid230') && at('paid230') < at('mast123') && at('mast123') === L.length - 1);
});

const seam = () => { const c = vm.createContext({ console, Math: Object.assign(Object.create(Math), { random() { throw new Error('the seam threw a dice'); } }) }); c.window = c; vm.runInContext(read('js/blow230.js'), c); return c; };
step('it takes the health, writes the blow down with what was before it, tells who listens, and kills nobody', () => {
  const c = seam(), told = []; c.BLOW230.listen((b) => told.push(b.n)); c.BLOW230.listen(() => { throw new Error('a bad listener'); }); c.console = { warn() {} };
  const e = { hp: 10, state: 'idle' }, o = { hp: 5, state: 'chase' }, m0 = c.BLOW230.mark();
  assert.equal(c.hurtEnemy(e, 4, { by: 'host', kind: 'swing' }), 4); const m1 = c.BLOW230.mark(); e.state = 'chase';
  c.hurtEnemy(o, 1, { by: 'world', kind: 'fire' }); c.hurtEnemy(e, 9, { by: 'mate', kind: 'swing' });
  assert.equal(e.hp, -3); assert.ok(!e.dead); assert.deepEqual(told, [4, 1, 9]);
  assert.equal(c.BLOW230.lost(m0, e), 13); assert.equal(c.BLOW230.lost(m1, e), 9); assert.equal(c.BLOW230.lost(m1, o), 1);
  const b = c.BLOW230.since(m0); assert.equal(b.length, 3); assert.equal(b[0].hp0, 10); assert.equal(b[0].state0, 'idle'); assert.equal(b[0].how.by, 'host'); assert.equal(b[2].hp0, 6);
});
step('a long fight does not grow the list', () => { const c = seam(), e = { hp: 1e9 }; for (let i = 0; i < 5000; i++) c.hurtEnemy(e, 1, null); assert.equal(e.hp, 1e9 - 5000); assert.ok(c.BLOW230.since(0).length <= 256); });
console.log(passed + ' passed');
