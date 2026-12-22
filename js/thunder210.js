// ============================================================
//  thunder210 — Phase 210: proper thunder and lightning (the owner, 22 Dec 2026: "I want  proper thunder and lightning
//  in the game. add it as its own phase when these are all done").
//
//  ONE BOLT, ONE DISTANCE. js/weather.js calls THUNDER210.strike(n) for each lightning stroke of a storm (n its count).
//  From n alone (a hash; never Math.random, nothing from the game's numbers) the bolt gets:
//    - a distance, 0.3 to 5 km, most of them far, about one in seven within 0.7 km (a close strike);
//    - a bearing, where it falls round you;
//    - a shape: a jagged channel from the cloud base (750 m up) to the ground, and one to three branches;
//    - its strokes: one to four return strokes in half a second, the first brightest, the channel glowing between.
//  That one distance sets everything else:
//    - how bright the sky flashes (a strike close by lights the world; a far one only the cloud);
//    - when the thunder comes: the speed of sound, 3 s a kilometre (a close strike's crack comes almost with it);
//    - which thunder: a crack and boom close by, a roll a mile or two off, a low rumble far away (sfx/storm/, CC0);
//    - how loud and how dull it is, and where it comes from (panned from the bearing as you face when it arrives).
//  A close strike adds a tearing crack over its boom [PROPOSED: how it sounds].
//
//  BOTH VIEWS. The bolt is drawn in the sky, behind walls, trees and ridges, in front of the cloud:
//    - the classic view: an Engine sky hook (order 18, after the stars, the Octave lights and the deep sky, before the
//      painted country at 20) that draws the channel on sky pixels;
//    - the 3D view: js/light21.js's sky shader reads THUNDER210.skyGL(): the channel's segments as bearings and
//      elevations, and the light in it.
//  Switch: GFX.bolts210 (in GFX.FX, with no Options row of its own: off in the Original preset, where the flash and the overlay are as
//  before). The thunder by distance plays in every preset (Rulings of 21 Dec: no sound sits behind an option), at the
//  Options "Weather sound" level, muffled indoors; Weather sound Off leaves the thunder to the original, as it does the rain. No flashes (GFX.noFlash): no flash of the sky or the screen, and the
//  bolt is drawn faint and steady, without its strokes. Reduce motion: the bolt is drawn, its strokes kept.
//
//  The light here is the game's: the books have storms but describe no thunderstorm, and no line of them is changed.
// ============================================================
'use strict';

