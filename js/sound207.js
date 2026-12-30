// ============================================================
//  sound207 — Phase 207: recorded sounds for physical things.
//
//  The owner, 21 Dec 2026: "no sounds should sit behind options. all sounds will be saved to the phone or whatever
//  medium that is being used to play the game ... I will leave them up to you for now. Worst case they become a
//  temporary placeholder sounds can change later."
//
//  So: no switch. Fourteen of the game's sound keys play recordings instead of the synth, in every preset:
//    step (by surface: stone, grass, wood, water)     swing (light, heavy)     hit (blade or blunt, on flesh or metal)
//    hurt   bow (the crossbow)   door   creak   pickup   ui   shatter   rat   bird   thunder   rain
//  The recordings are CC0 (OpenGameArt), cut, levelled and encoded by tools/sound207/build.py into sfx/<key>/*.mp3,
//  listed in js/sound207-clips.js. They are in the offline cache's core set (tools/pwa/precache.js), so they are on
//  the device from the install, as the owner ruled.
//
//  The weather's bed (js/spatial-audio.js) keeps its own synthesized rain and the rumble after a flash, and skips a single
//  rain or thunder call while it plays: the recorded rain and thunder are heard where the weather's sound is quiet.
//
//  The lore sounds stay synthesized (the sound audit of 5 Dec 2026, Phase 138): the bells, the Songs, the Cacophony,
//  the Quiets, the Murmur, glass, the Glass-Shot, the Steam Golem's voice and every foe's cry (Audio_.sfx.enemy).
//
//  How it plays: js/audio.js asks this module first for each of the fourteen keys (Audio_.setRecorder), through
//  the same route as the synth, so positional sound, captions and the mute apply. Until a key's takes are decoded,
//  the synth plays as before. Which take, and its slight change of pitch and level, comes from this module's own
//  generator: never the game's Math.random (the fight is deterministic, and presentation never draws from it).
//
//  SOUND207.group(key, args)   the take group a call would use       SOUND207.stats()   loaded, played, failed
//  SOUND207.ready(key)         are a key's takes decoded?            SOUND207.GAIN      each group's place in the mix ('key|group')
// ============================================================
'use strict';

