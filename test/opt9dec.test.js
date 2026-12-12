// The optimisation of 9 Dec 2026 (record: story/Game Layer/Optimisation of 9 Dec 2026.md).
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/opt9dec.test.js
// Each change keeps the game's answers the same, against the old code embedded here as the reference:
// (1) Oakhaven's placements and named routines (js/thin29.js, every step): over a whole day and a night of jumps, with
//     the town greened for a while and the camera moving, the old and the new leave the same things in the same order at
//     the same places; and a quiet step walks the town's things twice, not thirteen times.
// (The second change tried, one walk grid shared by every walk the lived-in rooms start at once, was proved to give the
// same paths but saved under a millisecond a walk on the slowed machine; it was undone, and its check with it. See the record.)
'use strict';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

// the old syncMap and routines of js/thin29.js (as at a18b6f83), with what they used of the module's inside
const REF_THIN29 = `(function (T) {
  const hasG = () => typeof G !== 'undefined' && G && G.map && G.player;
  const F = () => (hasG() && G.flags) || {};
  const gone = () => { const f = F(); return !!(f.greening || f.escaped || f.part3 || f.part4); };
  const hour = () => { const t = Number(G.tod) || 0; return (((t % 1) + 1) % 1) * 24; };
  const d2 = (ax, ay, bx, by) => (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
  const keyed = (m, k) => m.entities.find((e) => e && e._p29 === k);
  function put(m, k, make) {
    let e = keyed(m, k); if (e) return e;
    e = Object.assign(make(), { transient: true, _decor: true, _p29: k });
    if (e.kind === 'npc') { e._h = true; e.homeX = e.x; e.homeY = e.y; e.wanderT = 1e9; e.dir = Number.isFinite(e.facing) ? e.facing : 0; e.solid = true; e.radius = 0.35; }
    m.entities.push(e); return e;
  }
  function drop(m, k) { for (let i = m.entities.length - 1; i >= 0; i--) if (m.entities[i] && m.entities[i]._p29 === k) m.entities.splice(i, 1); }
  const thing = (sprite, x, y, o) => () => Object.assign({ kind: 'deco', sprite, x, y, solid: false, radius: 0.2, scale: 0.7 }, o || {});
  const PLACE = T.PLACE, TANKER = T.TANKER, TX = T.TX, tankerPose = T.tankerPose, ROUTINES = T.ROUTINES, placeFor = T.placeFor;
  function syncMap(m) {
    if (!m || !Array.isArray(m.entities)) return;
    const list = PLACE[m.id];
    if (list) {
      const oakOk = m.id !== 'oakhaven' || (m.w === 70 && m.h === 64 && !gone());
      const h = hour();
      for (const [k, when, make] of list) { if (oakOk && (!when || when(h))) put(m, k, () => make(m)); else drop(m, k); }
    }
    if (m.id === 'oakhaven') {
      const x = !gone() && m.w === 70 ? tankerPose(hour()) : null;
      if (x == null) { drop(m, 'wagon'); drop(m, 'legA'); drop(m, 'legB'); }
      else {
        const w = put(m, 'wagon', thing('p9_wagon', x, TANKER.y, { scale: 0.95, radius: 0.5, label: TX.wagon }));
        const a = put(m, 'legA', thing('legionnaire', x - 1.6, TANKER.y + 0.4, { scale: 1.0 }));
        const b = put(m, 'legB', thing('legionnaire', x + 1.6, TANKER.y - 0.4, { scale: 1.0 }));
        w.x = x; a.x = x - 1.6; b.x = x + 1.6;
      }
    }
  }
  function routines(force) {
    const m = G.map; if (!m || m.id !== 'oakhaven' || m.w !== 70 || gone()) return;
    const h = hour(), c = Engine.cam;
    for (const r of ROUTINES) {
      const e = m.entities.find((o) => o && o.kind === 'npc' && o.id === r.id && !o.transient); if (!e) continue;
      const [x, y, f] = placeFor(r, h);
      if (Math.abs(e.homeX - x) < 0.01 && Math.abs(e.homeY - y) < 0.01) continue;
      if (!force && ((typeof DLG !== 'undefined' && DLG.ent === e && G.state === 'dialogue') || d2(e.x, e.y, c.x, c.y) < 144 || d2(x, y, c.x, c.y) < 144)) continue;
      e.x = x; e.y = y; e.homeX = x; e.homeY = y; e.facing = f;
    }
  }
  return { syncMap, routines };
})`;

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.addInitScript(() => { let s = 909; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof THIN29 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Opt Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');

    // ---- 1. Oakhaven's placements and routines (js/thin29.js)
    const t1 = await page.evaluate((REF) => {
      window.requestAnimationFrame = () => 0;
      const OLD = (0, eval)(REF)(THIN29), NEW = THIN29;
      G.tod = 0.5; loadMap('oakhaven'); G.state = 'play';
      const town = G.map, cam = Engine.cam, cam0 = [cam.x, cam.y], flags0 = Object.assign({}, G.flags);
      const twin = () => { const m = Object.create(town); m.entities = town.entities.map((e) => (e ? Object.assign({}, e) : e)); return m; };
      const sig = (m) => m.entities.map((e) => (e ? [e._p29 || '', e.id || '', e.kind, e.sprite, e.x, e.y, e.homeX, e.homeY, e.facing, e.solid, e.transient, e.radius, e.scale].join(',') : '-')).join('|');
      const A = twin(), B = twin();
      // the hours: a whole day by small steps, then a night of jumps back and forth (a fixed sequence, no Math.random)
      const hours = []; for (let h = 0; h < 24; h += 0.02) hours.push(h);
      let s = 7; for (let i = 0; i < 400; i++) { s = (s * 48271) % 2147483647; hours.push((s % 2400) / 100); }
      let same = 0, diff = 0, changed = 0, prev = sig(A), firstDiff = null;
      hours.forEach((h, i) => {
        // greened for a stretch (the town's placements all go), and the camera walking, near and far from the routines
        if (i === 900) G.flags.greening = 1; if (i === 1000) delete G.flags.greening;
        cam.x = 10 + (i * 7.3) % 50; cam.y = 5 + (i * 3.1) % 55;
        const force = i % 5 === 0;
        G.tod = h / 24;
        G.map = A; OLD.syncMap(A); OLD.routines(force);
        G.map = B; NEW.syncMap(B); NEW.routines(force);
        const a = sig(A), b = sig(B);
        if (a === b) same++; else { diff++; if (!firstDiff) firstDiff = { h, i }; }
        if (a !== prev) changed++; prev = a;
      });
      // the cost of a quiet step at noon: reads of the town's list of things
      const count = (m) => { let n = 0; const arr = m.entities; m.entities = new Proxy(arr, { get(t, p, r) { if (typeof p === 'string' && p.charCodeAt(0) >= 48 && p.charCodeAt(0) <= 57) n++; return Reflect.get(t, p, r); } }); return { done: () => { m.entities = arr; return n; } }; };
      G.tod = 0.5; const ca = count(A); G.map = A; OLD.syncMap(A); OLD.routines(false); const oldReads = ca.done();
      const cb = count(B); G.map = B; NEW.syncMap(B); NEW.routines(false); const newReads = cb.done();
      G.map = town; cam.x = cam0[0]; cam.y = cam0[1]; G.flags = Object.assign(G.flags, flags0);
      return { steps: hours.length, same, diff, changed, firstDiff, ents: town.entities.length, oldReads, newReads };
    }, REF_THIN29);
    console.log(JSON.stringify(t1));
    check(t1.diff === 0 && t1.changed >= 20, 'Oakhaven\'s placements and routines: the same things, in the same order, at the same places, as the old code, over ' + t1.steps + ' steps (' + t1.changed + ' of them changing something; ' + t1.diff + ' different' + (t1.firstDiff ? ', first at ' + t1.firstDiff.h.toFixed(2) + 'h' : '') + ')');
    check(t1.newReads <= 2.2 * t1.ents && t1.oldReads >= 8 * t1.ents, 'a quiet step walks Oakhaven\'s ' + t1.ents + ' things twice, not thirteen times (' + t1.newReads + ' reads; the old code ' + t1.oldReads + ')');

    check(errors.length === 0, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } catch (e) { check(false, 'test ran: ' + e.message); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
