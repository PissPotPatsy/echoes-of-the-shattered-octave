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
//  2. MEAL HOURS. Every household that sits to eat does so between six in the morning and ten at night (the beds take
//     their sleepers at ten, js/lived160.js): breakfast, the midday meal, supper, and a late cup.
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

  // ---------------------------------------------------------------- 2. meal hours: six in the morning to ten at night
  // (the beds take their sleepers at ten; js/lived160.js)
  const cupLate = () => { const h = hourNow(); return h >= 20.25 && h < 22 ? 'cup' : 'bowl'; };
  function applyRoles() {
    unsetAll();
    if (!on()) return;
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
    if (L6.ROOMS.p114_taverns) setProp(L6.ROOMS.p114_taverns, 'lower', { value: [[2, 2, 8, 2, 0.5]] });
    // the Redoubt's taverns (already open at every hour: the profile makes the small hours quieter)
    if (T) setProp(T, 'fill', { get: () => fillAt('p114_taverns') });
    // the households: breakfast, the midday meal, supper, a late cup
    if (Hh) { setProp(Hh, 'hours', { value: [[6.5, 7.5], [12, 13], [18, 19.25], [20.5, 21.5]] }); setProp(Hh, 'item', { get: cupLate }); }
    if (O) { setProp(O, 'hours', { value: [[7, 7.75], [12, 12.75], [18, 19.25], [20.5, 21.25]] }); setProp(O, 'item', { get: cupLate }); }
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
      if (!e._s176o) e._s176o = { x: e.x, y: e.y, facing: e.facing, hidden: !!e.hidden, solid: e.solid };
      const o = e._s176o;
      if (!live) { e.x = o.x; e.y = o.y; e.facing = o.facing; e.hidden = o.hidden; e.solid = o.solid; continue; }
      if (e.trooper === b) { e.x = BARRIER[0]; e.y = BARRIER[1]; e.facing = BARRIER[2]; e.hidden = false; e.solid = o.solid; }
      else { e.hidden = true; e.solid = false; }
    }
  }
  if (R2 && R2.HANDS) R2.HANDS.push((m, out, F) => {
    if (m.id !== HUT || !cordonOn()) return;
    // the two who are off sleep on their cots: the hut's own cot, and a second against the south wall
    const bed = F.pieces.find((p) => p.t === 'bed'); if (bed) bed.sleeper = true;
    out.push({ t: 'bed', x: 3.15, y: 4.45, ax: 0, side: -1, sleeper: true, cot: true });
  });

  // the Lead Cup's bar goes in with the room's structure, before it is dressed
  if (L6.HOOKS) {
    const prev = L6.HOOKS.structure;
    L6.HOOKS.structure = function (m, R) {
      if (prev) prev.apply(this, arguments);
      try { if (on() && m && m.id === 'p114_taverns') barOf(m, POSTS.p114_taverns[1]); } catch (e) { warnOnce('structure', e); }
    };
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
  // the Tally's counter is cut down (or put back) with the switch
  function restructure() {
    try {
      const m = G.maps && G.maps.p114_taverns; if (!m) return;
      L6.restore(m);
      if (G.map === m) L6.refresh(); else if (L6.on()) L6.structure(m);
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
      loadMap = function () {
        const r = _l.apply(this, arguments);
        try { if (hasG() && G.map) { register(); applyRolesOnce(); syncKeepers(G.map); if (G.mapId === ROAD) syncRoad(G.map); clock = 0; } } catch (e) { warnOnce('load', e); }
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

  return { TX, TEXTS, POSTS, PROFILE, on, applyRoles, syncKeepers, restoreKeepers, syncRoad, watchNo, barrierIdx, tableIdx, watchOf, fillAt, register, tick };
})();
if (typeof window !== 'undefined') window.SHIFTS176 = SHIFTS176;
