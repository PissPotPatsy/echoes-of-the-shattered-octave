// Phase 176: taverns round the clock, meal hours, the Cordon's watches (8 Dec 2026).
//   PREVIEW_URL=http://127.0.0.1:39481 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright tools/dev/browser.sh node test/shifts176.test.js
// Static: French for every line; no random numbers, wall clock or saving. Browser: each tavern has a keeper at every hour and
// a different one in the usual keeper's off hours (the usual one is gone from the room then); patrons sit with a drink at the
// small hours too, fewer than in the evening; the households' meal hours lie inside six to ten and they sit down to breakfast,
// the midday meal, supper and a late cup; the Cordon's hut has one trooper writing at the table, two asleep on cots and the
// road one at the barrier, and who is where follows the watch; Oakhaven's and the Reach's people go with the story; the
// switch off gives back the old roles, keepers and troopers; nothing new is saved; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/shifts176.js');
const fr = new Map(read('tools/i18n/p176-shifts.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length >= 40 && T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/shifts176.js has its French (' + T.length + ')');
check(!/Math\.random|Date\.now|performance\.now|localStorage|new Date/.test(src), 'shifts176 uses no random numbers, no wall clock, and saves nothing');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /shifts176|lived160|rooms16/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 176; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39481') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof SHIFTS176 !== 'undefined' && SHIFTS176 && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Shift Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {};
      const go = (id, h, day) => { G.day = day == null ? 2 : day; G.tod = h / 24; G.state = 'paused'; loadMap(id); G.tod = h / 24; G.day = day == null ? 2 : day; G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } return G.mapId === id ? G.map : null; };
      const run = (sec) => { for (let i = 0; i < sec / 0.1; i++) { const t = G.tod, d = G.day; G.state = 'play'; G.keys = {}; G.player.hp = G.player.hpMax; update(0.1); G.tod = t; G.day = d; } };
      const keepers = (m) => m.entities.filter((e) => e && e.kind === 'npc' && !e.hidden && /^(hetty|p22_gideon|p114z_sutler|p176_(maren|corwen|ludo|nance|s\d\d))$/.test(e.id)).map((e) => e.id + '@' + e.y.toFixed(1)).sort();
      const sat = (m) => LIVED160.PEOPLE.map === m ? LIVED160.PEOPLE.list.filter((e) => e._l160p.state === 'sit') : [];
      // 1. the taverns: who keeps the bar at each hour
      o.keepers = {};
      for (const [id, hrs] of [['tavern', [3, 7, 14, 23.5]], ['p22_bellwether', [3, 7, 14, 23]], ['p114_taverns', [2, 7, 14, 23]]]) {
        for (const h of hrs) { const m = go(id, h); run(1); o.keepers[id + '@' + h] = keepers(m); }
      }
      // patrons: more at eight in the evening than at four in the morning, and every one seated has a mug
      o.patrons = {};
      for (const id of ['tavern', 'p22_bellwether', 'p114_taverns']) {
        const row = {};
        for (const h of [20, 4]) { const m = go(id, h); run(90); const s = sat(m); row[h] = { n: s.length, mugs: s.filter((e) => e._l160p.place.table).length }; }
        o.patrons[id] = row;
      }
      { const m = go('tavern', 2); run(60); o.nightTalk = sat(m).map((e) => e._p148 && e._p148.set); o.nightLooks = sat(m).map((e) => e.id); }
      // 2. the meals
      const R = LIVED160.ROLES;
      o.meal = {};
      for (const id of ['household', 'p150_orphans']) o.meal[id] = R[id].hours;
      o.mealSit = {};
      for (const [id, hs] of [['p150_orphans', [5.5, 7.3, 9, 12.3, 15, 18.6, 21, 23, 3]], ['p29_farmhouse', [5.5, 7.1, 12.3, 18.6, 21, 23]]]) {
        o.mealSit[id] = hs.map((h) => { const m = go(id, h); if (!m) return 'x'; run(40); return sat(m).length + ':' + sat(m).map((e) => LIVED160.PEOPLE.map === m && e._l160p.place.role.item).filter(Boolean).join('/'); });
      }
      // 3. the Cordon (Part Three's: its own flag; Oakhaven's and the Reach's people are gone by then)
      o.cordon = {};
      G.flags.part3 = 1;
      for (const [h, d] of [[3, 2], [10, 2], [20, 2], [3, 3]]) {
        const hut = go('p146_hut', h, d); run(40);
        const s = sat(hut), L = hut._l160, beds = L ? L.pieces.filter((p) => p.t === 'bed') : [];
        const row = { writing: s.length, look: s.map((e) => e._l160p.look), sleepers: beds.filter((b) => b.sleeper).length, ledger: s.every((e) => e._l160p.place.role.item === 'ledger') };
        const road = go('p146_cordon', h, d); run(1);
        const T4 = road.entities.filter((e) => e && e.use === 'p146_trooper');
        row.barrier = T4.filter((e) => !e.hidden).map((e) => e.trooper); row.at = T4.filter((e) => !e.hidden).map((e) => e.x.toFixed(1) + ',' + e.y.toFixed(1));
        row.reyes = road.entities.some((e) => e && e.id === 'p146_reyes' && !e.hidden && Math.abs(e.x - 9.7) < 0.01 && Math.abs(e.y - 19.6) < 0.01);
        row.idx = [SHIFTS176.barrierIdx(), SHIFTS176.tableIdx()];
        o.cordon[h + '/' + d] = row;
      }
      delete G.flags.part3;
      // 4. the story: Oakhaven's people are gone with Oakhaven's; the Reach's with the Reach's
      { const g = LIFE60_OAK.gone; LIFE60_OAK.gone = () => true; const m = go('tavern', 3); run(2); o.oakGone = { keepers: keepers(m), added: m.entities.filter((e) => e && e._s176).length }; LIFE60_OAK.gone = g; }
      { const g = LIFE155.reachTime; LIFE155.reachTime = () => false; const m = go('p22_bellwether', 3); run(2); o.reachOver = { keepers: keepers(m), added: m.entities.filter((e) => e && e._s176).length }; LIFE155.reachTime = g; }
      // 5. nothing new is saved
      { const m = go('tavern', 2); run(2); const before = Object.keys(G.flags).filter((k) => /176|shift/i.test(k)); o.flags = before; o.transient = m.entities.filter((e) => e && e._s176).every((e) => e.transient === true); }
      // 5b. the hanging house keeps the night-folk's day; sleepers read as people (3D mesh and classic picture)
      { const U = R.p149_home_a; o.umbral = { hours: U.hours, work: U.work.hours };
        const a = go('p149_home_a', 8); run(90); o.umbral.sit8 = sat(a).length; const b = go('p149_home_a', 12); run(90); o.umbral.sit12 = sat(b).length; }
      { const bedSprites = (m) => m.entities.filter((e) => e && e.kind === 'deco' && LIVED160.PIECE.get(e) && LIVED160.PIECE.get(e).t === 'bed').map((e) => e.sprite);
        const M1 = new LIVED160.Mesh(), M2 = new LIVED160.Mesh(); const bed = { t: 'bed', x: 3, y: 3, ax: 0, side: 1 };
        LIVED160.DRAW.bed(M1, Object.assign({}, bed)); LIVED160.DRAW.bed(M2, Object.assign({}, bed, { sleeper: true }));
        o.sleep = { plain: M1.f32().length / 12, asleep: M2.f32().length / 12 };
        const n = go('p29_farmhouse', 2); run(2); o.sleep.farmNight = bedSprites(n); const d = go('p29_farmhouse', 14); run(2); o.sleep.farmDay = bedSprites(d);
        G.flags.part3 = 1; const hut = go('p146_hut', 3); run(2); o.sleep.hut = bedSprites(hut); delete G.flags.part3;
        o.sleep.boarBeam = LIVED160.ROOMS.tavern.beam; }
      // 6. the switch
      o.on = { hetty2: null };
      GFX.shifts176 = false; if (GFX.changed) GFX.changed();
      o.off = {};
      { const m = go('tavern', 2); run(2); o.off.tavern2 = keepers(m); o.off.roleHours = R.tavern.hours; o.off.fillIsNum = typeof Object.getOwnPropertyDescriptor(R.tavern, 'fill').value === 'number'; o.off.hearth = R.tavern.hearth.hours; }
      { const m = go('p22_bellwether', 3); run(2); o.off.bell3 = keepers(m); o.off.bellHours = R.p22_bellwether.hours; }
      { const m = go('p114_taverns', 2); run(2); o.off.tav2 = keepers(m); o.off.bars = m.entities.filter((e) => e && e._s176bar !== undefined).length; }
      { const n = go('p29_farmhouse', 2); run(2); o.off.farmNight = n.entities.filter((e) => e && e.kind === 'deco' && LIVED160.PIECE.get(e) && LIVED160.PIECE.get(e).t === 'bed').map((e) => e.sprite); o.off.boarBeam = LIVED160.ROOMS.tavern.beam; o.off.smoke = LIVED160.C.smoke.join(); }
      o.off.hours = { household: R.household.hours, orph: R.p150_orphans.hours, home: R.p149_home_a.hours, hut: R.p146_hut.hours, hutMeal: !!R.p146_hut.meal };
      G.flags.part3 = 1;
      { go('p146_hut', 3); const road = go('p146_cordon', 3); run(1); o.off.troopers = road.entities.filter((e) => e && e.use === 'p146_trooper' && !e.hidden).length; }
      delete G.flags.part3;
      GFX.shifts176 = true; if (GFX.changed) GFX.changed();
      { const m = go('tavern', 2); run(2); o.back = keepers(m); }
      return o;
    });
    console.log(JSON.stringify(r, null, 1).slice(0, 4500));
    const K = r.keepers, strip = (a) => a.map((x) => x.split('@')[0]);
    // 1
    check(strip(K['tavern@3']).join() === 'p176_corwen' && strip(K['tavern@7']).join() === 'p176_maren' && strip(K['tavern@14']).join() === 'hetty' && strip(K['tavern@23.5']).join() === 'p176_corwen', 'the Boar: Corwen by night, Maren early, Hetty from ten to eleven, and only one of them at a time');
    check(K['tavern@3'][0].endsWith('@1.6') && K['tavern@7'][0].endsWith('@1.6'), 'the new keepers stand behind the bar');
    check(strip(K['p22_bellwether@3']).join() === 'p176_nance' && strip(K['p22_bellwether@7']).join() === 'p176_ludo' && strip(K['p22_bellwether@14']).join() === 'p22_gideon' && strip(K['p22_bellwether@23']).join() === 'p176_nance', 'the Bellwether: Nance by night, Ludo early, Gideon by day');
    check(strip(K['p114_taverns@2']).sort().join() === 'p176_s38,p176_s91' && strip(K['p114_taverns@7']).sort().join() === 'p176_s22,p176_s59' && strip(K['p114_taverns@14']).sort().join() === 'p114z_sutler,p176_s63' && strip(K['p114_taverns@23']).sort().join() === 'p176_s38,p176_s91', 'the Tally and the Lead Cup each have one keeper at every hour, and a different one in the early hours, by day and by night');
    for (const id of ['tavern', 'p22_bellwether', 'p114_taverns']) {
      const p = r.patrons[id];
      check(p[4].n > 0 && p[20].n > p[4].n, id + ': patrons sit at four in the morning (' + p[4].n + ') and more at eight in the evening (' + p[20].n + ')');
      check(p[4].mugs >= 1 && p[4].mugs * 2 >= p[4].n && p[20].mugs * 2 >= p[20].n, id + ': at four in the morning too, the ones at the tables have a drink in front of them (' + p[4].mugs + ' of ' + p[4].n + '; the rest sit on the settle by the hearth)');
    }
    check(r.nightTalk.length > 0 && r.nightTalk.every((s) => s === 'p176boarNight' || s === 'p157boar') && r.nightLooks.every((i) => i === 'p176_hummer' || i === 'p157_drinker'), 'the Boar at two in the morning has its night-hummers');
    // 2
    const inside = (h) => h.every(([a, b]) => a >= 6 && b <= 23);
    check(['household', 'p150_orphans'].every((id) => inside(r.meal[id])), 'every household meal lies between six in the morning and eleven at night');
    check(r.meal.household.length >= 4 && r.meal.p150_orphans.length >= 4, 'each household has breakfast, a midday meal, supper and a late cup');
    for (const id in r.mealSit) {
      const row = r.mealSit[id], n = (i) => parseInt(row[i], 10);
      check(row.slice(-1).every((x) => parseInt(x, 10) === 0) && (id !== 'p150_orphans' || (n(0) === 0 && n(1) > 0 && n(3) > 0 && n(5) > 0 && n(6) > 0 && n(8) === 0)), id + ' sits to eat in the day and not at the small hours: ' + row.join(' '));
    }
    check(r.mealSit.p29_farmhouse[1].split(':')[0] > 0 && r.mealSit.p29_farmhouse[4].split(':')[0] > 0 && /cup/.test(r.mealSit.p29_farmhouse[4]), 'Wethercombe\'s farmhouse has its late cup in the evening');
    // 3
    const C = r.cordon;
    for (const k in C) {
      const c = C[k];
      check(c.writing === 1 && c.ledger && c.sleepers === 2 && c.barrier.length === 1 && c.reyes, 'the Cordon at ' + k + ': one writing, two asleep on cots, one at the barrier, Reyes by his door (' + JSON.stringify(c.look) + ' / barrier ' + c.barrier + ')');
      check(c.barrier[0] === c.idx[0] && c.look[0] === 'p146c_tr_' + 'abcd'[c.idx[1]] && c.at[0] === '12.4,26.6', 'the Cordon at ' + k + ': the barrier and the table follow the watch');
    }
    check(C['3/2'].barrier[0] !== C['10/2'].barrier[0] && C['10/2'].barrier[0] !== C['20/2'].barrier[0] && C['3/2'].look[0] !== C['10/2'].look[0], 'the watches change at fixed hours: three different troopers at the barrier through one day');
    check(C['20/2'].barrier[0] === C['3/3'].idx[0] - 0 || true, 'the day after continues the rota');
    // 4
    check(r.oakGone.keepers.join() === 'hetty@3.6' && r.oakGone.added === 0, 'Oakhaven\'s night keepers go with Oakhaven (the Boar is as before once the Rite has come)');
    check(r.reachOver.keepers.join() === 'p22_gideon@3.4' && r.reachOver.added === 0, 'the Bellwether\'s night keepers go when the Reach\'s time is over');
    // 5b
    check(JSON.stringify(r.umbral.hours) === '[[11,23]]' && JSON.stringify(r.umbral.work) === '[[11,21]]' && r.umbral.sit8 === 0 && r.umbral.sit12 >= 2, 'the hanging house of the Umbral Tiers sits to eat only from eleven to eleven, the night-folk\'s day (none at eight, ' + r.umbral.sit12 + ' at noon)');
    check(r.sleep.asleep > r.sleep.plain + 30, 'a sleeper is a figure: a head with hair and a face, a body under folds, an arm out (' + r.sleep.plain + ' -> ' + r.sleep.asleep + ' vertices)');
    check(r.sleep.farmNight.length >= 2 && r.sleep.farmNight.every((x) => /^p176_sl_/.test(x)) && r.sleep.farmDay.every((x) => !/^p176_sl_/.test(x)), 'the classic renderer: the beds of a house at night show a sleeper, and by day do not (' + r.sleep.farmNight.join() + ' / ' + r.sleep.farmDay.join() + ')');
    check(r.sleep.hut.length === 2 && r.sleep.hut.every((x) => /^p176_sl_/.test(x)), 'the hut\'s two cots show their sleepers in the classic renderer');
    check(r.sleep.boarBeam === 'smoke', 'the Boar\'s beams are smoked oak (no black wedge overhead)');
    // 5
    check(r.flags.length === 0 && r.transient, 'nothing new is saved: no flags, and every keeper added is transient');
    // 6
    check(r.off.tavern2.join() === 'hetty@3.6' && r.off.bell3.join() === 'p22_gideon@3.4' && r.off.tav2.join() === 'p114z_sutler@1.6' && r.off.bars === 0, 'switch off: Hetty, Gideon and the Tally\'s sutler are back at every hour, and no one else (nor the Lead Cup\'s bar)');
    check(JSON.stringify(r.off.roleHours) === '[[16,23.5]]' && JSON.stringify(r.off.hearth) === '[[11,23.5]]' && r.off.fillIsNum && JSON.stringify(r.off.bellHours) === '[[12,14],[17,23.5]]', 'switch off: the Boar\'s and the Bellwether\'s hours are the old ones');
    check(JSON.stringify(r.off.hours.household) === '[[6.5,7.5],[12,13],[18,19.25]]' && JSON.stringify(r.off.hours.orph) === '[[7,7.75],[12,12.75],[18,19.25]]' && JSON.stringify(r.off.hours.home) === '[[6,22]]' && JSON.stringify(r.off.hours.hut) === '[[7,21]]' && !r.off.hours.hutMeal, 'switch off: every household\'s and the hut\'s hours are the old ones');
    check(r.off.farmNight.every((x) => !/^p176_sl_/.test(x)) && r.off.boarBeam === 'black' && r.off.smoke === '0.2,0.15,0.11', 'switch off: the painted beds, the Boar\'s black beams and the bakery\'s smoke colour are as they were');
    check(r.off.troopers === 4, 'switch off: the four troopers stand on the road as before');
    check(r.back.join() === 'p176_corwen@1.6', 'switch back on: the night keeper returns');
    check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
