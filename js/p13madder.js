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
//  THE SCENE [PROPOSED: the doorstep card, the player's hands on the jar, the three choices, the glue around the book's
//    lines]: on day 0, at the Madders' barred door in Oakhaven (maps.js, door (6, 29)), a card. Go in: Bettany puts the
//    jar into your hands while Lyra keeps humming, and Hold the Pitch at 174 is how steady your hands are. The score
//    changes one line of thanks, never the cry: there is no fail, no death and no retry. Stay on the step: you hear the
//    birth through the felt. Not now: the card can open again. If day 1 comes first, the birth was missed (the town tells
//    you she lived). No item, gold, XP or quest marker.
//
//  THE SEAM: one trigger appended (never inserted) to Oakhaven's list, so old saves' trigger indices stay aligned
//    (game.js saves triggers by index); checkTriggers is wrapped to open the card, loadMap to keep the flag in range and
//    the door's line right. Other modules ask P13MADDER.birthDone() and P13MADDER.enabled(), never the raw flag.
//  FLAGS: p13_birth 0 unseen, 1 seen (from the step, or a shaky hold), 2 held steadily, 9 missed; p13_off 0/1 (a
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
  const later = () => { const f = F(); return !!(f.greening || f.escaped || f.part3 || f.part4); };

  const MAP = 'oakhaven', ID = 'p13_birth';
  const DOOR = [6, 29], SPOT = [7.0, 29.5, 1.4];   // the Madders' door (maps.js), and the step east of it

  // ================================================================ the words
  // The book's lines are marked; everything else is [PROPOSED].
  const TX = {
    doorTitle: S('The Madders\' door'),
    door: S('The door stands ajar. Inside, a hush-lamp whistles in the corner of a small hot room, and a woman\'s voice, low and flat with use, says: "If that\'s a pair of hands, come in and hold this jar."'),
    goIn: S('Go in'),
    stay: S('Stay on the step'),
    notNow: S('Not now'),
    roomTitle: S('The Madders\' house'),
    // MS 248, 254: the room, the jar, the bite-strap
    room: S('The room is small and hot and stuffed with wool. Ruth Madder is on the bed. Old Bettany crouches at her head with the bite-strap. Lyra Ashgrove kneels at the foot with a clay jar pressed to the great tight curve of Ruth\'s belly, her lips at the jar\'s neck, humming. Bettany puts the jar into your hands. "Steady. Against her. Don\'t press. She hums; you keep it there."'),
    holdJar: S('Hold the jar'),
    holdTitle: S('The tending note'),
    holdHint: S('Low and steady. Keep the jar against her. Let Lyra\'s breath carry it.'),
    steady: S('Your hands stay steady. The note goes into the clay and into Ruth, low and even, and the room does not fall silent.'),
    shaky: S('Your hands shake; the jar slips a little. Lyra\'s note does not stop. Bettany\'s hand closes over yours and holds it where it was. "There. It was enough."'),
    birthTitle: S('Here she comes'),
    listen: S('Listen'),
    cryTitle: S('A good Narrow cry'),
    // MS 258-276: "Here she comes"; the quiet baby; the Root note into the skull; the kettle
    birth: S('The pains come faster. Ruth bites through the strap\'s soft edge. Bettany says, "Here she comes," in the flat murmur of a woman who has said it three thousand times, and Lyra takes her mouth from the jar and sets it down and puts out her hands. The baby comes out blue and slick and perfect, and makes no sound. Nobody breathes. Lyra lifts her and puts her lips to the soft top of the skull and hums the Root note straight into her. One breath. Two. On the third, the baby\'s face creases, and her small mouth works, and she makes a sound no louder than a kettle beginning to think about boiling.'),
    // MS 276-278
    cry: S('A perfect sound. A sound exactly the width of a hand. Bettany takes the baby and swaddles her with the swift disrespect of long practice. "There. A good Narrow cry. She\'ll live."'),
    sitBack: S('Sit back on your heels'),
    teaTitle: S('Every mending borrows'),
    // MS 278, Lyra's last line shortened: the game starts at dusk, after the book's hour (the owner's ruling, 6 Dec 2026)
    tea: S('Ruth Madder weeps without making any noise at all. Lyra sits back on her heels on the rush-matting and finds that she is shaking; her voice, when it comes, sounds scraped. Every mending borrows, her father used to say. "You\'ll stay for tea," Bettany murmurs. It is not a question. "I can\'t." Lyra gets her feet under her. "I promised Nell Carder I\'d look at Pim."'),
    leave: S('Leave them to it'),
    outsideTitle: S('On the step'),
    outside: S('You stay on the step. The hush-lamp whistles; Coll Madder paces; the felt on the door takes the sound. After a while, through the wool and the wood, you hear a small sound, no louder than a kettle beginning to think about boiling. Then Bettany\'s voice: "A good Narrow cry. She\'ll live."'),
    missedDoor: S('The Madders\' door is barred. Somebody inside is humming. A woman in the lane says the Madders\' girl was born on Nullday, and lived.'),
    jHeld: S('I held the clay jar for Ruth Madder while Lyra Ashgrove hummed the tending note into her belly. The baby came out quiet, and Lyra hummed her round. Bettany said, "A good Narrow cry. She\'ll live."'),
    jWatched: S('I was at the Madders\' door on Nullday when Ruth Madder\'s girl was born. I heard the cry through the felt; Bettany said she would live.'),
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
    if (!hasG()) return;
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
  function open() {
    showEvent(TX.doorTitle, TX.door, [
      { t: TX.goIn, f: () => room() },
      { t: TX.stay, f: () => watchOutside() },
      { t: TX.notNow, f: null },
    ]);
  }
  function room() {
    showEvent(TX.roomTitle, TX.room, [{ t: TX.holdJar, f: () => { hold(); } }]);
  }
  async function hold() {
    let score = 0;
    try {
      const Rd = (typeof REEDS !== 'undefined' && REEDS && typeof REEDS.holdPitch === 'function') ? REEDS : null;
      if (Rd) {
        const res = await Rd.holdPitch({ curve: [[0, 174], [5, 174]], width: 70, duration: 5, title: TX.holdTitle, hint: TX.holdHint, noScore: true });
        score = res && !res.aborted ? Number(res.score) || 0 : 0;   // an abort is a shaky hold: the scene goes on
      }
    } catch (e) { warnOnce('hold', e); }
    try { if (G.state !== 'play' && !G.openPanel) G.state = 'play'; } catch (e) { /* ok */ }
    return finish(score);
  }
  // the birth, committed: the flag and the trigger first, then the cry; the last button writes the logbook
  function finish(score) {
    if (busy || !hasG() || Number(F().p13_birth) !== 0) return false;
    busy = true;
    try {
      const steady = Number(score) >= 0.5;
      F().p13_birth = steady ? 2 : 1;
      const t = trig(); if (t) t.done = true;
      try { Audio_.sfx.song(174, 1.6); } catch (e) { /* silent */ }
      showEvent(TX.birthTitle, (steady ? TX.steady : TX.shaky) + '<br><br>' + TX.birth, [{ t: TX.listen, f: () => {
        showEvent(TX.cryTitle, TX.cry, [{ t: TX.sitBack, f: () => {
          showEvent(TX.teaTitle, TX.tea, [{ t: TX.leave, f: () => { try { journal('side', TX.jHeld); } catch (e) { warnOnce('journal', e); } } }]);
        } }]);
      } }]);
      return true;
    } finally { busy = false; }
  }
  function watchOutside() {
    if (busy || !hasG() || Number(F().p13_birth) !== 0) return false;
    busy = true;
    try {
      F().p13_birth = 1;
      const t = trig(); if (t) t.done = true;
      showEvent(TX.outsideTitle, TX.outside, [{ t: TX.leave, f: () => { try { journal('side', TX.jWatched); } catch (e) { warnOnce('journal', e); } } }]);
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

  return { TX, TEXTS, SPOT, DOOR, off, enabled, birthDone, open, room, hold, finish, watchOutside, refresh };
})();
if (typeof window !== 'undefined') window.P13MADDER = P13MADDER;
