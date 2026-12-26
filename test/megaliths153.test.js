// Phase 153: the Fold's stones as real megaliths; a sighting pans and closes in on its figure; stones off the walkways.
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/megaliths153.test.js
// Static: js/megaliths153.js loaded once, no chance; the 3D camera has a lens (setZoom, clamped 1..8) used in its
// projection. Browser: every stone of the Fold, the Weekstones and the Grey Wethers repainted (more pixels, the same
// height in the world); a needle-stone's eye still clear at the same fraction; the eye centred on the sprite's line; no
// standing stone of the Fold or the ring on a walked way, and the ring's walk outside its stones; a night sighting
// zooms in (zoomFor > 1) and the view comes back to the game's own lens; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const html = read('index.html'), src = read('js/megaliths153.js'), r3d = read('js/r3d21.js');
check((html.match(/js\/megaliths153\.js\?v=\d+/g) || []).length === 1 && html.indexOf('js/fold113.js') < html.indexOf('js/megaliths153.js'), 'index.html loads js/megaliths153.js once, after js/fold113.js');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/megaliths153.js')]); } catch (e) { ok = false; }
check(ok && !/Math\.random\(\)/.test(src.replace(/\/\/.*$/gm, '')), 'node --check js/megaliths153.js, and no Math.random');
check(/setZoom\(z\) \{ camZoom = clamp\(\+z \|\| 1, 1, 8\)/.test(r3d) && /const ax = FX \/ 160 \* zk, ay = FX \/ 75 \* zk/.test(r3d), 'the 3D camera has a lens, 1 to 8, and its projection uses it');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /megaliths153|fold113/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof MEGALITH153 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const r = await page.evaluate(() => {
      const o = {}, M = buildAllMaps(), S = Engine.sprites;
      const names = ['p113f_needle_s_door', 'p113f_needle_s_hound', 'p113f_cant', 'p113f_notch_g_farfold', 'p113f_peg', 'p113f_pegred', 'p113f_notchlow', 'p113f_sparrow', 'p47_stone_tall', 'p47_stone0', 'p47_stone1', 'p47_stone2', 'p47_fallen', 'p83_weth0', 'p83_weth1', 'p83_weth2', 'p83_wethm1', 'p83_wethm5', 'p22_sarsen'];
      o.repainted = names.filter((n) => !(S[n] && S[n]._m153));
      o.hs = [S.p113f_needle_s_door.hs, S.p113f_notch_g_farfold.hs, S.p47_stone_tall.hs, S.p83_weth0.hs];
      o.big = S.p113f_needle_s_door.w >= 99 && S.p47_stone_tall.w >= 64 && S.p83_weth0.w >= 192;
      // the needle's eye: clear at its centre, stone round it, on the sprite's centre line, at the same fraction
      { const sp = S.p113f_needle_s_door, cy = Math.round((32 + 0.5) / 84 * sp.h - 0.5), cx = Math.floor(sp.w / 2), a = (x, y) => sp.data[y * sp.w + x] >>> 24;
        const r = Math.round(4.5 / 84 * sp.h); o.eye = a(cx, cy) === 0 && a(cx - r - 3, cy) > 0 && a(cx + r + 3, cy) > 0 && a(cx, cy - r - 3) > 0 && a(cx, cy + r + 3) > 0; }
      // nothing of the Fold or the ring stands on a walked way, and the ring's walk is outside its stones
      const WALK = /road|track|cobble|_path\b|path$|sett|flag|lane|causeway|street|pave|p22_ram/i, RE = /^(p47_stone|p47_fallen|p113f_(needle|notch|cant|peg|pegred|notchlow|sparrow)|p83_weth|p22_sarsen)/;
      o.onWalk = [];
      for (const id in M) { const m = M[id]; if (!m || !m.entities || !m.floorCells) continue; for (const e of m.entities) { if (!e || !RE.test(e.sprite || '')) continue; const t = m.floorTextures[m.floorCells[(e.y | 0) * m.w + (e.x | 0)]] || ''; if (WALK.test(t)) o.onWalk.push(id + ':' + e.sprite + ':' + t); } }
      { const m = M.p47_stones, R = STONES47.RING; let under = 0, round = 0; for (let i = 0; i < 8; i++) { const s = STONES47.stoneAt(i); if (m.floorTextures[m.floorCells[(s.y | 0) * m.w + (s.x | 0)]] === 't_moss') under++; }
        for (let a = 0; a < 6.28; a += 0.3) { const x = R.x + Math.cos(a) * (R.r + 2.2), y = R.y + Math.sin(a) * (R.r + 2.2); if (m.floorTextures[m.floorCells[(y | 0) * m.w + (x | 0)]] === 't_moss') round++; }
        o.ring = { under, round }; }
      // a sighting closes in by night
      const s = FOLD113.siteOf('n_hound'); o.zoom = FOLD113.zoomFor('s_hound', FOLD113.aimAt('s_hound', 0, 0.96));
      o.lens = typeof R3D !== 'undefined' && R3D.camera && R3D.camera.setZoom ? [R3D.camera.setZoom(3), R3D.camera.setZoom(20), R3D.camera.setZoom(0.2), R3D.camera.zoom()] : null;
      o.stars = FOLD113.figStars('s_hound').stars.length;
      return o;
    });
    check(!r.repainted.length, 'every stone of the Fold, the Weekstones, the Grey Wethers and the door-stone repainted' + (r.repainted.length ? ' (not: ' + r.repainted.join(', ') + ')' : ''));
    check(r.big && JSON.stringify(r.hs) === JSON.stringify([2.6, 1.9, 1.75, 0.56]), 'more pixels, the same height in the world (' + r.hs.join(', ') + ')');
    check(r.eye, 'a needle-stone\'s eye is still clear, the same size, at the same height, on the stone\'s line');
    check(!r.onWalk.length, 'no standing stone of the Fold, the ring or the Wethers on a walked way' + (r.onWalk.length ? ': ' + r.onWalk.slice(0, 4).join(', ') : ''));
    check(r.ring.under === 0 && r.ring.round >= 18, 'the ring is walked outside its stones, never under them (' + r.ring.round + ' of 21 points on the walk)');
    check(r.zoom > 1.5 && r.zoom <= 6 && r.stars === 5, 'a night sighting at the Hound\'s Step closes in (' + r.zoom.toFixed(2) + 'x) on its five stars');
    check(r.lens && r.lens[0] === 3 && r.lens[1] === 8 && r.lens[2] === 1 && r.lens[3] === 1, 'the lens is held between 1 and 8');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0].slice(0, 200) : ''));
  } catch (e) { check(false, 'browser run: ' + (e && e.message ? e.message : e)); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
