// test/ear237.test.js — Phase 237: her left side gone until the next night (js/ear237.js, js/audio.js ears; Book One, l.6366, 6422).
//   PREVIEW_URL=http://127.0.0.1:3985 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/ear237.test.js
// Never starts a server. Seams: update(), the scenes' own modules, showEvent and msg (kept), the flags.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3985') + '/index.html?nosw=1';
let fails = 0, n = 0; const check = (c, l, x) => { n++; if (c) console.log('PASS ' + l); else { fails++; console.log('FAIL ' + l + (x === undefined ? '' : ' (' + JSON.stringify(x).slice(0, 600) + ')')); } };
{
  const S = src('js/ear237.js'); check(!/Math\.random|Date\.now|performance\.now/.test(S), 'no random number, and no wall clock');
}

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'warning' && /(hush|stop|ear|side)237|boar48|boots125|pair229|party/.test(m.text())) errors.push(m.text()); });
    await page.goto(URL_); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 300000 });
    await page.evaluate(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Silence Tester'); await page.locator('#c-next').click(); await page.locator('.classlist button').first().click(); await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0; for (const k of ['aegis', 'aegis_cloak']) if (!Engine.sprites[k]) Engine.addSprite(k, { w: 8, h: 16, data: new Uint32Array(128).fill(0xff8899aa) });
      window.__said = []; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); };
      window.__ev = []; showEvent = (t, b, c) => { __ev.push({ t, b, c: c || [] }); G.state = 'event'; };
      window.BASE = JSON.parse(JSON.stringify(G.flags));
      window.T = {
        fresh(o) { for (const k of Object.keys(G.flags)) delete G.flags[k]; Object.assign(G.flags, JSON.parse(JSON.stringify(BASE)), o || {}); G.party = null; G.dead = false; G.ledger = []; G.journal.length = 0; G.player.hp = G.player.hpMax = 400; __said.length = 0; __ev.length = 0; T.shut(); },
        shut() { closeModal(); hide('#event'); G.state = 'play'; G.keys = {}; G.vel.x = G.vel.y = 0; },
        run(s, f) { for (let i = 0; i < s * 30; i++) { if (G.state !== 'play') return i / 30; G.keys = {}; update(1 / 30); if (f && f(i / 30)) return i / 30; } return -1; },
        last() { return __ev[__ev.length - 1] || { t: '', b: '', c: [] }; }, pick(re) { const c = T.last().c.find((q) => re.test(q.t)); G.state = 'play'; if (c && c.f) c.f(); return !!c; }, heard(re) { return __said.some((t) => re.test(t)); },
        plain(t) { return String(t).replace(/<[^>]+>/g, ''); },
      };
    });
    const Q = (f, a) => page.evaluate(f, a);

    await Q(() => { window.NIGHT_ = (h, d) => { T.fresh({ part4: true, coda_done: true, lyra_voice: true, aegis_follow: true, cloak_given: true }); G.day = d || 18; G.tod = h / 24; loadMap('deepwoods', { x: 27.5, y: 36, dir: -Math.PI / 2 }); G.state = 'play'; for (const e of G.ents) if (e.kind === 'enemy') { e.hidden = true; } }; });
    let r = await Q(() => { NIGHT_(2); EAR237.lose(); const o = [EAR237.lost(), G.flags.p237_ear]; for (const h of [7, 12, 19.9]) { G.tod = h / 24; T.run(0.1); o.push(EAR237.lost()); } __said.length = 0; G.tod = 20.02 / 24; T.run(0.1); o.push(EAR237.lost(), G.flags.p237_ear, __said.some((t) => /The left side has come back/.test(t))); NIGHT_(21); EAR237.lose(); o.push(G.flags.p237_ear); return o; });
    check(r.join() === 'true,452,true,true,true,false,0,true,476', 'taken at two in the morning it comes back at eight the next evening, and it is said', r);
    r = await Q(() => { NIGHT_(2); EAR237.lose(); const s = JSON.parse(JSON.stringify(snapshotGame())); EAR237.give(true); restoreGame(s); const a = EAR237.lost(); const bad = [1e9, 'x', -4, NaN, 9999].map((v) => { G.flags.p237_ear = v; EAR237.validate(G.flags); return G.flags.p237_ear; }); NIGHT_(2); EAR237.lose(); G.day += 2; T.run(0.1); return [a, bad.join(), EAR237.lost()]; });
    check(r[0] && r[1] === '0,0,0,0,0' && !r[2], 'a save keeps it; an hour that is none is thrown away; two days on it is over', r);
    // what sounds on the left is marked, and written for those who asked for captions
    r = await Q(() => { NIGHT_(2); const c = Engine.cam, put = (dx) => { const e = hydrate({ kind: 'enemy', type: 'hound', x: c.x + dx, y: c.y - 0.5 }); G.ents.push(e); return e; }; ACCESS.setCaptions(true); const o = [], box = () => (document.getElementById('ac-captions') || { textContent: '' }).textContent;
      const L = put(-3), R = put(3); const go = (e) => { const n = EAR237.S.marks.length; SPATIAL.current = e; Audio_.sfx.hound(); SPATIAL.current = null; T.run(1.2); return EAR237.S.marks.length - n; };
      o.push(go(L)); EAR237.lose(); o.push(go(R)); o.push(go(L)); o.push(/Unheard, on your left: wrong notes, close by/.test(box())); c.dir = Math.PI / 2; T.run(3); o.push(go(L), go(R)); ACCESS.setCaptions(false); return o; });
    check(r[0] === 0 && r[1] === 0 && r[2] === 1 && r[3] === true, 'a hound on the left is marked and written, and one on the right is not; with both ears nothing is', r); check(r[4] === 0 && r[5] === 1, 'left is left of where you look', r);
    r = await Q(() => { NIGHT_(2); EAR237.lose(); const n = EAR237.S.marks.length, c = Engine.cam, e = hydrate({ kind: 'enemy', type: 'tongueless', x: c.x - 2, y: c.y }); G.ents.push(e); Audio_.sfx.enemy(e.def, 'alert'); return [EAR237.S.marks.length - n, !!e.def.faith]; }); check(r[1] ? r[0] === 0 : true, 'who makes no sound was not missed', r);
    r = await Q(() => { EAR237.setting(true); const a = localStorage.getItem(EAR237 && 'octave.ear237.v1'); renderAccessibilityMenu(); const b = document.getElementById('ac-ear237'), t = b && b.textContent; if (b) b.click(); const o = [a, t, b && b.textContent, EAR237.S.both]; closeModal(); G.state = 'play'; return o; }); check(r[0] === 'both' && r[1] === 'both sides' && r[2] === 'as she has it' && r[3] === false, 'Options, Accessibility: as she has it, or both sides', r);
    // the sound itself: what comes out of each ear (only where the page has sound)
    r = await Q(async () => {
      if (typeof OfflineAudioContext === 'undefined' || !(window.AudioContext || window.webkitAudioContext)) return null; try { Audio_.init(); } catch (e) { return null; } const c = Audio_.ctx; if (!c) return null; await c.resume().catch(() => {}); if (c.state !== 'running') return { state: c.state };
      const wait = (ms) => new Promise((q) => setTimeout(q, ms)); Audio_.ears(null); if (Audio_.music) Audio_.music.enabled = false;
      const o = {}; Audio_.ears('left'); await wait(900); const N = Audio_.earNodes; o.gl = N.l.gain.value; o.gr = N.r.gain.value; o.round = N.toR.gain.value;
      // a tone put all on the left, and measured in each ear
      const S = c.createChannelSplitter(2), al = c.createAnalyser(), ar = c.createAnalyser(); N.M.connect(S); S.connect(al, 0); S.connect(ar, 1); const rms = (a) => { const d = new Float32Array(a.fftSize); a.getFloatTimeDomainData(d); return Math.sqrt(d.reduce((s, v) => s + v * v, 0) / d.length); };
      const play = async (pan) => { const q = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner(); q.frequency.value = 440; g.gain.value = 0.5; p.pan.value = pan; q.connect(g); g.connect(p); p.connect(Audio_.master); q.start(); await wait(350); const v = [rms(al), rms(ar)]; q.stop(); await wait(120); return v; };
      o.left = await play(-1); o.right = await play(1); Audio_.ears(null); await wait(4200); o.back = await play(-1); o.gl2 = N.l.gain.value; return o; });
    if (!r || r.state) console.log('SKIP the page has no running sound ' + JSON.stringify(r)); else { check(r.gl < 0.001 && r.gr > 0.98 && Math.abs(r.round - 0.42) < 0.03, 'the left ear is given nothing at all', r); check(r.left[0] < 1e-4 && r.left[1] > 0.03 && r.left[1] < 0.6 * r.right[1] && r.right[0] < 1e-4, 'what sounds on the left comes round to the right, under half as loud; what is on the right is as it was', r); check(r.gl2 > 0.9 && r.back[0] > 0.1, 'and it comes back', r); }
    r = await Q(() => { NIGHT_(8); EAR237.lose(); const q = NPCS.lyra_dw.quest(G), a = q && q.text, b = (NPCS.lyra_dw.quest(G) || {}).text; return [a, b]; }); check(/brings her right ear round to you/.test(r[0]) && !/right ear/.test(r[1] || ''), 'Lyra brings her right ear round to you, once', r);
    check(errors.length === 0, 'no page error and no warning', errors.slice(0, 4));
  } finally { await browser.close(); }
  console.log(`${n - fails} passed, ${fails} failed`); process.exitCode = fails ? 1 : 0;
})();
