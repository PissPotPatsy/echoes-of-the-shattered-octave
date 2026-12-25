// test/sound207.test.js — Phase 207: recorded sounds for physical things, with no switch, on the device from the
// install (the owner, 21 Dec 2026). js/sound207.js, js/sound207-clips.js, sfx/, the hook in js/audio.js.
//   node test/sound207.test.js                     (the files, the cache, the sources and licences: no browser)
//   PREVIEW_URL=http://127.0.0.1:3908 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/sound207.test.js
// Seams: SOUND207_CLIPS and tools/sound207/sources.json (what ships, and from where), sw.js (the core cache),
// Audio_.sfx / Audio_.setRecorder (what plays), SOUND207.group / stats / GAIN, the AudioContext (what is made).
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const CLIPS = require(path.join(ROOT, 'js', 'sound207-clips.js'));
let passes = 0, fails = 0;
const check = (c, label) => { if (c) { passes++; console.log('PASS ' + label); } else { fails++; console.log('FAIL ' + label); } };

// --- the files (seam: SOUND207_CLIPS, sfx/) ----------------------------------------------------
const all = []; for (const k in CLIPS) for (const g in CLIPS[k]) for (const p of CLIPS[k][g]) all.push(p);
const sizes = all.map((p) => { try { return fs.statSync(path.join(ROOT, p)).size; } catch (e) { return -1; } });
check(all.length >= 100 && sizes.every((s) => s > 300), 'every take listed is in sfx/ (' + all.length + ' takes)');
check(sizes.every((s) => s < 64 * 1024) && sizes.reduce((a, b) => a + b, 0) < 700 * 1024, 'each take is small (largest ' + Math.round(Math.max(...sizes) / 1024) + ' KB) and all of them together under 700 KB (' + Math.round(sizes.reduce((a, b) => a + b, 0) / 1024) + ' KB)');
const onDisk = fs.readdirSync(path.join(ROOT, 'sfx')).filter((d) => d !== 'amb' && d !== 'foley' && d !== 'storm').flatMap((d) => fs.readdirSync(path.join(ROOT, 'sfx', d)).map((f) => 'sfx/' + d + '/' + f));
check(onDisk.every((p) => all.includes(p)), 'nothing in sfx/ that the table does not play (sfx/amb/ is Phase 208\'s, sfx/foley/ Phase 209\'s, sfx/storm/ Phase 210\'s)');
const KEYS = ['step', 'swing', 'hit', 'hurt', 'bow', 'door', 'creak', 'pickup', 'ui', 'shatter', 'rat', 'bird', 'thunder', 'rain'];
check(KEYS.every((k) => CLIPS[k] && Object.values(CLIPS[k]).every((l) => l.length >= 1)) && Object.keys(CLIPS).every((k) => KEYS.includes(k)), 'the fourteen physical keys, each with takes, and no other');
check(['bell', 'bellDie', 'song', 'fifth', 'hound', 'murmur', 'quiet', 'crack', 'press', 'glasshit', 'shot', 'golem', 'voice', 'enemy'].every((k) => !CLIPS[k]), 'no recording for a lore sound (the bells, Songs, the Cacophony, the Quiets, glass, the Glass-Shot, the golem, foes\' cries)');
// MP3 frames, mono: the first frame header after any ID3 tag says one channel
const mono = all.every((p) => { const b = fs.readFileSync(path.join(ROOT, p)); let i = 0; if (b.slice(0, 3).toString() === 'ID3') i = 10 + ((b[6] << 21) | (b[7] << 14) | (b[8] << 7) | b[9]); while (i < b.length - 4 && !(b[i] === 0xff && (b[i + 1] & 0xe0) === 0xe0)) i++; return ((b[i + 3] >> 6) & 3) === 3; });
check(mono, 'every take is mono MP3');

// --- the offline cache (seam: sw.js) -------------------------------------------------------------
{ const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'); const core = sw.slice(sw.indexOf('const CORE'), sw.indexOf('const MEDIA ='));
  check(all.every((p) => core.includes('"' + p + '"') || core.includes("'" + p + "'")), 'every take is in the offline cache\'s core set: on the device from the install (the owner\'s ruling)'); }

