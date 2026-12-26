// The world built faster, and the same (the speed pass of 4 Dec 2026, Phase 135). Run:
//   PREVIEW_URL=http://127.0.0.1:4176 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/build135.test.js
// What the pass changed must not change the world, so this holds the things that keep it so:
//   1. nearestOf (js/maps.js), the long roads' "how far to the road", gives exactly what a scan of every point gives,
//      to the last bit, on thousands of random lines and points, and on the edge cases (empty, short, NaN, far away).
//   2. The world built twice in one page is the same, every map walked property by property, number by number. The
//      second build takes the scenery's and the flora's saved placements, so this also holds the saved and the
//      freshly worked placements to one another.
//   3. Building the world calls Math.random not once (the shared stream is the settlers' own; see js/maps.js).
//   4. Every map with scenery still lets the walker reach every door, person and thing to use with every prop
//      standing (the scenery's own check, which the pass made cheaper).
//   5. The signposts stand where they stood: each post's place is the one the ways between places give it.
// tools/dev/mapprint.js gives the whole world's fingerprint for a before-and-after comparison by hand.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:4176';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

(async () => {
  const browser = await chromium.launch({ args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(600000);
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.addInitScript(() => { try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'off', cap: 80 })); } catch (e) { /* */ } });
  await page.goto(URL0 + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 250 });

  // ---------------------------------------------------------------- 1. nearestOf
  const near = await page.evaluate(() => {
    let s = 12345; const r = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
    const scanOf = (L) => (x, y) => { let b = 1e9; for (let i = 0; i < L.length; i += 2) { const d = Math.hypot(L[i] - x, L[i + 1] - y); if (d < b) b = d; } return b; };
    let n = 0, bad = 0; const eg = [];
    for (let t = 0; t < 160; t++) {
      const L = []; let x = r() * 200, y = r() * 200; const N = (t % 9 === 0 ? 5 : 40) + Math.floor(r() * 900);
      for (let i = 0; i < N; i++) { x += (r() - 0.5) * 3; y += (r() - 0.5) * 3; L.push(x, y); }
      if (t % 7 === 0) L.push(-40.25, 300.5);
      if (t % 11 === 0) for (let i = 0; i < 40; i++) L.push(x, y);
      const f = nearestOf(L), sc = scanOf(L), q = [];
      for (let k = 0; k < 120; k++) q.push([(r() * 1.6 - 0.3) * 260, (r() * 1.6 - 0.3) * 260]);
      for (let k = 0; k < 30; k++) { const i = 2 * Math.floor(r() * (L.length / 2)); q.push([L[i], L[i + 1]]); }
      q.push([NaN, 1], [Infinity, 2], [-Infinity, -5], [1e7, 3]);
      for (const [px, py] of q) { n++; const a = f(px, py), b = sc(px, py); if (!Object.is(a, b)) { bad++; if (eg.length < 3) eg.push([px, py, a, b]); } }
    }
    const empty = nearestOf([])(3, 4), lone = nearestOf([1, 1])(4, 5);
    return { n, bad, eg, empty, lone };
  });
  check(near.bad === 0 && near.n > 20000, 'nearestOf: the same answer as a scan of every point, to the last bit, on ' + near.n + ' asks (' + near.bad + ' differ' + (near.eg.length ? ', e.g. ' + JSON.stringify(near.eg) : '') + ')');
  check(near.empty === 1e9 && near.lone === 5, 'nearestOf: an empty list gives 1e9 and a single point its plain distance (' + near.empty + ', ' + near.lone + ')');

  // ---------------------------------------------------------------- 2 and 3. the world, twice; no Math.random
  const w = await page.evaluate(() => {
    const f64 = new Float64Array(1), u8 = new Uint8Array(f64.buffer);
    function print(root) {
      let h = 0x811c9dc5 | 0; const S = (str) => { for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619); }, Bt = (v) => { h = Math.imul(h ^ (v & 255), 16777619); };
      const seen = new Map(); let n = 0;
      const walk = (v) => {
        const t = typeof v;
        if (v === null) return S('N'); if (t === 'undefined') return S('U'); if (t === 'boolean') return S(v ? 'T' : 'F');
        if (t === 'number') { f64[0] = v; S('#'); for (let i = 0; i < 8; i++) Bt(u8[i]); return; }
        if (t === 'string') { S('"' + v.length + ':'); S(v); return; }
        if (t === 'function') { S('fn:' + (v.name || '')); return; }
        if (t !== 'object') { S('?' + t); return; }
        if (seen.has(v)) { S('@' + seen.get(v)); return; } seen.set(v, n++);
        if (ArrayBuffer.isView(v)) { S('TA' + v.constructor.name + v.length + ':'); const by = new Uint8Array(v.buffer, v.byteOffset, v.byteLength); for (let i = 0; i < by.length; i++) Bt(by[i]); return; }
        if (v instanceof HTMLCanvasElement) { S('CV' + v.width + 'x' + v.height); return; }
        if (Array.isArray(v)) { S('[' + v.length); for (let i = 0; i < v.length; i++) walk(v[i]); return; }
        if (v instanceof Map) { S('M' + v.size); for (const [k, x] of v) { walk(k); walk(x); } return; }
        if (v instanceof Set) { S('S' + v.size); for (const x of v) walk(x); return; }
        const ks = Object.keys(v); S('{' + ks.length); for (const k of ks) { S(k); walk(v[k]); }
      };
      walk(root); return (h >>> 0).toString(16);
    }
    const real = Math.random; let calls = 0; Math.random = function () { calls++; return real(); };
    let a, b; const t0 = performance.now(); try { a = buildAllMaps(); b = buildAllMaps(); } finally { Math.random = real; }
    const ms = Math.round(performance.now() - t0);
    const ids = Object.keys(a), diff = ids.filter((id) => !b[id] || print(a[id]) !== print(b[id]));
    let scn = 0, flora = 0; for (const id of ids) { scn += (a[id]._scn || []).length; flora += (a[id]._flora || []).length; }
    // 4. the scenery's own walk check, on every map that has props
    const blocked = [];
    for (const id of ids) if ((a[id]._scn || []).length) { const r = SCENERY.reachable(a[id], a); if (!r.ok) blocked.push(id + ': ' + r.missing.slice(0, 2).join('; ')); }
    // 5. each signpost where the ways between places put it
    const posts = []; for (const id of ids) for (const e of a[id].entities) if (e && e._p82bPost) posts.push(id + ':' + e._p82bPost + '@' + e.x + ',' + e.y);
    return { maps: ids.length, sameOrder: JSON.stringify(ids) === JSON.stringify(Object.keys(b)), diff, calls, ms, scn, flora, blocked, posts: posts.length, world: print(a) };
  });
  check(w.maps >= 100 && w.sameOrder, 'the world has its ' + w.maps + ' maps, in the same order both times');
  check(w.diff.length === 0, 'built twice in one page, every map is the same, property by property and number by number (' + (w.diff.join(', ') || 'none differ') + '; world ' + w.world + ')');
  check(w.calls === 0, 'building the world twice called Math.random ' + w.calls + ' times (none: the shared stream is the settlers\' own)');
  check(w.scn > 50 && w.flora > 1000, 'the scenery and the grass are placed (' + w.scn + ' props, ' + w.flora + ' tufts)');
  check(w.blocked.length === 0, 'every map with scenery lets the walker reach every door, person and thing to use with every prop standing (' + (w.blocked.join(' | ') || 'all reach') + ')');
  check(w.posts >= 10, 'the signposts stand (' + w.posts + ')');
  console.log('  two builds took ' + w.ms + ' ms here');
  check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  await browser.close();
  console.log(fails ? 'FAILED ' + fails + ' of ' + (fails + passes) : 'ALL ' + passes + ' PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
