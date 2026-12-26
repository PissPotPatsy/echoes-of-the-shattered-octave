// ============================================================
//  people157 — Phase 157, a second look at Port Cantabile, Oakhaven, Whisper-Grove and Stillwater (Phase 148's list,
//  item 5; the owner's rules of 7 Dec: no place left empty unless the books say so; enough housing for each place).
//
//  Each town was read again in the books (record: story/Game Layer/Phase 157 - A second look at the four towns (record).md).
//    OAKHAVEN. The Boar & Dulcimer in the late afternoon was "a third full: carters and quarrymen mostly, a few old men by
//      the hearth, a table of women from the dye-works" (Book One, MS 1382); the game had six to nine in it. And "at dusk,
//      the lamplighters came, walking the lanes with their poles and their tapers, lighting the hush-lamps one by one"
//      (MS 412); the game had none. Both are added, and both go when Oakhaven's people go (the Greening, LIFE60_OAK.gone).
//    PORT CANTABILE. Book Two, Part One: the Long Mole's crowd ("the net-women, the girls, the boy with the barrow"; "the
//      old men on the Mole"), the Lantern Yard's trade (Aether-Glass shot "at a sovereign a pellet from a woman in the
//      Lantern Yard"; the Coast's free press, Vol I), the Salt Stair's six flights of forty-one wet steps with "a lantern on
//      a hook, a washing line, and usually a shop" at each landing, rope and tar on the first. The harbour's day roster
//      (Phase 64) keeps the Yard; these join it on the Mole, the Yard's trade and the Stair; two pairs talk low at night.
//    STILLWATER LANDING. "Smugglers' town. Where Reach timber leaves for Fortis and where Cantabile broadsheets come in. The
//      lockkeeper is bribable and sells the same information to six parties" (Vol II); Pennick was hired "off the dock"
//      (Book Three). Dock hands on the quay, a broadsheet read aloud, a man looking for a berth, and smugglers by night.
//    WHISPER-GROVE. Finished in 416: the Hollows keep their loops, and Phases 146c and 156 gave them the Plaza and the
//      Moot-house. Nothing is added.
//  Housing: Cantabile's people go home up the Stair to the terrace houses and Hesper's four houses on the Yard; Oakhaven's
//  seventeen doors take its forty-odd; Stillwater's day people go home to its houses or their boats, and the smugglers
//  are not from there. Nothing here needs a new bed.
//  Every figure is transient, from a fixed hash: nothing saved, no random number drawn. The crowds' switch is theirs.
// ============================================================
'use strict';

