// node tools/dev/wheelhash.js <url> <out.json>
// Phase 140: the quarry headframe's wheel — its two quads (the e78_sheave texture) at 0, 90, 180 and 270
// degrees, hashed vertex by vertex, to prove the turn before the wheel turns. It reads the maps (G.maps) and
// eaves78's plan (EAVES78.planOf), so it runs on main today, where the wheel is at rest: the four hashes are
// the wheel turned by that much, a fixed picture to compare every rest frame against after the build. After
// the build it hashes WHEEL140's own geometry and reports whether the two agree ("agree": true).
// Run it twice on the reference first: a page whose maps or headframe are not found is not comparable.
// It waits on the boot (EAVES78, Engine.canvas, the title) and starts a game through the title and its name, as
// the old tools do; G.maps does not exist at the title. The old tools' guard Engine.sprites.proctor does
// not exist in this build (Engine.sprites holds textures such as p_barrel), so they wait forever — a fix the
// design names (§6.2).
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs'); const open140 = require('./open140');
const [url, out] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.setDefaultTimeout(600000);
  await p.goto(url + '/index.html?nosw=1');
  await open140(p);
  const res = await p.evaluate(() => {
    const found = [];
    for (const id of Object.keys(G.maps)) {
      try {
        const plan = EAVES78.planOf(G.maps[id]);
        for (const b of plan.houses || []) for (const x of b.extras || []) if (x.kind === 'headframe') found.push({ map: id, name: G.maps[id].name, label: b.label, x: x.x, y: x.y, z: x.z });
      } catch (e) { /* a map without a plan has no headframe */ }
    }
    if (!found.length) return { error: 'no headframe in any map (not a game page, or the maps did not load)' };
    const h = found[0], wr = 0.5, z1 = h.z + 2.7, wz = z1 + wr * 0.72;            // js/eaves78.js ll. 912-913
    const hash = (deg) => {
      const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
      let hh = 0x811c9dc5 | 0;
      const feed = (v) => { const u = new Uint8Array(new Float32Array([v]).buffer); for (let i = 0; i < 4; i++) hh = Math.imul(hh ^ u[i], 16777619); };
      for (const ny of [-0.02, 0.02]) for (const [x0, x1, z0, z1] of [[h.x - wr, h.x + wr, wz - wr, wz + wr]]) {
        for (const [x, z] of [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]) {
          feed(h.x + (x - h.x) * c - (z - wz) * s); feed(h.y + ny); feed(wz + (x - h.x) * s + (z - wz) * c);
        }
      }
      return (hh >>> 0).toString(16);
    };
    // (Phase 140) after the build the wheel's own mesh is js/wheel140.js's; hash that, or the same geometry here on
    // main (where there is no module). The two must agree at every angle, which is the tool's first proof.
    const spec = { x: h.x, y: h.y, wz, wr, layer: -1 };
    const built = typeof WHEEL140 !== 'undefined';
    const at = (deg) => built ? WHEEL140.hash(deg, spec) : hash(deg);
    const out = { headframe: h, z1: Math.round(z1 * 1000) / 1000, wz: Math.round(wz * 1000) / 1000, built, angles: { 0: at(0), 90: at(90), 180: at(180), 270: at(270) } };
    if (built) out.module = { on: WHEEL140.on(), live: Math.round(WHEEL140.angle() * 1e6) / 1e6, liveDeg: Math.round(WHEEL140.angle() * 180 / Math.PI * 1000) / 1000 };
    out.agree = built ? [0, 90, 180, 270].every((d) => at(d) === hash(d)) : null;
    return out;
  });
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
