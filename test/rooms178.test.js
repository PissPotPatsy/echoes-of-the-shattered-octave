// Phase 178: the scriptorium roofless, and Tobit Dree's house (8 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/rooms178.test.js
// Static: no random numbers; nothing saved. Browser: the scriptorium is roofless (outdoor, no ceiling, fourteen desks, windows,
// cold stoves, the library books kept); the switch off gives the old room; Tobit's door is shut by day and open at night, he is
// on the porch by day, walks in at dusk, sits and eats, and the house is lived in; story order; French; no flags; no errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/rooms178.js');
check(!/Math\.random|localStorage/.test(src), 'rooms178 uses no random numbers and saves nothing');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /lived160|rooms16/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 178; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof ROOMS178 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Room Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {};
      const go = (id, h) => { G.tod = h / 24; G.state = 'paused'; loadMap(id); G.tod = h / 24; G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } return G.mapId === id ? G.map : null; };
      const run = (sec, h) => { for (let i = 0; i < sec / 0.05; i++) { const t = G.tod; G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; update(0.05); G.tod = h !== undefined ? h / 24 : t + 0.05 / (90 * 24); } };
      const desks = (m) => m.entities.filter((e) => e && e.kind === 'deco' && (e.sprite === 'table' || e.sprite === 'p178_desk') && !e.hidden && e.y > 3 && e.y < 6 && e.x > 4).length;
      G.flags.part3 = 1;
      const R = ROOMS178;
      // --- the scriptorium on
      let m = go(R.SCR, 12); run(0.5);
      o.on = { outdoor: !!m.outdoor, ceil: m.ceil, desks: desks(m), win: (m._r162w || []).length, l160: !!m._l160, hearths: m._l160 ? m._l160.pieces.filter((p) => p.t === 'hearth').map((p) => p.lit === false ? 'cold' : 'lit') : null, books: m.entities.filter((e) => e && /book|shelf/.test(e.sprite)).length, third: m.entities.some((e) => e && /third desk/.test(e.label || '')), sable: R.SABLE, ash: (() => { const a = m._l160.stat, hs = m._l160.pieces.filter((p) => p.t === 'hearth'); let ember = 0; for (let i = 0; i < a.length; i += 12) if (a[i + 9] === 3 && a[i + 6] > 0.7 && hs.some((p) => Math.hypot(a[i] - p.x, a[i + 1] - p.y) < 1.2)) ember++; return hs.length === 2 && ember === 0; })() };
      o.on.named = m.entities.some((e) => e && /Sable/.test(e.label || ''));
      // --- the switch off
      GFX.rooms178 = false; m = go('cooper_house', 12); m = go(R.SCR, 12); run(0.3);
      o.off = { outdoor: !!m.outdoor, ceil: m.ceil, desks: desks(m), hearths: m._l160 ? m._l160.pieces.filter((p) => p.t === 'hearth').map((p) => p.lit === false ? 'cold' : 'lit') : null };
      GFX.rooms178 = true; m = go('cooper_house', 12); m = go(R.SCR, 12);
      o.back = { outdoor: !!m.outdoor, desks: desks(m) };
      delete G.flags.part3;   // (Stillwater is only there before the Greening: the gate for his hours is the story's own)
      // --- the porch by day
      const land = (h) => go(R.LAND, h);
      const pel = (m) => m.entities.find((e) => e && e.id === 'p16f_pellam' && !e.transient);
      const door = (m) => m.get(24, 7);
      m = land(12); run(1, 12); o.day = { locked: door(m).locked, hidden: !!pel(m).hidden, near: Math.hypot(pel(m).x - 24.5, pel(m).y - 8.7) < 0.5 };
      // --- dusk: he walks in
      G.tod = 18.46 / 24; m = land(18.46); const e = pel(m);
      const trail = []; let first = null;
      for (let i = 0; i < 4000; i++) { const t = G.tod; G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; update(0.05); G.tod = t + 0.05 / (90 * 24); trail.push([e.x, e.y, !!e.hidden]); if (G.tod * 24 >= 18.4 && first === null) first = trail.length; if (G.tod * 24 > 18.7) break; }
      o.dusk = { h: +(G.tod * 24).toFixed(2), hidden: !!e.hidden, locked: door(m).locked, portal: !!(door(m).portal && door(m).portal.map === R.TOB), moved: trail.some((t) => Math.hypot(t[0] - 24.5, t[1] - 8.7) > 0.4), steps: trail.length };
      // --- inside, seated and eating
      m = go(R.TOB, 19.2); run(1.5, 19.2);
      const sat = m.entities.find((q) => q && q._r178 && q.kind === 'npc');
      o.in = { found: !!sat, state: sat && sat._l160p && sat._l160p.state, name: m.name, outdoor: !!m.outdoor, pieces: m._l160 ? m._l160.pieces.map((p) => p.t).join(',') : '', labels: m.entities.filter((q) => q && q.label).map((q) => q.label).join(' | '), items: m._l160 && m._l160.dynKey || '' };
      const drawer = m.entities.find((q) => q && /drawer/.test(q.label || ''));
      o.in.drawerLook = !!drawer; o.in.drawerUsable = !!(drawer && (drawer.onUse || drawer.loot || drawer.container));
      // --- the bed at night
      m = go(R.TOB, 23); run(1, 23);
      o.night = { sat: m.entities.some((q) => q && q._r178 && q.kind === 'npc' && q._l160p && (q._l160p.state === 'sit')), bed: (m.entities.find((q) => q && /Tobit Dree, asleep/.test(q.label || '')) ? 1 : 0) };
      // --- the porch at night, door open; out at morning
      m = land(23); run(0.5, 23); o.nightDoor = { locked: door(m).locked, hidden: !!pel(m).hidden };
      m = land(9); run(1, 9); o.morning = { locked: door(m).locked, hidden: !!pel(m).hidden };
      // --- story order: not reachable, he stays as flume16 left him
      const rt = LIFE155.reachTime; LIFE155.reachTime = () => false;
      try { m = land(23); run(1, 23); o.order = { locked: door(m).locked, hidden: !!pel(m).hidden }; } finally { LIFE155.reachTime = rt; }
      // --- french
      o.texts = R.TEXTS;
      o.flags = Object.keys(G.flags).filter((k) => /r178|p178/.test(k));
      { const sv = JSON.stringify(typeof snapshotGame === 'function' ? snapshotGame() : {}); const i = sv.search(/_r178|p178_desk|p178_open|p178_pile/); o.saved = i >= 0 ? sv.slice(Math.max(0, i - 60), i + 60) : ''; }
      return o;
    });
    console.log(JSON.stringify(r, null, 1).slice(0, 3500));
    check(r.on.outdoor && r.on.ceil === 'p178_open' && r.on.l160, 'the scriptorium is roofless: outdoor, no ceiling, the 3D pass on');
    check(r.on.desks === 14, 'fourteen desks (' + r.on.desks + ')');
    check(r.on.win === 7, 'narrow windows down both sides: three north, four south (' + r.on.win + ')');
    check(r.on.hearths && r.on.hearths.length >= 2 && r.on.hearths.every((h) => h === 'cold'), 'both stoves cold (' + r.on.hearths + ')');
    check(r.on.ash, 'the east stove has its ash and no embers glow');
    check(r.on.third && !r.on.named, 'Sable\'s desk marked by its place only, never named');
    check(!r.off.outdoor && r.off.ceil !== 'p178_open' && r.off.desks === 8 , 'the switch off gives the old room: roofed, eight desks (' + JSON.stringify(r.off) + ')');
    check(r.off.hearths && r.off.hearths.some((h) => h === 'lit'), 'switch off: the east stove is lit as before');
    check(r.back.outdoor && r.back.desks === 14, 'switching on again brings the roofless room back');
    check(r.day.locked && !r.day.hidden && r.day.near, 'by day the door is shut and Tobit is on his porch');
    check(r.dusk.moved && r.dusk.hidden && !r.dusk.locked && r.dusk.portal, 'at dusk he walks in and the door is open to the house');
    check(r.in.found && (r.in.state === 'sit' || r.in.state === 'coming') && r.in.name === 'The Lockkeeper\'s House', 'at night he is in the house, seated (' + r.in.state + ')');
    check(/bed/.test(r.in.pieces) && /hearth/.test(r.in.pieces), 'the house is lived in: 3D bed and hearth (' + r.in.pieces + ')');
    check(r.in.drawerLook && !r.in.drawerUsable, 'the drawer of keys: looked at, never opened');
    check(r.night.bed === 1, 'in the small hours he is asleep in the bed');
    check(!r.nightDoor.locked && r.nightDoor.hidden, 'the porch at night: the door open, Tobit inside');
    check(r.morning.locked && !r.morning.hidden, 'in the morning he is on the porch again and the door is shut');
    check(r.order.locked && !r.order.hidden, 'story order: when the places are not yet reachable he stays as before');
    { let miss = ['(unread)']; try { const { hash, norm } = require('../tools/i18n/lib'); const d = JSON.parse(read('locales/story/fr.json')); miss = r.texts.filter((t) => d.s[hash(norm(t))] == null); } catch (e) { miss = [e.message]; }
      check(r.texts.length >= 15 && miss.length === 0, 'every new line has its French (' + r.texts.length + ' lines, missing: ' + miss.slice(0, 2).join(' | ') + ')'); }
    check(r.flags.length === 0 && !r.saved, 'no flags, nothing of the new pictures or transient people saved (' + r.saved + ')');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
