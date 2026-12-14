// PREVIEW_URL=http://127.0.0.1:4195 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/critters195.test.js
// Phase 195 (co-op crows and rats): with nobody joined, the crows, rats and the cat of js/smalllife.js and the carrion
// crows of js/hunters13.js do exactly what they did before Phase 195, draw for draw. Two pages: one with today's
// smalllife.js and hunters13.js, one served the copies from before the phase (test/fixtures/p195/*.pre195.js, from main
// at 80a72201). Both step the same seeded scenes by hand with every clock pinned, walking and running at the nearest
// creature so that every state is reached (peck, hop, look, fly, gone; idle, scurry, flee, cower, hide; the cat darting;
// carrion crows arriving at a body and scattered from it), and must give the same places, states, frames and heights at
// every hundredth step; neither ever draws from the game's Math.random. Never starts a server.
// (If a later phase changes these creatures on purpose, this check has done its work: retire it or move the fixtures.)
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:4195') + '/?nosw=1';
const FIX = path.join(__dirname, 'fixtures', 'p195');
let passed = 0;
const ok = (c, t) => { assert.ok(c, t); passed++; console.log('PASS ' + t); };

async function open(browser, old) {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 600 } });
  if (old) {
    for (const f of ['smalllife', 'hunters13']) {
      const body = fs.readFileSync(path.join(FIX, f + '.pre195.js'), 'utf8');
      await ctx.route(new RegExp('js/' + f + '\\.js'), (r) => r.fulfill({ status: 200, contentType: 'application/javascript', body }));
    }
  }
  const page = await ctx.newPage(); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL_);
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on') && G.state === 'title', null, { timeout: 120000 });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill('Solo');
  await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
  await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
    const choice = page.locator('#create-panel .list button').first();
    if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
  }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
  await page.waitForFunction(() => G.state === 'play' && G.map);
  return { ctx, page, errors };
}

