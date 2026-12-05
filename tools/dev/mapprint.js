// PREVIEW_URL=http://127.0.0.1:<port> node tools/dev/mapprint.js [out.json]
// A fingerprint of the whole world as buildAllMaps() makes it: every map, walked as a graph (every own property in
// its order, typed arrays byte for byte, numbers by their exact bits, shared objects by their first-seen number), so a
// change that is meant to make the build faster can be shown to make exactly the same world. Also counts the calls
// to Math.random during the build and fingerprints the values they returned, and fingerprints the sprites and textures
// the build leaves behind. Prints one line per map whose print differs between two builds in the same page (it
// should be none), then the totals.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs');
const url = process.env.PREVIEW_URL || 'http://127.0.0.1:8000', out = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await (await b.newContext({ viewport: { width: 1280, height: 720 } })).newPage(); p.setDefaultTimeout(900000);
  await p.addInitScript(() => { try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'off', cap: 80 })); } catch (e) { /* */ } });
  await p.goto(url + '/index.html?nosw=1');
  await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 250 });
  await p.waitForFunction(() => typeof LATEART === 'undefined' || LATEART.pending().length === 0, null, { polling: 250 });
  const r = await p.evaluate(() => {
    const H = () => { let h = 0x811c9dc5 | 0; return { s(str) { for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); }, b(v) { h = Math.imul(h ^ (v & 255), 16777619); }, get v() { return (h >>> 0).toString(16); } }; };
    const f64 = new Float64Array(1), u8 = new Uint8Array(f64.buffer);
    function print(root) {
      const h = H(), seen = new Map(); let n = 0;
      const walk = (v) => {
        const t = typeof v;
        if (v === null) return h.s('N'); if (t === 'undefined') return h.s('U'); if (t === 'boolean') return h.s(v ? 'T' : 'F');
        if (t === 'number') { f64[0] = v; h.s('#'); for (let i = 0; i < 8; i++) h.b(u8[i]); return; }
        if (t === 'string') { h.s('"' + v.length + ':'); h.s(v); return; }
        if (t === 'function') { h.s('fn:' + (v.name || '')); return; }
        if (t !== 'object') { h.s('?' + t); return; }
        if (seen.has(v)) { h.s('@' + seen.get(v)); return; } seen.set(v, n++);
        if (ArrayBuffer.isView(v)) { h.s('TA' + v.constructor.name + v.length + ':'); const by = new Uint8Array(v.buffer, v.byteOffset, v.byteLength); for (let i = 0; i < by.length; i++) h.b(by[i]); return; }
        if (typeof HTMLCanvasElement !== 'undefined' && v instanceof HTMLCanvasElement) { h.s('CV' + v.width + 'x' + v.height); return; }
        if (Array.isArray(v)) { h.s('[' + v.length); for (let i = 0; i < v.length; i++) walk(v[i]); return; }
        if (v instanceof Map) { h.s('M' + v.size); for (const [k, x] of v) { walk(k); walk(x); } return; }
        if (v instanceof Set) { h.s('S' + v.size); for (const x of v) walk(x); return; }
        const ks = Object.keys(v); h.s('{' + ks.length); for (const k of ks) { h.s(k); walk(v[k]); }
      };
      walk(root); return h.v;
    }
    const real = Math.random; let calls = 0; const rh = H();
    Math.random = function () { const x = real(); calls++; f64[0] = x; for (let i = 0; i < 8; i++) rh.b(u8[i]); return x; };
    let a, b2; try { a = buildAllMaps(); b2 = buildAllMaps(); } finally { Math.random = real; }
    const per = {}, diff = [];
    for (const id of Object.keys(a)) { per[id] = print(a[id]); if (!b2[id] || print(b2[id]) !== per[id]) diff.push(id); }
    const art = H(); for (const k of Object.keys(Engine.sprites).sort()) { const c = Engine.sprites[k]; art.s(k); if (c && c.width) { art.s(c.width + 'x' + c.height); try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; for (let i = 0; i < d.length; i += 7) art.b(d[i]); } catch (e) { art.s('x'); } } }
    return { maps: Object.keys(a).length, order: print(Object.keys(a)), world: print(a), per, diffBetweenTwoBuilds: diff, randomCalls: calls, randomPrint: rh.v, sprites: Object.keys(Engine.sprites).length, spritePrint: art.v };
  });
  if (out) fs.writeFileSync(out, JSON.stringify(r, null, 1));
  console.log('maps ' + r.maps + ', world ' + r.world + ', order ' + r.order + ', Math.random calls ' + r.randomCalls + ' (' + r.randomPrint + '), sprites ' + r.sprites + ' (' + r.spritePrint + ')');
  console.log('differs between two builds in one page: ' + (r.diffBetweenTwoBuilds.join(', ') || 'none'));
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
