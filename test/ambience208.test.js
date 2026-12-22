// test/ambience208.test.js — Phase 208: the background sounds, recorded. js/ambience208.js, js/ambience208-clips.js,
// sfx/amb/, and the hand-overs in js/spatial-audio.js (rain, wind) and js/cantabile17.js (the surf).
//   node test/ambience208.test.js                  (the files, the cache, the sources, and the rules of place and hour)
//   PREVIEW_URL=http://127.0.0.1:3908 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/ambience208.test.js
// Seams: AMBIENCE208_CLIPS and tools/sound208/sources.json (what ships, from where), sw.js (the core cache),
// AMBIENCE208.place / plan / birdRate / cricketLevel / tuneRate / K (what a place and an hour ask for), and in the
// game AMBIENCE208.tick / stats / drive, SPATIAL.layers.recorded, the AudioContext (what is made and what plays).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
const CL = require(path.join(ROOT, 'js', 'ambience208-clips.js'));
let passes = 0, fails = 0;
const check = (c, label) => { if (c) { passes++; console.log('PASS ' + label); } else { fails++; console.log('FAIL ' + label); } };

// --- the files (seam: AMBIENCE208_CLIPS, sfx/amb/) ---------------------------------------------------
const beds = Object.values(CL.beds).flat(), calls = CL.calls.map((c) => c.f), all = beds.concat(calls);
const size = (p) => { try { return fs.statSync(path.join(ROOT, p)).size; } catch (e) { return -1; } };
check(['wind', 'rain', 'river', 'sea', 'fire', 'crickets', 'woods', 'drip', 'deep'].every((b) => (CL.beds[b] || []).length >= 2), 'nine beds, each of two takes at least: wind, rain, river, sea, fire, crickets, a wood, the drip, the air under stone');
check(all.every((p) => size(p) > 500), 'every file listed is in sfx/amb/ (' + all.length + ' files)');
const total = all.reduce((a, p) => a + size(p), 0);
check(total < 1300 * 1024, 'all of them together ' + Math.round(total / 1024) + ' KB (under 1.3 MB, saved on the device with the install)');
check(fs.readdirSync(path.join(ROOT, 'sfx', 'amb')).every((f) => all.includes('sfx/amb/' + f)), 'nothing in sfx/amb/ that the table does not use');
check(CL.calls.length >= 16 && CL.calls.every((c) => c.hz > 1000 && c.hz < 8000 && c.s >= 0.12 && c.s <= 0.95), CL.calls.length + ' bird calls, each with its pitch (1 to 8 kHz) and length (0.12 to 0.95 s)');
check(Object.keys(CL.tuned).length >= 6 && Object.keys(CL.tuned).every((p) => p.startsWith('sfx/bird/') && size(p) > 0), 'Phase 207\'s hedge chirps carry their pitch too (' + Object.keys(CL.tuned).length + ')');
{ const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'); const core = sw.slice(sw.indexOf('const CORE'), sw.indexOf('const MEDIA ='));
  check(all.every((p) => core.includes('"' + p + '"')), 'every file is in the offline cache\'s core set (on the device from the install)'); }
{ const src = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'sound208', 'sources.json'), 'utf8'));
  check(all.every((p) => src[p]), 'every file names its source recording');
  check(Object.values(src).every((s) => /^sfx\/x\/world\//.test(s)), 'every source is one of the CC0 OpenGameArt packs (none of the owner\'s GDC, VADI or HorrorSound files)');
  const assets = fs.readFileSync(path.join(ROOT, 'ASSETS.md'), 'utf8'), credits = fs.readFileSync(path.join(ROOT, 'CREDITS.md'), 'utf8');
  const packs = [...new Set(Object.values(src).map((s) => s.split('/')[3]))];
  check(/## Background sounds \(sfx\/amb\/\)/.test(assets) && packs.every((pk) => assets.includes(pk)), 'ASSETS.md lists every pack (' + packs.length + ')');
  check(/sfx\/amb\//.test(credits) && /yorgen/.test(credits), 'CREDITS.md thanks them'); }
{ const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), tags = [...html.matchAll(/<script src="js\/([^"?]+)/g)].map((m) => m[1]);
  check(tags.indexOf('ambience208.js') > tags.indexOf('ambience208-clips.js') && tags.indexOf('ambience208-clips.js') > tags.indexOf('sound207.js') && tags[tags.length - 1] === 'mast123.js', 'the scripts load after Phase 207\'s, and js/mast123.js stays last'); }
{ const src = fs.readFileSync(path.join(ROOT, 'js', 'ambience208.js'), 'utf8').replace(/\/\/.*$/gm, '');
  check(!/Math\.random/.test(src), 'js/ambience208.js has its own random stream: no Math.random'); }

// --- place and hour (seam: AMBIENCE208.place / plan and its rules, outside the browser) -----------------
const box = { AMBIENCE208_CLIPS: CL, console, Math, Date, Set, Map, Float32Array, setTimeout: () => 0 };
box.window = box; vm.createContext(box);
vm.runInContext(fs.readFileSync(path.join(ROOT, 'js', 'ambience208.js'), 'utf8'), box);
const A = box.AMBIENCE208;
box.Audio_ = { ctx: { currentTime: 100 }, sfxBus: {}, muted: false };
box.SOULS91 = { noteOf: (id) => (/^(whispergrove|deepwoods|catacombs|mausoleum)/.test(id) ? 741 : /^cantabile/.test(id) ? 639 : /^p100_|^p114_/.test(id) ? 852 : 174) };
box.Weather = { state: 'clear', wind: 0.2 };
const map = (id, o) => Object.assign({ id, w: 30, h: 30, music: 'wild', outdoor: true, floorCells: {}, floorTextures: [] }, o);
const planAt = (id, m, hour, ents, L) => { box.G = { map: m, mapId: id, tod: hour / 24, ents: ents || [], state: 'play', flags: {} }; return A.plan(L || { x: 15, y: 15, dir: 0 }); };
{ const p = planAt('clearing', map('clearing'), 6);
  check(p.birds > 1 && p.tune === true, 'the Reach at dawn: the dawn chorus, sung in tune (' + p.birds + ' calls a second)');
  check(planAt('clearing', map('clearing'), 13).birds < p.birds && planAt('clearing', map('clearing'), 23).birds === 0, 'birds by the hour: fewer at noon, none at night');
  const n = planAt('clearing', map('clearing'), 23).beds;
  check(n.crickets && n.crickets.level > 0, 'a Harvestmonth night outdoors: crickets');
  check(!(planAt('clearing', map('clearing'), 12).beds.crickets && planAt('clearing', map('clearing'), 12).beds.crickets.level > 0), 'no crickets by day'); }
{ const p = planAt('oakhaven', map('oakhaven', { music: 'town' }), 23);
  check(!(p.beds.crickets && p.beds.crickets.level > 0), 'Oakhaven by night: no crickets of its own; its night is the hush-lamps\' (Book One, ch. 1)'); }
{ const p = planAt('whispergrove', map('whispergrove', { music: 'grove' }), 6);
  check(p.birds === 0 && p.beds.drip && p.beds.drip.level > 0, 'Whisper-Grove: no birds, and water dripping into its pools (Vol II l.349)');
  const w = planAt('deepwoods', map('deepwoods', { music: 'coda' }), 6);
  check(w.birds > 0 && w.tune === false && w.beds.woods, 'the Spectral Woods\' forest keeps its birds (Book One, ch. 21), not retuned: only the Reach sings in tune'); }
{ const ents = [{ kind: 'enemy', def: { name: 'Cacophony Hound' }, x: 20, y: 15, state: 'idle' }], far = [{ kind: 'enemy', def: { name: 'Cacophony Hound' }, x: 28, y: 15, state: 'idle' }], hunt = [{ kind: 'enemy', def: { name: 'Cacophony Hound' }, x: 28, y: 15, state: 'chase' }];
  check(planAt('clearing', map('clearing'), 6, ents).birds === 0 && planAt('clearing', map('clearing'), 6, hunt).birds === 0, 'birds go still before a hound: one within eight cells, or one on the hunt within twenty (night-hummer lore, Vol VIII l.1924)');
  check(planAt('clearing', map('clearing'), 6, far).birds > 0, 'a hound lying still thirteen cells off does not hush them');
  A.hushBirds(12); check(planAt('clearing', map('clearing'), 6).birds === 0, 'and after a bell ("every bird in the square stopped too", Book One, ch. 4)');
  box.Audio_.ctx.currentTime = 200; check(planAt('clearing', map('clearing'), 6).birds > 0, 'then they sing again'); }
{ const deep = planAt('catacombs', map('catacombs', { music: 'root', outdoor: false }), 12);
  check(deep.beds.deep && deep.beds.drip && deep.birds === 0 && !deep.beds.crickets, 'under stone: the still air and the drip, no birds and no crickets');
  const inn = planAt('tavern', map('tavern', { music: 'inside', outdoor: false }), 20, [{ sprite: 'hearth', x: 15, y: 7 }], { x: 13, y: 7, dir: 0 });
  check(Object.keys(inn.beds).some((k) => k.startsWith('fire@')) && inn.birds === 0, 'the Boar & Dulcimer: its hearth crackles, from where it is');
  box.Weather.state = 'storm';
  check(planAt('clearing', map('clearing'), 6).birds === 0, 'no birdsong in a storm'); box.Weather.state = 'clear'; }
{ const fc = {}; for (let y = 10; y < 14; y++) for (let x = 0; x < 30; x++) fc[y * 30 + x] = 't_water';
  const p = planAt('p20_downs', map('p20_downs', { floorCells: fc }), 12, [], { x: 15, y: 8, dir: 0 });
  check(Object.keys(p.beds).some((k) => k.startsWith('river@')), 'running water nearby: the river, from where it runs');
  const g = planAt('whispergrove', map('whispergrove', { music: 'grove', floorCells: fc }), 12, [], { x: 15, y: 8, dir: 0 });
  check(!Object.keys(g.beds).some((k) => k.startsWith('river@')), 'Whisper-Grove\'s pools lie still: no river there'); }
{ const v = planAt('p96_vigil', map('p96_vigil', { music: 'inside' }), 23), d = planAt('p96_vigil', map('p96_vigil', { music: 'inside' }), 6);
  check(!(v.beds.crickets && v.beds.crickets.level > 0) && d.birds === 0, 'the Dawning Heights (Sun-Peak Vigil, out in the snow): no crickets and no Reach birds');
  box.Audio_.ctx.currentTime = 300; A.drive('wind', 0.05, 18000);
  const r = planAt('p114_edge', map('p114_edge', { music: 'inside' }), 12), o = planAt('p20_downs', map('p20_downs'), 12);
  check(!r.beds.wind && o.beds.wind && o.beds.wind.level > 0, 'the Rift\'s wind makes no sound of its own (Vol VI l.109); the Downs\' does');
  const fc = {}; for (let x = 0; x < 30; x++) fc[300 + x] = 't_water';
  check(!Object.keys(planAt('p85_dryflume', map('p85_dryflume', { music: 'root', outdoor: false, floorCells: fc }), 12, [], { x: 15, y: 9, dir: 0 }).beds).some((k) => k.startsWith('river@')), 'water underground is still water: no river'); }
{ const t = A.tuneRate(2800, 1), f = 2800 * t;
  check(A.SCALE.some((s) => Math.abs(s - f) < 0.01), 'a call at 2800 Hz is retuned onto the Reach\'s scale (' + f.toFixed(1) + ' Hz, a pentatonic on 174)');
  check(Math.abs(A.K('rain', 5200) - 4.61) < 0.01 && A.K('rain', 650) < A.K('rain', 5200) && A.K('rain', 300) < A.K('rain', 650), 'a recording takes the synth\'s level through the same filter (K by the cut, measured)'); }

// --- in the game (seams: AMBIENCE208.tick / stats / drive, SPATIAL, the AudioContext) -------------------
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
        closeModal(); hide('#event');
        out.before = AMBIENCE208.stats().buffers === 0;
        Audio_.init(); const ctx = Audio_.ctx; await ctx.resume();
        // draws are counted only inside the ambience's own tick (the rest of the game draws as it always has)
        let draws = 0, inTick = false; const rr = Math.random; Math.random = function () { if (inTick) draws++; return rr(); };
        const tick = () => { inTick = true; try { AMBIENCE208.tick(0.26); } finally { inTick = false; } SPATIAL.tickLayers(0.25); };
        // a place's beds decode once, on the first visit: wait for them (up to 20 s), then listen for secs
        const run = async (id, hour, pos, secs, need) => {
          loadMap(id, pos); closeModal(); hide('#event'); G.state = 'play'; G.tod = hour / 24;
          for (let i = 0; i < 80; i++) { tick(); const st = AMBIENCE208.stats(); if ((need || []).every((n) => AMBIENCE208.ready(n)) && st.loading === 0) break; await wait(250); }
          for (let i = 0; i < secs * 4; i++) { tick(); await wait(250); }
          return AMBIENCE208.stats();
        };
        // a hearth: decoded, chained, from where it is
        out.tavern = await run('tavern', 20, { x: 13, y: 7 }, 4, ['fire']);
        // a fire take is 8 s: listen until the second has begun (up to 20 s), not for a fixed time that may hold only one
        { const fire = () => [...AMBIENCE208.voices.values()].find((x) => x.name === 'fire');
          for (let i = 0; i < 80 && !(fire() && fire().starts.length >= 3); i++) { tick(); await wait(250); }
          const v = fire(); out.chain = v ? v.starts.slice() : []; }
        out.dawn = await run('p20_downs', 6, null, 6, ['calls']);
        out.night = await run('clearing', 23, null, 3, ['crickets']);
        Weather.hold('rain');
        out.rain = await run('p20_downs', 12, null, 4, ['rain']); out.rec = Object.assign({}, SPATIAL.layers.recorded); out.rg = SPATIAL.nodes ? SPATIAL.nodes.rg.gain.value : null; out.rainLayer = SPATIAL.layers.rain;
        if (Weather.release) Weather.release(); else Weather.held = null;
        out.under = await run('catacombs', 12, null, 3, ['deep', 'drip']);
        out.grove = await run('whispergrove', 7, null, 3);
        out.harbour = await run('cantabile_harbour', 12, null, 4, ['sea']); out.sea = AMBIENCE208.stats().live.includes('sea');
        { const n0 = SPATIAL.stats.recordedThunder || 0; for (let i = 0; i < 40 && !SOUND207.ready('thunder'); i++) await wait(100); SPATIAL.rumble(1.2, 1); out.thunder = (SPATIAL.stats.recordedThunder || 0) - n0; }
        Audio_.toggleMute(); out.muted = await run('clearing', 23, null, 5); Audio_.toggleMute();
        // the cost of a tick, with a hearth, the rain and the wind running
        loadMap('tavern', { x: 13, y: 7 }); closeModal(); G.state = 'play';
        const t0 = performance.now(); for (let i = 0; i < 400; i++) tick(); out.tickUs = (performance.now() - t0) / 400 * 1000;
        // stale beds are let go
        for (const k of AMBIENCE208.want.keys()) AMBIENCE208.want.set(k, -1e6);
        const b0 = AMBIENCE208.stats().buffers; AMBIENCE208.dropStale(); out.dropped = [b0, AMBIENCE208.stats().buffers];
        out.draws = draws; Math.random = rr;
        return out;
      });
      check(r.before, 'nothing is fetched or decoded before the game\'s sound starts');
      check(r.tavern.live.some((k) => k.startsWith('fire@')) && r.tavern.failed === 0, 'the Boar & Dulcimer\'s hearth crackles (' + r.tavern.live.join(', ') + ')');
      const gaps = r.chain.slice(1).map((c, i) => c[0] - (r.chain[i][0] + r.chain[i][1]));
      check(r.chain.length >= 2 && gaps.every((g) => Math.abs(g + 0.6) < 0.05 || g < 0), 'a bed\'s takes chain end to end, each fading into the next (' + gaps.map((g) => g.toFixed(2)).join(', ') + ' s)');
      check(r.dawn.calls > 0 && r.dawn.tuned > 0, 'the Downs at dawn: bird calls (' + r.dawn.calls + '), retuned onto the Reach\'s note (' + r.dawn.tuned + ') ' + JSON.stringify(r.dawn.last));
      check(r.night.live.includes('crickets') && r.night.last.birds === 0, 'the clearing at night: crickets, and no birds');
      check(r.rec.rain === true && r.rg !== null && r.rg < 0.002 && r.rainLayer > 0, 'rain: the weather keeps its level and filter, and the recording carries it (the synth rain falls silent)');
      check(r.under.live.includes('deep') && r.under.live.includes('drip'), 'the catacombs: the still air and the drip');
      check(r.grove.last.birds === 0 && r.grove.live.includes('drip'), 'Whisper-Grove at seven in the morning: no birds, the pools\' drip');
      check(r.thunder === 1, 'thunder after a flash is the recorded clap and roll, duller with distance');
      check(r.sea, 'Port Cantabile: the recorded surf, at the level the harbour sets');
      check(r.muted.live.every((k) => !k) && r.muted.last.beds.length === 0, 'muted, nothing is asked for');
      check(r.tickUs < 300, 'a tick costs ' + r.tickUs.toFixed(0) + ' µs, four times a second');
      check(r.dropped[1] < r.dropped[0], 'beds no place has wanted for two minutes are let go (' + r.dropped[0] + ' buffers, then ' + r.dropped[1] + ')');
      check(r.draws === 0, 'nothing draws from the game\'s random numbers (' + r.draws + ' draws)');
      check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
    } finally { await browser.close(); }
  }
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
