// ============================================================
//  shifts176 — Phase 176: taverns round the clock, meal hours, and the Cordon's shifts (8 Dec 2026).
//
//  The owner, 8 Dec (afternoon): "Taverns should be around the clock with a new person working at different times during
//  the day when others would normally be off." "Meal hours between 6 am and 11 pm." And, of the Cordon's troopers, the
//  recommendation he was given: three shifts round the clock, one at the barrier, one at the hut table writing, the rest
//  asleep on their cots.
//
//  1. THE TAVERNS. The Boar & Dulcimer, the Bellwether, and the Tally and the Lead Cup at Redoubt Zero stay open at every
//     hour: patrons come and go at the small hours too (fewer of them), and the one who keeps the bar changes with the
//     hour. Hetty Bram keeps the Boar by day and evening; the early hours and the dead of night are kept by two others;
//     Gideon Thrale the Bellwether, the sutler the Tally. Whoever is off is not there (abed, upstairs, in the rota's
//     rest); whoever is on stands behind the bar. The night keepers are [PROPOSED], and so are their lines. The book gives
//     none of this, and does not say the Boar ever shuts (Book One, MS 1369 to 1382, 1510, 1614).
//  2. MEAL HOURS. Every household that sits to eat does so between six in the morning and eleven at night (the beds take
//     their sleepers at eleven, js/lived160.js; ten until the owner's ruling of 8 Dec 2026): breakfast, the midday meal, supper, and a late cup.
//  3. THE CORDON. Phase 146d's troopers (js/cordon146.js) keep three watches: 00 to 08, 08 to 16 and 16 to 24. In each,
//     one stands at the barrier, one sits writing at the hut's table (js/lived160.js seats him), and the other two sleep
//     on their cots in the hut. The man at the barrier goes to the cots at the change; the one who wrote takes the pole.
//     Reyes stays as he is.
//
//  Everything here is data on js/lived160.js's ROLES, js/rooms162.js's HANDS and the maps' own people. Switch:
//  GFX.shifts176 (Options "Shifts round the clock"); off, every role, keeper and trooper is as it was. Nothing is saved
//  (every entity added here is transient); no random numbers; the hour is the game's, never the wall clock.
// ============================================================
'use strict';

