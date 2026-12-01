// Owed from the optimisation of 29 Nov 2026: two fresh games did not always paint the same people. Run:
//   PREVIEW_URL=http://127.0.0.1:4236 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/artorder.test.js
// The game's boot (js/game.js, the 97th of some 235 script tags) decoded the paintings one at a time and wrote each into
// Engine.sprites as it went, while the later scripts were still arriving. A module that dresses townsfolk in other
// colours makes its copies as soon as it finds its base painting, so on a slow line (the paintings in before the later
// scripts) it made them at once, before js/faces124.js existed to keep their skin, and on a quick one it made them
// later, with it. Thirty-one people came out differently, and four of the prologue's existed or did not.
// test/smalllife and test/r3d21 compare two games frame for frame and failed by turns for it.
// Now the sprites' paintings are all written in together, once every script has run (the textures as before). This suite loads one game quickly and one
// with the scripts after the boot held back, and asks for the very same sprites and textures in both.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4236';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

async function game(browser, holdMs) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(300000); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // the first script after the boot is held back, and every script after it waits its turn behind it
  if (holdMs) await page.route('**/js/travel.js*', async (rt) => { await new Promise((r) => setTimeout(r, holdMs)); rt.continue(); });
  await page.addInitScript(() => { window.requestAnimationFrame = () => 0; let q = 99; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647;
    // what was in Engine.sprites while the scripts were still running: looked at from a script-time hook the page itself offers
    window.__early = null; document.addEventListener('DOMContentLoaded', () => { try { window.__early = { painted: typeof ASSETS !== 'undefined' && ASSETS.spr ? Object.keys(ASSETS.spr).filter((k) => Engine.sprites[k] && Engine.sprites[k].img).length : -1, of: typeof ASSETS !== 'undefined' && ASSETS.spr ? Object.keys(ASSETS.spr).length : -1 }; } catch (e) { window.__early = { err: String(e) }; } }, { capture: true }); });
  await page.goto(URL0 + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title' && typeof PRESETS !== 'undefined');
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 120000 });
  const out = await page.evaluate(() => {
    const sum = (d, w, h) => { let v = (w * 31 + h) >>> 0; for (let i = 0; i < d.length; i += 5) v = (Math.imul(v, 16777619) ^ d[i]) >>> 0; return v; };
    const spr = {}, tex = {}; for (const k in Engine.sprites) { const sp = Engine.sprites[k]; if (sp && sp.data) spr[k] = sum(sp.data, sp.w, sp.h); }
    for (const k in Engine.textures) { const t = Engine.textures[k]; if (t && t.length) tex[k] = sum(t, 1, 1); }
    loadMap('oakhaven', { x: 30, y: 27, dir: -0.75 });
    return { spr, tex, early: window.__early, folk: G.ents.filter((e) => e.kind === 'npc' && /^p60_/.test(e.sprite || '')).length };
  });
  await page.close();
  return { out, errors };
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const quick = await game(browser, 0), slow = await game(browser, 6000);
  const A = quick.out, B = slow.out;
  check(A.early && A.early.painted === 0 && B.early && B.early.painted === 0, 'no painting is in Engine.sprites while the scripts are still running, on a quick line or a slow one (quick ' + JSON.stringify(A.early) + ', slow ' + JSON.stringify(B.early) + ')');
  const only1 = Object.keys(A.spr).filter((k) => !(k in B.spr)), only2 = Object.keys(B.spr).filter((k) => !(k in A.spr)), diff = Object.keys(A.spr).filter((k) => k in B.spr && A.spr[k] !== B.spr[k]);
  check(!only1.length && !only2.length, 'the two games have the same sprites, ' + Object.keys(A.spr).length + ' of them (only in the quick one: ' + (only1.slice(0, 6).join(', ') || 'none') + '; only in the slow one: ' + (only2.slice(0, 6).join(', ') || 'none') + ')');
  check(!diff.length, 'and every one is painted alike (' + (diff.length ? diff.length + ' differ: ' + diff.slice(0, 10).join(', ') : 'none differ') + ')');
  const td = Object.keys(A.tex).filter((k) => A.tex[k] !== B.tex[k]).concat(Object.keys(B.tex).filter((k) => !(k in A.tex)));
  check(!td.length && Object.keys(A.tex).length > 100, 'the same textures too, ' + Object.keys(A.tex).length + ' of them (' + (td.slice(0, 8).join(', ') || 'none differ') + ')');
  check(A.folk > 0 && A.folk === B.folk, 'Oakhaven has its townsfolk in both (' + A.folk + ' and ' + B.folk + ')');
  check(!quick.errors.length && !slow.errors.length, 'no page errors' + (quick.errors.concat(slow.errors).length ? ': ' + quick.errors.concat(slow.errors)[0] : ''));
  await browser.close();
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
