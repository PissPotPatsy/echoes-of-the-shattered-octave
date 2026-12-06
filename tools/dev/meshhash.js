// node tools/dev/meshhash.js <url> <out.json>
// The 3D view's static mesh of each listed place, vertex and index for vertex and index, hashed (taken in an extension,
// so before any extension adds its own triangles), to compare one build with another (Phase 137).
// Phase 140: the guard waits on what this build has (EAVES78, G.maps, Engine.canvas); Engine.sprites.proctor does
// not exist (Engine.sprites holds textures), so the old guard waited forever.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs');
const [url, out] = process.argv.slice(2);
const IDS = ['tavern', 'chapel', 'greenhall', 'quarry', 'rootvault', 'cloister', 'catacombs', 'oakhaven', 'deepwoods', 'p94_anchorage', 'p95_house', 'mill', 'p22_hanger', 'mausoleum', 'belfry', 'malting', 'wickhouse', 'surgery', 'lyra_house', 'watchhouse', 'underhedge', 'clearing', 'whispergrove', 'greenroot'];
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); p.setDefaultTimeout(600000);
  await p.addInitScript(() => { window.__r3d21 = { automation: true }; });
  await p.goto(url + '/index.html?nosw=1');
  await p.waitForFunction(() => typeof EAVES78 !== 'undefined' && typeof G !== 'undefined' && !!G.maps && typeof Engine !== 'undefined' && !!Engine.canvas && G.state === 'title', null, { polling: 250 });
  const hit = async (sel) => { const l = p.locator(sel).first(); if (await l.count()) await l.dispatchEvent('click'); };
  await hit('#btn-new'); await p.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await p.locator('#c-go').count()); i++) { const c = p.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await p.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip'); await p.waitForFunction(() => G.state === 'play');
  await p.evaluate(() => {
    window.requestAnimationFrame = () => 0; R3D.setMode('on'); window.__mh = {};
    R3D.extendMesh((m, h) => { const B = h.B; const v = new Uint8Array(B.v.buffer, B.v.byteOffset, B.nv * 12 * 4), ix = new Uint8Array(B.i.buffer, B.i.byteOffset, B.ni * B.i.BYTES_PER_ELEMENT); let x = 0x811c9dc5 | 0; for (let i = 0; i < v.length; i++) x = Math.imul(x ^ v[i], 16777619); for (let i = 0; i < ix.length; i++) x = Math.imul(x ^ ix[i], 16777619); window.__mh[m.id] = (x >>> 0).toString(16) + ' v' + B.nv + ' i' + B.ni; return 0; });
  });
  const res = {};
  for (const id of IDS) {
    res[id] = await p.evaluate(async (id) => { if (!G.maps[id]) return 'no map'; closeModal(); loadMap(id); G.state = 'play'; delete window.__mh[id]; R3D.invalidate(); for (let i = 0; i < 3 && !window.__mh[id]; i++) { try { render(); } catch (e) { return 'err ' + e.message; } await new Promise((r) => setTimeout(r, 200)); } return window.__mh[id] || 'not built'; }, id);
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1)); console.log(JSON.stringify(res));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
