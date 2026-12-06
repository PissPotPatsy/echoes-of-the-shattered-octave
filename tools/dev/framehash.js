// node tools/dev/framehash.js <url> <out.json>
// The Classic view's frame of a set of places, every clock pinned (as test/light21 takes it), hashed byte for byte, to
// compare one build with another (Phase 137: every place without rooms of their own height the same as main). Run it
// three times on the reference first: a place whose frame differs between runs there (sun-shaft motes, a clock that is
// not pinned) cannot be compared this way. Phase 140: the guard waits on what this build has (EAVES78, G.maps,
// Engine.canvas); Engine.sprites.proctor does not exist (Engine.sprites holds textures).
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs');
const [url, out, r3dArg] = process.argv.slice(2), r3d = r3dArg === '1';
const SCENES = [['tavern', 8.5, 10.5, -0.5, 0.5], ['tavern', 4.5, 7.5, 0, 0.9], ['chapel', 6.5, 10.5, -0.5, 0.5], ['greenhall', 8.5, 9.5, -0.5, 0.6], ['quarry', null, null, 0, 0.4], ['rootvault', null, null, 0.3, 0.4], ['cloister', null, null, 0.5, 0.5], ['catacombs', null, null, 0, 0.5], ['oakhaven', 23.5, 6.5, 0.5, 0.5], ['deepwoods', 27.5, 30.5, -0.5, 0.95], ['p94_anchorage', null, null, 0, 0.5], ['p95_house', null, null, 0, 0.5], ['mill', 2.0, 6.5, 0, 0.5], ['p22_hanger', null, null, 0, 0.5]];
(async () => {
  const b = await chromium.launch({ args: r3d ? ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.setDefaultTimeout(600000);
  if (r3d) await p.addInitScript(() => { window.__r3d21 = { automation: true }; });
    await p.goto(url + '/index.html?nosw=1');
  await p.waitForFunction(() => typeof EAVES78 !== 'undefined' && typeof G !== 'undefined' && !!G.maps && typeof Engine !== 'undefined' && !!Engine.canvas && G.state === 'title', null, { polling: 250 });
  const hit = async (sel) => { const l = p.locator(sel).first(); if (await l.count()) await l.dispatchEvent('click'); };
  await hit('#btn-new'); await p.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await p.locator('#c-go').count()); i++) { const c = p.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await p.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await p.waitForFunction(() => G.state === 'play');
  await p.evaluate((r3d) => { window.requestAnimationFrame = () => 0; GFX.scale = 2; Engine.setScale(2); if (r3d && typeof R3D !== 'undefined') R3D.setMode('on'); }, r3d);
  const res = {};
  for (const [id, x, y, dir, tod] of SCENES) {
    const r = await p.evaluate(([id, x, y, dir, tod]) => {
      if (!G.maps[id]) return 'no map';
      const pin = (fn) => { const rn = Math.random, pn = performance.now.bind(performance), dn = Date.now; let sd = 7; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; performance.now = () => 123456; Date.now = () => 1700000000000; try { return fn(); } finally { Math.random = rn; performance.now = pn; Date.now = dn; } };
      pin(() => { closeModal(); G.state = 'paused'; G.day = 3; G.tod = tod; loadMap(id, x == null ? undefined : { x, y, dir: dir * Math.PI }); if (x == null) Engine.cam.dir = dir * Math.PI; G.fadeT = 0; G.tod = tod; Engine.cam.pitch = 0.15; Engine.cam.bob = 0; Weather.hold('clear'); });
      pin(() => {
        for (const k of ['coldBreath', 'windSigns', 'dyingLights']) GFX[k] = false;
        if (typeof FLORA !== 'undefined') { FLORA.hold(true); FLORA.T = 5; }
        const ents = G.ents.filter(e => e.kind === 'deco');
        for (const e of ents) { for (const k of Object.keys(e)) if (k.startsWith('anim') && typeof e[k] === 'number') e[k] = (k === 'animSX' || k === 'animSY' || k === 'animAlpha') ? 1 : 0; e.animSprite = null; e.animFlip = false; e._fb = 0; }
        PARTICLES.mapId = null; ANIM.dirLast = Engine.cam.dir;
        Engine.setTime(5); Engine.setWeather({ haze: 0, dark: 0, cloud: 0, tint: [196, 200, 214], flash: 0 }); Engine.setFlicker(1);
        Engine.cam.bob = 0; Engine.render(ents, G.tod);
      });
      const c = Engine.canvas, g = c.getContext('2d', { willReadFrequently: true });
      let d; try { d = g.getImageData(0, 0, c.width, c.height).data; } catch (e) { return 'err ' + e.message; }
      let hh = 0x811c9dc5 | 0; for (let i = 0; i < d.length; i += 1) hh = Math.imul(hh ^ d[i], 16777619);
      return (hh >>> 0).toString(16) + ' ' + c.width + 'x' + c.height + (Engine.lastRelief ? ' relief' : '');
    }, [id, x, y, dir, tod]);
    res[id + '@' + x + ',' + y] = r;
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
