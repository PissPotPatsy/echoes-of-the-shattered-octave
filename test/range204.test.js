// test/range204.test.js — Phase 204: co-op's interest radius follows what the guest can see (js/sync19.js interest()).
//   PREVIEW_URL=http://127.0.0.1:3901 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/range204.test.js
// Seam: SYNC19._internal.interest(map). The cost at each radius is measured by tools/dev/coop-range.js (a host and a
// guest, two pages); the byte and entity caps are test/sync19's. Never starts a server.
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3901') + '/index.html?nosw=1';
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage(); let failed = 0;
  try {
    await page.goto(URL_);
    await page.waitForFunction(() => typeof SYNC19 === 'object' && typeof buildAllMaps === 'function', null, { timeout: 180000 });
    const r = await page.evaluate(() => {
      const maps = buildAllMaps(), I = SYNC19._internal.interest, B = SYNC19._internal.B, out = {};
      for (const id of ['oakhaven', 'cantabile_harbour', 'tavern', 'clearing']) out[id] = { r: I(maps[id]), fog: maps[id].fogDist || 12, outdoor: !!maps[id].outdoor };
      let lo = 1e9, hi = 0; for (const id in maps) { const v = I(maps[id]); lo = Math.min(lo, v); hi = Math.max(hi, v); }
      return { out, lo, hi, min: B.RANGE, max: B.RANGE_MAX, none: I(null), room20: I({ outdoor: false, fogDist: 20 }), room150: I({ outdoor: false, fogDist: 150 }), open150: I({ outdoor: true, fogDist: 150 }), badFog: I({ outdoor: true, fogDist: 'x' }) };
    });
    const near = (a, b) => Math.abs(a - b) < 0.05;
    // literal values (fog x Cinematic's view x the sprite factor), so a change to any of them shows here
    assert.ok(near(r.out.oakhaven.r, 62.7), 'Oakhaven 62.7: ' + r.out.oakhaven.r);
    assert.ok(near(r.out.cantabile_harbour.r, 148.2), 'the harbour 148.2: ' + r.out.cantabile_harbour.r);
    assert.ok(near(r.out.clearing.r, 45.6), 'the clearing 45.6: ' + r.out.clearing.r);
    assert.ok(near(r.out.tavern.r, 28.73), 'the tavern (fog 18 indoors: 28.7): ' + r.out.tavern.r);
    assert.ok(near(r.room20, 31.92), 'a room with fog 20: 31.9 (the indoor 1.4): ' + r.room20);
    assert.ok(near(r.room150, 160) && near(r.open150, 160), 'the ceiling 160: ' + r.room150 + ' ' + r.open150);
    assert.ok(near(r.badFog, 34.2), 'no fog given: as 12 outdoors (34.2): ' + r.badFog);
    const o = r.out.oakhaven; assert.ok(near(o.r, Math.max(28, Math.min(160, o.fog * 2.5 * 1.14))), 'Oakhaven: what Cinematic shows ' + JSON.stringify(o));
    assert.ok(r.out.oakhaven.r > 28, 'Oakhaven sees further than the old 28 tiles: ' + r.out.oakhaven.r);
    const h = r.out.cantabile_harbour; assert.ok(near(h.r, Math.min(160, h.fog * 2.5 * 1.14)), 'the harbour ' + JSON.stringify(h));
    const t = r.out.tavern; assert.ok(!t.outdoor && near(t.r, Math.max(28, Math.min(160, t.fog * 1.4 * 1.14))), 'a room: the indoor cap ' + JSON.stringify(t));
    assert.ok(r.none === r.min, 'no map: the floor');
    console.log('PASS interest radius by map', JSON.stringify(r.out), 'range', r.lo.toFixed(1), r.hi.toFixed(1));
  } catch (e) { failed++; console.log('FAIL ' + e.message); }
  await browser.close(); console.log(`range204: ${failed ? 0 : 1} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
