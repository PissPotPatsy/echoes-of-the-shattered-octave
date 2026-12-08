// Phase 155: a living, breathing world (7 Dec 2026). The owner: "npcs can move between areas with their own lives but
// not all at the same time"; now and then the Watch fights the Maw's things at the Rift, hunters (small game only) hunt,
// people fish. PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/life155.test.js
// Static: the new lines have French; the module uses no random numbers; the ruled journeys and scenes are all there.
// Browser, over twelve days: no place's travellers are ever more than two groups away at once; nobody walks a road by
// night (they camp by a small fire) but the Tiers' scavengers; travellers are seen walking each stretch at the right
// hour, and stand at the far end; the relief waits in the Wall's mooring-yard and stands in the Redoubt's mast-yard;
// the fret-crawler fight happens on the Redoubt's apron with three troopers and ends with it still; hunters and fishers
// stand off the roads, away from the hounds, the fishers at the water; leaving a place takes its people with it;
// nobody is saved; no page errors or warnings.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/life155.js'), ppl = read('js/people148.js');
const fr = new Map(read('tools/i18n/p148-people.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...ppl.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.every((t) => fr.has(t) && fr.get(t)), 'every line of js/people148.js has its French (' + T.length + ')');
check(!/Math\.random/.test(src), 'life155 uses no random numbers (every seeded trace stays as it was)');
check(/only hares/.test(ppl) && !/\b(deer|stag|boar|bear)\b/i.test(ppl.slice(ppl.indexOf('hunt:'), ppl.indexOf('fish:'))), 'the hunters take small game only (ruled 7 Dec)');
check(['p22_combe', 'flume_landing', 'greenroot', 'p97_mile', 'p114_redoubt'].every((id) => src.includes("'" + id + "'")), 'the four ruled journeys are there: Wethercombe, Oakhaven\'s roads, the Tiers to the Mile, the Wall to the Redoubt');
check(/index\.html/.test('index.html') && /js\/life155\.js\?v=\d+/.test(read('index.html')), 'index.html loads js/life155.js');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /life155|people148/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 155; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof LIFE155 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Life Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const L = LIFE155, o = {}, flags = JSON.stringify(G.flags);
      const go = (id, day, h, at) => { G.day = day; G.tod = h / 24; const m = G.maps[id]; const p = at || [m.spawn.x, m.spawn.y]; loadMap(id, { x: p[0], y: p[1], dir: 0 }); G.state = 'play'; update(0.2); return G.map.entities.filter((e) => e && e._p155); };
      // 1. never more than two groups of a place away at once; nobody on a road by night but the scavengers
      o.maxAway = 0; o.nightWalk = 0;
      const homes = [...new Set(L.J.map((j) => j.home))];
      for (let day = 3; day < 15; day++) for (let h = 0; h < 24; h += 0.5) {
        for (const home of homes) {
          let n = 0;
          for (const j of L.J.filter((q) => q.home === home)) {
            let away = false;
            for (let back = 0; back <= 3 && !away; back++) { const segs = L.plan(j, day - back) || []; const t = h + back * 24; if (segs.length && t >= segs[0].t0 && t < segs[segs.length - 1].t1 && !(segs[0].spot && segs[0].map === home && t < segs[0].t1)) away = true; }
            if (away) n++;
          }
          o.maxAway = Math.max(o.maxAway, n);
        }
        for (const j of L.J) if (!j.tiersUp) for (const s of L.plan(j, day) || []) if (s.pts && !s.camp && s.t1 > s.t0) { const a = s.t0 % 24, b = s.t1 % 24 || 24; if (a < 5 - 1e-6 || a >= 21 + 1e-6 || (b > 21 + 1e-6 && b - a > 0)) o.nightWalk++; }
      }
      // 2. seen walking: each road stretch of Wethercombe's journey, at the middle of its hour, has a walker on the road
      const j0 = L.J.find((j) => j.key === 'combe0'); let dd = 0; while (!L.plan(j0, dd)) dd++;
      o.walks = L.plan(j0, dd).filter((s) => s.pts && !s.camp && s.t1 < 21).map((s) => { const es = go(s.map, dd, (s.t0 + s.t1) / 2).filter((e) => e.kind === 'npc'); const seg = (px, py, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy || 1, t = Math.max(0, Math.min(1, ((px - a[0]) * dx + (py - a[1]) * dy) / l2)); return Math.hypot(px - a[0] - dx * t, py - a[1] - dy * t); }; const d = es.length ? Math.min(...s.pts.slice(1).map((b, i) => seg(es[0].x, es[0].y, s.pts[i], b))) : 99; return { map: s.map, n: es.length, d }; });
      const atDest = L.plan(j0, dd).find((s) => s.spot === 'dest'); const de = go(atDest.map, dd, atDest.t0 + 0.5).filter((e) => e.kind === 'npc'); o.dest = { n: de.length, ok: de.every((e) => !G.map.isBlocked(e.x | 0, e.y | 0)) };
      // camping: on the road in the night, a small fire and a bedroll each
      const camp = (L.plan(j0, dd) || []).find((s) => s.camp); if (camp) { const ce = go(camp.map, dd, camp.t0 + 1); o.camp = { fire: ce.some((e) => e.sprite === 'campfire'), rolls: ce.filter((e) => e.sprite === 'p97_bedroll').length, folk: ce.filter((e) => e.kind === 'npc').length }; }
      // leaving takes them with it
      const before = G.map; go('oakhaven', dd, 3); o.leftClean = !before.entities.some((e) => e && e._p155);
      // 3. the relief: waiting in the Wall's mooring-yard, then at the Redoubt
      const rj = L.J.find((j) => j.key === 'relief0'); let rd = 0; while (!L.plan(rj, rd)) rd++;
      const wait = go('p100_wall', rd, rj.dep - 0.3, [305, 101]).filter((e) => e.kind === 'npc'); o.wait = wait.length && wait.every((e) => e.x > 296 && e.x < 318 && e.y > 90 && e.y < 108);
      const rz = go('p114_redoubt', rd, rj.dep + 2).filter((e) => e.kind === 'npc' && e.id === 'p148_trooper'); o.arrive = rz.length >= 2 && rz.every((e) => Math.hypot(e.x - REDOUBT114.Z.arrive[0], e.y - REDOUBT114.Z.arrive[1]) < 5);
      // 4. the fight on the apron: a real foe; the troopers kill it if you do not, and you may kill it yourself
      let fd = 0, w = null; while (!(w = L.evWindow(L.EV[0], fd))) fd++;
      const A = REDOUBT114.Z.apron;
      const f1 = go('p114_redoubt', fd, w[0] + 0.05); const cr = f1.find((e) => e._crawler), tr = f1.filter((e) => e.kind === 'npc' && /^p100_tr_/.test(e.sprite) && Math.hypot(e.x - cr.x, e.y - cr.y) < 2);
      o.fight = { foe: !!cr && cr.kind === 'enemy' && cr.type === 'fretcrawler' && !cr.dead && cr.hp > 0 && cr.hp <= cr.hpMax, onApron: !!cr && cr.x >= A[0] && cr.x <= A[2] && cr.y >= A[1] && cr.y <= A[3], troopers: tr.length };
      const hp0 = cr.hp; G.tod = (w[0] + (w[1] - w[0]) * 0.4) / 24; update(0.2); o.fight.blows = cr.hp < hp0;
      G.tod = (w[0] + (w[1] - w[0]) * 0.9) / 24; update(0.2); o.fight.still = cr.dead && G.map.entities.some((e) => e && e._flat && !e.hidden);
      G.tod = (w[1] + 0.1) / 24; update(0.2); o.fight.gone = !G.map.entities.some((e) => e && e._crawler);
      // the player's own kill: the reward is the player's, and it stays dead on coming back
      let fd2 = fd + 1, w2 = null; while (!(w2 = L.evWindow(L.EV[0], fd2))) fd2++;
      const f2 = go('p114_redoubt', fd2, w2[0] + 0.05); const c2 = f2.find((e) => e._crawler && e.kind === 'enemy');
      const xp0 = G.player.xp, k0 = G.player.kills; c2.hp = 0; killEnemy(c2); update(0.2);
      o.fight.mine = G.player.kills === k0 + 1 && G.map.entities.some((e) => e && e._flat && !e.hidden);
      const back = go('p114_redoubt', fd2, w2[0] + 0.1); o.fight.stays = !back.some((e) => e._crawler && e.kind === 'enemy') && back.some((e) => e._flat);
      // 5. hunters and fishers: off the roads, away from the hounds, the fishers at the water
      o.work = [];
      const WALK = /road|track|cobble|_path|path$|sett|flag|lane|causeway|street|pave/i, WATER = /water|sea|tide|basin|surf|wave|harbour|brine|shallow/i;
      for (const ev of L.EV.slice(1)) {
        let d = 0; while (!L.evWindow(ev, d) && d < 30) d++; const win = L.evWindow(ev, d); if (!win) continue;
        const es = go(ev.maps[0], d, win[0] + 0.5).filter((e) => e.kind === 'npc' && /^p155_/.test(e.id)); const m = G.map;
        const fl = (x, y) => m.floorTextures[m.floorCells[(y | 0) * m.w + (x | 0)]] || '';
        const foes = m.entities.filter((e) => e && e.kind === 'enemy');
        o.work.push({ key: ev.key, n: es.length, unreach: es.filter((e) => !L.reach(m)[(e.y | 0) * m.w + (e.x | 0)]).length, road: es.filter((e) => WALK.test(fl(e.x, e.y))).length, hound: es.filter((e) => foes.some((f) => Math.hypot(f.x - e.x, f.y - e.y) < 10)).length,
          water: ev.kind !== 'fish' || es.every((e) => [0, 1, 2, 3, 4, 5, 6, 7].some((a) => WATER.test(fl(e.x + Math.cos(a * Math.PI / 4) * 1.2, e.y + Math.sin(a * Math.PI / 4) * 1.2)))),
          talk: es.length ? ((said) => (ev.kind === 'fish' ? PEOPLE148.TX[LIFE155.SEA.has(ev.maps[0]) ? 'fish' : 'fishFresh'] : PEOPLE148.TX[ev.kind]).some((l) => said.indexOf(l) === 0))(PEOPLE148.lineFor(es[0])) : false });
      }
      const snap = snapshotGame(); o.saved = Object.values(snap.maps).some((sm) => JSON.stringify(sm).includes('p155'));
      G.flags = JSON.parse(flags);
      return o;
    });
    check(r.maxAway >= 2 && r.maxAway <= 5, 'more often (ruled 8 Dec), but no place has more than five small groups away at once over twelve days (most: ' + r.maxAway + ')');
    check(r.nightWalk === 0, 'nobody walks a road between nine at night and five in the morning, but the scavengers (' + r.nightWalk + ')');
    check(r.walks.length >= 3 && r.walks.every((w) => w.n >= 1 && w.d < 1.2), 'Wethercombe\'s drovers are seen walking each stretch of the way at its hour: ' + JSON.stringify(r.walks));
    check(r.dest.n >= 1 && r.dest.ok, 'and stand at the far end, on open ground (' + JSON.stringify(r.dest) + ')');
    check(r.camp && r.camp.fire && r.camp.rolls === r.camp.folk && r.camp.folk >= 1, 'a night on the road: a small fire and a bedroll each (' + JSON.stringify(r.camp) + ')');
    check(r.leftClean, 'leaving a place takes its travellers with it');
    check(r.wait && r.arrive, 'the Watch\'s relief waits in the Wall\'s mooring-yard and stands in the Redoubt\'s mast-yard after');
    check(r.fight.foe && r.fight.onApron && r.fight.troopers === 3, 'a fret-crawler, a real foe, on the Redoubt\'s apron, three troopers at it (' + JSON.stringify(r.fight) + ')');
    check(r.fight.blows && r.fight.still && r.fight.gone, 'the troopers\' blows tell on it; left to them, it ends dead and still, and is gone after');
    check(r.fight.mine && r.fight.stays, 'the player may kill it (ruled 8 Dec: "Let me join in"), and it stays dead on coming back');
    check(r.work.length === 26 && r.work.every((w) => w.n >= 1 && w.unreach === 0 && w.road === 0 && w.hound === 0 && w.water && w.talk), 'hunters and fishers in thirteen places (none in the Deep Woods: nobody is left in the Spectral Woods) (more, ruled 8 Dec), where you can walk to them, off the roads, away from the hounds, the fishers at the water, talking of it: ' + JSON.stringify(r.work.filter((w) => !(w.n >= 1 && w.unreach === 0 && w.road === 0 && w.hound === 0 && w.water && w.talk))));
    check(!r.saved, 'nobody of this is saved');
    check(errors.length === 0, 'no page errors or warnings' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  await browser.close();
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
