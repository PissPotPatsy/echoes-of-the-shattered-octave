// node tools/dev/r3dframehash.js <url> <out.json>
// Phase 140: the 3D view's frame at the wheel's map, hashed as a PNG, because the classic view's framehash
// cannot see it (it hashes Engine.canvas, the 2D canvas). It turns R3D on, puts the camera at the clearing's
// headframe, pins the clocks as framehash pins them, renders, and screenshots the 3D canvas (#r3d21-gl,
// js/r3d21.js l. 248) at six and at noon. Today, with no wheel, every rest frame equals main's — the baseline
// the build is judged against. Run it twice on the reference first: a frame that changes between runs (motes, a
// clock not pinned) is not comparable.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs');
const [url, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.setDefaultTimeout(600000);
  await p.goto(url + '/index.html?nosw=1');
  await p.waitForFunction(() => typeof EAVES78 !== 'undefined' && typeof Engine !== 'undefined' && !!Engine.canvas && G.state === 'title' && typeof R3D !== 'undefined' && !!document.getElementById('r3d21-gl'), null, { polling: 250 });
  const hit = (sel) => p.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await p.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await p.locator('#c-go').count()); i++) { const c = p.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await hit('#c-next'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await p.waitForFunction(() => G.state === 'play');
  const res = await p.evaluate(() => {
    if (R3D.setMode) R3D.setMode('on');
    let h = null;
    for (const id of Object.keys(G.maps)) {
      try {
        const plan = EAVES78.planOf(G.maps[id]);
        for (const b of plan.houses || []) for (const x of b.extras || []) if (x.kind === 'headframe' && !h) h = { map: id, name: G.maps[id].name, label: b.label, x: x.x, y: x.y, z: x.z };
      } catch (e) { /* a map without a plan has no headframe */ }
    }
    if (!h) return { error: 'no headframe in any map' };
    const m = G.maps[h.map]; G.map = m; G.mapId = h.map; G.ents = m.entities; Engine.setMap(m);
    Engine.cam.x = h.x - 6; Engine.cam.y = h.y + 8; Engine.cam.dir = 0.35; Engine.cam.pitch = -0.3; Engine.cam.bob = 0;   // the terrace, looking down at the wheel
    return { headframe: h, cam: { x: Engine.cam.x, y: Engine.cam.y }, mode: R3D.active ? R3D.active() : null };
  });
  if (res.error) { fs.writeFileSync(out, JSON.stringify(res)); console.log(JSON.stringify(res)); await b.close(); return; }
  const shot = async (tod) => {
    await p.evaluate((tod) => {
      const rn = Math.random, pn = performance.now.bind(performance), dn = Date.now; let sd = 7;
      Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; performance.now = () => 123456; Date.now = () => 1700000000000;
      try { G.tod = tod; Engine.setTime(5); Engine.setWeather({ haze: 0, dark: 0, cloud: 0, tint: [196, 200, 214], flash: 0 }); Engine.setFlicker(1); Engine.render(G.ents, G.tod); }
      finally { Math.random = rn; performance.now = pn; Date.now = dn; }
    }, tod);
    return await p.locator('#r3d21-gl').screenshot();
  };
  const hash = (buf) => { let hh = 0x811c9dc5 | 0; for (let i = 0; i < buf.length; i += 1) hh = Math.imul(hh ^ buf[i], 16777619); return (hh >>> 0).toString(16); };
  res.frames = {};
  for (const [t, tod] of [['six', 0.25], ['noon', 0.5]]) res.frames[t] = hash(await shot(tod));
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
