// ============================================================
//  raid235 — Phase 235 (30 Dec 2026): the raid on the Malting, played. The stages, and what everybody does in them.
//  (Book One, Chapter Nineteen: the bolts l.5220 to 5236; the smoke, the forty and the two proctors l.5402 to 5510.)
//
//  You come on to the second kiln floor with the plan made. Kaelen has the tackle rigged and the first bolt-box open. You draw the
//  bolt with him; he goes down through the archive door (js/yard235.js plays that); the bell begins, the press falls, the smoke
//  comes up. You take the rope ahead of Tobiah Marsh. The lame proctor strikes the hinge; Vane shoots him; about forty Hollows come
//  in and turn malt that is not there. Vane rakes out his own fire. The other proctor has Tobiah by the neck for four counts, and
//  "Let go of the rope!", and he does. They cut the boy down. The press goes out on the cart.
//
//  WHO DECIDES     the book. Nothing you do or leave undone changes who is taken, who dies or what is saved. What is yours [PROPOSED]:
//    a bolt        use it, and stay by it: it comes out. Kaelen draws the first himself if you only stand there.
//    the rope      take it, and she goes up faster. Use it again, or walk off, and you have let go: she sinks a little and is held.
//    a sleeve      a Hollow comes with you off the tiles, as far as you like; and walks back when you let go.
//    the neck      get between them (use him, or strike): the press comes off for a count. It is four counts all the same.
//    No button is timed, nothing must be held down, nobody is shut in: the freight door is always open.
//  THE LINES       are the book's (Q: word for word, in its order); one is finished before the next begins. What is told between
//    them (N) is ours, after the page.
//  STAGES          0 none 1 bolts 2 archive 3 smoke 4 tackle 5 lame 6 forty 7 second 8 rope 9 cart 10 yard 11 done. Saved as one number,
//    G.flags.r235; a stage taken up again begins at its first beat. A save that has the press already, from before this, is done.
//  RAID235.stage() · is(s) · go(s) forward only, the host only · on(s | '*', fn({ stage, from, again })) · S (read it, never write it)
//  SEAMS           the room js/kiln235.js, the load js/load235.js, the figures js/figs235.js (they read e._r235 and e.r235), the archive
//    and the yard js/yard235.js: army/seam235.md. Each is asked for by name and may be missing.
//  CO-OP           the host's page plays it; the guest's puts up the same people itself and is told the rest (SYNC19.extend 'r235');
//    what the guest does goes over as 'p.r235'. A hold ends with whoever had it: gone, down, dead, or off the map.
//  No Math.random; counted in the game's own steps, so a card or a pause stops it.
// ============================================================
'use strict';

