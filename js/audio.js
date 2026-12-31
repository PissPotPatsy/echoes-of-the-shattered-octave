// ============================================================
//  AUDIO — procedural. The whole Octave sounds a quarter-tone wrong.
// ============================================================
'use strict';
const Audio_ = (() => {
  // The sounds' own random numbers (noise, a pitch's wobble): never the game's Math.random. A hiss fills its noise with
  // thousands of draws, and whether a sound plays in a given step can turn on the real clock (js/ripples.js spaces them
  // by it), so drawing them from the shared stream shifted what the game drew next by machine speed (found 4 Dec 2026:
  // test/kit12's seeded fight differed in its draw count about one run in seven). js/spatial-audio.js keeps its own the same way.
  const rnd = (() => { let s = (Date.now() ^ 0x5bd1e995) >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })();
  let muffler = null, muffleAmt = 0;
  // 0 = clear, 1 = heavily muffled (about 450 Hz); eases so it never clicks
  function muffle(a) {
    a = Math.max(0, Math.min(1, +a || 0)); if (Math.abs(a - muffleAmt) < 0.01 && a !== 0) return; muffleAmt = a;
    if (!ctx || !muffler) return;
    const f = 20000 * Math.pow(450 / 20000, a);
    try { muffler.frequency.setTargetAtTime(f, ctx.currentTime, 0.08); } catch (e) { muffler.frequency.value = f; }
  }
  // A sustained voice for continuous cues (Kaelen's Root-note hum, a ringing bell's tail): hum(level, freq, id)
  // fades one named voice toward level (0..1) instead of starting a new note every frame. level 0 lets it die away.
  const hums = {};
  function hum(level, freq, id) {
    id = id || 'hum'; level = Math.max(0, Math.min(1, +level || 0));
    if (!ctx || !sfxBus) return;
    let h = hums[id];
    if (!h) {
      if (level <= 0) return;
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq || 174;
      const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = (freq || 174) * 2.003;
      const g2 = ctx.createGain(); g2.gain.value = 0.18;
      const g = ctx.createGain(); g.gain.value = 0.0001;
      o.connect(g); o2.connect(g2).connect(g); g.connect(out()); o.start(); o2.start();
      h = hums[id] = { o, o2, g, level: 0 };
    }
    if (freq) { h.o.frequency.setTargetAtTime(freq, ctx.currentTime, 0.1); h.o2.frequency.setTargetAtTime(freq * 2.003, ctx.currentTime, 0.1); }
    if (Math.abs(level - h.level) < 0.005) return;
    h.level = level;
    h.g.gain.setTargetAtTime(muted ? 0.0001 : Math.max(0.0001, level * 0.06), ctx.currentTime, 0.25);
  }
  // Routing for positional sound: withRoute(node, fn) sends every effect fn starts (and its delayed parts, scheduled
  // with later()) to node instead of the effects bus; js/spatial-audio.js puts its pan/filter/gain chain there.
  let route = null;
  const out = () => route || sfxBus;
  function withRoute(node, fn) { const prev = route; route = node || null; try { return fn(); } finally { route = prev; } }
  function later(f, ms) { const r = route; return setTimeout(() => withRoute(r, f), ms); }
  // (Phase 227) Nothing at all: every sound, the score and the background too, goes to nothing and comes back softly. Used only for the
  // moment under Oakhaven when the last of the nine is quiet (a card's `after`, js/mods.js). It is a lease: still(true) holds for a little
  // over a second and must be asked for again, and its own way back is written on the gain as it is given. So whatever stops asking (a map
  // left, a death, a load, the title, a fault) the sound always comes back by itself. still(false) begins the way back at once.
  const STILL = { lease: 1.2, down: 0.12, up: 2.6 };
  let stillGain = null, stillTill = 0, stillK = 1;   // stillK: the same for the nine streamed cues, whose elements do not pass through the graph
  const stilled = () => performance.now() < stillTill;
  function still(on) {
    const n = performance.now(), held = n < stillTill;
    if (on ? held && stillTill - n > 700 : !held) return;
    stillTill = on ? n + STILL.lease * 1000 : 0; if (!ctx || !stillGain) return;
    const g = stillGain.gain, t = ctx.currentTime, back = on ? t + STILL.lease : t; g.cancelScheduledValues(t);
    if (held) g.setValueAtTime(0, t); else { g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + STILL.down); }
    g.setValueAtTime(0, Math.max(back, held ? t : t + STILL.down)); g.linearRampToValueAtTime(1, back + STILL.up);
  }
  // (Phase 237) One side of the hearing gone: ears('left') and nothing at all sounds there; what was on that side still comes round the head to the
  // other ear, duller and under half as loud. ears(null) gives it back over some seconds. Everything goes through it, last of all: the effects,
  // the voices, the score, the background, and the streamed cues too, whose elements are led into the graph the first time a side is lost
  // (they stay in it; not on a page opened from a file, where a browser gives a led element silence). js/ear237.js says when.
  const EAR = { off: 0.09, back: 2.6, round: 0.42, dull: 1300 };
  let earIn = null, earN = null, earSide = null; const led = new Set();
  function ears(side) {
    side = side === 'left' || side === 'right' ? side : null; if (side === earSide && (earN || !side)) return; earSide = side; if (!ctx || !stillGain) return;
    if (!earN) {
      if (!side) return;
      earN = {}; const S = ctx.createChannelSplitter(2), M = ctx.createChannelMerger(2), g = (v) => { const n = ctx.createGain(); n.gain.value = v; return n; }, dull = () => { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = EAR.dull; f.Q.value = 0.4; return f; };
      earIn = ctx.createGain(); earIn.channelCount = 2; earIn.channelCountMode = 'explicit'; earIn.channelInterpretation = 'speakers';   // (what has one channel is in both ears)
      Object.assign(earN, { S, M, l: g(1), r: g(1), toR: g(0), toL: g(0) }); const fl = dull(), fr = dull();
      earIn.connect(S); S.connect(earN.l, 0); S.connect(earN.r, 1); S.connect(fl, 0); S.connect(fr, 1); fl.connect(earN.toR); fr.connect(earN.toL);
      earN.l.connect(M, 0, 0); earN.toL.connect(M, 0, 0); earN.r.connect(M, 0, 1); earN.toR.connect(M, 0, 1); M.connect(ctx.destination);
      stillGain.disconnect(); stillGain.connect(earIn);
    }
    const t = ctx.currentTime, k = side ? EAR.off : EAR.back / 3, to = (n, v) => { const p = n.gain; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, k); if (!v) p.setValueAtTime(0, t + k * 7); };
    to(earN.l, side === 'left' ? 0 : 1); to(earN.r, side === 'right' ? 0 : 1); to(earN.toR, side === 'left' ? EAR.round : 0); to(earN.toL, side === 'right' ? EAR.round : 0);
    music.lead();
  }
  // a streamed cue's element into the same ears; once for each, and only when it must be
  function lead(el) {
    if (!earIn || led.has(el) || !/^https?:$/.test(String((typeof location !== 'undefined' && location.protocol) || ''))) return;
    try { ctx.createMediaElementSource(el).connect(earIn); led.add(el); } catch (e) { led.add(el); /* it stays as it was */ }
  }
  let droneOsc = null, droneHz = 174, hush = null;
  let ctx = null, master = null, droneGain = null, wind = null, windGain = null, muted = false, lampOsc = null, lampGain = null, sfxBus = null, echoSend = null, echoDelay = null, echoTone = null, echoFb = null;
  function init() {
    if (ctx) return;
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = 0.55;
    // a low-pass on everything, opened wide; muffle() closes it for deafness and the Hush
    muffler = ctx.createBiquadFilter(); muffler.type = 'lowpass'; muffler.frequency.value = 20000; muffler.Q.value = 0.5;
    // the hush: a gain of its own after the master, so that a Quiet taking the world's sound away never fights the
    // master's own dips (js/dread.js) or the mute (the sound audit of 5 Dec 2026)
    hush = ctx.createGain(); hush.gain.value = 1;
    // (Phase 227) and last of all the stillness: still() below, the one thing that takes every sound there is
    stillGain = ctx.createGain(); stillGain.gain.value = 1;
    master.connect(hush); hush.connect(muffler); muffler.connect(stillGain); stillGain.connect(ctx.destination);
    if (earSide) { const s0 = earSide; earSide = null; ears(s0); }   // (asked for before there was any sound: a save made that night)
    // sfx bus with a reverb-ish echo send (caves and cathedrals ring)
    sfxBus = ctx.createGain(); sfxBus.gain.value = 1; sfxBus.connect(master);
    echoSend = ctx.createGain(); echoSend.gain.value = 0.06;
    echoDelay = ctx.createDelay(0.7); echoDelay.delayTime.value = 0.16;
    echoTone = ctx.createBiquadFilter(); echoTone.type = 'lowpass'; echoTone.frequency.value = 1600;
    echoFb = ctx.createGain(); echoFb.gain.value = 0.32;
    sfxBus.connect(echoSend); echoSend.connect(echoDelay); echoDelay.connect(echoTone); echoTone.connect(echoFb); echoFb.connect(echoDelay); echoTone.connect(master);
    // drone: 174 Hz and a quarter-tone-flat partner, beating slowly
    droneGain = ctx.createGain(); droneGain.gain.value = 0; droneGain.connect(master);
    const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), o3 = ctx.createOscillator(); droneOsc = [o1, o2, o3];
    o1.type = 'sine'; o1.frequency.value = droneHz; o2.type = 'sine'; o2.frequency.value = droneHz * 171.5 / 174; o3.type = 'triangle'; o3.frequency.value = droneHz / 2;
    const g3 = ctx.createGain(); g3.gain.value = 0.25;
    o1.connect(droneGain); o2.connect(droneGain); o3.connect(g3).connect(droneGain);
    o1.start(); o2.start(); o3.start();
    // wind: filtered noise
    const buf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1;
    wind = ctx.createBufferSource(); wind.buffer = buf; wind.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 400; bp.Q.value = 0.6;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    wind.connect(bp).connect(windGain).connect(master); wind.start();
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07; const lg = ctx.createGain(); lg.gain.value = 250; lfo.connect(lg).connect(bp.frequency); lfo.start();
    // hush-lamp reed whistle (tiny)
    // (its flutter scales the whistle, a third either way; it used to be added to the volume itself, so that with the
    // lamps "off" the whistle never stopped: a faint 1760 Hz whine under everything, found by the sound audit of 5 Dec 2026)
    lampOsc = ctx.createOscillator(); lampOsc.type = 'sine'; lampOsc.frequency.value = 1760; lampGain = ctx.createGain(); lampGain.gain.value = 0;
    const flutter = ctx.createGain(); flutter.gain.value = 1; lampOsc.connect(flutter).connect(lampGain).connect(master); lampOsc.start();
    const l2 = ctx.createOscillator(); l2.frequency.value = 5.3; const l2g = ctx.createGain(); l2g.gain.value = 0.33; l2.connect(l2g).connect(flutter.gain); l2.start();
  }
  function resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); }
  function setScene(kind) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const dg = ({ town: 0.05, inside: 0.03, wild: 0.07, dungeon: 0.11, root: 0.16, grove: 0.06, cloister: 0.04, coda: 0.08, mausoleum: 0.13, arena: 0.18 }[kind] || 0.05) * 0.45;
    const wg = { town: 0.05, inside: 0.01, wild: 0.09, dungeon: 0.02, root: 0.03, grove: 0.06, cloister: 0.005, coda: 0.08, mausoleum: 0.01 }[kind] || 0.03;
    const lg = { town: 0.012, inside: 0.02, wild: 0.0, dungeon: 0.0, root: 0.0 }[kind] || 0;
    droneGain.gain.linearRampToValueAtTime(dg, t + 1.5); windGain.gain.linearRampToValueAtTime(wg, t + 1.5); lampGain.gain.linearRampToValueAtTime(lg, t + 1.5);
    const E = ({ town: [0.06, 0.10, 1700], inside: [0.10, 0.11, 1500], wild: [0.08, 0.12, 1900], dungeon: [0.22, 0.14, 1100], root: [0.26, 0.17, 900], grove: [0.12, 0.13, 1700], cloister: [0.28, 0.21, 1500], coda: [0.22, 0.18, 1200], mausoleum: [0.27, 0.20, 1300], arena: [0.20, 0.15, 1400] }[kind]) || [0.08, 0.12, 1700];
    if (echoSend) { echoSend.gain.value = E[0]; echoDelay.delayTime.value = E[1]; echoTone.frequency.value = E[2]; echoFb.gain.value = 0.3 + E[0] * 0.5; }
  }
  // the drone takes the note of the realm you are in (the sound audit of 5 Dec 2026): the Reach 174, the Heights 528,
  // the Woods 741, the Coast 639, the Rift 852 (Phase 89's figures, as js/souls91.js has them), folded down to sit
  // between 120 and 240 Hz, its quarter-tone-wrong partner and its sub following
  function setNote(hz) {
    hz = Number(hz); if (!Number.isFinite(hz) || hz <= 0) return; while (hz >= 240) hz /= 2; while (hz < 120) hz *= 2;
    if (Math.abs(hz - droneHz) < 0.01) return; droneHz = hz;
    if (!ctx || !droneOsc) return;
    const t = ctx.currentTime; droneOsc[0].frequency.setTargetAtTime(hz, t, 0.8); droneOsc[1].frequency.setTargetAtTime(hz * 171.5 / 174, t, 0.8); droneOsc[2].frequency.setTargetAtTime(hz / 2, t, 0.8);
  }
  function noiseBurst(dur, vol, freq, q, type) {
    if (!ctx || muted) return;
    const n = ctx.createBufferSource(); const buf = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = rnd() * 2 - 1; n.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1;
    const t0 = ctx.currentTime, g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.003); g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);   // (a 3 ms rise: no click at the start)
    n.connect(f).connect(g).connect(out()); n.start();
  }
  function tone(freq, dur, vol, type, slideTo) {
    if (!ctx || muted) return;
    const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    o.connect(g).connect(out()); o.start(); o.stop(ctx.currentTime + dur + 0.05);
  }
  // a bowed string: a sawtooth through a body-like band, with a vibrato, its pitch led through bends (time 0..1, ratio)
  function bowed(freq, dur, vol, bends, bright) {
    if (!ctx || muted) return;
    const t = ctx.currentTime, o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(freq, t);
    for (const [k, r] of (bends || [])) o.frequency.linearRampToValueAtTime(freq * r, t + dur * k);
    const v = ctx.createOscillator(); v.frequency.value = 5.5 + rnd() * 2; const vg = ctx.createGain(); vg.gain.value = freq * 0.014; v.connect(vg).connect(o.frequency);
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = Math.min(9000, freq * (bright || 3)); bp.Q.value = 0.8;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + Math.min(0.05, dur * 0.2)); g.gain.setValueAtTime(vol, t + dur * 0.75); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(bp).connect(g).connect(out()); o.start(t); v.start(t); o.stop(t + dur + 0.05); v.stop(t + dur + 0.05);
  }
  // a struck bell: the partials of a real one (hum, prime, minor third, fifth, nominal and the bright upper ones), the
  // low ones ringing longest; f is the prime. sag (a ratio) bends the whole bell down as it rings (a cracked one, dying)
  function bellStrike(f, vol, len, sag) {
    if (!ctx || muted) return;
    const t = ctx.currentTime;
    for (const [r, a, d] of [[0.5, 0.55, 1.0], [1, 1, 0.8], [1.19, 0.5, 0.55], [1.5, 0.32, 0.45], [2, 0.6, 0.4], [2.51, 0.25, 0.25], [2.66, 0.2, 0.22], [3.01, 0.16, 0.18], [4.07, 0.1, 0.1]]) {
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(f * r, t); if (sag) o.frequency.exponentialRampToValueAtTime(f * r * sag, t + len * d);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * a, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + len * d);
      o.connect(g).connect(out()); o.start(t); o.stop(t + len * d + 0.05);
    }
    noiseBurst(0.03, vol * 0.8, 3200, 0.8, 'bandpass');   // the clapper on the bronze
  }
  // the world's sound going out, and coming back (a Quiet: "you cannot hear your own kitchen", Vol IV)
  function duck(to, down, hold, up) {
    if (!ctx || muted || !hush) return;
    const t = ctx.currentTime, g = hush.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t);
    g.linearRampToValueAtTime(to, t + down); g.setValueAtTime(to, t + down + hold); g.linearRampToValueAtTime(1, t + down + hold + up);
  }
  // only the Steam Golem lets off steam; the rest of the armoured (the Aegis, the Pressman) are iron, and a Chord-Warden is
  // stone (below). With no foe named (an old call), the Steam Golem is meant: it is the first of them
  function steamy(def) { return !def || def.sprite === 'golem' || /steam/i.test(String(def.name || '')); }
  // (Phase 225, the owner, 25 Dec 2026 17:39) a Chord-Warden's body is marble, and sounds of nothing else: knocks, grinding, grit, and no
  // note anywhere in it. What rings is its fork, and js/warden225.js sounds that. ev: alert, turn, step, attack, hurt, death
  const STONE = {
    alert: () => { noiseBurst(0.9, 0.34, 150, 1.1, 'lowpass'); later(() => noiseBurst(0.5, 0.16, 520, 2.4, 'bandpass'), 180); },
    turn: () => { noiseBurst(0.7, 0.16, 420, 2.2, 'bandpass'); noiseBurst(0.8, 0.18, 130, 0.9, 'lowpass'); },
    step: () => { noiseBurst(0.22, 0.5, 120, 1.1, 'lowpass'); noiseBurst(0.07, 0.16, 700, 1.2, 'bandpass'); },
    attack: () => { noiseBurst(0.3, 0.5, 140, 1, 'lowpass'); noiseBurst(0.1, 0.18, 900, 1, 'bandpass'); },
    hurt: () => { noiseBurst(0.06, 0.26, 1100, 1.6, 'bandpass'); later(() => noiseBurst(0.12, 0.05, 2600, 0.9, 'bandpass'), 70); },   // the knock, and grit
    death: () => { noiseBurst(0.7, 0.5, 130, 0.8, 'lowpass'); for (const [ms, f] of [[190, 480], [420, 330], [610, 620], [900, 260], [1150, 900]]) later(() => noiseBurst(0.16, 0.24, f, 1.3, 'bandpass'), ms); },
  };
  function famOf(def) {
    if (!def) return 'man';
    if (def.sprite === 'warden' || def.sprite === 'slagghast') return 'stone';
    if (def.core) return 'core';
    if (def.cacophony) return 'beast';
    if (def.quiet || def.hushkin) return 'quiet';
    if (def.armored) return 'golem';
    return 'man';
  }
  const sfx = {
    // footsteps, levelled against each other (the audit found stone 16 dB under grass, and grass a hiss)
    step: (surface) => {
      if (surface === 'water') { noiseBurst(0.18, 0.16, 650 + rnd() * 250, 1.1, 'bandpass'); tone(170 + rnd() * 40, 0.08, 0.035, 'sine', 110); return; }
      if (surface === 'grass') { noiseBurst(0.12, 0.08, 1500 + rnd() * 400, 0.7, 'bandpass'); return; }
      if (surface === 'wood') { noiseBurst(0.06, 0.2, 230 + rnd() * 60, 1.4, 'bandpass'); tone(105 + rnd() * 25, 0.08, 0.09, 'triangle'); return; }
      noiseBurst(0.07, 0.3, 700 + rnd() * 250, 0.9, 'bandpass'); tone(160 + rnd() * 30, 0.03, 0.03, 'triangle');
    },
    enemy: (def, ev) => {
      if (def && def.faith) return;   // (Phase 224) the Quiet Faith make no sound at all, noticing you, struck or dying (js/data.js); the blows themselves are still heard
      const fam = famOf(def);
      if (fam === 'stone') { if (STONE[ev]) STONE[ev](); return; }
      if (ev === 'alert') {
        if (fam === 'core') { sfx.bell(); return; }
        if (fam === 'beast') { sfx.hound(); return; }
        if (fam === 'golem') { sfx.golem(def); return; }
        if (fam === 'quiet') { duck(0.22, 0.35, 0.5, 1.6); tone(6200, 1.6, 0.012, 'sine'); return; }
        tone(320, 0.22, 0.12, 'square', 180); noiseBurst(0.15, 0.12, 1200, 1); return;
      }
      if (ev === 'attack') {
        // the Cacophony do not bite: "they harmonize with you and drag your Signature sharp" (Vol II)
        if (fam === 'beast') { const f = 300 + rnd() * 60; bowed(f, 0.4, 0.07, [[1, 1.14]], 4); bowed(f * 1.06, 0.4, 0.06, [[1, 1.2]], 4); noiseBurst(0.12, 0.08, 3000, 0.8, 'bandpass'); return; }
        if (fam === 'golem') { noiseBurst(0.3, 0.3, 200, 0.8, 'lowpass'); tone(70, 0.3, 0.16, 'triangle', 45); if (steamy(def)) noiseBurst(0.35, 0.06, 4200, 0.7, 'highpass'); return; }
        if (fam === 'core') { tone(660, 0.25, 0.12, 'sine', 330); return; }
        if (fam === 'quiet') { duck(0.4, 0.12, 0.15, 0.6); return; }
        noiseBurst(0.2, 0.2, 500, 0.6, 'bandpass'); tone(110, 0.16, 0.1, 'triangle', 70); return;
      }
      if (ev === 'hurt') {
        // (Phase 217, the owner, 24 Dec 2026: "keep his hurt sound silent") a Catalogue Proctor: "he still did not make a
        // sound" (Book One, ch. 15 l.112). The blow itself is still heard (sfx.hit).
        if (def && def.sprite === 'proctor') return;
        if (fam === 'core') { tone(880, 0.18, 0.12, 'sine', 620); noiseBurst(0.08, 0.14, 2400, 1); return; }
        if (fam === 'quiet') { duck(0.6, 0.08, 0.05, 0.4); return; }
        if (fam === 'golem') { noiseBurst(0.14, 0.24, 300, 0.9, 'lowpass'); tone(150, 0.12, 0.05, 'square', 110); if (steamy(def)) noiseBurst(0.2, 0.05, 4000, 0.7, 'highpass'); return; }
        if (fam === 'beast') { bowed(520 + rnd() * 80, 0.22, 0.07, [[0.4, 1.3], [1, 0.82]], 4); return; }
        noiseBurst(0.12, 0.18, 800 + rnd() * 300, 1.1, 'bandpass'); tone(220, 0.12, 0.08, 'sawtooth', 120); return;
      }
      if (ev === 'death') {
        if (fam === 'core') return;
        // "Death looks like a seizure and sounds like a violin being tuned by someone furious." (Vol II)
        if (fam === 'beast') { const f = 360 + rnd() * 80; bowed(f, 1.1, 0.09, [[0.08, 1.09], [0.17, 0.93], [0.27, 1.14], [0.38, 0.9], [0.5, 1.22], [0.62, 0.86], [0.75, 1.1], [1, 0.62]], 4); noiseBurst(0.5, 0.05, 2600, 0.6, 'bandpass'); return; }
        if (fam === 'golem') { noiseBurst(0.5, 0.3, 160, 0.8, 'lowpass'); tone(60, 0.8, 0.16, 'triangle', 30); if (steamy(def)) noiseBurst(1.4, 0.08, 3600, 0.6, 'highpass'); return; }
        if (fam === 'quiet') { duck(0.3, 0.02, 0.1, 1.2); noiseBurst(1.2, 0.03, 400, 0.5, 'lowpass'); return; }
        noiseBurst(0.3, 0.16, 500, 0.7, 'lowpass'); tone(160, 0.5, 0.1, 'triangle', 60); return;
      }
      if (fam === 'core') { tone(528, 0.5, 0.035, 'sine'); return; }
      if (fam === 'quiet') { tone(6200, 0.8, 0.004, 'sine'); return; }
      if (fam === 'golem') { tone(48, 0.6, 0.05, 'triangle'); if (steamy(def)) noiseBurst(0.5, 0.02, 3800, 0.7, 'highpass'); return; }
      if (fam === 'beast') { bowed(410 + rnd() * 60, 0.7, 0.02, [[1, 1.03]], 3); return; }
      noiseBurst(0.2, 0.05, 600 + rnd() * 300, 1, 'bandpass');
    },
    bird: () => { const f = 1800 + rnd() * 900; tone(f, 0.09, 0.05, 'sine', f * 1.3); later(() => tone(f * 1.15, 0.08, 0.04, 'sine', f * 0.9), 140); },
    rat: () => { noiseBurst(0.07, 0.06, 2600, 2, 'bandpass'); later(() => noiseBurst(0.05, 0.05, 3000, 2, 'bandpass'), 110); },
    rain: () => noiseBurst(1.6, 0.06, 1400, 0.4, 'lowpass'),
    thunder: () => { noiseBurst(2.2, 0.42, 180, 0.6, 'lowpass'); tone(48, 1.8, 0.22, 'triangle', 26); },
    swing: () => noiseBurst(0.18, 0.2, 900, 0.5, 'bandpass'),
    hit: () => { noiseBurst(0.12, 0.35, 250, 0.8, 'lowpass'); tone(90, 0.15, 0.2, 'triangle', 50); },
    glasshit: () => { tone(528, 0.5, 0.18, 'sine'); tone(1056, 0.4, 0.06, 'sine'); noiseBurst(0.1, 0.2, 2000, 1); },
    bow: () => { noiseBurst(0.12, 0.3, 1400, 0.6, 'bandpass'); tone(180, 0.18, 0.12, 'triangle', 90); },
    // a flintlock: the pan flashes, then the report ("the shot was a physical blow", Book One; "The pan flashed and the pistol kicked", Book Two)
    shot: () => { noiseBurst(0.05, 0.12, 4200, 0.8, 'highpass'); later(() => { noiseBurst(0.45, 0.75, 2200, 0.5, 'lowpass'); noiseBurst(0.3, 0.45, 160, 0.9, 'bandpass'); tone(75, 0.3, 0.35, 'sine', 38); }, 45); },
    // the hounds: overlapping wrong notes, a semitone and a tritone off one another, leaning together (Vol II)
    hound: () => { const f = 290 + rnd() * 70; bowed(f, 0.75, 0.05, [[1, 1.04]], 3.5); bowed(f * 1.059, 0.7, 0.045, [[1, 0.99]], 3.5); bowed(f * 1.414, 0.65, 0.035, [[1, 1.06]], 3.5); noiseBurst(0.4, 0.04, 2800, 0.6, 'bandpass'); },
    bell: () => bellStrike(440, 0.1, 2.0),
    bellDie: () => { bellStrike(440, 0.11, 2.8, 0.68); noiseBurst(0.25, 0.12, 1800, 0.6, 'bandpass'); },
    // the Steam Golem: iron, and steam let off
    golem: (def) => { if (def && famOf(def) === 'stone') { STONE.alert(); return; } noiseBurst(0.6, 0.3, 500, 0.5, 'lowpass'); tone(60, 0.5, 0.3, 'square', 40); later(() => noiseBurst(0.05, 0.18, 1300, 3, 'bandpass'), 260); if (steamy(def)) noiseBurst(0.7, 0.05, 4200, 0.7, 'highpass'); },
    hurt: () => { noiseBurst(0.2, 0.35, 180, 1, 'lowpass'); tone(130, 0.3, 0.2, 'sawtooth', 70); },
    door: () => { tone(120, 0.5, 0.12, 'sawtooth', 70); noiseBurst(0.4, 0.1, 500, 0.5, 'lowpass'); },
    // a floorboard giving under a foot (js/boards82b.js), and glass breaking (js/boar48.js): both were asked for and never made
    creak: () => { bowed(150 + rnd() * 30, 0.45, 0.05, [[0.5, 0.86], [1, 0.95]], 2.5); noiseBurst(0.05, 0.1, 260, 1.2, 'bandpass'); },
    shatter: () => { noiseBurst(0.3, 0.22, 4800, 0.7, 'highpass'); for (let k = 0; k < 6; k++) later(() => tone(2400 + rnd() * 3200, 0.12 + rnd() * 0.2, 0.03, 'sine'), k * 35 + rnd() * 30); },
    pickup: () => { tone(660, 0.1, 0.12); later(() => tone(990, 0.15, 0.12), 90); },
    ui: () => tone(520, 0.05, 0.06, 'square'),
    song: (hz, dur) => { tone(hz, dur || 1.2, 0.2, 'sine'); tone(hz * 2, dur || 1.2, 0.05, 'sine'); tone(hz * 3.01, (dur || 1.2) * 0.7, 0.02, 'sine'); },
    fifth: () => { tone(174, 0.6, 0.22, 'sine'); later(() => tone(174, 0.9, 0.22, 'sine', 116), 500); },
    murmur: () => tone(130 + rnd() * 10, 0.5, 0.05, 'triangle'),
    press: () => { tone(741, 0.9, 0.3, 'square'); tone(741 * 2, 0.5, 0.08, 'sine'); },
    quiet: () => duck(0.09, 0.3, 0, 1.3),
    crack: () => { noiseBurst(1.2, 0.5, 200, 0.3, 'lowpass'); tone(174, 2.5, 0.3, 'sine', 60); tone(45, 2, 0.3, 'sawtooth'); },
    voice: () => { tone(220, 0.35, 0.08, 'triangle', 180); later(() => tone(196, 0.5, 0.08, 'triangle', 160), 300); },
  };
  // (Phase 207) Recorded sounds for physical things. Each key below asks the recorder (js/sound207.js) first; when it
  // plays a recording the synthesized sound is not made, and until the recordings are loaded the synth plays as
  // before. The wrap is made here, before any other module wraps these keys, so captions, positional routing (the
  // route, read by out() at the moment of the call) and the mute all apply to a recording as to the synth.
  // The lore sounds (the bells, the Songs, the Cacophony, the Quiets, the Murmur, glass, the Glass-Shot) are not here:
  // they stay synthesized (the sound audit of 5 Dec 2026, Phase 138).
  let recorder = null;
  const RECORDED = ['step', 'swing', 'hit', 'hurt', 'bow', 'door', 'creak', 'pickup', 'ui', 'shatter', 'rat', 'bird', 'thunder', 'rain'];
  for (const k of RECORDED) {
    const synth = sfx[k];
    sfx[k] = function (...a) {
      if (recorder && ctx && !muted) { try { if (recorder(k, a, out(), ctx)) return; } catch (e) { /* the synth plays */ } }
      return synth.apply(this, a);
    };
  }
  function setRecorder(fn) { recorder = typeof fn === 'function' ? fn : null; }
  function toggleMute() { muted = !muted; if (master) master.gain.value = muted ? 0 : 0.55; return muted; }

  // ------------------------------------------------------------ the score
  // Nine original orchestral cues (General MIDI orchestra, like Daggerfall's own score), streamed as needed.
  // Exploration cues play through, fall silent for a while, and return; combat and the Greening loop seamlessly.
  const TRACKS = {
    title: { gap: [4, 6] }, town: { gap: [18, 40] }, wild: { gap: [20, 45] }, dungeon: { gap: [14, 30] },
    tavern: { gap: [6, 12] }, ending: { gap: [5, 8] }, grove: { gap: [16, 34] }, coda: { gap: [16, 34] },
    canopy: { gap: [16, 34] }, undercanopy: { gap: [10, 22] },   // (Phase 146) the Grove under the Weeping Canopy, and its foot
    combat: { loop: 128 * 60 / 128 }, greening: { loop: 128 * 60 / 140 },
    opening: { gap: [2, 2] },   // the opening cinematic's own piece (js/cinematic24.js): asked for while it runs, from the top each time
  };
  const music = (() => {
    const els = {}; let want = null, wantVol = 1, wantRate = 1, enabled = true, unlocked = false;
    const VOL = 0.62, XF = 0.14;
    function mk(id) {
      const a = new Audio(); a.preload = 'auto'; a.src = `music/${id}.mp3?v=1`; a.volume = 0;
      a.preservesPitch = false; a.mozPreservesPitch = false; a.webkitPreservesPitch = false; return a;
    }
    function get(id) {
      if (!els[id]) { els[id] = { a: mk(id), b: TRACKS[id].loop ? mk(id) : null, cur: 0, vol: 0, playing: false, gap: 0, xf: 0, pending: false }; if (earSide) leadAll(els[id]); }
      return els[id];
    }
    const leadAll = (e) => { lead(e.a); if (e.b) lead(e.b); };   // (Phase 237)
    function start(e, el, from) {
      if (from != null) { try { el.currentTime = from; } catch (err) { /* not loaded yet */ } }
      e.pending = true;
      const pr = el.play(); if (pr && pr.then) pr.then(() => { e.pending = false; unlocked = true; }).catch(() => { e.pending = false; e.playing = false; e.gap = 0.8; });
      e.playing = true;
    }
    function request(id, vol, rate) { want = id; wantVol = vol == null ? 1 : vol; wantRate = rate || 1; if (id) get(id); }
    function preload(ids) { ids.forEach(get); }
    function tick(dt) {
      stillK = stilled() ? Math.max(0, stillK - dt / STILL.down) : Math.min(1, stillK + dt / STILL.up);
      for (const id in els) {
        const e = els[id], T = TRACKS[id];
        const target = (id === want && enabled && !muted) ? wantVol : 0;
        e.vol = target > e.vol ? Math.min(target, e.vol + dt / 2.2) : Math.max(target, e.vol - dt / 1.4);
        const act = e.cur ? e.b : e.a, other = e.cur ? e.a : e.b;
        if (target > 0 && !e.playing && !e.pending) {
          if (e.gap > 0) e.gap -= dt;
          else start(e, act, act.ended ? 0 : null);
        }
        if (e.playing && e.vol <= 0.001 && target === 0) { e.a.pause(); if (e.b) e.b.pause(); e.playing = false; if (T.loop) { e.cur = 0; try { e.a.currentTime = 0; } catch (err) { } } }
        if (e.playing && T.loop && !act.paused && act.currentTime >= T.loop - XF) {
          // seamless loop: the start of the file already holds the reverb tail of its own end
          start(e, other, 0); e.cur ^= 1; e.xf = XF;
        }
        if (e.playing && !T.loop && act.ended) { e.playing = false; e.gap = T.gap[0] + rnd() * (T.gap[1] - T.gap[0]); }
        if (e.xf > 0) e.xf = Math.max(0, e.xf - dt);
        const nowAct = e.cur ? e.b : e.a, nowOld = e.cur ? e.a : e.b;
        const v = Math.max(0, Math.min(1, e.vol * VOL * stillK));
        nowAct.volume = T.loop ? v * (1 - e.xf / XF) : v;
        if (nowOld) { nowOld.volume = v * (e.xf / XF); if (e.xf <= 0 && !nowOld.paused) nowOld.pause(); }
        if (nowAct.playbackRate !== (id === want ? wantRate : nowAct.playbackRate)) nowAct.playbackRate = wantRate;
      }
    }
    const debug = () => Object.fromEntries(Object.entries(els).map(([id, e]) => [id, { playing: e.playing, vol: +e.vol.toFixed(2), t: +((e.cur ? e.b : e.a).currentTime).toFixed(1), cur: e.cur, paused: (e.cur ? e.b : e.a).paused, gap: +e.gap.toFixed(1), rate: (e.cur ? e.b : e.a).playbackRate }]));
    const seek = (id, t) => { const e = els[id]; if (e) (e.cur ? e.b : e.a).currentTime = t; };
    return { request, preload, tick, debug, seek, lead: () => { for (const id in els) leadAll(els[id]); }, get enabled() { return enabled; }, set enabled(v) { enabled = !!v; }, get current() { return want; }, get wantVolume() { return wantVol; }, get unlocked() { return unlocked; } };
  })();

  return { ears, get ear() { return earSide; }, get earNodes() { return earN; }, init, resume, setScene, setNote, get note() { return droneHz; }, sfx, toggleMute, setRecorder, RECORDED, music, muffle, get muffled() { return muffleAmt; }, get ctx() { return ctx; }, withRoute, get master() { return master; }, get hushNode() { return hush; }, still, get stilled() { return stilled(); }, get stillNode() { return stillGain; }, get stillLevel() { return stillK; }, get sfxBus() { return sfxBus; }, hum, get hums() { const o = {}; for (const k in hums) o[k] = hums[k].level; return o; }, get ready() { return !!ctx; }, get muted() { return muted; } };
})();
