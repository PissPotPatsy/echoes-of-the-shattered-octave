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
//
//  PHASE 212: AS REAL AS CAN BE (the owner, 22 Dec 11:03: "make them look an react as closely to realistic as possible.
//  The closer the thunder is the louder it is.  QAdd bass to the boom.")
//    - Most flashes stay in the cloud (55 in 100 [PROPOSED]): the cloud lit from inside in a ripple of pulses, sometimes a
//      faint channel crawling along its base and forking; their thunder a long low roll from 2.5 km up.
//    - A ground strike: a faint stepped leader feels its way down with its branches (a tenth of a second), then the
//      return stroke lights the channel; the later strokes come down the main channel alone, the branches lit by the
//      first only; in one in four a continuing current holds the channel lit a fifth of a second longer. Up to 48
//      segments (the 3D view's cap, up from 32).
//    - The cloud lit round the bolt's top (the 3D view); a close strike leaves the eye a moment's afterimage (not with
//      Reduce motion or No flashes) [PROPOSED].
//    - The closer, the louder: about 4.8 dB quieter each time the distance doubles (loudAt), from 300 m to 5 km some
//      19.5 dB; far thunder rolls lower and longer.
//    - Bass under the boom: a shelf under 120 Hz (+10.6 dB at 300 m, +5 far), a sub-bass rumble under 70 Hz shaped like the
//      thunder, and within 2 km a falling thump (58 to 30 Hz), through a gentle saturation so a phone's small speaker hears
//      its harmonics; all thunder through one limiter and a soft ceiling, so the loudest never clips.
//    - The world reacts to a strike within 1.5 km: when its thunder arrives the ground shakes a little underfoot (not with
//      Reduce motion, not indoors) and the birds go quiet for a while.
// ============================================================
'use strict';

