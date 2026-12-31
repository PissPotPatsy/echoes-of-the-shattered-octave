// PREVIEW_URL=http://127.0.0.1:4175 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/phone131.test.js
// Phase 131: the phone layout and the objective on the compass.
// On a phone held sideways the picture fills the screen (the bar falls below it and comes back small over the top), the
// left thumb has the stick and Strike, Block, Use and Sing in an arc above it, a "+" tray holds Run, Throw, Weapon and the
// Song-book, and a Menu sheet holds what the bar's buttons did. On a tablet the buttons stay over the picture with Menu and
// Weapon at its top right. Switched off, or with a mouse, everything is as before. The compass carries a star for the
// main road's next step (js/objective131.js).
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
  await page.evaluate(() => { closeModal(); G.state = 'play'; controlsTick(); });
  await page.waitForTimeout(500);
}
const finger = (page, sel, type, x, y, id) => page.evaluate(([sel, type, x, y, id]) => {
  document.querySelector(sel).dispatchEvent(new PointerEvent(type, { pointerType: 'touch', pointerId: id, clientX: x, clientY: y, bubbles: true, cancelable: true, isPrimary: true }));
}, [sel, type, x, y, id]);
const centre = (page, sel) => page.evaluate((sel) => { const r = document.querySelector(sel).getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, sel);
const tap = async (page, sel, id) => { const c = await centre(page, sel); await finger(page, sel, 'pointerdown', c.x, c.y, id); await finger(page, sel, 'pointerup', c.x, c.y, id); };
const rects = (page, sels) => page.evaluate((sels) => {
  const vis = (el) => el && !el.hidden && getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0;
  return sels.map((s) => document.querySelector(s)).filter(vis).map((el) => { const b = el.getBoundingClientRect(); return { id: el.id, x: b.left, y: b.top, w: b.width, h: b.height }; });
}, sels);
const overlap = (a, b) => a.x < b.x + b.w - 1 && b.x < a.x + a.w - 1 && a.y < b.y + b.h - 1 && b.y < a.y + a.h - 1;

// (Phase 230) Block, wherever the phone layout is not a full picture: there, clear of the other buttons, the lines of words and the hint, held
async function blockHere(page, where) {
  await page.evaluate(() => { msg('Tamsin Fell brings the halberd round and it rings on the stones beside you, and the sound goes away down the hill.', '', 9000); msg('You turn the blow aside.', 'good', 9000); controlsTick(); return 1; });
  const [b] = await rects(page, ['#p131-block']); check(!!b, 'there is a Block button ' + where); if (!b) return null;
  const others = await rects(page, ['#t-atk', '#t-use', '#t-run', '#t-song', '#t-throw', '#msgs', '#hint', '#p131-menu', '#p131-wep']);
  const over = others.filter((o) => overlap(b, o)).map((o) => o.id);
  check(over.length === 0 && b.x >= 0 && b.y >= 0 && await page.evaluate((b) => b.x + b.w <= innerWidth && b.y + b.h <= innerHeight, b), 'on the screen and clear of the rest, ' + where + ' (' + over + ' ' + JSON.stringify(b) + ')');
  check(await page.evaluate((b) => { const e = document.elementFromPoint(b.x + b.w / 2, b.y + b.h / 2); return !!e && e.id === 'p131-block'; }, b), 'a finger there finds it, ' + where);
  await finger(page, '#p131-block', 'pointerdown', b.x + b.w / 2, b.y + b.h / 2, 31);
  const up = await page.evaluate(() => { const o = [GUARD230.parrying()]; for (let i = 0; i < 90; i++) { window.advanceTime(1000 / 60); controlsTick(); } o.push(GUARD230.up(), GUARD230.parrying()); return o; });
  await finger(page, '#p131-block', 'pointerup', b.x + b.w / 2, b.y + b.h / 2, 31);
  check(up.join() === 'true,true,false' && await page.evaluate(() => !GUARD230.up()), 'pressed it parries, held it blocks, let go it comes down, ' + where + ' (' + up + ')');
  return b;
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const errors = [];
  try {
    // ---- the owner's phone, held sideways (a Moto G Power: 915 by 412 CSS pixels)
    {
      const ctx = await browser.newContext({ viewport: { width: 915, height: 412 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1'); await ready(page);
      check(await page.evaluate(() => typeof PHONE131 === 'object' && typeof OBJ131 === 'object'), 'the phone layout and the objective are loaded');
      await startGame(page);
      const s = await page.evaluate(() => ({ touch: G.touchMode, on: PHONE131.on(), full: PHONE131.full(), cls: document.querySelector('#game').className }));
      check(s.touch && s.on && s.full && /p131full/.test(s.cls), 'on a phone held sideways the picture goes full screen (' + JSON.stringify(s) + ')');
      // the picture covers the screen, the bar is below it, and every layer has the same box
      const cov = await page.evaluate(() => {
        const r = document.querySelector('#view').getBoundingClientRect(), W = document.documentElement.clientWidth, H = document.documentElement.clientHeight;
        const box = (id) => { const e = document.getElementById(id); if (!e || getComputedStyle(e).display === 'none') return null; const c = getComputedStyle(e); return [c.left, c.top, c.width, c.height].join(' '); };
        return { left: r.left, top: r.top, right: r.right, viewBottom: r.top + r.height * 150 / 200, W, H, same: ['gpu18-gl', 'r3d21-gl', 'gpu18-hud'].map(box).every((b) => b === null || b === box('view')) };
      });
      check(cov.left <= 0.5 && cov.top <= 0.5 && cov.right >= cov.W - 0.5 && cov.viewBottom >= cov.H - 0.5, 'the view covers the whole screen, with no dark strips (' + JSON.stringify(cov) + ')');
      check(cov.viewBottom - cov.H < 30 && -cov.top < 30, 'only a sliver of the view is trimmed');
      check(cov.same, 'the CPU view, both GPU layers and the HUD layer share one box');
      // the left thumb's buttons
      const ids = ['#t-atk', '#p131-block', '#t-use', '#p131-sing', '#p131-menu2', '#p131-more'];
      const R = await rects(page, ids);
      check(R.length === 6, 'Strike, Block, Use, Sing, Menu and "+" are all there (' + R.map((b) => b.id).join(',') + ')');
      check(R.every((b) => b.x >= 0 && b.y >= 0 && b.x + b.w <= 915 && b.y + b.h <= 412), 'all on the screen');
      const RA = R.filter((b) => !/menu|more/.test(b.id)), RM = R.filter((b) => /menu|more/.test(b.id));
      check(RA.every((b) => b.x >= 915 * 0.64), 'Strike, Block, Use and Sing are on the right, within the right thumb\'s reach (the owner, 7:14 pm)');
      const menu = RM.find((b) => /menu/.test(b.id)), more = RM.find((b) => /more/.test(b.id));
      check(menu && menu.x + menu.w <= 915 * 0.12 && menu.y < 412 * 0.3, 'Menu stays at the top left');
      // (5 Dec, the owner: "put the + button at the bottom and bring the buttons on the right down close to the bottom")
      check(more && more.y + more.h >= 412 - 12 && more.x < 915 * 0.4, '"+" sits at the bottom, on the left');
      const stk = RA.find((b) => b.id === 't-atk'); check(stk && 412 - (stk.y + stk.h) <= 40, 'Strike stands close to the bottom (' + (stk ? Math.round(412 - stk.y - stk.h) : '?') + ' px)');
      check(R.every((b) => b.w >= 40 && b.h >= 40), 'all at least 40 pixels across (' + R.map((b) => Math.round(b.w)).join(',') + ')');
      let clash = 0; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (overlap(R[i], R[j])) clash++;
      check(clash === 0, 'no two of them overlap');
      const strike = R.find((b) => b.id === 't-atk');
      check(strike && strike.w > Math.max(...R.filter((b) => b.id !== 't-atk').map((b) => b.w)), 'Strike is the biggest');
      check(await page.evaluate(() => !document.querySelector('#touchui .tb') || getComputedStyle(document.querySelector('#touchui')).display === 'none'), 'nothing is left over the right of the picture');
      // the stick: a thumb low on the left
      await finger(page, '#view', 'pointerdown', 90, 330, 11);
      await finger(page, '#view', 'pointermove', 90, 300, 11);
      const st1 = await page.evaluate(() => { const r = document.querySelector('#t-stick').getBoundingClientRect(); return { stick: TS.stick, fy: G.touch.fy, cx: r.left + r.width / 2, cy: r.top + r.height / 2, on: document.querySelector('#t-stick').classList.contains('on') }; });
      await finger(page, '#view', 'pointerup', 90, 300, 11);
      check(st1.stick === 11 && st1.fy > 0.3 && st1.on, 'a thumb low on the left is the stick, and pushing up walks forward (' + JSON.stringify(st1) + ')');
      check(Math.abs(st1.cx - 90) < 6 && Math.abs(st1.cy - 330) < 6, 'the stick is drawn under the thumb');
      check(await page.evaluate(() => TS.stick === null && G.touch.fy === 0 && G.state === 'play'), 'letting go stops');
      // the right thumb turns the view
      const d0 = await page.evaluate(() => Engine.cam.dir);
      await finger(page, '#view', 'pointerdown', 560, 200, 12); await finger(page, '#view', 'pointermove', 620, 200, 12); await finger(page, '#view', 'pointerup', 620, 200, 12);
      check(Math.abs((await page.evaluate(() => Engine.cam.dir)) - d0) > 0.01, 'a drag on the right turns the view');
      // Block: held, the guard stays up
      const bc = await centre(page, '#p131-block');
      await finger(page, '#p131-block', 'pointerdown', bc.x, bc.y, 13);
      const g1 = await page.evaluate(() => { const r = []; window.__par = 0; for (let i = 0; i < 90; i++) { window.advanceTime(1000 / 60); controlsTick(); if (i % 30 === 29) r.push(UPG.blocking); if (i > 30 && GUARD230.parrying()) window.__par++; } return r; });
      const parried = await page.evaluate(() => window.__par), dirB = await page.evaluate(() => Engine.cam.dir);
      await finger(page, '#p131-block', 'pointermove', bc.x - 40, bc.y, 13); await finger(page, '#p131-block', 'pointermove', bc.x - 80, bc.y, 13);
      check(Math.abs((await page.evaluate(() => Engine.cam.dir)) - dirB) > 0.05 && await page.evaluate(() => GUARD230.up()), '(Phase 230) the thumb that holds Block turns the view by sliding, and the guard stays up');
      await finger(page, '#p131-block', 'pointerup', bc.x, bc.y, 13);
      const g2 = await page.evaluate(() => { for (let i = 0; i < 60; i++) { window.advanceTime(1000 / 60); controlsTick(); } return UPG.blocking; });
      check(g1.every(Boolean), 'holding Block keeps the guard up (' + g1 + ')');
      check(parried === 0, '(Phase 230) and does not parry by itself: only the press does');
      check(g2 === false, 'letting go of Block lowers it');
      // Sing: a tap sings the Murmur, a long press opens the Song-book
      const sung = await page.evaluate(() => { window.__sung = []; const c = window.castSong; window.__cs = c; return PHONE131.songNow(); });
      const sc = await centre(page, '#p131-sing');
      await page.evaluate(() => { const c = window.__cs; window.castSong = function (id) { window.__sung.push(id); }; });
      await finger(page, '#p131-sing', 'pointerdown', sc.x, sc.y, 14); await finger(page, '#p131-sing', 'pointerup', sc.x, sc.y, 14);
      check(sung === 'murmur' && (await page.evaluate(() => window.__sung.join(','))) === 'murmur', 'a tap on Sing sings the Murmur');
      check(/Murmur/.test(await page.evaluate(() => document.querySelector('#p131-sing').textContent)), 'Sing names the song it will sing');
      await finger(page, '#p131-sing', 'pointerdown', sc.x, sc.y, 15);
      await page.waitForTimeout(520);
      await page.evaluate(() => controlsTick());
      await finger(page, '#p131-sing', 'pointerup', sc.x, sc.y, 15);
      const book = await page.evaluate(() => ({ state: G.state, panel: G.openPanel, sung: window.__sung.length }));
      check(book.state === 'panel' && book.panel === 'songs' && book.sung === 1, 'a long press on Sing opens the Song-book and sings nothing (' + JSON.stringify(book) + ')');
      await page.evaluate(() => { window.castSong = window.__cs; closeModal(); G.state = 'play'; controlsTick(); });
      // the "+" tray
      await tap(page, '#p131-more', 16);
      const T = await rects(page, ['#t-run', '#t-throw', '#p131-wep2', '#t-song']);
      check(T.length === 4, 'the "+" tray opens with Run, Throw, Weapon and the Song-book (' + T.map((b) => b.id).join(',') + ')');
      const wb = await page.evaluate(() => { G.player.weapons = Array.from(new Set([...(G.player.weapons || []), 'hands', 'sword'])).filter((w) => typeof WEAPONS === 'undefined' || WEAPONS[w]); return { w0: G.player.weapon, n: G.player.weapons.length }; });
      await tap(page, '#p131-wep2', 17);
      const w1 = await page.evaluate(() => ({ w: G.player.weapon, tray: document.querySelector('#p131-hud').classList.contains('tray') }));
      check(wb.n < 2 || w1.w === (wb.w0 + 1) % wb.n, 'Weapon in the tray changes the weapon (' + wb.w0 + ' -> ' + w1.w + ')');
      check(!w1.tray, 'and the tray closes');
      // (5 Dec, the owner: "yes add the buttons to the phones tray") the Lantern and the Pony, which had only keys
      await tap(page, '#p131-more', 21);
      const T2 = await rects(page, ['#p131-lamp', '#p131-pony']), vw = await page.evaluate(() => innerWidth);
      check(T2.length === 2 && T2.every((b) => b.x >= 0 && b.x + b.w <= vw), 'the tray also holds the Lantern and the Pony, on the screen');
      const l0 = await page.evaluate(() => !!UPG.lantern);
      await tap(page, '#p131-lamp', 22);
      const l1 = await page.evaluate(() => ({ lit: !!UPG.lantern, tray: document.querySelector('#p131-hud').classList.contains('tray') }));
      check(l1.lit === !l0 && !l1.tray, 'Lantern lights or douses the lantern, and the tray closes');
      await page.evaluate(() => { UPG.lantern = false; });
      // the Menu sheet
      await tap(page, '#p131-menu2', 18);
      const sh = await page.evaluate(() => ({ panel: G.openPanel, labels: Array.from(document.querySelectorAll('#modal-panel [data-p131]')).map((b) => b.textContent) }));
      check(sh.panel === 'p131menu' && sh.labels.join('|') === 'Character|Inventory|Song-book|Logbook|Map|Rest|Names|How to play|Murmur|Save and options', 'Menu opens the sheet with the bar\'s ten other buttons (' + sh.labels.join('|') + ')');
      await page.evaluate(() => document.querySelector('#modal-panel [data-p131="0"]').click());
      check(await page.evaluate(() => G.openPanel === 'char'), 'Character opens the character panel, as CHAR did');
      await page.evaluate(() => { closeModal(); G.state = 'play'; controlsTick(); });
      check(await page.evaluate(() => { PHONE131.openSheet(); const off = getComputedStyle(document.querySelector('#p131-hud')).display === 'none'; closeModal(); G.state = 'play'; controlsTick(); return off && getComputedStyle(document.querySelector('#p131-hud')).display !== 'none'; }), 'the buttons are away while a panel is open, and back in play');
      // buttons that come and go appear beside the arc
      const ctxb = await page.evaluate(() => { const b = document.querySelector('#t-body'); window.__bt = window.bodyTarget; window.bodyTarget = () => ({ x: 0, y: 0 }); controlsTick(); const r = b.getBoundingClientRect(); return { shown: !b.hidden, x: r.left, y: r.top, w: r.width, h: r.height, id: 't-body' }; });
      check(ctxb.shown && ctxb.w >= 40 && R.every((b) => !overlap(b, ctxb)) && ctxb.x >= 915 * 0.55, 'Body appears beside the arc when there is a body, clear of the other buttons (' + JSON.stringify(ctxb) + ')');
      await page.evaluate(() => { window.bodyTarget = window.__bt; controlsTick(); });
      // the bar's contents over the top of the picture
      const hud = await page.evaluate(() => { drawHUD(); const v = PHONE131.vis(), cv = Engine.ctx.canvas, sx = cv.width / VW, sy = cv.height / VH; const px = (x, y) => Array.from(Engine.ctx.getImageData(Math.round(x * sx), Math.round(y * sy), 1, 1).data).slice(0, 3); return { v, compass: px(130, v.y0 + 4), bar: px(v.x1 - 30, v.y0 + 4) }; });
      check(hud.v && hud.v.y0 >= 0 && hud.v.y0 < 10, 'the visible part of the view is known (' + JSON.stringify(hud.v) + ')');
      check(hud.bar[0] > 120 && hud.bar[1] < 90, 'the health bar is drawn at the top right (' + hud.bar + ')');
      check(hud.compass.every((c) => c < 140), 'the compass strip is drawn at the top in the middle (' + hud.compass + ')');
      // the switch in Options -> Controls
      await page.evaluate(() => { G.state = 'panel'; renderControls(); });
      check(await page.evaluate(() => document.querySelector('#c-p131') && document.querySelector('#c-p131').textContent === 'On'), 'Options -> Controls has a Phone layout switch, on');
      await page.evaluate(() => document.querySelector('#c-p131').click());
      const off = await page.evaluate(() => { closeModal(); G.state = 'play'; controlsTick(); const r = document.querySelector('#view').getBoundingClientRect(), g = document.querySelector('#game').getBoundingClientRect();
        return { on: PHONE131.on(), cls: document.querySelector('#game').className, kept: localStorage.getItem('octave-phone131'), back: Array.from(document.querySelectorAll('#touchui > .tb')).map((b) => b.id).join(','), same: Math.abs(r.left - g.left) < 1 && Math.abs(r.width - g.width) < 1 }; });
      check(!off.on && !/p131/.test(off.cls) && off.kept === '0', 'switched off, the layout goes and the choice is kept');
      check(off.same && /t-atk/.test(off.back) && /t-use/.test(off.back) && /t-run/.test(off.back), 'switched off, the picture and the buttons are back where they were (' + off.back + ')');
      check(await page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'); hudClick(b.x + 2, b.y + 2); const ok = G.openPanel === 'char'; closeModal(); G.state = 'play'; return ok; }), 'switched off, CHAR on the bar opens the character panel as before');
      await page.evaluate(() => { PHONE131.setWanted(true); controlsTick(); });
      check(await page.evaluate(() => PHONE131.full() && !!document.querySelector('#p131-hud #t-atk')), 'switched on again, the full picture comes back');
      { // (Phase 226) in the Winch-Deep the row of the change is clear of the lines of words, the bars and the buttons; and a line that names the Murmur's key names the button
        const r = await page.evaluate(() => { window.__over = () => { const R = (e) => e.getBoundingClientRect(), c = document.getElementById('p94-card'), k = R(c), hit = (q) => q.width > 0 && q.left < k.right && q.right > k.left && q.top < k.bottom && q.bottom > k.top, L = []; for (const e of document.querySelectorAll('#msgs, #hint, #p131-hud .tb, #touchui .tb, #cover-status, #party-hud, [id$="-hud"]:not(#p131-hud)')) { const s = getComputedStyle(e); if (s.display === 'none' || s.visibility === 'hidden' || e.contains(c)) continue; if (hit(R(e)) && (e.children.length || e.textContent.trim())) L.push(e.id || e.className); } const g = { r: innerWidth, b: innerHeight }; return { L, card: [k.left, k.top, k.right, k.bottom].map(Math.round), msgs: [R(document.getElementById('msgs'))].map((q) => [q.left, q.top, q.right, q.bottom].map(Math.round))[0], inside: k.left >= 0 && k.top >= 0 && k.right <= g.r && k.bottom <= g.b, g }; }; closeModal(); const A = ANCHORAGE94; loadMap(A.MAP, { x: A.P.capstan[0] + 6.5, y: A.P.capstan[1] + 2, dir: 0 }); G.state = 'play'; G.fadeT = 0; document.querySelector('#msgs').innerHTML = ''; for (const t of [NINETEEN226.TX.chain, NINETEEN226.TX.lamps, RIFT100.TX.lineGap]) msg(t, 'warn'); controlsTick(1 / 60); drawHUD(); const o = __over(); o.said = document.querySelector('#msgs').textContent; o.full = PHONE131.full(); return o; });
        check(r.full && r.inside && r.L.length === 0, 'the row of the change lies over no words and no button ' + JSON.stringify(Object.assign({}, r, { said: 0 })));
        check(/Murmur, on the Sing button/.test(r.said) && !/Murmur, N/.test(r.said), 'the Murmur is named by its button, and not by a key');
      }
      await ctx.close();
    }
    // ---- the objective's star
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1'); await ready(page); await startGame(page);
      const steps = await page.evaluate(() => {
        const f = G.flags, out = [], keep = Object.assign({}, f), has = G.has;
        const at = (flags, coil) => { for (const k of Object.keys(f)) delete f[k]; Object.assign(f, keep, flags); G.has = (id) => (id === 'coil' ? !!coil : has.call(G, id)); OBJ131._st.key = '?'; const s = OBJ131.step(); return s ? s.label : null; };
        out.push(at({})); out.push(at({ met_harrow: true })); out.push(at({ met_harrow: true, lyra_met: true }));
        out.push(at({ lyra_met: true, gate_open: true })); out.push(at({ gate_open: true, kaelen_met: true })); out.push(at({ kaelen_met: true }, true));
        out.push(at({ kaelen_met: true, coil_done: true })); out.push(at({ coil_done: true, rite_started: true })); out.push(at({ rite_started: true, greening: true })); out.push(at({ greening: true, escaped: true }));
        for (const k of Object.keys(f)) delete f[k]; Object.assign(f, keep); G.has = has; OBJ131._st.key = '?';
        return out;
      });
      const T = await page.evaluate(() => OBJ131.TX);
      check(JSON.stringify(steps) === JSON.stringify([T.harrow1, T.lyra, T.harrow2, T.kaelen, T.coil, T.kaelen2, T.shaft, T.bore, T.gate, null]), 'the star follows the main road step by step (' + steps.join(' | ') + ')');
      const m1 = await page.evaluate(() => { loadMap('oakhaven'); G.state = 'play'; OBJ131._st.key = '?'; const m = OBJ131.mark(); const h = G.ents.find((e) => e.id === 'harrow'); return { m, hx: h.x, hy: h.y }; });
      check(m1.m && !m1.m.via && Math.abs(m1.m.x - m1.hx) < 0.01 && Math.abs(m1.m.y - m1.hy) < 0.01, 'at the start the star is on Old Harrow');
      const m2 = await page.evaluate(() => { G.flags.met_harrow = true; OBJ131._st.key = '?'; const m = OBJ131.mark(); const c = G.map.cells[Math.floor(m.y) * G.map.w + Math.floor(m.x)]; return { via: m.via, to: c && c.portal && c.portal.map }; });
      check(m2.via && m2.to === 'lyra_house', 'then it is on the door of Lyra\'s house (' + JSON.stringify(m2) + ')');
      const m3 = await page.evaluate(() => { G.flags.lyra_met = true; G.flags.gate_open = true; OBJ131._st.key = '?'; const m = OBJ131.mark(); const c = G.map.cells[Math.floor(m.y) * G.map.w + Math.floor(m.x)]; return { via: m.via, to: c && c.portal && c.portal.map }; });
      check(m3.via && m3.to === 'clearing', 'with the gate open it is on the North Gate, the way to Kaelen (' + JSON.stringify(m3) + ')');
      const drawn = await page.evaluate(() => { const ctx = Engine.ctx; let star = null; const _d = OBJ131.drawOn; const r = OBJ131.seen(); drawHUD(); return !!r; });
      check(drawn, 'the bar\'s compass carries the star on a computer too');
      check(await page.evaluate(() => { UPG.questMarkers = false; OBJ131._st.key = '?'; const n = OBJ131.mark(); UPG.questMarkers = true; OBJ131._st.key = '?'; return n === null && !!OBJ131.mark(); }), 'Options "Map Objective Markers" off hides the star too');
      await ctx.close();
    }
    // ---- a tablet: no full picture; Menu and Weapon at the top right of the picture
    {
      const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, isMobile: true, hasTouch: true });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1'); await ready(page); await startGame(page);
      const s = await page.evaluate(() => ({ on: PHONE131.on(), full: PHONE131.full(), over: PHONE131.over() }));
      check(s.on && !s.full && s.over, 'on a tablet the layout is on without the full picture (' + JSON.stringify(s) + ')');
      const R = await rects(page, ['#p131-menu', '#p131-wep', '#view']);
      const m = R.find((b) => b.id === 'p131-menu'), v = R.find((b) => b.id === 'view');
      check(m && v && m.y < v.y + v.h * 0.25 && m.x > v.x + v.w * 0.6, 'Menu and Weapon sit at the top right of the picture');
      await blockHere(page, 'on a tablet');
      check(await page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'); hudClick(b.x + 2, b.y + 2); return G.state === 'play'; }), 'the bar ignores taps on the old buttons');
      await ctx.close();
    }
    // ---- (Phase 230) the owner's phone held upright: Block, under the picture, within the thumb's reach; and with the phone layout off
    {
      const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.6, isMobile: true, hasTouch: true });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1'); await ready(page); await startGame(page);
      const r = await blockHere(page, 'held upright');
      check(r && r.w >= 60 && r.h >= 60 && r.x > 412 / 2 && r.y > 915 / 2, 'held upright, Block is a thumb wide, low on the right (' + JSON.stringify(r) + ')');
      await page.evaluate(() => { PHONE131.setWanted(false); controlsTick(); }); await blockHere(page, 'held upright with the phone layout off'); await page.evaluate(() => PHONE131.setWanted(true));
      // turned on its side and back, it is the one button in its place each time
      await page.setViewportSize({ width: 915, height: 412 }); await page.evaluate(() => { PHONE131.layout(); controlsTick(); });
      check(await page.evaluate(() => PHONE131.full() && document.querySelector('#p131-block').parentNode.id === 'p131-hud'), 'turned on its side, Block goes to its place in the arc');
      await page.setViewportSize({ width: 412, height: 915 }); await page.evaluate(() => { PHONE131.layout(); controlsTick(); }); await blockHere(page, 'turned back');
      await ctx.close();
    }
    // ---- a desktop with a mouse: nothing changes
    {
      const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
      const page = await ctx.newPage(); page.on('pageerror', (e) => errors.push(e.message));
      await page.goto(URL0 + '/index.html?nosw=1'); await ready(page); await startGame(page);
      const s = await page.evaluate(() => ({ touch: G.touchMode, on: PHONE131.on(), cls: document.querySelector('#game').className }));
      check((await rects(page, ['#p131-block'])).length === 0, 'with a mouse there is no Block button');
      check(!s.touch && !s.on && !/p131/.test(s.cls), 'with a mouse the game is as before (' + JSON.stringify(s) + ')');
      check(await page.evaluate(() => { const b = HUD_BTNS.find((x) => x.t === 'CHAR'); hudClick(b.x + 2, b.y + 2); const ok = G.openPanel === 'char'; closeModal(); G.state = 'play'; return ok; }), 'and CHAR on the bar opens the character panel');
      await ctx.close();
    }
    // ---- French for every new line
    {
      const fr = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/story/fr.json'), 'utf8'));
      const bank = fr.s || fr, lines = [];
      const sandbox = { window: {}, document: { readyState: 'loading', addEventListener() {} } };
      require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'js/phone131.js'), 'utf8'), sandbox);
      const ob = {}; require('vm').runInNewContext(fs.readFileSync(path.join(ROOT, 'js/objective131.js'), 'utf8') + ';this.OBJ131 = OBJ131;', Object.assign(ob, { document: { readyState: 'loading', addEventListener() {} } }));
      for (const TX of [sandbox.window.PHONE131.TX, ob.OBJ131.TX]) for (const v of Object.values(TX)) { if (typeof v === 'string') lines.push(v); else Object.values(v).forEach((x) => lines.push(x)); }
      const pats = new Set((fr.p || []).map((x) => x[0]));
      const miss = lines.filter((t) => (/\{\d\}/.test(t) ? !pats.has(t) : !bank[hash(norm(t))]));
      check(miss.length === 0, 'every new line has its French (' + (miss.join(' | ') || 'all ' + lines.length) + ')');
    }
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } finally { await browser.close(); }
  console.log(fails ? `\n${fails} FAILED` : '\nALL PASS');
  process.exit(fails ? 1 : 0);
})();
