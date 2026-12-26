// ============================================================
//  foley209 — Phase 209: the harbour's gulls and water, and the falls and lines of the rigging, recorded.
//  FOLEY209.play(group, { at, dest, gain }) plays one take of a group (js/foley209-clips.js, sfx/foley/) and answers
//  true; it answers false (and fetches the group for next time) while the group is not decoded, and its caller then
//  makes its synth sound as before. The takes are decoded at 24 kHz, a group at a time, when first asked for.
//  `at` places it (SPATIAL.mix: distance, walls, pan) from where you stand, unless Positional sound is Off; `dest` is
//  the caller's own bus (the harbour's), else the effects bus. Never the same take twice running. A group plays once one
//  take is decoded, from the takes that are; a take that fails is tried three times in all, then left (the synth stands).
//  At most eight takes sound at once. Its own random stream: no Math.random, nothing from the game's numbers.
//  In the Reach "everything rings. Axes on timber produce bell-tones" (Vol II l.18): timber struck, falling or ticking
//  there carries a faint bell-tone on the Reach's note (174 Hz) under the recording [PROPOSED: how it rings].
//  Callers: js/cantabile17.js (the gulls, water against the Mole), js/rigging12.js (chains, iron, timber, the line, a
//  landing, a splash, a chain's creak and timber ticking).
// ============================================================
'use strict';

