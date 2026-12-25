// Phase 138 — the sounds, as they should be (the sound audit of 5 Dec 2026).
// The engine's own sounds were corrected in js/audio.js (bells with a bell's partials, the Glass-Shot Pistol as a
// flintlock, the Cacophony as wrong notes, the Quiets as the world's sound going away, the Steam Golem's steam, (Phase 225)
// the Chord-Wardens as stone, with only their forks to ring, the
// floorboard's creak and breaking glass that had been asked for and never made, footsteps levelled, no clicks).
// This file does the one thing js/audio.js cannot do alone: it hears where you are. The low drone under the world
// takes the note of the realm you stand in, as SOULS91.noteOf names it (the Reach 174, the Heights 528, the Woods 741,
// the Coast 639, the Rift 852), folded down into the drone's own octave.
(function () {
  'use strict';
  const stats = { set: 0, last: 174 };
  function noteHere(id) {
    try { if (typeof SOULS91 !== 'undefined' && SOULS91 && typeof SOULS91.noteOf === 'function') return SOULS91.noteOf(id); } catch (e) { /* the drone keeps its note */ }
    return 174;
  }
  function tune(id) {
    if (typeof Audio_ === 'undefined' || !Audio_ || typeof Audio_.setNote !== 'function') return;
    const hz = noteHere(id); Audio_.setNote(hz); stats.set++; stats.last = Audio_.note;
  }
  function wire() {
    if (typeof loadMap !== 'function') return;
    const _l = loadMap;
    loadMap = function (id) { const r = _l.apply(this, arguments); try { tune(id); } catch (e) { /* sound is optional */ } return r; };
    // a game loaded straight from a save never calls loadMap before the first frame on some paths: tune once on start
    try { if (typeof G !== 'undefined' && G && G.mapId) tune(G.mapId); } catch (e) { /* nothing yet */ }
  }
  wire();
  window.SOUNDS138 = { stats, noteHere, tune };
})();