const THUNDER210 = (() => {
  const TAU = Math.PI * 2, FX = 160 / 0.66;
  const FLAG = 'bolts210';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  try {
    if (typeof GFX !== 'undefined') {
      if (GFX[FLAG] === undefined) GFX[FLAG] = true;
      if (GFX.FX && !GFX.FX.includes(FLAG)) GFX.FX.push(FLAG);
    }
  } catch (e) { /* a tool's page */ }
  const on = () => typeof GFX === 'undefined' || GFX[FLAG] !== false;
  const noFlash = () => typeof GFX !== 'undefined' && !!GFX.noFlash;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('thunder210: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };

  // ---------------------------------------------------------------- the bolt, from its number
  const SEED = 0x7d2101;
  function h(n, k) {
    let x = (Math.imul((n | 0) + SEED, 374761393) + Math.imul(k | 0, 668265263)) | 0;
    x = Math.imul(x ^ (x >>> 13), 1274126177); x ^= x >>> 16; x = Math.imul(x, 2246822519); x ^= x >>> 13;
    return (x >>> 0) / 4294967296;
  }
  const CLOUD = 0.75;       // km, a storm's low cloud base the channel comes down from [PROPOSED]
  const CLOSE = 0.7;        // km: a close strike
  const MAXSEG = 32;        // segments the 3D view takes
  function make(n) {
    const u = (k) => h(n, k);
    const d = 0.3 + 4.7 * Math.pow(u(1), 1.25), az = u(2) * TAU;
    const strokes = [], ns = 1 + Math.floor(u(3) * 4);
    let t = 0;
    for (let k = 0; k < ns; k++) { strokes.push([t, k === 0 ? 1 : 0.4 + 0.5 * u(30 + k)]); t += 0.05 + 0.09 * u(40 + k); }
    // the channel: from the cloud base to the ground, a tortuous walk across (km): twelve legs, each kinked once more
    // between its ends, so it zigzags at two sizes, as a stroke does
    const N = 12, step = CLOUD / (N - 1), pts = [];
    let x = 0;
    const drift = (u(4) - 0.5) * 0.3;
    for (let i = 0; i < N; i++) {
      if (i) x += drift * step + (u(100 + i) - 0.5) * 1.5 * step + (u(140 + i) < 0.2 ? (u(160 + i) - 0.5) * 2.2 * step : 0);
      pts.push([x, CLOUD * (1 - i / (N - 1))]);
    }
    const fine = [pts[0]];
    for (let i = 1; i < N; i++) {
      const a0 = pts[i - 1], a1 = pts[i];
      fine.push([(a0[0] + a1[0]) / 2 + (u(300 + i) - 0.5) * 0.7 * step, (a0[1] + a1[1]) / 2 + (u(320 + i) - 0.5) * 0.25 * step]);
      fine.push(a1);
    }
    // across and up, seen from here: a close channel's sideways wander is drawn narrower, so it stands up over you as a
    // column rather than lying across the sky [PROPOSED]
    // (its lean, the straight line from top to foot, is narrowed; its zigzags much less)
    const lat = clamp(d / 1.2, 0.3, 1), jl = clamp(d / 0.8, 0.75, 1), xTop = fine[0][0], xFoot = fine[fine.length - 1][0];
    const ang = (p) => {
      const tr = xTop + (xFoot - xTop) * (1 - p[1] / CLOUD), xx = tr * lat + (p[0] - tr) * jl;
      return [az + Math.atan2(xx, d), Math.atan2(Math.max(0, p[1]), Math.hypot(d, xx))];
    };
    const segs = [];
    // the top two legs come out of the cloud: dimmer
    for (let i = 0; i < fine.length - 1; i++) { const p0 = ang(fine[i]), p1 = ang(fine[i + 1]); segs.push([p0[0], p0[1], p1[0], p1[1], i < 2 ? 0.45 + 0.25 * i : 1]); }
    const main = segs.length;
    // one to three branches, forking off the upper half and dying out downward and aside
    const nb = 1 + Math.floor(u(5) * 3);
    for (let b = 0; b < nb && segs.length < MAXSEG; b++) {
      const i0 = 2 + Math.floor(u(200 + b) * (fine.length / 2 - 2)), side = u(210 + b) < 0.5 ? -1 : 1, len = 2 + Math.floor(u(220 + b) * 3);
      let q = fine[i0];
      for (let j = 1; j <= len && segs.length < MAXSEG; j++) {
        const nq = [q[0] + side * (0.5 + 0.8 * u(230 + b * 10 + j)) * step, q[1] - (0.4 + 0.6 * u(250 + b * 10 + j)) * step];
        const p0 = ang(q), p1 = ang(nq);
        segs.push([p0[0], p0[1], p1[0], p1[1], 0.6 * (1 - (j - 1) / (len + 0.5))]);
        q = nq;
      }
    }
    // the flash: a close strike lights the world; a far one only the cloud
    const B = clamp(1.15 - d * 0.17, 0.32, 1);
    // a close channel is drawn wider (it is: a few metres of glowing air a few hundred metres off)
    const wide = clamp(0.9 / d, 1, 2.2);   // (1 beyond 900 m)
    return { n, d, az, close: d < CLOSE, strokes, segs, main, B, wide, t0: 0 };
  }

  // ---------------------------------------------------------------- the clock and the light
  let clock = 0, cur = null, last = null;
  const S = { strikes: 0, thunders: 0, recorded: 0, synth: 0, cracks: 0, drawn: 0, drawn3d: 0, last: null, log: [] };
  function tick(dt) { clock += Math.max(0, +dt || 0); if (cur && clock - cur.t0 > 1.4) cur = null; }
  // the strokes' light at age a (s): each stroke a fast flash, the channel faintly lit between
  function strokeLight(b, a) {
    if (a < 0) return 0;
    let v = 0;
    for (const [t, k] of b.strokes) if (a >= t) v = Math.max(v, k * Math.exp(-(a - t) / 0.045));
    const end = b.strokes[b.strokes.length - 1][0];
    return Math.max(v, a < end + 0.25 ? 0.18 * Math.exp(-Math.max(0, a - end) / 0.12) : 0);
  }
  // the sky's flash now (0..1), or null when the switch is off (js/weather.js keeps its own then)
  function flash() {
    if (!on()) return null;
    if (!cur) return 0;
    return clamp(cur.B * strokeLight(cur, clock - cur.t0), 0, 1);
  }
  // how bright the channel is drawn now (0..1)
  function channel() {
    if (!cur || !on()) return 0;
    const a = clock - cur.t0;
    if (noFlash()) return a < 0.5 ? 0.42 : a < 0.8 ? 0.42 * (0.8 - a) / 0.3 : 0;   // faint and steady, no strokes
    return clamp(strokeLight(cur, a) * 1.15, 0, 1);
  }

  // ---------------------------------------------------------------- the thunder
  const CL = (typeof THUNDER210_CLIPS !== 'undefined' && THUNDER210_CLIPS) || {};
  const bufs = new Map(), tries = new Map(), busy = new Set(), lastTake = {};
  let rs = 0x5eed210 >>> 0;
  const rnd = () => { rs ^= rs << 13; rs >>>= 0; rs ^= rs >>> 17; rs ^= rs << 5; rs >>>= 0; return rs / 4294967296; };
  function decode(ctx, ab) { return new Promise((res, rej) => { try { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }); }
  let slow = null;
  function decoder() {
    if (slow === false) return Audio_.ctx;
    try { const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!slow) slow = new OAC(1, 1, 24000); return slow; } catch (e) { slow = false; return Audio_.ctx; }
  }
  async function fetchAll() {
    if (busy.has('all')) return; busy.add('all');
    for (const k in CL) for (const p of CL[k]) {
      if (bufs.has(p) || (tries.get(p) || 0) >= 3) continue;
      tries.set(p, (tries.get(p) || 0) + 1);
      try {
        // a fetch that never answers is given up after 20 s, so the rest are still tried
        const ac = typeof AbortController !== 'undefined' ? new AbortController() : null, tm = ac ? setTimeout(() => ac.abort(), 20000) : 0;
        let r; try { r = await fetch(p, ac ? { signal: ac.signal } : undefined); } finally { if (tm) clearTimeout(tm); }
        if (!r.ok) throw new Error(r.status); const ab = await r.arrayBuffer();
        let b; try { b = await decode(decoder(), ab.slice(0)); } catch (e) { b = await decode(Audio_.ctx, ab); if (slow) slow = false; }
        bufs.set(p, b);
      } catch (e) { /* tried again next storm, three times in all */ }
    }
    setTimeout(() => busy.delete('all'), 15000);
  }
  const audioOk = () => typeof Audio_ !== 'undefined' && !!Audio_.ctx && !!Audio_.sfxBus && !Audio_.muted;
  // the Options "Weather sound" level (js/spatial-audio.js): Off, Low, Normal, High
  const WG = [0, 0.5, 1, 1.5];   // js/spatial-audio.js's WEATHER_GAIN
  function weatherLevel() { try { const s = SPATIAL.settings; return s && s.weather != null ? WG[s.weather] : 1; } catch (e) { return 1; } }
  const kindOf = (d) => (d < 0.9 ? 'near' : d < 2.2 ? 'mid' : 'far');
  function pick(kind) {
    const list = (CL[kind] || []).filter((p) => bufs.has(p)); if (!list.length) return null;
    let i = Math.floor(rnd() * list.length);
    if (list.length > 1 && list[i] === lastTake[kind]) i = (i + 1) % list.length;
    lastTake[kind] = list[i]; return bufs.get(list[i]);
  }
  // where it comes from as you face now: -1 left .. 1 right
  function panOf(az) { try { if (typeof SPATIAL !== 'undefined' && SPATIAL.settings && SPATIAL.settings.positional === false) return 0; return clamp(Math.sin(az - Engine.cam.dir) * 0.8, -0.8, 0.8); } catch (e) { return 0; } }
  function indoors() { try { return !!(SPATIAL.layers && SPATIAL.layers.indoors) || !(G.map && G.map.outdoor); } catch (e) { return false; } }
  function crack(ctx, out, k) {
    // a close strike's tearing crack: a burst of high noise with a few sharp ticks, a tenth of a second
    const n = Math.floor(ctx.sampleRate * 0.35), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0);
    for (let i = 0; i < n; i++) { const tt = i / ctx.sampleRate, env = Math.exp(-tt / 0.06) + 0.5 * Math.exp(-Math.abs(tt - 0.03) / 0.004) + 0.35 * Math.exp(-Math.abs(tt - 0.075) / 0.005); x[i] = (rnd() * 2 - 1) * env; }
    const s = ctx.createBufferSource(); s.buffer = b;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 1400;
    const g = ctx.createGain(); g.gain.value = 0.32 * k;
    s.connect(hp); hp.connect(g); g.connect(out); s.start(); S.cracks++;
    s.onended = () => { try { g.disconnect(); } catch (e) { /* gone */ } };
  }
  function thunder(b) {
    const lvl = weatherLevel();
    if (!lvl || !audioOk()) return;
    const ctx = Audio_.ctx, inside = indoors();
    const g = ctx.createGain(), lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = (9000 / (1 + b.d * 1.2)) * (inside ? 0.35 : 1); lp.Q.value = 0.5;
    // as loud as Phase 208's recorded thunder near (level x 1.7), falling off with the distance
    g.gain.value = lvl * 1.7 * clamp(1.12 - b.d * 0.17, 0.2, 1.05) * (inside ? 0.6 : 1);
    let tail = g; lp.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = panOf(b.az); g.connect(p); tail = p; }
    tail.connect(Audio_.sfxBus);
    const buf = pick(kindOf(b.d));
    S.thunders++;
    if (buf) {
      const s = ctx.createBufferSource(); s.buffer = buf; s.playbackRate.value = 0.94 + rnd() * 0.1;
      s.connect(lp); s.start(); S.recorded++;
      if (b.close) { try { crack(ctx, lp, inside ? 0.4 : 1); } catch (e) { /* the boom alone */ } }   // (lp's gain already has the level)
      s.onended = () => { try { tail.disconnect(); } catch (e) { /* gone */ } };
    } else {
      try { tail.disconnect(); } catch (e) { /* gone */ }
      try { if (typeof SPATIAL !== 'undefined' && SPATIAL.rumble) { SPATIAL.rumble(Math.min(4, b.d * 0.8), lvl); S.synth++; } } catch (e) { warnOnce('rumble', e); }
      fetchAll();
    }
    S.last = { n: b.n, d: b.d, kind: kindOf(b.d), recorded: !!buf };
  }

  // a stroke of the storm: answers true when the thunder is this module's (js/weather.js schedules none of its own then)
  function strike(n) {
    let b;
    try { b = make(n); } catch (e) { warnOnce('make', e); return false; }
    b.t0 = clock; cur = b; last = b; S.strikes++;
    const delay = b.d / 0.343;      // the speed of sound: about 3 s a kilometre
    S.log.push({ n, d: +b.d.toFixed(3), az: +b.az.toFixed(3), delay: +delay.toFixed(2), close: b.close, kind: kindOf(b.d), B: +b.B.toFixed(3) });
    if (S.log.length > 24) S.log.shift();
    // Weather sound Off leaves the thunder to the original, as it leaves the rain (js/spatial-audio.js)
    if (!weatherLevel()) return false;
    if (audioOk() && bufs.size < Object.values(CL).flat().length) fetchAll();
    setTimeout(() => { try { thunder(b); } catch (e) { warnOnce('thunder', e); } }, delay * 1000);
    return true;
  }
  // a stroke just happened (js/spatial-audio.js leaves its own thunder to this module then)
  const live = () => !!cur || (last && clock - last.t0 < 2);

  // ---------------------------------------------------------------- the classic view
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const SIDE = [[-1, 0], [1, 0]], HALO = [[-1, 0], [1, 0]], HALO_W = [[-2, 0], [2, 0], [0, -1], [0, 1]];
  function drawClassic(F) {
    if (F) S.wx = F.wx ? F.wx.flash : null;   // what the renderer was given (for tests)
    const a = channel();
    if (!F || !F.outdoor || a <= 0.01 || !cur) { S.drawn = 0; return; }
    const { fb, mbuf, w, h, S: P, horizon } = F;
    const yEnd = Math.min(horizon, h); if (yEnd <= 0) return;
    const pl = Math.hypot(F.planeX, F.planeY);
    const proj = (az, el) => { const cA = Math.cos(az), sA = Math.sin(az), fwd = cA * F.dirX + sA * F.dirY; if (fwd < 0.15) return null; const camX = (-cA * F.dirY + sA * F.dirX) / (fwd * pl); return [(camX + 1) * 0.5 * w, horizon - Math.tan(el) * FX * P]; };   // the sky's own mapping (js/deepsky113.js): a row is an elevation
    let n = 0;
    const put = (xx, yy, v) => {
      if (xx < 0 || xx >= w || yy < 0 || yy >= yEnd) return;
      const o = yy * w + xx; if (mbuf[o] !== 1) return;
      const bt = (BAY[((((yy / P) | 0) & 3) << 2) | (((xx / P) | 0) & 3)] + 0.5) / 16, q = Math.floor(v / 8 + bt) * 8; if (q <= 0) return;
      const px = fb[o], R = (px & 255) + q * 0.86, Gc = ((px >> 8) & 255) + q * 0.9, B = ((px >> 16) & 255) + q;
      fb[o] = (255 << 24) | ((B > 255 ? 255 : B | 0) << 16) | ((Gc > 255 ? 255 : Gc | 0) << 8) | (R > 255 ? 255 : R | 0); n++;
    };
    // a channel within 900 m (wide > 1) has its core a pixel wider each side, the closer the brighter; its halo two out
    const wideK = cur.wide > 1 ? Math.min(0.85, 0.4 + 0.45 * (cur.wide - 1) / 1.2) : 0;
    const halo = (cur.wide > 1 ? HALO_W : HALO).map(([ox, oy]) => [ox * P, oy * P]);
    for (const [a0, e0, a1, e1, wgt] of cur.segs) {
      const p0 = proj(a0, e0), p1 = proj(a1, e1); if (!p0 || !p1) continue;
      const steps = Math.max(2, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / P * 1.5));
      const core = 255 * a * wgt, glow = 70 * a * wgt;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps, x0 = Math.floor((p0[0] + (p1[0] - p0[0]) * f) / P) * P, y0 = Math.floor((p0[1] + (p1[1] - p0[1]) * f) / P) * P;
        for (let dy = 0; dy < P; dy++) for (let dx = 0; dx < P; dx++) put(x0 + dx, y0 + dy, core);
        if (wideK > 0) for (const [ox, oy] of SIDE) for (let dy = 0; dy < P; dy++) for (let dx = 0; dx < P; dx++) put(x0 + ox * P + dx, y0 + oy * P + dy, core * wideK);
        if (wgt > 0.5) for (const [ox, oy] of halo) for (let dy = 0; dy < P; dy++) for (let dx = 0; dx < P; dx++) put(x0 + ox + dx, y0 + oy + dy, glow);
      }
    }
    S.drawn = n;
  }
  try { if (typeof Engine !== 'undefined' && Engine.addSkyHook) Engine.addSkyHook((F) => { try { drawClassic(F); } catch (e) { warnOnce('classic', e); } }, 18); } catch (e) { warnOnce('hook', e); }

  // ---------------------------------------------------------------- the 3D view (js/light21.js's sky shader)
  const segBuf = new Float32Array(MAXSEG * 4), wBuf = new Float32Array(MAXSEG);
  // null: nothing to draw. Else { seg: Float32Array (bearing from the bolt's own, tan(elevation), x2) x 32, w: weights,
  // n: segments, a: light, wide, az: the bolt's bearing, box: [bearing half-width, lowest and highest tan(elevation)] with
  // the halo's margin }. The sky's own mapping, as the classic view draws it: a radian of bearing and a unit of
  // tan(elevation) are each FX pixels.
  const wrap = (v) => ((v + Math.PI) % TAU + TAU) % TAU - Math.PI;
  function skyGL(F) {
    const a = channel();
    if (!cur || a <= 0.01 || (F && F.map && !F.map.outdoor)) return null;
    const nseg = Math.min(MAXSEG, cur.segs.length), M = 40 / FX;   // the halo fades out within about 40 pixels
    let hw = 0, lo = 99, hi = -99;
    for (let i = 0; i < MAXSEG; i++) {
      const s = cur.segs[i];
      if (i < nseg) {
        const x0 = wrap(s[0] - cur.az), x1 = wrap(s[2] - cur.az), y0 = Math.tan(s[1]), y1 = Math.tan(s[3]);
        segBuf[i * 4] = x0; segBuf[i * 4 + 1] = y0; segBuf[i * 4 + 2] = x1; segBuf[i * 4 + 3] = y1; wBuf[i] = s[4];
        hw = Math.max(hw, Math.abs(x0), Math.abs(x1)); lo = Math.min(lo, y0, y1); hi = Math.max(hi, y0, y1);
      } else { segBuf.fill(0, i * 4, i * 4 + 4); wBuf[i] = 0; }
    }
    S.drawn3d++;
    return { seg: segBuf, w: wBuf, n: nseg, a, wide: cur.wide, az: cur.az, box: [hw + M, lo - M, hi + M] };
  }

  // for tests and pictures: strike now with a given number, at a given age
  function force(n, age) { strike(n); if (age) cur.t0 = clock - age; return cur; }
  function bolt() { return cur; }
  // fetch the thunder before the first storm needs it
  function warm() { if (audioOk()) fetchAll(); }
  return { FLAG, on, make, strike, tick, flash, channel, skyGL, live, bolt, force, kindOf, panOf, warm, CLIPS: CL, stats: () => Object.assign({}, S, { buffers: bufs.size }), reseed: (k) => { rs = (k >>> 0) || 1; } };
})();
if (typeof window !== 'undefined') window.THUNDER210 = THUNDER210;
