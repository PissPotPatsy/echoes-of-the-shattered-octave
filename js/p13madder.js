// ============================================================
//  p13madder — P1.3: the Madder birth on day 0. The design is
//  story/Game Layer/P1.3 - The Madder birth and the voiceless song-teacher (design, for the builder).md; the record is
//  story/Game Layer/P1.3 - The Madder birth and the voiceless song-teacher (record).md. The owner's rulings of 6 Dec 2026
//  (story/Game Layer/Rulings of 6 December 2026.md): the new game keeps its dusk start, so Lyra's exit line is shortened.
//
//  THE BOOK (Book One, MS 248-278): Lyra kneels at the foot of Ruth Madder's bed with a clay jar pressed to Ruth's belly,
//    her lips at its neck, humming the Root note (174) so that it goes into the body, not the room. Old Bettany is at Ruth's
//    head with the bite-strap; Coll paces outside. The baby comes out "blue and slick and perfect, and made no sound"; Lyra
//    hums the Root note into the top of her skull, and on the third breath she cries, "no louder than a kettle beginning
//    to think about boiling". Bettany: "There. A good Narrow cry. She'll live." The baby lives. She is not named.
//
//  THE SCENE [PROPOSED: the doorstep card and the glue around the book's lines]: on day 0, at the Madders' barred door in
//    Oakhaven (maps.js, door (6, 29)), a card. Stand in the doorway and listen (the owner's ruling, 7 Dec 2026: the player
//    only listens; there is no minigame): the birth heard through the felt, in the book's order and words, and Lyra going
//    out past you. Not now: the card can open again. If day 1 comes first, the birth was missed (the town tells you she
//    lived). No item, gold, XP or quest marker.
//
//  THE SEAM: one trigger appended (never inserted) to Oakhaven's list, so old saves' trigger indices stay aligned
//    (game.js saves triggers by index); checkTriggers is wrapped to open the card, loadMap to keep the flag in range and
//    the door's line right. Other modules ask P13MADDER.birthDone() and P13MADDER.enabled(), never the raw flag.
//  FLAGS: p13_birth 0 unseen, 1 heard from the doorway, 9 missed (2, held steadily, came from the first build's hold and
//    is kept for its saves); p13_off 0/1 (a
//    development switch: off, the game is as before). Both are clamped on every load. No Math.random.
// ============================================================
'use strict';

