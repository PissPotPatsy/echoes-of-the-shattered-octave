// PREVIEW_URL=http://127.0.0.1:4175 PLAYWRIGHT_MODULE=/path/to/playwright node test/paintfolk76.test.js
// Phase 76 pilot, the paintings moving: the painted people keep their paintings (sharpened, twice the size) and are
// posed by the skeleton of js/pixelfolk75.js, from eight sides. Owner, 11 Nov: "give the paintings the same updated
// movement ... I just want the visuals to look more crisp in game".
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = (process.env.PREVIEW_URL || 'http://127.0.0.1:8000').replace(/\/$/, '');
let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage(); const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL0 + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && Engine.sprites.lyra && typeof PAINTFOLK !== 'undefined', null, { timeout: 90000 });
  const r = await page.evaluate(() => {
    const out = { ids: PAINTFOLK.ids(), has: {}, per: {} };
    // (1 Dec 2026) a fingerprint of the four hand-rigged paintings: the model's every pixel, owner and thickness, and 96
    // pictures of each (four animations, three moments, eight sides). Taken before the painter was made cheaper.
    // (Phase 206) the fingerprint guards the painter, not the pose: it is taken with the old sine walk (GFX.walk206 off)
    const w206 = GFX.walk206; GFX.walk206 = false;
    try { const bits = (a) => (a instanceof Float32Array ? new Uint32Array(a.buffer, a.byteOffset, a.length) : a);
      const h = (a, s) => { a = bits(a); let x = s >>> 0; for (let i = 0; i < a.length; i++) x = Math.imul(x ^ a[i], 16777619) >>> 0; return x; };
      out.pin = {};
      for (const id of ['kaelen', 'townsman', 'legionnaire']) { const M = PAINTFOLK.model(id); if (!M) continue; let s = 2166136261; s = h(M.data, s); s = h(M.owner, s); s = h(M.thick, s);
        for (const an of ['idle', 'walk', 'talk', 'attack']) for (const ph of [0.1, 0.45, 0.8]) for (let o = 0; o < 8; o++) { const f = PAINTFOLK.render(id, an, ph, o * Math.PI / 4); if (f) { s = h(f.data, s); s = Math.imul(s ^ f.w, 16777619) >>> 0; s = Math.imul(s ^ f.h, 16777619) >>> 0; } }
        out.pin[id] = s; } } finally { GFX.walk206 = w206; }
    const same = (a, b) => a.w === b.w && a.h === b.h && a.data.every((v, i) => v === b.data[i]);
    for (const id of out.ids) {
      out.has[id] = PAINTFOLK.has(id); const src = Engine.sprites[id], o = {};
      const f0 = PAINTFOLK.frame(id, 'idle', 0, 0);
      o.size = [f0.w, f0.h, src.w, src.h]; o.hs = f0.hs; o.cx = f0.cx;
      // standing still, seen from the front, the picture is the painting: compare colour with the painting, 2x2 block by block
      let n = 0, diff = 0; const ox = Math.round(f0.cx * f0.w) - PAINTFOLK.model(id).rig.cx * 2, oy = f0.h - src.h * 2;
      for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) { const p = src.data[y * src.w + x]; if ((p >>> 24) < 128) continue; const X = x * 2 + ox, Y = y * 2 + oy; if (X < 0 || Y < 0 || X + 1 >= f0.w || Y + 1 >= f0.h) continue; let rr = 0, gg = 0, bb = 0, k = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const q = f0.data[(Y + j) * f0.w + X + i]; if (q >>> 24) { rr += q & 255; gg += (q >> 8) & 255; bb += (q >> 16) & 255; k++; } } if (!k) { diff += 255; n++; continue; } diff += (Math.abs(rr / k - (p & 255)) + Math.abs(gg / k - ((p >> 8) & 255)) + Math.abs(bb / k - ((p >> 16) & 255))) / 3; n++; }
      o.meanDiff = diff / n;
      const walk = []; for (let f = 0; f < 8; f++) walk.push(PAINTFOLK.frame(id, 'walk', f, 1));
      o.walkDistinct = walk.every((a, i) => walk.every((b, j) => i >= j || !same(a, b)));
      const sides = []; for (let q = 0; q < 8; q++) sides.push(PAINTFOLK.frame(id, 'idle', 0, q));
      o.sidesDistinct = sides.every((a, i) => sides.every((b, j) => i >= j || !same(a, b)));
      o.allDraw = ['idle', 'walk', 'talk', 'attack', 'hurt'].every((an) => { for (let q = 0; q < 8; q++) for (let f = 0; f < PAINTFOLK.COUNT[an]; f += 2) { const s = PAINTFOLK.frame(id, an, f, q); if (!s || s.w < 40 || s.h < 200 || s.w > 640) return false; let m = 0; for (let i = 0; i < s.data.length; i++) if (s.data[i] >>> 24) m++; if (m < 6000) return false; } return true; });
      o.emit = !!f0.emit && f0.emit.some((v) => v);
      const t0 = performance.now(); let k = 0; PAINTFOLK.cache.clear(); for (let q = 0; q < 8; q++) for (let f = 0; f < 8; f++) { PAINTFOLK.frame(id, 'walk', f, q); k++; } o.ms = (performance.now() - t0) / k;
      out.per[id] = o;
    }
    // everyone: every painting an NPC wears on any map, or in the cast list, is rigged (hand-laid, borrowed or measured)
    const use = new Set(); for (const id in G.maps) for (const e of (G.maps[id].entities || [])) if (e.kind === 'npc' && e.sprite) use.add(e.sprite); for (const k in NPCS) if (NPCS[k].sprite) use.add(NPCS[k].sprite);
    const all = { n: 0, rigged: 0, never: [], bad: [], kinds: {} };
    for (const id of use) { const sp = Engine.sprites[id]; if (!sp) continue; all.n++; const M = PAINTFOLK.model(id); if (!M) { all.never.push(id); continue; } all.rigged++;
      const kind = M.rig.auto || (M.rig.pose && M.rig.pose !== '_generic' ? 'borrowed' : 'hand'); all.kinds[kind] = (all.kinds[kind] || 0) + 1;
      const f0 = PAINTFOLK.render(id, 'idle', 0, 0), w1 = PAINTFOLK.render(id, 'walk', 0.25, 1), w2 = PAINTFOLK.render(id, 'walk', 0.75, 1), bk = PAINTFOLK.render(id, 'walk', 0.25, 4);
      let m = 0; if (f0) for (let i = 0; i < f0.data.length; i++) if (f0.data[i] >>> 24) m++; let src = 0; for (let i = 0; i < sp.data.length; i++) if ((sp.data[i] >>> 24) >= 128) src++;
      if (!f0 || !w1 || !w2 || !bk || same(w1, w2) || m < src * 3.2 || m > src * 4.8 || Math.abs(f0.hs - (sp.hs || 1) * f0.h / (sp.h * 2)) > 0.02) all.bad.push(id); }
    out.all = all;
    // a painting is rigged the moment it is first needed, and a place's people as you arrive: no timer, no waiting
    PAINTFOLK.source('townswoman', Engine.sprites.townswoman); out.lazy = PAINTFOLK.ready('townswoman') === true && PAINTFOLK.stats().waiting === 0;
    PAINTFOLK.source('lyra', Engine.sprites.lyra); out.clock = PAINTFOLK.warm([{ kind: 'npc', sprite: 'lyra' }, { kind: 'enemy', sprite: 'hound' }, { kind: 'npc', sprite: 'lyra' }]) === 1 && PAINTFOLK.ready('lyra') === true;
    // the old chooser still runs every time, ready or not: what it draws from the game's random numbers must not depend on this module
    { const _r = Math.random; let n1 = 0, n2 = 0; const pe = { kind: 'npc', sprite: 'townsman', x: Engine.cam.x + 2, y: Engine.cam.y, scale: 1, state: 'idle' }; PAINTFOLK.has('townsman');
      Math.random = function () { n1++; return _r.call(Math); }; GFX.paintfolk = true; for (let k = 0; k < 40; k++) animDirectionalSprite(pe);
      Math.random = function () { n2++; return _r.call(Math); }; GFX.paintfolk = false; for (let k = 0; k < 40; k++) animDirectionalSprite(pe);
      Math.random = _r; GFX.paintfolk = true; out.sameDraws = n1 === n2; out.draws = n1 + '/' + n2; }
    // the chooser: on, a rigged person gets a moving-painting frame; off, the painting as before; an unrigged one is untouched
    const cam = Engine.cam, e = { kind: 'npc', sprite: 'townsman', x: cam.x + 2, y: cam.y, scale: 1 }, h = { kind: 'enemy', sprite: 'hound', x: cam.x + 2, y: cam.y, scale: 1 };
    GFX.paintfolk = true; out.on = !!animDirectionalSprite(e).sprite.paintfolk;
    GFX.paintfolk = false; out.off = !animDirectionalSprite(e).sprite.paintfolk;
    GFX.paintfolk = true; out.other = !animDirectionalSprite(h).sprite.paintfolk;
    // (29 Nov 2026, the optimisation) A new picture is painted only for someone the traveller can see. It used to be
    // painted for everyone within fog distance, behind the traveller too, so a town needed more pictures than the store
    // keeps and two were repainted every frame for ever.
    { const c = Engine.cam, fx = Math.cos(c.dir), fy = Math.sin(c.dir), mk = (x, y, facing) => ({ kind: 'npc', sprite: 'townsman', x, y, scale: 1, facing });
      const front = mk(c.x + fx * 6, c.y + fy * 6), behind = mk(c.x - fx * 6, c.y - fy * 6), side = mk(c.x - fy * 6, c.y + fx * 6);
      ANIM.T += 1; PAINTFOLK.cache.clear();
      const rb = animDirectionalSprite(behind), nb = PAINTFOLK.cache.size, rs = animDirectionalSprite(side), ns = PAINTFOLK.cache.size, rf = animDirectionalSprite(front), nf = PAINTFOLK.cache.size;
      out.unseen = { nb, ns, nf, behindStill: !!rb.sprite && !rb.sprite.paintfolk, frontMoves: !!rf.sprite.paintfolk };
      // someone near (within seven cells) and in view who has no picture at all is painted at once, as always: close to,
      // the first sight of a person is the person posed (test/doors compares two games as a door opens on someone)
      ANIM.T += 1; PAINTFOLK.cache.clear(); const close = []; for (let i = 0; i < 5; i++) close.push(mk(c.x + fx * (3 + i * 0.5), c.y + fy * (3 + i * 0.5), i * 0.8));
      out.nearAtOnce = close.every((p) => !!animDirectionalSprite(p).sprite.paintfolk);
      // far off, never more than two new pictures in one frame, however many people have none yet: the rest stand as
      // their paintings for a frame or two and are given theirs over the next frames
      ANIM.T += 1; PAINTFOLK.cache.clear(); const crowd = []; for (let i = 0; i < 12; i++) crowd.push(mk(c.x + fx * (8 + i * 0.4), c.y + fy * (8 + i * 0.4), i * 0.8));
      for (const p of crowd) animDirectionalSprite(p); out.burst = PAINTFOLK.cache.size;
      for (let k = 0; k < 40; k++) { ANIM.T += 0.004; for (const p of crowd) animDirectionalSprite(p); }
      out.caughtUp = crowd.every((p) => !!animDirectionalSprite(p).sprite.paintfolk); }
    // far off (beyond seven cells, a figure some twenty pixels tall) a standing person keeps to one picture and does not
    // breathe through six: a street's crowd needed six times the pictures for a movement nobody can see at that size
    { const c = Engine.cam, fx = Math.cos(c.dir), fy = Math.sin(c.dir), count = (dist) => { const p = { kind: 'npc', sprite: 'townsman', x: c.x + fx * dist, y: c.y + fy * dist, scale: 1, facing: 0.3 }; PAINTFOLK.cache.clear();
        for (let k = 0; k < 400; k++) { ANIM.T += 0.02; animDirectionalSprite(p); } return Array.from(PAINTFOLK.cache.keys()).filter((k) => k.startsWith('townsman|idle|')).length; };
      out.farIdle = count(12); out.nearIdle = count(4); }
    // when frames are already slow (under twenty a second) the pictures wait their turn: one new one every third
    // frame, so painting them cannot be what keeps the frames slow
    { const c = Engine.cam, fx = Math.cos(c.dir), fy = Math.sin(c.dir), dt0 = ANIM.dt; PAINTFOLK.cache.clear(); ANIM.T += 1;
      const crowd = []; for (let i = 0; i < 12; i++) crowd.push({ kind: 'npc', sprite: 'townswoman', x: c.x + fx * (8 + i * 0.3), y: c.y + fy * (8 + i * 0.3), scale: 1, facing: i * 0.8 });
      ANIM.dt = 0.1; for (let k = 0; k < 9; k++) { ANIM.T += 0.0001; for (const p of crowd) animDirectionalSprite(p); } out.slowNine = PAINTFOLK.cache.size;
      ANIM.dt = 0.016; PAINTFOLK.cache.clear(); for (let k = 0; k < 9; k++) { ANIM.T += 0.0001; for (const p of crowd) animDirectionalSprite(p); } out.quickNine = PAINTFOLK.cache.size; ANIM.dt = dt0; }
    out.switches = GFX.ART.includes('paintfolk') && GFX.pixelfolk === false;
    // (Phase 218; the owner, 24 Dec 2026: "yes just remove the option for moving paintings") no row, and every preset has them on
    renderAccessibilityMenu(); out.row = document.querySelectorAll('#gfx-paintfolk').length + (document.querySelector('#modal-panel').textContent.includes('Moving paintings') ? 1 : 0); closeModal();
    out.presets = ['original', 'low', 'medium', 'high', 'ultra', 'cinematic'].filter((p) => { PRESETS.apply(p); return GFX.paintfolk === false; });
    return out;
  });
  check(['kaelen', 'townsman', 'legionnaire'].every((id) => r.has[id]) && !r.has.lyra, 'the three hand-rigged paintings are loaded');   // (Phase 229: Lyra is painted again, and is a figure of her own: test/figs229b)
  // (24 Dec 2026, Phase 217: kaelen and townsman taken again. A few pure-black holes in the back of the hair now take the hair's
  // own colour; of 131 figures compared standing, six changed, by 2 to 14 pixels, every one of them black before and none after.)
  { const PIN = { kaelen: 4077349690, townsman: 2186720470, legionnaire: 2293500408 }, off = Object.keys(PIN).filter((id) => r.pin[id] !== PIN[id]);
    check(!off.length, 'the pictures are, to the last pixel, what they were before the painter was made cheaper on 1 Dec 2026 (if one of these three paintings was itself repainted, take the fingerprint again)' + (off.length ? ' (changed: ' + off.map((id) => id + ' ' + r.pin[id]).join(', ') + ')' : '')); }
  for (const id of r.ids) {
    const o = r.per[id];
    check(o.size[1] >= o.size[3] * 2 - 2 && o.size[1] <= o.size[3] * 2 && Math.abs(o.hs - 1) < 0.01, id + ': twice the painting\'s pixels, the same height in the world (' + o.size.join(',') + ')');
    check(o.meanDiff < 14, id + ': standing still and seen from the front it is the painting (mean colour difference ' + o.meanDiff.toFixed(1) + ' of 255)');
    check(o.walkDistinct, id + ': eight different walk frames');
    check(o.sidesDistinct, id + ': eight different sides');
    check(o.allDraw, id + ': every animation draws a whole body from every side');
    check(o.ms < 60, id + ': a new frame costs ' + o.ms.toFixed(1) + ' ms (then it is cached)');
  }
  check(r.per.kaelen.emit && !r.per.townsman.emit, "Kaelen's glass arm still glows; nothing on the orchardman does");
  // the paintings left still on purpose; any of them may be on screen at once (Phase 95 added the fifth and kept 'n - 4')
  // p113f_marrable (Phase 113, the Fold's lamp-teller) is a small figure drawn at 26 by 30, under the rig's ninety pixels of
  // height; she stands by one stone at night and never walks. She is to be drawn at the paintings' size in Phase 128.
  // harrow: Phase 131 (3 Dec 2026) gave him back his hand-built rig (js/people25.js), as the eye-made one showed three arms from behind
  const STILL = ['orla', 'cat', 'p31_seated', 'p17p_solenne', 'p95_flambeau', 'p113f_marrable', 'harrow'];
  check(r.all.n >= 25 && r.all.rigged >= r.all.n - STILL.length && r.all.never.every((id) => STILL.includes(id))   /* p95_flambeau: the Warden of the Chain wears the Flambeaux's own painting, which has its own walking poses (js/pilgrim95.js) */, 'every NPC painting in the game is rigged: ' + r.all.rigged + ' of ' + r.all.n + ' (' + JSON.stringify(r.all.kinds) + '; left still: ' + (r.all.never.join(', ') || 'none') + ')');
  check(!r.all.bad.length, 'each of them stands as its painting and walks from the front, the side and the back' + (r.all.bad.length ? ' (not: ' + r.all.bad.join(', ') + ')' : ''));
  check(r.lazy, 'a painting first seen in play is rigged the moment it is needed: it does not wait on a timer');
  check(r.clock, "on arriving in a place its people are rigged there and then, each kind once");
  check(r.sameDraws, "the old chooser runs every time: the game's random draws are the same with moving paintings on and off (" + r.draws + ')');
  check(r.on && r.off && r.other, 'the switch: on draws the moving painting, off the still one, and unrigged creatures are untouched');
  check(r.unseen.nb === 0 && r.unseen.ns === 0 && r.unseen.nf === 1 && r.unseen.behindStill && r.unseen.frontMoves, 'a new picture is painted only for someone in view: none for a person behind the traveller or out to the side, one for a person ahead (' + JSON.stringify(r.unseen) + ')');
  check(r.nearAtOnce, 'someone near and in view with no picture yet is painted at once, as always, however many they are');
  check(r.burst <= 2 && r.caughtUp, 'far off, never more than two new pictures in a frame, however many people have none yet; over the next frames everyone gets theirs (' + r.burst + ' in the first frame)');
  check(r.farIdle === 1 && r.nearIdle >= 4, 'far off, a standing person keeps to one picture; near, they breathe through them all (' + r.farIdle + ' far, ' + r.nearIdle + ' near)');
  check(r.slowNine === 3 && r.quickNine >= 8, 'when frames are slow, far-off people get one new picture every third frame; when they are quick, two a frame (' + r.slowNine + ' and ' + r.quickNine + ' in nine frames)');
  check(r.switches, 'the moving paintings are on by default (the flag is the tests\' own); the drawn pixel figures are off by default');
  check(r.row === 0 && r.presets.length === 0, 'Options has no "Moving paintings" row, and no preset stops them (' + r.row + ', ' + r.presets.join(' ') + ')');
  check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
