// Phase 191: stable looks. A person's clothes (js/dress182.js) come from a stable identity: their own id, or the name and
// creation ordinal their module gives them; never their place in the map's list, where they were spawned, or the clock.
//   PREVIEW_URL=http://127.0.0.1:4191 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/dresskey191.test.js
// The same people wear the same clothes:
//   - on two pages whose modules load differently (festivals12 and synod15 blocked on one, and another history of maps
//     and hours before the scenes);
//   - after a save and a load;
//   - with a module's entities inserted at the front of every map's list;
//   - with the clock at different hours (Oakhaven's lamplighters take a different round at 19:00 and at 21:00).
// And: no two people in one place share an identity; the identity names no position and no list index; the switch off
// is the game as before.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const URL = process.env.PREVIEW_URL || 'http://127.0.0.1:4191';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = fs.readFileSync(path.join(ROOT, 'js/dress182.js'), 'utf8');
check(!/Math\.random/.test(src.replace(/\/\/.*$/gm, '')), 'js/dress182.js draws no random number');

// the scenes: [map, day, hour]
const SCENES = [['oakhaven', 2, 19.75], ['oakhaven', 2, 10.8], ['oakhaven', 4, 18.75], ['oakhaven', 5, 20.5], ['chapel', 4, 18], ['tavern', 7, 19.2], ['p22_combe', 3, 11], ['cantabile_harbour', 2, 11], ['whispergrove', 2, 11], ['deepwoods', 2, 11], ['flume_landing', 2, 11], ['p79_greenroad', 2, 10.2]];

async function boot(browser, opts) {
  opts = opts || {};
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  for (const mod of opts.block || []) await page.route('**/js/' + mod + '.js*', (r) => r.fulfill({ body: '/* blocked by the test */', contentType: 'application/javascript' }));
  await page.addInitScript(() => { let s = 191; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await page.goto(URL + '/?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof DRESS182 !== 'undefined' && G.state === 'title', null, { timeout: 600000, polling: 500 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Key Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip');
  await page.waitForFunction(() => G.state === 'play');
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; PRESETS.apply('cinematic'); GFX.dress182 = true; GFX.lived160 = false; if (GFX.changed) GFX.changed(); });
  return { page, errors };
}

// load a scene and read every crowd person's look by identity
const looks = (page, scenes, pre) => page.evaluate(([scenes, pre]) => {
  const D = DRESS182, out = {};
  const base = (s) => String(s || '').replace(/_l160s\d$/, '').replace(/_m\d+$/, '');
  for (const [id, day, h] of scenes) {
    if (pre) (0, eval)(pre);
    const m0 = G.maps[id]; if (!m0) { out[id + '@' + h] = null; continue; }
    G.day = day; G.tod = h / 24; G.state = 'paused';
    try { loadMap(id, { x: m0.spawn.x, y: m0.spawn.y, dir: 0 }); } catch (e) { out[id + '@' + h] = 'error ' + e.message; continue; }
    G.state = 'play';
    for (let k = 0; k < 4; k++) { G.state = 'play'; if (G.player) G.player.hp = G.player.hpMax; G.dead = false; update(0.25); }
    try { closeModal(); hide('#event'); } catch (x) { /* none */ }
    const row = {}, dup = [], who = {};
    for (const e of G.map.entities) {
      if (!e || e.kind !== 'npc' || !e.sprite || e._s176spr != null || e._l160p) continue;   // (a sleeper is painted into a bed; a sitter is lived160's)
      const k = D.identity(e, G.map);
      if (k == null) continue;
      if (k in row) dup.push(k);
      row[k] = base(e.sprite); who[k] = e.id;
    }
    out[id + '@' + h] = { row, dup, who };
  }
  return out;
}, [scenes, pre || '']);

