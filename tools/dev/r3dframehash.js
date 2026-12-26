// node tools/dev/r3dframehash.js <url> <out.json>
// Phase 140: the 3D view's frame at the wheel's map, hashed as a PNG, because the classic view's framehash
// cannot see it (it hashes Engine.canvas, the 2D canvas). It turns R3D on, puts the camera at the clearing's
// headframe, pins the clocks as framehash pins them, renders, and reads the 3D canvas (#r3d21-gl, js/r3d21.js
// l. 248) at six −10 s, six, six +0.5 s, six +2 s and noon. On main (no wheel) every scene is the baseline the
// build is judged against; after the build each scene is read again with GFX.wheel140 off, and the rest scenes
// must equal that (the wheel does not move the rest frame), while six +0.5 s must differ. The 3D view draws in
// the game's global render() (r3d21 wires it), not Engine.render; the canvas is read as a PNG in the same task
// as the draw. Run it twice on the reference first: a frame that changes between runs is not comparable.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs'); const open140 = require('./open140');
const [url, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.setDefaultTimeout(600000);
  await p.goto(url + '/index.html?nosw=1');
  await open140(p);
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
    Engine.cam.x = h.x - 6; Engine.cam.y = h.y + 8; Engine.cam.dir = -0.93; Engine.cam.pitch = 0.15; Engine.cam.bob = 0;   // the terrace, looking at the wheel
    G.fadeT = 0; GFX.wheel140 = true; GFX.quarryWork = true; if (R3D.setMode) R3D.setMode('on'); if (R3D.invalidate) R3D.invalidate();
    return { headframe: h, cam: { x: Engine.cam.x, y: Engine.cam.y }, mode: R3D.mode ? R3D.mode() : null };
  });
  if (res.error) { fs.writeFileSync(out, JSON.stringify(res)); console.log(JSON.stringify(res)); await b.close(); return; }
  const shot = async (tod, wheel, warm) => {
    const url = await p.evaluate(([tod, wheel, warm]) => {
      GFX.wheel140 = wheel; if (R3D.invalidate) R3D.invalidate(); G.fadeT = 0;
      const rn = Math.random, pn = performance.now.bind(performance), dn = Date.now; let sd = 7;
      Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647; performance.now = () => 123456; Date.now = () => 1700000000000;
      try {
        G.tod = warm ? 0.5 : tod; Engine.setTime(5); Engine.setWeather({ haze: 0, dark: 0, cloud: 0, tint: [196, 200, 214], flash: 0 }); Engine.setFlicker(1);
        render(G.ents, G.tod);   // the game's global render: r3d21 draws the 3D view inside it
        render(G.ents, G.tod);   // the first frame after a rebuild can upload a texture; read the settled second
        return document.getElementById('r3d21-gl').toDataURL('image/png');
      } finally { Math.random = rn; performance.now = pn; Date.now = dn; }
    }, [tod, wheel, warm]);
    const b = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64');
    let hh = 0x811c9dc5 | 0; for (let i = 0; i < b.length; i += 1) hh = Math.imul(hh ^ b[i], 16777619);
    return (hh >>> 0).toString(16);
  };
  const S = 90 * 24;   // js/game.js l. 2290: G.tod += dt / (90 * 24)
  const SCENES = [['six-10s', 0.25 - 10 / S], ['six', 0.25], ['six+0.5s', 0.25 + 0.5 / S], ['six+2s', 0.25 + 2 / S], ['noon', 0.5]];
  res.frames = {}; res.off = {};
  await shot(0.5, true, true);   // build the mesh at noon, then read the scenes without rebuilding
  for (const [t, tod] of SCENES) res.frames[t] = await shot(tod, true, false);
  await shot(0.5, false, true);
  for (const [t, tod] of SCENES) res.off[t] = await shot(tod, false, false);
  res.same = {}; for (const [t] of SCENES) res.same[t] = res.frames[t] === res.off[t];
  await p.evaluate(() => { GFX.wheel140 = true; if (R3D.invalidate) R3D.invalidate(); });
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
