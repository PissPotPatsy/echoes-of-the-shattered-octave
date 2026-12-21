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
      return { out, lo, hi, min: B.RANGE, max: B.RANGE_MAX, none: I(null) };
    });
    const near = (a, b) => Math.abs(a - b) < 0.01;
    const o = r.out.oakhaven; assert.ok(near(o.r, Math.max(28, Math.min(160, o.fog * 2.5 * 1.14))), 'Oakhaven: what Cinematic shows ' + JSON.stringify(o));
    assert.ok(r.out.oakhaven.r > 28, 'Oakhaven sees further than the old 28 tiles: ' + r.out.oakhaven.r);
    const h = r.out.cantabile_harbour; assert.ok(near(h.r, Math.min(160, h.fog * 2.5 * 1.14)), 'the harbour ' + JSON.stringify(h));
    const t = r.out.tavern; assert.ok(!t.outdoor && near(t.r, Math.max(28, Math.min(160, t.fog * 1.4 * 1.14))), 'a room: the indoor cap ' + JSON.stringify(t));
    assert.ok(r.lo >= r.min && r.hi <= r.max && r.none === r.min, 'every map between ' + r.min + ' and ' + r.max + ': ' + r.lo + '..' + r.hi);
    console.log('PASS interest radius by map', JSON.stringify(r.out), 'range', r.lo.toFixed(1), r.hi.toFixed(1));
  } catch (e) { failed++; console.log('FAIL ' + e.message); }
  await browser.close(); console.log(`range204: ${failed ? 0 : 1} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
})();
