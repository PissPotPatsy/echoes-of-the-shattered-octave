// test/foley209.test.js — Phase 209: the harbour's gulls and water, and the rigging's falls and lines, recorded
// (js/foley209.js, js/foley209-clips.js, sfx/foley/), and the owner's word of 22 Dec that only some calls sing in tune.
//   node test/foley209.test.js
//   PREVIEW_URL=http://127.0.0.1:3908 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/foley209.test.js
// Seams: FOLEY209_CLIPS and tools/sound209/sources.json (what ships, from where), sw.js (the cache), the callers'
// source (js/cantabile17.js, js/rigging12.js), AMBIENCE208.inTune (which calls are retuned), and in the game
// FOLEY209.play / stats and the harbour's own sound.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..');
const CL = require(path.join(ROOT, 'js', 'foley209-clips.js'));
let passes = 0, fails = 0;
const check = (c, label) => { if (c) { passes++; console.log('PASS ' + label); } else { fails++; console.log('FAIL ' + label); } };
const all = Object.values(CL).flat(), size = (p) => { try { return fs.statSync(path.join(ROOT, p)).size; } catch (e) { return -1; } };

const GROUPS = ['gull', 'lap', 'chain_snap', 'iron_crash', 'timber_groan', 'timber_fall', 'line', 'thud', 'splash', 'chain_creak', 'timber_tick', 'anvil', 'quench', 'bellows', 'whet', 'brew'];
check(GROUPS.every((g) => (CL[g] || []).length >= 2) && (CL.pour || []).length >= 1, 'sixteen groups of two takes or more, and the pour: ' + GROUPS.map((g) => g + ' ' + (CL[g] || []).length).join(', '));
check(all.every((p) => size(p) > 300), 'every take listed is in sfx/foley/ (' + all.length + ')');
const total = all.reduce((a, p) => a + size(p), 0);
check(total < 700 * 1024, 'all of them ' + Math.round(total / 1024) + ' KB (under 700 KB, with Phase 211\'s forge and rope)');
check(fs.readdirSync(path.join(ROOT, 'sfx', 'foley')).every((f) => all.includes('sfx/foley/' + f)), 'nothing in sfx/foley/ that the table does not use');
{ const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'); const core = sw.slice(sw.indexOf('const CORE'), sw.indexOf('const MEDIA ='));
  check(all.every((p) => core.includes('"' + p + '"')), 'every take is in the offline cache\'s core set'); }
{ const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'sound209', 'sources.json'), 'utf8'));
  check(all.every((p) => src[p] && /^sfx\/x\//.test(src[p])), 'every take names its source, one of the CC0 packs (OpenGameArt, and BigSoundBank\'s rope and forge)');
  check(CL.line.every((p) => /bsb-rope/.test(src[p])), 'the grapnel\'s line is a rope now, creaking under load (the owner asked for a rope recording)');
  check(!Object.values(src).some((s) => /Hit|Death/.test(s) && /seagull/i.test(s)), 'the gulls are their calls, not their cries of pain');
  const assets = fs.readFileSync(path.join(ROOT, 'ASSETS.md'), 'utf8'), credits = fs.readFileSync(path.join(ROOT, 'CREDITS.md'), 'utf8');
  const packs = [...new Set(Object.values(src).map((s) => s.split('/')[3]))];
  check(/## Foley \(sfx\/foley\/\)/.test(assets) && packs.every((pk) => assets.includes(pk)), 'ASSETS.md lists every pack (' + packs.length + ')');
  check(/sfx\/foley\//.test(credits) && /Rango Mango/.test(credits), 'CREDITS.md thanks them'); }
{ const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), tags = [...html.matchAll(/<script src="js\/([^"?]+)/g)].map((m) => m[1]);
  check(tags.indexOf('foley209.js') > tags.indexOf('foley209-clips.js') && tags.indexOf('foley209-clips.js') > tags.indexOf('ambience208.js') && tags[tags.length - 1] === 'mast123.js', 'the scripts load after Phase 208\'s, and js/mast123.js stays last');
  const src = fs.readFileSync(path.join(ROOT, 'js', 'foley209.js'), 'utf8').replace(/\/\/.*$/gm, '');
  check(!/Math\.random/.test(src), 'js/foley209.js has its own random stream: no Math.random'); }
{ const c = fs.readFileSync(path.join(ROOT, 'js', 'cantabile17.js'), 'utf8'), r = fs.readFileSync(path.join(ROOT, 'js', 'rigging12.js'), 'utf8');
  check(/FOLEY209\.play\('gull'/.test(c) && /FOLEY209\.play\('lap'/.test(c), 'the harbour\'s gulls and its water play the recordings');
  const map = [["sfx.snap('chain'", 'a chain parts'], ["sfx.snap('timber'", 'timber groans'], ["sfx.crash('iron'", 'a crash of iron'], ["sfx.crash('timber'", 'timber falling'], ["sfx.splash(e)", 'a splash'], ["sfx.creak(k === 'chand' ? 'chain' : 'timber'", 'a chain creaks']];
  check(map.every(([call, cap]) => r.includes(call) && r.slice(r.indexOf(call), r.indexOf(call) + 200).includes(cap)), 'the rigging names what falls or parts, each with its caption: chain or timber, iron or timber');
  check(/sfx\.crash\('timber', \{ x: cx, y: cy \}\)/.test(r) && /sfx\.twang\(\);/.test(r), 'a scaffold is heard where it lands, and your own line where you stand');
  check(/FOLEY209\.warm\(WARM\)/.test(r), 'a map with rigging fetches its recordings before the first fall');
  const f = fs.readFileSync(path.join(ROOT, 'js', 'foley209.js'), 'utf8');
  check(/SPATIAL\.settings\.positional === false/.test(f), 'Positional sound: Off places nothing');
  check(/chain_creak/.test(r) && /timber_tick/.test(r) && /iron_crash/.test(r) && /timber_fall/.test(r) && /'line'/.test(r), 'and each plays its own group'); }
// only some calls in tune (the owner, 22 Dec)
{ const vm = require('vm'), AC = require(path.join(ROOT, 'js', 'ambience208-clips.js'));
  const box = { AMBIENCE208_CLIPS: AC, console, Math, Date, Set, Map, Float32Array, setTimeout: () => 0 }; box.window = box; vm.createContext(box);
  vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'ambience208.js'), 'utf8'), box);
  const A = box.AMBIENCE208, calls = AC.calls.map((c) => c.f), chirps = Object.keys(AC.tuned);
  const tc = calls.filter((p) => A.inTune(p)).length, tp = chirps.filter((p) => A.inTune(p)).length;
  check(tc === Math.ceil(calls.length / 4) && tp === Math.ceil(chirps.length / 4), 'only a few calls sing in tune, one in four: ' + tc + ' of ' + calls.length + ' calls and ' + tp + ' of ' + chirps.length + ' hedge chirps (the owner, 22 Dec: "fewer bird calls in tune")');
  check(calls.every((p) => A.inTune(p) === A.inTune(p)), 'and a given call always sounds the same'); }