// --- where they came from (seam: tools/sound207/sources.json, ASSETS.md, CREDITS.md) -------------
{ const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'sound207', 'sources.json'), 'utf8'));
  check(all.every((p) => src[p]), 'every take names its source recording');
  check(Object.values(src).every((s) => /^(sfx\/x\/|oga\/x\/RPGsounds_Kenney\/)/.test(s)), 'every source is one of the CC0 OpenGameArt packs (none of the GDC, VADI or HorrorSound files, which may not be supplied from a public repository)');
  const assets = fs.readFileSync(path.join(ROOT, 'ASSETS.md'), 'utf8'), credits = fs.readFileSync(path.join(ROOT, 'CREDITS.md'), 'utf8');
  const packs = [...new Set(Object.values(src).map((s) => s.split('/').slice(0, 4).join('/')))].map((s) => s.startsWith('oga/x/RPGsounds_Kenney') ? 'RPG sound effects' : s.split('/')[3]);
  check(/## Recorded sounds \(sfx\/\)/.test(assets) && packs.every((pk) => assets.includes(pk)), 'ASSETS.md lists every pack the takes came from (' + packs.length + ' packs)');
  check(!/no sample files ship/.test(credits) && /sfx\//.test(credits), 'CREDITS.md no longer says no sample files ship, and names sfx/'); }

// --- the callers (seam: the calls that say what was struck, and with what) -----------------------
{ const game = fs.readFileSync(path.join(ROOT, 'js', 'game.js'), 'utf8'), p19 = fs.readFileSync(path.join(ROOT, 'js', 'partner19.js'), 'utf8');
  check(/Audio_\.sfx\.hit\(e, w\)/.test(game) && /Audio_\.sfx\.swing\(w\)/.test(game) && /Audio_\.sfx\.hit\(e, w\)/.test(p19), 'your blows and your partner\'s say what they struck and with what');
  // (review) a call with nothing named plays a punch: only the prologue's falling limb is left so, a thump of wood
  const bare = fs.readdirSync(path.join(ROOT, 'js')).filter((f) => f.endsWith('.js')).flatMap((f) => (fs.readFileSync(path.join(ROOT, 'js', f), 'utf8').match(/Audio_\.sfx\.hit\(\)/g) || []).map(() => f));
  check(bare.join() === 'prologue17.js', 'every blow names what it struck, but the falling limb (bare calls in: ' + bare.join(', ') + ')'); }

// --- what was struck (seam: SOUND207.group, run outside the browser) ------------------------------
{ const vm = require('vm'); const box = { SOUND207_CLIPS: CLIPS, console }; box.window = box; vm.createContext(box);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'sound207.js'), 'utf8'), box);
  const S = box.SOUND207, g = (e, w) => S.group('hit', [e, w]);
  // the Office's people in oilcloth (core), and Pressman Mallow's armoured apron, are struck as flesh; plate, iron and brass ring
  check(g({ sprite: 'proctor', def: { sprite: 'proctor', core: true } }, {}) === 'blade_flesh' && g({ def: { sprite: 'outrider', core: true } }, {}) === 'blade_flesh'
    && g({ def: { sprite: 'pressman', armored: true } }, { blunt: true }) === 'blunt_flesh', 'a Proctor, an Outrider and Pressman Mallow are struck as flesh: `core` and `armored` are rules, not metal');
  check(['legionnaire', 'golem', 'aegis', 'hushwarden', 'horn'].every((s) => g({ def: { sprite: s } }, {}) === 'blade_metal') && g({ metal: true }, { blunt: true }) === 'blunt_metal',
    'a Legionnaire, a golem, the Aegis, a Hushwarden and a Listening-Horn ring as metal, and so does a call that says { metal: true } (the anvil, a chain, a crowbar)');
  // (Phase 225, the owner, 25 Dec 2026) a Chord-Warden is marble: a blade skids on stone, a maul knocks on it, and only its fork is metal
  check(g({ def: { sprite: 'warden', armored: true, own: 'warden' } }, {}) === 'blade_stone' && g({ def: { sprite: 'warden' } }, { blunt: true }) === 'blunt_stone' && !S.metal({ def: { sprite: 'warden' } }) && g({ metal: true }, { blunt: true }) === 'blunt_metal', 'a Chord-Warden is struck as stone, and its fork, driven into the floor, as metal');
  check(['hit|blade_stone', 'hit|blunt_stone'].every((k) => S.GAIN[k] > 0) && CLIPS.step.stone.length > 2, 'a blow on stone has takes to play and a place in the mix');
  check(g(null) === 'blunt_flesh' && g({ def: {} }, { innate: true }) === 'blunt_flesh' && g({ def: {} }, { twoHanded: true }) === 'blade_flesh', 'no target named is a punch; a bare fist is blunt; a two-handed blade is still a blade'); }

