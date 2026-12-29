// PREVIEW_URL=http://127.0.0.1:3941 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/wearer225.test.js
// Phase 225: the Wearer's new painting. It is made of air: what stands behind it is seen through it in the 3D view and in the
// classic one, more at the edge than at the core; its shadow is faint; the bending of the air is in the pictures, comes round
// again, is the same every time and stands still under Reduce motion; it leaves nothing where it stood but what it drops.
'use strict';
const assert = require('node:assert'), { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1000, height: 640 } }), errs = []; page.on('pageerror', (e) => errs.push(e.message));
    await page.addInitScript(() => { window.__r3d21 = { automation: true, force: true }; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3000') + '/index.html?nosw=1');
    await page.waitForFunction(() => typeof G !== 'undefined' && G.state === 'title' && typeof MOVES221 !== 'undefined' && MOVES221.WEARER && Engine.sprites.wearer && Engine.sprites.proctor, null, { timeout: 180000 });
    const r = await page.evaluate(() => {
      const F = MOVES221.FIGS.wearer, get = (m, i, o) => MOVES221.getFrame('wearer', m, i, o, true), hash = (s) => { let h = 0; for (const p of s.data) h = (Math.imul(h, 31) + p) | 0; return h + ':' + s.w; };
      const out = { still: [], frames: [] };
      for (const k of ['', '_w1', '_w2', '_a1', '_a2']) { const s = Engine.sprites['wearer' + k]; let part = 0, n = 0; for (const p of s.data) { const a = p >>> 24; if (a > 25) { n++; if (a < 240) part++; } } out.still.push([k, !!s.air, part / n]); }
      GFX.reduceMotion = false;
      for (let o = 0; o < 8; o++) { const s = get('idle', 0, o); let mx = 0, t = 0, n = 0; for (const p of s.data) { const a = p >>> 24; if (a > 25) { t += a; n++; } if (a > mx) mx = a; } out.frames.push([o, s.air, mx / 255, t / n / 255]); }
      // thin at the edge, thicker at the core: along a row through the thighs
      { const s = get('idle', 0, 0), y = Math.round(s.h * 0.55), row = []; for (let x = 0; x < s.w; x++) row.push(s.data[y * s.w + x] >>> 24); out.edgeCore = [row.filter((a) => a > 25 && a < 90).length, row.filter((a) => a > 130).length]; }
      const all = (a) => a.map((i) => hash(get('idle', i, 0)));
      const one = all([0, 1, 2, 3]); MOVES203.clear(); out.same = JSON.stringify(one) === JSON.stringify(all([0, 1, 2, 3])); out.moves = new Set(one).size;
      const air = (ph) => hash(MOVES221.WEARER.air({ w: 40, h: 60, data: new Uint32Array(2400).fill(0xff808080), hs: 1, cx: 0.5, dy: 0 }, ph, {}));
      out.round = air(0) === air(MOVES221.WEARER.N) && air(0) !== air(1);
      // the last of it is as good as nothing
      { const n = F.MOVES.death.n, sum = (s) => { let t = 0; for (const p of s.data) t += p >>> 24; return t; }; out.gone = sum(get('death', n - 1, 0)) / sum(get('death', 0, 0)); }
      // Reduce motion
      const e = { kind: 'enemy', sprite: 'wearer', type: 'wearer', def: ENEMIES.wearer, x: 0, y: 0, hp: 9, state: 'passive' }; GFX.reduceMotion = true;
      const seen = new Set(); for (let k = 0; k < 40; k++) seen.add(JSON.stringify(F.fig.choose(e, 0.2))); out.stillMoves = seen.size;
      out.stillAir = get('walk', 1, 0).data.length > 0 && hash(F.fig.after(PAINTFOLK.render(F.id, '~m203.wearer:walk.1', 0, 0), 'walk', 1, 0)) === hash(F.fig.after(PAINTFOLK.render(F.id, '~m203.wearer:walk.1', 0, 0), 'walk', 4, 0));
      GFX.reduceMotion = false;
      out.shadow = [LOOK10.shadowOf({ kind: 'enemy', sprite: 'wearer', type: 'wearer', def: ENEMIES.wearer }), LOOK10.shadowOf({ kind: 'enemy', sprite: 'proctor', type: 'proctor', def: ENEMIES.proctor })];
      return out;
    });
    for (const [k, air, part] of r.still) assert.ok(air && part > 0.9, 'the still wearer' + k + ' keeps its see-through (' + part + ')');
    for (const [o, air, peak, mean] of r.frames) assert.ok(air && peak > 0.78 && peak < 0.92 && mean > 0.5 && mean < 0.66, 'side ' + o + ': as thin as it was painted (peak ' + peak.toFixed(2) + ', mean ' + mean.toFixed(2) + ')');
    assert.ok(r.edgeCore[0] >= 4 && r.edgeCore[1] >= 20, 'thin at the edge, thicker at the core: ' + r.edgeCore);
    console.log('PASS the pictures: see-through from every side, peak ' + r.frames[0][2].toFixed(2) + ' and mean ' + r.frames[0][3].toFixed(2) + ' from the front, thinner at the edge');
    assert.ok(r.same && r.moves === 4 && r.round, 'the air bends, comes round, and is the same every time: ' + JSON.stringify([r.same, r.moves, r.round]));
    assert.ok(r.stillMoves === 1 && r.stillAir, 'Reduce motion holds it still: ' + JSON.stringify([r.stillMoves, r.stillAir]));
    assert.ok(r.gone < 0.02, 'it comes apart to nothing (' + r.gone + ')');
    assert.ok(r.shadow[0] === 0.35 && r.shadow[1] === 1, 'a faint shadow: ' + r.shadow);
    console.log('PASS the air: four pictures differ, the same again when made again, held still under Reduce motion; the end of it is nothing; a third of a shadow');

    // the see-through kinds beside it (js/air11.js)
    const kinds = await page.evaluate(() => { const g = (sprite, kind, o) => AIR11.ghost.base(Object.assign({ sprite, kind }, o)) > 0; return [g('dirge', 'enemy'), g('quiet', 'enemy'), g('mourner', 'npc'), g('dirge', 'deco', { m203die: true }), g('drowned', 'enemy'), g('dirge', 'deco')]; });
    assert.deepEqual(kinds, [true, true, true, true, false, false], 'who is seen through: the Dirge (and as it goes), the Quiet, the mourner; not a Drowned Hollow');
    // in the game: the same place without it, with it, and with it made solid. How much of what is behind comes through the body:
    // the share of the way from the solid picture back to the empty one (0 a painted man, 1 nobody there)
    const hit = (q) => page.locator(q).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Air Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
    const shot = async (how) => {
      await page.evaluate((how) => { const F = MOVES221.FIGS.wearer.fig; if (!window.__after) window.__after = F.after; F.after = how === 'solid' ? (...a) => { const r = __after(...a), d = r.data.map((p) => ((p >>> 24) > 25 ? (p | 0xff000000) >>> 0 : 0)); return Object.assign(r, { data: d, air: false }); } : __after; MOVES203.clear(); __e._m203 = { mv: 'idle', i: 0 }; __e._pk203 = null; __e.hidden = how === 'none'; ANIM.T = 5; const M = document.getElementById('msgs'); if (M) M.style.display = 'none';   // (a line of words that goes out between two of the pictures is not the Wearer's body)
        render(); render(); }, how);
      return (await page.screenshot({ clip: { x: 0, y: 0, width: 1000, height: 480 } })).toString('base64');
    };
    for (const view of ['3d', 'classic']) {
      const info = await page.evaluate((view) => {
        window.requestAnimationFrame = () => 0; GFX.illustratedScreens = false; PRESETS.apply(view === '3d' ? 'cinematic' : 'medium'); R3D.setMode(view === '3d' ? 'on' : 'off'); GFX.reduceMotion = true;
        loadMap('clearing', { x: 16.5, y: 9, dir: -Math.PI / 2 }); G.state = 'paused'; G.fadeT = 0; G.tod = 0.5; Weather.hold('clear'); for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' || G.ents[i].kind === 'npc') G.ents.splice(i, 1);
        const e = hydrate({ kind: 'enemy', type: 'wearer', x: 16.5, y: 6.8 }); e.facing = Math.PI / 2; G.ents.push(e); window.__e = e; render(); return R3D.active();
      }, view);
      assert.equal(info, view === '3d', 'the ' + view + ' view is up');
      const [none, air, solid] = [await shot('none'), await shot('air'), await shot('solid')];
      const k = await page.evaluate(async (L) => {
        const D = []; for (const u of L) { const im = new Image(); im.src = 'data:image/png;base64,' + u; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); D.push(g.getImageData(300, 100, 400, 300).data); }
        let a = 0, b = 0, n = 0; for (let i = 0; i < D[0].length; i++) { if (i % 4 === 3) continue; const e = D[0][i] - D[2][i]; if (Math.abs(e) < 24) continue; a += (D[1][i] - D[2][i]) * e; b += e * e; n++; } return { share: a / b, n };
      }, [none, air, solid]);
      assert.ok(k.n > 3000 && k.share > 0.25 && k.share < 0.65, view + ': what is behind it comes through: ' + JSON.stringify(k));
      console.log('PASS the ' + view + ' view: ' + Math.round(k.share * 100) + ' in the hundred of what is behind it is seen through its body');
    }
    assert.deepEqual(errs, [], 'no page errors');
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