const RUN = () => {
  window.requestAnimationFrame = () => 0;   // only this script steps the world
  const realNow = performance.now.bind(performance); let T = 1e6; performance.now = () => T; Date.now = () => 1700000000000 + Math.floor(T);
  // the game's own draws are the page's business (its history before this script differs from page to page); what is
  // checked is that the creatures never draw from it: any call made from inside smalllife.js or hunters13.js themselves
  // (the caller's own line, not a module further down the stack that they wrap) is counted
  let rc = 0, mine = 0, sd = 777; Math.random = () => { rc++; if (/(smalllife|hunters13)(\.pre195)?\.js/.test((new Error().stack || '').split('\n')[2] || '')) mine++; return (sd = (sd * 16807) % 2147483647) / 2147483647; };
  const h = (s) => { let x = 2166136261; for (let i = 0; i < s.length; i++) { x ^= s.charCodeAt(i); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16); };
  const all = () => G.ents.filter((e) => e._sl || e._c13);
  const out = { seen: {} };
  const stage = (id, pos) => {
    for (const m in G.maps) for (const e of G.maps[m].entities) if (e.kind === 'enemy') e.hidden = true;
    G.tod = 0.45; G.day = 3; loadMap(id, pos || G.maps[id].spawn); G.state = 'play'; G.fadeT = 0; G.player.hp = G.player.hpMax = 99999;
    SMALLLIFE.L.visit = 0; SMALLLIFE.L.t = 0; G.vel.x = G.vel.y = 0;
  };
  const walk = (n, carrion) => {
    const log = [];
    for (let i = 0; i < n; i++) {
      T += 1000 / 60;
      const c = Engine.cam, cat = SMALLLIFE.theCat(); let tgt = null, bd = 1e9;
      for (const e of all()) if (!e.hidden) { const d = Math.hypot(e.x - c.x, e.y - c.y); if (d < bd) { bd = d; tgt = e; } }
      if (cat && Math.hypot(cat.x - c.x, cat.y - c.y) < bd) { tgt = cat; bd = Math.hypot(cat.x - c.x, cat.y - c.y); }
      // carrion: stand back until they have come down, then go at them
      const wait = carrion && !all().some((e) => e._c13 && (e._c13.st === 'peck' || e._c13.st === 'hop'));
      const run = ((i / 200) | 0) % 2 === 1, sp = run ? 5.6 : 2.4;
      if (tgt && bd > 0.6 && !wait) { c.dir = Math.atan2(tgt.y - c.y, tgt.x - c.x); c.x += Math.cos(c.dir) * sp / 60; c.y += Math.sin(c.dir) * sp / 60; G.vel.x = Math.cos(c.dir) * sp; G.vel.y = Math.sin(c.dir) * sp; } else { G.vel.x = G.vel.y = 0; }
      SMALLLIFE.tick(1 / 60);
      if (carrion) { HUNTERS13.clock = HUNTERS13.clock + 1 / 60; HUNTERS13.tickCrows(1 / 60); for (const e of G.ents) if (e._c13 && e.kind === 'deco') { try { animDeco(e, 1 / 60, T / 1000, true); } catch (err) { /* frames only */ } } }
      for (const e of all()) { const k = (e._sl ? e._sl.kind : 'carrion') + ':' + (e._sl || e._c13).st; out.seen[k] = (out.seen[k] || 0) + 1; }
      if (cat && cat._slFlee > 0) out.seen['cat:flee'] = (out.seen['cat:flee'] || 0) + 1;
      if (i % 100 === 99) log.push((window.__RAW ? (x) => x : h)(JSON.stringify(all().map((e) => [e.x.toFixed(5), e.y.toFixed(5), (e._sl || e._c13).st, e.animSprite || '', !!e.hidden, ((e._sl || e._c13).lift || 0).toFixed(4)])) + '|' + (cat ? cat.x.toFixed(5) + ',' + cat.y.toFixed(5) + ',' + (cat._slFlee || 0).toFixed(3) : '') + '|' + c.x.toFixed(4) + ',' + c.y.toFixed(4)));
    }
    return log.join(' ');
  };
  stage('oakhaven', { x: 23.5, y: 6.5, dir: Math.PI / 2 }); out.oakhaven = walk(1500);
  G.tod = 0.8; out.oakhaven += ' dusk ' + walk(400);   // (the day over: they fly off and are gone)
  stage('underhedge'); out.underhedge = walk(1500);
  stage('whispergrove'); out.whispergrove = walk(1500);
  // the carrion crows: a body on the clearing (a fallen proctor, its fall already over), the crows come, then are scattered
  stage('clearing', { x: 14.5, y: 14.5, dir: 0 });
  HUNTERS13.resetState();
  const p = hydrate({ kind: 'enemy', type: 'proctor', x: 25.5, y: 14.5 }); p.hidden = false; G.ents.push(p); killEnemy(p);
  for (const e of G.ents) if (e.dying && e.kind === 'deco') { e.dying = false; e.corpse = true; e.animAlpha = 1; }
  out.bodies = G.ents.filter((e) => e.corpse).length;
  out.clearing = walk(2400, true);
  out.rc = rc; out.mine = mine;
  return out;
};

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const errs = [];
  try {
    const A = await open(browser, false), B = await open(browser, true);
    ok(await A.page.evaluate(() => typeof SMALLLIFE.wire === 'function'), 'the page under test has Phase 195\'s smalllife');
    ok(await B.page.evaluate(() => typeof SMALLLIFE.wire === 'undefined' && typeof HUNTERS13 === 'object'), 'the reference page runs the copies from before Phase 195');
    if (process.env.RAW) for (const P of [A, B]) await P.page.evaluate(() => { window.__RAW = true; });
    const a = await A.page.evaluate(RUN), b = await B.page.evaluate(RUN);
    if (process.env.RAW) { console.log('A', a.oakhaven.slice(0, 900)); console.log('B', b.oakhaven.slice(0, 900)); }
    console.log('  states reached:', JSON.stringify(a.seen));
    for (const k of ['crow:peck', 'crow:hop', 'crow:fly', 'crow:gone', 'rat:flee', 'rat:scurry', 'rat:idle', 'cat:flee', 'carrion:in', 'carrion:peck', 'carrion:out']) ok((a.seen[k] || 0) > 0, 'the scenes reach ' + k + ' (' + (a.seen[k] || 0) + ' steps)');
    for (const k of ['oakhaven', 'underhedge', 'whispergrove', 'clearing']) {
      if (a[k] !== b[k]) { const x = a[k].split(' '), y = b[k].split(' '); let i = 0; while (i < x.length && x[i] === y[i]) i++; console.log('  ' + k + ' parts at step ' + (i + 1) * 100); }
      ok(a[k] === b[k], k + ': every creature\'s place, state, frame and height as before Phase 195, at every hundredth step');
    }
    ok(a.mine === 0 && b.mine === 0, 'the creatures never draw from the game\'s Math.random, before or after (the game itself drew ' + a.rc + ' and ' + b.rc + ' times meanwhile)');
    errs.push(...A.errors, ...B.errors);
    ok(errs.length === 0, 'no page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
    console.log(`OK critters195: ${passed} checks`);
  } catch (e) {
    console.error('FAIL', e && e.stack || e); process.exitCode = 1;
  } finally { await browser.close(); }
})();