const FOLEY209 = (() => {
  const CL = (typeof FOLEY209_CLIPS !== 'undefined' && FOLEY209_CLIPS) || {};
  // each group's level, as a gain on its takes (levelled to -18 to -26 dBFS RMS by the build): the loudest 100 ms of the
  // synth sound it replaces against the takes' median, with tools/sound209/levels.js (the record has the table). Two
  // exceptions [PROPOSED]: the synth gull peaked at -53 dB on the effects bus, barely there, so the recorded gulls sit
  // where the Reach's bird calls sit (about -41 dB on the bus); the lap, which had no synth, 6 dB under a gull.
  const GAIN = { gull: 0.061, lap: 0.047, chain_snap: 0.169, iron_crash: 0.814, timber_groan: 0.19, timber_fall: 0.812, line: 0.398, thud: 0.336, splash: 0.267, chain_creak: 0.161, timber_tick: 0.205,
    // (Phase 211) the forge, at arm's length: the anvil's loudest 100 ms at -20 dB on the bus, the quench -24, the whetstone
    // -26, the pour -28, the bellows and the bubbling -29 [PROPOSED]; the rope (line) at the old twang's -31.7
    anvil: 0.526, quench: 0.53, bellows: 0.365, whet: 0.577, brew: 0.407, pour: 0.661 };
  const WANDER = { gull: 0.08, lap: 0.06, splash: 0.05, thud: 0.05, timber_tick: 0.04, chain_creak: 0.04, anvil: 0.02, quench: 0.05, bellows: 0.06, brew: 0.05, pour: 0.04, whet: 0.04 };
  let seed = 0xf01e209 >>> 0;
  const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
  const bufs = new Map(), busy = new Set(), last = {}, tries = new Map();
  const S = { played: 0, decoded: 0, failed: 0, dropped: 0, rung: 0, lastDur: 0 };
  const TRIES = 3, MAXLIVE = 8; let live = 0;
  const ok = () => typeof Audio_ !== 'undefined' && !!Audio_.ctx && !!Audio_.sfxBus && !Audio_.muted;
  function decode(ctx, ab) { return new Promise((res, rej) => { try { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }); }
  let slow = null;
  function decoder() {
    if (slow === false) return Audio_.ctx;
    try { const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!slow) slow = new OAC(1, 1, 24000); return slow; } catch (e) { slow = false; return Audio_.ctx; }
  }
  async function fetchGroup(g) {
    if (busy.has(g)) return; busy.add(g);
    let failed = 0;
    for (const p of CL[g] || []) {
      if (bufs.has(p) || (tries.get(p) || 0) >= TRIES) continue;
      tries.set(p, (tries.get(p) || 0) + 1);
      try {
        const r = await fetch(p); if (!r.ok) throw new Error(r.status); const ab = await r.arrayBuffer();
        // the 24 kHz decoder is given up only if the live context decodes what it could not (not for a corrupt file)
        let b; try { b = await decode(decoder(), ab.slice(0)); } catch (e) { b = await decode(Audio_.ctx, ab); if (slow) slow = false; }
        bufs.set(p, b); S.decoded++;
      } catch (e) { failed++; S.failed++; }
    }
    setTimeout(() => busy.delete(g), failed ? 15000 : 0);
  }
  const has = (g) => !!(CL[g] && CL[g].some((p) => bufs.has(p)));
  // nothing left to fetch: every take decoded or given up
  const settled = (g) => !CL[g] || CL[g].every((p) => bufs.has(p) || (tries.get(p) || 0) >= TRIES);
  const ready = (g) => has(g) && !busy.has(g);
  const RINGS = { timber_groan: 0.5, timber_fall: 0.7, timber_tick: 0.25 };
  function reach() { try { return typeof WEATHER183 !== 'undefined' && WEATHER183.regionOf(G.mapId) === 'reach'; } catch (e) { return false; } }
  function ring(ctx, k, gain, pan, out) {
    const t = ctx.currentTime, mul = [2, 3, 4][Math.floor(rnd() * 3)];
    for (const [f, a, d] of [[174 * mul, 1, 1.6], [174 * mul * 2.76, 0.35, 0.8]]) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f;
      const peak = Math.max(0.0002, 0.1 * k * a * gain);   // (Phase 211: twice as loud, the owner's "make it louder")
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      o.connect(g); let tail = g;
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); tail = p; }
      tail.connect(out); o.start(t); o.stop(t + d + 0.05);
      o.onended = () => { try { tail.disconnect(); g.disconnect(); } catch (e) { /* gone */ } };
    }
    S.rung++;
  }
  function play(g, o) {
    S.lastDur = 0;   // (Phase 211) set again only when a take starts
    o = o || {};
    if (!ok() || !CL[g]) return false;
    if (!has(g)) { if (!settled(g)) fetchGroup(g); return false; }
    if (live >= MAXLIVE) { S.dropped++; return true; }   // enough is sounding: neither the take nor the synth
    const ctx = Audio_.ctx, list = CL[g].filter((p) => bufs.has(p));
    let i = Math.floor(rnd() * list.length);
    if (list.length > 1 && list[i] === last[g]) i = (i + 1 + Math.floor(rnd() * (list.length - 1))) % list.length;
    last[g] = list[i];
    let gain = (GAIN[g] || 0.3) * (o.gain == null ? 1 : o.gain) * (0.92 + rnd() * 0.16), pan = 0, cut = 18000;
    const positional = !(typeof SPATIAL !== 'undefined' && SPATIAL.settings && SPATIAL.settings.positional === false);
    if (o.at && positional && typeof SPATIAL !== 'undefined' && SPATIAL.mix && typeof Engine !== 'undefined' && Engine.cam) {
      const L = { x: Engine.cam.x, y: Engine.cam.y, dir: Engine.cam.dir };
      let walls = 0; try { walls = SPATIAL.wallsBetween ? SPATIAL.wallsBetween(G.map, L.x, L.y, o.at.x, o.at.y) : 0; } catch (e) { walls = 0; }
      const mx = SPATIAL.mix(L, o.at, walls); gain *= mx.gain; pan = mx.pan; cut = mx.cutoff;
    }
    try {
      const src = ctx.createBufferSource(), g1 = ctx.createGain(), lp = ctx.createBiquadFilter();
      src.buffer = bufs.get(list[i]);
      const w = WANDER[g] || 0.03; src.playbackRate.value = 1 + (rnd() * 2 - 1) * w;
      lp.type = 'lowpass'; lp.frequency.value = cut; g1.gain.value = gain;
      src.connect(lp); let tail = lp;
      if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; lp.connect(p); tail = p; }
      const out = o.dest || Audio_.sfxBus;
      tail.connect(g1); g1.connect(out);
      live++; src.onended = () => { live = Math.max(0, live - 1); try { g1.disconnect(); } catch (e) { /* gone */ } };
      src.start(); S.played++; S.lastDur = src.buffer.duration / src.playbackRate.value;
      if (RINGS[g] && reach()) { try { ring(ctx, RINGS[g], Math.min(1, gain / (GAIN[g] || 1)), pan, out); } catch (e) { /* the recording alone */ } }
      return true;
    } catch (e) { return false; }
  }
  // fetch a place's groups before they are wanted (the harbour's gulls and water as you arrive)
  function warm(groups) { if (!ok()) return; for (const g of groups) if (!settled(g) && !busy.has(g)) fetchGroup(g); }
  return { CLIPS: CL, GAIN, play, ready, settled, warm, lastDur: () => S.lastDur, stats: () => Object.assign({}, S, { buffers: bufs.size, live }), reseed: (n) => { seed = (n >>> 0) || 1; } };
})();
if (typeof window !== 'undefined') window.FOLEY209 = FOLEY209;