const compare = (A, B) => {
  const diff = [], seen = { n: 0, lamp: 0, d182: 0 };
  for (const sc of Object.keys(A)) {
    const a = A[sc] && A[sc].row, b = B[sc] && B[sc].row; if (!a || !b) continue;
    for (const k of Object.keys(a)) {
      if (!(k in b)) continue;
      seen.n++; if (/p157_lamp/.test(k)) seen.lamp++; if (/^d182_/.test(a[k])) seen.d182++;
      if (a[k] !== b[k]) diff.push(sc + ' ' + k + ' ' + a[k] + '/' + b[k]);
    }
  }
  return { diff, seen };
};

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const A = await boot(browser);
    check(await A.page.evaluate(() => typeof DRESS182.identity === 'function'), 'DRESS182.identity exists');
    const LA = await looks(A.page, SCENES);
    const dups = Object.entries(LA).filter(([, v]) => v && v.dup && v.dup.length).map(([k, v]) => k + ':' + v.dup.slice(0, 3).join(','));
    check(dups.length === 0, 'no two people in one place share an identity (' + dups.join(' ') + ')');
    const ids = [].concat(...Object.values(LA).filter((v) => v && v.row).map((v) => Object.keys(v.row)));
    check(ids.length > 150 && ids.every((k) => !/\d+\.\d+/.test(k)), 'the identities name no position (' + ids.length + ' people; ' + ids.filter((k) => /\d+\.\d+/.test(k)).slice(0, 3).join(' ') + ')');
    // (the same scenes again on the same page: nothing drifts)
    const LA2 = await looks(A.page, SCENES);
    const same = compare(LA, LA2);
    check(same.diff.length === 0 && same.seen.n > 150, 'the same page, the same scenes twice: the same clothes (' + same.seen.n + ' people; ' + same.diff.slice(0, 4).join(' | ') + ')');

    // the people with their own name keep the clothes they wore before (measured on main, 12 Dec, at 11:00 and 19:45)
    const KEEP = { 'cantabile_harbour kit:p157_sheet:p157sheet#0': 'd182_cant_boat', 'p31_bellyard own:p31_sweeper#0': 'd182_wg_coat5', 'p31_bellyard own:p31_jugs#0': 'd182_wg_coat2', 'p31_bellyard own:p31_shutters#0': 'hollow', 'p146_willows p146:door:hollow': 'd182_wg_coat3', 'p146_willows p146:basket:hollow': 'd182_wg_apron1', 'p146_cordon p146c:pole:hollow': 'd182_wg_apron2' };
    const LK = await looks(A.page, [['cantabile_harbour', 2, 11], ['p31_bellyard', 2, 11], ['p146_willows', 2, 11], ['p146_cordon', 2, 11]]);
    const keptBad = Object.entries(KEEP).filter(([k, s]) => { const [map, id] = k.split(' '); const v = LK[map + '@11']; return !v || !v.row || v.row[id] !== s; }).map(([k, s]) => { const [map, id] = k.split(' '); const v = LK[map + '@11']; return k + '=' + (v && v.row ? v.row[id] : v) + ' (want ' + s + ')'; });
    check(keptBad.length === 0, 'the seven people with a name of their own keep the clothes they wore before (' + keptBad.join(' | ') + ')');

    // the festivals' crew and the Chapel's congregation keep theirs too (measured on main, two pages, two histories)
    const KEEP2 = { 'oakhaven@5 p12f:crew0:townsman': 'd182_oak_carter', 'oakhaven@5 p12f:crew1:townswoman': 'townswoman', 'oakhaven@5 p12f:crew2:townsman': 'townsman', 'oakhaven@5 p12f:crew3:townswoman': 'd182_oak_dyer',
      'chapel@18 p15s:cong0:townsman': 'townsman', 'chapel@18 p15s:cong1:townswoman': 'townswoman', 'chapel@18 p15s:cong2:townsman': 'd182_oak_old', 'chapel@18 p15s:cong3:townswoman': 'd182_oak_shawl2', 'chapel@18 p15s:cong4:townsman': 'townsman', 'chapel@18 p15s:cong5:townswoman': 'townswoman' };
    const LK2 = Object.assign(await looks(A.page, [['oakhaven', 5, 5]], "for (const k of Object.keys(G.flags)) if (/^p12f_|^p15s_/.test(k)) delete G.flags[k]; G.flags.p12f_q = 1;"),
      await looks(A.page, [['chapel', 4, 18]], "for (const k of Object.keys(G.flags)) if (/^p12f_|^p15s_/.test(k)) delete G.flags[k]; G.flags.kaelen_met = true;"));
    const kept2Bad = Object.entries(KEEP2).filter(([k, s]) => { const [sc, id] = k.split(' '); const v = LK2[sc]; return !v || !v.row || v.row[id] !== s; }).map(([k, s]) => { const [sc, id] = k.split(' '); const v = LK2[sc]; return k + '=' + (v && v.row ? v.row[id] : v) + ' (want ' + s + ')'; });
    check(kept2Bad.length === 0, 'the Last Sheaf\'s crew and the Chapel\'s congregation keep the clothes they wore before (' + kept2Bad.join(' | ') + ')');

    // 1. two pages whose modules load differently, with another history before the scenes
    const B = await boot(browser, { block: ['festivals12', 'synod15'] });
    await looks(B.page, [['whispergrove', 1, 7], ['oakhaven', 1, 8], ['cantabile_harbour', 3, 22], ['oakhaven', 2, 21.2], ['chapel', 6, 12]]);
    const LB = await looks(B.page, SCENES.slice().reverse());
    const ab = compare(LA, LB);
    check(ab.diff.length === 0 && ab.seen.n > 150 && ab.seen.lamp >= 2, 'two pages, festivals12 and synod15 blocked on one and another history before: the same clothes (' + JSON.stringify(ab.seen) + '; ' + ab.diff.slice(0, 4).join(' | ') + ')');
    await B.page.close();

    // 2. a save and a load
    await A.page.evaluate(() => { G.day = 2; G.tod = 0.5; loadMap('oakhaven'); window.__snap = JSON.parse(JSON.stringify(snapshotGame())); restoreGame(JSON.parse(JSON.stringify(window.__snap))); });
    const LS = await looks(A.page, SCENES);
    const sl = compare(LA, LS);
    check(sl.diff.length === 0 && sl.seen.n > 150 && sl.seen.lamp >= 2, 'after a save and a load: the same clothes (' + JSON.stringify(sl.seen) + '; ' + sl.diff.slice(0, 4).join(' | ') + ')');

    // 3. a module's entities inserted at the front of every map's list (a sign, a crate and two people of another kind)
    const C = await boot(browser);
    await C.page.evaluate(() => {
      const _l = loadMap;
      loadMap = function (id) {
        const m = G.maps[id];
        if (m && !m.__p191) { m.__p191 = 1; const sp = m.spawn || { x: 2, y: 2 };
          m.entities.unshift({ kind: 'deco', sprite: 'sign', x: sp.x, y: sp.y, scale: 0.5, solid: false, radius: 0.1, nopick: true },
            { kind: 'deco', sprite: 'crate', x: sp.x + 0.3, y: sp.y, scale: 0.5, solid: false, radius: 0.1, nopick: true },
            { kind: 'npc', id: 'p191_probe', name: 'Probe', sprite: 'townsman', x: sp.x, y: sp.y + 0.4, scale: 1, solid: false, radius: 0.2, hidden: true },
            { kind: 'npc', id: 'p191_probe', name: 'Probe', sprite: 'townswoman', x: sp.x, y: sp.y + 0.8, scale: 1, solid: false, radius: 0.2, hidden: true });
          if (m.baseCount != null) m.baseCount += 4; }
        return _l.apply(this, arguments);
      };
    });
    const LC = await looks(C.page, SCENES);
    const ac = compare(LA, LC);
    check(ac.diff.length === 0 && ac.seen.n > 150 && ac.seen.lamp >= 2, 'a module\'s entities inserted at the front of every list: the same clothes (' + JSON.stringify(ac.seen) + '; ' + ac.diff.slice(0, 4).join(' | ') + ')');

    // 4. the clock: the same people at other hours (the lamplighters' rounds differ at 19:00, 20:15 and 21:15)
    const HOURS = [['oakhaven', 2, 19], ['oakhaven', 2, 20.25], ['oakhaven', 2, 21.25], ['oakhaven', 3, 19.75], ['oakhaven', 2, 8], ['oakhaven', 2, 14], ['chapel', 4, 10], ['p22_combe', 3, 16], ['cantabile_harbour', 2, 15]];
    const LH = await looks(C.page, HOURS);
    const all = {}; let n = 0, lampRounds = new Set(), bad = [];
    for (const L of [LA, LH]) for (const [sc, v] of Object.entries(L)) if (v && v.row) for (const [k0, s] of Object.entries(v.row)) { const k = sc.split('@')[0] + ' ' + k0; n++; if (k in all && all[k] !== s) bad.push(k + ' ' + all[k] + '/' + s); all[k] = s; }
    lampRounds = await C.page.evaluate(() => { const r = new Set(); for (const h of [19, 20.25, 21.25]) { G.day = 2; G.tod = h / 24; loadMap('oakhaven'); update(0.25); for (const e of G.map.entities) if (e && e.id === 'p157_lamp' && e._p148 && e._p148.walk) r.add(e._p148.k + ':' + e._p148.walk.pts[0].join(',')); } return [...r]; });
    check(bad.length === 0 && n > 300, 'at every hour the same people wear the same clothes (' + n + ' sightings; ' + bad.slice(0, 4).join(' | ') + ')');
    // and a person alone of their id in a place is the same person at every hour (Port Cantabile's seller of glass shot
    // was the kit's sixth at one hour and its seventh at another). (LIFE155's travellers are their journeys: the fisher
    // out at 05:00 and the one out at 15:00 are two people.)
    const one = {}, drift = [];
    for (const L of [LA, LH]) for (const [sc, v] of Object.entries(L)) if (v && v.who) {
      const c = {}; for (const id of Object.values(v.who)) c[id] = (c[id] || 0) + 1;
      for (const [k, id] of Object.entries(v.who)) if (c[id] === 1 && !/^p155:/.test(k)) { const kk = sc.split('@')[0] + ' ' + id; if (kk in one && one[kk] !== k) drift.push(kk + ': ' + one[kk] + ' / ' + k); one[kk] = k; }
    }
    check(drift.length === 0 && Object.keys(one).length > 20, 'a person alone of their id in a place has the same identity at every hour (' + Object.keys(one).length + '; ' + drift.slice(0, 4).join(' | ') + ')');
    console.log('  (lamplighters\' rounds seen: ' + lampRounds.join(' ') + ')');

    // the switch off: nobody in a new look, and on again the same clothes
    const off = await C.page.evaluate(() => { GFX.dress182 = false; GFX.changed(); DRESS182.sync(); G.day = 2; G.tod = 19.75 / 24; loadMap('oakhaven'); update(0.25); const n = G.map.entities.filter((e) => e && /^d182_/.test(e.sprite || '')).length; GFX.dress182 = true; GFX.changed(); DRESS182.sync(); return n; });
    const LO = await looks(C.page, [['oakhaven', 2, 19.75]]);
    const ao = compare({ k: LA['oakhaven@19.75'] }, { k: LO['oakhaven@19.75'] });
    check(off === 0 && ao.diff.length === 0 && ao.seen.n > 20, 'off, nobody wears a new look; on again, the same clothes (' + off + ', ' + ao.diff.slice(0, 3).join(' | ') + ')');

    const errs = [].concat(A.errors, C.errors);
    check(errs.length === 0, 'no page errors (' + errs.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  await browser.close();
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