(async () => {
  if (process.env.PREVIEW_URL) {
    const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
    const page = await (await browser.newContext()).newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    try {
      await page.goto(process.env.PREVIEW_URL + '/index.html?nosw=1');
      await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 180000 });
      const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
      await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
      for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
      await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 60000 });
      const r = await page.evaluate(async () => {
        const wait = (ms) => new Promise((res) => setTimeout(res, ms)), out = {};
        closeModal(); hide('#event'); Audio_.init(); await Audio_.ctx.resume();
        out.cold = FOLEY209.play('gull') === false;                 // not decoded: the caller's synth sounds
        let draws = 0; const rr = Math.random;
        // the harbour: its gulls and its water, by its own clock (draws counted only inside the play calls)
        loadMap('cantabile_harbour'); closeModal(); hide('#event'); G.state = 'play';
        for (let i = 0; i < 80 && !(FOLEY209.ready('gull') && FOLEY209.ready('lap')); i++) { FOLEY209.warm(['gull', 'lap']); await wait(250); }
        const p0 = FOLEY209.stats().played;
        for (let i = 0; i < 150; i++) { update(0.2); await wait(20); }
        out.harbour = FOLEY209.stats().played - p0;
        // every group plays once decoded, from a place
        let inP = false; const P0 = FOLEY209.play;
        Math.random = function () { if (inP) draws++; return rr(); };
        FOLEY209.play = function () { inP = true; try { return P0.apply(this, arguments); } finally { inP = false; } };
        out.groups = {};
        for (const g of Object.keys(FOLEY209.CLIPS)) {
          for (let i = 0; i < 60 && !FOLEY209.ready(g); i++) { FOLEY209.play(g); await wait(100); }
          out.groups[g] = FOLEY209.play(g, { at: { x: Engine.cam.x + 3, y: Engine.cam.y } });
        }
        // in the Reach timber rings (Vol II l.18); at the harbour it does not
        for (let i = 0; i < 80 && FOLEY209.stats().live > 0; i++) await wait(100);   // the groups above have ended
        const r0 = FOLEY209.stats().rung; FOLEY209.play('timber_fall'); out.harbourRung = FOLEY209.stats().rung - r0;
        loadMap('quarry'); closeModal(); hide('#event'); G.state = 'play';
        const r1 = FOLEY209.stats().rung; FOLEY209.play('timber_fall'); FOLEY209.play('chain_snap'); out.quarryRung = FOLEY209.stats().rung - r1; out.quarryRegion = WEATHER183.regionOf(G.mapId);
        // at most eight at once
        const d0 = FOLEY209.stats().dropped; for (let i = 0; i < 14; i++) FOLEY209.play('lap');
        out.live = FOLEY209.stats().live; out.dropped = FOLEY209.stats().dropped - d0;
        // a take that cannot be had is tried three times, then left: the synth stands, nothing is fetched again
        FOLEY209.CLIPS.nope = ['sfx/foley/no-such-take.mp3']; let fetches = 0; const of = window.fetch;
        window.fetch = function (u) { if (String(u).includes('no-such-take')) fetches++; return of.apply(this, arguments); };
        for (let i = 0; i < 200 && !FOLEY209.settled('nope'); i++) { FOLEY209.play('nope'); FOLEY209.warm(['nope']); await wait(100); if (i % 20 === 19) await wait(15500); }
        for (let i = 0; i < 20; i++) { FOLEY209.play('nope'); FOLEY209.warm(['nope']); }
        await wait(300); window.fetch = of; out.nopeFetches = fetches; out.nopePlays = FOLEY209.play('nope'); delete FOLEY209.CLIPS.nope;
        Math.random = rr; FOLEY209.play = P0; out.draws = draws;
        Audio_.toggleMute(); out.muted = FOLEY209.play('gull'); Audio_.toggleMute();
        out.stats = FOLEY209.stats();
        return out;
      });
      check(r.cold, 'before a group is decoded it answers no, and its caller\'s synth sounds as before');
      check(r.harbour > 0, 'Port Cantabile: its gulls and the water against the Mole play recordings (' + r.harbour + ' in 30 s of the harbour\'s clock)');
      check(Object.values(r.groups).every(Boolean), 'every group plays, from where it happens: ' + Object.keys(r.groups).filter((g) => !r.groups[g]).join(', '));
      check(r.quarryRung === 1 && r.harbourRung === 0, 'in the Reach (the quarry, ' + r.quarryRegion + ') falling timber rings, iron does not; at the harbour timber does not ring (' + r.quarryRung + ', ' + r.harbourRung + ')');
      check(r.live <= 8 && r.dropped > 0, 'at most eight takes at once (' + r.live + ' live, ' + r.dropped + ' held back)');
      check(r.nopeFetches === 3 && r.nopePlays === false, 'a take that cannot be had is fetched three times, then left to the synth (' + r.nopeFetches + ')');
      check(r.muted === false, 'muted, nothing plays');
      check(r.stats.failed === 3, 'every real take decodes (' + r.stats.decoded + '; the three failures are the missing one)');
      check(r.draws === 0, 'nothing draws from the game\'s random numbers (' + r.draws + ')');
      check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
    } finally { await browser.close(); }
  }
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
