// PREVIEW_URL=http://127.0.0.1:3406 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/cymatic.test.js
// The dungeons under the great cities (mods/cymatic/*.json, made by tools/cymatic/regen.mjs): every pack installs with
// no warning, and in every dungeon the player can walk from the stair to the way out, by the game's own solidAt().
// js/mods.js only checks that the CELLS join up; a lamp or a tomb is solid too, and can shut a passage one cell wide.
// CYMATIC_MODS=<dir> tests another folder of packs.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const DIR = process.env.CYMATIC_MODS || path.join(__dirname, '..', 'mods', 'cymatic');
const packs = fs.readdirSync(DIR).filter(f => f.endsWith('.json')).sort();

(async () => {
  assert.deepEqual(packs, ['under_cinderhold.json', 'under_null_watch.json', 'under_oakhaven.json', 'under_sandglass_bazaar.json'], 'a pack for each city he kept (25 Dec 2026), and no other');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.goto(process.env.PREVIEW_URL || 'http://127.0.0.1:3000');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title' && typeof MODS !== 'undefined', null, { timeout: 120000 });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Dungeon Walker');
    await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
    await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
      const choice = page.locator('#create-panel .list button').first();
      if (await choice.count()) await choice.click();
      else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
    }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
    await page.waitForTimeout(500);
    let blocked = 0, maps = 0;
    for (const f of packs) {
      const text = fs.readFileSync(path.join(DIR, f), 'utf8');
      const res = await page.evaluate((text) => {
        const r = MODS.install(text);
        if (!r.ok || r.warnings.length) return { bad: [...r.errors, ...r.warnings] };
        const out = [];
        for (const md of r.mod.maps) {
          closeModal(); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; G.escapeTimer = 0;
          const e = MODS.enter(r.mod.id, md.id, { fresh: true });
          if (!e.ok) { out.push({ id: md.id, why: e.why }); continue; }
          // everything below runs in one go, so nothing in the world moves while the dungeon is walked
          const m = MODS.buildMap(r.mod, md), N = 20, W = md.w * N, cells = md.rows.join('');
          const keep = { map: G.map, ents: G.ents };
          G.map = m; G.ents = m.entities;
          const s = cells.indexOf('S'), x = cells.indexOf('X'), ex = x % md.w, ey = (x / md.w) | 0;
          const seen = new Uint8Array(W * md.h * N), q = [(((s / md.w) | 0) + 0.5) * N * W + (s % md.w + 0.5) * N]; seen[q[0]] = 1;
          let way = false, steps = 0;
          while (q.length && !way) {
            const c = q.pop(), i = c % W, j = (c - i) / W; steps++;
            if (Math.abs(((i / N) | 0) - ex) + Math.abs(((j / N) | 0) - ey) === 1) way = true;
            for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (j + b) * W + i + a; if (!seen[n] && !solidAt((i + a) / N, (j + b) / N, null)) { seen[n] = 1; q.push(n); } }
          }
          G.map = keep.map; G.ents = keep.ents;
          out.push({ id: md.id, way, steps, props: m.entities.filter(o => o.solid).length });
          if (wallLabel({ tex: 't_catacomb' }).includes('lilac')) out.push({ id: md.id, why: 'its walls speak of the Whisper Catacombs\' lilac thread' });
          MODS.leave();
        }
        MODS.remove(r.mod.id);
        if (!wallLabel({ tex: 't_catacomb' }).includes('lilac thread')) out.push({ id: 'outside', why: 'the Whisper Catacombs lost their own words' });
        return { maps: out };
      }, text);
      assert.ok(!res.bad, `${f} installs with no error or warning: ${(res.bad || []).join('; ')}`);
      for (const m of res.maps) {
        maps++;
        assert.ok(!m.why, `${f} ${m.id}: ${m.why}`);
        if (!m.way) blocked++;
        console.log(`${m.way ? 'PASS' : 'FAIL'} ${f} ${m.id}: the way out ${m.way ? 'is reached' : 'CANNOT be reached'} (${m.props} solid things)`);
      }
    }
    assert.equal(maps, 12, 'three dungeons under each city');
    assert.equal(blocked, 0, `${blocked} of ${maps} dungeons have a way out no one can reach`);
    assert.deepEqual(errors, [], 'no page errors');
    console.log(`PASS cymatic: ${maps} dungeons, every way out reached`);
  } finally { await browser.close(); }
})().catch(e => { console.error('FAIL', e.message); process.exit(1); });
