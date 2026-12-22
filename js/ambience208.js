// ============================================================
//  ambience208 — Phase 208: the background sounds, recorded.
//  What runs under a place: the wind and the rain (driven by the weather, js/spatial-audio.js, which keeps its
//  levels and filters and hands the sound to these recordings), a river from the nearest running water, a fire from
//  each hearth, campfire and brazier near you, birds by the hour, crickets on a Harvestmonth night, the drip and
//  the still air under stone, and the Rust Coast's surf (driven by js/cantabile17.js the same way).
//
//  The books decide where (lore brief in `story/Game Layer/Phase 208 - The background sounds (record).md`):
//   * "Birdsong here is in tune" (Vol II l.18, the Reach, 174 Hz): in the Reach bird calls are retuned onto the realm's
//     note, a pentatonic on 174 Hz (the owner, 22 Dec: "the pitch sounds fine"). Only some: "only some will call",
//     so a fixed few of the calls, and of Phase 207's hedge chirps, sing in tune: a half at first, and one in four since
//     the owner's "fewer bird calls in tune" (22 Dec, Phase 211) [PROPOSED: a quarter].
//   * The Spectral Woods: "the loops ... Under it, water dripping into reflecting pools. No birds." (Vol II l.349, the
//     realm's palette). The manuscript, which beats the bibles, sends "every bird in the Spectral Woods going up out of
//     the willows at once" (Book One, ch. 21): so [PROPOSED] no birdsong in Whisper-Grove's streets, courts and houses,
//     the drip instead, and birds in the forest round it (the Deep Woods). The owner's to rule.
//   * Birds go still before the hounds (Vol VIII l.1924, itself [PROPOSED]): a hound hunting within 20 cells, or any
//     within 8 [PROPOSED]; and after a bell [PROPOSED: any bell; the book's are the iron-oaks: "in the silence after
//     it, every bird in the square stopped too", Book One, ch. 4].
//   * Oakhaven by night is the hush-lamps' "soft high breathing, like a field of crickets" (Book One, ch. 1): the
//     towns of the Reach get no crickets of their own; the lamps' whistle stays the synth it is (a lore sound).
//   * The Rift's wind "carries nothing and makes no sound of its own" (Vol VI l.109, Null-Watch's palette): no wind bed.
//   * The Dawning Heights: "Sound dies fast at four thousand meters" (Vol II l.77): no birds and no crickets there.
//  Lore sounds stay synthesized (Phase 138): bells, Songs, the drone, the hush-lamps, the reef.
//
//  How a bed plays: its takes are chained end to end, each fading into the next over 0.6 s (equal power), so no
//  MP3 padding is ever a seam. A bed far from you, or silent, is stopped and its buffers dropped after a while: a
//  phone keeps only what the place needs decoded. No Math.random, nothing from the game's numbers: its own stream.
//  Every voice goes to Audio_.sfxBus, so the mute, the muffles (the Hush's rooms), the ducks and the master apply.
// ============================================================
'use strict';

