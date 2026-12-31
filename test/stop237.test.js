// test/stop237.test.js — Phase 237: the close of the office in Lyra's boots (js/stop237.js; Book One, l.6348 to 6382), and the buttons of a phone in a hero's boots.
//   PREVIEW_URL=http://127.0.0.1:3985 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/stop237.test.js
// Never starts a server. Seams: update(), the scenes' own modules, showEvent and msg (kept), the flags.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3985') + '/index.html?nosw=1';
let fails = 0, n = 0; const check = (c, l, x) => { n++; if (c) console.log('PASS ' + l); else { fails++; console.log('FAIL ' + l + (x === undefined ? '' : ' (' + JSON.stringify(x).slice(0, 600) + ')')); } };
// the book's words: each of these lines is in Book One, but for the game's own quoting of them
const BOOK = src('story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md').replace(/[*]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ');
{
  const S = src('js/stop237.js'), tx = S.slice(S.indexOf('const TX = {'), S.indexOf('// without the Aegis')), L = [...tx.matchAll(/S_\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
  const bad = L.filter((t) => !BOOK.includes(t)); check(L.length === 25 && !bad.length, 'every line of the close is the book\'s, word for word (' + L.length + ')', bad);
  for (const f of ['hush237', 'stop237', 'ear237']) check(!/Math\.random|Date\.now|performance\.now/.test(src('js/' + f + '.js')), f + ': no random number, and no wall clock');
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

    await Q(() => {
      window.RING_ = (o) => {
        T.fresh(Object.assign({ part4: true, lyra_voice: true, lyra_dw_met: true, kaelen_dw_done: true, tank_patched: false }, o)); G.day = 17; G.tod = 0.8; loadMap('deepwoods'); G.state = 'play'; for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true;
        ringPlan(G); Engine.cam.x = 27.5; Engine.cam.y = 26.5; ringEnter({}); T.pick(/./); Engine.cam.x = RING.bx; Engine.cam.y = RING.by; T.run(1); BOOTS125.input('song', true); T.run(80, () => STOP237.live()); BOOTS125.input('song', false);
      };
      // plays it as asked, and writes down what is so at the start of each beat
      window.PLAY_ = (act, max) => {
        const L = []; let k = ''; T.run(max || 220, () => { const b = STOP237.beat(); if (!b) return !G.flags.ring_fight; const q = (s) => { const e = G.ents.find((v) => v.m229ring && v.sprite === s); return e ? [e.x, e.y] : null; };
          if (b.k !== k) { k = b.k; const w = ringWearer(); L.push({ k, w: G.flags.ring_w, far: Math.hypot(w.x - RING.bx, w.y - RING.by), K: q('kaelen'), A: q('aegis'), ear: EAR237.lost() }); } act(b); }); return L;
      };
      window.WELL_ = (b) => { BOOTS125.input('song', !!b.sing); if (b.look && STOP237.S.t > 0.8) { const a = STOP237.target(), c = Engine.cam; c.dir = Math.atan2(a.y - c.y, a.x - c.x); } };
    });
    for (const aegis of [true, false]) {
      const N = aegis ? 'with the Aegis: ' : 'without it: ';
      const r = await Q((aegis) => { RING_({ aegis_follow: aegis }); __said.length = 0; const at = BOOTS125.S.beat, L = PLAY_(WELL_), f = G.flags, c1 = T.last(); T.pick(/./); const c2 = T.last(); T.pick(/./);
        return { at, L, done: f.coda_done, own: f.p237_ring, ear: f.p237_ear, said: __said.slice(), burst: T.plain(c1.b), after: T.plain(c2.b), boots: BOOTS125.active(), left: G.ents.filter((e) => e.m229ring).length, lost: EAR237.lost(), st: G.state }; }, aegis);
      const B = Object.fromEntries(r.L.map((q) => [q.k, q])), order = r.L.map((q) => q.k).join();
      check(r.at === 'close' && order === 'up1,room1,up2,room2,up3,room3,kael,held,cheek,half,hers,tick,last,look,open', N + 'the close is played in her boots, beat by beat', [r.at, order]);
      check(B.up1.far > 2.3 && B.up3.far > 2.3 && B.kael.far < 1.3, N + 'it stays outside the lamps for two entries, and comes over them at the third', [B.up1.far, B.up3.far, B.kael.far]);
      check(aegis ? !!B.cheek.A && !!B.cheek.K && Math.hypot(B.cheek.A[0] - B.cheek.K[0], B.cheek.A[1] - B.cheek.K[1]) < 0.7 : !B.cheek.A && !!B.cheek.K, N + (aegis ? 'Kaelen is held by the arm, six yards in' : 'Kaelen is down by himself, and no bronze is there'), B.cheek);
      check(B.cheek.K && B.open.K && Math.hypot(B.cheek.K[0] - B.open.K[0], B.cheek.K[1] - B.open.K[1]) < 0.05, N + 'and stays there, all through what it does to her');
      check(!B.held.ear && B.cheek.ear, N + 'her left side goes when it lays its hand on her cheek, and not before');
      check(r.said.includes('She sang the next word. Half of it came out of her mouth, and the other half came out of its.') && r.said.some((t) => /^and at the end of it/.test(t)) && r.said.includes(aegis ? 'The great hand opened.' : 'He got up.'), N + 'half of the word is its; the last line; she leaves the room and looks at him; ' + (aegis ? 'the hand opens' : 'he gets up'));
      check(r.said.filter((t) => /great hand opened/.test(t)).length === (aegis ? 1 : 0) && (aegis || !r.said.some((t) => /bronze/.test(t))), N + 'each thing is said once' + (aegis ? '' : ', and nothing of any bronze'));
      check(r.done && r.own === 1, N + 'then the blow, and it is remembered that she looked by your own hand', [r.done, r.own]);
      check(/^It came apart four feet in front of her/.test(r.burst) && !/two lines to the close/.test(r.burst), N + 'the card after begins where the playing stopped', r.burst.slice(0, 90));
      check(/She heard it once\. It had laid its hand on the left side of her face/.test(r.after) && !r.boots && !r.left && r.lost, N + 'she hears her name once; out of her boots nobody of it is left standing, and the left side is still gone', [r.boots, r.left, r.lost]);
    }
    {
      const r = await Q(() => { RING_({ aegis_follow: true }); const L = PLAY_(() => { BOOTS125.input('song', false); Engine.cam.dir = 1.2; }, 400); return [L.length, G.flags.coda_done, G.flags.p237_ring, G.dead]; });
      check(r[0] === 15 && r[1] && r[2] === 2 && !r[3], 'a player who does nothing at all is carried through it, and that is remembered too', r);
      const s = await Q(() => { RING_({ aegis_follow: true }); let at = 0; PLAY_((b) => { BOOTS125.input('song', !!b.sing); if (b.look) { const w = ringWearer(), c = Engine.cam; c.dir = Math.atan2(w.y - c.y, w.x - c.x); if (!at) at = STOP237.S.clock; if (STOP237.S.clock - at > 3) return; } if (b.k === 'open') at = -1; }, 100); return [STOP237.beat() && STOP237.beat().k, at]; });
      check(s[1] !== 0, 'looking at the thing in front of her is not looking at him', s);
      const t = await Q(() => { RING_({ aegis_follow: true }); const out = []; PLAY_((b) => { BOOTS125.input('song', true); if (b.k === 'room1' && STOP237.S.t > 5) out.push(b.k); }, 11); return [out.length > 0, STOP237.beat().k, STOP237.S.auto]; });
      check(t[0], 'while she goes on singing no room is left, and nothing comes', t);
    }
    // a save in the middle of it: the lamps again, and both ears
    {
      const r = await Q(() => { RING_({ aegis_follow: true }); PLAY_((b) => { WELL_(b); if (b.k === 'hers') G.state = 'event'; }, 200); G.state = 'play'; const lost = EAR237.lost(), s = JSON.parse(JSON.stringify(snapshotGame())); restoreGame(s); T.run(0.2); const f = G.flags; return [lost, f.ring_set, !!f.ring_fight, STOP237.live(), EAR237.lost(), BOOTS125.active(), G.ents.filter((e) => e.m229ring && !e.hidden).length]; });
      check(r[0] && r[1] && !r[2] && !r[3] && !r[4] && !r[5] && !r[6], 'saved in the middle: the lamps are set, the night has not been, and she has both her ears', r);
    }
    // the buttons of a phone and a pad reach a hero's boots
    {
      const r = await Q(() => { RING_({ aegis_follow: true }); const b = document.querySelector('#p131-sing') || document.querySelector('#t-song'), u = document.querySelector('#t-use'), ev = (el, t) => el.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 7, pointerType: 'touch' })); const o = [!!b, !!u];
        ev(b, 'pointerdown'); o.push(BOOTS125.S.input.song); ev(b, 'pointerup'); o.push(BOOTS125.S.input.song); ev(u, 'pointerdown'); o.push(BOOTS125.S.input.use); ev(u, 'pointerup'); o.push(BOOTS125.S.input.use, G.state);
        const real = navigator.getGamepads, B = Array.from({ length: 16 }, () => ({ pressed: false })); Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: () => [{ connected: true, buttons: B, axes: [0, 0, 0, 0] }] }); B[2].pressed = true; HOLD237.pads(); o.push(BOOTS125.S.input.song); B[2].pressed = false; HOLD237.pads(); o.push(BOOTS125.S.input.song); Object.defineProperty(navigator, 'getGamepads', { configurable: true, value: real }); return o; });
      check(r.join() === 'true,true,true,false,true,false,play,true,false', 'Sing and Use on a phone, and on a pad, hold her note down and let it go', r);
    }
    check(errors.length === 0, 'no page error and no warning', errors.slice(0, 4));
  } finally { await browser.close(); }
  console.log(`${n - fails} passed, ${fails} failed`); process.exitCode = fails ? 1 : 0;
})();