const SHIFTS176 = (function () {
  if (typeof LIVED160 === 'undefined' || !LIVED160) return null;
  const L6 = LIVED160, { ROLES } = L6, PI = Math.PI;
  const R2 = typeof ROOMS162 !== 'undefined' ? ROOMS162 : null;
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('shifts176: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;

  if (typeof GFX !== 'undefined') {
    if (GFX.shifts176 === undefined) GFX.shifts176 = true;
    if (!Array.isArray(GFX.ART)) GFX.ART = [];
    if (!GFX.ART.includes('shifts176')) GFX.ART.push('shifts176');
    if (Array.isArray(GFX.FX) && !GFX.FX.includes('shifts176')) GFX.FX.push('shifts176');
  }
  const on = () => typeof GFX === 'undefined' || GFX.shifts176 !== false;

  // ---------------------------------------------------------------- the words (French: tools/i18n/p176-shifts.tsv)
  const TX = {
    // the keepers who are new
    maren: S('Maren Hallam, at the Boar & Dulcimer in the early hours'),
    corwen: S('Corwen Tolle, at the Boar & Dulcimer by night'),
    ludo: S('Ludo Ibb, at the Bellwether in the early hours'),
    nance: S('Nance Tewke, at the Bellwether by night'),
    s22: S('Sutler Twenty-Two, early rota, the Tally'),
    s91: S('Sutler Ninety-One, third rota, the Tally'),
    s63: S('Sutler Sixty-Three, the Lead Cup'),
    s59: S('Sutler Fifty-Nine, early rota, the Lead Cup'),
    s38: S('Sutler Thirty-Eight, third rota, the Lead Cup'),
    // what they say
    marenGreet: S('"Hetty\'s abed till ten, and I would thank you not to wake her by being loud. Porridge for the hummers coming off the crossings, small beer for anyone who isn\'t. We do not sing."'),
    marenTopic: S('"They come in off the crossings at first light with their stools under their arms and their knees gone. I don\'t ask what they heard. They would tell me."'),
    corwenGreet: S('"Beer\'s a copper. Rooms are a sovereign, and Hetty counts the sovereigns in the morning, so don\'t think I won\'t tell her. Keep your voice a hand\'s width."'),
    corwenTopic: S('"After midnight the room goes quiet by itself. Nobody wants to be the one who talks at the dead hour. I wipe the felt and keep the lamps whistling."'),
    ludoGreet: S('"Gideon\'s not down till nine. There\'s bread, and the cider is cold. The room upstairs is three, and the slate on the wall is not lying about anyone."'),
    ludoTopic: S('"Nobody has walked the drove-road since the Hedge. I get up early for the ones who might."'),
    nanceGreet: S('"Gideon\'s abed. Cider, or the last of the mutton, cold. I keep a lamp in the window: the Down goes very quiet after the eleventh hour, and I like the company."'),
    nanceTopic: S('"The Low Song wants three or four, so there\'s always one breathing in while another breathes out. At this hour there\'s only me. I hum it twice, one after the other, and hope that does."'),
    s22Greet: S('"First rota\'s off and second isn\'t on. The grey cup, or the black. No credit. The Redoubt keeps no night; I keep the early end of it."'),
    s22Topic: S('"The first men in want nothing said to them. I have a good face for it."'),
    s91Greet: S('"Third rota. Nobody sleeps on it; they come here and do it with their eyes open, which counts. Cup?"'),
    s91Topic: S('"Forty-Four\'s table is Forty-Four\'s. I wipe round the cup. I don\'t move it."'),
    s63Greet: S('"The Lead Cup. The Tally has the counter and the opinions; we have the quiet."'),
    s63Topic: S('"A man who has had a bad day at the Tally comes here. A man who has had a bad day here goes to the Tally. Neither of us asks."'),
    s59Greet: S('"First rota coming off, second going on. That is the busy hour, and it is not busy. Sit."'),
    s59Topic: S('"The calendar on the wall is chalked every morning, by me. Somebody ought to know the date."'),
    s38Greet: S('"Third rota. The lead keeps the cold in and the talk out. Cup?"'),
    s38Topic: S('"Some of them sit till the change and say nothing. I put a cup in front of them, and I don\'t count it."'),
    topicHummers: S('The night-hummers'),
    topicDead: S('The dead hour'),
    topicRoad: S('The drove-road'),
    topicLow: S('The Low Song'),
    topicFace: S('The early rota'),
    topicCup: S('Forty-Four\'s cup'),
    topicCold: S('The Lead Cup'),
    topicDate: S('The calendar'),
    topicBad: S('A bad day'),
    topicQuiet: S('Who sits late'),
    // the late patrons
    hummer: S('A night-hummer, in off the crossing'),
    drover: S('A drover, up late'),
    boarNight: [
      S('"—my crossing was Cooper\'s Row. Four hours on a stool, humming under my breath. My knees keep the count—"'),
      S('"—small beer, and don\'t let Hetty water it when she\'s up—"'),
      S('"—Mam says the Hedge talks at the dead hour. So you keep your voice in your chest and your hand round the mug—"'),
    ],
    bellNight: [
      S('"—there\'s a lamp in the window, so there\'s somebody on the Down who\'ll see it. That\'s what it\'s for—"'),
      S('"—I\'ll take the hayloft. Wake me before the light; I\'ve eleven ewes to see to and none of them is patient—"'),
      S('"—it\'s a long road up the Down in the dark, and nobody walks it for pleasure. So I wait for the grey—"'),
    ],
    // the Cordon
    trooperTwo: S('A trooper with a bronze button missing, at the barrier now: she has the pole this watch. When you speak she says, to the road, "Captain\'s by the hut," and nothing else.'),
    cot176: S('A cot, slept in: a trooper under the blanket, one arm out, off the watch.'),
    trooperThree: S('A trooper at the pole, counting days on his fingers. He gets to nineteen and starts again. He has the barrier till the change.'),
    brazier: S('A brazier, burning, with nobody round it. The one at the barrier warms his hands when the watch turns; the others are asleep on their cots in the hut.'),
    optLabel: S('Shifts round the clock'),
    optHint: S('night keepers at the taverns, meal hours, the Cordon\'s watches'),
  };

  // ---------------------------------------------------------------- the clock
  const hourNow = () => (hasG() && Number.isFinite(+G.tod) ? ((((+G.tod % 1) + 1) % 1) * 24) : 12);
  const dayNow = () => (hasG() ? (Number(G.day) || 0) : 0);
  const inWin = (wins, h) => wins.some(([a, b]) => (a <= b ? h >= a && h < b : h >= a || h < b));
  const lerp = (tbl, h) => { for (let i = 1; i < tbl.length; i++) if (h <= tbl[i][0]) { const [a, x] = tbl[i - 1], [b, y] = tbl[i]; return x + (y - x) * ((h - a) / Math.max(1e-6, b - a)); } return tbl[tbl.length - 1][1]; };

  // ---------------------------------------------------------------- 1. the taverns: who keeps the bar, and when
  // A post is a place behind a bar. Its shifts say who is on at each hour (the clock wraps past midnight); `npc` is a keeper
  // who is already in the map (Hetty, Gideon, the Tally's sutler), left where the map put them. The rest are added here
  // (transient: never saved) and taken away again when their watch is over.
  const NIGHT = [[23, 5]], EARLY = [[5, 10]];
  const POSTS = {
    tavern: [{
      at: [4.5, 1.55, PI / 2], gate: () => !oakGone(),
      shifts: [
        { npc: 'hetty', hours: [[10, 23]] },
        { id: 'p176_maren', name: TX.maren, sprite: 'p60_wom_a', hours: EARLY, greet: TX.marenGreet, topic: [TX.topicHummers, TX.marenTopic], like: 'hetty' },
        { id: 'p176_corwen', name: TX.corwen, sprite: 'p60_man_c', hours: NIGHT, greet: TX.corwenGreet, topic: [TX.topicDead, TX.corwenTopic], like: 'hetty' },
      ],
    }],
    p22_bellwether: [{
      at: [2.6, 3.4, 0], gate: () => reachTime(),
      shifts: [
        { npc: 'p22_gideon', hours: [[9, 22]] },
        { id: 'p176_ludo', name: TX.ludo, sprite: 'p150_farmer', hours: [[5, 9]], greet: TX.ludoGreet, topic: [TX.topicRoad, TX.ludoTopic], like: 'p22_gideon' },
        { id: 'p176_nance', name: TX.nance, sprite: 'p150_farmwife', hours: [[22, 5]], greet: TX.nanceGreet, topic: [TX.topicLow, TX.nanceTopic], like: 'p22_gideon' },
      ],
    }],
    p114_taverns: [{
      at: [5.5, 1.6, PI / 2], gate: () => true,
      shifts: [
        { npc: 'p114z_sutler', hours: [[10, 22]] },
        { id: 'p176_s22', name: TX.s22, sprite: 'p100_tr_a', hours: [[4, 10]], greet: TX.s22Greet, topic: [TX.topicFace, TX.s22Topic], like: 'p114z_sutler' },
        { id: 'p176_s91', name: TX.s91, sprite: 'p100_tr_b', hours: [[22, 4]], greet: TX.s91Greet, topic: [TX.topicCup, TX.s91Topic], like: 'p114z_sutler' },
      ],
    }, {
      // the Lead Cup has had no keeper till now, and no counter: a bar of boards, and three who stand behind it by turns
      at: [20.2, 1.95, PI / 2], gate: () => true, bar: { x: 20.2, y: 2.75, step: 1.3 },
      shifts: [
        { id: 'p176_s63', name: TX.s63, sprite: 'p100_tr_c', hours: [[10, 22]], greet: TX.s63Greet, topic: [TX.topicCold, TX.s63Topic], like: 'p114z_sutler' },
        { id: 'p176_s59', name: TX.s59, sprite: 'p148_t5', hours: [[4, 10]], greet: TX.s59Greet, topic: [TX.topicDate, TX.s59Topic], like: 'p114z_sutler' },
        { id: 'p176_s38', name: TX.s38, sprite: 'p148_t3', hours: [[22, 4]], greet: TX.s38Greet, topic: [TX.topicQuiet, TX.s38Topic], like: 'p114z_sutler' },
      ],
    }],
  };
  const oakGone = () => { try { return typeof LIFE60_OAK !== 'undefined' && LIFE60_OAK.gone(); } catch (e) { return false; } };
  const reachTime = () => { try { return typeof LIFE155 === 'undefined' || LIFE155.reachTime(); } catch (e) { return true; } };

  // each new keeper is a person of NPCS (so they can be talked to), and sells what the one they stand in for sells
  function register() {
    if (typeof NPCS === 'undefined') return;
    for (const id in POSTS) for (const post of POSTS[id]) for (const sh of post.shifts) {
      if (!sh.id) continue;
      const like = NPCS[sh.like] || {}, g = sh.greet;
      const n = NPCS[sh.id] || (NPCS[sh.id] = {});
      Object.assign(n, { name: sh.name, sprite: sh.sprite, portrait: like.portrait || 'townsman', tier: 'low', scale: like.scale && sh.like === 'hetty' ? like.scale : 1,
        greet: { polite: g, normal: g, blunt: g }, topics: { [sh.topic[0]]: sh.topic[1] }, quest: () => null });
      if (like.shop) n.shop = like.shop; else delete n.shop;
      if (like.shopTalk) n.shopTalk = like.shopTalk; else delete n.shopTalk;
      if (like.markup != null) n.markup = like.markup;
    }
    // the late patrons
    for (const [id, name] of [['p176_hummer', TX.hummer], ['p176_drover', TX.drover]])
      if (!NPCS[id]) NPCS[id] = { name, sprite: 'townsman', portrait: 'townsman', tier: 'low', greet: { polite: name, normal: name, blunt: name }, topics: {} };
  }
  const watchOf = (post, h) => post.shifts.find((s) => inWin(s.hours, h)) || post.shifts[0];

  // keep each post as the hour says
  function syncKeepers(m) {
    const posts = POSTS[m.id]; if (!posts) return;
    const h = hourNow(), live = on() && L6.peopled(m.id);
    for (const post of posts) {
      const ok = live && post.gate(), cur = ok ? watchOf(post, h) : null;
      for (const sh of post.shifts) {
        if (sh.npc) {   // the one already in the map: abed or off the rota while another keeps the bar
          const u = m.entities.find((e) => e && e.kind === 'npc' && e.id === sh.npc && !e._s176);
          if (!u) continue;
          if (ok && cur !== sh) { if (!u._s176off) { u._s176off = { hidden: !!u.hidden, solid: u.solid }; } u.hidden = true; u.solid = false; }
          else if (u._s176off) { u.hidden = u._s176off.hidden; u.solid = u._s176off.solid; u._s176off = null; }
        } else {
          const i = m.entities.findIndex((e) => e && e._s176 === sh.id);
          if (ok && cur === sh) { if (i < 0) addKeeper(m, post, sh); }
          else if (i >= 0) m.entities.splice(i, 1);
        }
      }
    }
  }
  function addKeeper(m, post, sh) {
    if (typeof NPCS === 'undefined' || !NPCS[sh.id]) register();
    const [x, y, f] = post.at;
    barOf(m, post);
    const e = m.add({ kind: 'npc', id: sh.id, sprite: sh.sprite, scale: NPCS[sh.id] ? NPCS[sh.id].scale || 1 : 1, x, y, facing: f, solid: true, radius: 0.32, transient: true, _s176: sh.id });
    if (NPCS[sh.id]) e.name = NPCS[sh.id].name;
    return e;
  }
  // the Lead Cup's bar: three scrubbed tables in a row (the Tally's own sort, js/redoubt114.js), put in the map before the
  // room is dressed, so that js/lived160.js makes them 3D with the rest; they are solid, and a keeper stands behind them
  function barOf(m, post) {
    if (!post.bar || m.entities.some((e) => e && e._s176bar !== undefined)) return;
    const n = 3, lab = typeof REDOUBT114 !== 'undefined' && REDOUBT114.TX ? REDOUBT114.TX.counter : undefined;
    for (let i = 0; i < n; i++) m.add({ kind: 'deco', sprite: 'p100_table', x: post.bar.x - post.bar.step + i * post.bar.step, y: post.bar.y, scale: 1, solid: true, radius: 0.7, label: lab, transient: true, _s176bar: i });
  }
  function removeBars(m) { for (let i = m.entities.length - 1; i >= 0; i--) if (m.entities[i] && m.entities[i]._s176bar !== undefined) m.entities.splice(i, 1); }
  function restoreKeepers(m) {
    if (!m || !POSTS[m.id]) return;
    for (let i = m.entities.length - 1; i >= 0; i--) { const e = m.entities[i]; if (!e) continue; if (e._s176) m.entities.splice(i, 1); else if (e._s176off) { e.hidden = e._s176off.hidden; e.solid = e._s176off.solid; e._s176off = null; } }
    removeBars(m);
  }

  // ---------------------------------------------------------------- the patrons: round the clock, fewer in the small hours
  const PROFILE = {
    tavern: [[0, 0.3], [1, 0.26], [2, 0.16], [4, 0.1], [5, 0.18], [6, 0.28], [9, 0.34], [12, 0.42], [15, 0.52], [17, 0.7], [20, 0.74], [22, 0.62], [24, 0.3]],
    p22_bellwether: [[0, 0.2], [2, 0.1], [4, 0.07], [5, 0.14], [8, 0.3], [12, 0.52], [14, 0.34], [17, 0.52], [20, 0.62], [22, 0.4], [24, 0.2]],
    p114_taverns: [[0, 0.48], [3, 0.3], [5, 0.38], [8, 0.58], [12, 0.7], [18, 0.76], [22, 0.64], [24, 0.48]],
  };
  const fillAt = (id) => lerp(PROFILE[id], hourNow());
  const lateBoar = () => { const h = hourNow(); return h >= 23 || h < 9; };
  const lateBell = () => { const h = hourNow(); return h >= 22 || h < 6; };
  const ORIG = new Map();   // obj -> { key: descriptor | null }: what each role was before, so the switch can give it back
  function setProp(obj, key, spec) {
    if (!obj) return;
    if (!ORIG.has(obj)) ORIG.set(obj, {});
    const o = ORIG.get(obj); if (!(key in o)) o[key] = Object.getOwnPropertyDescriptor(obj, key) || null;
    Object.defineProperty(obj, key, Object.assign({ configurable: true, enumerable: true }, spec));
  }
  function unsetAll() {
    for (const [obj, keys] of ORIG) for (const k in keys) { if (keys[k]) Object.defineProperty(obj, k, keys[k]); else delete obj[k]; }
    ORIG.clear();
  }
  const trooperLook = (i) => 'p146c_tr_' + 'abcd'[((i % 4) + 4) % 4];

  // ---------------------------------------------------------------- 2. meal hours: six in the morning to eleven at night
  // (the beds take their sleepers at eleven; js/lived160.js)
  const cupLate = () => { const h = hourNow(); return h >= 20.25 && h < 23 ? 'cup' : 'bowl'; };
  function applyRoles() {
    unsetAll();
    if (!on()) return;
    // smoked oak, not a hole: the Boar's beams (and the bakery's) were so dark that a beam straight overhead in the lamplight drew as a black wedge
    setProp(L6.C, 'smoke', { value: [0.3, 0.22, 0.15] });
    const B = ROLES.tavern, W = ROLES.p22_bellwether, T = ROLES.p114_taverns, Hh = ROLES.household, O = ROLES.p150_orphans, U = ROLES.p149_home_a, Hut = ROLES.p146_hut;
    // the Boar
    if (B) {
      const dayLooks = B.looks.slice();
      setProp(B, 'hours', { value: [[0, 24]] }); setProp(B, 'fill', { get: () => fillAt('tavern') });
      setProp(B, 'looks', { get: () => (lateBoar() ? ['p60_man_c', 'p60_man_a', 'townsman', 'p60_wom_a', 'townswoman', 'p60_wom_b'] : dayLooks) });
      setProp(B, 'set', { get: () => (lateBoar() ? 'p176boarNight' : 'p157boar') });
      setProp(B, 'id', { get: () => (lateBoar() ? 'p176_hummer' : 'p157_drinker') });
      setProp(B, 'name', { get: () => (lateBoar() ? TX.hummer : L6.TX.drinker) });
      if (B.hearth) { setProp(B.hearth, 'hours', { value: [[0, 24]] }); setProp(B.hearth, 'fill', { get: () => Math.min(0.9, fillAt('tavern') * 1.15) }); }
    }
    // the Bellwether
    if (W) {
      const dayLooks = W.looks.slice();
      setProp(W, 'hours', { value: [[0, 24]] }); setProp(W, 'fill', { get: () => fillAt('p22_bellwether') });
      setProp(W, 'food', { value: [[6, 9], [12, 14], [17, 21]] });
      setProp(W, 'looks', { get: () => dayLooks });
      setProp(W, 'set', { get: () => (lateBell() ? 'p176bellNight' : 'bellwether') });
      setProp(W, 'id', { get: () => (lateBell() ? 'p176_drover' : 'p160_patron') });
      setProp(W, 'name', { get: () => (lateBell() ? TX.drover : L6.TX.patron) });
    }
    // the Tally's counter is a block 1.05 high, over the head of whoever stands behind it: cut down to a bar's height (as the
    // Boar's is, Phase 160) so that the one who keeps it can be seen and talked to
    // (the Boar's beams are drawn in that smoked oak)
    if (L6.ROOMS.tavern) setProp(L6.ROOMS.tavern, 'beam', { value: 'smoke' });
    if (L6.ROOMS.p114_taverns) setProp(L6.ROOMS.p114_taverns, 'lower', { value: [[2, 2, 8, 2, 0.5]] });
    // the Redoubt's taverns (already open at every hour: the profile makes the small hours quieter)
    if (T) setProp(T, 'fill', { get: () => fillAt('p114_taverns') });
    // the households: breakfast, the midday meal, supper, a late cup
    if (Hh) { setProp(Hh, 'hours', { value: [[6.5, 7.5], [12, 13], [18, 19.25], [20.75, 22.75]] }); setProp(Hh, 'item', { get: cupLate }); }
    if (O) { setProp(O, 'hours', { value: [[7, 7.75], [12, 12.75], [18, 19.25], [20.5, 22.5]] }); setProp(O, 'item', { get: cupLate }); }
    // the hanging house of the Umbral Tiers keeps the night-folk's day ("The Tiers slept in the morning; they lived at night", Book Two, Part Two, 2911): its family sit to eat from eleven to eleven
    if (U) { setProp(U, 'hours', { value: [[11, 23]] }); if (U.work) setProp(U.work, 'hours', { value: [[11, 21]] }); }
    // the Cordon's hut: the one who writes at the table is whoever has it this watch
    if (Hut) {
      setProp(Hut, 'hours', { value: [[0, 8], [8, 16], [16, 24]] }); setProp(Hut, 'meal', { value: true }); setProp(Hut, 'fill', { value: 1 });
      setProp(Hut, 'looks', { get: () => [trooperLook(tableIdx())] });
    }
    if (typeof PEOPLE148 !== 'undefined' && PEOPLE148.EXTRA) talkWire();
  }

  // ---------------------------------------------------------------- 3. the Cordon: three watches
  // watch s counts from the first day: 00 to 08, 08 to 16, 16 to 24. In watch s the trooper s (mod 4) has the barrier and
  // the one after him writes at the table: the one who wrote takes the pole at the change, and the one who stood goes to
  // the cots. The other two sleep.
  const watchNo = () => dayNow() * 3 + Math.floor(hourNow() / 8);
  const barrierIdx = () => watchNo() % 4;
  const tableIdx = () => (watchNo() + 1) % 4;
  const cordonOn = () => on() && L6.peopled('p146_hut');
  const ROAD = 'p146_cordon', HUT = 'p146_hut', BARRIER = [12.4, 26.6, PI / 2];
  function syncRoad(m) {
    const T = m.entities.filter((e) => e && e.use === 'p146_trooper' && e.trooper !== undefined);
    if (!T.length) return;
    const live = cordonOn(), b = barrierIdx();
    for (const e of T) {
      if (!e._s176o) e._s176o = { x: e.x, y: e.y, facing: e.facing, hidden: !!e.hidden, solid: e.solid, label: e.label };
      const o = e._s176o;
      if (!live) { e.x = o.x; e.y = o.y; e.facing = o.facing; e.hidden = o.hidden; e.solid = o.solid; e.label = o.label; continue; }
      // (the look-labels with the watches: Phase 146d's have one at the brazier and one on a crate; Phase 187)
      e.label = LABEL[e.trooper] ? LABEL[e.trooper]() : o.label;
      if (e.trooper === b) { e.x = BARRIER[0]; e.y = BARRIER[1]; e.facing = BARRIER[2]; e.hidden = false; e.solid = o.solid; }
      else { e.hidden = true; e.solid = false; }
    }
    for (const e of m.entities) if (e && e.use === 'p146_brazier') {
      if (e._s176lab === undefined) e._s176lab = e.label;
      e.label = live ? TX.brazier : e._s176lab;
    }
  }
  const LABEL = { 1: () => TX.trooperTwo, 2: () => TX.trooperThree };
  if (R2 && R2.HANDS) R2.HANDS.push((m, out, F) => {
    if (m.id !== HUT || !cordonOn()) return;
    // the two who are off sleep on their cots: the hut's own cot, and a second against the south wall
    const bed = F.pieces.find((p) => p.t === 'bed'); if (bed) bed.sleeper = true;
    out.push({ t: 'bed', x: 3.15, y: 4.45, ax: 0, side: -1, sleeper: true, cot: true, cot176: true, label: TX.cot176 });
  });

  // the Lead Cup's bar goes in before the room is dressed, so that js/lived160.js makes its tables 3D with the rest. Its
  // tables are transient (never saved), and the first map change strips the transient things of every other map
  // (js/anim.js), so they are put back before each load of the room (the loadMap seam below), not once at its build
  // (Phase 187: lived160 shapes a room's structure once, and the bar came back only after the room was dressed, flat).
  const LEADCUP = 'p114_taverns';
  function barBefore(id) { if (on() && id === LEADCUP && hasG() && G.maps && G.maps[id]) barOf(G.maps[id], POSTS[LEADCUP][1]); }

  // a save keeps the keepers and troopers as they are by day: who is off the rota (hidden here, with its own state kept in
  // _s176off or _s176o) is saved as it was before this module moved it, as js/rooms178.js does for Tobit. Otherwise the
  // load has them hidden or at the barrier with no record of it, and nobody ever puts them back (Phase 187).
  if (typeof snapshotGame === 'function') {
    const _snap = snapshotGame;
    snapshotGame = function () {
      const back = [];
      try {
        if (hasG() && G.maps) for (const id in G.maps) {
          const m = G.maps[id]; if (!m || !(POSTS[id] || id === ROAD)) continue;
          for (const e of m.entities) {
            if (!e) continue;
            const o = e._s176off || e._s176o; if (!o) continue;
            back.push([e, e.x, e.y, e.hidden, e.solid]);
            if (e._s176o) { e.x = o.x; e.y = o.y; }
            e.hidden = o.hidden; e.solid = o.solid;
          }
        }
      } catch (x) { /* as it is */ }
      try { return _snap.apply(this, arguments); } finally { for (const [e, x, y, hd, sd] of back) { e.x = x; e.y = y; e.hidden = hd; e.solid = sd; } }
    };
  }

  // ---------------------------------------------------------------- sleepers that read as people
  // 3D: a head on the pillow, shoulders, a blanket with folds over a body (knees up, feet), an arm out over the edge.
  // Classic: the bed's picture is swapped for one with the same figure painted in. (js/lived160.js draws a bare hump.)
  const BLK = [[0.55, 0.22, 0.18], [0.7, 0.63, 0.48], [0.38, 0.42, 0.5], [0.42, 0.48, 0.32], [0.6, 0.45, 0.3]];
  const mulc = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
  function sleeperBed(M, p) {
    const hl = (p.cot ? 0.36 : 0.56), hw = (p.cot ? 0.2 : 0.29), h = p.cot ? 0.16 : 0.2, s = p.side || 1, k = p.cot ? 0.72 : 1;
    const C = L6.C, at = (a, b) => (p.ax ? [p.x + b, p.y + a] : [p.x + a, p.y + b]);
    const col = mulc(BLK[(Math.floor(L6.U.hash(p.x * 10, p.y * 10, 3) * BLK.length) + 1) % BLK.length], 1.1);   // not the quilt's own colour: the cover over him reads against the bed
    const box = (a, b, z0, ha, hb, z1, c, mat) => { const q = at(s * a, b); M.cbox(q[0], q[1], z0, ha, hb, z1, p.ax, c, mat, 1); };
    // along the bed from the head-end (e = 0 at the head-board): shoulders, chest, waist, hip, knees (drawn up), shins, feet
    const E = (t) => hl - 0.03 - t * k;
    const seg = [[0.22, 0.07, 0.13, 0.155, 1.04], [0.33, 0.06, 0.125, 0.14, 0.94], [0.44, 0.06, 0.105, 0.115, 1.0], [0.54, 0.06, 0.12, 0.14, 1.06], [0.66, 0.06, 0.105, 0.17, 0.96], [0.78, 0.055, 0.1, 0.125, 1.0], [0.87, 0.05, 0.09, 0.09, 0.94], [0.94, 0.04, 0.075, 0.105, 1.05]];
    for (const [t, ha, hb, top, sh] of seg) box(E(t * 0.9), 0.0, h + 0.005, ha * k + 0.02, Math.min(hw - 0.05, hb * (0.7 + 0.3 * k)), h + top * (0.55 + 0.45 * k), mulc(col, sh), 1);
    // the blanket turned down under the chin, the bare shoulder showing
    box(E(0.14), 0, h + 0.03, 0.025, Math.min(hw - 0.05, 0.13), h + 0.09 * (0.6 + 0.4 * k), mulc(C.linen, 0.95), 1);
    box(E(0.145), 0, h + 0.07, 0.02, Math.min(hw - 0.07, 0.115), h + 0.1, mulc(C.skin, 0.95), 2);
    // the head on the pillow, turned a little: a skull of skin, hair over the back of it, closed eyes, a nose and a mouth
    const he = hl - 0.115, up = h + 0.052;
    box(he, 0.0, up, 0.072, 0.064, up + 0.1, C.skin, 2);
    box(he + 0.035, 0.0, up + 0.07, 0.05, 0.07, up + 0.125, C.hair, 2);
    box(he + 0.065, 0.0, up, 0.012, 0.062, up + 0.07, C.hair, 2);
    box(he - 0.012, -0.03, up + 0.1, 0.012, 0.016, up + 0.103, mulc(C.hair, 0.6), 2);
    box(he - 0.012, 0.03, up + 0.1, 0.012, 0.016, up + 0.103, mulc(C.hair, 0.6), 2);
    box(he - 0.03, 0.0, up + 0.1, 0.012, 0.01, up + 0.116, mulc(C.skin, 1.08), 2);
    box(he - 0.055, 0.0, up + 0.1, 0.004, 0.02, up + 0.103, mulc(C.skin, 0.6), 2);
    // one arm out of the cover and over the edge, the hand open
    const sd = L6.U.hash(p.x * 7, p.y * 7, 5) < 0.5 ? 1 : -1;
    box(E(0.26 * 0.9), sd * (hw - 0.09), h + 0.12, 0.06, 0.035, h + 0.18, mulc(col, 1.15), 1);
    box(E(0.4 * 0.9), sd * (hw - 0.035), h + 0.07, 0.07, 0.03, h + 0.125, C.skin, 2);
    box(E(0.5 * 0.9), sd * (hw + 0.012), h + 0.03, 0.035, 0.028, h + 0.1, mulc(C.skin, 1.05), 2);
  }
  // (a bed with its sleeper painted in is still a bed when the room is dressed again)
  if (L6.CONVERT) Object.assign(L6.CONVERT, { p176_sl_bed: 'bed', p176_sl_p29_bed: 'bed', p176_sl_p96v_cot: 'bed' });
  const SLEEP = {};   // a painted bed -> the same bed with someone asleep in it
  const packc = (r, g, b) => ((255 << 24) | (b << 16) | (g << 8) | r) >>> 0;
  function paintSleeper(base) {
    if (SLEEP[base]) return SLEEP[base];
    const E = typeof Engine !== 'undefined' ? Engine : null, o = E && E.sprites && E.sprites[base]; if (!o || !o.data) return null;
    const name = 'p176_sl_' + base, w = o.w, h = o.h, d = new Uint32Array(o.data);
    const put = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = packc(c[0], c[1], c[2]); };
    const rect = (x, y, rw, rh, c) => { for (let j = 0; j < rh; j++) for (let i = 0; i < rw; i++) put(x + i, y + j, c); };
    const SK = [214, 170, 134], SKD = [176, 132, 104], HR = [58, 42, 30], BL = [150, 82, 70], BH = [184, 112, 96], BS = [104, 54, 48], FOLD = [78, 40, 36];
    if (base === 'p96v_cot') {
      // a side view: the pillow at the left, the blanket over a body with shoulders, a knee and feet, an arm hanging down
      const prof = (x) => (x < 26 ? 4.5 - (26 - x) * 0.0 : x < 44 ? 2.5 : x < 58 ? 4.2 : x < 70 ? 3.2 : x < 84 ? 4.8 : 6);
      for (let x = 22; x < 91; x++) { const t = Math.round(prof(x)); for (let y = t; y < 14; y++) put(x, y, y === t ? BH : y < t + 2 ? BL : BS); }
      for (const fx of [34, 47, 62, 77]) for (let y = 4; y < 13; y++) put(fx, y, FOLD);
      rect(8, 2, 14, 4, [236, 232, 216]); rect(10, 1, 9, 1, [236, 232, 216]);           // the pillow, pressed
      rect(11, 0, 9, 3, SK); rect(10, 0, 4, 3, HR); rect(11, 0, 3, 1, HR); put(18, 2, FOLD); // head and hair
      rect(46, 12, 3, 8, SK); rect(45, 19, 5, 3, SK); rect(46, 12, 3, 2, BL);           // an arm hanging down
    } else if (base === 'bed') {
      // a three-quarter view: the head at the pillow (upper right), the body down toward the lower left
      const Hx = 101, Hy = 30, Fx = 46, Fy = 57, hump = [11, 11, 9, 8, 9, 11, 10, 8, 7, 6];
      for (let t = 0; t <= 1.0001; t += 0.008) {
        const x = Hx + (Fx - Hx) * t, y = Hy + (Fy - Hy) * t, hi = hump[Math.min(hump.length - 1, Math.floor(t * hump.length))] + (t > 0.6 && t < 0.74 ? 2 : 0);
        for (let j = -hi; j < 4; j++) put(x, y + j, j < -hi + 2 ? BH : j < 1 ? BL : BS);
      }
      for (const t of [0.22, 0.34, 0.5, 0.62, 0.74, 0.86]) { const x = Hx + (Fx - Hx) * t, y = Hy + (Fy - Hy) * t; for (let j = -7; j < 2; j++) put(x + j * 0.5, y + j * 0.9, FOLD); }
      rect(100, 15, 15, 8, [232, 226, 206]);                                            // the pillow, pressed by the head
      for (let j = 0; j < 9; j++) for (let i = 0; i < 11; i++) if ((i - 5) * (i - 5) / 30 + (j - 4) * (j - 4) / 20 < 1) put(100 + i, 14 + j, j < 3 && i > 3 ? HR : SK);
      rect(103, 20, 2, 1, SKD);
      for (let i = 0; i < 12; i++) { put(82 + i, 36 + i * 0.7, SK); put(82 + i, 37 + i * 0.7, SK); } rect(92, 44, 4, 3, SK);   // an arm out over the blanket
    } else {
      // a small picture: a head on a pillow and a hump under the cover
      const cx = w * 0.62, cy = h * 0.5;
      for (let x = 2; x < w - 3; x++) for (let y = Math.round(cy - 3); y < cy + 2; y++) put(x, y, y === Math.round(cy - 3) ? BH : BL);
      rect(Math.round(w * 0.68), Math.round(cy - 4), 5, 5, SK); rect(Math.round(w * 0.68), Math.round(cy - 5), 5, 2, HR);
    }
    try { E.addSprite(name, { w, h, hs: o.hs, cx: o.cx == null ? 0.5 : o.cx, dy: o.dy || 0, data: d }); } catch (e) { warnOnce('sleeper sprite', e); return null; }
    return (SLEEP[base] = name);
  }
  function syncSleepers(m) {
    const R = L6.ROOMS[m.id]; if (!R || !m.entities) return;
    const h = hourNow(), night = h < 6 || h >= 23;
    const asleep = on() && L6.on() && L6.peopled(m.id) && ((m.id === HUT && cordonOn()) || (R.household && night));
    for (const e of m.entities) {
      if (!e || e.kind !== 'deco') continue;
      const pc = L6.PIECE.get(e), isBed = pc ? pc.t === 'bed' : false; if (!isBed) continue;
      if (asleep) { if (e._s176spr == null) e._s176spr = e.sprite || ''; if (e._s176sc == null) e._s176sc = e.scale; const np = paintSleeper(e._s176spr || 'p96v_cot'); if (np) { e.sprite = np; if (!e._s176spr || pc.cot176) e.scale = 0.85; } }
      else if (e._s176spr != null) { e.sprite = e._s176spr || null; e.scale = e._s176sc; delete e._s176spr; delete e._s176sc; }
    }
  }
  if (L6.DRAW && L6.DRAW.bed) {
    const _bed = L6.DRAW.bed;
    L6.DRAW.bed = function (M, p) { if (p && p.sleeper && on()) { _bed(M, Object.assign({}, p, { sleeper: false })); try { sleeperBed(M, p); } catch (e) { warnOnce('sleeper', e); } } else _bed(M, p); };
  }

  // ---------------------------------------------------------------- the seams
  let lastKey = '', clock = 0;
  function tick(dt) {
    if (!hasG() || !G.map) return;
    clock -= Math.min(0.1, Math.max(0, Number(dt) || 0)); if (clock > 0) return; clock = 0.5;
    const m = G.map;
    try {
      if (POSTS[m.id]) syncKeepers(m);
      if (m.id === ROAD) syncRoad(m);
      syncSleepers(m);
      const L = m._l160, R = ROLES[m.id];
      if (L && L.places && R && on() && (PROFILE[m.id])) {
        // the hearth's seats are copies of their room's role (js/lived160.js): they follow the clock too
        for (const pl of L.places) {
          const r = pl.role; if (!r || r === R) continue;
          if (m.id === 'tavern' || m.id === 'p22_bellwether') { r.set = R.set; r.id = R.id; r.name = R.name; }
          r.fill = Math.min(0.9, fillAt(m.id) * 1.15);
        }
      }
    } catch (e) { warnOnce('tick', e); }
    lastKey = m.id;
  }
  // the Tally's counter and the Boar's beams are cut down / lightened (or put back) with the switch
  function restructure() {
    try {
      for (const id of ['p114_taverns', 'tavern', 'p29_bakery']) {
        const m = G.maps && G.maps[id]; if (!m) continue;
        L6.restore(m);
        if (G.map === m) L6.refresh(); else if (L6.on()) L6.structure(m);
      }
    } catch (e) { warnOnce('restructure', e); }
  }
  function refreshHere() {
    if (!hasG() || !G.map) return;
    const m = G.map;
    try {
      if (POSTS[m.id]) { if (on()) syncKeepers(m); else restoreKeepers(m); }
      if (m.id === ROAD) syncRoad(m);
      if (L6.ROOMS[m.id] && typeof L6.refresh === 'function' && L6.on()) L6.refresh();
    } catch (e) { warnOnce('refresh', e); }
  }
  function talkWire() {
    const q = typeof PEOPLE148 !== 'undefined' ? PEOPLE148 : null; if (!q || !q.EXTRA) return;
    const turn = {};
    const pick = (k, pool, e) => { const n = turn[k] = ((turn[k] == null ? Math.floor(L6.U.hash((e && e._p148 && e._p148.k) || 0, 1, 176) * pool.length) : turn[k]) + 1) % pool.length; return pool[n]; };
    q.EXTRA.p176boarNight = (e) => pick('b', TX.boarNight, e);
    q.EXTRA.p176bellNight = (e) => pick('w', TX.bellNight, e);
  }
  function wire() {
    register();
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function (id) {
        try { barBefore(id); } catch (e) { warnOnce('bar', e); }
        const r = _l.apply(this, arguments);
        try { if (hasG() && G.map) { register(); applyRolesOnce(); syncKeepers(G.map); if (G.mapId === ROAD) syncRoad(G.map); syncSleepers(G.map); clock = 0; } } catch (e) { warnOnce('load', e); }
        // (loaded again from inside the room, js/anim.js took the bar away with this map's other transient things after it
        // was put back: the room is dressed again with it)
        try { if (hasG() && G.mapId === LEADCUP && G.map._l160 && L6.on() && G.map.entities.some((e) => e && e._s176bar !== undefined && !L6.PIECE.get(e))) L6.refresh(); } catch (e) { warnOnce('bar dress', e); }
        return r;
      };
    }
    if (typeof update === 'function') {
      const _u = update;
      update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('update', e); } return r; };
    }
    if (typeof useDeco === 'function') {
      const _d = useDeco;
      useDeco = function (e) {
        try {
          if (e && cordonOn() && (G.mapId === ROAD || G.mapId === HUT)) {
            if (e.use === 'p146_trooper' && (e.trooper === 1 || e.trooper === 2)) { if (typeof msg === 'function') msg(e.trooper === 1 ? TX.trooperTwo : TX.trooperThree, '', 7000); return; }
            if (e.use === 'p146_brazier') { if (typeof msg === 'function') msg(TX.brazier); return; }
          }
        } catch (err) { warnOnce('use', err); }
        return _d.apply(this, arguments);
      };
    }
    if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => { try { const want = on(); if (want !== wasOn) { wasOn = want; applyRoles(); restructure(); for (const id in POSTS) if (G.maps && G.maps[id]) { if (want) syncKeepers(G.maps[id]); else restoreKeepers(G.maps[id]); } if (G.maps && G.maps[ROAD]) syncRoad(G.maps[ROAD]); refreshHere(); } } catch (e) { warnOnce('change', e); } });
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('gfx-shifts176')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.optLabel + ' '));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optHint; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'gfx-shifts176'; b.type = 'button'; b.setAttribute('aria-label', TX.optLabel);
            const sync = () => { b.textContent = on() ? 'On' : 'Off'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
            b.onclick = () => { GFX.shifts176 = !on(); if (typeof GFX.changed === 'function') GFX.changed(); sync(); };
            sync(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
  }
  let wasOn = on(), applied = false;
  const applyRolesOnce = () => { if (!applied) { applied = true; applyRoles(); } };
  applyRolesOnce();
  try { wire(); } catch (e) { warnOnce('wire', e); }

  return { TX, TEXTS, POSTS, PROFILE, on, paintSleeper, syncSleepers, sleeperBed, applyRoles, syncKeepers, restoreKeepers, syncRoad, watchNo, barrierIdx, tableIdx, watchOf, fillAt, register, tick };
})();
if (typeof window !== 'undefined') window.SHIFTS176 = SHIFTS176;
