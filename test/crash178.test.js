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
      const fch = diffIdx(base.f, cur.f).map((i) => [i % W + 0.5, Math.floor(i / W) + 0.5, m.floorTextures[m.floorCells[i]]]);
      const vch = diffIdx(base.v, cur.v).map((j) => [j % W1, Math.floor(j / W1), m.verts[j] - +base.v.split(',')[j]]);
      const tch = base.tops !== cur.tops ? cur.tops.split(',').filter((s, i) => s !== base.tops.split(',')[i]).map((s) => { const i = +s.split(':')[0]; return [i % W + 0.5, Math.floor(i / W) + 0.5]; }) : [];
      o.floors = { n: fch.length, maxLat: Math.max(...fch.map((c) => lat(c[0], c[1]))), tMin: Math.min(...fch.map((c) => along(c[0], c[1]))), tMax: Math.max(...fch.map((c) => along(c[0], c[1]))), names: [...new Set(fch.map((c) => c[2]))] };
      const kinds = {}; fch.forEach((c) => { kinds[c[2]] = (kinds[c[2]] || 0) + 1; }); o.floors.kinds = kinds;
      const furrowLat = fch.filter((c) => c[2] === 'p178_furrow').map((c) => lat(c[0], c[1])); o.furrowMaxLat = Math.max(...furrowLat);
      o.verts = { n: vch.length, maxLat: Math.max(...vch.map((v) => lat(v[0], v[1]))), tMin: Math.min(...vch.map((v) => along(v[0], v[1]))), tMax: Math.max(...vch.map((v) => along(v[0], v[1]))), minDz: Math.min(...vch.map((v) => v[2])), maxDz: Math.max(...vch.map((v) => v[2])) };
      o.tops = { n: tch.length, maxLat: tch.length ? Math.max(...tch.map((c) => lat(c[0], c[1]))) : 0, inHouse: tch.every((c) => inHouse({ x: c[0], y: c[1] })) };
      // outside the corridor nothing differs
      const inCorr = (x, y) => { const t = along(x, y); return lat(x, y) <= 7.0 && t >= 0 && t <= L.tK + 8; };
      o.outside = { f: fch.filter((c) => !inCorr(c[0], c[1])).length, v: vch.filter((v) => !inCorr(v[0], v[1])).length, t: tch.filter((c) => !inCorr(c[0], c[1])).length };
      o.lvlsOutside = diffIdx(base.l, cur.l).filter((i) => !inCorr(i % W + 0.5, Math.floor(i / W) + 0.5)).length;
      o.entsOwn = cur.ents === base.ents; o.entsN = [base.ents, cur.ents];
      // the hollow: its centre, its length and width (by the vertices lower than the ground was), downhill of the House
      const hc = L.at(L.tc, 0);
      const dep = vch.filter((v) => v[2] < -0.06 && Math.abs(along(v[0], v[1]) - L.tc) < 5);
      o.hollow = { c: [hc.x, hc.y], offK: Math.hypot(hc.x - K.x, hc.y - K.y), len: Math.max(...dep.map((v) => along(v[0], v[1]))) - Math.min(...dep.map((v) => along(v[0], v[1]))), wid: Math.max(...dep.map((v) => L.sOf(v[0], v[1]))) - Math.min(...dep.map((v) => L.sOf(v[0], v[1]))), keelMin: Math.min(...dep.map((v) => v[2])), n: dep.length };
      o.hollow.keelLat = Math.abs(L.sOf(...(dep.reduce((p, v) => (v[2] < p[2] ? v : p), dep[0]).slice(0, 2))));
      const hf = fch.filter((c) => (c[2] === 'p178_furrow' || c[2] === 'p178_mud') && Math.abs(along(c[0], c[1]) - L.tc) <= 4.2); o.hollow.floorLen = Math.max(...hf.map((c) => along(c[0], c[1]))) - Math.min(...hf.map((c) => along(c[0], c[1]))) + 1; o.hollow.floorWid = Math.max(...hf.map((c) => L.sOf(c[0], c[1]))) - Math.min(...hf.map((c) => L.sOf(c[0], c[1]))) + 1;
      o.ground = { hollow: m.groundAt(hc.x, hc.y), house: m.groundAt(27.5, 8.5), baseHollow: 0, y: [hc.y, 8.5] };
      // the run: the gouge's depth grows toward the hull; the first scar is shallower than the gouge
      const dAt = (t) => { const p = L.at(t, 0); return C.dz(L, p.x, p.y); };
      o.run = { scar: dAt(L.tT + 1.2), skip: dAt(L.tT + 3.6), gougeA: dAt(L.tT + 6.5), gougeB: dAt(L.tc - 4.5) };
      // the things that stand: counted, on the ground, in the corridor, clear of what the map had
      const ents = m.entities.filter((e) => e && e._p178c);
      const own = m.entities.filter((e) => e && !e.transient && Number.isFinite(e.x));
      const byKey = {}; ents.forEach((e) => { byKey[e._p178c] = (byKey[e._p178c] || 0) + 1; });
      o.ents = { n: ents.length, byKey, transient: ents.every((e) => e.transient && e._decor), maxLat: Math.max(...ents.map((e) => lat(e.x, e.y))), tMin: Math.min(...ents.map((e) => along(e.x, e.y))), tMax: Math.max(...ents.map((e) => along(e.x, e.y))),
        onGround: ents.every((e) => !m.get(Math.floor(e.x), Math.floor(e.y)) && m.floorCells[Math.floor(e.y) * W + Math.floor(e.x)] !== 2 && Number.isFinite(m.groundAt(e.x, e.y)) && !e.yOff && !e.animLift && e.sprite && Engine.sprites[e.sprite]),
        minGap: Math.min(...ents.map((e) => Math.min(...own.map((q) => Math.hypot(q.x - e.x, q.y - e.y) - (q.radius || 0.25))))) };
      { const grounded = (e) => !m.get(Math.floor(e.x), Math.floor(e.y)) && m.floorCells[Math.floor(e.y) * W + Math.floor(e.x)] !== 2 && Number.isFinite(m.groundAt(e.x, e.y)) && !e.yOff && !e.animLift && e.sprite && !!Engine.sprites[e.sprite];
        o.neg = { corr: !inCorr(40, 10) && inCorr(hc.x, hc.y), wall: !grounded({ x: 27.5, y: 5.5, sprite: 'p178_heapA' }), water: !grounded({ x: 17.5, y: 30.5, sprite: 'p178_heapA' }), lifted: !grounded({ x: 25, y: 38, sprite: 'p178_heapA', yOff: 0.4 }), unpainted: !grounded({ x: 25, y: 38, sprite: 'p178_nothing' }), good: grounded({ x: 25, y: 38, sprite: 'p178_heapA' }) }; }
      o.scorch = !!P.scorch && fch.some((c) => c[2] === 'p178_scorch'); o.ruts = fch.some((c) => c[2] === 'p178_ruts');
      o.assets = { tex: Object.values(C.TEXNAME).every((n) => Engine.textures[n] && Engine.textures[n].length === 4096), spr: Object.values(C.SPR).every((n) => Engine.sprites[n] && Engine.sprites[n].data.some((v) => v !== 0)) };
      const sig = JSON.stringify([P.floors, P.verts, P.tops, P.ents]);
      // --- nothing saved
      o.saved = (() => { try { return JSON.stringify(snapshotGame().maps.deepwoods || {}).includes('_p178c'); } catch (e) { return 'err ' + e.message; } })();
      // --- off, exactly
      GFX.crash178 = false; GFX.changed(); const offA = snap(G.map);
      o.off = { f: offA.f === base.f, v: offA.v === base.v, l: offA.l === base.l, s: offA.s === base.s, tops: offA.tops === base.tops, tr: offA.tr, ents: offA.ents === base.ents };
      // --- the plain preset puts it away too, and the same plan comes back
      GFX.crash178 = true; GFX.changed(); m = go('oakhaven'); m = go('deepwoods');
      o.again = JSON.stringify([m._p178c.plan.floors, m._p178c.plan.verts, m._p178c.plan.tops, m._p178c.plan.ents]) === sig;
      let plainOk = true; try { GFX.plain(); m = go('oakhaven'); m = go('deepwoods'); const pa = snap(m); const mine = pa.f.split(',').filter((v) => /^p178_/.test(m.floorTextures[+v] || '')).length; plainOk = pa.tr === 0 && mine === 0 && pa.v === base.v && pa.tops === base.tops; if (!plainOk) plainOk = { tr: pa.tr, f: pa.f === base.f, v: pa.v === base.v, tops: pa.tops === base.tops, flag: GFX.crash178 }; } catch (e) { plainOk = 'err ' + e.message; }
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
    check(A.aLat < 0.05 && A.bLat < 0.05 && A.aIn && A.bIn && A.aT < A.bT && A.bT < A.tT && Math.abs(A.len - A.room) < 0.05, 'the room\'s own crash axis lies on the line, inside the House, in order (entry, exit, first touch) and its length is kept (' + A.aLat.toFixed(3) + ', ' + A.bLat.toFixed(3) + ', len ' + A.len.toFixed(2) + ')');
    check(r.hollow.offK < 0.5 && Math.abs(A.tc - A.tK) < 0.5, 'the resting hollow lies on the line, under the Kestrel (' + r.hollow.offK.toFixed(2) + ' off)');
    check(r.furrowMaxLat < 2.5 && r.floors.maxLat < 5.6 && r.verts.maxLat < 6.2 && r.tops.maxLat < 2.4 && r.tops.inHouse, 'the furrow, the banks, the House\'s bitten roof and the hollow lie within tolerance of the one line (furrow ' + r.furrowMaxLat.toFixed(2) + ', floors ' + r.floors.maxLat.toFixed(2) + ', heights ' + r.verts.maxLat.toFixed(2) + ', roof ' + r.tops.maxLat.toFixed(2) + ')');
    check(r.tops.n >= 6 && r.tops.n <= 40, 'the House\'s stepped roof is bitten away along the line (' + r.tops.n + ' cells lowered)');
    check(r.floors.tMin >= A.tT - 1.2 && r.verts.tMin >= A.tT - 1.5 && r.floors.tMax <= A.tK + 6.2, 'the torn earth begins where she first touched the ground, south of the court, and ends at the heap beyond her (' + r.floors.tMin.toFixed(1) + ' to ' + r.floors.tMax.toFixed(1) + ')');
    check(r.floors.names.length === 6 && r.scorch && r.ruts, 'the floors: furrow, thrown soil, mud, flattened bracken, one scorched place, barrow ruts and boot-prints (' + JSON.stringify(r.floors.kinds) + ')');
    // shape
    check(r.hollow.len > r.hollow.wid * 3 && r.hollow.wid >= 1.3 && r.hollow.floorLen > r.hollow.floorWid * 1.4 && r.hollow.keelMin <= -0.3 && r.hollow.keelLat < 0.7, 'the hollow is hull-shaped, longer than wide, with a keel trench along its middle (' + r.hollow.len.toFixed(1) + ' by ' + r.hollow.wid.toFixed(1) + ' sunk, ' + r.hollow.floorLen.toFixed(1) + ' by ' + r.hollow.floorWid.toFixed(1) + ' torn, trench ' + r.hollow.keelMin.toFixed(2) + ')');
    check(r.run.scar < 0 && r.run.skip > r.run.scar && r.run.gougeB < r.run.gougeA && r.run.gougeA < r.run.scar && r.verts.maxDz > 0.2, 'the run: a short scar, a skip, then a gouge that deepens toward the hull; earth heaped against her far end (' + JSON.stringify(r.run) + ')');
    check(r.ground.hollow < r.ground.house - 0.5 && r.ground.y[0] > r.ground.y[1] + 25, 'the hollow lies downhill of the House, a long way south of it (ground ' + r.ground.hollow.toFixed(2) + ' against ' + r.ground.house.toFixed(2) + ')');
    // things standing
    const E = r.ents;
    check(E.n >= 30 && E.byKey.stake === 4 && E.byKey.sack >= 2 && E.byKey.spar === 1 && E.byKey.cloth >= 1 && E.byKey.board === 1 && E.byKey.heap >= 8 && E.byKey.sapling >= 4 && E.byKey.crown >= 1, 'the marks of being got off her and the torn ground\'s things stand: ' + JSON.stringify(E.byKey));
    check(E.transient && E.onGround, 'nothing floats: each stands on open ground, on the map\'s own height, with its sprite painted (transient, no lift)');
    check(E.minGap >= 0.2, 'nothing stands on what the map had (' + E.minGap.toFixed(2) + ' clear)');
    check(E.maxLat <= 5.2 && E.tMin > 8, 'every new thing lies on the line (' + E.maxLat.toFixed(2) + ' off at most)');
    check(r.outside.f === 0 && r.outside.v === 0 && r.outside.t === 0 && r.lvlsOutside === 0 && r.entsOwn, JSON.stringify([r.outside, r.lvlsOutside, r.entsOwn, r.entsN]) + ' ' + 'no ground mark, height, roof cell or entity of the map\'s own is changed off the line');
    check(r.assets.tex && r.assets.spr, 'the six textures and the eleven sprites are painted');
    check(r.neg.corr && r.neg.wall && r.neg.water && r.neg.lifted && r.neg.unpainted && r.neg.good, 'negative controls: a point off the line, a thing in a wall, in water, lifted, or unpainted fails the same checks (' + JSON.stringify(r.neg) + ')');
    check(r.saved === false, 'nothing of it is saved');
    check(r.off.f && r.off.v && r.off.l && r.off.s && r.off.tops && r.off.tr === 0 && r.off.ents, 'the switch off puts every cell, height, slope and roof back exactly and takes every sprite away');
    check(r.again, 'the same plan comes back, every time');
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
