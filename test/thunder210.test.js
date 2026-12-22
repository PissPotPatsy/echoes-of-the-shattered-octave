// test/thunder210.test.js — Phase 210: proper thunder and lightning (js/thunder210.js, js/thunder210-clips.js,
// sfx/storm/, and its hooks in js/weather.js, js/spatial-audio.js and js/light21.js).
//   node test/thunder210.test.js
//   PREVIEW_URL=http://127.0.0.1:3908 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/thunder210.test.js
// Seams: THUNDER210.make (a bolt from its number), strike / flash / channel / skyGL / stats (what the sky, the renderers
// and the ear get), Weather's flash (Engine.wx), the classic view's frame, R3D's sky, SPATIAL's own thunder log.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const ROOT = path.join(__dirname, '..');
let passes = 0, fails = 0;
const check = (c, label) => { if (c) { passes++; console.log('PASS ' + label); } else { fails++; console.log('FAIL ' + label); } };
const CL = require(path.join(ROOT, 'js', 'thunder210-clips.js'));
const src = fs.readFileSync(path.join(ROOT, 'js', 'thunder210.js'), 'utf8');

// the module in a box: a bolt from its number alone
const timers = [];
const box = { THUNDER210_CLIPS: CL, GFX: { FX: [] }, console, Math, Date, Set, Map, Float32Array, Promise, setTimeout: (f, ms) => { timers.push(ms); return 0; } };
box.window = box; vm.createContext(box); vm.runInContext(src, box);
const T = box.THUNDER210;
{
  const a = T.make(7), b = T.make(7), c = T.make(8);
  check(JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(a) !== JSON.stringify(c), 'a flash is the same flash for the same number, another for another');
  const all = Array.from({ length: 2000 }, (_, i) => T.make(i + 1));
  const cg = all.filter((x) => x.kind === 'cg'), ic = all.filter((x) => x.kind === 'ic');
  const icShare = ic.length / all.length, close = cg.filter((x) => x.close).length / cg.length;
  check(icShare > 0.48 && icShare < 0.62, '(Phase 212) most flashes stay in the cloud, as in a real storm (' + (icShare * 100).toFixed(1) + '% in the cloud)');
  const ds = all.map((x) => x.d);
  check(Math.min(...ds) >= 0.3 && Math.max(...ds) <= 5, 'every flash is 0.3 to 5 km off (' + Math.min(...ds).toFixed(2) + ' to ' + Math.max(...ds).toFixed(2) + ')');
  check(close > 0.1 && close < 0.18, 'about one ground strike in seven is close, within 0.7 km (' + (close * 100).toFixed(1) + '%)');
  check(cg.every((x) => x.segs.length <= 48 && x.segs.length >= x.main + 2 && x.main >= 28 && x.strokes.length >= 1 && x.strokes.length <= 4), 'a ground strike: a channel of thirty legs and its branches (at most 48 segments), and one to four strokes');
  check(cg.every((x) => x.strokes[0][0] >= T.LEADER - 1e-9), 'its first stroke comes once the leader has found the ground (' + T.LEADER + ' s)');
  check(cg.every((x) => x.segs.filter((s) => s[6]).every((s, i, A) => i === 0 || (Math.abs(s[0] - A[i - 1][2]) < 1e-9 && Math.abs(s[1] - A[i - 1][3]) < 1e-9))), 'the channel is one unbroken line from the cloud to the ground');
  check(cg.every((x) => { const m = x.segs.filter((s) => s[6]); return m[m.length - 1][3] < 1e-6 && m[0][1] > 0; }), 'it comes down from the cloud and reaches the ground');
  check(ic.every((x) => x.strokes.length >= 3 && x.segs.every((s) => s[1] > 0.05 && s[3] > 0.05) && x.far > x.d && Math.abs(x.far - Math.hypot(x.d, 2.5)) < 1e-9), 'a cloud flash ripples three to seven times, any channel it shows crawls along the cloud, and its thunder comes from 2.5 km up');
  check(ic.some((x) => x.segs.length) && ic.some((x) => !x.segs.length), 'some cloud flashes show a crawling channel, most none');
  const sorted = cg.slice().sort((p, q) => p.d - q.d);
  check(sorted.every((x, i) => i === 0 || x.B <= sorted[i - 1].B + 1e-9) && sorted[0].B > 0.95 && sorted[sorted.length - 1].B < 0.45, 'the nearer the strike, the brighter the flash (' + sorted[0].B.toFixed(2) + ' near, ' + sorted[sorted.length - 1].B.toFixed(2) + ' far)');
  check(cg.every((x) => x.wide >= 1 && (x.d >= 0.9 || x.wide > 1) && (x.d < 0.9 || x.wide === 1)) && ic.every((x) => x.wide === 1), 'a channel within 900 m is drawn wider');
  check(T.kindOf(0.5) === 'near' && T.kindOf(1.5) === 'mid' && T.kindOf(3) === 'far', 'the thunder is chosen by the distance: near, mid, far');
  // the closer, the louder; the bass more the closer
  const ks = [0.3, 0.5, 1, 2, 3, 5].map(T.loudAt), bs = [0.3, 1, 3, 5].map(T.bassDb);
  check(ks.every((k, i) => i === 0 || k < ks[i - 1]) && ks[0] / ks[5] > 8, '(the owner) the closer the thunder, the louder: ' + ks.map((k) => k.toFixed(2)).join(', ') + ' at 0.3, 0.5, 1, 2, 3 and 5 km (' + (20 * Math.log10(ks[0] / ks[5])).toFixed(1) + ' dB from nearest to farthest)');
  check(bs.every((k, i) => i === 0 || k <= bs[i - 1]) && bs[0] >= 10 && bs[3] >= 5, '(the owner) bass under the boom: a shelf under 120 Hz of ' + bs.map((k) => '+' + k.toFixed(1)).join(', ') + ' dB at 0.3, 1, 3 and 5 km');
  // the leader, then the strokes: the branches lit by the first stroke only
  const g = cg.find((x) => x.strokes.length >= 2 && x.segs.some((s) => !s[6]));
  const lead = g.segs.map((sg) => T.segWeight(g, sg, T.LEADER * 0.5)), first = g.segs.map((sg) => T.segWeight(g, sg, g.strokes[0][0] + 0.01)), second = g.segs.map((sg) => T.segWeight(g, sg, g.strokes[1][0] + 0.01));
  const mainIdx = g.segs.map((s, i) => (s[6] ? i : -1)).filter((i) => i >= 0), brIdx = g.segs.map((s, i) => (s[6] ? -1 : i)).filter((i) => i >= 0);
  check(lead[mainIdx[0]] > 0 && lead[mainIdx[mainIdx.length - 1]] === 0, 'halfway through the leader, the top of the channel shows and its foot does not yet');
  check(brIdx.every((i) => first[i] > 0.1) && brIdx.every((i) => second[i] < first[i] * 0.2) && mainIdx.every((i) => second[i] === first[i]), 'the first stroke lights the branches; the later strokes come down the main channel alone');
}
{
  // the thunder comes at the speed of sound, 3 s a kilometre; the flash follows the strokes
  let n0 = 1; while (T.make(n0).kind !== 'cg') n0++;
  timers.length = 0; T.strike(n0); const b = T.bolt();
  check(timers.length === 1 && Math.abs(timers[0] / 1000 - b.d / 0.343) < 0.01, 'a ground strike\'s thunder is sent ' + (timers[0] / 1000).toFixed(2) + ' s after it, ' + b.d.toFixed(2) + ' km off (the speed of sound)');
  const fl = T.flash(); T.tick(b.strokes[0][0] + 0.005); const f0 = T.flash(); T.tick(0.12); const f1 = T.flash(); T.tick(2); const f2 = T.flash();
  check(fl < 0.1 && f0 > 0.5 && f1 < f0 && f2 === 0 && T.bolt() === null, 'the leader flickers faintly, the stroke flashes, and it is gone in two seconds (' + [fl, f0, f1].map((v) => v.toFixed(2)).join(', ') + ', ' + f2 + ')');
  let n1 = 1; while (T.make(n1).kind !== 'ic') n1++;
  timers.length = 0; T.strike(n1); const c = T.bolt();
  check(Math.abs(timers[0] / 1000 - c.far / 0.343) < 0.01 && T.cloudGlow() >= 0 && c.kind === 'ic', 'a cloud flash\'s thunder comes from up in the cloud (' + (timers[0] / 1000).toFixed(1) + ' s)');
  T.tick(0.01); check(T.cloudGlow() > 0.05, 'and the cloud is lit round it (' + T.cloudGlow().toFixed(2) + ')');
  // the afterimage of a close strike
  let n2 = 1; while (!(T.make(n2).kind === 'cg' && T.make(n2).d < 0.8)) n2++;
  T.tick(5); T.strike(n2); T.tick(1.2); const ai = T.afterimage();
  box.GFX.reduceMotion = true; const aiRM = T.afterimage(); box.GFX.reduceMotion = false;
  box.GFX.noFlash = true; const aiNF = T.afterimage(); box.GFX.noFlash = false;
  check(ai > 0.05 && aiRM === 0 && aiNF === 0, 'a close strike leaves the eye its afterimage for a moment (' + ai.toFixed(2) + '); not with Reduce motion or No flashes');
  T.tick(5); T.strike(n0); T.tick(1.5); check(T.afterimage() === 0, 'a farther one leaves none');
  box.GFX.noFlash = true; T.tick(5); T.strike(n0); T.tick(0.01); const nf = T.channel(); T.tick(0.04); const nf2 = T.channel(); box.GFX.noFlash = false;
  check(nf > 0 && nf <= 0.42 && nf === nf2, 'No flashes: the bolt is faint and steady, without its strokes (' + nf + ')');
  box.GFX.bolts210 = false; check(T.flash() === null && T.channel() === 0, 'switched off (the Original preset): no bolt, and the old flash'); box.GFX.bolts210 = true;
}
check(!/Math\.random/.test(src.replace(/\/\/.*$/gm, '')), 'js/thunder210.js has its own numbers: no Math.random');
{
  const w = fs.readFileSync(path.join(ROOT, 'js', 'weather.js'), 'utf8'), sa = fs.readFileSync(path.join(ROOT, 'js', 'spatial-audio.js'), 'utf8'), l = fs.readFileSync(path.join(ROOT, 'js', 'light21.js'), 'utf8');
  check((w.match(/strike\(n, m\.thunderDelay\(n\)\)|strike\(100000 \+ \(\+\+oldBoltN\), od\)/g) || []).length === 2, 'both of the storm\'s lightning paths strike through js/thunder210.js');
  check(/THUNDER210\.live\(\)\) return;/.test(sa), 'js/spatial-audio.js leaves a bolt\'s thunder to it');
  check(/!\(typeof GFX !== 'undefined' && GFX\.noFlash\)\) \{ ctx\.fillStyle = `rgba\(226,232,255/.test(w), 'the 2D overlay\'s flash obeys No flashes (it did not before)');
  check(/uniform vec4 uL21Bolt\[48\]/.test(l) && /boltBind\(gl, u, F\)/.test(l), 'the 3D view\'s sky shader draws the bolt');
}
{
  const files = Object.values(CL).flat(), size = (p) => { try { return fs.statSync(path.join(ROOT, p)).size; } catch (e) { return -1; } };
  check(CL.near.length >= 1 && CL.mid.length >= 2 && CL.far.length >= 3 && files.every((p) => size(p) > 1000), 'thunder near, mid and far: ' + files.length + ' takes in sfx/storm/');
  const tot = files.reduce((a, p) => a + size(p), 0);
  check(tot < 450 * 1024, 'all of them ' + Math.round(tot / 1024) + ' KB');
  const sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8'), core = sw.slice(sw.indexOf('const CORE'), sw.indexOf('const MEDIA ='));
  check(files.every((p) => core.includes('"' + p + '"')), 'every take is in the offline cache\'s core set');
  const s2 = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools', 'sound210', 'sources.json'), 'utf8'));
  check(files.every((p) => s2[p]) && !Object.values(s2).some((v) => /siren/.test(v) && /@ (7[2-9]|8\d)\./.test(v)), 'every take names its source (and none is the siren)');
  const assets = fs.readFileSync(path.join(ROOT, 'ASSETS.md'), 'utf8'), credits = fs.readFileSync(path.join(ROOT, 'CREDITS.md'), 'utf8');
  check(/## Thunder \(sfx\/storm\/\)/.test(assets) && /sfx\/storm\//.test(credits), 'ASSETS.md and CREDITS.md list them');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), tags = [...html.matchAll(/<script src="js\/([^"?]+)/g)].map((m) => m[1]);
  check(tags.indexOf('thunder210.js') > tags.indexOf('thunder210-clips.js') && tags.indexOf('thunder210-clips.js') > tags.indexOf('light21.js') && tags[tags.length - 1] === 'mast123.js', 'the scripts load after the renderers, and js/mast123.js stays last');
}

(async () => {
  if (process.env.PREVIEW_URL) {
    const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
    try {
      await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
      await page.goto(process.env.PREVIEW_URL + '/index.html?nosw=1');
      await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 180000 });
      const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
      await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
      for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
      await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 60000 });
      const r = await page.evaluate(async () => {
        const wait = (ms) => new Promise((res) => setTimeout(res, ms)), out = {};
        window.requestAnimationFrame = () => 0;
        closeModal(); hide('#event'); Audio_.init(); await Audio_.ctx.resume();
        PRESETS.apply('cinematic');
        const at = (view, n) => {
          R3D.setMode(view, { noSave: true });
          G.state = 'paused'; G.day = 2; G.tod = 22 / 24; loadMap('clearing'); G.fadeT = 0; closeModal(); hide('#event');
          Weather.hold('storm'); G.state = 'play';
          for (let i = 0; i < 20; i++) { G.keys = {}; update(0.05); G.tod = 22 / 24; }
          const b = THUNDER210.make(n); Engine.cam.dir = b.az; Engine.cam.pitch = 0; try { R3D.camera.setAngle(0.18); } catch (e) { /* classic */ }
          return b;
        };
        // the thunder's own sends (not the old sfx.thunder, not js/spatial-audio.js's flash thunder)
        let old = 0; const oth = Audio_.sfx.thunder; Audio_.sfx.thunder = function () { old++; return oth.apply(this, arguments); };
        const sa0 = SPATIAL.stats.thunders.length;
        // the classic view: the bolt on sky pixels, the flash in the renderer
        at('off', 2);
        // a draw counts if js/thunder210.js is anywhere on the stack (the frame itself draws for its rain, as it always has)
        let draws = 0; const rr = Math.random; Math.random = function () { if (/thunder210/.test(new Error().stack || '')) draws++; return rr(); };
        const st0 = THUNDER210.stats().strikes;
        THUNDER210.force(2, 0.12); Weather.apply(); render();
        Math.random = rr; out.draws = draws;
        out.classicPx = THUNDER210.stats().drawn; out.wxFlash = THUNDER210.stats().wx; out.flash = THUNDER210.flash();
        // looking away, nothing is drawn
        Engine.cam.dir += Math.PI; render(); out.awayPx = THUNDER210.stats().drawn; Engine.cam.dir -= Math.PI;
        // No flashes: the renderer gets no flash, the bolt is faint
        GFX.noFlash = true; THUNDER210.force(2, 0.12); Weather.apply(); render(); out.nfWx = THUNDER210.stats().wx; out.nfCh = THUNDER210.channel(); GFX.noFlash = false;
        // the 3D view: the sky shader takes the bolt
        at('on', 2); const d3 = THUNDER210.stats().drawn3d; THUNDER210.force(2, 0.12); Weather.apply(); render(); render();
        out.r3d = R3D.active ? R3D.active() : null; out.drawn3d = THUNDER210.stats().drawn3d - d3;
        const g = THUNDER210.skyGL({ map: G.map }); out.gl = g ? { n: g.n, a: +g.a.toFixed(2) } : null;
        // the thunder: a close ground strike (n 60, 0.38 km): the crack and boom, about 1.1 s on, from where it fell, the bass
        // thump under it, the ground shaking a little and the birds going quiet
        for (let i = 0; i < 80 && THUNDER210.stats().buffers < 7; i++) { THUNDER210.warm(); await wait(250); }
        await wait(5500);   // the thunders of the bolts drawn above have all come in
        const s0 = THUNDER210.stats();
        const b = THUNDER210.make(60); out.closeD = b.d; const fs0 = FEEL.state.shake; FEEL.state.shake = 0;
        Engine.cam.dir = b.az; out.panAhead = THUNDER210.panOf(b.az); Engine.cam.dir = b.az + Math.PI / 2; out.panLeft = THUNDER210.panOf(b.az);
        THUNDER210.strike(60);
        await wait(b.d / 0.343 * 1000 * 0.5); const mid = THUNDER210.stats();
        await wait(b.d / 0.343 * 1000 * 0.5 + 600); const s1 = THUNDER210.stats();
        out.early = mid.thunders - s0.thunders; out.came = s1.thunders - s0.thunders; out.recorded = s1.recorded - s0.recorded; out.cracks = s1.cracks - s0.cracks; out.kind = s1.last && s1.last.take; out.booms = s1.booms - s0.booms; out.hush = s1.hushes - s0.hushes; out.shakes = s1.shakes - s0.shakes; out.last = s1.last;
        out.strikes = s1.strikes - st0; out.old = old; out.spatial = SPATIAL.stats.thunders.length - sa0;
        // a storm as it comes: the weather's own strokes strike, and only this module answers
        // rendered offline (the whole chain: takes, crack, bass, the limiter and the ceiling): never past full scale, and a
        // close strike much louder than a far one
        const render1 = async (n) => {
          const b = THUNDER210.make(n), oc = new OfflineAudioContext(2, 48000 * 6, 48000);
          const dc = Object.getOwnPropertyDescriptor(Audio_, 'ctx'), dsb = Object.getOwnPropertyDescriptor(Audio_, 'sfxBus');
          Object.defineProperty(Audio_, 'ctx', { get: () => oc, configurable: true }); Object.defineProperty(Audio_, 'sfxBus', { get: () => oc.destination, configurable: true });
          try { THUNDER210.strike(n); await wait(b.far / 0.343 * 1000 + 300); } finally { Object.defineProperty(Audio_, 'ctx', dc); Object.defineProperty(Audio_, 'sfxBus', dsb); }
          const buf = await oc.startRendering(), L = buf.getChannelData(0), R = buf.getChannelData(1);
          let pk = 0, acc = 0, best = 0; const W = 4800;
          for (let i = 0; i < L.length; i++) { pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i])); const m = (L[i] + R[i]) / 2; acc += m * m; if (i >= W) { const o = (L[i - W] + R[i - W]) / 2; acc -= o * o; } if (acc > best) best = acc; }
          return { pk, loud: 10 * Math.log10(best / W + 1e-12) };
        };
        await wait(1500); out.near = await render1(60); out.far = await render1(6);   // (no other thunder pending: the weather is held)
        Weather.release(); let h0 = null;
        if (typeof WEATHER183 !== 'undefined' && WEATHER183.on && WEATHER183.on()) { h0 = WEATHER183.here; WEATHER183.here = function () { return Object.assign({}, h0.apply(this, arguments), { draw: 'storm' }); }; }
        else Weather.set('storm', 6);
        const k0 = THUNDER210.stats().strikes; for (let i = 0; i < 600; i++) { G.keys = {}; update(0.05); G.tod = 22 / 24; }
        if (h0) WEATHER183.here = h0;
        out.stormStrikes = THUNDER210.stats().strikes - k0; out.old2 = old; out.spatial2 = SPATIAL.stats.thunders.length - sa0;
        // Weather sound Off: the original thunder, not this one
        SPATIAL.settings.weather = 0; out.offMine = THUNDER210.strike(41); SPATIAL.settings.weather = 2;
        // the Original preset: the old flash
        PRESETS.apply('original'); out.origFlash = THUNDER210.flash(); PRESETS.apply('cinematic');
        Audio_.sfx.thunder = oth; out.buffers = THUNDER210.stats().buffers;
        return out;
      });
      check(r.classicPx > 200 && r.wxFlash > 0.4 && Math.abs(r.wxFlash - r.flash) < 1e-6, 'the classic view: the bolt drawn on the sky (' + r.classicPx + ' px), and the renderer flashes with its strokes (' + r.wxFlash.toFixed(2) + ')');
      check(r.awayPx === 0, 'looking away from it, nothing is drawn');
      check(r.draws === 0, 'a bolt, its flash and its drawing take nothing from the game\'s random numbers (' + r.draws + ')');
      check(r.nfWx === 0 && r.nfCh > 0 && r.nfCh <= 0.42, 'No flashes: no flash, a faint steady bolt');
      check(r.r3d === true && r.drawn3d > 0 && r.gl && r.gl.n >= 20, 'the 3D view: the sky shader is given the bolt (' + JSON.stringify(r.gl) + ')');
      check(r.closeD < 0.4 && r.early === 0 && r.came === 1 && r.kind === 'near', 'a close strike ' + (r.closeD || 0).toFixed(2) + ' km off: its thunder comes after ' + ((r.closeD || 0) / 0.343).toFixed(2) + ' s, not before, and is the near one');
      check(r.recorded === 1 && r.cracks === 1, 'it is the recording, with the crack of a close strike (' + r.buffers + ' takes decoded)');
      check(r.booms === 1 && r.last.bassDb > 10 && r.last.gain > 1.8, '(the owner) bass under the boom: a thump under it and +' + r.last.bassDb.toFixed(1) + ' dB under 120 Hz; and loud, ' + r.last.gain.toFixed(2) + ' on the bus at Normal');
      check(r.hush === 1 && r.shakes === 1, 'the world reacts: the ground shakes a little underfoot, and the birds go quiet');
      check(Math.abs(r.panAhead) < 0.05 && r.panLeft < -0.7, 'it comes from where it fell: ahead in the middle, on your left when it is on your left');
      check(r.stormStrikes >= 1 && r.old2 === 0 && r.spatial2 === 0, 'in a storm (30 s) the weather\'s strokes strike (' + r.stormStrikes + '), and there is one thunder for each: no old thunder, none of js/spatial-audio.js\'s own');
      check(r.near.pk < 0.97 && r.far.pk < 0.97, 'rendered whole, the loudest close strike stays under full scale (peak ' + r.near.pk.toFixed(2) + ')');
      check(r.near.loud - r.far.loud > 10, '(the owner) rendered whole, a strike 0.38 km off is ' + (r.near.loud - r.far.loud).toFixed(1) + ' dB louder than one 3.75 km off (loudest 100 ms)');
      check(r.offMine === false, 'Weather sound Off: the thunder is left to the original, as the rain is');
      check(r.origFlash === null, 'the Original preset: no bolt, the old flash');
      check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 2).join(' | ') : ''));
    } finally { await browser.close(); }
  }
  console.log(`${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
