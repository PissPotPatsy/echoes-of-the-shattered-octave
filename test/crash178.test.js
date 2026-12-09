// Phase 178, sixth pass: where the Kestrel came down, and the torn earth (the owner, 8 Dec 2026: "where did the airship crash at?
// There should be torn up earth as well where it crashed and stopped").
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/crash178.test.js
// The Kestrel stays where the game put her (js/maps.js: on her side in the willows). One line runs from the House's east end, through the
// room's own crash axis, to her; the torn earth lies along it: the House's roof bitten away, a short scar, a skip, a gouge with raised
// banks, a hull-shaped hollow with a keel trench, the heap at her far end, and the marks of being got off her. Static: no random
// numbers; nothing saved. Browser: all on one line within tolerance, the hollow downhill of the House, nothing floating, nothing laid
// off the line, the switch off puts every cell, vertex and cell-top back exactly, the same plan every time, French, no errors.
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

const src = read('js/crash178.js'), html = read('index.html');
check(!/Math\.random|localStorage/.test(src), 'crash178 uses no random numbers and saves nothing');
check((html.match(/js\/crash178\.js\?v=\d+/g) || []).length === 1 && html.indexOf('js/crash178.js') > html.indexOf('js/rooms178.js') && html.indexOf('js/crash178.js') < html.indexOf('js/mast123.js'), 'index.html loads crash178.js once, after rooms178.js and before mast123.js');
check(/transient: true/.test(src) && /_p178c/.test(src), 'every thing it stands is transient and marked');
const srcM = read('js/crash178m.js');
check(!/Math\.random|localStorage/.test(srcM), 'crash178m uses no random numbers and saves nothing');
check((html.match(/js\/crash178m\.js\?v=\d+/g) || []).length === 1 && html.indexOf('js/crash178m.js') > html.indexOf('js/crash178.js') && html.indexOf('js/crash178m.js') < html.indexOf('js/mast123.js'), 'index.html loads crash178m.js once, after crash178.js and before mast123.js');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /crash178|rooms178/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 178; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof CRASH178 !== 'undefined' && typeof ROOMS178 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Crash Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Next|Begin|Done/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {};
      const go = (id) => { G.state = 'paused'; loadMap(id); G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } return G.mapId === id ? G.map : null; };
      G.flags.part3 = 1; G.flags.part4 = 1;
      const C = CRASH178;
      const snap = (m) => ({ f: Array.from(m.floorCells).join(','), v: m.verts ? Array.from(m.verts).join(',') : '', l: m.lvls ? Array.from(m.lvls).join(',') : '', s: m.smooth ? Array.from(m.smooth).join(',') : '', tops: m.cells.map((c, i) => (c && typeof c.top === 'number' ? i + ':' + c.top : '')).join(','), ents: m.entities.filter((e) => e && !e.transient).length, tr: m.entities.filter((e) => e && e._p178c).length });
      // --- the switch off first, so the map is as the game builds it
      GFX.crash178 = false; GFX.changed();
      let m = go('deepwoods'); const base = snap(m); o.baseTr = base.tr;
      const K0 = m.entities.find((e) => e.sprite === 'kestrel');
      o.kestrel0 = [K0.x, K0.y];
      // --- on
      GFX.crash178 = true; GFX.changed(); m = go('oakhaven'); m = go('deepwoods');
      const st = m._p178c, P = st && st.plan;
      o.laid = !!(st && st.laid);
      const K = m.entities.find((e) => e.sprite === 'kestrel' && !e.transient);
      o.kestrel1 = [K.x, K.y];
      const L = C.lineOf({ x: K.x, y: K.y });
      const lat = (x, y) => Math.abs(L.sOf(x, y)), along = (x, y) => L.tOf(x, y);
      const cr = ROOMS178.CRASH;
      const a = L.toWorld(cr.x0, cr.y0), b = L.toWorld(cr.x1, cr.y1);
      o.axis = { a: [a.x, a.y], b: [b.x, b.y], aLat: lat(a.x, a.y), bLat: lat(b.x, b.y), aT: along(a.x, a.y), bT: along(b.x, b.y), tT: L.tT, tc: L.tc, tK: L.tK, ang: L.ang, len: Math.hypot(b.x - a.x, b.y - a.y), room: Math.hypot(cr.x1 - cr.x0, cr.y1 - cr.y0) };
      const inHouse = (p) => p.x >= 21 && p.x < 35 && p.y >= 3 && p.y < 13;
      o.axis.aIn = inHouse(a); o.axis.bIn = inHouse(b);
      // the changed things, by comparison with the game's own map
      const cur = snap(m);
      const diffIdx = (a1, a2) => { const x = a1.split(','), y = a2.split(','), out = []; for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) out.push(i); return out; };
      const W = m.w, W1 = m.w + 1;
      o.floorsChanged = diffIdx(base.f, cur.f).length;
      const vch = diffIdx(base.v, cur.v).map((j) => [j % W1, Math.floor(j / W1), m.verts[j] - +base.v.split(',')[j]]);
      const tch = base.tops !== cur.tops || true ? m.cells.map((c, i) => [i, c]).filter(([i, c]) => c && typeof c.top === 'number' && base.tops.split(',')[i] !== i + ':' + c.top).map(([i, c]) => [i % W, Math.floor(i / W), c.top]) : [];
      o.verts = { n: vch.length, maxLat: Math.max(...vch.map((v) => lat(v[0], v[1]))), tMin: Math.min(...vch.map((v) => along(v[0], v[1]))), tMax: Math.max(...vch.map((v) => along(v[0], v[1]))), minDz: Math.min(...vch.map((v) => v[2])), maxDz: Math.max(...vch.map((v) => v[2])) };
      o.tops = { n: tch.length, cells: tch.map((c) => c[0] + ',' + c[1]), inHouse: tch.every((c) => inHouse({ x: c[0] + 0.5, y: c[1] + 0.5 })), vLow: C.VBREACH.map((b) => { const c = m.get(b[0], b[1]); return c && typeof c.top === 'number' ? +(c.top - m.groundAt(b[0] + 0.5, b[1] + 0.5)).toFixed(2) : null; }) };
      // outside the corridor nothing differs
      const inCorr = (x, y) => { const t = along(x, y); return lat(x, y) <= 7.0 && t >= 0 && t <= L.tK + 8; };
      o.outside = { v: vch.filter((v) => !inCorr(v[0], v[1])).length, t: tch.filter((c) => !inHouse({ x: c[0] + 0.5, y: c[1] + 0.5 })).length };
      o.lvlsOutside = diffIdx(base.l, cur.l).filter((i) => !inCorr(i % W + 0.5, Math.floor(i / W) + 0.5)).length;
      o.entsOwn = cur.ents === base.ents; o.entsN = [base.ents, cur.ents];
      // the hollow: its centre, its length and width (by the vertices lower than the ground was), downhill of the House
      const hc = L.at(L.tc, 0);
      const dep = vch.filter((v) => v[2] < -0.06 && Math.abs(along(v[0], v[1]) - L.tc) < 5);
      o.hollow = { c: [hc.x, hc.y], offK: Math.hypot(hc.x - K.x, hc.y - K.y), len: Math.max(...dep.map((v) => along(v[0], v[1]))) - Math.min(...dep.map((v) => along(v[0], v[1]))), wid: Math.max(...dep.map((v) => L.sOf(v[0], v[1]))) - Math.min(...dep.map((v) => L.sOf(v[0], v[1]))), keelMin: Math.min(...dep.map((v) => v[2])), n: dep.length };
      // the surface itself, sampled fine (the mesh draws this): the keel trench along the hollow's middle
      { let kmin = 0, kLat = 9; for (let t = L.tc - 3; t <= L.tc + 3; t += 0.1) for (let s = -3; s <= 3; s += 0.1) { const p = L.at(t, s), d = C.dz(L, p.x, p.y); if (d < kmin) { kmin = d; kLat = Math.abs(s); } } o.hollow.surfMin = kmin; o.hollow.keelLat = kLat; }
      { // the hollow's extent where it is deeper than 0.08
        let t0 = 99, t1 = -99, s0 = 99, s1 = -99; for (let t = L.tc - 5; t <= L.tc + 5; t += 0.1) for (let s = -4; s <= 4; s += 0.1) { const p = L.at(t, s), d = C.dz(L, p.x, p.y); if (d < -0.12) { t0 = Math.min(t0, t); t1 = Math.max(t1, t); s0 = Math.min(s0, s); s1 = Math.max(s1, s); } } o.hollow.floorLen = t1 - t0; o.hollow.floorWid = s1 - s0; }
      o.ground = { hollow: m.groundAt(hc.x, hc.y), house: m.groundAt(27.5, 8.5), baseHollow: 0, y: [hc.y, 8.5] };
      // the run, measured on the surface: continuous from first touch to the hollow, narrowing and widening, its two sides unlike, the banks of different heights
      const prof = (t) => { let l = 0, r = 0, bl = 0, br = 0, bed = 0; for (let s = 0; s <= 4.5; s += 0.05) { for (const sd of [-1, 1]) { const q = C.runOf(L, t), mid = q ? q.mid : 0, p = L.at(t, mid + sd * s), d = C.dz(L, p.x, p.y); if (d < -0.03) { if (sd < 0) l = s; else r = s; } if (d > 0) { if (sd < 0) bl = Math.max(bl, d); else br = Math.max(br, d); } if (s === 0 && sd > 0) bed = d; } } return { l, r, bl, br, bed }; };
      const rows = []; for (let t = L.tT + 0.2; t <= L.tc - 4.5; t += 0.4) rows.push(Object.assign({ t }, prof(t)));
      const wMax = Math.max(...rows.map((q) => q.l + q.r)), wMin = Math.min(...rows.map((q) => q.l + q.r));
      o.run = { rows: rows.length, gaps: rows.filter((q) => q.bed >= -0.005).length, wMin, wMax, unlike: rows.filter((q) => Math.abs(q.l - q.r) > 0.15).length, bankSd: (() => { const v = rows.map((q) => q.bl + q.br), mu = v.reduce((a, b) => a + b, 0) / v.length; return Math.sqrt(v.reduce((a, b) => a + (b - mu) * (b - mu), 0) / v.length); })(), bankUnlike: rows.filter((q) => Math.abs(q.bl - q.br) > 0.04).length, bankMax: Math.max(...rows.map((q) => Math.max(q.bl, q.br))) };
      const dAt = (t) => { const q = C.runOf(L, t), p = L.at(t, q ? q.mid : 0); return C.dz(L, p.x, p.y); };
      o.runD = { scar: dAt(L.tT + 1.2), skip: dAt(L.tT + 3.5), gougeA: dAt(L.tT + 8.5), gougeB: dAt(L.tc - 4.6) };
      // heaps: lumpy (a ring round a mound's centre is not level), and of different sizes
      { const ms = C.moundsOf(L); o.mounds = { n: ms.length, hs: ms.map((q) => q.h), ring: ms.map((q) => { const v = []; for (let a = 0; a < 6.28; a += 0.5) { const p = L.at(q.t + Math.cos(a) * q.rt * 0.7, q.s + Math.sin(a) * q.rs * 0.7); v.push(C.dz(L, p.x, p.y)); } const mu = v.reduce((x, y) => x + y, 0) / v.length; return Math.sqrt(v.reduce((x, y) => x + (y - mu) * (y - mu), 0) / v.length); }) }; }
      { let hm = 0; for (let t = L.tK + 2; t <= L.tK + 6; t += 0.15) for (let s = -2.5; s <= 2.5; s += 0.15) { const p = L.at(t, s); hm = Math.max(hm, C.dz(L, p.x, p.y)); } o.farHeap = hm; }
      // the things that stand: counted, on the ground (or lifted exactly onto the mesh), in the corridor, clear of what the map had
      const ents = m.entities.filter((e) => e && e._p178c);
      const own = m.entities.filter((e) => e && !e.transient && Number.isFinite(e.x));
      const byKey = {}; ents.forEach((e) => { byKey[e._p178c] = (byKey[e._p178c] || 0) + 1; });
      o.ents = { n: ents.length, byKey, transient: ents.every((e) => e.transient && e._decor), maxLat: Math.max(...ents.map((e) => lat(e.x, e.y))), tMin: Math.min(...ents.map((e) => along(e.x, e.y))), tMax: Math.max(...ents.map((e) => along(e.x, e.y))),
        onGround: ents.every((e) => !m.get(Math.floor(e.x), Math.floor(e.y)) && m.floorCells[Math.floor(e.y) * W + Math.floor(e.x)] !== 2 && Number.isFinite(m.groundAt(e.x, e.y)) && !e.animLift && e.sprite && Engine.sprites[e.sprite]),
        lifted: ents.every((e) => Math.abs(-(e.yOff || 0) - C.liftAt(L, st.plan, W1, e.x, e.y)) < 0.02 || (-(e.yOff || 0) === 0 && C.liftAt(L, st.plan, W1, e.x, e.y) <= 0.015)),
        maxLift: Math.max(...ents.map((e) => -(e.yOff || 0))),
        minGap: Math.min(...ents.map((e) => Math.min(...own.map((q) => Math.hypot(q.x - e.x, q.y - e.y) - (q.radius || 0.25))))) };
      { const grounded = (e) => !m.get(Math.floor(e.x), Math.floor(e.y)) && m.floorCells[Math.floor(e.y) * W + Math.floor(e.x)] !== 2 && Number.isFinite(m.groundAt(e.x, e.y)) && !e.animLift && e.sprite && !!Engine.sprites[e.sprite];
        const stands = (e) => grounded(e) && Math.abs(-(e.yOff || 0) - C.liftAt(L, st.plan, W1, e.x, e.y)) < 0.02;
        o.neg = { corr: !inCorr(40, 10) && inCorr(hc.x, hc.y), wall: !grounded({ x: 27.5, y: 5.5, sprite: 'p178_stake' }), water: !grounded({ x: 17.5, y: 30.5, sprite: 'p178_stake' }), lifted: !grounded({ x: 25, y: 38, sprite: 'p178_stake', animLift: 0.4 }), unpainted: !grounded({ x: 25, y: 38, sprite: 'p178_nothing' }), sunk: !stands({ x: hc.x, y: hc.y, sprite: 'p178_stake', yOff: 0.3 }), good: grounded({ x: 25, y: 38, sprite: 'p178_stake' }) }; }
      o.assets = { spr: Object.values(C.SPR).every((n) => Engine.sprites[n] && Engine.sprites[n].data.some((v) => v !== 0)), n: Object.values(C.SPR).length };
      // the mesh: what it holds, and that everything on it rests on something
      const P2 = st.plan, I = P2.meshInfo || {};
      o.mesh = { floats: P2.mesh ? P2.mesh.length : 0, info: { sods: I.sods, roots: I.roots, stones: I.stones, teeth: I.teeth, beams: I.beams, slates: I.slates, slatesGone: I.slatesGone, slatesPatch: I.slatesPatch, goneMaxLat: I.goneMaxLat, verts: I.verts, sum: I.sum } };
      if (P2.mesh) {
        const a = P2.mesh, mats = {}; let low = 0, lowBy = null, tMin = 99, tMax = -99, sMax = 0, cov1 = 0; const bins = new Set();
        for (let i = 0; i < a.length; i += 12) { const mt = a[i + 9]; mats[mt] = (mats[mt] || 0) + 1; if (mt === 12) { const x = a[i], y = a[i + 1], z = a[i + 2], gd = m.groundAt(x, y); if (gd - z > low) { low = gd - z; lowBy = [x, y, z, gd]; } const t = along(x, y), s = L.sOf(x, y); tMin = Math.min(tMin, t); tMax = Math.max(tMax, t); sMax = Math.max(sMax, Math.abs(s)); if (a[i + 10] >= 0.999 && Math.abs(s) < 0.6) bins.add(Math.round(t / 0.25)); } }
        let gap = 0, last = null; const ord = [...bins].sort((x, y) => x - y); for (const b of ord) { if (b * 0.25 < L.tT - 0.4) continue; if (last != null && b * 0.25 <= L.tc + 1.5) gap = Math.max(gap, (b - last) * 0.25); last = b; }
        o.mesh.skin = { mats, belowGround: low, lowBy, tMin, tMax, sMax, gap, finite: Array.from(a).every((v) => Number.isFinite(v)) };
        // every resting thing lies on what it rests on
        const bad = (I.rest || []).filter((r) => { const d = r.z - r.ref; if (r.k === 'root') return d > 0.001 || d < -0.06; if (r.k === 'stone' && r.sup >= 0) return Math.abs(r.z - (r.supTop - 0.01)) > 0.005; return d < -0.03 || d > 0.04; });
        o.mesh.rest = { n: (I.rest || []).length, bad: bad.length, first: bad.slice(0, 2), kinds: (I.rest || []).reduce((q, r) => { q[r.k] = (q[r.k] || 0) + 1; return q; }, {}), sodUp: Math.min(...(I.rest || []).filter((r) => r.k === 'sod').map((r) => r.up)), rootBelow: (I.rest || []).filter((r) => r.k === 'root').every((r) => r.z <= r.ref) };
        o.mesh.negFloat = ((I.rest || []).concat([{ k: 'clod', z: 0.5, ref: 0.0 }, { k: 'sod', z: -0.2, ref: 0.0 }])).filter((r) => { const d = r.z - r.ref; if (r.k === 'root') return d > 0.001 || d < -0.06; if (r.k === 'stone' && r.sup >= 0) return Math.abs(r.z - (r.supTop - 0.01)) > 0.005; return d < -0.03 || d > 0.04; }).length - bad.length;
        // the roof members: every rafter piece is fixed at the eaves or the ridge; every ridge length at a gable
        const R = C.ROOF, rf = I.rafters || [], rd = I.ridge || [];
        o.roof = { zE: P2.roof.zE, slope: P2.roof.slope, zR: P2.roof.zR, clear: P2.roof.clear, sag: P2.roof.sag, rafters: rf.length, cut: rf.filter((q) => q.cut).length, fixed: rf.every((q) => Math.abs(q.ya - q.yE) < 0.06 || Math.abs(q.yb - q.yR) < 0.06 || Math.abs(q.ya - q.yR) < 0.06), ridge: rd.length, ridgeFixed: rd.every((q) => q[0] <= R.x0 + 0.06 || q[1] >= R.x1 - 0.06), tower: m.groundAt(27.5, 6.5) + 4.2 };
        o.roof.negFloat = [{ ya: 4.5, yb: 5.5, yE: 2.65, yR: 8 }].filter((q) => !(Math.abs(q.ya - q.yE) < 0.06 || Math.abs(q.yb - q.yR) < 0.06 || Math.abs(q.ya - q.yR) < 0.06)).length;
        o.roof.wallTop = Math.max(...[...Array(14).keys()].map((i) => m.groundAt(21 + i + 0.5, 3.5) + 1));
      }
      // the north wall, broken in a V: the two cells at the entry lowest; the spilled stones lie north of it
      // (and the hole in the roof lies along the line)
      o.holeLat = (() => { let mx = 0, n = 0; for (let y = 2.7; y < 13.3; y += 0.1) for (let x = 20.7; x < 35.3; x += 0.1) if (C.holeIn(L, x, y, 0)) { mx = Math.max(mx, lat(x, y)); n++; } return { mx, n }; })();
      const sig = JSON.stringify([P2.verts, P2.tops, P2.ents]) + (I.sum || 0) + '/' + (I.verts || 0);
      // --- nothing saved
      o.saved = (() => { try { return JSON.stringify(snapshotGame().maps.deepwoods || {}).includes('_p178c'); } catch (e) { return 'err ' + e.message; } })();
      // --- off, exactly
      GFX.crash178 = false; GFX.changed(); const offA = snap(G.map);
      o.off = { noMesh: !(G.map._p178c && G.map._p178c.plan), f: offA.f === base.f, v: offA.v === base.v, l: offA.l === base.l, s: offA.s === base.s, tops: offA.tops === base.tops, tr: offA.tr, ents: offA.ents === base.ents };
      // --- the plain preset puts it away too, and the same plan comes back
      GFX.crash178 = true; GFX.changed(); m = go('oakhaven'); m = go('deepwoods');
      o.again = JSON.stringify([m._p178c.plan.verts, m._p178c.plan.tops, m._p178c.plan.ents]) + (m._p178c.plan.meshInfo.sum || 0) + '/' + (m._p178c.plan.meshInfo.verts || 0) === sig;
      let plainOk = true; try { GFX.plain(); m = go('oakhaven'); m = go('deepwoods'); const pa = snap(m); plainOk = pa.tr === 0 && pa.v === base.v && pa.tops === base.tops && !(m._p178c && m._p178c.plan); if (!plainOk) plainOk = { tr: pa.tr, f: pa.f === base.f, v: pa.v === base.v, tops: pa.tops === base.tops, flag: GFX.crash178 }; } catch (e) { plainOk = 'err ' + e.message; }
      o.plain = plainOk; GFX.crash178 = true; try { PRESETS.apply('cinematic'); } catch (e) { /* none */ } GFX.crash178 = true; GFX.changed();
      // --- other maps are untouched
      o.others = ['oakhaven', 'clearing', 'mausoleum'].map((id) => { const mm = go(id); return !mm || (!mm._p178c && mm.entities.every((e) => !e._p178c)); });
      // --- the Kestrel isn't there, nothing is laid: a map copy without her
      { m = go('deepwoods'); const k = m.entities.find((e) => e.sprite === 'kestrel' && !e.transient); k.hidden = true; GFX.changed(); o.noKestrel = { laid: !!m._p178c.laid, tr: m.entities.filter((e) => e._p178c).length }; k.hidden = false; GFX.changed(); o.backKestrel = m.entities.filter((e) => e._p178c).length; }
      // --- the words
      o.texts = C.TEXTS;
      o.opt = !!(typeof renderAccessibilityMenu === 'function');
      return o;
    });
    console.log(JSON.stringify(r).slice(0, 4000));
    check(r.baseTr === 0 && r.laid, 'off: nothing laid; on: laid on the Deep Woods map');
    check(r.kestrel0[0] === 23.6 && r.kestrel0[1] === 44.8 && r.kestrel1[0] === 23.6 && r.kestrel1[1] === 44.8, 'the Kestrel stays where the game put her, on her side in the willows (23.6, 44.8)');
    // the one line
    const A = r.axis;
    check(A.aLat < 0.05 && A.bLat < 0.05 && A.aIn && A.bIn && A.aT < A.bT && A.bT < A.tT && Math.abs(A.len - A.room) < 0.05, 'the room\'s own crash axis lies on the line, inside the House, in order (entry, exit, first touch) and its length is kept (' + A.aLat.toFixed(3) + ', ' + A.bLat.toFixed(3) + ' off)');
    check(r.hollow.offK < 0.5 && Math.abs(A.tc - A.tK) < 0.5, 'the resting hollow lies on the line, under the Kestrel (' + r.hollow.offK.toFixed(2) + ' off)');
    check(r.floorsChanged === 0, 'no cell\'s ground tile is changed: the torn earth is a mesh, not tiles (' + r.floorsChanged + ' cells)');
    check(r.verts.maxLat < 6.2 && r.tops.inHouse && r.tops.n >= 6 && r.tops.n <= 40, 'the ground heights lie within tolerance of the one line (' + r.verts.maxLat.toFixed(2) + ' off) and the House\'s cells lowered are in the House (' + r.tops.n + ')');
    check(r.verts.tMin >= A.tT - 1.5 && r.verts.tMax <= A.tK + 7.4, 'the torn earth begins where she first touched the ground, south of the court, and ends at the heap beyond her');
    // the mesh
    const K2 = r.mesh;
    check(K2.floats > 12 * 60000 && K2.floats < 12 * 400000 && K2.skin && K2.skin.finite, 'the mesh is made, and every number in it is finite (' + K2.info.verts + ' vertices)');
    check(K2.skin.belowGround <= 0.002, 'no skin vertex lies below the ground the player walks (the worst ' + K2.skin.belowGround.toFixed(3) + ')');
    check(K2.skin.tMin >= A.tT - 1.6 && K2.skin.tMax <= A.tK + 7.4 && K2.skin.sMax < 7.0 && K2.skin.gap <= 0.6, 'the skin lies along the line, from the first touch to beyond the heap, with no break in its middle (' + K2.skin.tMin.toFixed(1) + ' to ' + K2.skin.tMax.toFixed(1) + ', widest ' + K2.skin.sMax.toFixed(1) + ', longest gap ' + K2.skin.gap.toFixed(2) + ')');
    check(r.run.gaps === 0 && r.run.rows > 30, 'the trench is continuous from the first touch to the hollow: every row along it is below the ground (' + r.run.rows + ' rows)');
    check(r.run.wMax > r.run.wMin * 2.2 && r.run.wMin < 1.2, 'it narrows and widens: from ' + r.run.wMin.toFixed(2) + ' to ' + r.run.wMax.toFixed(2) + ' across');
    check(r.run.unlike > r.run.rows * 0.3 && r.run.bankUnlike > r.run.rows * 0.4 && r.run.bankSd > 0.04 && r.run.bankMax > 0.2, 'its two sides are unlike, and the banks differ in height (' + r.run.unlike + ' and ' + r.run.bankUnlike + ' rows of ' + r.run.rows + ', spread ' + r.run.bankSd.toFixed(2) + ', highest ' + r.run.bankMax.toFixed(2) + ')');
    check(r.runD.scar < 0 && r.runD.skip > r.runD.scar && r.runD.gougeB < r.runD.gougeA && r.runD.gougeA < r.runD.scar && r.farHeap > 0.25, 'the run: a short scar, a skip almost level, then a gouge that deepens toward the hull; earth heaped against her far end (' + JSON.stringify(r.runD) + ', heap ' + r.farHeap.toFixed(2) + ')');
    check(r.mounds.n >= 8 && new Set(r.mounds.hs.map((h) => h.toFixed(2))).size >= 7 && Math.min(...r.mounds.ring) > 0.012, 'the heaps are lumpy and unlike: ' + r.mounds.n + ' of ' + new Set(r.mounds.hs.map((h) => h.toFixed(2))).size + ' sizes, none level round its middle (least spread ' + Math.min(...r.mounds.ring).toFixed(3) + ')');
    check(r.hollow.floorLen > r.hollow.floorWid * 1.3 && r.hollow.floorWid >= 1.2 && r.hollow.surfMin <= -0.3 && r.hollow.keelLat < 0.7, 'the hollow is hull-shaped, longer than wide, with a keel trench along its middle (' + r.hollow.floorLen.toFixed(1) + ' by ' + r.hollow.floorWid.toFixed(1) + ', keel ' + r.hollow.surfMin.toFixed(2) + ' at ' + r.hollow.keelLat.toFixed(2) + ' off the line)');
    check(r.ground.hollow < r.ground.house - 0.5 && r.ground.y[0] > r.ground.y[1] + 25, 'the hollow lies downhill of the House, a long way south of it (ground ' + r.ground.hollow.toFixed(2) + ' against ' + r.ground.house.toFixed(2) + ')');
    const M2 = r.mesh.rest, I2 = r.mesh.info;
    check(I2.sods >= 18 && M2.kinds.sod >= 18 && M2.sodUp >= 0.85, 'sods lie turned over, root-side up (' + I2.sods + ', flattest ' + M2.sodUp.toFixed(2) + ')');
    check(I2.roots >= 12 && M2.rootBelow, 'torn roots start inside the trench wall (' + I2.roots + ')');
    check(M2.kinds.clod >= 100 && M2.n > 100 && M2.bad === 0 && r.mesh.negFloat === 2, 'everything lying on the ground rests on it, or on a stone, or on the floor: ' + M2.n + ' pieces, ' + M2.bad + ' off, and two planted floating ones are caught ' + JSON.stringify(M2.first));
    // the House
    const RF = r.roof;
    check(RF.zE > RF.wallTop && RF.slope >= 0.4 && RF.zR > RF.zE + 1.5 && RF.clear >= 0.02 && RF.zR < RF.tower, 'the House has a pitched roof: eaves over the walls (' + RF.zE.toFixed(2) + ' over ' + RF.wallTop.toFixed(2) + '), a ridge at ' + RF.zR.toFixed(2) + ' under the bell-tower, clearing every cell of the stepped roof by ' + RF.clear.toFixed(2));
    check(I2.slates > 8000 && I2.slatesGone > 80 && I2.slatesGone < I2.slates * 0.45 && I2.goneMaxLat < 4.4, 'slates by the thousand, some gone along the line only (' + I2.slates + ' on, ' + I2.slatesGone + ' gone from the hole, farthest ' + I2.goneMaxLat.toFixed(2) + ' off the line)');
    check(I2.slatesPatch > 60 && I2.slatesPatch < I2.slates * 0.15 && RF.sag > 0.02 && RF.sag <= 0.07 && RF.clear - RF.sag >= 0.0, 'the roof stands rotten, not new (Harvestmonth 419): slates lost in patches off the line (' + I2.slatesPatch + ' of ' + I2.slates + ') and the ridge sagging by up to ' + RF.sag.toFixed(2) + ', still over every cell of the stepped roof');
    check(r.holeLat.mx < 3.4 && r.holeLat.n > 300, 'the hole lies along the line (' + r.holeLat.n + ' samples, widest ' + r.holeLat.mx.toFixed(2) + ' off)');
    check(RF.rafters > 40 && RF.cut >= 6 && RF.fixed && RF.negFloat === 1 && RF.ridge >= 2 && RF.ridgeFixed, 'rafters are cut where the roof is torn, each piece fixed at the eaves or the ridge, the ridge broken in two (' + RF.rafters + ' pieces, ' + RF.cut + ' cut, ' + RF.ridge + ' ridge lengths)');
    check(r.tops.vLow[1] !== null && r.tops.vLow[2] !== null && r.tops.vLow[1] < 0.8 && r.tops.vLow[2] < r.tops.vLow[1] && r.tops.vLow[0] > r.tops.vLow[1] && r.tops.vLow[3] > r.tops.vLow[2] && I2.stones >= 14 && I2.teeth >= 20, 'the north wall is broken in a V where she came in (' + JSON.stringify(r.tops.vLow) + ') with jagged stone left on its top (' + I2.teeth + ') and ' + I2.stones + ' stones spilled outside');
    // things standing
    const E = r.ents;
    check(E.n >= 14 && E.byKey.stake === 4 && E.byKey.sack >= 2 && E.byKey.spar === 1 && E.byKey.cloth >= 1 && E.byKey.board === 1 && E.byKey.sapling >= 4 && E.byKey.crown >= 1, 'the marks of being got off her and the broken saplings stand: ' + JSON.stringify(E.byKey));
    check(E.transient && E.onGround && E.lifted && E.maxLift < 0.6, 'nothing floats: each stands on open ground, on the map\'s own height or lifted exactly onto the mesh (at most ' + E.maxLift.toFixed(2) + '), its sprite painted');
    check(E.minGap >= 0.2, 'nothing stands on what the map had (' + E.minGap.toFixed(2) + ' clear)');
    check(E.maxLat <= 5.6 && E.tMin > 8, 'every new thing lies on the line (' + E.maxLat.toFixed(2) + ' off at most)');
    check(r.outside.v === 0 && r.outside.t === 0 && r.lvlsOutside === 0 && r.entsOwn, JSON.stringify([r.outside, r.lvlsOutside, r.entsOwn, r.entsN]) + ' ' + 'no height, roof cell or entity of the map\'s own is changed off the line');
    check(r.assets.spr && r.assets.n === 8, 'the eight sprites are painted');
    check(r.neg.corr && r.neg.wall && r.neg.water && r.neg.lifted && r.neg.unpainted && r.neg.sunk && r.neg.good, 'negative controls: a point off the line, a thing in a wall, in water, lifted, sunk or unpainted fails the same checks (' + JSON.stringify(r.neg) + ')');
    check(r.saved === false, 'nothing of it is saved');
    check(r.off.f && r.off.v && r.off.l && r.off.s && r.off.tops && r.off.tr === 0 && r.off.ents && r.off.noMesh, 'the switch off puts every cell, height, slope and roof back exactly, takes every sprite and the mesh away');
    check(r.again, 'the same plan and the same mesh come back, every time');
    check(r.plain === true || console.log('plain detail', JSON.stringify(r.plain)), 'GFX.plain() puts it all away');
    check(r.others.every((x) => x), 'no other map is touched');
    check(r.noKestrel.laid === false && r.noKestrel.tr === 0 && r.backKestrel > 0, 'with no Kestrel there, nothing is laid; with her, it all is');
    // French
    { let miss = ['(unread)']; try { const { hash, norm } = require('../tools/i18n/lib'); const d = JSON.parse(read('locales/story/fr.json')); miss = r.texts.filter((t) => d.s[hash(norm(t))] == null); } catch (e) { miss = [e.message]; }
      check(miss.length === 0, 'French: every label and the option are translated' + (miss.length ? ' (missing ' + miss.length + ': ' + miss.slice(0, 2).join(' | ').slice(0, 120) + ')' : '')); }
    check(errors.length === 0, 'no page errors or warnings' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ').slice(0, 300) : ''));
  } finally { await browser.close(); }
  console.log('\n' + passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
