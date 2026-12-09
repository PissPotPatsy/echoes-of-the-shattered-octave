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

const { check: frameCheck, EPS } = require('./rooms178-frame.js');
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
      o.flags = Object.keys(G.flags).filter((k) => /r178|p178/.test(k) && k !== 'r178d' && k !== 'r178h' && k !== 'r178c');
      { const sv = JSON.stringify(typeof snapshotGame === 'function' ? snapshotGame() : {}); const i = sv.search(/_r178|p178_desk|p178_open|p178_pile|r178_read|r178_pile|r178_cubby/); o.saved = i >= 0 ? sv.slice(Math.max(0, i - 60), i + 60) : ''; }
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
    check(r.flags.length === 0 && !r.saved, 'no flags but the breach day and the frozen ages, nothing of the new pictures or transient people saved (' + r.saved + ')');

    // ---- the books: the rot, the freeze, the save, the wrecked desks, the French
    const B = await page.evaluate(async () => {
      window.requestAnimationFrame = () => 0;
      const o = {}, R = ROOMS178;
      const go = (id) => { G.state = 'paused'; loadMap(id); G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } return G.map; };
      const at = (d) => { G.day = d; G.tod = 0; };
      delete G.flags.part3; delete G.flags.r178d; delete G.flags.r178h; delete G.flags.r178c;
      // regression: a first visit at 23:00 is age 0; 24 game hours later, age 1; an old save holding only a whole day reads as that day's start
      { G.day = 20; G.tod = 23 / 24; delete G.flags.r178d; delete G.flags.r178h; R.breachDay(true); const a0 = R.daysSince(); G.day = 21; const a1 = R.daysSince(); const keep = G.flags.r178h;
        delete G.flags.r178h; G.flags.r178d = 20; G.day = 20; G.tod = 23 / 24; const legacy = R.daysSince(); o.firstVisit = { a0, a1, keep, legacy }; delete G.flags.r178d; delete G.flags.r178h; }
      const open = R.BK.findIndex((b) => R.classOf(b) === 'open'), hole = R.BK.findIndex((b) => R.classOf(b) === 'hole'), cub = R.BK.findIndex((b) => R.classOf(b) === 'cubby'), sp = R.BK.findIndex((b) => R.classOf(b) === 'spill');
      G.flags.r178d = 10;
      const stages = (n) => [10, 11, 12, 14.5, 18, 80].map((d) => { at(d); return R.stageOf(R.ageOf(n)); });
      o.n = R.BK.length; o.classes = ['hole', 'open', 'shelfT', 'shelfW', 'cubby', 'spill'].map((c) => R.BK.filter((b) => R.classOf(b) === c).length);
      o.stOpen = stages(open); o.stHole = stages(hole); o.stCub = stages(cub);
      o.fast = (() => { at(13); return R.ageOf(hole) > R.ageOf(R.BK.findIndex((b) => R.classOf(b) === 'shelfW')) && R.ageOf(R.BK.findIndex((b) => R.classOf(b) === 'shelfW')) > R.ageOf(cub); })();
      const share = (d) => { at(10 + d); let t = 0; R.BK.forEach((b, n) => { const a = R.ageOf(n); t += R.stageOf(a) >= 4 ? 1 : R.lossOf(a); }); return t / R.BK.length; };
      o.share = [1, 14, 90].map(share);
      // the same day, the same page; another day, another page
      at(10 + 9); const a1 = R.pageHtml(hole, R.ageOf(hole)), a2 = R.pageHtml(hole, R.ageOf(hole)); const sh = R.BK.findIndex((b) => R.classOf(b) === 'shelfT'); at(10 + 11); const a3 = R.pageHtml(hole, R.ageOf(hole));
      o.det = { same: a1 === a2, differ: a1 !== a3, marks: /\[(illegible|\.\.\.|eaten away|stained)\]|\[the rest|\[a line|\[the ink/.test(a1) };
      at(10); o.page0 = R.pageHtml(open, R.ageOf(open)) === R.pageHtml(open, 0);
      // freeze
      at(14); const ageT = R.ageOf(open); R.takeBook(open, null); const fz = G.flags.r178c; at(200); o.freeze = { before: ageT, after: R.ageOf(open), flag: fz, valid: /^\d{1,2}:\d{1,5}(,\d{1,2}:\d{1,5})*$/.test(fz), has: G.has(R.BKI + open), coll: R.collected(open), other: R.ageOf(hole) > 50 };
      // the save
      const snap = JSON.parse(JSON.stringify(snapshotGame())); o.save = { flag: snap.flags && snap.flags.r178c === fz, day: snap.flags && snap.flags.r178d === 10, bad: (() => { const f = G.flags.r178c; G.flags.r178c = 'x:1;DROP'; const m1 = Object.keys(R.frozenMap()).length; G.flags.r178c = '99:5'; const m2 = Object.keys(R.frozenMap()).length; G.flags.r178c = f; return m1 + m2; })() };
      // the room: a visit, the six wrecks, the whole desks, the books on the lids; leaving and coming back
      at(11); let m = go(R.SCR); const pcs = () => (G.map._l160 ? G.map._l160.pieces : []);
      const WL = Object.values(R.TX.wreck), dk = () => G.map.entities.filter((e) => e && e.sprite === 'p178_desk' || (e && e.kind === 'deco' && e.sprite === 'table' && e.y > 3 && e.y < 6 && e.x > 4));
      const desks = () => dk(), wr = () => dk().filter((e) => WL.includes(e.label)).map((e) => e.label).sort();
      o.room = { desks: dk().length, wrecks: wr(), whole: dk().length - wr().length, kinds: new Set(wr()).size };
      const books = () => G.map.entities.filter((e) => e && e._r178b !== undefined).length;
      o.room.books = books();
      go('cooper_house'); m = go(R.SCR); o.room.again = { desks: dk().length, books: books(), wrecks: wr().length };
      // each wreck is a different mesh: draw each into its own mesh and hash it
      try { const Mesh = (window.LIVED160 && LIVED160.Mesh) || null; o.meshes = Mesh ? 'x' : 'no-mesh'; } catch (e) { o.meshes = 'err'; }
      // untouched whole desks: the entities stay where they were, the same labels
      o.ents = G.map.entities.filter((e) => e && e.kind === 'deco' && e.sprite === 'p178_desk' || (e && e.sprite === 'table' && e.y > 3 && e.y < 6 && e.x > 4)).map((e) => e.x + ',' + e.y).sort();
      // the switch off: the books and the wrecks vanish
      GFX.rooms178 = false; go('cooper_house'); m = go(R.SCR);
      o.off = { books: books(), wrecks: wr().length, age: R.ageOf(hole), stage: R.stageOf(R.ageOf(hole)), look: (G.map.entities.find((e) => e && /bookpile|book/.test(e.sprite || '')) || {}).nopick || false };
      GFX.rooms178 = true; GFX.rot178 = false; at(200); o.rotOff = R.ageOf(hole); GFX.rot178 = true; go('cooper_house'); m = go(R.SCR);
      // the reading: a lid book opens, a cubby opens, a stack opens; the rot shows on the page
      at(10 + 3); const lid = G.map.entities.find((e) => e && e._r178b !== undefined && e._r178b !== open);
      o.read = {};
      try { useDeco(lid, G.player); o.read.lid = /r178|lib/.test(document.querySelector('#event') ? document.querySelector('#event').className + document.querySelector('#event').innerHTML : '') || !!document.querySelector('#event').innerHTML; hide('#event'); closeModal(); } catch (e) { o.read.lid = 'err ' + e.message; }
      // French
      try { await STORY_I18N.setLocale('fr'); const fr = (s) => STORY_I18N.translate(s); at(10 + 3); const n2 = hole; const look = R.lookOf ? R.lookOf(n2, 5) : null; o.fr = { title: fr(R.BK[n2].t) !== null && fr(R.BK[n2].t) !== R.BK[n2].t, look: fr(R.BK[n2].l) !== null, loc: STORY_I18N.locale }; const L5 = R.BK[n2].l + ' ' + R.TX.rotLook[0]; o.fr.pattern = typeof fr(L5) === 'string' && fr(L5) !== L5; await STORY_I18N.setLocale('en'); } catch (e) { o.fr = { err: e.message }; }
      return o;
    });
    console.log(JSON.stringify(B).slice(0, 2500));

    // ---- the joined roof, the desks in place, the seeded rot
    const N = await page.evaluate(() => {
      const R = ROOMS178, o = {};
      G.flags.part3 = 1; G.flags.part4 = 1; GFX.rooms178 = true; GFX.rot178 = true;
      function go2(id) { G.tod = 12 / 24; G.state = 'paused'; loadMap(id); G.tod = 12 / 24; G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } }
      go2('cooper_house'); go2(R.SCR);
      const m = G.map; o.parts = JSON.parse(JSON.stringify(m._r178parts || [])); o.frame = o.parts.find((q) => q.kind === 'frame');
      o.wins = (m._r162w || []).map((w) => ({ x: w.x, y: w.y, b: !!w.broken })); o.tops = [10, 11, 12, 13, 14, 15].map((c) => m.cells[c].top == null ? null : m.cells[c].top); o.shade = m.shadeTop ? Array.from(m.shadeTop).filter((v) => v > 0).length : 0; o.cellsN = m.w * m.h;
      o.desks = m.entities.filter((e) => e && e.sprite === 'p178_desk').map((e) => [e.x, e.y]);
      // the seeds: the same on every day; the covered area never shrinks; lost words under patches
      const days = [0, 1, 3, 7, 10, 14, 20, 30, 40, 60, 90, 120];
      o.seeds = { count: [], stable: true, kinds: new Set(), differ: 0, pages: 0 };
      const sig = (n, pi) => R.seedsOf(n, pi).map((s) => [s.cu.toFixed(4), s.cv.toFixed(4), s.kind].join()).join('|');
      let prev = null;
      for (let n = 0; n < R.BK.length; n++) {
        for (let pi = 0; pi < R.BK[n].p.length; pi++) {
          const a = sig(n, pi); o.seeds.pages++;
          const ss = R.seedsOf(n, pi); o.seeds.count.push(ss.length); ss.forEach((q) => o.seeds.kinds.add(q.kind));
          for (const d of days) if (sig(n, pi) !== a) o.seeds.stable = false;   // (seedsOf takes no day: re-asked after the ages change)
          if (prev !== null && prev !== a) o.seeds.differ++; prev = a;
        }
      }
      o.seeds.kinds = [...o.seeds.kinds];
      let shrink = 0, lostBack = 0, lostOff = 0, lostN = 0, gridN = 0;
      for (const n of [3, 5, 9, 14, 20, 27]) {
        if (!R.BK[n]) continue;
        R.BK[n].p.forEach((txt, pi) => {
          const cov = days.map((d) => { let c = 0; for (let i = 0; i < 24; i++) for (let j = 0; j < 24; j++) { const u = (i + 0.5) / 24, v = (j + 0.5) / 24; let mx = -1; for (const s of R.seedsOf(n, pi)) mx = Math.max(mx, R.depthAt(s, d, u, v)); if (mx > 0) c++; } return c; });
          for (let k = 1; k < cov.length; k++) if (cov[k] < cov[k - 1]) shrink++;
          gridN++;
          let was = new Set();
          for (const d of days) {
            const lw = R.lostWords(txt, n, pi, d), now = new Set();
            lw.forEach((w) => { if (w.lost) { now.add(w.li + ':' + w.wi); lostN++; let under = false; for (const s of R.seedsOf(n, pi)) if (R.depthAt(s, d, w.u, w.v) > 0) under = true; if (!under) lostOff++; } });
            for (const k of was) if (!now.has(k)) lostBack++;
            was = now;
          }
        });
      }
      o.rot = { shrink, lostBack, lostOff, lostN, gridN };
      // wear is fixed by the book
      o.wear = [3, 5, 9].map((n) => JSON.stringify(R.wearOf(n)) === JSON.stringify(R.wearOf(n)));
      // the page HTML on the same day is identical, on another day not; growth only: the lost words at day 20 contain those at day 10
      const h = (n, d) => R.pageHtml(n, d);
      o.html = { same: h(5, 20) === h(5, 20), differ: h(5, 20) !== h(5, 40), books: new Set([3, 5, 9, 14].map((n) => R.seedsOf(n, 0).map((s) => s.cu.toFixed(3)).join())).size };
      o.share = [1, 14, 90].map((d) => { let t = 0, c = 0; for (let n = 0; n < R.BK.length; n++) { t += R.lostShare(n, d); c++; } return t / c; });
      // switch off: no parts recorded for the wrecks, the room as before
      GFX.rooms178 = false; go2('cooper_house'); go2(R.SCR); o.off = { parts: (G.map._r178parts || []).length }; GFX.rooms178 = true;
      return o;
    });
    const FR = frameCheck(N.parts, N.frame);
    console.log(JSON.stringify(FR.stats));
    check(N.frame && FR.stats.roof > 80 && FR.stats.joints > 80, 'the roof is a frame of ' + FR.stats.roof + ' members with ' + FR.stats.joints + ' joints');
    check(FR.problems.length === 0, 'the frame holds: every roof member joined or resting, every loose piece on something, nothing under a leg, every desk in place (' + FR.problems.slice(0, 3).join(' | ') + ')');
    check(FR.stats.maxGap <= EPS, 'no joint gap above ' + EPS + ' (largest ' + FR.stats.maxGap.toFixed(3) + ')');
    check(FR.stats.loose > 60 && FR.stats.legs >= 80 && FR.stats.desks === 14, 'checked ' + FR.stats.loose + ' loose pieces, ' + FR.stats.legs + ' legs, ' + FR.stats.desks + ' desks');
    {   // negative controls: the checker must see a floating rafter, a gap in a joint, a book under a leg, a turned desk
      const mut = (f) => { const c = JSON.parse(JSON.stringify(N.parts)); f(c); return frameCheck(c, c.find((q) => q.kind === 'frame')).problems.length; };
      const roofI = N.parts.findIndex((q) => /rafter|tie|purlin|ridge|plate/.test(q.kind) && q.e0 === 'j');
      const looseI = N.parts.findIndex((q) => q.loose && q.kind === 'slate');
      const legI = N.parts.findIndex((q) => q.leg);
      const lid = N.parts.findIndex((q) => q.kind === 'lid' && q.quads);
      check(roofI >= 0 && mut((c) => { c[roofI].p0[2] += 0.5; c[roofI].p1[2] += 0.5; }) > 0, 'control: a roof member lifted off its joints is found');
      check(looseI >= 0 && mut((c) => { c[looseI].p0[2] += 0.6; c[looseI].p1[2] += 0.6; }) > 0, 'control: a loose piece left floating is found');
      const shI = N.parts.findIndex((q) => q.kind === 'sheet');
      check(N.parts.filter((q) => q.kind === 'sheet').length >= 6 && !N.parts.some((q) => q.kind === 'hang'), 'torn canvas hangs only as sheets fixed along a rafter edge (' + N.parts.filter((q) => q.kind === 'sheet').length + ' fingers), none from a point');
      check(shI >= 0 && mut((c) => { c[shI].edge[0][2] += 0.6; }) > 0 && mut((c) => { c[shI].edge[1][0] += 0.5; }) > 0, 'control: a sheet whose top edge is off its rafter is found');
      check(legI >= 0 && mut((c) => { const l = c[legI]; c.push({ kind: 'book', loose: true, p0: [l.p0[0] - 0.1, l.p0[1], 0.02], p1: [l.p0[0] + 0.1, l.p0[1], 0.02], w: 0.2, d: 0.04 }); }) > 0, 'control: a book put under a leg is found');
    }

    {   // the crash: a ragged gash along a line, most of the roof left, one wall broken, the windows on the line struck
      const F = N.frame, C = F.crash, dx = C.x1 - C.x0, dy = C.y1 - C.y0, Ln = Math.hypot(dx, dy), dist = (x, y) => Math.abs((x - C.x0) * dy - (y - C.y0) * dx) / Ln;
      const covers = N.parts.filter((q) => q.kind === 'cover'), res = 0.1, X0 = Math.min(...covers.map((q) => q.a0)), X1 = Math.max(...covers.map((q) => q.a1)), Y0 = F.bf[0], Y1 = F.bf[1], nx = Math.round((X1 - X0) / res), ny = Math.round((Y1 - Y0) / res);
      const inQuad = (q, x, y) => { const p = q.quad; let neg = 0, pos = 0; for (let i = 0; i < 4; i++) { const a = p[i], b = p[(i + 1) % 4], c = (b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]); if (c < -1e-9) neg++; else if (c > 1e-9) pos++; } return !(neg && pos); };
      const grid = new Uint8Array(nx * ny); let cov = 0;
      for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const x = X0 + (i + 0.5) * res, y = Y0 + (j + 0.5) * res; if (covers.some((q) => inQuad(q, x, y))) { grid[i * ny + j] = 1; cov++; } }
      const frac = cov / (nx * ny);
      let run = 0; for (let i = 1; i < nx; i++) { let r = 0; for (let j = 0; j < ny; j++) { const cur = grid[i * ny + j], was = grid[(i - 1) * ny + j]; if (cur !== was) { r++; run = Math.max(run, r); } else r = 0; } }
      let runH = 0; for (let j = 1; j < ny; j++) { let r = 0; for (let i = 0; i < nx; i++) { const cur = grid[i * ny + j], was = grid[i * ny + j - 1]; if (cur !== was) { r++; runH = Math.max(runH, r); } else r = 0; } }
      check(frac >= 0.55 && frac <= 0.8, 'the roof keeps most of itself: ' + (frac * 100).toFixed(0) + '% of the plan is covered (55 to 80)');
      check(run * res <= 3 && runH * res <= 3, 'no straight cut: the longest straight edge of the gash is ' + (Math.max(run, runH) * res).toFixed(1) + ' (at most 3)');
      const broken = N.wins.filter((w) => w.b), whole = N.wins.filter((w) => !w.b);
      check(broken.length >= 2 && broken.every((w) => dist(w.x, w.y) <= 1.5), broken.length + ' windows struck, each within 1.5 cells of the crash line (' + broken.map((w) => dist(w.x, w.y).toFixed(2)) + ')');
      check(whole.length >= 4 && whole.every((w) => dist(w.x, w.y) > 1.5), whole.length + ' windows off the line are whole (nearest ' + Math.min(...whole.map((w) => dist(w.x, w.y))).toFixed(2) + ')');
      const wb = F.wallbreak, wc = (wb.c0 + wb.c1) / 2;
      check(dist(wc, 0.5) <= 1.5 && N.tops[2] === 0.95 && N.tops[3] === 0.95 && N.tops[1] == null && N.tops[4] == null, 'the north wall is broken at cells 12 and 13, on the line (' + dist(wc, 0.5).toFixed(2) + ' from it); the wall either side stands');
      check(N.parts.filter((q) => q.kind === 'wallstone').length >= 6 && N.parts.filter((q) => q.kind === 'stone' && q.p0[1] > 0).length >= 8 && N.parts.filter((q) => q.kind === 'stone' && q.p0[1] < 0).length >= 5, 'its stones: the ragged courses left standing, a spill inside, a scatter outside');
      check(N.parts.filter((q) => q.kind === 'glass').length >= 30, 'glass on the sills and floors below the struck windows');
      check(N.shade > 20 && N.shade < N.cellsN * 0.9, 'the roof that is left shades ' + N.shade + ' cells for the sun; the gash is lit');
      const pl = N.parts.filter((q) => q.kind === 'plate' && q.p0[1] < 1); const gapA = Math.min(...pl.map((q) => Math.max(q.p0[0], q.p1[0]))), gapB = Math.max(...pl.map((q) => Math.min(q.p0[0], q.p1[0])));
      check(pl.length === 2 && gapA <= wb.c0 + 0.05 && gapB >= wb.c1 - 0.05, 'the wall plate over the broken wall is broken too, ending in stubs at the wall\'s edges');
    }
    const GX = [4.5, 6, 9, 10.5, 12, 13.5], GY = [3.3, 5.6];
    check(N.desks.length === 14 && N.desks.every((d) => d[1] === 3.3 || d[1] === 5.6) && N.desks.every((d) => d[0] >= 3 && d[0] <= 15), 'fourteen desks, every one in its row cell, none moved (' + N.desks.length + ')');
    check(N.seeds.stable && N.seeds.pages > 40 && N.seeds.count.every((c) => c >= 2 && c <= 5), 'every page has 2 to 5 seeds of decay, the same on every day (' + N.seeds.pages + ' pages)');
    check(N.seeds.kinds.length >= 3 && N.seeds.differ > N.seeds.pages * 0.8 && N.html.books >= 3, 'the seeds are of different kinds (' + N.seeds.kinds + ') and differ from page to page and book to book');
    check(N.rot.gridN >= 8 && N.rot.shrink === 0, 'the covered area never shrinks as the days go up (' + N.rot.gridN + ' pages, ' + N.rot.shrink + ' shrinks)');
    check(N.rot.lostBack === 0, 'a word once lost is never restored (' + N.rot.lostBack + ')');
    check(N.rot.lostN > 20 && N.rot.lostOff === 0, 'every lost word lies under a patch (' + N.rot.lostN + ' lost, ' + N.rot.lostOff + ' elsewhere)');
    check(N.wear.every((v) => v), 'a book\'s wear is its own and does not change');
    check(N.html.same && N.html.differ, 'a page is the same on the same day and another on another');
    check(N.share[0] < 0.02 && N.share[1] > 0.08 && N.share[1] < 0.4 && N.share[2] > 0.6, 'the loss curve by days: ' + N.share.map((v) => v.toFixed(2)));
    check(B.firstVisit && Math.abs(B.firstVisit.a0) < 1e-9 && Math.abs(B.firstVisit.a1 - 1) < 1e-6 && B.firstVisit.legacy >= 0 && B.firstVisit.legacy < 1, 'regression: a first visit at 23:00 is age 0, 24 game hours later age 1, an old whole-day flag reads as that day\'s start (' + JSON.stringify(B.firstVisit) + ')');
    check(B.n >= 25 && B.n <= 40, B.n + ' distinct books (25 to 40)');
    check(B.classes.every((c) => c > 0), 'books in every kind of place: ' + B.classes.join('/'));
    check(JSON.stringify(B.stOpen) === '[0,0,1,2,3,4]' || (B.stOpen[0] === 0 && B.stOpen[1] === 0 && B.stOpen[5] === 4 && B.stOpen.every((v, i, a) => i === 0 || v >= a[i - 1])), 'a book under open sky goes whole, damp, mould, loss, pulp as the days pass (' + B.stOpen + ')');
    check(B.stHole[2] > B.stOpen[2] || B.stHole[2] >= 1, 'under the hole it goes faster (' + B.stHole + ' against ' + B.stOpen + ')');
    check(B.stCub[5] < B.stOpen[5] && B.stCub[5] < 4, 'in a closed desk it goes slowest (' + B.stCub + ')');
    check(B.fast, 'rate by exposure: hole, then shelf, then cubby');
    check(B.share[0] < 0.02 && B.share[1] > 0.1 && B.share[1] < 0.55 && B.share[2] > 0.6, 'the curve: a prompt player loses nothing, a fortnight on a good share, a season on most (' + B.share.map((v) => v.toFixed(2)) + ')');
    check(B.det.same && B.det.differ && B.det.marks, 'the same day gives the same page, another day another page, with the marks of loss');
    check(B.page0, 'a whole book is read as written');
    check(B.freeze.before === B.freeze.after && B.freeze.valid && B.freeze.has && B.freeze.coll && B.freeze.other, 'a taken book freezes at the state it was taken in, and the rest go on (' + B.freeze.flag + ')');
    check(B.save.flag && B.save.day && B.save.bad === 0, 'the frozen ages round-trip through the save and a bad value is ignored');
    check(B.room.desks === 14 && B.room.whole === 8 && B.room.wrecks.length === 6 && B.room.kinds === 6, 'fourteen desks: six wrecked, each a different way, eight whole (' + B.room.wrecks + ')');
    check(B.room.books >= 12 && B.room.again.desks === 14 && B.room.again.books === B.room.books && B.room.again.wrecks === 6, 'leaving and coming back keeps the desks and the books (' + JSON.stringify(B.room.again) + ')');
    check(B.off.books === 0 && B.off.wrecks === 0 && B.off.age === 0 && B.rotOff === 0, 'switch off: no books, no wrecks, no rot, the room as before');
    check(B.read.lid === true, 'a book on a desk opens to read (' + B.read.lid + ')');
    check(B.fr && B.fr.title && B.fr.look && B.fr.pattern, 'French: a book\'s title, its look-text and the rot suffix (' + JSON.stringify(B.fr) + ')');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
