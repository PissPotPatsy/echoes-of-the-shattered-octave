// test/hush237.test.js — Phase 237: the silence at the Boar after the hounds (js/hush237.js; Book One, l.1624 to 1646).
//   PREVIEW_URL=http://127.0.0.1:3985 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/hush237.test.js
// Never starts a server. Seams: update(), the scenes' own modules, showEvent and msg (kept), the flags.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3985') + '/index.html?nosw=1';
let fails = 0, n = 0; const check = (c, l, x) => { n++; if (c) console.log('PASS ' + l); else { fails++; console.log('FAIL ' + l + (x === undefined ? '' : ' (' + JSON.stringify(x).slice(0, 600) + ')')); } };
{
  const S = src('js/hush237.js'); check(!/Math\.random|Date\.now/.test(S), 'no random number in it');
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

    await Q(() => { window.BOAR_ = (how) => { T.fresh({}); G.day = 2; G.tod = 20.01 / 24; loadMap('tavern'); G.state = 'play'; T.run(0.3); T.pick(/children/); T.run(25, () => BOAR48.stage() === 3); T.run(15, () => BOAR48.stage() === 4); T.pick(how || /shout/); }; });
    let r = await Q(() => { BOAR_(/Keep still/); const card = T.last(), b = T.pick(/Listen/); T.run(1.2); const lamp = G.ents.find((e) => e.sprite === 'lamp'), K = G.ents.find((e) => e._p48 === 'kaelen'), P0 = G.ents.filter((e) => e.kind === 'npc').map((e) => [e.x, e.y]);
      const o = { b, st: BOAR48.stage(), f: G.flags.p237_hush, still: Audio_.stilled, lamp: lamp && lamp.glow, coals: G.ents.filter((e) => e.sprite === 'h237_coals').length, man: G.ents.filter((e) => e._h237).length, froz: HUSH237.frozen(), lit: typeof PEOPLE229 !== 'undefined' ? PEOPLE229.lit(K) : 0, dark: HUSH237.S.k };
      const c = Engine.cam, x0 = c.x; for (let i = 0; i < 30; i++) { c.x += 0.1; update(1 / 30); } o.walked = c.x - x0; c.x = x0; HUSH237.S.cam = null; o.noise = G.noise; T.run(6); o.pinned = G.ents.filter((e) => e.kind === 'npc').every((e, i) => !P0[i] || Math.hypot(e.x - P0[i][0], e.y - P0[i][1]) < 1e-6);
      transfer({ map: 'oakhaven', x: 5, y: 5 }); o.door = G.mapId; attack('thrust'); return o; });
    check(r.b && r.st === 4 && r.f === 1 && r.still && r.dark > 0.9, 'after the last hound: no sound of any kind, and dark', r);
    check(r.lamp === 0 && r.coals === 1 && r.lit < 0.1, 'the lamps are out, the hearth is a red line, and the glass arm is dark', r);
    check(r.man === 1 && r.froz && r.pinned, 'the old man is on his settle, and everybody is where they stopped', r);
    check(r.walked < 1.3 && r.noise === 0 && r.door === 'tavern', 'you walk slowly, make no noise, and the door is barred', r);
    r = await Q(() => { T.run(70); return { said: __said.slice(), t: T.last(), st: BOAR48.stage(), f: G.flags.p237_hush, say: G.flags.p237_say, coals: G.ents.filter((e) => e.sprite === 'h237_coals').length, lamp: (G.ents.find((e) => e.sprite === 'lamp') || {}).glow, still: Audio_.stilled, j: G.journal.map((q) => q.text).join('\n') }; });
    const at = (re) => r.said.findIndex((t) => re.test(t));
    check(at(/red inch of coals/) >= 0 && at(/about five breaths/) > at(/red inch of coals/) && at(/no more light in it than a bottle/) > at(/five breaths/) && at(/sleeve is lying flat/) > at(/bottle/) && at(/hoping that you will be the one to speak/) > at(/lying flat/) && at(/^Say something\.$/) > at(/one to speak/), 'the book\'s lines come in the book\'s order');
    check(at(/slaps down on wood/) > at(/^Say something/) && at(/wood squeals/) > at(/slaps down/) && at(/It has three fingers\. He counts them twice/) > at(/wood squeals/), 'you wait, and Hetty does it, and he has three fingers');
    check(r.f === 3 && r.st === 5 && /still laced/.test(r.t.b) && !/Nobody speaks for a long time/.test(r.t.b) && r.coals === 0 && r.lamp > 0 && !r.still && /It was Hetty, with a rag/.test(r.j), 'then the boots and the clerk; the lamps and the sound are back; it is remembered', [r.f, r.st, r.coals, r.lamp, r.still]);
    r = await Q(() => { BOAR_(); T.pick(/Listen/); T.run(3); HUSH237.press(); const early = HUSH237.S.breath; T.run(3); const o = [early]; for (let i = 0; i < 8 && HUSH237.S.ph === 'hush'; i++) { HUSH237.press(); T.run(0.5); } o.push(HUSH237.S.ph, T.last().t, T.last().c.length, __said.some((t) => /could not|cannot for the life of you/.test(t)), Audio_.stilled); T.pick(/What do they call you/); T.run(60); o.push(G.flags.p237_hush, G.flags.p237_say, BOAR48.stage(), __said.some((t) => /wood squeals/.test(t)), __said.some((t) => /three fingers/.test(t))); return o; });
    check(r[0] === 0 && r[1] === 'word' && r[2] === 'Say something' && r[3] === 3 && r[4] && r[5], 'from the fifth breath a few presses, as slow as you like, get a word up: three things to say', r);
    check(r[6] === 2 && r[7] === 2 && r[8] === 5 && r[9] && r[10], 'you were first; the rag squeals all the same, and he has three fingers all the same', r);
    r = await Q(() => { BOAR_(); T.pick(/Listen/); T.run(6); HUSH237.S.use = true; const t = T.run(8); HUSH237.S.use = false; return [HUSH237.S.ph, t]; }); check(r[0] === 'word' && r[1] > 1.5 && r[1] < 4, 'or Use held down does it', r);
    r = await Q(() => { BOAR_(); T.pick(/Listen/); T.run(6); const b = document.querySelector('#t-use'); const ev = (t) => b.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, pointerId: 3, pointerType: 'touch' })); ev('pointerdown'); const a = HUSH237.S.use; T.run(4); ev('pointerup'); return [a, HUSH237.S.ph, HUSH237.S.use]; }); check(r[0] === true && r[1] === 'word' && r[2] === false, 'and so does a phone\'s button', r);
    r = await Q(() => { BOAR_(); T.pick(/Listen/); T.run(10); const s = JSON.parse(JSON.stringify(snapshotGame())); restoreGame(s); return [BOAR48.stage(), G.flags.p237_hush, G.ents.filter((e) => e.sprite === 'h237_coals').length, G.ents.filter((e) => e._h237).length]; }); await page.waitForTimeout(80); const r2 = await Q(() => [HUSH237.S.ph, HUSH237.S.t]);
    check(r[0] === 4 && r2[0] === 'hush' && r2[1] < 1, 'a save made in it goes on from its beginning', [r, r2]);
    r = await Q(() => { BOAR_(/shout/); const f = G.flags; delete f.p48_drew; f.p48 = 4; delete f.p237_hush; const s = JSON.parse(JSON.stringify(snapshotGame())); __ev.length = 0; restoreGame(s); return 1; }); await page.waitForTimeout(80); r = await Q(() => T.last().t); check(/loudest thing/.test(r), 'an old save made at the drawing-off, that stood still for good, is asked again', r);
    r = await Q(() => { BOAR_(); T.pick(/Listen/); T.run(8); loadMap('oakhaven'); G.state = 'play'; T.run(0.4); return [HUSH237.S.ph, G.flags.p237_hush, BOAR48.stage(), G.flags.davin_gone, Audio_.stilled, G.ledger.filter((l) => l.name === 'Davin Hale').length, G.maps.tavern.entities.filter((e) => e.sprite === 'h237_coals' || e._h237).length]; });
    check(r[0] === '' && r[1] === 3 && r[2] === 5 && r[3] === true && !r[4] && r[5] === 1 && r[6] === 0, 'carried out of the room in the middle of it: it is over, he is in the ledger, and the room is as it was', r);
    r = await Q(() => { const o = []; for (const n of [2, 3]) { T.fresh({ p48: 5, p48_drew: 'you', davin_gone: true, davin_gone_seen: true, p237_hush: n, p48_vane: true }); G.day = 3; G.tod = 18 / 24; loadMap('tavern'); G.state = 'play'; const m = G.ents.find((e) => e._h237); __said.length = 0; if (m) { useDeco(m); useDeco(m); } const h = G.ents.find((e) => e.id === 'hetty'); const L = []; talk(h); L.push(DLG.log.map((l) => l.t).join(' ')); closeModal(); G.state = 'play'; talk(h); L.push(DLG.log.map((l) => l.t).join(' ')); closeModal(); o.push([!!m, __said.slice(), L]); G.tod = 0.5; loadMap('tavern'); G.state = 'play'; o[o.length - 1].push(G.ents.filter((e) => e._h237).length); } return o; });
    check(r[0][0] && /It was you spoke/.test(r[0][1][0]) && !/It was you spoke/.test(r[0][1][1]) && /It was the rag/.test(r[1][1][0]) && r[0][3] === 0, 'the evenings after, the old man is there, and says once whose noise it was; at noon he is not', r.map((q) => [q[1], q[3]]));
    check(/you were first/.test(r[0][2][0]) && !/you were first/.test(r[0][2][1]) && /Somebody has to be a nuisance/.test(r[1][2][0]), 'and so does Hetty, once', r.map((q) => q[2]));
    r = await Q(() => { T.fresh({ part4: true, p237_hush: 2 }); const a = codaEndingLines()[0]; G.flags.p237_hush = 9; G.flags.p237_say = 'x'; HUSH237.validate(G.flags); return [a, G.flags.p237_hush, G.flags.p237_say]; }); check(/would not be the first to make a noise, you were/.test(r[0]) && r[1] === 0 && r[2] === 0, 'it is told at the end of Part Four; a flag that is no such thing is none', r);
    check(errors.length === 0, 'no page error and no warning', errors.slice(0, 4));
  } finally { await browser.close(); }
  console.log(`${n - fails} passed, ${fails} failed`); process.exitCode = fails ? 1 : 0;
})();