const PEOPLE157 = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const PI = Math.PI;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('people157: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const P = () => (typeof PEOPLE148 !== 'undefined' ? PEOPLE148 : null);
  const hour = () => ((((hasG() && Number.isFinite(+G.tod)) ? +G.tod : 0.5) % 1) + 1) % 1 * 24;
  const oakGone = () => { try { return typeof LIFE60_OAK !== 'undefined' && LIFE60_OAK.gone(); } catch (e) { return false; } };

  const TX = {
    // names
    drinker: S('One of the Boar\'s'), lamplighter: S('A lamplighter'), moleName: S('One of the Mole'), yardName: S('One of the Lantern Yard'),
    shotName: S('The glass-shot seller'), sheetName: S('A broadsheet seller'), stairName: S('One of the Stair'),
    dockName: S('A dock hand'), smuggler: S('Somebody on the quay'),
    // the Boar in the evening: carters and quarrymen, old men by the hearth, the dye-works table
    boar: [
      S('"—the quarry\'s bleeding green again. Two years and it hasn\'t stopped—"'),
      S('"—keep your voice down. The Listening Hour\'s within the hour—"'),
      S('"—my lad\'s on the night shift at the bore. I don\'t sleep till he\'s home—"'),
      S('"—four carts to the Hedge gate and four back empty. Nothing comes in now—"'),
      S('"—in my day you could sing in here. Sing. Out loud, at the bar—"'),
      S('"—the madder\'s gone short. Everything\'s grey this year. Even the cloth—"'),
    ],
    boarTail: S('They drink the way Oakhaven drinks: as if it were a prayer.'),
    // the lamplighters at dusk
    lamp: [
      S('"—one at a time. Light them all at once and they whistle wrong—"'),
      S('"—pole, taper, and don\'t look at the Hedge. That\'s the whole trade—"'),
    ],
    // Port Cantabile: the Mole
    mole: [
      S('"—glass shot, into a thing like that? Might as well throw it sovereigns—"'),
      S('"—forty boats in this harbour and every one of them chiming flat. Flat since the Fracture—"'),
      S('"—when the bell rings you count. You count, and you don\'t stop till it does—"'),
      S('"—we\'re not allowed past the bollards. So we go past the bollards—"'),
      S('"—mind your feet! Barrow! Barrow coming through!—"'),
    ],
    // the Lantern Yard's trade
    shot: [S('"—a sovereign a pellet. Aether-Glass, true-cut. It does for hounds. It doesn\'t do for everything—"')],
    sheet: [
      S('"—broadsheet! What happened at Whisper-Grove, set down by a man who saw it! A penny the sheet!—"'),
      S('"—it says here the Synod knew. It says they\'ve known for three years—"'),
    ],
    // the Salt Stair
    stair: [
      S('"—forty-one steps a flight, and every one of them wet. Count them once and you\'ll never stop—"'),
      S('"—rope and tar. Tar and rope. Anything else, try the third landing—"'),
      S('"—hang it high, or the spray has it back by noon—"'),
    ],
    // at night, low, on the Yard and the landings
    yardNight: [
      S('"—Flambeaux at the counting-house. They pay for talk. So don\'t talk—"'),
      S('"—Oona\'s got the sky-ship on the mast and a price on every crate in her. Somebody\'ll pay it—"'),
    ],
    // Stillwater Landing
    dock: [
      S('"—timber for Fortis, and nobody asks what\'s under the timber—"'),
      S('"—\'Cantabile, the ninth of the month.\' Three weeks old. It\'s still news here—"'),
      S('"—read the bit about Whisper-Grove again. Slowly—"'),
      S('"—looking for a berth. Any berth. I\'ll talk to a ship\'s tanks if I have to—"'),
    ],
    smugglers: [
      S('"—the lockkeeper\'s sold it twice already. Sell it to him a third time—"'),
      S('"—not tonight. The Office has a man on the far bank. Tomorrow—"'),
    ],
  };

  // ---------------------------------------------------------------- kinds, names, talk
  const KIND = { p157_drinker: 'drinker', p157_lamp: 'lamplighter', p157_mole: 'moleName', p157_yard: 'yardName', p157_shot: 'shotName',
    p157_sheet: 'sheetName', p157_stair: 'stairName', p157_dock: 'dockName', p157_smuggler: 'smuggler' };
  function register() {
    const Q = P(); if (!Q) return;
    for (const [id, k] of Object.entries(KIND)) { Q.TX['p157_' + k] = TX[k]; Q.KINDS[id] = 'p157_' + k; }
    try { if (typeof NPCS !== 'undefined') for (const [id, k] of Object.entries(KIND)) if (!NPCS[id]) NPCS[id] = { name: TX[k], sprite: 'townsman', portrait: 'townsman', tier: 'low', greet: { polite: Q.TX.greet, normal: Q.TX.greet, blunt: Q.TX.greet }, topics: {} }; } catch (e) { warnOnce('npcs', e); }
    const turn = {};
    const pick = (set, pool, e) => { const n = turn[set] = ((turn[set] == null ? e._p148.k * 5 : turn[set]) + 1) % pool.length; return pool[n]; };
    const tail = (e) => [Q.TX.tail0, Q.TX.tail1, Q.TX.tail2][e._p148.k % 3];
    Q.EXTRA.p157boar = (e) => pick('b', TX.boar, e) + ' ' + TX.boarTail;
    Q.EXTRA.p157lamp = (e) => pick('l', TX.lamp, e);
    Q.EXTRA.p157mole = (e, nt) => nt ? pick('yn', TX.yardNight, e) : pick('m', TX.mole, e) + ' ' + tail(e);
    Q.EXTRA.p157shot = (e) => TX.shot[0];
    Q.EXTRA.p157sheet = (e) => pick('s', TX.sheet, e);
    Q.EXTRA.p157stair = (e, nt) => nt ? pick('yn', TX.yardNight, e) : pick('st', TX.stair, e);
    Q.EXTRA.p157dock = (e, nt) => nt ? pick('sm', TX.smugglers, e) : pick('d', TX.dock, e) + ' ' + tail(e);
  }

  const has = (s) => typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[s];
  const spr = (a, b) => (has(a) ? a : b);
  // hours: [from, to) on the clock (wrapping past midnight); outside them a figure is hidden (see tick)
  const within = (h, w) => (w[0] <= w[1] ? h >= w[0] && h < w[1] : h >= w[0] || h < w[1]);
  const hours = (e, w) => { if (e) e._p157h = w; return e; };

  // ---------------------------------------------------------------- Oakhaven: the Boar, and the lamplighters
  function dressBoar(m) {
    const Q = P(); if (!Q || oakGone()) return 0;
    const K = Q.kit(m); let n = 0; const H = [16, 23.5];
    const put = (x, y, f, s) => { const r = K.near(x, y, f, s, { id: 'p157_drinker', set: 'p157boar' }); if (r) hours(K.out[K.out.length - 1], H); n += r; };
    // carters and quarrymen at the long tables; old men by the hearth wall; the dye-works women's table
    put(3.4, 6.2, 0, 'townsman'); put(4.8, 6.6, PI, spr('p150_drover', 'townsman')); put(9.4, 4.6, PI / 2, 'townsman'); put(9.6, 7.6, -PI / 2, spr('p150_farmer', 'townsman'));
    put(2.2, 3.8, 0, spr('p60_man_c', 'townsman')); put(2.4, 7.6, 0, spr('p60_man_a', 'townsman'));
    put(12.4, 7.4, PI, 'townswoman'); put(13.6, 6.4, PI, spr('p150_farmwife', 'townswoman')); put(12.6, 3.0, PI / 2, 'townswoman');
    return n;
  }
  function dressOakhaven(m) {
    const Q = P(); if (!Q || oakGone()) return 0;
    const K = Q.kit(m); let n = 0;
    // a lamplighter's round: from hush-lamp to hush-lamp, nearest first, along whatever stretch is open all the way
    const lamps = m.entities.filter((e) => e && e.kind === 'deco' && e.sprite === 'lamp').map((e) => [e.x, e.y]);
    const tried = new Set();
    for (let r = 0; r < lamps.length && n < 2; r++) {
      const start = lamps[(r * 7) % lamps.length]; const key = start.join(','); if (tried.has(key)) continue; tried.add(key);
      const chain = [start]; const left = lamps.filter((p) => p !== start);
      while (chain.length < 5 && left.length) { const c = chain[chain.length - 1]; left.sort((a, b) => Math.hypot(a[0] - c[0], a[1] - c[1]) - Math.hypot(b[0] - c[0], b[1] - c[1])); const nx = left.shift(); if (Math.hypot(nx[0] - c[0], nx[1] - c[1]) > 12) break; chain.push(nx); }
      if (chain.length < 3) continue;
      const pts = chain.map(([x, y]) => [x + 0.9, y + 0.9]);
      const before = K.out.length;
      if (walkNear(K, pts, 40 + r, { single: true, speed: 0.3, a: spr(n ? 'p60_man_c' : 'p60_man_b', 'townsman'), extra: { id: 'p157_lamp', set: 'p157lamp' } })) { for (let i = before; i < K.out.length; i++) hours(K.out[i], [18.5, 21.5]); n++; }
    }
    return n;
  }

  // a pair, or a walk, tried at the spot asked for and then at the nearest spots round it that are clear
  function pairNear(K, x, y, ang, k, o) {
    for (let r = 0; r <= 2.5; r += 0.5) for (let a = 0; a < (r ? 8 : 1); a++) { const n = K.pair(x + Math.cos(a * PI / 4) * r, y + Math.sin(a * PI / 4) * r, ang, k, o); if (n) return n; }
    return 0;
  }
  function walkNear(K, pts, k, o) {
    for (const dy of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) for (const dx of [0, 1, -1, 2]) { const n = K.walkers(pts.map(([x, y]) => [x + dx * 0.5, y + dy]), k, o); if (n) return n; }
    return 0;
  }
  // ---------------------------------------------------------------- Port Cantabile: the Mole, the Yard's trade, the Stair
  function dressHarbour(m) {
    const Q = P(); if (!Q) return 0;
    const K = Q.kit(m, { avoidLamps: true }); let n = 0; const DAY = [7, 19];
    const last = (w) => { for (let i = K.out.length - 1; i >= 0 && !K.out[i]._p157h; i--) hours(K.out[i], w); };
    // the Long Mole: two pairs of old men at the edge, girls past the bollards, the boy with the barrow
    n += pairNear(K, 63.5, 51.0, 0.3, 11, { id: 'p157_mole', set: 'p157mole', a: spr('p60_man_c', 'townsman'), b: spr('p60_man_a', 'townsman') }); last(DAY);
    n += pairNear(K, 76.5, 48.6, PI / 2 + 0.3, 13, { id: 'p157_mole', set: 'p157mole', a: spr('p60_man_a', 'townsman'), b: spr('p60_man_b', 'townsman') }); last(DAY);
    const girls = pairNear(K, 58.6, 53.6, 0, 15, { id: 'p157_mole', set: 'p157mole', a: spr('p60_wom_c', 'townswoman'), b: spr('p60_wom_c', 'townswoman') }); last(DAY);
    if (girls) K.out.slice(-2).forEach((e) => { e.scale = 0.84; }); n += girls;
    n += walkNear(K, [[55.5, 51.0], [70.5, 51.0]], 17, { single: true, speed: 0.4, a: spr('p17c_child', 'townsman'), extra: { id: 'p157_mole', set: 'p157mole' } }); last(DAY);
    // the Lantern Yard's trade: the woman selling glass shot, a broadsheet and two reading it
    n += K.near(38.5, 45.6, PI / 2, spr('p60_wom_b', 'townswoman'), { id: 'p157_shot', set: 'p157shot' }); last(DAY);
    n += K.near(30.5, 46.2, PI / 2, spr('p60_man_b', 'townsman'), { id: 'p157_sheet', set: 'p157sheet' }); last(DAY);
    n += pairNear(K, 32.6, 47.4, 0, 19, { id: 'p157_yard', set: 'p157mole' }); last(DAY);
    // the Salt Stair: rope and tar on the first landing, a washing line on the third, people going up and down two flights
    n += K.near(28.6, 40.4, 0, spr('p60_man_b', 'townsman'), { id: 'p157_stair', set: 'p157stair' }); last(DAY);
    n += K.near(29.0, 36.4, 0, spr('p60_wom_a', 'townswoman'), { id: 'p157_stair', set: 'p157stair' }); last(DAY);
    for (const [k, r0] of [[1, 41], [3, 35]]) { n += K.walkers([[43.6, r0 + 1.0], [31.6, r0 + 1.0]], 21 + k, { off: 0.4, speed: 0.28, extra: { id: 'p157_stair', set: 'p157stair' } }) ? 2 : 0; last([6, 21]); }
    // at night, two pairs talking low: at a door on the Yard, and on the third landing
    n += pairNear(K, 36.4, 45.6, PI / 2, 23, { id: 'p157_yard', set: 'p157mole', night: 'nightonly' }); last([0, 24]);
    n += pairNear(K, 28.6, 37.6, 0, 25, { id: 'p157_stair', set: 'p157stair', night: 'nightonly' }); last([0, 24]);
    return n;
  }

  // ---------------------------------------------------------------- Stillwater Landing
  function dressLanding(m) {
    const Q = P(); if (!Q) return 0;
    const K = Q.kit(m, { avoidLamps: true }); let n = 0; const DAY = [6, 20];
    const last = (w) => { for (let i = K.out.length - 1; i >= 0 && !K.out[i]._p157h; i--) hours(K.out[i], w); };
    { const o = { off: 0.4, speed: 0.36, a: spr('p16f_dockman', 'townsman'), b: spr('p60_man_a', 'townsman'), extra: { id: 'p157_dock', set: 'p157dock' } };
      let w = 0; for (const p of [[[4.5, 13.0], [27.5, 13.0]], [[2.5, 9.4], [13.0, 9.4]], [[21.0, 9.6], [31.0, 9.6]], [[21.0, 13.6], [31.0, 13.6]], [[2.5, 12.0], [9.0, 12.0]]]) { w = walkNear(K, p, 31, o); if (w) break; }
      n += w ? 2 : 0; last(DAY); }
    n += K.near(17.6, 10.2, PI / 2, spr('p60_man_b', 'townsman'), { id: 'p157_dock', set: 'p157dock' }); last(DAY);
    n += K.pair(19.6, 10.6, 0, 33, { id: 'p157_dock', set: 'p157dock' }); last(DAY);
    n += K.near(10.6, 14.4, PI / 2, spr('p16f_dockman', 'townsman'), { id: 'p157_dock', set: 'p157dock' }); last(DAY);
    // by night, smugglers at the ends of the quay
    n += K.pair(30.4, 10.4, PI / 2, 35, { id: 'p157_smuggler', set: 'p157dock', night: 'nightonly' }); last([0, 24]);
    n += K.pair(3.6, 10.2, 0, 37, { id: 'p157_smuggler', set: 'p157dock', night: 'nightonly' }); last([0, 24]);
    return n;
  }

  // ---------------------------------------------------------------- wiring
  // who is shown: the crowds' switch, the night rule (people148's), their own hours, and Oakhaven's people gone with the
  // Greening. Applied after every update, on top of people148's, for this module's figures only.
  function settleTick() {
    if (!hasG() || !G.map || !Array.isArray(G.ents)) return;
    const Q = P(); const on = !Q || !Q.on || Q.on();
    const h = hour(), nt = h < 5 || h >= 21, gone = oakGone() && (G.mapId === 'oakhaven' || G.mapId === 'tavern');
    for (const e of G.ents) {
      if (!e || !e._p157h || e.kind !== 'npc') continue;
      const p = e._p148 || {};
      e.hidden = !on || gone || !within(h, e._p157h) || (nt && p.night === 'home') || (!nt && p.night === 'nightonly');
    }
  }
  function wire() {
    const Q = P(); if (!Q) return;
    register();
    Object.assign(Q.DRESSERS, { tavern: dressBoar, oakhaven: dressOakhaven, cantabile_harbour: dressHarbour, flume_landing: dressLanding });
    if (typeof update === 'function') { const _u = update; update = function () { const r = _u.apply(this, arguments); try { settleTick(); } catch (e) { warnOnce('tick', e); } return r; }; }
    if (typeof Q.settle === 'function') { const _s = Q.settle; Q.settle = function () { const r = _s.apply(this, arguments); try { settleTick(); } catch (e) { warnOnce('settle', e); } return r; }; }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { TX, TEXTS, KIND, dressBoar, dressOakhaven, dressHarbour, dressLanding, within, settleTick };
})();
if (typeof window !== 'undefined') window.PEOPLE157 = PEOPLE157;
