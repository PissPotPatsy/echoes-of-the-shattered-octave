// The newer places' paintings made after the title is up (js/lateart.js, 2 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4241 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/lateart.test.js
// Three games: (A) the old way, every painter at once while the scripts load (what every other suite sees, being
// automated); (B) ?lateart=1, the painters waiting, run in the quiet moments at the title, then a game started; (C)
// ?lateart=1 with the quiet moments taken away, so a game is started with nearly every painter still waiting and the
// start of the game paints them. All three must end with the very same sprites and textures, pixel for pixel.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs'), path = require('path');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4241';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const ROOT = path.join(__dirname, '..');
const FILES = ['anchorage94', 'antler85', 'blacksquare96', 'boards82b', 'cliffs96', 'drove83', 'flume83', 'grove85', 'heights92', 'school96', 'tip113', 'whitemile97', 'dryflume85', 'lanes85', 'mounts84', 'pilgrim95', 'rift100', 'souls91', 'stores113', 'vigil96'];

async function game(browser, mode) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(300000); const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript((mode) => {
    window.requestAnimationFrame = () => 0; let q = 99; Math.random = () => (q = (q * 16807) % 2147483647) / 2147483647;
    if (mode === 'nodrip') { window.requestIdleCallback = () => 0; }
    window.__atLoad = null;
    document.addEventListener('DOMContentLoaded', () => { try { window.__atLoad = { pending: LATEART.pending(), eager: LATEART.eager() }; } catch (e) { window.__atLoad = { err: String(e) }; } }, { capture: true });
  }, mode);
  await page.goto(URL0 + '/index.html?nosw=1' + (mode === 'eager' ? '' : '&lateart=1'));
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title' && typeof PRESETS !== 'undefined');
  const atTitle = await page.evaluate(() => ({ pending: LATEART.pending().length, flushes: LATEART.flushes() }));
  if (mode === 'drip') await page.waitForFunction(() => LATEART.pending().length === 0, null, { timeout: 240000, polling: 250 });
  const afterDrip = await page.evaluate(() => ({ pending: LATEART.pending().length, flushes: LATEART.flushes(), cost: LATEART.cost() }));
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 120000 });
  const out = await page.evaluate(() => {
    const sum = (d, s) => { let v = s >>> 0; for (let i = 0; i < d.length; i++) v = (Math.imul(v, 16777619) ^ d[i]) >>> 0; return v; };
    const spr = {}, tex = {};
    for (const k in Engine.sprites) { const sp = Engine.sprites[k]; if (!sp || !sp.data) continue; let v = sum(sp.data, sp.w * 31 + sp.h); v = sum([Math.round((sp.hs || 0) * 1e4), Math.round((sp.cx || 0) * 1e4), Math.round((sp.dy || 0) * 1e4)], v); if (sp.emit) v = sum(sp.emit, v ^ 0x5bd1e995); spr[k] = v; }
    for (const k in Engine.textures) { const t = Engine.textures[k]; if (t && t.length) tex[k] = sum(t, 7); }
    return { spr, tex, pending: LATEART.pending().length, flushes: LATEART.flushes(), atLoad: window.__atLoad, maps: Object.keys(G.maps || {}).length };
  });
  await page.close();
  return { atTitle, afterDrip, out, errors };
}

function same(A, B, label) {
  const ks = (o) => Object.keys(o);
  const sOnlyA = ks(A.spr).filter((k) => !(k in B.spr)), sOnlyB = ks(B.spr).filter((k) => !(k in A.spr)), sDiff = ks(A.spr).filter((k) => k in B.spr && A.spr[k] !== B.spr[k]);
  check(!sOnlyA.length && !sOnlyB.length && !sDiff.length, label + ': the very same sprites, ' + ks(A.spr).length + ' of them, each painted alike (only in one: ' + (sOnlyA.concat(sOnlyB).slice(0, 6).join(', ') || 'none') + '; differ: ' + (sDiff.slice(0, 8).join(', ') || 'none') + ')');
  const tOnly = ks(A.tex).filter((k) => !(k in B.tex)).concat(ks(B.tex).filter((k) => !(k in A.tex))), tDiff = ks(A.tex).filter((k) => k in B.tex && A.tex[k] !== B.tex[k]);
  check(!tOnly.length && !tDiff.length, label + ': the very same textures, ' + ks(A.tex).length + ' of them (only in one: ' + (tOnly.slice(0, 6).join(', ') || 'none') + '; differ: ' + (tDiff.slice(0, 8).join(', ') || 'none') + ')');
}

(async () => {
  // ---- the source
  const src = fs.readFileSync(path.join(ROOT, 'js/lateart.js'), 'utf8');
  check(!/Math\.random/.test(src), 'js/lateart.js throws no dice');
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8'), tags = [...html.matchAll(/<script src="js\/([^"?]+)\.js/g)].map((m) => m[1]);
  const at = tags.indexOf('lateart'), first = Math.min(...FILES.map((f) => tags.indexOf(f)));
  check(at >= 0 && at < first && FILES.every((f) => tags.indexOf(f) > at), 'js/lateart.js is loaded before every place file that asks it to wait (' + at + ' < ' + first + ')');
  check(tags[tags.length - 1] === 'mast123', 'js/mast123.js is still the last script tag');
  const asks = FILES.filter((f) => new RegExp("LATEART\\.later\\('" + f + "', art\\)").test(fs.readFileSync(path.join(ROOT, 'js/' + f + '.js'), 'utf8')));
  check(asks.length === FILES.length, 'all ' + FILES.length + ' place files ask for their painter later, by their own name (' + asks.length + ')');

  // ---- the three games
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const A = await game(browser, 'eager'), B = await game(browser, 'drip'), C = await game(browser, 'nodrip');
  check(A.out.atLoad && A.out.atLoad.eager === true && A.out.atLoad.pending.length === 0, 'automated, without ?lateart=1: the painters run at once, as before (nothing waiting when the scripts are in)');
  const want = FILES.slice().sort().join(',');
  check(B.out.atLoad && B.out.atLoad.eager === false && B.out.atLoad.pending.slice().sort().join(',') === want, 'with ?lateart=1 all ' + FILES.length + ' painters are waiting when the scripts are in, and nothing else (' + (B.out.atLoad && B.out.atLoad.pending.length) + ')');
  check(B.afterDrip.pending === 0 && B.afterDrip.flushes === 0, 'at the title, they are painted one at a time in the quiet moments, with no game started (waiting at the title: ' + B.atTitle.pending + '; after: ' + B.afterDrip.pending + ')');
  check(C.atTitle.pending >= FILES.length - 2 && C.out.pending === 0 && C.out.flushes >= 1, 'with no quiet moments, the start of the game paints whatever is still waiting (' + C.atTitle.pending + ' waiting at the title; ' + C.out.pending + ' after the start)');
  same(A.out, B.out, 'the old way and the quiet moments');
  same(A.out, C.out, 'the old way and the start of the game');
  check(A.out.maps === B.out.maps && A.out.maps === C.out.maps && A.out.maps > 90, 'the same world in all three (' + A.out.maps + ' maps)');
  const cost = B.afterDrip.cost, total = Object.values(cost).reduce((a, b) => a + b, 0);
  console.log('INFO the painters held back, ms each on this machine: ' + Object.entries(cost).sort((a, b) => b[1] - a[1]).map(([k, v]) => k + ' ' + v).join(', ') + '; total ' + total.toFixed(0));
  const errs = A.errors.concat(B.errors, C.errors);
  check(!errs.length, 'no page errors' + (errs.length ? ': ' + errs[0] : ''));
  await browser.close();
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