const RAID235 = (() => {
  const PI = Math.PI, HALF = PI / 2, TEXTS = [];
  const Q = (t) => t, N = (t) => { TEXTS.push(t); return t; };
  const NAMES = ['none', 'bolts', 'archive', 'smoke', 'tackle', 'lame', 'forty', 'second', 'rope', 'cart', 'yard', 'done'];
  const NUM = {}; NAMES.forEach((k, i) => { NUM[k] = i; });
  // [PROPOSED] every number: feet, seconds, cells
  const B = {
    BOLT: 3, KAELEN_BOLT: 24, OTHERS: 9,                       // a bolt drawn; Kaelen does it himself; the rest come out one by one
    UP: 5, LIFT: 0.12, LIFT_YOU: 0.32, LIFT_GUEST: 0.16, SINK: 0.6, HELD: 4.3,   // feet, and feet a second; what letting go costs; what one boy can hold
    WALK: 0.05, WALK_YOU: 0.05, LOW: -1.4, CART: 1.8,
    ROPE_NEAR: 1.9, BOLT_NEAR: 1.7, REACH: 2.1, SLEEVE: 0.62, BACK: 0.85, OFF: 1, OFFS: 3,
    TALK: 1, NUDGE: 14, AGAIN: 32, BELL: 2.4, HOT: 1.6, HOT_LEFT: 0.35,
  };
  const TX = {
    // told, between the page's own lines [PROPOSED wording, after the page]
    bolts: N('Eight coach-bolts through a stone bed. Kaelen has the plate off the first bolt-box, and he holds the spanner out to you.'),
    drew: N('It comes up out of the stone, as long as your forearm.'),
    drewHis: N('Kaelen puts his good shoulder to it himself, and it comes up out of the stone.'),
    stopped: N('But his hands have already stopped. He is looking at the door.'),
    more: N('Another. You put it with the first.'),
    seven: N('That is all eight. Tobiah has the slack out of the rope, and nobody has told him what to do next.'),
    archive: N('The door at the back of the kiln floor stands open, and there is a lamp at the foot of the steps.'),
    smoke: N('Smoke is coming up through the floor. The press is back on its bed, a little crooked, and the shift-bell will not stop.'),
    vaneUp: N('Vane comes up out of the stokehole stair, black to the elbows.'),
    face: N('He sees Kaelen\'s face.'),
    take: N('There is room for your hands on the rope, ahead of Tobiah\'s.'),
    clear: N('Five feet, to clear the side of the cart. Now they walk the block along the beam, toward the freight door.'),
    let: N('You let go. She sinks a little, turning, and Tobiah holds her.'),
    cartGo: N('She hangs halfway to the door. Vane lets go of the rope and runs to bring the cart round.'),
    inner: N('The inner door opens. It is the lame one. He does not come in. He puts his arm round the door-frame.'),
    hinge: N('He strikes his press on the iron of the hinge. Seven hundred and forty-one.'),
    alone: N('Kaelen\'s arm shuts to the collarbone and swings him off the rope. That leaves Tobiah with all of it.'),
    aloneYou: N('Kaelen\'s arm shuts to the collarbone and swings him off the rope. That leaves you and Tobiah with all of it.'),
    glass: N('Your own glass locks with it.'),
    shot: N('Vane fires from beside the cart. The proctor sits down in the doorway, and looks at his hand, and leans his head against the frame.'),
    feet: N('The press is still ringing in his fist. Behind him, in the passage, there are feet.'),
    smocks: N('They are not clerks. They have grey smocks on. They come round the dead man, two by two, and take the malt-shovels off their nails.'),
    malt: N('There is no malt. There has not been any for three years.'),
    bell: N('It is the shift-bell. Nobody has told them that it is ringing for anything else.'),
    soles: N('An old man, over the grate, steps back to begin his next row, and the soles of his feet stay where they were.'),
    back: N('Vane walks him to the wall, and lets go of him. The old man walks back.'),
    queue: N('Past Mags, across the yard, there are people on the last two benches. They have put their heads up to look at the chimney.'),
    rake: N('Vane goes down the stokehole stair three at a time. You hear the rake go in.'),
    small: N('At the corner of the stone bed there is a girl of about six. They have given her a hearth-broom, because the shovels are too long for her.'),
    stone: N('Kaelen lifts her on to the stone, which is cold. She goes on sweeping, in front of her, at the air. She holds her other hand out, shut, and there is nothing in it.'),
    water: N('Below, a great deal of water goes on to the coals.'),
    hatch: N('There is a man in grey oilcloth behind him, close, with a press to the side of his neck.'),
    off: N('You get your arm in, and the press comes off him. The proctor steps round you and puts it back.'),
    runs: N('He lets go. The press comes down and the rope goes up, all of it, and the proctor is standing in the loops.'),
    hands: N('It goes through your hands.'),
    hung: N('The press has stopped a hand\'s width above the tiles, turning a little, on the end of him.'),
    boy: N('He is about nineteen, and he has cut himself shaving. He looks at Kaelen upside down for what seems a good while. Then he leaves off looking.'),
    block: N('They cannot lower the press until he is out of the block. Mags goes up the wall-ladder one-handed, with the axe in her belt.'),
    strokes: N('It needs three strokes. Kaelen stands underneath, since somebody has to take him.'),
    under: N('They lay him by the wall. Vane comes up from below, grey all over, and brings the cart in under, and nobody says a word.'),
    marks: N('Tobiah is looking into his own two hands. There are a couple of red marks on the side of his neck.'),
    frown: N('He stops, and frowns, like somebody who has come into a room for something.'),
    bettis: N('The screaming comes in at the south door backward: Sable, bent double, with her good arm locked round Bettis Renn. A small neat old man holds the door wide with his back until they are through.'),
    sable: N('Sable comes in at the south door. A small neat old man has it open, and holds it wide with his back until she is through.'),
    floor: N('Then he sees his floor. Sable does not look back at him.'),
    strap: N('She wants a strap for the cart. Kaelen says there is one in the archive, and she goes down for it.'),
    out: N('Kaelen gets the woman over his right shoulder and goes out by the freight door. The cart goes after him.'),
    outAlone: N('Kaelen goes out by the freight door, and the cart goes after him.'),
    go: N('The freight door is open. Mags looks round for you.'),
    goBell: N('The Hollows have nearly finished the floor.'),
    hot: N('The tiles are hot through your boots.'),
    // what a thing is, under your eye
    lBolt1: N('The first bolt: draw it'), lBolt: N('A bolt: draw it'), lBolting: N('The bolt is turning. Stay by it'),
    lRope: N('The rope: take hold'), lRopeMine: N('You have the rope. Again: let her down'), lSleeve: N('A Hollow: take the sleeve'), lSleeveMine: N('You have the sleeve. Again: let go'),
    lSmall: N('A small girl with a hearth-broom'), lSecond: N('The proctor: get between them'), lDead: N('A proctor, dead'), lCart: N('The hand-cart, with the press on it'),
    people: { kaelen: 'Kaelen Vance', tobiah: 'Tobiah Marsh', mags: 'Mags Tennant', vane: 'Captain Vane', sable: 'Sable', bettis: 'Bettis Renn', quist: 'Registrar-General Quist' },
    // looked at
    kSmall: N('There is a number on her wrist, in blue, one of the high ones. The fingers of that hand are shut, quite firmly, and there is nothing in them. She does not take yours.'),
    kLame: N('He has walked four miles on that knee.'), kLaid: N('About nineteen. His mask lies on the floor with its silver side up.'),
    kRopeEarly: N('Tobiah has flaked the slack down behind him in long neat loops, so that no one should tread on it.'),
    kPress: N('Not this one. This one is on its bench, and the clerks are in and out. The one Kaelen means is on the kiln floor, bolted to stone, where nobody looks.'),
    kPressAfter: N('Another of them. There are forty more in the store.'),
    kMags: N('Mags fills the freight door, with a broken collarbone and a hand-axe. Nobody has ever come in past Mags.'),
    kTobiah: N('He does everything as if somebody were going to mark it.'),
    jGo: N('On the second kiln floor of the Malting, with Kaelen, Vane, Mags and Tobiah Marsh. The press is bolted to a stone bed, and it has eight bolts.'),
    jPress: N('We have an Office hand-press, tuned to 741, out of the Malting, and two proctors are dead for it. The ward went on sweeping. Now back to the Kestrel\'s mast-ladder at the south landing of Whisper-Grove.'),
  };
  const K = 'Kaelen: ', T = 'Tobiah: ', V = 'Vane: ';
  const spoken = (who, t) => who + '"' + t + '"';
  const LINES = {
    door: spoken(T, 'Sir. ' + Q('Sir, there\'s a door.')),
    bolts: spoken(K, Q('Bolts') + '.'),
    only: spoken(T, Q('Yes, sir. It\'s only — you said the Office keeps everything, and if they keep everything—')),
    marsh: spoken(K, Q('Bolts, Marsh.')),
    lit: spoken(V, Q('I\'ve lit it') + '. ' + Q('Don\'t look at me like that. Who sits still in a queue at a fire?')),
    hares: spoken(V, Q('They\'ll be over that wall like hares, the whole forty of them, and nobody will have the time to—')),
    what: spoken(V, Q('What?')),
    where: spoken(K, Q('Nothing. Where are we?')),
    dropped: spoken(T, Q('I dropped it once, sir') + '. ' + Q('I won\'t again.')),
    up: spoken(K, Q('Take her up') + '.'),
    ohNo: spoken(V, Q('Oh, no') + '.'),
    wont: spoken(K, Q('They won\'t stop off it') + '. ' + Q('They don\'t know to.')),
    getting: spoken(V, Q('They were getting up') + '. ' + Q('Look at them. They\'re getting up.')),
    sir: spoken(T, Q('Sir') + '.'),
    one: Q('One.'), two: Q('Two.'),
    let1: spoken(K, Q('Marsh! Let go!')),
    three: Q('Three.'),
    let2: spoken(K, Q('Tobiah. Let go of the rope!')),
    four: Q('Four.'),
    name: spoken(K, Q('Marsh') + '. ' + Q('What\'s your name?')),
    tobiah: spoken(T, Q('Tobiah Marsh, sir.') + ' ' + Q('Junior engineer. Night shift. I\'m all right, sir, he only just—')),
    right: spoken(T, Q('I\'m all right') + '.'),
    step: spoken('Quist: ', Q('Mind the step') + '.'),
  };

  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('raid235: ' + k + ' failed', e); } catch (x) { /* none */ } } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.player && !!G.flags;
  const F = () => G.flags, cam = () => Engine.cam, dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by), cl = (v, a, b) => Math.max(a, Math.min(b, v));
  const SY = () => (typeof SYNC19 === 'object' && SYNC19 ? SYNC19 : null);
  const guest = () => { try { const y = SY(); return !!(y && y.isGuest()); } catch (e) { return false; } };
  const partner = () => { try { const y = SY(), g = y && y.isHost() ? y.guestState() : null; if (!g || g.map !== G.mapId) return null; const p = typeof PARTNER19 === 'object' && PARTNER19 && PARTNER19.S; return p && (p.down || p.paused || !p.active) ? null : g; } catch (e) { return null; } };
  const mod = (k) => { const m = typeof window !== 'undefined' ? window[k] : null; return m && typeof m === 'object' ? m : null; };
  const ask = (k, f, ...a) => { const m = mod(k); if (m && typeof m[f] === 'function') try { return m[f](...a); } catch (e) { warnOnce(k + '.' + f, e); } return undefined; };

  // ================================================================ the room: js/kiln235.js's places, or the same ones written here
  const YARD = 'p61_yard', MALT = 'malting';
  const HERE = {
    bed: [7.5, 10.5], bedW: [6.3, 10.5], bedE: [8.7, 10.5], bedS: [7.5, 11.5], onBed: [7.95, 10.25], freight: [8.35, 3.7], door: [7.5, 3.5], cart: [7.5, 2.2], cartUnder: [7.5, 7.1],
    inner: [7.5, 16.4], hinge: [8.05, 16.75], passage: [7.5, 17.5], archive: [2.5, 16.4], hatch: [13.6, 10.5], ring: [12.6, 10.5], behind: [13.15, 10.5], stoke: [1.5, 6.9], wall: [1.45, 11.5], ladder: [9.4, 4.3], laid: [3.2, 15.9],
    rope: [[11.2, 10.5], [10.4, 10.5], [9.6, 10.5]],
    bolts: [[6.72, 11.05], [6.72, 10.5], [6.72, 9.95], [7.5, 9.95], [8.28, 9.95], [8.28, 10.5], [8.28, 11.05], [7.5, 11.05]],
  };
  const A = (k) => { const m = mod('KILN235'), p = m && m.AT && m.AT[k]; return p || HERE[k]; };
  const map = () => (mod('KILN235') && mod('KILN235').MAP) || 'p235_kiln';
  const FOOT = () => (mod('KILN235') && mod('KILN235').FOOT) || 0.175;
  const here = () => hasG() && !!G.map && G.mapId === map();
  const yAt = (along) => 10.5 + (3.6 - 10.5) * along;
  const BLOCK = () => [A('bed')[0], yAt(0.5)];

  // ================================================================ the stage
  const S = {
    stage: 0, k: '', t: 0, fire: 0, smoke: 0, bell: false, count: 0, line: 0,
    load: { h: 0, along: 0, hold: [], run: false }, bolts: [false, false, false, false, false, false, false, false], work: { host: null, guest: null }, hold: { host: false, guest: false }, ft: -1, pt: 0,
  };
  let i = 0;                       // the beat, in its stage
  let fresh = false;               // just come in: whoever is here is where he is about it, not on his way there
  const hears = [];
  const num = (s) => (typeof s === 'string' ? (s in NUM ? NUM[s] : -1) : Number.isFinite(+s) ? +s | 0 : -1);
  let far = null;                  // on the guest's page: what the host last said
  function stage() {
    if (!hasG()) return 0;
    if (far && guest()) return far.s;
    const f = F(), n = cl(Number(f.r235) | 0, 0, 11);
    return n >= NUM.cart ? n : f.press_taken || f.part4 ? NUM.done : n;      // (taken before there was a kiln floor, or by another way: it is done)
  }
  const is = (s) => stage() === num(s), name = () => NAMES[stage()];
  const plan = () => { const f = F(); return !!(f.part3 && f.wg_plan && !f.press_taken && !f.part4); };
  function tell(n, from, again) { for (const [s, fn] of hears) if (s === '*' || s === n) try { fn({ stage: n, from, again: !!again }); } catch (e) { warnOnce('a listener at ' + NAMES[n], e); } }
  function on(s, fn) { if (typeof fn !== 'function') return; const n = s === '*' ? '*' : num(s); if (n === '*' || n >= 0) hears.push([n, fn]); }
  function go(s) {
    if (!hasG() || guest()) return false; const n = num(s), from = stage(); if (n <= from || n > NUM.done) return false;
    F().r235 = n; begin(from, false); return true;
  }
  function begin(from, again) {
    const n = stage(); S.stage = n; i = 0; S.k = ''; S.t = 0; S.count = 0; S.pt = 0; hush(); idle = 0; off = { t: 0, n: 0 };
    if (again) { drop(); for (const q in led) delete led[q]; }
    if (n !== NUM.bolts && n !== NUM.archive) { S.work.host = S.work.guest = null; }
    const L = S.load; L.run = n === NUM.rope && !!again;
    if (n <= NUM.smoke) { L.h = 0; L.along = 0; } else if (n === NUM.tackle && again) { L.h = 0; L.along = 0; } else if (n >= NUM.lame && n <= NUM.rope) { if (again) L.h = B.UP; L.along = 0.5; } else if (n >= NUM.cart && again) { L.h = B.LOW; L.along = 0.5; } if (n === NUM.cart && !F().press_taken) L.run = true;
    if (again || n <= NUM.bolts) S.bolts.fill(n >= NUM.archive); if (n === NUM.archive) S.bolts.fill(false, 1); if (n >= NUM.archive) S.bolts[0] = true; if (n >= NUM.smoke) S.bolts.fill(true);
    if (n < NUM.forty) S.ft = -1; else if (again || S.ft < 0) S.ft = n === NUM.forty ? 0 : 60;
    if (n === NUM.cart && again && F().press_taken) i = beats().findIndex((b) => b.k === 'name');
    doors(n);
    if (here()) { people(again || fresh); open(); }
    tell(n, from, again);
  }
  const doors = (n) => { ask('KILN235', 'open', 'inner', n >= NUM.lame); ask('KILN235', 'open', 'hatch', n >= NUM.second); ask('KILN235', 'open', 'archive', n >= NUM.archive || (n === NUM.bolts && S.k === 'gone')); };

  // ================================================================ the lines: one at a time, in turn
  let queue = [], now = null, left = 0;
  function hush() { queue = []; left = 0; now = null; }
  const long = (t) => cl(1.1 + t.length * 0.046, 1.8, 7.5) * B.TALK;                  // (B.TALK is a test's: everybody speaks fast)
  function say(t, cls, secs) { queue.push([t, cls == null ? (/^\w+: "/.test(t) ? 'voice' : '') : cls, secs || long(t)]); }
  const quiet = () => !queue.length && left <= 0;
  function talk(dt) {
    if (left > 0) { left -= dt; if (left > 0) return; left = 0; now = null; }
    const q = queue.shift(); if (!q) return;
    now = q[0]; left = S.line = q[2]; idle = 0;
    try { msg(q[0], q[1], (q[2] + 1.6) * 1000); } catch (e) { warnOnce('say', e); }
    if (q[1] !== 'voice') try { const y = SY(); if (y && y.isHost()) y.tellGuest(q[0], q[1]); } catch (e) { /* alone */ }   // (a line of cls 'voice' goes over by itself)
  }
  // a word about a thing you looked at waits for nobody and speaks over nobody: only when it is quiet
  const aside = (who, t) => { if (who === 'guest') { try { SY().tellGuest(t, ''); } catch (e) { /* gone */ } } else if (quiet()) say(t); };
  const sfx = (k, ...a) => { try { const f = Audio_.sfx[k]; if (f) f(...a); } catch (e) { /* silent */ } };

  // ================================================================ the beats. Each: k, lines said as it begins, each(dt, t), done(t). A beat never ends with somebody still speaking
  let idle = 0, off = { t: 0, n: 0 };
  const ring = (dt, t) => { if (Math.floor(t / 1.15) !== Math.floor((t - dt) / 1.15)) sfx('press'); };      // it goes on ringing in his fist
  const you = () => S.hold.host, both = () => (S.hold.host ? 1 : 0) + (S.hold.guest ? 1 : 0);
  const BEATS = {
    bolts: [
      { k: 'bolt', says: () => [TX.bolts, LINES.door, LINES.bolts, LINES.only, LINES.marsh], nudge: TX.bolts, each: (dt, t) => { if (t > B.KAELEN_BOLT && !S.bolts[0] && !S.work.host && !S.work.guest) { S.bolts[0] = true; sfx('hit'); say(TX.drewHis); } }, done: () => S.bolts[0] },
      { k: 'gone', says: () => [TX.stopped], enter: () => ask('KILN235', 'open', 'archive', true), done: (t) => t > 4 },
    ],
    archive: [{ k: 'below', nudge: TX.archive, each: (dt, t) => {
      const n = S.bolts.filter(Boolean).length; if (n < 8 && t > n * B.OTHERS) { S.bolts[S.bolts.indexOf(false)] = true; sfx('hit'); if (n === 7) say(TX.seven); }
      // (without js/yard235.js the scene of the voice is js/pumps58.js's card: heard there, it is over)
      if (!(mod('YARD235') && mod('YARD235').arm) && Number(F().p58) >= 1 && t > 6) go('smoke');
    }, done: () => false }],
    smoke: [
      { k: 'up', says: () => [TX.smoke, TX.vaneUp, LINES.lit, LINES.hares], done: () => true },
      { k: 'face', says: () => [TX.face, LINES.what, LINES.where], done: () => true },
      { k: 'again', says: () => [LINES.dropped, LINES.up], done: () => true },
    ],
    tackle: [
      { k: 'lift', says: () => [TX.take], nudge: TX.take, each: (dt) => {
        if (sink > 0) { const q = Math.min(sink, dt * B.SINK); sink -= q; S.load.h = Math.max(0, S.load.h - q); return; }
        S.load.h = Math.min(B.UP, S.load.h + dt * (B.LIFT + (you() ? B.LIFT_YOU : 0) + (S.hold.guest ? B.LIFT_GUEST : 0)));
      }, done: () => S.load.h >= B.UP - 1e-6 },
      { k: 'along', says: () => [TX.clear], each: (dt) => { S.load.along = Math.min(0.5, S.load.along + dt * (B.WALK + (both() ? B.WALK_YOU : 0))); }, done: () => S.load.along >= 0.5 - 1e-6 },
      { k: 'halfway', says: () => [TX.cartGo], done: (t) => t > 2 },
    ],
    lame: [
      { k: 'frame', says: () => [TX.inner], enter: () => sfx('door'), done: (t) => t > 3 },
      { k: 'strike', says: () => [TX.hinge, both() ? TX.aloneYou : TX.alone].concat(G.player.glassed ? [TX.glass] : []), enter: () => { sfx('press'); if (G.player.glassed) G.glassLock = Math.max(G.glassLock, 8); }, each: ring, done: (t) => t > 4 },
      { k: 'shot', says: () => [TX.shot], enter: () => { sfx('shot'); try { addNoise(3); } catch (e) { /* none */ } }, each: ring, done: (t) => t > 5 },
      { k: 'feet', says: () => [TX.feet], done: (t) => t > 3 },
    ],
    forty: [
      { k: 'in', says: () => [TX.smocks, TX.malt, TX.bell], done: (t) => t > 17 },
      { k: 'soles', says: () => [LINES.ohNo, TX.soles], done: (t) => t > 5 },
      { k: 'walked', says: () => [TX.back, LINES.wont], done: (t) => t > 7 },
      { k: 'queue', says: () => [TX.queue, LINES.getting], done: () => true },
      { k: 'rake', says: () => [TX.rake, TX.small, TX.stone], done: (t) => t > 13 },
      { k: 'water', says: () => [TX.water], enter: () => sfx('door'), done: (t) => t > 5 },
    ],
    second: [
      { k: 'sir', says: () => [LINES.sir, TX.hatch], done: () => true },
      { k: 'count', enter: () => { S.pt = 0; S.count = 0; sfx('press'); }, each: (dt) => {
        if (off.t > 0) { off.t -= dt; return; }                                       // the press is off him: nothing is counted, and nothing is taken back
        const p0 = S.pt; ring(dt, S.pt + dt); S.pt = Math.min(4, S.pt + dt); S.count = Math.min(4, 1 + Math.floor(S.pt));
        for (const [at, l] of [[1.25, LINES.let1], [2.3, LINES.let2]]) if (p0 < at && S.pt >= at) say(l, 'voice', 0.9);
      }, done: () => S.pt >= 4 },
    ],
    rope: [
      { k: 'runs', says: () => (both() ? [TX.runs, TX.hands] : [TX.runs]), enter: () => { S.count = 0; drop(); S.load.run = true; sfx('swing'); }, each: (dt, t) => { const L = S.load; const h0 = L.h; L.h = Math.max(B.LOW, L.h - dt * (3 + 9 * t)); if (L.h <= B.LOW && h0 > B.LOW) sfx('crack'); }, done: (t) => t > 3 },
      { k: 'hung', says: () => [TX.hung, TX.boy], done: (t) => t > 9 },
      { k: 'still', done: (t) => t > 2.5 },
    ],
    cart: [
      { k: 'ladder', says: () => [TX.block], done: (t) => t > 4 },
      { k: 'strokes', says: () => [TX.strokes], each: (dt, t) => { for (const a of AXE) if (t >= a + 0.45 && t - dt < a + 0.45) sfx('hit'); }, done: (t) => t > AXE[2] + 1.4 },
      { k: 'under', says: () => [TX.under], enter: () => { S.load.run = false; }, nudge: TX.take, each: (dt, t) => { if (t > 4) S.load.h = Math.min(B.CART, S.load.h + dt * (B.LIFT * 3 + (you() ? B.LIFT_YOU : 0) + (S.hold.guest ? B.LIFT_GUEST : 0))); }, done: (t) => t > 9 && S.load.h >= B.CART - 1e-6 },
      { k: 'on', enter: () => { drop(); taken(); }, done: (t) => t > 2 },
      { k: 'name', says: () => [TX.marks, LINES.name, LINES.tobiah, TX.frown, LINES.right], done: () => true },
      { k: 'step', says: () => [withBettis() ? TX.bettis : TX.sable, LINES.step, TX.floor], enter: () => sfx('door'), done: (t) => t > 6 },
      { k: 'strap', says: () => [TX.strap], done: (t) => t > 4 },
      { k: 'out', says: () => [withBettis() ? TX.out : TX.outAlone], done: (t) => t > 7 },
      { k: 'ready', nudge: () => (nudges % 2 ? TX.goBell : TX.go), done: () => false },
    ],
  };
  const AXE = [1.2, 2.9, 4.6];
  let sink = 0, nudges = 0;
  const beats = () => BEATS[NAMES[S.stage]] || [];
  const withBettis = () => { const f = F(); return !!((f.bettis_awake || f.bettis_kept_awake) && !f.bettis_put_back); };
  // the press is ours: what the bolted one in the pressing room used to give (js/grove.js wgPress)
  function taken() {
    const f = F(); if (f.press_taken) return;
    f.press_taken = true; f.malting_alarm = true;
    try { G.give('press741'); questXp(80); sfx('pickup'); journal('main', TX.jPress); } catch (e) { warnOnce('the press', e); }
  }
  function open() {   // a beat begins
    const b = beats()[i]; S.k = b ? b.k : ''; S.t = 0; idle = 0; nudges = 0; if (!b || guest()) return;
    if (b.enter) b.enter(); if (b.says) for (const l of b.says()) say(l);
  }
  function run(dt) {
    const n0 = S.stage, b = beats()[i]; if (!b) return;
    S.t += dt; if (b.each) b.each(dt, S.t); if (S.stage !== n0 || !here()) return;
    if (b.done(S.t) && quiet()) { if (++i < beats().length) open(); else go(S.stage + 1); return; }
    // nobody is told what to do from a list: when you have stood a while, somebody there shows you
    idle += dt; if (b.nudge && quiet() && idle > (nudges ? B.AGAIN : B.NUDGE)) { const t = typeof b.nudge === 'function' ? b.nudge() : b.nudge; if (!S.hold.host && !S.work.host) say(t); nudges++; idle = 0; }
  }

  // ================================================================ what the two of you may do
  const led = {};                                            // a Hollow off his row: { by: 'host' | 'guest' | 'vane' | 'kaelen' | '', x, y }
  const whereIs = (who) => (who === 'host' ? cam() : who === 'guest' ? partner() : who === 'vane' || who === 'kaelen' ? ent(who) : null);
  function drop(who) { for (const w of who ? [who] : ['host', 'guest']) { S.hold[w] = false; S.work[w] = null; for (const q in led) if (led[q].by === w) led[q].by = ''; } }
  function act(who, verb, n) {
    const p = whereIs(who), s = S.stage; if (!p || !here()) return;
    const near = (x, y, r) => dist(p.x, p.y, x, y) <= r;
    if (verb === 'bolt') {
      if ((s !== NUM.bolts && s !== NUM.archive) || !(n >= 0 && n < 8) || S.bolts[n] || (s === NUM.bolts && n !== 0) || !near(...A('bolts')[n], B.BOLT_NEAR + 0.4)) return;
      drop(who); S.work[who] = { n, t: 0 }; idle = 0;
    } else if (verb === 'rope') {
      if (S.hold[who]) { S.hold[who] = false; if (S.k === 'lift') { sink = B.SINK; if (who === 'host') aside(who, TX.let); } idle = 0; return; }
      if (!ropeOut()) { aside(who, TX.kRopeEarly); return; }
      if (!near(...spot(who), B.ROPE_NEAR + 0.4)) return;
      drop(who); S.hold[who] = true; idle = 0;
    } else if (verb === 'sleeve') {
      const mine = Object.keys(led).find((q) => led[q].by === who); if (mine != null) { led[mine].by = ''; return; }
      const e = ent('hollow', n) || ent('oldman', n); if (!e || !near(e.x, e.y, B.REACH + 0.6)) return;
      drop(who); led[n] = { by: who, x: e.x, y: e.y };
    } else if (verb === 'between') {
      if (S.k !== 'count' || off.t > 0 || off.n >= B.OFFS || S.pt > 3.2) return; const e = ent('second'); if (!e || !near(e.x, e.y, B.REACH + 0.6)) return;
      off = { t: B.OFF, n: off.n + 1 }; sfx('glasshit'); if (off.n === 1) aside(who, TX.off);
    } else if (verb === 'look') { const t = LOOK[n]; if (t) aside(who, TX[t]); }
  }
  const LOOK = { small: 'kSmall', lame: 'kLame', second: 'kLaid', mags: 'kMags', tobiah: 'kTobiah' };
  const ropeOut = () => S.stage >= NUM.tackle && (S.stage <= NUM.second || S.k === 'under');
  const spot = (who) => A('rope')[who === 'guest' ? 2 : 1];
  function holds(dt) {
    for (const who of ['host', 'guest']) {
      const p = whereIs(who), w = S.work[who];
      if (!p || (who === 'host' && G.dead)) { if (S.hold[who] || w || Object.values(led).some((q) => q.by === who)) { if (S.hold[who] && S.k === 'lift') sink = B.SINK; drop(who); } continue; }
      if (S.hold[who] && (!ropeOut() || dist(p.x, p.y, ...spot(who)) > B.ROPE_NEAR + 0.5)) { S.hold[who] = false; if (S.k === 'lift') { sink = B.SINK; aside(who, TX.let); } }
      if (w) {
        if (S.bolts[w.n] || dist(p.x, p.y, ...A('bolts')[w.n]) > B.BOLT_NEAR + 0.6) S.work[who] = null;
        else if ((w.t += dt) >= B.BOLT) { S.work[who] = null; const n = S.bolts.filter(Boolean).length; S.bolts[w.n] = true; sfx('hit'); say(n === 7 ? TX.seven : n ? TX.more : TX.drew); }
      }
    }
    // the tiles are hot over the grate: it is felt, and it never kills [PROPOSED]
    if (S.stage === NUM.forty && S.fire > 0.6 && !G.dead && dist(cam().x, cam().y, A('bed')[0], A('bed')[1] + 1.6) < 2.6) { hot += dt; if (hot > B.HOT) { hot = 0; const p = G.player; if (p.hp > p.hpMax * B.HOT_LEFT) { p.hp = Math.max(p.hpMax * B.HOT_LEFT, p.hp - 1); G.hurtT = 0.15; } if (!felt && quiet()) { felt = true; say(TX.hot, 'warn'); } } } else hot = 0;
  }
  let hot = 0, felt = false;

  // ================================================================ the people. Both pages work out the same from the stage, the beat and its time; only a led Hollow is told
  const PROPS = new Set(['bolt', 'rope', 'press']), SPRITE = { lame: 'proctor', second: 'proctor', bettis: 'hollow', small: 'hollow', oldman: 'hollow' };
  const ent = (key, n) => (here() ? G.ents.find((e) => e && e._r235 === key && !e.hidden && (n == null || (e.r235 && e.r235.i === n))) || null : null);
  const toward = (x, y, p) => Math.atan2(p[1] - y, p[0] - x);
  const inMalt = (n) => n >= NUM.forty;
  // what each is about: [place, act, what he looks at, pace, put there at once]. Nobody named is nobody there
  function about() {
    const s = S.stage, k = S.k, t = S.t, W = {}, L = [A('bed')[0], yAt(S.load.along)], bed = A('bed'), ring = A('ring'), rope = A('rope');
    const put = (who, at, a, look, v, set) => { W[who] = { at, a, look, v: v || 1.5, set: !!set }; };
    const step = (t0, a) => a.reduce((r, q) => (t0 >= q[0] ? q[1] : r), a[0][1]);
    if (s === 0 || s === NUM.yard) return W;
    const mags = () => put('mags', A('freight'), 'door', bed), tob = (a, look) => put('tobiah', ring, a, look || L);
    if (s <= NUM.archive) {
      mags(); tob(s === NUM.archive ? 'hold' : 'flake');
      if (s === NUM.bolts) { put('kaelen', A('bedW'), k === 'gone' ? 'stand' : 'bolts', k === 'gone' ? A('archive') : bed); put('vane', step(t % 40, [[0, [1.9, 13.6]], [10, [1.9, 9.6]], [20, [12.6, 14.2]], [30, [10.6, 15.9]]]), 'poke', step(t % 40, [[0, [0.5, 13.6]], [10, [0.5, 9.6]], [20, [15, 14.2]], [30, [10.6, 18]]])); }
      else { if (t < 9 && dist(px('kaelen')[0], px('kaelen')[1], ...A('archive')) > 0.3) put('kaelen', A('archive'), 'walk', A('archive')); if (t < 12 && dist(px('vane')[0], px('vane')[1], ...A('stoke')) > 0.3) put('vane', A('stoke'), 'walk', A('stoke')); }
    } else if (s === NUM.smoke) {
      mags(); tob('flake'); put('kaelen', A('bedE'), 'stand', k === 'again' ? ring : A('stoke'), 2.4); put('vane', [A('stoke')[0] + 0.7, A('stoke')[1] + 0.6], 'stand', A('bedE'));
    } else if (s === NUM.tackle) {
      mags(); tob('haul'); put('kaelen', rope[0], 'haul', L); k === 'halfway' ? put('vane', [8.1, 2.7], 'walk', A('cart'), 3) : put('vane', [13.2, 10.5], 'haul', L, 2.6);
    } else {
      // from the lame one on
      const late = s >= NUM.cart, vaneAt = [8.1, 2.9];
      if (!late || ['ladder'].includes(k)) mags();
      if (s === NUM.lame) {
        put('lame', A('hinge'), k === 'frame' ? 'frame' : k === 'strike' ? 'strike' : k === 'shot' ? (t < 3.2 ? 'shot' : 'dead') : 'dead', L, 1.2);
        put('kaelen', rope[0], k === 'frame' ? 'haul' : 'down', k === 'frame' ? A('hinge') : [rope[0][0], 17]); tob('hold'); put('vane', vaneAt, k === 'shot' && t < 2.4 ? 'shoot' : 'stand', A('hinge'), 3);
      } else {
        put('lame', A('hinge'), 'dead', L, 1.2);
        const kept = s > NUM.forty || (s === NUM.forty && (k === 'water' || (k === 'rake' && t > 9))); kidUp = kept && !(s === NUM.done && !(Number(F().r235) >= NUM.done));
        if (s === NUM.forty) {
          tob('hold');
          if (k === 'in') put('kaelen', rope[0], t < 11 ? 'down' : 'push', L);
          else if (k === 'soles') { put('kaelen', rope[0], 'stand', bed); }
          else if (k === 'walked' || k === 'queue') { const e = t < 3 ? [9.9, 12.6] : [10.6, 15.6]; put('kaelen', k === 'queue' ? [9.9, 12.6] : e, t < 3 || k === 'queue' ? 'stand' : 'lead', bed, 1.1); }
          else if (k === 'rake') { put('kaelen', t < 5 ? [10.2, 15.7] : [8.75, 9.6], t < 5 ? 'lead' : t < 9 ? 'stand' : t < 11.5 ? 'lift' : 'stand', bed, 1.6); }
          else put('kaelen', [8.9, 9.3], 'stand', A('onBed'));
          if (k === 'in') put('vane', vaneAt, t < 8 ? 'stand' : 'walk', bed, 2);
          else if (k === 'soles') put('vane', [7, 12.4], 'walk', bed, 2.8);
          else if (k === 'walked') put('vane', t < 4 ? [2.3, 12.6] : [6.9, 5], t < 4 ? 'lead' : 'walk', bed, 1.9);
          else if (k === 'queue') put('vane', [6.9, 5], 'stand', [7.6, 0]);
          else if (k === 'rake' && t < 2.6) put('vane', A('stoke'), 'walk', A('stoke'), 3.4);
        } else if (s === NUM.second) {
          tob(k === 'count' ? 'pressed' : 'hold'); put('second', off.t > 0 ? [A('behind')[0] + 0.3, A('behind')[1] - 0.35] : A('behind'), k === 'count' && !(off.t > 0) ? 'press' : 'behind', ring, 1.6, k === 'sir'); put('kaelen', k === 'sir' ? [8.9, 9.3] : [9.6, 11.6], 'stand', ring, 1.1);
        } else if (s === NUM.rope) {
          tob(k === 'still' ? 'hands' : 'letgo'); put('kaelen', [8.9, 8.2], 'stand', BLOCK(), 1.6); hang(put, k === 'runs' ? t : 9);
        } else if (s === NUM.cart) {
          const bl = BLOCK(), out = ['out', 'ready'].includes(k), after = ['name', 'step', 'strap', 'out', 'ready'].includes(k);
          if (!(out && (k === 'ready' || t > 5))) put('tobiah', out ? A('door') : k === 'under' ? ring : after ? [11.4, 9.8] : ring, k === 'under' ? 'haul' : 'hands', k === 'name' ? [9.2, 9.6] : L, 1.7);
          const st = AXE.filter((a) => t >= a).length;
          if (k === 'ladder' || k === 'strokes') { put('kaelen', [bl[0] + 0.35, bl[1] + 0.35], 'under', bl, 1.6); hang(put, 9); }
          if (k === 'ladder' && t > 1.5) put('mags', A('ladder'), 'ladder', bl); if (k === 'strokes') put('mags', A('ladder'), st ? 'axe:' + st : 'ladder', bl);
          if (k === 'under' || after || k === 'on') { put('second', A('laid'), 'laid', A('wall'), 3, true); if (!out) put('mags', A('freight'), 'door', bed, 2); }
          if (k === 'under') { put('kaelen', t < 3 ? [4, 15.2] : [9.6, 9.4], 'stand', t < 3 ? A('laid') : bl, 2.6); put('vane', t < 4 ? [2.6, 7.8] : [bl[0] + 0.1, bl[1] - 1.5], 'walk', bl, 2.4); }
          if (k === 'on' || k === 'name') { put('kaelen', [9.6, 9.4], 'dead', k === 'name' ? [11.4, 9.8] : bl, 1.6); if (k === 'on') put('vane', [bl[0] + 0.1, bl[1] - 1.5], 'stand', bl); else if (t < 5) put('vane', A('cart'), 'walk', A('cart'), 1.6); }
          if (k === 'step' || k === 'strap') {
            put('kaelen', [8.6, 12.4], 'dead', A('inner'), 1.4); put('quist', [A('inner')[0] + 0.62, A('inner')[1] - 0.1], k === 'step' && t < 5 ? 'door' : k === 'step' ? 'step' : 'stand', k === 'strap' ? BLOCK() : [6.5, 13], 1.2, k === 'step' && t < 0.1);
            const b = withBettis(), sy = k === 'step' ? Math.max(13.4, 17.4 - t * 0.7) : 13.4;
            if (k === 'step') put('sable', [7.1, sy], b ? 'backing' : 'walk', b ? [7.1, 18] : [7.1, 0], 0.72, t < 0.1); else if (dist(...px('sable'), ...A('archive')) > 0.3) put('sable', A('archive'), 'walk', A('archive'), 1.8);
            if (b) put('bettis', [7.2, (k === 'step' ? sy : 13.4) + 0.55], 'heels', [7.2, 0], 0.72, t < 0.1);
          }
          if (out) {
            put('quist', [A('inner')[0] + 0.62, A('inner')[1] - 0.1], 'stand', BLOCK(), 1.2, k === 'ready');
            if (k === 'out' && dist(...px('kaelen'), ...A('door')) > 0.35) put('kaelen', A('door'), withBettis() ? 'carry' : 'walk', A('door'), 1.6); if (k === 'out') put('mags', A('freight'), 'cart', A('cart')); else mags();
          }
        } else if (s === NUM.done && Number(F().r235) >= NUM.done) put('second', A('laid'), 'laid', A('wall'), 3, true);
        if (s === NUM.done && !(Number(F().r235) >= NUM.done)) delete W.lame;                                     // a save from before this: there was no fight in this room
      }
    }
    return W;
  }
  let kidUp = false;
  // the second proctor, from the loops to the block: along the tiles on his back, then up, feet first
  function hang(put, t) {
    const T0 = 0.25, T1 = 0.8, T2 = 1.35, bl = BLOCK(), from = A('behind'), u = cl((t - T0) / (T1 - T0), 0, 1), up = cl((t - T1) / (T2 - T1), 0, 1);
    const m = load && load.taken ? load.taken() : null;
    if (m && t < 9) { put('second', [m.x, m.y], m.up || m.u >= 0.98 ? 'hung' : 'dragged', [bl[0], bl[1] - 2], 1, true); hungUp = m.up || m.u >= 0.98 ? 1 : 0; return; }
    put('second', [from[0] + (bl[0] - from[0]) * u, from[1] + (bl[1] - from[1]) * u], up > 0 ? 'hung' : 'dragged', [bl[0], bl[1] - 2], 1, true); hungUp = up;
  }
  let hungUp = 0;
  const px = (who) => { const p = POS[who]; return p ? [p.x, p.y] : [99, 99]; };
  const POS = {};                                            // where each is, and since when he does what he does
  function people(again) { if (!here()) return; if (again) for (const k in POS) delete POS[k]; place(0, !!again); }
  function figure(key, n, sprite) {
    const e = { kind: 'deco', sprite, x: 0, y: 0, scale: key === 'small' && sprite === 'hollow' ? 0.62 : 1, solid: false, radius: 0.28, facing: 0, yOff: 0, transient: true, _decor: true, _fx19: true, _own19: true, _r235: key, r235: { act: 'stand', t: 0, i: n }, use: 'r235', label: '' };
    G.map.entities.push(e); return e;
  }
  const LIKE = (k, other) => { const m = mod('FIGS235'), q = m && typeof m.make === 'function' ? ask('FIGS235', 'make', k, 0, 0) : null; return q && q.sprite && Engine.sprites && Engine.sprites[q.sprite] ? q.sprite : other; };
  const drawn = new Map();                                   // key -> its entity on this map
  function up(key, n, sprite) { const id = key + ':' + n; let e = drawn.get(id); if (!e || !G.ents.includes(e)) { e = figure(key, n, PROPS.has(key) ? sprite : LIKE(key, sprite)); drawn.set(id, e); } return e; }
  function clear(m) { drawn.clear(); const L = m && m.entities; if (!L) return; for (let q = L.length - 1; q >= 0; q--) if (L[q] && L[q]._r235) L.splice(q, 1); }
  // on foot, and round the stone
  function walkTo(p, to, v, dt) {
    let l = v * dt; const d = dist(p.x, p.y, to[0], to[1]); if (d <= l || d < 1e-4) { p.x = to[0]; p.y = to[1]; return true; }
    let dx = (to[0] - p.x) / d, dy = (to[1] - p.y) / d; const c = A('bed'), rx = p.x - c[0], ry = p.y - c[1], r = Math.hypot(rx, ry * 1.25) || 1, R = 1.2;
    if (r < R + 0.25 && d > 0.5 && rx * dx + ry * dy < 0 && dist(to[0], to[1], c[0], c[1]) > 1.05) { const s = rx * dy - ry * dx >= 0 ? 1 : -1, m = Math.hypot(rx, ry) || 1; dx = -ry / m * s; dy = rx / m * s; }
    p.x += dx * l; p.y += dy * l; return false;
  }
  function doing(e, act, dt) { const [a] = act.split(':'), q = e.r235; if (e._r235a !== act) { e._r235a = act; q.act = a; q.t = 0; } else q.t += dt; }
  function place(dt, set) {
    const W = about();
    for (const k in POS) if (!W[k]) { delete POS[k]; const e = drawn.get(k + ':0'); if (e) e.hidden = true; }
    for (const k in W) {
      const w = W[k], e = up(k, 0, SPRITE[k] || k); let p = POS[k];
      if (!p) { p = POS[k] = { x: w.at[0], y: w.at[1] }; if (!set && !w.set) { const from = ENTERS[k]; if (from) { const a = A(from); p.x = a[0]; p.y = a[1]; } } }
      if (w.set || set) { p.x = w.at[0]; p.y = w.at[1]; }
      const there = w.set || set || walkTo(p, w.at, w.v, dt), x0 = e.x, y0 = e.y; e.x = p.x; e.y = p.y; e.hidden = false;
      doing(e, there || CARRIES.has(w.a) ? w.a : 'walk', dt); if (k === 'tobiah' && w.a === 'pressed') e.r235.t = S.pt;
      e.facing = there || !(dist(x0, y0, e.x, e.y) > 1e-4) ? toward(e.x, e.y, w.look) : w.a === 'backing' ? Math.atan2(y0 - e.y, x0 - e.x) : Math.atan2(e.y - y0, e.x - x0);
      e.yOff = k === 'second' && w.a === 'hung' ? -hip() * hungUp : k === 'mags' && /^(ladder|axe)/.test(w.a) && there ? -(0.9 - 0) : 0;
      e.label = TX.people[k] || (k === 'second' && S.stage === NUM.second ? TX.lSecond : k === 'lame' && S.stage <= NUM.lame && S.k !== 'feet' ? '' : TX.lDead);
    }
    ward(dt, set); things();
  }
  const ENTERS = { vane: 'stoke', kaelen: 'archive', lame: 'passage', sable: 'passage', quist: 'passage', bettis: 'passage' }, CARRIES = new Set(['lead', 'carry', 'backing', 'heels', 'walk', 'frame']);
  const hip = () => { const m = mod('FIGS235'), b = mod('KILN235'), z = b && b.BEAM ? b.BEAM.z - 0.18 : 1.9; return Math.max(0, z - (m && Number.isFinite(m.HIP) ? m.HIP : 0.5)); };

  // ---------------------------------------------------------------- the forty: where each is at a time, from the time alone; unless somebody has him by the sleeve
  let homes = null;
  function rows() {
    const m = mod('KILN235'), R = m && typeof m.rows === 'function' ? ask('KILN235', 'rows') : null, out = [];
    const L = Array.isArray(R) && R.length ? R : Array.from({ length: 12 }, (_, q) => { const y = 5.2 + q * 0.95; return y > 9.2 && y < 11.8 ? { y, x0: 2, x1: 5.9 } : { y, x0: y < 7 ? 3 : 2, x1: 12.2 }; });
    const parts = []; for (const q of L) if (q.gap) { parts.push({ y: q.y, x0: q.x0, x1: q.gap[0] }, { y: q.y, x0: q.gap[1], x1: q.x1 }); } else parts.push(q);
    const total = parts.reduce((a, r) => a + (r.x1 - r.x0), 0), gap = total / 38; let at = gap / 2;
    for (const r of parts) { const w = r.x1 - r.x0; while (at < w && out.length < 38) { out.push([r.x0 + at, r.y]); at += gap; } at -= w; }
    while (out.length < 38) out.push([3 + (out.length % 9), 14]);
    // [0] the old man, over the grate in the very middle; [1] the small one, at the corner of the stone; then the rest, the far rows first
    homes = [[7.35, 12.3], [8.75, 9.65]].concat(out.map((h) => (dist(h[0], h[1], 7.35, 12.3) < 0.55 ? [h[0] - 0.8, h[1] + 0.3] : dist(h[0], h[1], 8.75, 9.65) < 0.55 ? [h[0] + 0.8, h[1] - 0.3] : h)));
    paths = homes.map((h, n) => {
      const nl = m && typeof m.nail === 'function' ? ask('KILN235', 'nail', n) : null, ny = nl ? nl[1] : 7.4 + n * 0.21, side = n % 2 ? 0.28 : -0.28, bed = A('bed');
      const P = [[A('passage')[0] + side * 0.6, A('passage')[1] + 0.2], [A('inner')[0] - 0.55 + side, A('inner')[1] - 0.3], [2.2, 15.7 + side], [(nl ? nl[0] : 1.45) + 0.5, ny]];
      if (Math.abs(h[1] - bed[1]) < 1.35 && h[0] > bed[0] - 1.4) { const y = bed[1] + (ny > bed[1] ? 1.6 : -1.6); P.push([bed[0] - 1.6, y]); if (h[0] > bed[0]) P.push([bed[0] + 1.6, y]); }
      P.push(h); let s = 0; const D = [0]; for (let q = 1; q < P.length; q++) D.push(s += dist(...P[q - 1], ...P[q])); return { P, D, nail: 3 };
    });
  }
  let paths = null; const PACE = 1.55, TAKE = 1.1, PAIR = 0.38;
  function sweeper(n, t) {                                    // -> x, y, facing, act, its time
    const g = paths[n], start = (n >> 1) * PAIR, a = t - start; if (a < 0) return null;
    const dn = g.D[g.nail], tn = dn / PACE, D = g.D[g.D.length - 1]; let d = a * PACE, act = 'walk', at = a;
    if (a >= tn && a < tn + TAKE) { d = dn; act = 'take'; at = a - tn; } else if (a >= tn + TAKE) d = (a - TAKE) * PACE;
    if (d >= D) {
      const h = homes[n], u = a - TAKE - D / PACE, T = 9 + (n * 7 % 11) * 0.35, c = ((u / T) + 0.25) % 2, x = n === 0 || n === 1 ? 0 : (c < 1 ? c : 2 - c) - 0.25;
      return { x: h[0] + x * 0.6, y: h[1], f: n % 2 ? -HALF : HALF, act: 'sweep', t: u };
    }
    let q = 1; while (g.D[q] < d) q++; const r = (d - g.D[q - 1]) / Math.max(1e-6, g.D[q] - g.D[q - 1]), p0 = g.P[q - 1], p1 = g.P[q];
    return { x: p0[0] + (p1[0] - p0[0]) * r, y: p0[1] + (p1[1] - p0[1]) * r, f: act === 'take' ? PI : Math.atan2(p1[1] - p0[1], p1[0] - p0[0]), act, t: at };
  }
  // Vane has the old man to the wall, Kaelen a man and an old woman to the sill; and they walk back
  function theirs(dt) {
    if (guest()) return; const k = S.stage === NUM.forty ? S.k : '', t = S.t;
    const has = (n, who, yes) => { const q = led[n]; if (yes && !q) { const e = ent(n ? 'hollow' : 'oldman', n), w = ent(who); if (e && w && dist(e.x, e.y, w.x, w.y) < 1.7) led[n] = { by: who, x: e.x, y: e.y }; } else if (!yes && q && q.by === who) q.by = ''; };
    has(0, 'vane', k === 'walked' && t < 4 && !(led[0] && led[0].by === ''));
    if (near1 < 0 && k === 'walked') near1 = nearest([9.9, 12.6]); if (near1 >= 0) has(near1, 'kaelen', (k === 'walked' && t >= 3) || (k === 'rake' && t > 0.2 && t < 5));
    if (S.stage !== NUM.forty) near1 = -1;
  }
  let near1 = -1; const nearest = (p) => { let b = -1, d = 9; for (let n = 2; n < 40; n++) { if (led[n]) continue; const q = dist(homes[n][0], homes[n][1], ...p); if (q < d) { d = q; b = n; } } return b; };
  function ward(dt, set) {
    const on = inMalt(S.stage) && S.stage !== NUM.yard && S.ft >= 0; if (!on) { for (const [id, e] of drawn) if (/^(hollow|small|oldman):/.test(id)) e.hidden = true; return; }
    if (!homes) rows();
    for (let n = 0; n < 40; n++) {
      const key = n === 0 ? 'oldman' : n === 1 ? 'small' : 'hollow', e = up(key, n, 'hollow'), h = sweeper(n, S.ft), q = led[n]; if (!h) { e.hidden = true; continue; } e.hidden = false; e.yOff = 0;
      let a = h.act, f = h.f, x = h.x, y = h.y;
      if (q && !guest()) {
        const by = q.by && whereIs(q.by);
        if (by) { const d = dist(q.x, q.y, by.x, by.y); if (d > B.SLEEVE) { const l = Math.min(d - B.SLEEVE, 3.2 * dt); q.x += (by.x - q.x) / d * l; q.y += (by.y - q.y) / d * l; } }
        else { q.by = ''; if (walkTo(q, [h.x, h.y], B.BACK, dt) || dist(q.x, q.y, h.x, h.y) < 0.12) delete led[n]; }
      }
      if (led[n]) { x = led[n].x; y = led[n].y; a = led[n].by ? 'led' : 'walk'; f = dist(e.x, e.y, x, y) > 1e-3 ? Math.atan2(y - e.y, x - e.x) : e.facing; }
      if (n === 1 && kidUp) { const p = A('onBed'); x = p[0]; y = p[1]; a = 'kept'; f = HALF; e.yOff = -0.3; }
      if (n === 0 && S.stage === NUM.forty && S.k === 'soles') a = S.t > 2.2 ? 'stuck' : 'sweep';
      e.x = x; e.y = y; e.facing = f; doing(e, a, dt); if (a === 'sweep' || a === 'take') e.r235.t = h.t;
      e.label = n === 1 ? TX.lSmall : led[n] && led[n].by === me() ? TX.lSleeveMine : TX.lSleeve;
    }
    if (dt > 0) hushes();
  }
  // "The wooden blades went along the floor, hush, and over, and hush" (l.5440): the nearest three, each at his own stroke; softer the farther off
  let noise = null; const strokes = new Map();
  function hushes() {
    try {
      const c = cam(), L = []; for (const [id, e] of drawn) if (!e.hidden && /^(hollow|small|oldman):/.test(id) && /^(sweep|kept)$/.test(e.r235.act)) { const d = dist(e.x, e.y, c.x, c.y); if (d < 6) L.push([d, id, e]); } L.sort((a, b) => a[0] - b[0]);
      for (const [d, id, e] of L.slice(0, 3)) {
        const q = ask('FIGS235', 'beat', e.r235.i, e.r235.t), v = q && Number.isFinite(q.n) ? q.n : Math.floor(e.r235.t / (2.6 + (e.r235.i * 5 % 7) * 0.12)); if (strokes.get(id) === v) continue; const first = !strokes.has(id); strokes.set(id, v); if (first || e.r235.act === 'kept') continue;
        const x = Audio_.ctx; if (!x || Audio_.muted) continue; if (!noise || noise.sampleRate !== x.sampleRate) { noise = x.createBuffer(1, x.sampleRate, x.sampleRate); const D = noise.getChannelData(0); let z = 235; for (let k = 0; k < D.length; k++) { z = (z * 16807) % 2147483647; D[k] = z / 1073741823.5 - 1; } }
        const s = x.createBufferSource(), f = x.createBiquadFilter(), g = x.createGain(), t = x.currentTime; s.buffer = noise; s.loop = true; f.type = 'bandpass'; f.frequency.value = 900 + (e.r235.i * 37 % 11) * 40; f.Q.value = 0.6; g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.05 / (1 + d), t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.95);
        s.connect(f); f.connect(g); g.connect(Audio_.sfxBus || Audio_.master); s.start(t, (e.r235.i % 9) / 10); s.stop(t + 1);
      }
    } catch (e) { warnOnce('the sweeping', e); }
  }
  const me = () => (guest() ? 'guest' : 'host');

  // ---------------------------------------------------------------- the bolts, the rope's end, the press, the cart
  function paint() {
    if (typeof Engine === 'undefined' || !Engine.addSprite || (Engine.sprites && Engine.sprites.p235_box)) return;
    const mk = (id, w, h, hs, px) => { const d = new Uint32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = px(x, y); if (c) d[y * w + x] = (255 << 24) | (c[2] << 16) | (c[1] << 8) | c[0]; } Engine.addSprite(id, { w, h, data: d, hs, cx: 0.5, dy: 0 }); };
    const g = (x, y) => ((x * 73 + y * 151 + x * y * 7) % 17) - 8;
    mk('p235_box', 20, 14, 0.2, (x, y) => { const n = g(x, y); if (y > 5) return y === 6 || x === 0 || x === 19 ? [58 + n, 52 + n, 46 + n] : [92 + n, 86 + n, 78 + n]; const r = Math.abs(x - 9.5); return y > 1 && r < 4 ? [150 + n - r * 12, 128 + n - r * 12, 84 + n - r * 10] : y <= 1 && r < 2.5 ? [172 + n, 150 + n, 104 + n] : null; });
    mk('p235_hole', 20, 14, 0.2, (x, y) => { const n = g(x, y); if (y <= 5) return null; const r = Math.hypot((x - 9.5) / 5, (y - 9.5) / 2.4); return r < 1 ? [14, 12, 11] : [92 + n, 86 + n, 78 + n]; });
    mk('p235_grip', 12, 60, 0.62, (x, y) => { const s = 5.5 + Math.sin(y / 9) * 1.2, r = Math.abs(x - s); if (r > 2.6) return null; const tw = ((x + y) % 5) < 2 ? -26 : 0, n = g(x, y); return [168 + tw + n - r * 14, 140 + tw + n - r * 14, 96 + tw + n - r * 12]; });
  }
  function thing(key, n, sprite, at, label, o) { const e = up(key, n, sprite); e.sprite = sprite; e.x = at[0]; e.y = at[1]; e.label = label; e.hidden = false; if (o) Object.assign(e, o); return e; }
  let load = null, cartWas = ''; const was = { load: null, gone: null };
  function things() {
    const s = S.stage, L = S.load, w = S.work[me()], bolts = s >= NUM.bolts && s <= NUM.archive;
    for (let n = 0; n < 8; n++) { const id = 'bolt:' + n; if (!bolts || S.bolts[n] || (s === NUM.bolts && n)) { const e = drawn.get(id); if (e) e.hidden = true; } else thing('bolt', n, 'p235_box', A('bolts')[n], w && w.n === n ? TX.lBolting : n || s > NUM.bolts ? TX.lBolt : TX.lBolt1, { yOff: -0.02 }); }
    if (s >= NUM.bolts && (s <= NUM.second || S.k === 'under')) thing('rope', 0, 'p235_grip', spot(me()), S.hold[me()] ? TX.lRopeMine : ropeOut() ? TX.lRope : TX.people.tobiah + '\'s rope', { yOff: -0.45 }); else { const e = drawn.get('rope:0'); if (e) e.hidden = true; }
    // the press: js/load235.js's own, or a stand-in on its bed
    const gone = s >= NUM.yard || (s === NUM.cart && ['on', 'name', 'step', 'strap', 'out', 'ready'].includes(S.k)), M = mod('LOAD235');
    if (M && (M.press || M.hang)) {
      try {
        if (!load && s > 0 && s < NUM.yard) load = M.press ? M.press() : M.hang({ id: 'r235', beam: mod('KILN235') && mod('KILN235').BEAM, x: 0, len: 1.5, kg: 180, sprite: 'press', haul: [A('ring')[0], A('ring')[1], 0.6] });
        if (load) {
          const fresh = was.load !== load; was.load = load; if ((fresh || was.gone !== gone) && load.gone) { load.gone(gone, gone ? [A('cartUnder')[0], A('cartUnder')[1], 0.42] : undefined); was.gone = gone; }
          if (!gone) { if (fresh && load.put) load.put(L); else if (load.set) load.set(L); }
        }
      } catch (e) { warnOnce('the load', e); }
    } else if (s > 0) { const e = up('press', 0, 'press'); e.hidden = gone; e.x = A('bed')[0]; e.y = yAt(L.along); e.yOff = -Math.max(0.06, 0.3 + L.h * FOOT()); e.scale = 0.95; e.label = TX.kPress && 'The press'; e.use = ''; e.nopick = true; }
    const cart = s === 0 || s >= NUM.yard ? null : s === NUM.cart && S.k !== 'ladder' && S.k !== 'strokes' ? (S.k === 'out' || S.k === 'ready' ? { at: S.k === 'ready' ? A('cart') : between(A('cartUnder'), A('cart'), S.t / 5), load: true } : { at: S.k === 'under' ? between(A('cart'), A('cartUnder'), (S.t - 5) / 3) : A('cartUnder'), load: gone }) : null;
    const key = cart ? cart.at.map((v) => v.toFixed(2)) + cart.load : ''; if (key !== cartWas) { cartWas = key; ask('KILN235', 'cart', cart ? { x: cart.at[0], y: cart.at[1], dir: -HALF, load: cart.load } : null); }
  }
  const between = (a, b, u) => { u = cl(u, 0, 1); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };

  // ================================================================ the fire and the smoke, and the bell
  function weather(dt) {
    const s = S.stage, k = S.k; let f = 0, m = 0, stand = 1, rake = 0, steam = 0;
    if (s === NUM.smoke) { f = 0.45; m = 0.35; } else if (s === NUM.tackle) { f = 0.65; m = 0.5; } else if (s === NUM.lame) { f = 0.8; m = 0.6; }
    else if (s === NUM.forty) { const wet = k === 'water'; f = wet ? 0 : k === 'rake' ? cl(1 - (S.t - 3) / 10, 0.1, 1) : 1; m = wet ? 1 : 0.8; stand = 0; rake = k === 'rake' && S.t > 2.6 ? 1 : 0; steam = wet ? 1 : 0; }
    else if (s === NUM.second) { f = 0; m = 0.7; steam = 0.5; } else if (s === NUM.rope) m = 0.5; else if (s === NUM.cart) m = 0.3; else if (s === NUM.yard) m = 0.2;
    const to = (v, w, r) => v + cl(w - v, -r * dt, r * dt); S.fire = dt > 0 ? to(S.fire, f, 0.5) : f; S.smoke = dt > 0 ? to(S.smoke, m, 0.25) : m;
    const now3 = [f, m, stand, rake, steam], names = ['fire', 'smoke', 'draught', 'raker', 'steam'];
    now3.forEach((v, q) => { if (sent[q] !== v && (Math.abs((sent[q] == null ? 9 : sent[q]) - v) > 0.04 || v === 0 || v === 1)) { sent[q] = v; if (q === 0 && !(dt > 0)) ask('KILN235', 'fire', v, true); else ask('KILN235', names[q], v); } });
    const q235 = s === NUM.forty && (k === 'queue' || k === 'rake') ? 'up' : 'sit'; if (sent.queue !== q235) { sent.queue = q235; ask('KILN235', 'queue', q235); }
    const out = S.bolts.filter(Boolean).length; if (sent.bolts !== out) { sent.bolts = out; ask('KILN235', 'boltsOut', S.bolts.slice()); }
    const up235 = s >= NUM.forty && s !== NUM.yard ? 0 : 40, hung = up235 || (S.ft < 40 ? Math.max(0, 40 - Math.floor(Math.max(0, S.ft - 6) * 2)) : 0); if (sent.nails !== hung) { sent.nails = hung; ask('KILN235', 'shovels', hung); }
  }
  let sent = [], bellT = 0;
  function bell(dt) {
    const s = stage(); S.bell = s >= NUM.smoke && s <= NUM.cart; if (!S.bell || !(here() || G.mapId === MALT || G.mapId === YARD)) { bellT = 0; return; }
    bellT -= dt; if (bellT <= 0) { bellT += B.BELL; if (bellT < 0) bellT = B.BELL; sfx('bell'); }
  }

  // ---------------------------------------------------------------- the four counts, on the screen: the word, and his name going as yours does (js/press219.js's own order of letters)
  let box = null;
  function counts() {
    if (typeof document === 'undefined') return; const on = here() && S.k === 'count' && S.count > 0;
    if (!on) { if (box) box.style.display = 'none'; return; }
    if (!box) {
      box = document.createElement('div'); box.id = 'r235-count'; box.setAttribute('role', 'status');
      box.style.cssText = 'position:absolute;left:0;right:0;top:12%;text-align:center;pointer-events:none;z-index:6;font-family:inherit;color:#e9e2f6;text-shadow:0 0 6px #7a5cc0,0 1px 2px #000;';
      const a = document.createElement('div'), b = document.createElement('div'); a.style.cssText = 'font-size:clamp(22px,6vmin,52px)'; b.style.cssText = 'font-size:clamp(14px,3vmin,26px);letter-spacing:.14em;white-space:pre;margin-top:.3em'; box.append(a, b); box._a = a; box._b = b;
      (document.getElementById('game') || document.body).appendChild(box);
    }
    const who = 'TOBIAH MARSH', P = mod('PRESS219'), gone = P && P.lost ? P.lost(who.length, S.pt + 0.6) : new Set(), t = [...who].map((c, q) => (gone.has(q) && c !== ' ' ? '\u00b7' : c)).join(''), word = [LINES.one, LINES.two, LINES.three, LINES.four][S.count - 1];
    if (box._a.textContent !== word) box._a.textContent = word; if (box._b.textContent !== t) box._b.textContent = t; if (box.style.display !== 'block') box.style.display = 'block';
  }

  // ================================================================ use: the nearest thing that is before you, and what the moment is about before anything else
  const VERB = (e) => { const k = e._r235; return k === 'bolt' ? 'bolt' : k === 'rope' ? 'rope' : k === 'hollow' || k === 'oldman' ? 'sleeve' : k === 'second' && S.stage === NUM.second ? 'between' : LOOK[k] ? 'look' : ''; };
  function aim() {
    if (!here() || !S.stage) return null; const c = cam(), w = me(); if (S.hold[w]) return drawn.get('rope:0') || null; const mine = Object.keys(led).find((n) => led[n].by === w); if (mine != null) return ent('hollow', +mine) || ent('oldman', +mine);
    const want = ropeOut() && S.stage !== NUM.second ? 'rope' : S.stage === NUM.second ? 'between' : 'bolt'; let best = null, bd = 9;
    for (const e of G.ents) {
      if (!e || !e._r235 || e.hidden || !e.use) continue; const v = VERB(e); if (!v) continue; const d = dist(e.x, e.y, c.x, c.y); if (d > B.REACH) continue;
      const a = Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - c.y, e.x - c.x) - c.dir), Math.cos(Math.atan2(e.y - c.y, e.x - c.x) - c.dir))); if (a > 0.62 && d > 0.45) continue;
      const q = d + a * 1.4 - (v === want ? 1.4 : 0) + (v === 'look' ? 0.4 : 0); if (q < bd) { bd = q; best = e; }
    }
    return best;
  }
  function useIt(e) {
    const v = VERB(e), n = v === 'look' ? e._r235 : e.r235.i; if (!v) return;
    if (guest()) { try { SY().sendAction({ a: 'p.r235', v: [v, n] }); } catch (x) { /* gone */ } } else act('host', v, n);
  }

  // ================================================================ co-op
  function told() {
    if (!hasG() || !(S.stage || stage())) return undefined; const L = S.load, l = [], who = ['', 'host', 'guest', 'vane', 'kaelen'], bits = (a) => a.reduce((r, v, q) => r | (v ? 1 << q : 0), 0);
    for (const n in led) if (l.length < 40) l.push(+n, Math.round(led[n].x * 50), Math.round(led[n].y * 50), Math.max(0, who.indexOf(led[n].by)));
    return { s: stage(), i, t: Math.round(S.t * 20), h: Math.round(L.h * 100), a: Math.round(L.along * 200), r: bits([L.run, S.hold.host, S.hold.guest]), b: bits(S.bolts), w: S.work.guest ? S.work.guest.n + 1 : 0, p: Math.round(S.pt * 50), o: off.t > 0 ? 1 : 0, f: S.ft < 0 ? -1 : Math.round(S.ft * 10), l };
  }
  function hear(v) {
    if (!v || typeof v !== 'object' || !Number.isInteger(v.s) || v.s < 0 || v.s > 11 || !Array.isArray(v.l) || v.l.length > 44 || !v.l.every(Number.isFinite) || !['i', 't', 'h', 'a', 'r', 'b', 'w', 'p', 'f'].every((k) => Number.isFinite(v[k]))) return;
    far = v;
  }
  function mirror(dt) {
    if (!far) return; const v = far, from = S.stage, fresh = v !== mirror.v; mirror.v = v;
    if (v.s !== S.stage || (here() && !mirror.on)) { const again = !mirror.on || v.s === S.stage; S.stage = v.s; S.k = ''; doors(v.s); if (again) for (const k in POS) delete POS[k]; mirror.set = again; tell(v.s, from, again); mirror.on = here(); }
    const b = beats()[v.i]; const k = b ? b.k : ''; if (k !== S.k) { S.k = k; S.t = v.t / 20; } else if (fresh && Math.abs(S.t - v.t / 20) > 0.4) S.t = v.t / 20; else S.t += dt;
    const L = S.load, u = Math.min(1, dt * 12); L.h += (v.h / 100 - L.h) * u; L.along = v.a / 200; L.run = !!(v.r & 1); S.hold.host = !!(v.r & 2); S.hold.guest = !!(v.r & 4); for (let n = 0; n < 8; n++) S.bolts[n] = !!(v.b & (1 << n)); S.work.guest = v.w ? { n: v.w - 1, t: 0 } : null;
    S.pt = v.p / 50; S.count = k === 'count' ? Math.min(4, 1 + Math.floor(S.pt)) : 0; off.t = v.o ? 1 : 0; if (v.f < 0) S.ft = -1; else if (Math.abs(S.ft - v.f / 10) > 0.5) S.ft = v.f / 10; else S.ft += dt;
    const seen = {}; for (let q = 0; q + 3 < v.l.length; q += 4) { const n = v.l[q] | 0; if (n < 0 || n > 39) continue; seen[n] = true; const o = led[n] || (led[n] = { x: v.l[q + 1] / 50, y: v.l[q + 2] / 50, by: '' }), z = Math.min(1, dt * 14); o.x += (v.l[q + 1] / 50 - o.x) * z; o.y += (v.l[q + 2] / 50 - o.y) * z; o.by = ['', 'host', 'guest', 'vane', 'kaelen'][v.l[q + 3]] || ''; } for (const n in led) if (!seen[n]) delete led[n];
  }

  // ================================================================ each step of the game
  function hands() { L_hold.length = 0; const s = S.stage, k = S.k; if (s >= NUM.smoke && s <= NUM.second) L_hold.push('tobiah'); if (s === NUM.tackle && k !== 'halfway') L_hold.push('kaelen', 'vane'); if (s === NUM.lame && k === 'frame') L_hold.push('kaelen'); if (k === 'under') L_hold.push('tobiah', 'kaelen'); if (S.hold.host) L_hold.push('you'); if (S.hold.guest) L_hold.push('guest'); S.load.hold = L_hold; }
  const L_hold = [];
  let dead = false;
  function tick(dt) {
    if (!hasG() || !G.map) return; const g = guest();
    if (!g && far) far = null;
    if (g) mirror(dt); else if (dead) { dead = false; if (here() && stage()) begin(stage(), true); }
    if (S.stage !== stage() && !g) S.stage = stage();
    bell(dt);
    if (!here() || !S.stage) { counts(); return; }
    if (inMalt(S.stage) && !g) S.ft += dt;
    if (!g) { talk(dt); holds(dt); run(dt); if (!here()) return; const s = S.stage; if (s >= NUM.lame && s <= NUM.second) { const w = s === NUM.lame && S.k === 'frame' ? B.UP : both() ? B.UP : B.HELD; S.load.h += cl(w - S.load.h, -0.25 * dt, 0.5 * dt); } theirs(dt); }
    hands(); weather(dt); place(dt, g && mirror.set); mirror.set = false; counts(); pushOut(dt);
  }
  // nobody is under it: you are moved out from where it comes down
  function pushOut(dt) { if (S.stage !== NUM.rope && S.k !== 'ladder') return; const c = cam(), p = BLOCK(), d = dist(c.x, c.y, p[0], p[1]); if (d < 0.75 && !guest()) { const a = d > 0.01 ? Math.atan2(c.y - p[1], c.x - p[0]) : 0, st = Math.min(0.75 - d, 2.4 * dt), nx = c.x + Math.cos(a) * st, ny = c.y + Math.sin(a) * st; if (!solidAt(nx, ny)) { c.x = nx; c.y = ny; } } }

  function arrive(m0) {
    if (m0 && m0.id === map() && m0 !== G.map) clear(m0);
    sent = []; cartWas = ''; mirror.on = false; hush(); hot = 0; felt = false; load = was.load = null; for (const n in led) delete led[n]; strokes.clear(); drop(); hungUp = 0; near1 = -1; homes = null;
    if (guest()) { if (here()) { paint(); clear(G.map); } return; }
    const s = stage(), f = F();
    if (here()) {
      paint(); clear(G.map);
      if (s === 0 && plan()) { if (!(Number(f.p61) > 0)) f.p61 = 2; try { journal('main', TX.jGo); } catch (e) { /* none */ } fresh = true; go('bolts'); fresh = false; }
      else if (s) begin(s, true); else S.stage = 0;
      weather(0); return;
    }
    S.stage = s; S.k = '';
    if (s === NUM.cart && f.press_taken) go('yard');                                    // out with the cart, by whichever door
    else if (s === NUM.yard && G.mapId !== YARD && G.mapId !== MALT) go('done');            // the yard was walked away from: it is over all the same
  }

  function wire() {
    const _u = update; update = function (dt) { const go0 = hasG() && G.state === 'play', r = _u.apply(this, arguments); try { if (go0 && dt > 0 && G.state === 'play') { tick(Math.min(dt, 0.1)); prompt(); } else if (hasG() && (G.dead || G.state === 'dead') && !guest()) { if (!dead) { dead = true; drop(); hush(); if (S.k === 'lift') sink = B.SINK; counts(); } } } catch (e) { warnOnce('step', e); } return r; };
    for (const fn of ['loadMap', 'restoreGame']) { const _f = window[fn]; if (typeof _f !== 'function') continue; window[fn] = function () { const m0 = hasG() ? G.map : null; if (fn === 'restoreGame') { dead = false; far = null; } const r = _f.apply(this, arguments); try { if (hasG() && G.map) { dead = false; arrive(m0); } } catch (e) { warnOnce(fn, e); } return r; }; }
    const _in = interact; interact = function () { try { const e = here() && G.state === 'play' && !G.dead ? aim() : null; if (e) { useIt(e); return undefined; } } catch (e) { warnOnce('use', e); } return _in.apply(this, arguments); };
    const _ud = useDeco; useDeco = function (e) { if (e && e.use === 'r235') { try { useIt(e); } catch (x) { warnOnce('use', x); } return undefined; } return _ud.apply(this, arguments); };
    const _at = attack; attack = function () { const r = _at.apply(this, arguments); try { if (here() && S.stage === NUM.second && !guest()) { const e = ent('second'); if (e && dist(cam().x, cam().y, e.x, e.y) < B.REACH) act('host', 'between'); } } catch (e) { warnOnce('strike', e); } return r; };
    // the press in the pressing room is not the one (l.5220: it is bolted through a stone bed, on the kiln floor). Where there is no kiln floor it is as it was
    if (typeof wgPress === 'function') { const _wp = wgPress; wgPress = function (e) { if (hasG() && G.maps && G.maps[map()] && (plan() || stage() > 0)) { if (G.ents.some((o) => o.kind === 'enemy' && o.room === 'press' && !o.dead)) return _wp.apply(this, arguments); msg(F().press_taken ? TX.kPressAfter : TX.kPress, '', 7000); return undefined; } return _wp.apply(this, arguments); }; }
    const y = SY(); if (y) { if (y.extend) y.extend('r235', { host: told, guest: hear }); if (y.onGuestAction) y.onGuestAction((a) => { try { if (!a || !here()) return; if (a.a === 'p.r235' && Array.isArray(a.v)) act('guest', String(a.v[0]), a.v[1]); else if (a.a === 'atk' && S.stage === NUM.second) act('guest', 'between'); } catch (e) { warnOnce('the partner', e); } }); if (y.on) y.on('leave', () => { far = null; try { drop('guest'); } catch (e) { /* none */ } }); }
  }
  // the words under your eye are the thing that "use" would use
  function prompt() { if (!here()) return; const e = aim(); if (!e || !e.label || G.hint === e.label) return; G.hint = e.label; const h = document.querySelector('#hint'); if (h) { h.textContent = e.label; h.classList.toggle('far', false); } G.hintFar = false; G.hintKind = 'deco'; }
  try { wire(); } catch (e) { warnOnce('wiring', e); }

  return { NAMES, N: NUM, B, TX, TEXTS, LINES, S, stage, is, name, on, go, map, act, aim, told, hear, withBettis, tick, speaking: () => now, get held() { return S.hold[me()]; }, led, sweeper: (n, t) => { if (!homes) rows(); return sweeper(n, t); }, at: A };
})();
if (typeof window !== 'undefined') window.RAID235 = RAID235;
