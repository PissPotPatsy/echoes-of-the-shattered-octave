// Phase 146a and b: the Weeping Canopy over the Grove, and under it (7 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/canopy146.test.js
// Static: the files, the baked maps, the French, the switches, the cues. Browser: the root edge and the path; the foot's
// map; the maps load; the classic view paints the Canopy over the Court's sky and nowhere else, and not with the switch
// off; the twinkle (steady with its switch off, flaring at night with it on); the 3D view's map; the Chorister; the pool;
// the cues; the foot built without drawing from Math.random; no page errors.
'use strict';
const { waits } = require('./waiting229');   // changed on 30 Dec 2026; no French for now (the owner, 16 Dec 2026)
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

// ---------------------------------------------------------------- static
const src = read('js/canopy146.js'), html = read('index.html');
const tag = (f) => html.indexOf('js/' + f);
check((html.match(/js\/canopy146\.js\?v=\d+/g) || []).length === 1 && tag('canopy146.js') < tag('p12conseq.js') && tag('light21.js') < tag('canopy146.js'), 'index.html loads js/canopy146.js once, after light21 and before p12conseq');
for (const f of ['js/canopy146.js', 'js/p12conseq.js', 'js/light21.js', 'js/festivals12.js', 'js/audio.js', 'js/score.js']) {
  let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, f)]); } catch (e) { ok = false; }
  check(ok, 'node --check ' + f);
}
const code = src.replace(/\/\/.*$/gm, '');
check(!/Math\.random\(\)/.test(code.replace(/Math\.random = \(\) =>/g, '')) && !/\beval\(|new Function|innerHTML/.test(code), 'no Math.random draws, eval, new Function or innerHTML in the module');
const png = (f) => { const b = fs.readFileSync(path.join(ROOT, f)); return { w: b.readUInt32BE(16), h: b.readUInt32BE(20), type: b[25] }; };
const imgs = ['court', 'under'].flatMap((s) => ['col', 'glow', 'aux'].map((k) => 'img/canopy146/' + s + '-' + k + '.png'));
check(imgs.every((f) => { const p = png(f); return p.w === 1536 && p.h === 384 && p.type === 2; }), 'six baked maps, 1536 x 384 RGB (opaque: no alpha to be premultiplied away)');
const sw = read('sw.js');
check(imgs.every((f) => sw.includes('"' + f + '"')), 'the service worker precaches the baked maps');
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'").replace(/\\n/g, '\\n'));
const fr = new Map(read('tools/i18n/p146-canopy.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
check(T.length >= 25 && T.every((t) => waits(t) || (fr.has(t) && fr.get(t))), 'every line has its French (' + T.length + ' lines)');
check(/'canopyTwinkle'/.test(read('js/presets.js').split('const LOW_OFF')[1].split('\n')[0] + read('js/presets.js').split('const LOW_OFF')[1].split('\n')[1]), 'the twinkle is in LOW_OFF (off in Low; Original keeps unknown effects off)');
check(/canopy: \{ gap: \[16, 34\] \}, undercanopy: \{ gap: \[10, 22\] \}/.test(read('js/audio.js')) && fs.existsSync(path.join(ROOT, 'music/canopy.mp3')) && fs.existsSync(path.join(ROOT, 'music/undercanopy.mp3')), 'the two cues are tracks, and their recordings are there');
check(/whispergrove: \['grove', 'canopy'\]/.test(read('js/score.js')), 'in the Extended score the Grove\'s piece still takes its turns with the new cue');
check(fs.existsSync(path.join(ROOT, 'tools/music/pieces/canopy.py')) && fs.existsSync(path.join(ROOT, 'tools/music/pieces/undercanopy.py')) && fs.existsSync(path.join(ROOT, 'tools/dev/canopy146/bake.html')) && fs.existsSync(path.join(ROOT, 'tools/dev/canopy146/pack.py')), 'the sources are kept: the two pieces, the bake and the packer');
const l21 = read('js/light21.js');
check(/uniform sampler2D uL21CanT/.test(l21) && /gl\.TEXTURE13\); gl\.bindTexture\(gl\.TEXTURE_2D, null\)/.test(l21), 'the 3D sky reads the Canopy on unit 13 and leaves the unit as it found it (js/cover105.js uses it too)');

// ---------------------------------------------------------------- browser
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /canopy146|light21/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 777; window.__rand = 0; Math.random = () => { window.__rand++; return (s = (s * 16807) % 2147483647) / 2147483647; }; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof CANOPY146 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Canopy Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    await page.waitForFunction(() => CANOPY146.skies().court && CANOPY146.skies().court.ready && CANOPY146.skies().under && CANOPY146.skies().under.ready, null, { timeout: 120000 });
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {};
      const wg = G.maps.whispergrove, un = G.maps[CANOPY146.UNDER];
      o.roots = CANOPY146.ROOT_CELLS.map(([x, y]) => (wg.get(x, y) || {}).tex);
      const pc = wg.get(CANOPY146.PATH[0], CANOPY146.PATH[1]); o.path = pc && pc.door && pc.portal ? pc.portal.map : null;
      o.under = !!un && un.w === 40 && un.h === 30 && un.outdoor && un.danger === 0;
      const bk = un.get(CANOPY146.UPATH[0], CANOPY146.UPATH[1]); o.back = bk && bk.door && bk.portal ? [bk.portal.map, bk.portal.x, bk.portal.y] : null;
      o.backOpen = !wg.isSolidCell(Math.floor(bk.portal.x), Math.floor(bk.portal.y));
      o.spawnOpen = !un.isSolidCell(Math.floor(un.spawn.x), Math.floor(un.spawn.y));
      o.shelf = un.entities.some((e) => e.use === 'p12_canopy'); o.seam = un.entities.some((e) => e.use === 'p146_listen'); o.pool = un.entities.some((e) => e.use === 'p146_pool');
      o.noColumn = !((wg.get(31, 12) || {}).p12canopy);
      o.flare = [CANOPY146.flare(100, 0), CANOPY146.flare(100, 0), CANOPY146.flare(100, 3)];
      // the classic view
      R3D.setMode('off', { noSave: true }); PRESETS.apply('medium');
      const look = (map, x, y, dir, pitch, tod) => { G.state = 'paused'; loadMap(map, { x, y, dir }); G.tod = tod; G.fadeT = 0; Engine.cam.x = x; Engine.cam.y = y; Engine.cam.dir = dir; Engine.cam.pitch = pitch; G.state = 'play'; render(); return Object.assign({}, CANOPY146.stats); };
      GFX.canopyTwinkle = false;
      o.court = look('whispergrove', 26.5, 12.5, -Math.PI / 2, 100, 0.93);
      o.south = look('whispergrove', 26.5, 12.5, Math.PI / 2, 0, 0.93);
      o.yard = look('p31_bellyard', 31.5, 11.5, -Math.PI / 2 - 0.4, 100, 0.74);
      o.oak = look('oakhaven', 23.5, 6.5, -Math.PI / 2, 100, 0.93);
      GFX.canopySky = false; o.off = look('whispergrove', 26.5, 12.5, -Math.PI / 2, 100, 0.93); GFX.canopySky = true;
      GFX.canopyTwinkle = true; const lit = []; for (let k = 0; k < 6; k++) { Engine.setTime(k * 2); lit.push(look('whispergrove', 26.5, 12.5, -Math.PI / 2, 100, 0.93).lit); } o.lit = lit;
      Engine.setTime(0); o.noonLit = look('whispergrove', 26.5, 12.5, -Math.PI / 2, 100, 0.5).lit;
      o.underView = look(CANOPY146.UNDER, 20.5, 22.5, -Math.PI / 2, 100, 0.8);
      // the 3D view's map
      const fake = { createTexture: () => ({}), bindTexture() {}, pixelStorei() {}, texImage2D(...a) { fake.size = [a[3], a[4]]; }, texParameteri() {}, deleteTexture() {}, TEXTURE_2D: 1, RGBA8: 2, RGBA: 3, UNSIGNED_BYTE: 4 };
      const g1 = CANOPY146.skyGL(fake, { outdoor: true, map: G.maps.whispergrove, env: { skyDay: 0.1, wx: {} } });
      o.gl = g1 ? { t: !!g1.t, k: g1.k, size: fake.size } : null;
      o.glOak = CANOPY146.skyGL(fake, { outdoor: true, map: G.maps.oakhaven, env: { skyDay: 0.1, wx: {} } });
      // the cues
      o.cues = [CANOPY146.cueFor('grove', 'whispergrove'), CANOPY146.cueFor('grove', 'p146_under'), CANOPY146.cueFor('grove', 'deepwoods'), CANOPY146.cueFor('town', 'whispergrove')];
      loadMap(CANOPY146.UNDER, { x: 20.5, y: 22.5, dir: 0 }); G.state = 'play'; for (const e of G.ents) if (e && e.kind === 'enemy') e.dead = true;
      musicDirector(0.05); const cu = CANOPY146.stats.cue;
      loadMap('whispergrove', { x: 24.5, y: 43.5, dir: 0 }); G.state = 'play'; for (const e of G.ents) if (e && e.kind === 'enemy') e.dead = true;
      musicDirector(0.05); o.asked = [cu, CANOPY146.stats.cue];
      // the Chorister, the pool
      window.__ev = []; const _se = window.showEvent; window.showEvent = (t, b, btns) => { window.__ev.push([t, b, btns.map((x) => x.t)]); (btns[btns.length - 1].f || (() => {}))(); };
      G.flags.p146_listen = 0; const j0 = G.journal.length; CANOPY146.listen(); o.listen = { ev: window.__ev[0], flag: G.flags.p146_listen, journal: G.journal.length - j0 };
      window.showEvent = _se;
      G.flags.p146_pool = 0; CANOPY146.pool(); o.poolFlag = G.flags.p146_pool;
      G.flags.p146_listen = 9; CANOPY146.sanitize(); o.clamped = G.flags.p146_listen;
      return o;
    });
    check(r.roots.every((t) => t === 'p146_root') && r.path === 'p146_under', 'the Court\'s north edge is roots between the Cloister and the Malting, and the root path opens there');
    check(r.under && r.back && r.back[0] === 'whispergrove' && r.backOpen && r.spawnOpen, 'Under the Canopy: 40 by 30, outdoor, danger 0; its way back lands on open marble; its spawn is open');
    check(r.shelf && r.seam && r.pool && r.noColumn, 'the candle shelf stands at the foot (P1.2\'s, moved); the seam and the pool are there; no tall column on the Court');
    check(r.flare[0] === r.flare[1] && r.flare.every((v) => v >= 0 && v <= 1), 'a crystal\'s flare is a pure function of its phase and the time');
    check(r.court.px > 2000 && r.court.spot === 'court' && r.court.crystals > 0, 'classic view, looking north from the Court at night: the Canopy is painted (' + r.court.px + ' pixels, ' + r.court.crystals + ' crystals)');
    check(r.yard.px > 500 && r.yard.spot === 'court', 'from the Bell Yard the Canopy is there too (' + r.yard.px + ' pixels)');
    check(r.oak.px === 0 && r.off.px === 0, 'nothing on Oakhaven\'s sky, and nothing with GFX.canopySky off');
    check(r.court.lit === 0, 'the twinkle switch off: the crystals glow steady');
    check(r.lit.some((v) => v > 0) && new Set(r.lit).size > 1 && r.noonLit === 0, 'the twinkle on, at night: crystals flare, a different few each moment (' + r.lit.join(', ') + '); at noon none');
    check(r.underView.px > 1000 && r.underView.spot === 'under', 'at the foot the foot\'s own map is drawn (' + r.underView.px + ' pixels)');
    check(r.gl && r.gl.t && JSON.stringify(r.gl.size) === '[3072,384]' && r.gl.k[0] === 1 && r.gl.k[2] > 0 && !r.glOak, 'the 3D view: one 3072 x 384 map (colour | glow) for the Court, the twinkle up at night; nothing for Oakhaven');
    check(JSON.stringify(r.cues) === '["canopy","undercanopy","grove","town"]' && JSON.stringify(r.asked) === '["undercanopy","canopy"]', 'the scores: the Grove\'s cue is the Canopy\'s on the Court and its streets, the foot\'s at the foot; nothing else changes (' + JSON.stringify(r.asked) + ')');
    check(r.listen.ev && r.listen.ev[0] === 'The Chorister' && /Halder Wick/.test(r.listen.ev[1]) && r.listen.flag === 1 && r.listen.journal >= 1, 'the seam: the Chorister\'s names through the bark, Halder Wick first; the flag and a logbook line');
    check(r.poolFlag === 1 && r.clamped === 0, 'the pool sets its flag; a bad flag is put back to 0');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