const P13MADDER = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const hasG = () => typeof G !== 'undefined' && G && G.player && G.flags;
  const F = () => G.flags;
  const say = (t, cls, ms) => { try { msg(t, cls || '', ms || 5200); } catch (e) { /* cosmetic */ } };
  const warned = {};
  const warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; console.warn('p13madder: ' + k + ' failed', e); } };
  const guest = () => { try { return typeof SYNC19 !== 'undefined' && !!SYNC19.isGuest(); } catch (e) { return false; } };
  // an Extra (Port Cantabile and the rest) runs in its own session: it must never write a Book One flag (test/cantabile17)
  const inExtra = () => { try { return typeof EXTRAS17 !== 'undefined' && !!EXTRAS17.inExtra(); } catch (e) { return false; } };
  const later = () => { const f = F(); return !!(f.greening || f.escaped || f.part3 || f.part4); };

  const MAP = 'oakhaven', ID = 'p13_birth';
  const DOOR = [6, 29], SPOT = [7.0, 29.5, 1.4];   // the Madders' door (maps.js), and the step east of it

  // ================================================================ the words
  // The book's lines are marked; everything else is [PROPOSED].
  const TX = {
    doorTitle: S('The Madders\' door'),
    // MS 254: the felt over the door, the hush-lamp, Coll pacing with his hand up, palm flat
    door: S('The door stands ajar, with felt hung across it. Inside, in a small hot room, a hush-lamp whistles its thin reed-whistle, and somebody is humming one low note, very steady. Coll Madder paces the lane with his hand up, palm flat, measuring.'),
    listenIn: S('Stand in the doorway and listen'),
    notNow: S('Not now'),
    doorwayTitle: S('In the doorway'),
    // MS 254-276, heard and not seen: the murmur, "Here she comes", the silence, the hum, the kettle
    doorway: S('You stand in the doorway with the felt against your shoulder. Bettany is murmuring, over and over, like a charm: "In the Narrow, love, in the Narrow, you can do it in the Narrow." The pains come faster. "Here she comes," she says, in the flat murmur of a woman who has said it three thousand times.<br><br>Then nothing at all. Nobody in the room breathes. You find you are not breathing either.<br><br>The humming starts again, very close and very low. One breath. Two. On the third there is a small sound, no louder than a kettle beginning to think about boiling.'),
    go: S('Keep listening'),
    cryTitle: S('A good Narrow cry'),
    // MS 276-278
    cry: S('A perfect sound. A sound exactly the width of a hand. Bettany\'s voice, brisk with long practice, over the small sounds of swaddling: "There. A good Narrow cry. She\'ll live." Behind you in the lane, Coll Madder stops pacing.'),
    on: S('Step back'),
    teaTitle: S('Every mending borrows'),
    // MS 281-283, Lyra's line shortened: the game starts at dusk, after the book's hour (the owner's ruling, 6 Dec 2026)
    tea: S('"You\'ll stay for tea," Bettany murmurs. It is not a question.<br><br>"I can\'t." It is Lyra Ashgrove\'s voice, scraped thin. "I promised Nell Carder I\'d look at Pim."<br><br>She comes out past you in the doorway, shaking, and goes up the lane without looking back. Every mending borrows, her father used to say.'),
    leave: S('Leave them to it'),
    missedDoor: S('The Madders\' door is barred. Somebody inside is humming. A woman in the lane says the Madders\' girl was born on Nullday, and lived.'),
    jHeard: S('I stood in the Madders\' doorway on Nullday while Lyra Ashgrove hummed Ruth Madder\'s girl into the world. She came out quiet; on the third breath she cried. Bettany said, "A good Narrow cry. She\'ll live."'),
    jMissed: S('The Madders\' girl was born on Nullday. I was not there. The town says she came out quiet and Lyra brought her round.'),
  };

  // ================================================================ the state
  const off = () => hasG() && Number(F().p13_off) === 1;
  const enabled = () => !off();
  const birthDone = () => !hasG() || off() || [1, 2, 9].includes(Number(F().p13_birth));
  const trig = () => { try { return (G.maps && G.maps[MAP] && G.maps[MAP].triggers || []).find((t) => t && t.id === ID) || null; } catch (e) { return null; } };
  let busy = false;      // a commit in flight: a double click cannot make two births
  let doorFor = null;    // the flag the door's line was last set for, and the map it was set on

  function setDoor(force) {
    try {
      const m = G.maps && G.maps[MAP]; if (!m) return;
      const want = Number(F().p13_birth) === 9 && enabled();
      if (!force && doorFor && doorFor.m === m && doorFor.want === want) return;
      const c = m.get(DOOR[0], DOOR[1]); if (!c || !c.door) return;
      if (c._p13LockMsg === undefined) c._p13LockMsg = c.lockMsg;
      c.lockMsg = want ? TX.missedDoor : c._p13LockMsg;
      doorFor = { m, want };
    } catch (e) { warnOnce('door', e); }
  }
  // the save brought into range, the missed birth recorded once, the door's line kept right
  function refresh(force) {
    if (!hasG() || inExtra()) return;
    const f = F();
    const b = Number(f.p13_birth);
    const was = [1, 2, 9].includes(b) ? b : 0;
    f.p13_birth = was;
    f.p13_off = Number(f.p13_off) === 1 ? 1 : 0;
    if (f.p13_off) { setDoor(force); return; }
    if ((Number(G.day) || 0) > 0 && !was) {
      f.p13_birth = 9;
      const t = trig(); if (t) t.done = true;
      if (!later()) { try { journal('side', TX.jMissed); } catch (e) { warnOnce('journal', e); } }
    }
    setDoor(force);
  }
  const available = () => hasG() && enabled() && !guest() && !later() && G.mapId === MAP && (Number(G.day) || 0) === 0 && Number(F().p13_birth) === 0;

  // ================================================================ the cards
  // The owner's ruling of 7 Dec 2026: the player only listens from the doorway (no Hold the Pitch, no jar in the hands).
  function open() {
    showEvent(TX.doorTitle, TX.door, [
      { t: TX.listenIn, f: () => listen() },
      { t: TX.notNow, f: null },
    ]);
  }
  // the birth, committed when you stand in the doorway: the flag and the trigger first; the last button writes the logbook
  function listen() {
    if (busy || !hasG() || Number(F().p13_birth) !== 0) return false;
    busy = true;
    try {
      F().p13_birth = 1;
      const t = trig(); if (t) t.done = true;
      showEvent(TX.doorwayTitle, TX.doorway, [{ t: TX.go, f: () => {
        try { Audio_.sfx.song(174, 1.6); } catch (e) { /* silent */ }
        showEvent(TX.cryTitle, TX.cry, [{ t: TX.on, f: () => {
          showEvent(TX.teaTitle, TX.tea, [{ t: TX.leave, f: () => { try { journal('side', TX.jHeard); } catch (e) { warnOnce('journal', e); } } }]);
        } }]);
      } }]);
      return true;
    } finally { busy = false; }
  }

  // ================================================================ the seam
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        try { const m = maps && maps[MAP]; if (m && !m.triggers.some((t) => t && t.id === ID)) m.trigger(SPOT[0], SPOT[1], SPOT[2], ID); } catch (e) { warnOnce('build', e); }
        doorFor = null;
        return maps;
      };
    }
    if (typeof checkTriggers === 'function') {
      const _c = checkTriggers;
      checkTriggers = function () {
        try {
          refresh(false);
          if (available() && G.state === 'play') {
            const t = (G.map && G.map.triggers || []).find((x) => x && x.id === ID);
            const c = Engine.cam;
            if (t && !t.done && !t.inside && (c.x - t.x) * (c.x - t.x) + (c.y - t.y) * (c.y - t.y) <= t.r * t.r) { t.inside = true; open(); }
          }
        } catch (e) { warnOnce('trigger', e); }
        return _c.apply(this, arguments);
      };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { refresh(true); } catch (e) { warnOnce('load', e); } return r; };
    }
  }
  wire();

  return { TX, TEXTS, SPOT, DOOR, off, enabled, birthDone, open, listen, refresh };
})();
if (typeof window !== 'undefined') window.P13MADDER = P13MADDER;