const AMBIENCE208 = (() => {
  const CL = (typeof AMBIENCE208_CLIPS !== 'undefined' && AMBIENCE208_CLIPS) || { beds: {}, calls: [], tuned: {} };
  let seed = 0x5eed208 >>> 0;
  const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const XF = 0.6;                       // seconds of crossfade between a bed's takes
  // how loud each bed plays, as a gain on its takes (all cut to -22 to -28 dBFS RMS): measured against the master
  // with tools/sound208/levels.js (the record has the table). Driven beds (rain, wind, sea) multiply the driver's
  // own level, which was the synth's gain, by K so a recording sits where the synth sat.
  // K depends on the filter: white noise and a rain recording lose different amounts under a low-pass, so K is
  // measured at each cut its owner uses and read between them on a log scale.
  const KCUT = { rain: [[300, 1.09], [650, 2.12], [5200, 4.61]], wind: [[18000, 2.05]], sea: [[700, 3.89], [2400, 4.63]] };
  function K(name, cut) {
    const t = KCUT[name]; if (!t) return 1; if (t.length === 1 || cut <= t[0][0]) return t[0][1];
    for (let i = 1; i < t.length; i++) if (cut <= t[i][0]) { const [c0, k0] = t[i - 1], [c1, k1] = t[i], f = Math.log(cut / c0) / Math.log(c1 / c0); return k0 + (k1 - k0) * f; }
    return t[t.length - 1][1];
  }
  // placed beds at their source, RMS at the master: a river beside you -42 dB, a fire -45, crickets -52, a wood -50,
  // the drip -54, the air under stone -52 (a footstep on stone peaks at -44); a bird call's loudest 100 ms about -46
  const LEVEL = { river: 0.24, fire: 0.498, crickets: 0.091, woods: 0.133, drip: 0.362, deep: 0.099 };
  const CALL_GAIN = 0.106;
  // the Reach's scale: a pentatonic on the realm's note, 174 Hz [PROPOSED]
  const SCALE = (() => { const r = [1, 9 / 8, 5 / 4, 3 / 2, 5 / 3], o = []; for (let k = 2; k <= 6; k++) for (const x of r) o.push(174 * x * Math.pow(2, k)); return o; })();
  const S = { voices: 0, calls: 0, tuned: 0, decoded: 0, loading: 0, failed: 0, dropped: 0, ticks: 0, last: null };

  const bufs = new Map();               // path -> AudioBuffer
  const want = new Map();               // bed name -> last time (s) it was wanted
  const busy = new Set();               // beds being decoded
  const voices = new Map();             // id -> voice
  const ext = {};                       // driven beds: name -> { level, cut, at }
  let bus = null, busCtx = null, tickT = 0, nextCall = 0, birdsHushUntil = 0, lastMap = null;

  const ctxOk = () => typeof Audio_ !== 'undefined' && !!Audio_.ctx && !!Audio_.sfxBus;
  const now = () => Audio_.ctx.currentTime;
  const hour = () => { const t = (typeof G !== 'undefined' && Number(G.tod)) || 0; return (((t % 1) + 1) % 1) * 24; };
  function ensureBus() {
    const ctx = Audio_.ctx;
    if (bus && busCtx === ctx) return bus;
    bus = ctx.createGain(); bus.gain.value = 1; bus.connect(Audio_.sfxBus); busCtx = ctx; voices.clear();
    return bus;
  }

  // ---- decoding, a bed at a time -----------------------------------------------------------------------------
  function decode(ctx, ab) { return new Promise((res, rej) => { try { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }); }
  // decoded at 24 kHz, not the device's 48: half the memory on a phone, and the recordings hold little above 12 kHz
  // (their sources are 32 kHz). An offline context resamples properly; the live one is the fallback.
  let slow = null;
  function decoder() {
    if (slow === false) return Audio_.ctx;
    try { const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext; if (!slow) slow = new OAC(1, 1, 24000); return slow; } catch (e) { slow = false; return Audio_.ctx; }
  }
  async function fetchAll(name, paths) {
    if (busy.has(name)) return; busy.add(name); S.loading++;
    let failed = 0;
    try {
      for (const p of paths) {
        if (bufs.has(p)) continue;
        try {
          const r = await fetch(p); if (!r.ok) throw new Error(r.status); const ab = await r.arrayBuffer();
          let b; try { b = await decode(decoder(), ab.slice(0)); }
          catch (e) { b = await decode(Audio_.ctx, ab); slow = false; }   // the offline decoder is the broken one only if the live one manages
          bufs.set(p, b); S.decoded++;
        } catch (e) { failed++; S.failed++; }
      }
    } finally { S.loading--; setTimeout(() => busy.delete(name), failed ? 15000 : 0); }
  }
  const callPaths = () => CL.calls.map((c) => c.f);
  function ready(name) {
    const list = name === 'calls' ? callPaths() : (CL.beds[name] || []);
    return list.length > 0 && list.every((p) => bufs.has(p));
  }
  function need(name) {
    want.set(name, now());
    if (!ready(name)) fetchAll(name, name === 'calls' ? callPaths() : (CL.beds[name] || []));
    return ready(name);
  }
  function dropStale() {                 // free what no place near you has wanted for two minutes
    const t = now();
    for (const [name, at] of want) {
      if (t - at < 120) continue;
      for (const p of (name === 'calls' ? callPaths() : (CL.beds[name] || []))) if (bufs.delete(p)) S.dropped++;
      want.delete(name);
    }
  }

  // ---- a bed's voice: takes chained with a crossfade, through gain, low-pass and pan ------------------------
  function voice(id, name) {
    let v = voices.get(id); if (v) return v;
    const ctx = Audio_.ctx, out = ctx.createGain(), lp = ctx.createBiquadFilter();
    out.gain.value = 0.0001; lp.type = 'lowpass'; lp.frequency.value = 18000; lp.Q.value = 0.5;
    let tail = lp; const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) { lp.connect(pan); tail = pan; }
    tail.connect(out); out.connect(ensureBus());
    v = { id, name, out, lp, pan, nextAt: 0, take: Math.floor(rnd() * 8), srcs: [], starts: [], quietSince: null, level: 0 };
    voices.set(id, v); S.voices++;
    return v;
  }
  function pump(v) {
    const ctx = Audio_.ctx, t = ctx.currentTime, list = CL.beds[v.name] || [];
    if (!list.length || !list.every((p) => bufs.has(p))) return;
    if (v.nextAt < t) v.nextAt = t + 0.05;
    while (v.nextAt < t + 1.5) {
      const b = bufs.get(list[v.take++ % list.length]), dur = b.duration;
      if (!(dur > 0.3)) { v.nextAt = t + 1.5; break; }    // a broken take: never a curve on nothing
      const src = ctx.createBufferSource(), g = ctx.createGain(), at = v.nextAt, xf = Math.min(XF, dur / 3);
      src.buffer = b; g.gain.value = 0;
      // equal power: sin in, cos out
      const n = 16, up = new Float32Array(n), dn = new Float32Array(n);
      for (let i = 0; i < n; i++) { up[i] = Math.sin((i / (n - 1)) * Math.PI / 2); dn[i] = Math.cos((i / (n - 1)) * Math.PI / 2); }
      g.gain.setValueCurveAtTime(up, at, xf); g.gain.setValueCurveAtTime(dn, at + dur - xf, xf);
      src.connect(g).connect(v.lp); src.start(at); src.stop(at + dur + 0.02);
      src.onended = () => { try { g.disconnect(); } catch (e) { /* gone */ } };
      v.srcs.push(src); if (v.srcs.length > 4) v.srcs.shift();
      v.starts.push([at, dur]); if (v.starts.length > 4) v.starts.shift();   // (for the test: where each take began)
      v.nextAt = at + dur - xf;
    }
  }
  function setVoice(v, level, cut, pan) {
    const t = now();
    v.level = level;
    v.out.gain.setTargetAtTime(Math.max(0.0001, level), t, 0.6);
    v.lp.frequency.setTargetAtTime(clamp(cut || 18000, 200, 18000), t, 0.4);
    if (v.pan) v.pan.pan.setTargetAtTime(clamp(pan || 0, -0.75, 0.75), t, 0.25);
    if (level > 0.0002) { v.quietSince = null; pump(v); }
    else if (v.quietSince == null) v.quietSince = t;
  }
  function retire() {                    // a voice silent for 3 s stops for good
    const t = now();
    for (const [id, v] of voices) {
      if (v.quietSince == null || t - v.quietSince < 3) { if (v.level > 0.0002) pump(v); continue; }
      for (const s of v.srcs) { try { s.stop(); } catch (e) { /* already */ } }
      try { v.out.disconnect(); } catch (e) { /* gone */ }
      voices.delete(id);
    }
  }

  // ---- the place: what it holds, worked out once per map -------------------------------------------------------
  const CITY = /^(whispergrove|p146_|p31_)/;                // Whisper-Grove's streets, courts, houses and Walks
  // the realm: the weather's own map of regions (js/weather183.js regionOf), with SOULS91's notes and these names as
  // a fallback (noteOf names few maps outside the Reach; the review of 21 Dec)
  const HEIGHTS = /^p9[2-7]_/, RIFT = /^(p100_|p113_|p114_)/;
  function regionOf(id) { try { if (typeof WEATHER183 !== 'undefined' && WEATHER183.regionOf) return WEATHER183.regionOf(id); } catch (e) { /* none */ } return null; }
  function noteOf(id) { try { if (typeof SOULS91 !== 'undefined' && SOULS91.noteOf) return SOULS91.noteOf(id); } catch (e) { /* the Reach */ } return 174; }
  function place(m, id) {
    if (m._a208 && m._a208.id === id) return m._a208;
    const music = m.music || '', note = noteOf(id), reg = regionOf(id);
    const woods = note === 741 || CITY.test(id) || reg === 'woods';
    const heights = note === 528 || HEIGHTS.test(id) || reg === 'heights', rift = note === 852 || RIFT.test(id) || reg === 'rift';
    const coast = note === 639 || reg === 'coast', organum = reg === 'organum';
    const p = {
      id, out: !!m.outdoor, music, note,
      reach: !woods && !heights && !rift && !coast && !organum, organum,
      city: woods && CITY.test(id),                          // no birds; the pools' drip
      woods: woods && !CITY.test(id),                        // the Spectral Woods' forest
      deep: !m.outdoor && (music === 'dungeon' || music === 'root' || music === 'mausoleum'),
      coast, rift, heights,
      town: music === 'town',
      water: [], fires: [],
    };
    // running water: t_water cells in 6-cell squares, kept where a square holds enough to be heard as a stream
    const fc = m.floorCells || {}, ft = m.floorTextures || [], sq = new Map(), W = m.w || 1;
    for (const k in fc) {
      const t = fc[k], n = typeof t === 'number' ? ft[t] : t;
      if (n !== 't_water') continue;
      const i = +k, x = i % W, y = (i / W) | 0, key = ((x / 6) | 0) + ',' + ((y / 6) | 0);
      const s = sq.get(key) || { x: 0, y: 0, n: 0 }; s.x += x + 0.5; s.y += y + 0.5; s.n++; sq.set(key, s);
    }
    for (const s of sq.values()) if (s.n >= 6) p.water.push({ x: s.x / s.n, y: s.y / s.n, n: s.n });
    // the sea is the surf's (driven by cantabile17); Whisper-Grove's pools lie still; water indoors and underground
    // (a cistern, a flooded gallery) is still water, not a river
    if (p.coast || p.city || !p.out) p.water = [];
    m._a208 = p; return p;
  }
  function fires() {
    const out = [];
    if (typeof G === 'undefined' || !G.ents) return out;
    const cold = G.mapId === 'lyra_house' && G.flags && G.flags.rite_started;   // "The hearth is cold."
    for (const e of G.ents) {
      if (!e || e.dead || e.hidden || cold) continue;
      if (e.sprite === 'hearth' || e.sprite === 'campfire' || e.sprite === 'brazier') if (e.lit !== false) out.push(e);
    }
    return out;
  }

  // ---- what plays now ---------------------------------------------------------------------------------------
  function weather() {
    try { if (typeof WEATHER183 !== 'undefined' && WEATHER183.fx && WEATHER183.fx() && !Weather.held && !Weather.pinned) { const W = WEATHER183.here(); return { rain: W.rain || 0, wind: W.wind || 0, storm: !!W.storm }; } } catch (e) { /* plain */ }
    const st = (typeof Weather !== 'undefined' && Weather.state) || 'clear';
    return { rain: st === 'storm' ? 1 : st === 'rain' ? 0.6 : 0, wind: (typeof Weather !== 'undefined' && Weather.wind) || 0, storm: st === 'storm' };
  }
  // birds: calls a second by the hour [PROPOSED]: the dawn chorus, a quieter day, a little at dusk, none by night
  function birdRate(h) {
    if (h >= 5 && h < 7.5) return 1.4;
    if (h >= 7.5 && h < 10) return 0.6;
    if (h >= 10 && h < 16) return 0.3;
    if (h >= 16 && h < 19) return 0.45;
    if (h >= 19 && h < 20) return 0.15;
    return 0;
  }
  // crickets fade in at dusk and out at dawn
  function cricketLevel(h) {
    if (h >= 20.5 || h < 4.5) return 1;
    if (h >= 19.5) return h - 19.5;
    if (h < 5.5) return 5.5 - h;
    return 0;
  }
  function houndsNear(L) {
    if (typeof G === 'undefined' || !G.ents) return false;
    for (const e of G.ents) {
      if (!e || e.dead || e.hidden || e.kind !== 'enemy') continue;
      const s = String((e.def && (e.def.name || e.def.sprite)) || e.sprite || e.type || '');
      if (!/hound/i.test(s)) continue;
      // a hound on the hunt (it heard something) within twenty cells, or any hound within eight [PROPOSED]
      const d = Math.hypot(e.x - L.x, e.y - L.y);
      if (d < 8 || (d < 20 && (e.state === 'chase' || e.state === 'investigate'))) return true;
    }
    return false;
  }
  function plan(L) {
    const t = { beds: {}, birds: 0, tune: false };
    if (typeof G === 'undefined' || !G.map || G.state === 'title') return t;
    const m = G.map, P = place(m, G.mapId), h = hour(), w = weather();
    const wet = clamp(w.rain, 0, 1);
    if (P.out) {
      if (!P.city && !P.coast && !P.rift && !P.heights) {
        let r = birdRate(h) * (1 - 0.8 * wet) * (w.storm ? 0 : 1) * (w.wind > 0.7 ? 0.5 : 1) * (P.town ? 0.6 : 1);
        if (houndsNear(L) || now() < birdsHushUntil) r = 0;
        t.birds = r; t.tune = P.reach;
      }
      if (!P.town && !P.city && !P.coast && !P.rift && !P.heights) t.beds.crickets = { level: LEVEL.crickets * cricketLevel(h) * (1 - 0.7 * wet) };
      if (P.woods) t.beds.woods = { level: LEVEL.woods * (birdRate(h) > 0 && !w.storm && !houndsNear(L) ? 1 : 0.35) };
      if (P.city) t.beds.drip = { level: LEVEL.drip * 0.8 };
    }
    if (P.deep) { t.beds.deep = { level: LEVEL.deep }; t.beds.drip = { level: LEVEL.drip }; }
    // the nearest running water, from where it is
    let best = null, bd = 1e9;
    for (const s of P.water) { const d = Math.hypot(s.x - L.x, s.y - L.y) - Math.sqrt(s.n) * 0.3; if (d < bd) { bd = d; best = s; } }
    if (best && bd < 20) t.beds['river@' + Math.round(best.x) + ',' + Math.round(best.y)] = { name: 'river', at: best, level: LEVEL.river * clamp(best.n / 24, 0.5, 1.2) };
    // fires: the two nearest within ten cells
    const fs = fires().map((e) => ({ e, d: Math.hypot(e.x - L.x, e.y - L.y) })).filter((o) => o.d < 10).sort((a, b) => a.d - b.d).slice(0, 2);
    for (const { e } of fs) t.beds['fire@' + Math.round(e.x * 2) + ',' + Math.round(e.y * 2)] = { name: 'fire', at: { x: e.x, y: e.y }, level: LEVEL.fire * (e.sprite === 'brazier' ? 0.7 : 1) };
    // driven beds (rain, wind, sea): what their owners asked for in the last second
    for (const n in ext) { const o = ext[n]; if (now() - o.at < 1) t.beds[n] = { level: o.level * K(n, o.cut), cut: o.cut, driven: true }; }
    if (P.rift) delete t.beds.wind;                        // "the voiceless wind, which carries nothing" (Vol VI l.109)
    return t;
  }

  // ---- bird calls: one at a time, from a spot in the trees, in tune in the Reach ------------------------------
  function tuneRate(hz, rate) {
    if (!(hz > 0)) return rate;
    const f = hz * rate; let best = SCALE[0], bd = 1e9;
    for (const s of SCALE) { const d = Math.abs(Math.log(s / f)); if (d < bd) { bd = d; best = s; } }
    return clamp(best / hz, 0.6, 1.6);
  }
  // (the owner, 22 Dec: "the pitch sounds fine. only some will call") a fixed few of the calls sing in tune, so a given
  // call always sounds the same, retuned or as it was recorded
  // (Phase 211) fewer: one in four (the owner, 22 Dec: "fewer bird calls in tune") [PROPOSED: a quarter]
  const TUNED_CALLS = new Set(CL.calls.filter((c, i) => i % 4 === 0).map((c) => c.f));
  const TUNED_207 = new Set(Object.keys(CL.tuned || {}).sort().filter((p, i) => i % 4 === 0));
  const inTune = (path) => TUNED_CALLS.has(path) || TUNED_207.has(path);
  function call(L, tune) {
    const ctx = Audio_.ctx, c = CL.calls[Math.floor(rnd() * CL.calls.length)], b = bufs.get(c.f); if (!b) return;
    const a = rnd() * Math.PI * 2, r = 5 + rnd() * 9, at = { x: L.x + Math.cos(a) * r, y: L.y + Math.sin(a) * r };
    const mx = (typeof SPATIAL !== 'undefined' && SPATIAL.mix) ? SPATIAL.mix(L, at, 0) : { pan: 0, gain: 0.6, cutoff: 12000 };
    const src = ctx.createBufferSource(), g = ctx.createGain(), lp = ctx.createBiquadFilter();
    src.buffer = b; let rate = 0.94 + rnd() * 0.12;
    if (tune && inTune(c.f)) { rate = tuneRate(c.hz, rate); S.tuned++; }
    src.playbackRate.value = rate;
    g.gain.value = CALL_GAIN * mx.gain * (0.6 + rnd() * 0.5); lp.type = 'lowpass'; lp.frequency.value = mx.cutoff;
    let tail = lp; src.connect(lp);
    if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = mx.pan; lp.connect(p); tail = p; }
    tail.connect(g).connect(ensureBus());
    src.start(); src.onended = () => { try { g.disconnect(); } catch (e) { /* gone */ } };
    S.calls++;
  }

  // ---- the tick (four times a second) ------------------------------------------------------------------------
  function tick(dt) {
    if (!ctxOk()) return;
    tickT += dt || 0;
    if (tickT < 0.25) return;
    const step = tickT; tickT = 0; S.ticks++;
    const L = (typeof Engine !== 'undefined' && Engine.cam) ? { x: Engine.cam.x, y: Engine.cam.y, dir: Engine.cam.dir } : null;
    if (!L) return;
    const muted = Audio_.muted, p = muted ? { beds: {}, birds: 0 } : plan(L);
    S.last = { beds: Object.keys(p.beds), birds: p.birds, tune: !!p.tune, map: typeof G !== 'undefined' ? G.mapId : null };
    if (lastMap !== S.last.map) { lastMap = S.last.map; nextCall = now() + 1 + rnd() * 2; }
    const live = new Set();
    for (const id in p.beds) {
      const o = p.beds[id], name = o.name || id;
      if (!(o.level > 0.0002)) continue;
      if (!need(name)) continue;                       // not decoded yet: the synth (if any) still carries it
      const v = voice(id, name); live.add(id);
      let level = o.level, cut = o.cut || 18000, pan = 0;
      if (o.at && typeof SPATIAL !== 'undefined' && SPATIAL.mix) {
        const walls = SPATIAL.wallsBetween ? SPATIAL.wallsBetween(G.map, L.x, L.y, o.at.x, o.at.y) : 0;
        const mx = SPATIAL.mix(L, o.at, walls); level *= mx.gain; cut = Math.min(cut, mx.cutoff); pan = mx.pan;
      }
      setVoice(v, level, cut, pan);
    }
    for (const [id, v] of voices) if (!live.has(id)) setVoice(v, 0, null, 0);
    retire();
    if (p.birds > 0 && need('calls')) {
      const t = now();
      if (t >= nextCall) { call(L, p.tune); nextCall = t + (-Math.log(1 - rnd() * 0.999) / p.birds); }
    }
    if ((S.ticks & 31) === 0) dropStale();
    return step;
  }

  // ---- what other modules ask of it ---------------------------------------------------------------------------
  // drive(name, level, cut): the weather (rain, wind) and the harbour (sea) set a bed's level each frame, in their
  // synth's own units. It answers true when the recording carries the sound, and the caller then quiets its synth.
  function drive(name, level, cut) {
    if (!CL.beds[name] || !ctxOk()) return false;
    // the Rift's wind makes no sound: nothing to decode, and the weather's synth stays quiet too
    try { if (name === 'wind' && typeof G !== 'undefined' && G.map && place(G.map, G.mapId).rift) return true; } catch (e) { /* as usual */ }
    ext[name] = { level: Math.max(0, +level || 0), cut: cut || 18000, at: now() };
    if (!(level > 0)) return ready(name);
    return need(name);
  }
  function hushBirds(sec) { if (ctxOk()) birdsHushUntil = Math.max(birdsHushUntil, now() + (sec || 10)); }

  function wire() {
    // the Reach's hedge chirps (Phase 207's bird key) sing in tune too
    try { if (typeof SOUND207 !== 'undefined' && SOUND207.setTuner) SOUND207.setTuner((key, path, rate) => {
      if (key !== 'bird' || typeof G === 'undefined' || !G.map) return 0;
      const P = place(G.map, G.mapId); if (!P.reach) return 0;
      const hz = CL.tuned && CL.tuned[path]; if (!hz || !inTune(path)) return 0;
      S.tuned++; return tuneRate(hz, rate);
    }); } catch (e) { /* as it was */ }
    // a bell stills the birds (and the bell's own sound is untouched)
    try {
      if (typeof Audio_ !== 'undefined' && Audio_.sfx && Audio_.sfx.bell) {
        const bell = Audio_.sfx.bell;
        Audio_.sfx.bell = function () { try { hushBirds(12); } catch (e) { /* sound only */ } return bell.apply(this, arguments); };
      }
    } catch (e) { /* sound only */ }
    if (typeof update === 'function') {
      const _u = update;
      update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { console.warn('ambience208 tick failed', e); } return r; };
    }
  }
  try { wire(); } catch (e) { console.warn('ambience208 wiring failed', e); }

  return {
    CLIPS: CL, K, KCUT, LEVEL, CALL_GAIN, SCALE, stats: () => Object.assign({}, S, { voices: voices.size, buffers: bufs.size, live: [...voices.keys()] }),
    tick, plan, place, drive, ready, need, tuneRate, inTune, birdRate, cricketLevel, hushBirds,
    reseed: (n) => { seed = (n >>> 0) || 1; }, voices, want, dropStale,
  };
})();
if (typeof window !== 'undefined') window.AMBIENCE208 = AMBIENCE208;
