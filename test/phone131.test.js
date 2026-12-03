// PREVIEW_URL=http://127.0.0.1:4175 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/phone131.test.js
// Phase 131: the phone layout. On a phone held sideways the touch controls sit in the dark strips beside the picture,
// the bar's CHAR ... WEAPON buttons give way to a Menu button and a Weapon button, and a thumb on the bar steers or looks
// instead of opening panels. On a tablet (no strips) the buttons stay over the picture with Menu and Weapon at the top
// right. With the switch off, or with a mouse, everything is as before.
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const { hash, norm } = require('../tools/i18n/lib');
const ROOT = path.join(__dirname, '..');
const URL0 = (process.env.PREVIEW_URL || 'http://127.0.0.1:4110').replace(/\/$/, '');

let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };
const ready = (page) => page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000, polling: 250 });
async function startGame(page) {
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Thumb Tester'); await hit('#c-next');
  await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
    const c = page.locator('#create-panel .list button').first();
    if (await c.count()) await c.dispatchEvent('click');
    else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click');
  }
  await hit('#c-go'); await hit('#btn-intro-skip');
  await page.waitForFunction(() => G.state === 'play', null, { polling: 250 });
  await page.evaluate(() => { closeModal(); G.state = 'play'; });
  await page.waitForTimeout(500);
}
// a finger on an element, in client pixels (pointer events, as a phone sends them)
const finger = (page, sel, type, x, y, id) => page.evaluate(([sel, type, x, y, id]) => {
  const el = document.querySelector(sel);
  el.dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: true }));
}, [sel, type, x, y, id]);
const rects = (page) => page.evaluate(() => {
  const r = (el) => { const b = el.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height, id: el.id }; };
  const vis = (el) => el && !el.hidden && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
  return {
    view: r(document.querySelector('#view')), vw: document.documentElement.clientWidth, vh: document.documentElement.clientHeight,
    btns: Array.from(document.querySelectorAll('#touchui .tb, #p131-left .tb')).filter(vis).map(r),
  };
});
const inside = (b, v) => b.x < v.x + v.w - 1 && b.x + b.w > v.x + 1 && b.y < v.y + v.h - 1 && b.y + b.h > v.y + 1;
const overlap = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;
// the bar's CHAR button, in client pixels
const charAt = (page) => page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'), r = canvas.getBoundingClientRect(); return { x: r.left + (b.x + b.w / 2) / VW * r.width, y: r.top + (b.y + b.h / 2) / VH * r.height }; });

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    // ---- the owner's phone, held sideways (a Moto G Power: 915 by 412 CSS pixels)
    {
      const ctx = await browser.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1'); await ready(page);
      check(await page.evaluate(() => typeof PHONE131 === 'object'), 'the phone layout is loaded');
      await startGame(page);
      const s = await page.evaluate(() => ({ touch: G.touchMode, on: PHONE131.on(), side: PHONE131.side(), cls: document.querySelector('#game').className }));
      check(s.touch && s.on && s.side && /p131side/.test(s.cls), 'on a phone held sideways the touch controls go beside the picture (' + JSON.stringify(s) + ')');
      const R = await rects(page);
      const names = R.btns.map((b) => b.id).join(',');
      check(['t-atk', 't-use', 't-run', 't-throw', 't-song', 'p131-menu', 'p131-wep'].every((id) => names.includes(id)), 'Strike, Use, Run, Throw, Songs, Menu and Weapon are all there (' + names + ')');
      check(R.btns.every((b) => !inside(b, R.view)), 'no button lies over the picture');
      check(R.btns.every((b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= R.vw + 0.5 && b.y + b.h <= R.vh + 0.5), 'every button is on the screen');
      check(R.btns.every((b) => b.w >= 44 && b.h >= 44), 'every button is at least 44 pixels across, a thumb\'s width (' + R.btns.map((b) => Math.round(b.w)).join(',') + ')');
      let clash = 0; for (let i = 0; i < R.btns.length; i++) for (let j = i + 1; j < R.btns.length; j++) if (overlap(R.btns[i], R.btns[j])) clash++;
      check(clash === 0, 'no two buttons overlap');
      const L = R.btns.filter((b) => b.id.startsWith('p131')), Rr = R.btns.filter((b) => b.id.startsWith('t-'));
      check(L.every((b) => b.x + b.w <= R.view.x) && Rr.every((b) => b.x >= R.view.x + R.view.w), 'Menu and Weapon on the left, the rest on the right');
      // the bar's buttons: not drawn, not touched
      const drawn = await page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'); drawHUD(); const cv = Engine.ctx.canvas, sx = cv.width / VW, sy = cv.height / VH; const d = Engine.ctx.getImageData(Math.round((b.x + 1) * sx), Math.round((b.y + b.h - 2) * sy), 1, 1).data; return [d[0], d[1], d[2]]; });
      check(!(drawn[0] === 0x1a && drawn[1] === 0x13 && drawn[2] === 0x0d), 'the CHAR button is not drawn on the bar (' + drawn + ')');
      const c = await charAt(page);
      await finger(page, '#view', 'pointerdown', c.x, c.y, 11);
      const a1 = await page.evaluate(() => ({ state: G.state, panel: G.openPanel, stick: TS.stick }));
      await finger(page, '#view', 'pointermove', c.x + 30, c.y, 11);
      const fx = await page.evaluate(() => G.touch.fx);
      await finger(page, '#view', 'pointerup', c.x + 30, c.y, 11);
      const a2 = await page.evaluate(() => ({ state: G.state, stick: TS.stick, fx: G.touch.fx }));
      check(a1.state === 'play' && a1.stick === 11, 'a thumb where CHAR was starts the stick and opens nothing (' + JSON.stringify(a1) + ')');
      check(fx > 0.3 && a2.stick === null && a2.fx === 0 && a2.state === 'play', 'it steers while held and lets go cleanly (' + fx.toFixed(2) + ')');
      check(await page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'); hudClick(b.x + 2, b.y + 2); return G.state === 'play'; }), 'the bar ignores taps on the old buttons');
      // the left strip is the stick
      const pl = await page.evaluate(() => { const r = document.querySelector('#p131-pad-l').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * 0.75, w: r.width }; });
      check(pl.w >= 60, 'the left strip is wide enough for a thumb (' + Math.round(pl.w) + ' px)');
      await finger(page, '#p131-pad-l', 'pointerdown', pl.x, pl.y, 12);
      await finger(page, '#p131-pad-l', 'pointermove', pl.x, pl.y - 30, 12);
      const st1 = await page.evaluate(() => ({ stick: TS.stick, fy: G.touch.fy, shown: document.querySelector('#t-stick').classList.contains('on') }));
      await finger(page, '#p131-pad-l', 'pointerup', pl.x, pl.y - 30, 12);
      check(st1.stick === 12 && st1.fy > 0.3 && st1.shown, 'a thumb in the left strip is the stick, and pushing up walks forward (' + JSON.stringify(st1) + ')');
      check(await page.evaluate(() => TS.stick === null && G.touch.fy === 0), 'letting go stops');
      // the right strip turns the view; a tap there never strikes
      const pr = await page.evaluate(() => { const r = document.querySelector('#p131-pad-r').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + 20 }; });
      const d0 = await page.evaluate(() => { window.__p131atk = 0; window.__p131int = 0; const a = window.attack, i = window.interact; window.attack = function () { window.__p131atk++; return a.apply(this, arguments); }; window.interact = function () { window.__p131int++; return i.apply(this, arguments); }; return Engine.cam.dir; });
      await finger(page, '#p131-pad-r', 'pointerdown', pr.x, pr.y, 13);
      await finger(page, '#p131-pad-r', 'pointermove', pr.x + 40, pr.y, 13);
      await finger(page, '#p131-pad-r', 'pointerup', pr.x + 40, pr.y, 13);
      const d1 = await page.evaluate(() => Engine.cam.dir);
      check(Math.abs(d1 - d0) > 0.01, 'a drag in the right strip turns the view');
      await finger(page, '#p131-pad-r', 'pointerdown', pr.x, pr.y, 14);
      await finger(page, '#p131-pad-r', 'pointerup', pr.x, pr.y, 14);
      check(await page.evaluate(() => window.__p131atk === 0 && window.__p131int === 0 && TS.lookId === null), 'a resting tap in the right strip neither strikes nor uses');
      // Menu opens the sheet, and the sheet does what the bar did
      const mb = await page.evaluate(() => { const r = document.querySelector('#p131-menu').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      await finger(page, '#p131-menu', 'pointerdown', mb.x, mb.y, 15); await finger(page, '#p131-menu', 'pointerup', mb.x, mb.y, 15);
      const sh = await page.evaluate(() => ({ panel: G.openPanel, state: G.state, labels: Array.from(document.querySelectorAll('#modal-panel [data-p131]')).map((b) => b.textContent) }));
      check(sh.panel === 'p131menu' && sh.state === 'panel', 'Menu opens the sheet');
      check(sh.labels.join('|') === 'Character|Inventory|Song-book|Logbook|Map|Rest|Names|How to play|Murmur|Save and options', 'the sheet holds the bar\'s ten other buttons in plain words (' + sh.labels.join('|') + ')');
      const big = await page.evaluate(() => Math.min(...Array.from(document.querySelectorAll('#modal-panel [data-p131]')).map((b) => b.getBoundingClientRect().height)));
      check(big >= 44, 'the sheet\'s buttons are thumb-sized (' + Math.round(big) + ' px tall)');
      await page.evaluate(() => document.querySelector('#modal-panel [data-p131="0"]').click());
      check(await page.evaluate(() => G.openPanel === 'char' && G.state === 'panel'), 'Character opens the character panel, as CHAR did');
      await page.evaluate(() => { closeModal(); G.state = 'play'; });
      const mur = await page.evaluate(() => { let got = null; const c = window.castSong; window.castSong = function (id) { got = id; }; PHONE131.openSheet(); document.querySelector('#modal-panel [data-p131="8"]').click(); window.castSong = c; return { got, state: G.state }; });
      check(mur.got === 'murmur' && mur.state === 'play', 'Murmur closes the sheet and sings the Murmur, as MURMUR did');
      await page.evaluate(() => { PHONE131.openSheet(); document.querySelector('#modal-panel #x').click(); });
      check(await page.evaluate(() => G.state === 'play' && document.querySelector('#modal').classList.contains('hidden')), 'Close goes back to play');
      // Weapon swaps in one tap
      const wb = await page.evaluate(() => { G.player.weapons = Array.from(new Set([...(G.player.weapons || []), 'fists', 'short_sword'])).filter((w) => typeof WEAPONS === 'undefined' || WEAPONS[w]); const r = document.querySelector('#p131-wep').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w0: G.player.weapon, n: G.player.weapons.length }; });
      await finger(page, '#p131-wep', 'pointerdown', wb.x, wb.y, 16); await finger(page, '#p131-wep', 'pointerup', wb.x, wb.y, 16);
      const w1 = await page.evaluate(() => G.player.weapon);
      check(wb.n < 2 || w1 === (wb.w0 + 1) % wb.n, 'Weapon changes to the next weapon (' + wb.w0 + ' -> ' + w1 + ' of ' + wb.n + ')');
      check(await page.evaluate(() => document.querySelector('#p131-menu').getAttribute('data-flourish-target') === 'inventory'), 'things picked up fly to the Menu button, where the inventory now lives');
      // hidden in cut-scenes and off play
      check(await page.evaluate(() => { document.querySelector('#game').classList.add('cine24'); const v = getComputedStyle(document.querySelector('#p131-left')).visibility; document.querySelector('#game').classList.remove('cine24'); return v === 'hidden'; }), 'a cut-scene hides Menu and Weapon, as it hides the other buttons');
      check(await page.evaluate(() => { PHONE131.openSheet(); controlsTick(); const off = getComputedStyle(document.querySelector('#p131-left')).display === 'none'; closeModal(); G.state = 'play'; controlsTick(); return off && getComputedStyle(document.querySelector('#p131-left')).display !== 'none'; }), 'the controls are away while a panel is open and back in play');
      // the switch in Options -> Controls
      await page.evaluate(() => { G.state = 'panel'; renderControls(); });
      check(await page.evaluate(() => !!document.querySelector('#c-p131') && document.querySelector('#c-p131').textContent === 'On'), 'Options -> Controls has a Phone layout switch, on');
      await page.evaluate(() => document.querySelector('#c-p131').click());
      const off = await page.evaluate(() => { closeModal(); G.state = 'play'; controlsTick(); return { on: PHONE131.on(), cls: document.querySelector('#game').className, kept: localStorage.getItem('octave-phone131') }; });
      check(!off.on && !/p131/.test(off.cls) && off.kept === '0', 'switched off, the layout goes and the choice is kept (' + JSON.stringify(off) + ')');
      const R2 = await rects(page);
      check(R2.btns.some((b) => b.id === 't-atk' && inside(b, R2.view)) && !R2.btns.some((b) => b.id.startsWith('p131')), 'switched off, the buttons are back over the picture as before');
      check(await page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'); hudClick(b.x + 2, b.y + 2); const ok = G.openPanel === 'char'; closeModal(); G.state = 'play'; return ok; }), 'switched off, CHAR on the bar opens the character panel as before');
      await page.evaluate(() => { PHONE131.setWanted(true); });
      check(await page.evaluate(() => PHONE131.side()), 'switched on again, the layout comes back');
      await ctx.close();
    }
    // ---- a tablet: no strips, so the buttons stay over the picture, and Menu and Weapon sit at its top right
    {
      const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1'); await ready(page); await startGame(page);
      const s = await page.evaluate(() => ({ on: PHONE131.on(), side: PHONE131.side(), over: PHONE131.over() }));
      check(s.on && !s.side && s.over, 'on a tablet the layout is on without the strips (' + JSON.stringify(s) + ')');
      const R = await rects(page);
      const m = R.btns.find((b) => b.id === 'p131-menu'), w = R.btns.find((b) => b.id === 'p131-wep'), u = R.btns.filter((b) => b.id.startsWith('t-'));
      check(m && w && inside(m, R.view) && m.y < R.view.y + R.view.h * 0.25 && m.x > R.view.x + R.view.w * 0.6, 'Menu and Weapon sit at the top right of the picture');
      check(!R.btns.some((b) => b.id.startsWith('p131') && u.some((x) => overlap(b, x))), 'they do not cover the other buttons');
      check(await page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'); hudClick(b.x + 2, b.y + 2); return G.state === 'play'; }), 'the bar ignores taps on the old buttons here too');
      await ctx.close();
    }
    // ---- a desktop with a mouse: nothing changes
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1'); await ready(page); await startGame(page);
      const s = await page.evaluate(() => ({ touch: G.touchMode, on: PHONE131.on(), cls: document.querySelector('#game').className, left: getComputedStyle(document.querySelector('#p131-left')).display }));
      check(!s.touch && !s.on && !/p131/.test(s.cls) && s.left === 'none', 'with a mouse the game is as before (' + JSON.stringify(s) + ')');
      const drawn = await page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'); drawHUD(); const cv = Engine.ctx.canvas, sx = cv.width / VW, sy = cv.height / VH; const d = Engine.ctx.getImageData(Math.round((b.x + 1) * sx), Math.round((b.y + b.h - 2) * sy), 1, 1).data; return [d[0], d[1], d[2]]; });
      check(drawn[0] === 0x0b || drawn[0] === 0x1a, 'the bar still draws its buttons (' + drawn + ')');
      check(await page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'); hudClick(b.x + 2, b.y + 2); const ok = G.openPanel === 'char'; closeModal(); G.state = 'play'; return ok; }), 'and CHAR opens the character panel');
      await ctx.close();
    }
    // ---- French for every new line
    {
      const fr = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/story/fr.json'), 'utf8'));
      const src = fs.readFileSync(path.join(ROOT, 'js/phone131.js'), 'utf8');
      const ctx = { window: {}, document: { readyState: 'loading', addEventListener() {} } };
      require('vm').runInNewContext(src, ctx);
      const TX = ctx.window.PHONE131.TX, lines = [];
      for (const [k, v] of Object.entries(TX)) { if (typeof v === 'string') lines.push(v); else Object.values(v).forEach((x) => lines.push(x)); }
      const bank = fr.s || fr;
      const miss = lines.filter((t) => !bank[hash(norm(t))]);
      check(miss.length === 0, 'every new line has its French (' + (miss.join(' | ') || 'all ' + lines.length) + ')');
    }
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } finally { await browser.close(); }
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
  process.exit(fails ? 1 : 0);
})();