const THUNDER210 = (() => {
  const TAU = Math.PI * 2, FX = 160 / 0.66;
  const FLAG = 'bolts210';
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  try {
    if (typeof GFX !== 'undefined') {
      // this file loads after a returning player's own preset is applied (js/max20.js), so it starts as that preset wants (off in Original):
      // started plainly on, it made Original read as Custom, and gave Original this phase's sky (found by test/sharp107)
      if (GFX[FLAG] === undefined) GFX[FLAG] = typeof PRESETS !== 'undefined' && PRESETS.startValue ? PRESETS.startValue(FLAG) : true;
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
  const MAXSEG = 48;        // segments the 3D view takes (Phase 212: 48, for a finer channel)
  const IC_SHARE = 0.55;    // (Phase 212) most flashes stay in the cloud; the rest come to ground [PROPOSED: 55 in 100]
  // (Phase 212) each flash: in the cloud ('ic') or to the ground ('cg'). A ground flash: a faint stepped leader feeling its
  // way down with its branches (a tenth of a second, slowed a little from the real 30 ms so it can be seen), then the
  // return stroke lighting the whole channel; then one to four strokes more down the main channel only (the branches
  // lit by the first); in one flash in four a continuing current keeps the channel glowing for a fifth of a second.
  // A cloud flash: the cloud lit from inside in a slow ripple of pulses, sometimes a faint channel crawling along the
  // cloud base, and a long low roll from high up.
  function make(n) {
    const u = (k) => h(n, k);
    const kind = u(9) < IC_SHARE ? 'ic' : 'cg';
    const d = 0.3 + 4.7 * Math.pow(u(1), 1.25), az = u(2) * TAU;
    const strokes = [];
    let t = 0;
    if (kind === 'cg') {
      const ns = 1 + Math.floor(u(3) * 4);
      t = 0.1;   // after the leader
      for (let k = 0; k < ns; k++) { strokes.push([t, k === 0 ? 1 : 0.4 + 0.5 * u(30 + k)]); t += 0.05 + 0.09 * u(40 + k); }
    } else {
      const ns = 3 + Math.floor(u(3) * 5);
      for (let k = 0; k < ns; k++) { strokes.push([t, 0.35 + 0.65 * u(30 + k)]); t += 0.04 + 0.11 * u(40 + k); }
    }
    const cc = kind === 'cg' && u(8) < 0.25;   // a continuing current
    // the channel: from the cloud base to the ground, a tortuous walk across (km): sixteen legs, each kinked once more
    // between its ends, so it zigzags at two sizes, as a stroke does
    const N = 16, step = CLOUD / (N - 1), pts = [];
    let x = 0;
    const drift = (u(4) - 0.5) * 0.3;
    for (let i = 0; i < N; i++) {
      if (i) x += drift * step + (u(100 + i) - 0.5) * 1.6 * step + (u(140 + i) < 0.22 ? (u(160 + i) - 0.5) * 2.4 * step : 0);
      pts.push([x, CLOUD * (1 - i / (N - 1))]);
    }
    const fine = [pts[0]];
    for (let i = 1; i < N; i++) {
      const a0 = pts[i - 1], a1 = pts[i];
      fine.push([(a0[0] + a1[0]) / 2 + (u(300 + i) - 0.5) * 0.8 * step, (a0[1] + a1[1]) / 2 + (u(320 + i) - 0.5) * 0.25 * step]);
      fine.push(a1);
    }
    // across and up, seen from here: a close channel's sideways lean is drawn narrower, so it stands up over you as a
    // column rather than lying across the sky; its zigzags much less [PROPOSED]
    const lat = clamp(d / 1.2, 0.3, 1), jl = clamp(d / 0.8, 0.75, 1), xTop = fine[0][0], xFoot = fine[fine.length - 1][0];
    const ang = (p) => {
      const tr = xTop + (xFoot - xTop) * (1 - p[1] / CLOUD), xx = tr * lat + (p[0] - tr) * jl;
      return [az + Math.atan2(xx, d), Math.atan2(Math.max(0, p[1]), Math.hypot(d, xx))];
    };
    // a segment: [az0, el0, az1, el1, weight, depth (0 at the cloud, 1 at the ground: the leader comes down it), main?]
    const segs = [];
    if (kind === 'cg') {
      const M = fine.length - 1;
      for (let i = 0; i < M; i++) { const p0 = ang(fine[i]), p1 = ang(fine[i + 1]); segs.push([p0[0], p0[1], p1[0], p1[1], i < 2 ? 0.45 + 0.25 * i : 1, (i + 1) / M, 1]); }
      // two to five branches, forking off the upper two thirds and dying out downward and aside; a branch can fork again
      const nb = 2 + Math.floor(u(5) * 4);
      for (let b = 0; b < nb && segs.length < MAXSEG; b++) {
        const i0 = 2 + Math.floor(u(200 + b) * (M * 0.66 - 2)), side = u(210 + b) < 0.5 ? -1 : 1, len = 2 + Math.floor(u(220 + b) * 3);
        let q = fine[i0], dep = i0 / M;
        for (let j = 1; j <= len && segs.length < MAXSEG; j++) {
          const nq = [q[0] + side * (0.45 + 0.8 * u(230 + b * 10 + j)) * step, q[1] - (0.4 + 0.6 * u(250 + b * 10 + j)) * step];
          const p0 = ang(q), p1 = ang(nq); dep += 1 / M;
          segs.push([p0[0], p0[1], p1[0], p1[1], 0.6 * (1 - (j - 1) / (len + 0.5)), Math.min(1, dep), 0]);
          if (j === 1 && u(270 + b) < 0.35 && segs.length < MAXSEG) {   // a twig
            const tq = [q[0] - side * 0.4 * step, q[1] - 0.7 * step], t0 = ang(q), t1 = ang(tq);
            segs.push([t0[0], t0[1], t1[0], t1[1], 0.3, Math.min(1, dep), 0]);
          }
          q = nq;
        }
      }
    } else if (u(6) < 0.4) {
      // a cloud flash that shows: a faint channel crawling along the cloud base, wandering up and down a little and
      // forking as it goes [PROPOSED: two in five]
      // (drawn straight from bearing and height, not through the ground strike's narrowing)
      const at = (x, hh) => [az + Math.atan2(x, d), Math.atan2(hh, Math.hypot(d, x))];
      let x = 0, hh = CLOUD * 1.05; const side = u(7) < 0.5 ? -1 : 1, st = 0.09;
      for (let j = 0; j < 14; j++) {
        const nx = x + side * (0.3 + 1.1 * u(400 + j)) * st, nh = clamp(hh + (u(420 + j) - 0.5) * (u(430 + j) < 0.3 ? 0.2 : 0.07), CLOUD * 0.9, CLOUD * 1.3);
        const p0 = at(x, hh), p1 = at(nx, nh); segs.push([p0[0], p0[1], p1[0], p1[1], 0.5, j / 14, 1]);
        if (u(440 + j) < 0.22 && segs.length < MAXSEG - 2) {   // a fork, out and down, two legs
          let fx = x, fh = hh, f0 = p0;
          for (let k = 0; k < 2; k++) {
            fx += side * (0.4 + 0.6 * u(460 + j * 3 + k)) * st * (u(470 + j) < 0.5 ? 1 : -0.6); fh -= 0.03 + 0.05 * u(480 + j * 3 + k);
            const q1 = at(fx, fh); segs.push([f0[0], f0[1], q1[0], q1[1], 0.3 - k * 0.1, j / 14, 0]); f0 = q1;
          }
        }
        x = nx; hh = nh;
      }
    }
    const main = segs.filter((sg) => sg[6]).length;
    // the flash: a close strike lights the world; a far one only the cloud; a cloud flash less
    const B = clamp(1.15 - d * 0.17, 0.32, 1) * (kind === 'ic' ? 0.55 : 1);
    // a close channel is drawn wider (it is: a few metres of glowing air a few hundred metres off)
    const wide = kind === 'cg' ? clamp(0.9 / d, 1, 2.2) : 1;   // (1 beyond 900 m)
    // the thunder comes from the nearest part of the channel; a cloud flash's from up in the cloud, 2.5 km
    const far = kind === 'ic' ? Math.hypot(d, 2.5) : d;
    return { n, kind, d, far, az, close: kind === 'cg' && d < CLOSE, strokes, cc, segs, main, B, wide, t0: 0, top: Math.atan2(CLOUD, d) };
  }

  // ---------------------------------------------------------------- the clock and the light
  let clock = 0, cur = null, last = null, after = null;
  const S = { strikes: 0, held: 0, fromHost: 0, sentHost: 0, ground: 0, cloud: 0, thunders: 0, recorded: 0, synth: 0, cracks: 0, booms: 0, drawn: 0, drawn3d: 0, shakes: 0, hushes: 0, last: null, log: [] };
  const LEADER = 0.1;       // s, the stepped leader's way down
  const endOf = (b) => b.strokes[b.strokes.length - 1][0] + (b.cc ? 0.25 : 0);
  function tick(dt) {
    clock += Math.max(0, +dt || 0);
    if (cur && clock - cur.t0 > endOf(cur) + 0.6) cur = null;
    if (after && clock - after.t0 > endOf(after) + 1.6) after = null;   // (the afterimage fades over 1.5 s after its last stroke)
  }
  // the strokes' light at age a (s): each stroke a fast flash, the channel faintly lit between, a continuing current held
  function strokeLight(b, a) {
    if (a < b.strokes[0][0]) return 0;   // (before the first stroke: only the leader, drawn on its own)
    let v = 0;
    for (const [t, k] of b.strokes) if (a >= t) v = Math.max(v, k * Math.exp(-(a - t) / (b.kind === 'ic' ? 0.07 : 0.045)));
    const end = b.strokes[b.strokes.length - 1][0];
    if (b.cc && a >= end && a < end + 0.25) v = Math.max(v, 0.38 * (1 - (a - end) / 0.25 * 0.4));
    return Math.max(v, a < end + 0.25 ? 0.18 * Math.exp(-Math.max(0, a - end) / 0.12) : 0);
  }
  // the leader's way down at age a: 0..1 (1 once the return stroke has lit it all)
  const leaderAt = (b, a) => (b.kind !== 'cg' ? 1 : clamp(a / LEADER, 0, 1));
  // the sky's flash now (0..1), or null when the switch is off (js/weather.js keeps its own then)
  function flash() {
    if (!on()) return null;
    if (!cur) return 0;
    const a = clock - cur.t0;
    const lead = cur.kind === 'cg' && a < LEADER ? 0.06 * (0.5 + 0.5 * Math.sin(a * 220)) : 0;   // the leader's faint flicker
    return clamp(cur.B * Math.max(lead, strokeLight(cur, a)), 0, 1);
  }
  // how bright the channel is drawn now (0..1)
  function channel() {
    if (!cur || !on()) return 0;
    const a = clock - cur.t0;
    if (noFlash()) return a < 0.5 ? 0.42 : a < 0.8 ? 0.42 * (0.8 - a) / 0.3 : 0;   // faint and steady, no strokes
    if (cur.kind === 'cg' && a < LEADER) return 0.16;
    return clamp(strokeLight(cur, a) * 1.15, 0, 1);
  }
  // each segment's weight now: the leader shows only what it has reached, faintly; the first stroke lights the branches,
  // the later ones the main channel alone; no flashes: the channel steady
  function segWeight(b, sg, a) {
    if (noFlash()) return sg[4];
    if (b.kind === 'cg' && a < LEADER) return sg[5] <= leaderAt(b, a) + 1e-6 ? sg[4] * (sg[6] ? 1 : 0.8) : 0;
    if (sg[6]) return sg[4];
    const second = b.strokes.length > 1 ? b.strokes[1][0] : 9;
    return a < second ? sg[4] : sg[4] * 0.12;
  }
  // the eye's afterimage of a close, bright channel: a faint violet-green line held a second and a half [PROPOSED]
  function afterimage() {
    if (!after || !on() || noFlash() || (typeof GFX !== 'undefined' && GFX.reduceMotion)) return 0;
    const a = clock - after.t0 - endOf(after);
    return a < 0 ? 0 : clamp(0.22 * (1 - a / 1.5), 0, 0.22);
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
  // (Phase 212) the closer, the louder: sound spreads, about 6 dB quieter each time the distance doubles (here a little
  // less, 4.8 dB, for the roll of a long channel), from 1.4 at 300 m to 0.15 at 5 km, and the air takes the highs first.
  // The owner, 22 Dec: "The closer the thunder is the louder it is."
  const loudAt = (km) => clamp(Math.pow(0.45 / km, 0.8), 0.09, 1.4);
  // the bass under the boom ("Add bass to the boom"): a shelf under 120 Hz, more the closer; a sub-bass rumble of noise
  // under 70 Hz shaped like the thunder; for a strike within 2 km a falling thump; all through a gentle saturation, so a
  // phone's small speaker, which cannot play 40 Hz, hears its harmonics as bass [PROPOSED: the amounts]
  const bassDb = (km) => clamp(11 - km * 1.3, 5, 11);
  let comp = null, curve = null;
  function bus(ctx) {
    // one limiter for all thunder, so a close strike is loud without clipping
    if (comp && comp.context === ctx) return comp;
    comp = ctx.createDynamicsCompressor();
    // a limiter more than a compressor: high threshold and ratio, so its automatic make-up gain stays near 1 dB and the
    // distance's 19.5 dB between near and far come through
    comp.threshold.value = -2; comp.knee.value = 2; comp.ratio.value = 20; comp.attack.value = 0.002; comp.release.value = 0.25;
    // and a soft ceiling after it: untouched below 0.7, rounded to at most about 0.92, so the crack's first edge never clips
    const lim = ctx.createWaveShaper(), c = new Float32Array(2048);
    for (let i = 0; i < 2048; i++) { const x = i / 1023.5 - 1, ax = Math.abs(x); c[i] = Math.sign(x) * (ax < 0.7 ? ax : 0.7 + 0.27 * Math.tanh((ax - 0.7) / 0.27)); }
    lim.curve = c; comp.connect(lim); lim.connect(Audio_.sfxBus); return comp;
  }
  function sat(ctx) {
    if (!curve) { curve = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 511.5 - 1; curve[i] = Math.tanh(2.2 * x) / Math.tanh(2.2); } }
    const w = ctx.createWaveShaper(); w.curve = curve; w.oversample = '2x'; return w;
  }
  let subBuf = null;
  function subNoise(ctx) {
    if (subBuf && subBuf.sampleRate === ctx.sampleRate) return subBuf;
    const n = Math.floor(ctx.sampleRate * 4), b = ctx.createBuffer(1, n, ctx.sampleRate), x = b.getChannelData(0);
    let br = 0; for (let i = 0; i < n; i++) { br = (br + 0.02 * (rnd() * 2 - 1)) / 1.02; x[i] = br * 3.5; }   // brown noise
    return (subBuf = b);
  }
  // the low end: sub-bass rumble (all thunder) and a thump (within 2 km), into `out`
  function bass(ctx, b, out, k, len) {
    const t = ctx.currentTime, near = b.kind === 'cg' ? b.d : b.far;
    const s = ctx.createBufferSource(); s.buffer = subNoise(ctx); s.loop = true; s.playbackRate.value = 0.8 + rnd() * 0.3;
    const lp1 = ctx.createBiquadFilter(), lp2 = ctx.createBiquadFilter(); lp1.type = lp2.type = 'lowpass'; lp1.frequency.value = lp2.frequency.value = 70;
    const g = ctx.createGain(), att = near < 1 ? 0.04 : near < 2.5 ? 0.15 : 0.4, dec = clamp(len, 2, 9);
    const peak = 0.13 * k * clamp(1.3 - near * 0.12, 0.45, 1.2);   // (into the thunder's gain after the shelf, not the shelf again)
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + att); g.gain.exponentialRampToValueAtTime(peak * 0.35, t + att + dec * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + att + dec);
    const sh = sat(ctx);
    s.connect(lp1); lp1.connect(lp2); lp2.connect(g); g.connect(sh); sh.connect(out);
    s.start(t); s.stop(t + att + dec + 0.1);
    s.onended = () => { try { sh.disconnect(); g.disconnect(); } catch (e) { /* gone */ } };
    if (b.kind === 'cg' && b.d < 2) {
      // the thump: a falling 58 to 30 Hz, the closer the harder
      const o = ctx.createOscillator(), og = ctx.createGain(), os = sat(ctx);
      o.frequency.setValueAtTime(58, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.6);
      const tp = 0.2 * k * clamp(1.4 - b.d * 0.5, 0.3, 1.25);
      og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(tp, t + 0.008); og.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      o.connect(og); og.connect(os); os.connect(out); o.start(t); o.stop(t + 1);
      o.onended = () => { try { os.disconnect(); og.disconnect(); } catch (e) { /* gone */ } };
      S.booms++;
    }
  }
  // what the world does when a close strike's thunder arrives: the ground shakes a little underfoot, and the birds go quiet
  function react(b) {
    if (b.kind !== 'cg' || b.d >= 1.5) return;
    try { if (typeof AMBIENCE208 !== 'undefined' && AMBIENCE208.hushBirds) { AMBIENCE208.hushBirds(b.d < 0.8 ? 30 : 15); S.hushes++; } } catch (e) { warnOnce('hush', e); }
    try {
      if (!(typeof GFX !== 'undefined' && GFX.reduceMotion) && typeof FEEL !== 'undefined' && FEEL.state && !indoors()) {
        FEEL.state.shake = Math.max(FEEL.state.shake || 0, clamp(0.32 - b.d * 0.22, 0.05, 0.25)); S.shakes++;
      }
    } catch (e) { warnOnce('shake', e); }
  }
  function thunder(b) {
    const lvl = weatherLevel();
    if (!lvl || !audioOk()) return;
    const ctx = Audio_.ctx, inside = indoors(), km = b.far;
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(), ls = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = (9000 / (1 + km * 1.2)) * (inside ? 0.35 : 1); lp.Q.value = 0.5;
    ls.type = 'lowshelf'; ls.frequency.value = 120; ls.gain.value = bassDb(km);
    // as loud as Phase 208's recorded thunder near (level x 1.7), louder the closer (loudAt)
    const k = lvl * 1.7 * loudAt(km) * (inside ? 0.6 : 1) * (b.kind === 'ic' ? 0.75 : 1);
    g.gain.value = k;
    let tail = g; lp.connect(ls); ls.connect(g);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = panOf(b.az); g.connect(p); tail = p; }
    tail.connect(bus(ctx));
    const kind = b.kind === 'ic' ? (km < 3 ? 'mid' : 'far') : kindOf(b.d);
    const buf = pick(kind);
    S.thunders++;
    if (buf) {
      const s = ctx.createBufferSource(); s.buffer = buf;
      // far thunder rolls lower and longer
      s.playbackRate.value = (kind === 'near' ? 0.96 : kind === 'mid' ? 0.92 : 0.86) + rnd() * 0.08;
      s.connect(lp); s.start(); S.recorded++;
      if (b.close) { try { crack(ctx, lp, inside ? 0.4 : 1); } catch (e) { /* the boom alone */ } }   // (lp's gain already has the level)
      try { bass(ctx, b, g, inside ? 0.5 : 1, buf.duration / s.playbackRate.value); } catch (e) { warnOnce('bass', e); }
      s.onended = () => { try { tail.disconnect(); } catch (e) { /* gone */ } };
    } else {
      try { tail.disconnect(); } catch (e) { /* gone */ }
      try { if (typeof SPATIAL !== 'undefined' && SPATIAL.rumble) { SPATIAL.rumble(Math.min(4, km * 0.8), lvl); S.synth++; } } catch (e) { warnOnce('rumble', e); }
      fetchAll();
    }
    S.last = { n: b.n, kind: b.kind, d: b.d, km, take: kind, recorded: !!buf, gain: k, bassDb: bassDb(km) };
  }

  // a stroke of the storm: answers true when the thunder is this module's (js/weather.js schedules none of its own then)
  // (Phase 213) co-op: the host's flashes are the guest's. A joined guest makes none of its own (its weather's strokes
  // are held), and strikes each flash the host sends, by its number, so the same bolt falls at the same moment, as far
  // off and in the same direction, with the same thunder (panned as the guest faces).
  function hosting() { try { return typeof SYNC19 !== 'undefined' && SYNC19.isHost() && SYNC19.active(); } catch (e) { return false; } }
  function guesting() { try { return typeof SYNC19 !== 'undefined' && SYNC19.isGuest() && SYNC19.active(); } catch (e) { return false; } }
  const sent = [], seen = new Set();
  function strike(n, opt) {
    const fromHost = !!(opt && opt.host);
    if (guesting() && !fromHost) { S.held++; return true; }   // the host's flash will come; none of the weather's own
    let b;
    try { b = make(n); } catch (e) { warnOnce('make', e); return false; }
    const ago = fromHost ? clamp(+opt.ago || 0, 0, 2.5) : 0;
    b.t0 = clock - ago; cur = b; last = b; S.strikes++; if (b.kind === 'cg') S.ground++; else S.cloud++;
    if (fromHost) { S.fromHost++; try { if (typeof Weather !== 'undefined' && Weather.boltNow) Weather.boltNow(); } catch (e) { /* the bolt alone */ } }
    if (hosting()) { sent.push([n, clock]); while (sent.length > 8) sent.shift(); }
    if (b.kind === 'cg' && b.d < 1.2) after = b;
    const delay = Math.max(0, b.far / 0.343 - ago);      // the speed of sound: about 3 s a kilometre
    S.log.push({ n, kind: b.kind, d: +b.d.toFixed(3), az: +b.az.toFixed(3), delay: +delay.toFixed(2), close: b.close, take: b.kind === 'ic' ? (b.far < 3 ? 'mid' : 'far') : kindOf(b.d), B: +b.B.toFixed(3) });
    if (S.log.length > 24) S.log.shift();
    // the world reacts when the thunder arrives, heard or not (muted, Weather sound Off): on the same map, not paused
    const map0 = typeof G !== 'undefined' ? G.mapId : null;
    if (b.kind === 'cg' && b.d < 1.5) setTimeout(() => { try { if (typeof G !== 'undefined' && G.mapId === map0 && G.state === 'play') react(b); } catch (e) { warnOnce('react', e); } }, delay * 1000);
    // Weather sound Off leaves the thunder to the original, as it leaves the rain (js/spatial-audio.js); a guest's
    // original thunder is sent from here, since its weather made no stroke
    if (!weatherLevel()) {
      if (fromHost) setTimeout(() => { try { if (audioOk()) Audio_.sfx.thunder(); } catch (e) { /* none */ } }, Math.max(0, 500 + 1100 * h(n, 77) - ago * 1000));
      return false;
    }
    if (audioOk() && bufs.size < Object.values(CL).flat().length) fetchAll();
    setTimeout(() => { try { thunder(b); } catch (e) { warnOnce('thunder', e); } }, delay * 1000);
    return true;
  }
  // a stroke just happened (js/spatial-audio.js leaves its own thunder to this module then)
  const live = () => !!cur || (last && clock - last.t0 < 2);

  // ---------------------------------------------------------------- the classic view
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const SIDE = [[-1, 0], [1, 0]], HALO = [[-1, 0], [1, 0]], HALO_W = [[-2, 0], [2, 0], [0, -1], [0, 1]];
  // the bolt drawn now: the live one, or the eye's afterimage of the last close one; and its segments' weights now
  function drawn() {
    if (cur) { const a = clock - cur.t0, L = channel(); if (L > 0.01) return { b: cur, L, w: (sg) => segWeight(cur, sg, a), after: false }; }
    const ai = afterimage();
    if (after && ai > 0.005) return { b: after, L: ai, w: (sg) => (sg[6] ? sg[4] : 0), after: true };
    return null;
  }
  // the cloud lit round the bolt's top, the brighter the closer, as a flash lights its own cloud first
  function cloudGlow() { if (!cur || !on() || noFlash()) return 0; return clamp(flash() * (cur.kind === 'ic' ? 1.1 : 0.7), 0, 1); }
  function drawClassic(F) {
    if (F) S.wx = F.wx ? F.wx.flash : null;   // what the renderer was given (for tests)
    const D = drawn();
    if (!F || !F.outdoor || !D) { S.drawn = 0; return; }
    const { fb, mbuf, w, h, S: P, horizon } = F;
    const yEnd = Math.min(horizon, h); if (yEnd <= 0) return;
    const pl = Math.hypot(F.planeX, F.planeY);
    const proj = (az, el) => { const cA = Math.cos(az), sA = Math.sin(az), fwd = cA * F.dirX + sA * F.dirY; if (fwd < 0.15) return null; const camX = (-cA * F.dirY + sA * F.dirX) / (fwd * pl); return [(camX + 1) * 0.5 * w, horizon - Math.tan(el) * FX * P]; };   // the sky's own mapping (js/deepsky113.js): a row is an elevation
    let n = 0, tr = 0.86, tg = 0.9, tb = 1;
    const put = (xx, yy, v) => {
      if (xx < 0 || xx >= w || yy < 0 || yy >= yEnd) return;
      const o = yy * w + xx; if (mbuf[o] !== 1) return;
      const bt = (BAY[((((yy / P) | 0) & 3) << 2) | (((xx / P) | 0) & 3)] + 0.5) / 16, q = Math.floor(v / 8 + bt) * 8; if (q <= 0) return;
      const px = fb[o], R = (px & 255) + q * tr, Gc = ((px >> 8) & 255) + q * tg, B = ((px >> 16) & 255) + q * tb;
      fb[o] = (255 << 24) | ((B > 255 ? 255 : B | 0) << 16) | ((Gc > 255 ? 255 : Gc | 0) << 8) | (R > 255 ? 255 : R | 0); n++;
    };
    // (the cloud lit round the top is the 3D view's alone: in the classic view's coarse steps of light it showed as a disc)
    const { b, L } = D;
    // the afterimage: violet-green, as the eye keeps a bright line [PROPOSED]
    if (D.after) { tr = 0.78; tg = 0.95; tb = 0.82; } else { tr = 0.86; tg = 0.9; tb = 1; }
    // a channel within 900 m (wide > 1) has its core a pixel wider each side, the closer the brighter; its halo two out
    const wideK = b.wide > 1 && !D.after ? Math.min(0.85, 0.4 + 0.45 * (b.wide - 1) / 1.2) : 0;
    const halo = (b.wide > 1 ? HALO_W : HALO).map(([ox, oy]) => [ox * P, oy * P]);
    for (const sg of b.segs) {
      const wgt = D.w(sg); if (wgt <= 0.01) continue;
      const [a0, e0, a1, e1] = sg;
      const p0 = proj(a0, e0), p1 = proj(a1, e1); if (!p0 || !p1) continue;
      const steps = Math.max(2, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / P * 1.5));
      const core = 255 * L * wgt, glow = 70 * L * wgt;
      for (let k = 0; k <= steps; k++) {
        const f = k / steps, x0 = Math.floor((p0[0] + (p1[0] - p0[0]) * f) / P) * P, y0 = Math.floor((p0[1] + (p1[1] - p0[1]) * f) / P) * P;
        for (let dy = 0; dy < P; dy++) for (let dx = 0; dx < P; dx++) put(x0 + dx, y0 + dy, core);
        if (wideK > 0) for (const [ox, oy] of SIDE) for (let dy = 0; dy < P; dy++) for (let dx = 0; dx < P; dx++) put(x0 + ox * P + dx, y0 + oy * P + dy, core * wideK);
        if (wgt > 0.5 && !D.after) for (const [ox, oy] of halo) for (let dy = 0; dy < P; dy++) for (let dx = 0; dx < P; dx++) put(x0 + ox + dx, y0 + oy + dy, glow);
      }
    }
    S.drawn = n;
  }
  try { if (typeof Engine !== 'undefined' && Engine.addSkyHook) Engine.addSkyHook((F) => { try { drawClassic(F); } catch (e) { warnOnce('classic', e); } }, 18); } catch (e) { warnOnce('hook', e); }

  // ---------------------------------------------------------------- the 3D view (js/light21.js's sky shader)
  const segBuf = new Float32Array(MAXSEG * 4), wBuf = new Float32Array(MAXSEG);
  // null: nothing to draw. Else { seg: Float32Array (bearing from the bolt's own, tan(elevation), x2) x 48, w: weights,
  // n: segments, a: light, wide, az: the bolt's bearing, box: [bearing half-width, lowest and highest tan(elevation)] with
  // the halo's margin }. The sky's own mapping, as the classic view draws it: a radian of bearing and a unit of
  // tan(elevation) are each FX pixels.
  const wrap = (v) => ((v + Math.PI) % TAU + TAU) % TAU - Math.PI;
  function skyGL(F) {
    const D = drawn(), cg = cloudGlow();
    if ((!D && cg <= 0.01) || (F && F.map && !F.map.outdoor)) return null;
    const b = D ? D.b : cur, M = 40 / FX;   // the halo fades out within about 40 pixels
    const nseg = D ? Math.min(MAXSEG, b.segs.length) : 0;
    let hw = 0, lo = 99, hi = -99;
    for (let i = 0; i < MAXSEG; i++) {
      const s = b.segs[i];
      if (i < nseg) {
        const x0 = wrap(s[0] - b.az), x1 = wrap(s[2] - b.az), y0 = Math.tan(s[1]), y1 = Math.tan(s[3]);
        segBuf[i * 4] = x0; segBuf[i * 4 + 1] = y0; segBuf[i * 4 + 2] = x1; segBuf[i * 4 + 3] = y1; wBuf[i] = D.w(s);
        hw = Math.max(hw, Math.abs(x0), Math.abs(x1)); lo = Math.min(lo, y0, y1); hi = Math.max(hi, y0, y1);
      } else { segBuf.fill(0, i * 4, i * 4 + 4); wBuf[i] = 0; }
    }
    if (!nseg) { lo = hi = Math.tan(b.top); }
    S.drawn3d++;
    return { seg: segBuf, w: wBuf, n: nseg, a: D ? D.L : 0, wide: D && !D.after ? b.wide : 1, az: b.az, box: [hw + M, lo - M, hi + M], glow: cg, top: Math.tan(b.top), after: !!(D && D.after) };
  }

  // for tests and pictures: strike now with a given number, at a given age
  function force(n, age) { strike(n, guesting() ? { host: true } : undefined); if (age) { cur.t0 = clock - age; if (after === cur) after.t0 = cur.t0; } return cur; }
  function bolt() { return cur; }
  // the snapshot's share (js/sync19.js SYNC19.extend): the host's flashes of the last 2.5 s, [number, ms ago]; the
  // guest strikes each it has not seen. Snapshots come 15 a second; the age carried makes up the wait for the next
  // one, so the guest's strokes and thunder trail the host's only by the network's delay.
  try {
    if (typeof SYNC19 !== 'undefined' && SYNC19.extend) {
      // a new session starts its count afresh (the host's numbers restart when it reloads)
      if (SYNC19.on) SYNC19.on('join', () => { seen.clear(); sent.length = 0; });
      // the host's flashes stay on the map they fell on: a new map shares none of the last one's
      if (SYNC19.on) SYNC19.on('map', (e) => { if (e && e.side === 'host') sent.length = 0; });
      SYNC19.extend('storm', {
        host: () => { const l = sent.filter((x) => clock - x[1] < 2.5).map((x) => [x[0], Math.round((clock - x[1]) * 1000)]); if (l.length) S.sentHost++; return l.length ? l : undefined; },
        guest: (d) => {
          if (!Array.isArray(d)) return;
          for (const x of d.slice(0, 8)) {
            if (!Array.isArray(x) || !Number.isFinite(x[0]) || !Number.isFinite(x[1])) continue;
            const n = x[0] | 0; if (seen.has(n)) continue;
            seen.add(n); if (seen.size > 64) seen.delete(seen.values().next().value);
            strike(n, { host: true, ago: x[1] / 1000 });
          }
        },
      });
    }
  } catch (e) { warnOnce('sync', e); }
  // fetch the thunder before the first storm needs it
  function warm() { if (audioOk()) { fetchAll(); try { subNoise(Audio_.ctx); } catch (e) { /* made at the first thunder */ } } }
  return { FLAG, on, make, strike, tick, hosting, guesting, flash, channel, skyGL, live, bolt, force, kindOf, panOf, warm, loudAt, bassDb, segWeight, afterimage, cloudGlow, LEADER, CLIPS: CL, stats: () => Object.assign({}, S, { buffers: bufs.size }), reseed: (k) => { rs = (k >>> 0) || 1; } };
})();
if (typeof window !== 'undefined') window.THUNDER210 = THUNDER210;
