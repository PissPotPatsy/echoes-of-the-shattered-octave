// Phase 158: the story in order (the owner, 8 Dec 2026: "make sure that everything happens in order based off the lore and
// the story so that we don't get a weird bleed effect where characters show up before they are supposed to and the same
// goes for quests and maybe certain locations").
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/order158.test.js
// The Book One session moves through four stages: the Reach before the Rite (Parts One and Two), the escape (the Greening),
// Part Three at Whisper-Grove, Part Four in the Deep Woods (the extras are separate sessions, after Book One). At each
// stage, every place the player can walk to by its doors is loaded by day, at dusk and by night, and nobody who belongs to
// a later stage may be there: the Part Three and Part Four crew, Sable, Quist, Bettis, the Aegis, the herald, the
// Kestrel's twenty-one and nine at the Deep Woods camp, the Malting's clerks. The later places are not reachable early.
// The journeys keep the Hedge (Wethercombe's people wait outside its gate; Oakhaven's people do not walk out) and stop
// with the Greening; nobody hunts in the Spectral Woods; sea fishing is the Coast's.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const life = read('js/life155.js');
check(/always locked/.test(life) && /nobody walked outside the Hedge/.test(life), 'the journeys cite the Hedge gate\'s canon (Book One, MS 472, 492)');
check(!/key: 'oakcombe'/.test(life), 'Oakhaven\'s people no longer walk out to Wethercombe');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { let s = 158; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof LIFE155 !== 'undefined' && typeof PEOPLE157 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Order Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {}, flags0 = JSON.stringify(G.flags), day0 = G.day;
      const PART3 = /^(vane_wg|lyra_wg|kaelen_wg|sable_wg|aegis_wg|quist|bettis|p156_clerk)$/;
      const PART4 = /^(vane_dw|tobiah_dw|mags_dw|lyra_dw|kaelen_dw|sable_dw|aegis_dw|wren_dw|herald|p156_(refugee|child|hetty|bettany|nell|pennick|dye))$/;
      const graph = {}; for (const [id, m] of Object.entries(G.maps)) if (m && m.cells) m.cells.forEach((c) => { if (c && c.portal) (graph[id] = graph[id] || new Set()).add(c.portal.map); });
      const reach = (from) => { const s = new Set([from]), q = [from]; while (q.length) { const a = q.shift(); for (const b of graph[a] || []) if (!s.has(b)) { s.add(b); q.push(b); } } return [...s]; };
      const sweep = (ids, bad) => {
        const found = [];
        for (const id of ids) { const m = G.maps[id]; if (!m || !m.spawn) continue;
          for (const h of [11, 19.5, 23]) { G.tod = h / 24; try { loadMap(id, { x: m.spawn.x, y: m.spawn.y, dir: 0 }); G.state = 'play'; update(0.2); try { closeModal(); hide('#event'); } catch (x) { /* none */ } } catch (e) { found.push(id + ': ' + e.message); continue; }
            for (const e of m.entities) if (e && e.kind === 'npc' && !e.hidden && bad.test(e.id || '')) found.push(id + '@' + h + ': ' + e.id); } }
        return found;
      };
      // 1. the Reach before the Rite
      const S1 = reach('oakhaven');
      o.s1 = { maps: S1.length, later: ['whispergrove', 'malting', 'cloister', 'deepwoods', 'mausoleum', 'lib_moot', 'cantabile_harbour', 'p100_wall', 'p92_tiers'].filter((id) => S1.includes(id)), bleed: sweep(S1, new RegExp(PART3.source + '|' + PART4.source)) };
      // the journeys keep the Hedge
      const J = LIFE155.J;
      o.hedge = { out: J.filter((j) => j.home === 'oakhaven' && j.dest === 'p22_combe').length, combeDest: [...new Set(J.filter((j) => j.home === 'p22_combe').map((j) => j.dest))] };
      const cj = J.find((j) => j.key === 'combe0'); const C = G.maps.clearing, spot = cj.at(C);
      let gate = null; C.cells.forEach((c, i) => { if (!gate && c && c.portal && c.portal.map === 'oakhaven') gate = [i % C.w + 0.5, (i / C.w | 0) + 0.5]; });
      o.hedge.spot = !!spot && !!gate && Math.hypot(spot[0] - gate[0], spot[1] - gate[1]) <= 7 && !C.isBlocked(spot[0] | 0, spot[1] | 0);
      let d = 0; while (!LIFE155.plan(cj, d) && d < 6) d++;
      const seg = (LIFE155.plan(cj, d) || []).find((s) => s.spot === 'dest'); o.hedge.inOakhaven = (LIFE155.plan(cj, d) || []).some((s) => s.map === 'oakhaven');
      if (seg) { G.day = d; G.tod = (seg.t0 + 0.4) / 24; loadMap('clearing', { x: C.spawn.x, y: C.spawn.y, dir: 0 }); update(0.2); o.hedge.waiting = C.entities.filter((e) => e && e._p155 && e.kind === 'npc' && !e.hidden).length; }
      // 2. the Greening: the Reach's journeys stop
      G.flags.greening = true; G.flags.escaped = true;
      o.greening = J.filter((j) => ['combe', 'flume', 'green'].some((k) => j.key.startsWith(k))).every((j) => [0, 1, 2, 3].every((dd) => !LIFE155.plan(j, dd)));
      // 3. Part Three
      G.flags.part3 = true;
      const S3 = reach('whispergrove');
      o.s3 = { maps: S3.length, reachOak: S3.includes('oakhaven') || S3.includes('deepwoods'), bleed: sweep(S3, PART4) };
      // 4. Part Four
      G.flags.part4 = true;
      const S4 = reach('deepwoods');
      o.s4 = { maps: S4.length, reachEarlier: S4.includes('oakhaven') || S4.includes('whispergrove') || S4.includes('malting'), bleed: sweep(S4, PART3) };
      m = G.maps.deepwoods; G.tod = 11 / 24; loadMap('deepwoods', { x: m.spawn.x, y: m.spawn.y, dir: 0 }); update(0.2);
      o.s4.camp = m.entities.filter((e) => e && /^p156_/.test(e.id || '') && !e.hidden).length;
      // nobody hunts in the Spectral Woods; the sea's fish are the Coast's
      o.hunt = LIFE155.EV.filter((e) => e.kind === 'hunt' && e.maps.includes('deepwoods')).length;
      o.sea = [...LIFE155.SEA];
      G.flags = JSON.parse(flags0); G.day = day0;
      return o;
    });
    check(r.s1.maps > 40 && r.s1.later.length === 0, 'before the Rite, none of the later places can be walked to from Oakhaven (' + r.s1.maps + ' places; later ones reachable: ' + JSON.stringify(r.s1.later) + ')');
    check(r.s1.bleed.length === 0, 'before the Rite, nobody of Part Three or Part Four is in any of them, by day, at dusk or at night' + (r.s1.bleed.length ? ': ' + r.s1.bleed.slice(0, 6).join('; ') : ''));
    check(r.hedge.out === 0 && r.hedge.combeDest.length === 1 && r.hedge.combeDest[0] === 'clearing' && !r.hedge.inOakhaven, 'Wethercombe\'s people come only as far as the Hedge gate; Oakhaven\'s do not walk out (' + JSON.stringify(r.hedge) + ')');
    check(r.hedge.spot && r.hedge.waiting >= 1, 'and they wait outside the gate, in the charcoal clearing');
    check(r.greening, 'with the Greening, the Reach\'s journeys stop');
    check(!r.s3.reachOak && r.s3.bleed.length === 0, 'in Part Three, Oakhaven and the Deep Woods are out of reach, and nobody of Part Four is at Whisper-Grove, the Cloister or the Malting' + (r.s3.bleed.length ? ': ' + r.s3.bleed.slice(0, 6).join('; ') : ''));
    check(!r.s4.reachEarlier && r.s4.bleed.length === 0 && r.s4.camp >= 31, 'in Part Four, the camp is there, and nobody of Part Three is left behind in the Deep Woods (' + JSON.stringify({ camp: r.s4.camp, bleed: r.s4.bleed.slice(0, 4) }) + ')');
    check(r.hunt === 0, 'nobody hunts in the Spectral Woods ("There was nobody left in the Spectral Woods", MS 4878)');
    check(r.sea.length === 2 && r.sea.every((id) => /^cantabile_/.test(id)), 'sea fishing is the Coast\'s only');
    check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  await browser.close();
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