const SOUND207 = (() => {
  const CLIPS = typeof SOUND207_CLIPS !== 'undefined' ? SOUND207_CLIPS : {};
  // Each take group's place in the mix: set so a recording sits as loud as the synthesized sound it replaces, which
  // the sound audit of 5 Dec 2026 levelled. Measured by tools/sound207/levels.js through the game's own master (the
  // loudest 100 ms, synth against recording, two runs agreeing within half a decibel; the figures are in the record).
  const GAIN = {
    'step|stone': 0.15, 'step|grass': 0.10, 'step|wood': 0.22, 'step|water': 0.20, 'swing|light': 0.28, 'swing|heavy': 0.17,
    'hit|blade_stone': 0.42, 'hit|blunt_stone': 0.62,
    'hit|blade_metal': 0.55, 'hit|blunt_metal': 0.54, 'hit|blade_flesh': 0.24, 'hit|blunt_flesh': 0.25, 'hurt|body': 0.34,
    'bow|crossbow': 0.53, 'door|open': 0.38, 'creak|wood': 0.21, 'pickup|pack': 0.54, 'ui|click': 0.45, 'shatter|glass': 0.84,
    'rat|squeak': 0.045, 'bird|chirp': 0.16, 'thunder|clap': 0.07, 'rain|gust': 3.4,
  };
  // how far a take's pitch may wander either way (a fraction), so ten swings are not one swing ten times
  const WANDER = { step: 0.05, swing: 0.06, hit: 0.05, hurt: 0.04, bow: 0.03, door: 0.04, creak: 0.05, pickup: 0.04, ui: 0, shatter: 0.04, rat: 0.06, bird: 0.06, thunder: 0.03, rain: 0.02 };

  // presentation's own generator (xorshift32), never the game's stream
  let seed = 0x9e3779b9 >>> 0;
  const rnd = () => { seed ^= seed << 13; seed >>>= 0; seed ^= seed >>> 17; seed ^= seed << 5; seed >>>= 0; return seed / 4294967296; };

  const bufs = new Map();               // path -> AudioBuffer
  const last = {};                      // key|group -> the take played last (never twice running)
  const S = { loading: false, loaded: 0, failed: 0, played: 0, synth: 0, total: 0 };
  const paths = [];
  for (const k in CLIPS) for (const g in CLIPS[k]) for (const p of CLIPS[k][g]) paths.push(p);
  S.total = paths.length;

  // which take group a call asks for
  // what rings as metal when struck: the plate, iron and brass of the world, by sprite (`armored` is a game rule, worn by
  // Pressman Mallow's apron as by a golem's iron, and `core` names the Office's people, most of them in oilcloth); a
  // caller may also say so outright with { metal: true } (the smith's anvil, a chain, a crowbar)
  const METAL = new Set(['legionnaire', 'golem', 'aegis', 'aegis_cloak', 'hushwarden', 'horn']);
  const metal = (e) => { const d = e && (e.def || e); return !!(d && (d.metal || METAL.has(d.sprite) || (e.def && METAL.has(e.sprite)))); };
  // (Phase 225) and what is stone: a Chord-Warden's body. There are no takes of a blow on marble, so it is struck with the takes of a boot on
  // stone, brought down in pitch: a blade's skid a little, a maul's knock a long way. (Its fork, struck into the floor, says { metal: true }.)
  const STONE = new Set(['warden', 'slagghast']);
  const stone = (e) => { const d = e && (e.def || e); return !!(d && !d.metal && STONE.has(d.sprite)); };
  const BORROWED = { 'hit|blade_stone': { from: ['step', 'stone'], rate: 0.86 }, 'hit|blunt_stone': { from: ['step', 'stone'], rate: 0.55 } };
  const heavy = (w) => !!(w && (w.twoHanded || w.blunt || (w.speed || 0) >= 0.6));
  const blunt = (w) => !!(w && (w.blunt || w.innate));
  function group(key, a) {
    a = a || [];
    if (key === 'step') { const s = a[0]; return s === 'water' || s === 'grass' || s === 'wood' ? s : 'stone'; }
    if (key === 'swing') return heavy(a[0]) ? 'heavy' : 'light';
    if (key === 'hit') {
      const e = a[0], w = a[1];
      if (!e) return 'blunt_flesh';                                    // a blow with no target named (a constable's, a scuffle)
      return (blunt(w) ? 'blunt_' : 'blade_') + (metal(e) ? 'metal' : stone(e) ? 'stone' : 'flesh');
    }
    const g = CLIPS[key]; return g ? Object.keys(g)[0] : null;
  }

  // decode the takes (once, when the game's sound starts); a take that will not decode leaves the synth for that call
  function trimLead(b) {                // MP3 priming, should a decoder keep it: start at the first sound
    try { const d = b.getChannelData(0); let i = 0; const lim = Math.min(d.length, Math.floor(b.sampleRate * 0.08)); while (i < lim && Math.abs(d[i]) < 0.0015) i++;
      if (i < 32) return b;
      const out = new AudioBuffer({ length: b.length - i, numberOfChannels: 1, sampleRate: b.sampleRate }); out.copyToChannel(d.subarray(i), 0); return out;
    } catch (e) { return b; }
  }
  function decode(ctx, ab) { return new Promise((res, rej) => { try { const p = ctx.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); } catch (e) { rej(e); } }); }
  let lastTry = -1e9, tuner = null;
  async function load(ctx) {
    // once at a time; after a failed take (no network before the offline cache was filled), again 15 s later
    const now = Date.now(); if (S.loading || !ctx || now - lastTry < 15000) return; S.loading = true; lastTry = now;
    const next = paths.filter((p) => !bufs.has(p)); S.failed = 0;
    if (!next.length) return;
    const worker = async () => {
      while (next.length) {
        const p = next.shift();
        try { const r = await fetch(p); if (!r.ok) throw new Error(r.status); bufs.set(p, trimLead(await decode(ctx, await r.arrayBuffer()))); S.loaded++; }
        catch (e) { S.failed++; }
      }
    };
    await Promise.all([worker(), worker(), worker(), worker()]);
    if (S.failed) S.loading = false;
  }

  function ready(key) { const g = CLIPS[key]; if (!g) return false; return Object.values(g).every((list) => list.some((p) => bufs.has(p))); }

  // the recorder js/audio.js calls: true when a recording played
  function play(key, a, dest, ctx) {
    if (!S.loading) load(ctx);
    const grp = group(key, a), lent = BORROWED[key + '|' + grp], list = lent ? CLIPS[lent.from[0]] && CLIPS[lent.from[0]][lent.from[1]] : CLIPS[key] && CLIPS[key][grp];
    if (!list || !list.length) return false;
    const have = list.filter((p) => bufs.has(p)); if (!have.length) { S.synth++; return false; }
    let i = Math.floor(rnd() * have.length); const id = key + '|' + grp;
    if (have.length > 1 && have[i] === last[id]) i = (i + 1 + Math.floor(rnd() * (have.length - 1))) % have.length;
    last[id] = have[i];
    const src = ctx.createBufferSource(); src.buffer = bufs.get(have[i]);
    const w = WANDER[key] || 0; if (w) src.playbackRate.value = (lent ? lent.rate : 1) * (1 + (rnd() * 2 - 1) * w);
    // (Phase 208) a take may be retuned where the world sings in tune: the Reach's birds (js/ambience208.js)
    if (tuner) { try { const r = tuner(key, have[i], src.playbackRate.value); if (r > 0) src.playbackRate.value = r; } catch (e) { /* as it was */ } }
    const g = ctx.createGain(); g.gain.value = (GAIN[key + '|' + grp] || 1) * (1 + (rnd() * 2 - 1) * 0.08);
    src.connect(g).connect(dest); src.start();
    S.played++;
    return true;
  }

  if (typeof Audio_ !== 'undefined' && Audio_.setRecorder) {
    Audio_.setRecorder(play);
    // start decoding as soon as the game's sound exists (it is made on the first click or key)
    const _init = Audio_.init;
    Audio_.init = function () { const r = _init.apply(this, arguments); try { load(Audio_.ctx); } catch (e) { /* the synth plays */ } return r; };
    try { if (Audio_.ctx) load(Audio_.ctx); } catch (e) { /* not yet */ }
  }

  return { CLIPS, GAIN, WANDER, group, metal, stone, ready, play, load, setTuner: (fn) => { tuner = typeof fn === 'function' ? fn : null; }, stats: () => Object.assign({}, S, { decoded: bufs.size }), reseed: (n) => { seed = (n >>> 0) || 1; } };
})();
if (typeof window !== 'undefined') window.SOUND207 = SOUND207;
