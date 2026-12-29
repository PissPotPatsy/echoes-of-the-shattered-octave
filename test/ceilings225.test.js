// Phase 225 (the owner, 25 Dec 2026, 21:00: "raise the ceilings in the underground areas I notice how the chord warden and dirge are
// floating through the ceiling"). Run:
//   PREVIEW_URL=http://127.0.0.1:3940 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/ceilings225.test.js
//   WITHOUT=1 leaves js/ceilings225.js out, to see it fail.
// Holds:
//   1. nobody placed, generated, or brought by a scene or a wave goes through a ceiling, on any map: the tallest PAINTED row of every
//      picture each can be shown as, against the lowest ceiling it can walk under (tools/dev/ceilings-lib.js; a door's own cell apart);
//   2. the heights js/ceilings225.js keeps (TOP) are those the paintings have now: a new painting or a taller pose is caught here;
//   3. a door keeps a door's height; rooms differ, and a passage is no higher than the least of them;
//   4. a map come back to (an old save's, a guest's) gets the same ceilings, twice over the same, with no random number drawn;
//   5. nothing of it is in a saved game;
//   6. both views draw them; the chandelier hangs from its own room's ceiling.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), L = require('../tools/dev/ceilings-lib.js');
let fails = 0, passes = 0; const check = (ok, t) => { if (ok) { passes++; console.log('PASS ' + t); } else { fails++; console.log('FAIL ' + t); } };
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), page = await browser.newPage(); page.setDefaultTimeout(600000);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); if (process.env.WITHOUT) await page.route(/ceilings225\.js/, (r) => r.fulfill({ contentType: 'text/javascript', body: '' }));
  await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; }); await L.open(page, process.env.PREVIEW_URL || 'http://127.0.0.1:3000');
  const rows = await page.evaluate(() => C225.everything()), through = rows.filter((r) => r.over > 0.01), say = (l) => l.slice(0, 8).map((r) => `${r.who} in ${r.map} by ${r.over}`).join('; ');
  check(rows.length > 300 && !through.length, `nobody goes through a ceiling: ${rows.length} kinds in ${new Set(rows.map((r) => r.map)).size} roofed places, ${through.length} through` + (through.length ? ' (' + say(through) + ')' : ''));
  const tight = rows.filter((r) => r.kind === 'enemy' && r.over > -0.12); check(!tight.length, 'and every foe has something to spare over its tallest picture ' + say(tight));
  if (!process.env.WITHOUT) {
    const top = await page.evaluate(() => Object.keys(ENEMIES).map((t) => [t, C225.topOf(C225.foe(t)).top, CEIL225.TOP[t] || 0]).filter(([, a, b]) => a > b + 1e-6 || b > a + 0.06)); check(!top.length, 'the heights kept are the heights painted ' + JSON.stringify(top));
    const d = await page.evaluate(() => { const o = {}; for (const id of ['underhedge', 'catacombs', 'malting', 'mausoleum']) { const m = G.maps[id], doors = [], open = new Set(); for (let i = 0; i < m.cells.length; i++) { const c = m.cells[i], x = i % m.w, y = Math.floor(i / m.w); if (c && c.door) doors.push(+m.ceilAt(x, y).toFixed(2)); else if (!c) open.add(+m.ceilAt(x, y).toFixed(2)); } o[id] = { door: Math.max(...doors), rooms: [...open].sort((a, b) => a - b) }; } return o; });
    check(Object.values(d).every((q) => q.door <= 1.2 && q.rooms.length >= 2 && q.rooms[0] >= 1.45), 'a door keeps a doorway\'s height, and the rooms differ ' + JSON.stringify(d));
    const again = await page.evaluate(() => { const rn = Math.random; let n = 0; Math.random = () => { n++; return rn(); }; const sum = (m) => Array.from(m.ceilH || []).map((v) => v.toFixed(3)).join(); const out = []; try { for (const id of ['underhedge', 'catacombs']) { const m = G.maps[id], a = sum(m), built = m._c225.base.h; CEIL225.undo(m); const bare = m.ceilH === built && !m._c225; const did = CEIL225.fit(m), second = CEIL225.fit(m); out.push(a.length > 100 && bare && did && !second && a === sum(m)); } } finally { Math.random = rn; } return { out, n }; });
    check(again.out.every(Boolean) && again.n === 0, 'taken off and measured again, a place has the same ceilings; no random number is drawn ' + JSON.stringify(again));
    // the review of 26 Dec 2026: a fallen stone, a wall broken open, a foe of a mod's, one with a scale of its own
    const cells = await page.evaluate(() => { const o = { stones: 0, plates: [] }, beside = (m, x, y) => { let z = 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + a >= 0 && y + b >= 0 && x + a < m.w && y + b < m.h && !m.get(x + a, y + b)) z = Math.max(z, m.ceilAt(x + a, y + b)); return z; };
      const all = C225.generated(); for (const m of all) { CEIL225.fit(m); for (let i = 0; i < m.cells.length; i++) { const c = m.cells[i], x = i % m.w, y = Math.floor(i / m.w); if (!c || c.door || c.portal) continue; const z = beside(m, x, y); if (!z) continue; if (c.top != null) o.stones++; if (m.ceilAt(x, y) < z - 1e-4) o.plates.push(m.id + ' ' + x + ',' + y); } }
      const v = all.find((m) => /^procdungeon/.test(m.id) && m.cells.some((c) => c && c.resonant)), k = v.cells.findIndex((c) => c && c.resonant), x = k % v.w, y = Math.floor(k / v.w); v.set(x, y, null); const notch = beside(v, x, y) - v.ceilAt(x, y); const refit = CEIL225.fit(v); o.opened = { notch: +notch.toFixed(3), refit, after: +v.ceilAt(x, y).toFixed(2), foes: C225.lowest(v, x, y, true).room };
      ENEMIES['t:great'] = Object.assign({}, ENEMIES.legionnaire, { modded: true, scale: 1.5 }); const m = new GameMap('t225', 't', 9, 9, { ceil: 't_stone', spawn: { x: 1.5, y: 1.5, dir: 0 } }); m.border('t_stone'); m.enemy('t:great', 4.5, 4.5); m.block(4, 2, 't_stone', 0.4); m.block(5, 2, 't_stone', 0.4); CEIL225.fit(m); o.mod = { room: +m.ceilAt(4, 4).toFixed(2), stone: +m.ceilAt(4, 2).toFixed(2), top: C225.topOf(C225.foe('t:great')).top }; delete ENEMIES['t:great'];
      const h = G.maps.p79_howe; o.keeper = { room: +h.ceilAt(22, 3).toFixed(2), top: C225.topOf(C225.foe('quiet', {})).top * 1.45 }; return o; });
    check(cells.stones > 10 && !cells.plates.length, 'over a fallen stone, a pillar, a wall, the ceiling is the room\'s: no plate of the old one hangs there (' + cells.stones + ' stones; ' + cells.plates.slice(0, 4).join('; ') + ')');
    check(cells.opened.notch < 1e-4 && cells.opened.refit === true && cells.opened.foes >= 1.45, 'a wall broken open has no notch over it, and what is behind it is measured again ' + JSON.stringify(cells.opened));
    check(cells.mod.room >= cells.mod.top + 0.1 && cells.mod.stone === cells.mod.room, 'a mod\'s own foe, half as large again, has its room ' + JSON.stringify(cells.mod));
    check(cells.keeper.room >= cells.keeper.top + 0.1, 'the Howe\'s keeper, given its size later, has its room ' + JSON.stringify(cells.keeper));
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
    const save = await page.evaluate(() => { window.requestAnimationFrame = () => 0; loadMap('catacombs', G.maps.catacombs.spawn); const t = JSON.stringify(snapshotGame()), m = G.maps.catacombs, bare = m.ceilAt(31, 12); m.ceilH = null; m._c225 = null; loadMap('catacombs', m.spawn); return { n: t.length, held: t.match(/ceilH|_c225/g), bare, back: m.ceilAt(31, 12) }; });
    check(save.n > 1000 && !save.held && save.bare > 2.5 && save.back === save.bare, 'nothing of it is in a saved game, and a place built bare has it again when you come in ' + JSON.stringify(save));
    const late = await page.evaluate(() => { const o = {}, tav = G.maps.tavern, z = () => +tav.ceilAt(8, 6).toFixed(2); loadMap('p79_howe', G.maps.p79_howe.spawn); const k = G.ents.find((e) => e._p79h === 'keeper'); o.keeper = [+G.map.ceilAt(22, 3).toFixed(2), k.scale];
      loadMap('tavern', tav.spawn); o.empty = z(); const c = tav.cells.find((q) => q && q.portal), out = c.portal; loadMap(out.map, { x: out.x, y: out.y, dir: out.dir }); const f = hydrate({ kind: 'enemy', type: 'legionnaire', x: Engine.cam.x + 0.4, y: Engine.cam.y }); f.state = 'chase'; G.ents.push(f); G.state = 'play';
      transfer({ map: 'tavern', x: tav.spawn.x, y: tav.spawn.y, dir: 0 }); o.followed = z(); o.pending = RULES88.pending.length; RULES88.pending.length = 0; loadMap(out.map, { x: out.x, y: out.y, dir: 0 }); loadMap('tavern', tav.spawn); o.gone = z();
      const r = G.maps.rootvault, roof = () => { const q = r.entities.find((e) => e.use === 'bore'); return +r.ceilAt(q.x | 0, q.y | 0).toFixed(2); }; loadMap('rootvault', r.spawn); const tog = (v) => { GFX.boreHung = v; if (GFX.changed) GFX.changed(); return roof(); }; o.bore = [roof(), tog(false), tog(true)]; return o; });
    check(late.keeper[0] >= cells.keeper.top + 0.15 && late.keeper[1] === 1.45, 'and has it when you come in ' + JSON.stringify(late.keeper));
    check(late.pending === 1 && late.empty === 1.22 && late.followed >= 1.45 && late.gone === 1.22, 'a Legionnaire who follows you into the Boar has room for his halberd from the moment you are in; without him it is the low room it was ' + JSON.stringify(late));
    check(late.bore[0] === 3.4 && late.bore[1] >= 1.45 && late.bore[1] < 3.4 && late.bore[2] === 3.4, 'the Bore\'s chamber: high while it hangs on its chains, a dungeon\'s height when that is switched off, high again ' + JSON.stringify(late.bore));
    const view = await page.evaluate(() => { const m = G.maps.catacombs; Engine.setMap(m); Object.assign(Engine.cam, { x: 31.0, y: 17.5, dir: -Math.PI / 2, pitch: 0 }); const lit = () => { const c = Engine.canvas, w = c.width, px = c.getContext('2d').getImageData(0, 0, w, Math.floor(c.height * 0.2)).data; let n = 0; for (let i = 0; i < px.length; i += 4) if (px[i] + px[i + 1] + px[i + 2] > 0) n++; return n / (px.length / 4); };
      const o = { relief: !!m.relief }; try { Engine.render([], 0.5); o.classic = +lit().toFixed(2); } catch (e) { o.classic = e.message; } const ch = (m2) => (m2._p12r || []).filter((e) => e._p12r.k === 'chand').map((e) => +(m2.ceilAt(e.x | 0, e.y | 0) - (-e.yOff + e.scale)).toFixed(3)); o.chand = ch(G.maps.mausoleum).concat(ch(G.maps.malting), ch(G.maps.cloister)); return o; });
    check(view.relief && view.classic > 0.5 && view.chand.length >= 3 && view.chand.every((v) => Math.abs(v) < 0.02), 'the classic view draws it, and the chandeliers hang from it ' + JSON.stringify(view));
  }
  { const g = await page.evaluate(() => [CEIL225.GLASS.slice().sort().join(), [...new Set(PROPS14.MIRRORS.map((q) => q.map))].sort().join()]); check(g[0] === g[1], 'the rooms with a tall glass are the ones js/props14.js hangs one in ' + JSON.stringify(g)); }
  check(!errors.length, 'no page errors ' + errors.slice(0, 3).join(' | ')); console.log(`ceilings225: ${passes} passed, ${fails} failed`); await browser.close(); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
