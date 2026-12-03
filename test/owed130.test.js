// Phase 130 (js/owed130.js): Greenroot's mill end shut up and frightened, the mail-cart on the Long Common, Abel's turf.
//   PREVIEW_URL=http://127.0.0.1:4242 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/owed130.test.js
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs'), path = require('path');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4242';
const ROOT = path.join(__dirname, '..');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

(async () => {
  // ---- the source and the words
  const src = fs.readFileSync(path.join(ROOT, 'js/owed130.js'), 'utf8');
  check(!/Math\.random/.test(src), 'js/owed130.js throws no dice');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), tags = [...html.matchAll(/<script src="js\/([^"?]+)\.js/g)].map((m) => m[1]);
  check(tags.includes('owed130') && tags[tags.length - 1] === 'mast123', 'js/owed130.js is loaded, and js/mast123.js is still the last script tag');
  const js = ['parish', 'bearings82b'].map((f) => fs.readFileSync(path.join(ROOT, 'js/' + f + '.js'), 'utf8')).join('\n');
  const stale = ['kettles cold, and nobody.', 'Nobody has gone down it since', 'Nobody has been down it since', 'nobody is going down it now', 'chalked under it: nobody'].filter((t) => js.includes(t));
  check(!stale.length, 'no line still says Greenroot is empty, or that nobody uses its road (' + (stale.join(' | ') || 'none') + ')');
  const fr = JSON.parse(fs.readFileSync(path.join(ROOT, 'locales/story/fr.json'), 'utf8')), { hash, norm } = require(path.join(ROOT, 'tools/i18n/lib'));
  const T = require(path.join(ROOT, 'js/owed130.js')), noFr = T.TEXTS.filter((t) => fr.s[hash(norm(t))] == null);
  check(!noFr.length, 'every new line has its French (' + T.TEXTS.length + ' lines; missing: ' + (noFr.slice(0, 3).join(' | ') || 'none') + ')');

  // ---- the game
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(300000); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { let q = 77; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647; });
  await page.goto(URL0 + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 250 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { polling: 250, timeout: 120000 });

  const r = await page.evaluate(() => {
    const out = {}, O = OWED130, gm = G.maps.greenroot, W = gm.w;
    const solid = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (!gm.isSolidCell(x, y)) return false; return true; };
    out.houses = solid(...O.GR.h1) && solid(...O.GR.h2);
    const d1 = gm.cells[O.GR.door1[1] * W + O.GR.door1[0]]; out.door = !!(d1 && d1.door && d1.locked === '__never');
    out.decals = [gm.decals && gm.decals[O.GR.win1[1] * W + O.GR.win1[0]], gm.decals && gm.decals[O.GR.win2[1] * W + O.GR.win2[0]]];
    out.texOk = ['p130_win_a', 'p130_win_b'].every((k) => Engine.textures[k] && Engine.textures[k].length === 4096);
    const kt = gm.entities.find((e) => e.kind === 'npc' && e.id === 'p130_ketty');
    out.ketty = !!kt && Object.keys(NPCS.p130_ketty.topics).length === 4 && !!Engine.sprites.p130_ketty;
    out.kettyAt = kt ? [kt.x, kt.y] : null;
    // the windows: the day's faces and the night's lamps, in the same textures
    const sum = (a) => { let v = 0; for (let i = 0; i < a.length; i++) v = (Math.imul(v, 31) + a[i]) >>> 0; return v; };
    G.tod = 0.5; loadMap('greenroot', { x: 16.5, y: 13.5, dir: -Math.PI / 2 }); const dayA = sum(Engine.textures.p130_win_a);
    const lookDay = G.map.entities.filter((e) => e._p130 === 'win').map((e) => e.look); const slitsDay = G.map.entities.filter((e) => e._p130 === 'slit' && !e.hidden).length;
    G.tod = 0.9; loadMap('greenroot', { x: 16.5, y: 13.5, dir: -Math.PI / 2 }); const nightA = sum(Engine.textures.p130_win_a);
    const lookNight = G.map.entities.filter((e) => e._p130 === 'win').map((e) => e.look); const slitsNight = G.map.entities.filter((e) => e._p130 === 'slit' && !e.hidden).length;
    // the windows stay when the decals switch is turned off (they are people, not an effect), and after a setting change
    const W2 = G.map.w, at = (O.GR.win1[1] * W2 + O.GR.win1[0]);
    const was = GFX.decals; GFX.decals = false; try { if (DECALS.syncAll) DECALS.syncAll(); } catch (e) { /* */ } try { GFX.onChange && 0; } catch (e) { /* */ }
    try { if (typeof GFX.changed === 'function') GFX.changed(); } catch (e) { /* */ }
    loadMap('greenroot', { x: 16.5, y: 13.5, dir: -Math.PI / 2 }); const offKept = !!(G.map.decals && G.map.decals[at] === 'p130_win_a');
    GFX.decals = was; loadMap('greenroot', { x: 16.5, y: 13.5, dir: -Math.PI / 2 }); const onKept = !!(G.map.decals && G.map.decals[at] === 'p130_win_a');
    out.keep = [offKept, onKept];
    out.windows = { slits: [slitsDay, slitsNight], differ: dayA !== nightA, lookDay: lookDay.every((t) => t === O.TX.winDay) && lookDay.length === 2, lookNight: lookNight.every((t) => t === O.TX.winNight) && lookNight.length === 2 };
    G.tod = 0.5;
    // the mail-cart
    const rm = G.maps.p79_road_w, near = (e, p) => Math.hypot(e.x - p[0], e.y - p[1]) < 0.01;
    const cart = rm.entities.find((e) => e.sprite === 'p_cart' && near(e, O.CART.cart)), mare = rm.entities.find((e) => (e.sprite || '').indexOf('p84_pony') === 0 && near(e, O.CART.mare));
    const carter = rm.entities.find((e) => e.kind === 'npc' && e.id === 'p130_carter');
    out.cart = !!cart && !!mare && !!carter && [cart, mare, carter].every((e) => e.until === 'greening');
    out.cartOnRoad = !rm.isSolidCell(O.CART.cart[0] | 0, O.CART.cart[1] | 0) && !rm.isSolidCell(O.CART.mare[0] | 0, O.CART.mare[1] | 0) && !rm.isSolidCell(O.CART.carter[0] | 0, O.CART.carter[1] | 0);
    const q = () => NPCS.p130_carter.quest(G).text;
    G.day = 3; G.tod = 0.5; const before = q(); G.day = 6; G.tod = 0.75; const sixEve = q(); G.day = 6; G.tod = 0.85; const sixNight = q(); G.day = 9; const later = q();
    out.letter = [before === O.TX.letterBefore, sixEve === O.TX.letterBefore, sixNight === O.TX.letterAfter, later === O.TX.letterAfter];
    G.day = 1; G.tod = 0.5;
    // Abel's turf
    const A = NPCS.p29_abel, gold0 = G.player.gold, j0 = G.journal.length;
    const offer = A.quest(G); out.offer = !!offer && offer.text === O.TX.abelOffer && offer.choices && offer.choices.length === 2;
    const said = offer.choices[0].f(); out.took = G.flags.p130_abel === 1 && said === O.TX.abelGo && G.journal.length === j0 + 1;
    out.carrying = A.quest(G).text === O.TX.abelCarrying;
    loadMap('clearing', { x: 12, y: 22, dir: 0 });
    const turf = G.map.entities.find((e) => e._p130 === 'turf'); out.turfLow = !!turf && turf.sprite === 'p130_turf_low' && turf.use === 'p130_turf';
    useDeco(turf); out.turfSet = G.flags.p130_abel === 2 && turf.sprite === 'p130_turf_full';
    const done = A.quest(G) || {}; out.dbg = [G.flags.p130_abel, turf && turf.use, turf && turf.sprite, done.text]; out.done = done.text === O.TX.abelDone && !!done.choices && done.choices.length === 1;
    const paid = out.done ? done.choices[0].f() : null; out.paid = G.flags.p130_abel === 3 && G.player.gold === gold0 + 3 && paid === O.TX.abelPaid;
    out.after = A.quest(G) === null || A.quest(G).text !== O.TX.abelOffer;
    // a save and a load double nothing
    const count = () => Object.values(G.maps).reduce((n, m) => n + m.entities.filter((e) => e._p130 || e.id === 'p130_ketty' || e.id === 'p130_carter' || (e.sprite === 'p_cart' && Math.hypot(e.x - O.CART.cart[0], e.y - O.CART.cart[1]) < 0.01)).length, 0);
    const n0 = count(), snap = snapshotGame(); restoreGame(JSON.parse(JSON.stringify(snap))); out.saved = [n0, count(), G.flags.p130_abel];
    // after the Greening: no errand, and the cart is gone from the road
    G.flags.p130_abel = 0; G.flags.greening = true; out.noOffer = A.quest(G) === null || A.quest(G).text !== O.TX.abelOffer;
    loadMap('p79_road_w', { x: 200, y: 82, dir: 0 }); out.cartGone = G.map.entities.filter((e) => e.until === 'greening' && (e.id === 'p130_carter' || e.sprite === 'p_cart')).every((e) => e.hidden);
    return out;
  });
  check(r.houses, 'Greenroot: two houses of the mill end stand at the north of the green');
  check(r.door, 'one of them has a barred door that never opens');
  check(r.decals[0] === 'p130_win_a' && r.decals[1] === 'p130_win_b' && r.texOk, 'each has a window with a shutter open a finger\'s width (' + r.decals.join(', ') + ')');
  check(r.windows.differ && r.windows.lookDay && r.windows.lookNight && r.windows.slits[0] === 0 && r.windows.slits[1] === 2, 'a face at the window by day, a lamp by night, and the words say which (' + JSON.stringify(r.windows) + ')');
  check(r.keep[0] && r.keep[1], 'the windows stay with the decals switched off and on: they are people, not an effect (' + r.keep.join(',') + ')');
  check(r.ketty, 'the one door that opens: Ketty Gorran, four things to ask her (at ' + JSON.stringify(r.kettyAt) + ')');
  check(r.cart && r.cartOnRoad, 'the Long Common: the mail-cart, its mare and its carter, on open ground, gone after the Greening');
  check(r.letter.every(Boolean), 'the carter has the letter until the clerk climbs the Kestrel\'s ladder on Driftday night, and after that has left it with the Office (' + r.letter.join(',') + ')');
  check(r.offer && r.took && r.carrying, 'Abel offers the turf; taking it sets the errand and the logbook, and he says where it goes');
  check(r.turfLow && r.turfSet, 'by the clamps, the low stack takes the load and is full (' + JSON.stringify(r.dbg) + ')');
  check(r.done && r.paid && r.after, 'Abel pays three sovereigns, once');
  check(r.saved[0] > 0 && r.saved[0] === r.saved[1] && r.saved[2] === 3, 'a save and a load double nothing (' + r.saved.join(', ') + ')');
  check(r.noOffer && r.cartGone, 'after the Greening: no errand, and the cart is gone from the road');
  // every other file's things keep their places: the same maps built without js/owed130.js are a prefix of these
  const lists = async (block) => {
    const pg = await browser.newPage(); pg.setDefaultTimeout(300000);
    if (block) await pg.route('**/js/owed130.js*', (rt) => rt.fulfill({ status: 200, contentType: 'application/javascript', body: '' }));
    await pg.goto(URL0 + '/index.html?nosw=1');
    await pg.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 250 });
    const out = await pg.evaluate(() => { const maps = buildAllMaps(), o = {}; for (const id of ['greenroot', 'p79_road_w', 'clearing']) { const m = maps[id]; o[id] = { base: m.baseCount, ids: m.entities.slice(0, m.baseCount).map((e) => e.kind + ':' + (e.id || e.sprite || e.type) + '@' + e.x.toFixed(2) + ',' + e.y.toFixed(2)) }; } return o; });
    await pg.close(); return out;
  };
  const without = await lists(true), withIt = await lists(false);
  const kept = Object.keys(without).every((id) => without[id].ids.every((s, i) => withIt[id].ids[i] === s));
  const added = Object.keys(without).map((id) => id + ' +' + (withIt[id].base - without[id].base)).join(', ');
  check(kept, 'every thing other files put on these maps keeps its place, so an old save loads as before (' + added + ')');
  check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close();
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
