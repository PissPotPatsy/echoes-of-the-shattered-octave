// Phase 154: fireplaces that bounced and things that floated (7 Dec 2026). The owner: "ive noticed that fireplaces
// bounce and objects float so run a game wide check and fix those issues please."
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/settle154.test.js
// Static: js/settle154.js loaded once; js/anim.js no longer stretches a hearth, a brazier, a torch or a campfire.
// Browser: a hearth and a campfire keep their height while their flames move and their light flickers; across every
// map, nothing that stands (deco or item, no height of its own, not hanging) has its foot over falling ground by more
// than a sixteenth of a step where the fall is under half a step; the pictures with air under them stand on their foot;
// the same every build; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const html = read('index.html'), src = read('js/settle154.js'), anim = read('js/anim.js');
check((html.match(/js\/settle154\.js\?v=\d+/g) || []).length === 1, 'index.html loads js/settle154.js once');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/settle154.js')]); } catch (e) { ok = false; }
check(ok && !/Math\.random\(\)/.test(src.replace(/\/\/.*$/gm, '')), 'node --check js/settle154.js, and no Math.random');
check(/if \(ANIM\.pureFlame\.has\(sp\)\)/.test(anim) && /else \{ e\.animSY = 1; e\.animSX = 1; \}/.test(anim), 'js/anim.js stretches only what is all flame');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /settle154/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof SETTLE154 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const r = await page.evaluate(() => {
      const o = {}, M = buildAllMaps();
      // the fires: a hearth and a campfire through a second of animation
      o.fire = ['hearth', 'campfire', 'brazier', 'torch'].map((sp) => { const e = { kind: 'deco', sprite: sp, x: 1, y: 1 }; let lo = 9, hi = -9, glo = 9, ghi = -9; for (let i = 0; i < 40; i++) { animDeco(e, 0.025, i * 0.025, false); const sy = e.animSY == null ? 1 : e.animSY; lo = Math.min(lo, sy); hi = Math.max(hi, sy); glo = Math.min(glo, e.animGlow || 0); ghi = Math.max(ghi, e.animGlow || 0); } return [sp, hi - lo, ghi - glo]; });
      // every map: nothing standing hangs over falling ground
      const H = SETTLE154.HANGS, ST = /^(sign|lamp|p91_lamp|p22_bellash|p_reed1|p_reed2|p79_reedrow)$/;
      o.hang = []; o.settled = 0;
      for (const id in M) { const m = M[id]; if (!m || !m.entities || !(m.smooth || m.lvls)) continue;
        for (const e of m.entities) { if (!e || !e.sprite || (e.kind !== 'deco' && e.kind !== 'item') || e._p148 || (e.transient && !e._flora) || (H.test(e.sprite) && !ST.test(e.sprite))) continue;
          if (e._p154) { o.settled++; continue; } if (e.yOff) continue;
          const g0 = m.groundAt(e.x, e.y), rr = Math.max(0.2, (Number(e.radius) || 0.3) * 0.9); let gmin = g0; for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; gmin = Math.min(gmin, m.groundAt(e.x + Math.cos(a) * rr, e.y + Math.sin(a) * rr)); }
          const d = g0 - gmin; if (d > 0.06 && d <= 0.5) o.hang.push(id + ':' + e.sprite + ':' + d.toFixed(2)); } }
      // the pictures with air under them now stand on their foot
      o.pics = SETTLE154.GROUND_PICS.filter((n) => Engine.sprites[n]).map((n) => { const sp = Engine.sprites[n]; let low = -1; for (let y = sp.h - 1; y >= 0 && low < 0; y--) for (let x = 0; x < sp.w; x++) if ((sp.data[y * sp.w + x] >>> 24) > 40) { low = y; break; } const gap = (sp.h - 1 - low) / sp.h * (sp.hs || 1); return [n, Math.abs(gap - (sp.dy || 0)) < 0.01]; });
      // the same every build
      { const sig = (m) => m.entities.filter((e) => e && e._p154).map((e) => e.sprite + e.yOff).join(','); const B = buildAllMaps(); o.same = ['p22_hanger', 'p22_combe', 'deepwoods', 'p83_wethers'].every((id) => sig(M[id]) === sig(B[id])); }
      return o;
    });
    check(r.fire.every(([sp, d, g]) => d < 0.001 && g > 0.05), 'the hearth, the campfire, the brazier and the torch keep their height; only their light flickers (' + r.fire.map(([s, d, g]) => s + ' ' + d.toFixed(3) + '/' + g.toFixed(2)).join(', ') + ')');
    check(!r.hang.length && r.settled > 1000, 'nothing standing hangs over falling ground (' + r.settled + ' settled into their slopes)' + (r.hang.length ? ': ' + r.hang.slice(0, 5).join(', ') : ''));
    check(r.pics.length >= 12 && r.pics.every(([, ok]) => ok), 'the pictures with air under them stand on their foot (' + r.pics.length + ')');
    check(r.same, 'the same every build');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0].slice(0, 200) : ''));
  } catch (e) { check(false, 'browser run: ' + (e && e.message ? e.message : e)); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