// --- in the game (seams: Audio_, SOUND207, the AudioContext) -------------------------------------
(async () => {
  if (process.env.PREVIEW_URL) {
    const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
    const page = await (await browser.newContext()).newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    try {
      await page.goto(process.env.PREVIEW_URL + '/index.html?nosw=1');
      await page.waitForFunction(() => typeof Audio_ !== 'undefined' && typeof SOUND207 !== 'undefined' && typeof G !== 'undefined' && typeof ENEMIES !== 'undefined', null, { timeout: 180000 });
      const r = await page.evaluate(async (KEYS) => {
        const out = {};
        out.beforeInit = SOUND207.stats().loading === false;
        Audio_.init(); const ctx = Audio_.ctx; await ctx.resume();
        for (let i = 0; i < 300 && SOUND207.stats().loaded + SOUND207.stats().failed < SOUND207.stats().total; i++) await new Promise((res) => setTimeout(res, 100));
        out.stats = SOUND207.stats();
        // count what each call makes: oscillators (the synth) and recorded takes
        let osc = 0; const mk = ctx.createOscillator.bind(ctx); ctx.createOscillator = function () { osc++; return mk(); };
        let draws = 0; const rr = Math.random; Math.random = function () { draws++; return rr(); };
        const ARGS = { step: ['wood'], swing: [{ twoHanded: true }], hit: [ENEMIES.legionnaire && { def: ENEMIES.legionnaire }, { type: 'iron' }] };
        out.keys = {};
        for (const k of KEYS) {
          const p0 = SOUND207.stats().played, o0 = osc;
          if (k === 'rain') SOUND207.play(k, [], Audio_.sfxBus, ctx);    // the weather's own rain loop skips the key while it plays
          else Audio_.sfx[k](...(ARGS[k] || []));
          out.keys[k] = { rec: SOUND207.stats().played - p0, osc: osc - o0 };
        }
        { const p0 = SOUND207.stats().played, o0 = osc; Audio_.sfx.hit({ def: ENEMIES.warden }, { blunt: true }); out.stone = { rec: SOUND207.stats().played - p0, osc: osc - o0 }; }
        out.lore = {};
        for (const k of ['bell', 'song', 'hound', 'fifth', 'glasshit', 'press']) { const p0 = SOUND207.stats().played, o0 = osc; if (k === 'song') Audio_.sfx.song(174, 0.3); else Audio_.sfx[k](); out.lore[k] = { rec: SOUND207.stats().played - p0, osc: osc - o0 }; }
        { const p0 = SOUND207.stats().played, o0 = osc; Audio_.sfx.enemy(ENEMIES.legionnaire, 'hurt'); out.lore.enemy = { rec: SOUND207.stats().played - p0, osc: osc - o0 }; }
        for (let i = 0; i < 40; i++) Audio_.sfx[KEYS[i % (KEYS.length - 1)]]();
        out.draws = draws; Math.random = rr;
        // muted: nothing
        Audio_.toggleMute(); { const p0 = SOUND207.stats().played; Audio_.sfx.hit(); Audio_.sfx.step(); out.mutedPlayed = SOUND207.stats().played - p0; } Audio_.toggleMute();
        // the synth stands in when a recording cannot play
        Audio_.setRecorder(() => false); { const o0 = osc; Audio_.sfx.hit(); out.fallback = osc - o0; } Audio_.setRecorder(SOUND207.play);
        // what was struck, and with what
        const L = ENEMIES.legionnaire, G2 = ENEMIES.golem, Hd = Object.values(ENEMIES).find((d) => d.cacophony) || { cacophony: true };
        const W = (typeof WEAPONS !== 'undefined') ? WEAPONS : {};
        out.groups = {
          swordOnLegionnaire: SOUND207.group('hit', [{ def: L }, W.sword]), maceOnGolem: SOUND207.group('hit', [{ def: G2 }, W.mace]),
          swordOnHound: SOUND207.group('hit', [{ def: Hd }, W.sword]), fistOnHound: SOUND207.group('hit', [{ def: Hd }, W.hands]), noTarget: SOUND207.group('hit', []),
          swordSwing: SOUND207.group('swing', [W.sword]), maulSwing: SOUND207.group('swing', [W.maul]), spearSwing: SOUND207.group('swing', [W.spear]),
          stepWood: SOUND207.group('step', ['wood']), stepNone: SOUND207.group('step', []), stepSnow: SOUND207.group('step', ['snow']),
        };
        out.gains = Object.keys(SOUND207.CLIPS).every((k) => Object.keys(SOUND207.CLIPS[k]).every((g) => SOUND207.GAIN[k + '|' + g] > 0));
        // the take changes from one call to the next (never the same twice running)
        { const seen = []; const bs = ctx.createBufferSource.bind(ctx); ctx.createBufferSource = function () { const s = bs(); const st = s.start.bind(s); s.start = function () { seen.push(s.buffer); return st(...arguments); }; return s; };
          for (let i = 0; i < 12; i++) Audio_.sfx.hit({ def: L }, W.sword); ctx.createBufferSource = bs;
          out.noRepeat = seen.length === 12 && seen.every((b, i) => i === 0 || b !== seen[i - 1]); out.variety = new Set(seen).size; }
        return out;
      }, KEYS);
      check(r.beforeInit, 'nothing is fetched or decoded before the game\'s sound starts (the first click or key)');
      check(r.stats.loaded === r.stats.total && r.stats.failed === 0, 'every take decodes in the browser (' + r.stats.loaded + ' of ' + r.stats.total + ')');
      check(KEYS.every((k) => r.keys[k].rec === 1 && r.keys[k].osc === 0), 'each of the fourteen keys plays one recording and no synth' + (KEYS.every((k) => r.keys[k].rec === 1 && r.keys[k].osc === 0) ? '' : ': ' + JSON.stringify(r.keys)));
      check(Object.values(r.lore).every((v) => v.rec === 0 && v.osc > 0), 'the lore sounds and the foes\' cries stay synthesized' + (Object.values(r.lore).every((v) => v.rec === 0 && v.osc > 0) ? '' : ': ' + JSON.stringify(r.lore)));
      check(r.stone.rec === 1 && r.stone.osc === 0, 'a maul on a Chord-Warden plays a recorded knock of stone ' + JSON.stringify(r.stone));
      check(r.draws === 0, 'playing sounds draws nothing from the game\'s random numbers (' + r.draws + ' draws in 60 calls)');
      check(r.mutedPlayed === 0, 'muted, nothing plays');
      check(r.fallback > 0, 'when a recording cannot play, the synth plays as before');
      const g = r.groups;
      check(g.swordOnLegionnaire === 'blade_metal' && g.maceOnGolem === 'blunt_metal' && g.swordOnHound === 'blade_flesh' && g.fistOnHound === 'blunt_flesh' && g.noTarget === 'blunt_flesh', 'a blow sounds by what struck what: steel on a Legionnaire\'s bell-bronze, a mace on a golem, a blade or a fist on a hound' + ' ' + JSON.stringify(g));
      check(g.swordSwing === 'light' && g.maulSwing === 'heavy' && g.spearSwing === 'heavy', 'a short sword swings light, the Steam-Maul and the spear heavy');
      check(g.stepWood === 'wood' && g.stepNone === 'stone' && g.stepSnow === 'stone', 'footsteps by surface: wood on boards, stone where none is named');
      check(r.gains, 'every take group has its place in the mix');
      check(r.noRepeat && r.variety >= 5, 'a dozen blows on a Legionnaire use ' + r.variety + ' different takes, never the same twice running');
      check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
    } finally { await browser.close(); }
  }
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
