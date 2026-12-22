// ============================================================
//  foley209 — Phase 209: the harbour's gulls and water, and the falls and lines of the rigging, recorded.
//  FOLEY209.play(group, { at, dest, gain }) plays one take of a group (js/foley209-clips.js, sfx/foley/) and answers
//  true; it answers false (and fetches the group for next time) while the group is not decoded, and its caller then
//  makes its synth sound as before. The takes are decoded at 24 kHz, a group at a time, when first asked for.
//  `at` places it (SPATIAL.mix: distance, walls, pan) from where you stand; `dest` is the caller's own bus (the
//  harbour's, which falls silent when the harbour counts), else the effects bus. Never the same take twice running.
//  Its own random stream: no Math.random, nothing from the game's numbers.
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
  const GAIN = { gull: 0.061, lap: 0.047, chain_snap: 0.169, iron_crash: 0.814, timber_groan: 0.19, timber_fall: 0.812, line: 0.287, thud: 0.336, splash: 0.267, chain_creak: 0.161, timber_tick: 0.205 };
  const WANDER = { gull: 0.08, lap: 0.06, splash: 0.05, thud: 0.05, timber_tick: 0.04, chain_creak: 0.04 };
  let seed = 0xf01e209 >>> 0;
  const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
  const bufs = new Map(), busy = new Set(), last = {};
  const S = { played: 0, decoded: 0, failed: 0 };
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
      if (bufs.has(p)) continue;
      try {
        const r = await fetch(p); if (!r.ok) throw new Error(r.status); const ab = await r.arrayBuffer();
        let b; try { b = await decode(decoder(), ab.slice(0)); } catch (e) { b = await decode(Audio_.ctx, ab); slow = false; }
        bufs.set(p, b); S.decoded++;
      } catch (e) { failed++; S.failed++; }
    }
    setTimeout(() => busy.delete(g), failed ? 15000 : 0);
  }
  const ready = (g) => !!(CL[g] && CL[g].length && CL[g].every((p) => bufs.has(p)));
  function play(g, o) {
    o = o || {};
    if (!ok() || !CL[g]) return false;
    if (!ready(g)) { fetchGroup(g); return false; }
    const ctx = Audio_.ctx, list = CL[g];
    let i = Math.floor(rnd() * list.length);
    if (list.length > 1 && list[i] === last[g]) i = (i + 1 + Math.floor(rnd() * (list.length - 1))) % list.length;
    last[g] = list[i];
    let gain = (GAIN[g] || 0.3) * (o.gain == null ? 1 : o.gain) * (0.92 + rnd() * 0.16), pan = 0, cut = 18000;
    if (o.at && typeof SPATIAL !== 'undefined' && SPATIAL.mix && typeof Engine !== 'undefined' && Engine.cam) {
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
      tail.connect(g1); g1.connect(o.dest || Audio_.sfxBus);
      src.onended = () => { try { g1.disconnect(); } catch (e) { /* gone */ } };
      src.start(); S.played++;
      return true;
    } catch (e) { return false; }
  }
  // fetch a place's groups before they are wanted (the harbour's gulls and water as you arrive)
  function warm(groups) { if (!ok()) return; for (const g of groups) if (!ready(g)) fetchGroup(g); }
  return { CLIPS: CL, GAIN, play, ready, warm, stats: () => Object.assign({}, S, { buffers: bufs.size }), reseed: (n) => { seed = (n >>> 0) || 1; } };
})();
if (typeof window !== 'undefined') window.FOLEY209 = FOLEY209;
