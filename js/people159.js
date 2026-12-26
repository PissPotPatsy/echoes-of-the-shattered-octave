// ============================================================
//  people159 — Phase 159, interiors at work, part one: Oakhaven's workplaces (ROADMAP W5: "People at work inside the
//  houses, shops, the Boar, the chapel, the Greenhall; more things on shelves and tables everywhere").
//
//  Read in Book One first (record: story/Game Layer/Phase 159 - Interiors at work, Oakhaven (record).md). Everything here
//  belongs to the Reach before the Rite (the story in order, Phase 158): it is gone when Oakhaven's people go.
//    THE GREENHALL. The reed-growers' guildhall, "every beam in it was carved", hung over with "the Synod's iron-grey and
//      bronze, the Consortium's green and black", the Queen's seal "where the Cantor's chair used to stand"; the
//      Governor's audiences and petitions (MS 682 to 684); Legionnaires walk Kaelen in (678). Added: two banners, two
//      Legionnaires at the door, and petitioners waiting on a bench by day.
//    THE BAKER'S. "The baker's wife, floured to the elbow ... her husband pulled her inside" (MS 652): the game had the
//      wife and not the husband. He is at the oven; loaves on the boards, flour in a barrel.
//    THE TANNERY. "The tannery reek covered the smell of green sap" (326); its runoff goes out "through a stone culvert"
//      (2051). Two hands at the pumps; barrels and baskets.
//    ROOKE'S SURGERY. A Surgeon-Grafter keeping a census of the burl-sick (2397). A patient waiting by day; bottles.
//    THE CHANDLER'S, ORLA HALE'S, LYRA'S, THE BOAR. Things on the shelves and tables: candles and rope at the
//      chandler's (and a customer by day), a kettle and a bed at Orla's (she is rooted in her chair, as the book has
//      her, 1015), Lyra's notebooks (canon: the notebooks, 544) and a kettle, casks behind the Boar's bar.
//    THE CHAPEL already keeps its sermons three times a week (Phase 15), and the Carders' mill is idle by canon ("Nobody
//    has carded it since the engine stopped"): neither gets anyone new.
//  Every figure and thing is transient, from a fixed hash: nothing saved, no random number. The crowds' switch is theirs.
// ============================================================
'use strict';

const PEOPLE159 = (function () {
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const PI = Math.PI;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('people159: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const P = () => (typeof PEOPLE148 !== 'undefined' ? PEOPLE148 : null);
  const oakGone = () => { try { return typeof LIFE60_OAK !== 'undefined' && LIFE60_OAK.gone(); } catch (e) { return false; } };

  const TX = {
    petitioner: S('A petitioner'), baker: S('Tull, the baker'), hand: S('A tannery hand'), patient: S('One of Rooke\'s patients'), customer: S('A customer'),
    // things
    banner: S('A banner over the carvings: the Synod\'s iron-grey and bronze, or the Consortium\'s green and black.'),
    legion: S('A Carillon Legionnaire at the door. Its bell is level with your shoulder, and something in it is talking, patiently.'),
    ledgers: S('The petitions, in a pile, each tied with tape.'),
    loaves: S('Loaves on the board, cooling.'),
    flour: S('A barrel of flour, the lid off, a scoop in it.'),
    candles: S('A tallow candle on its stand, burning, to show the customers what they are buying.'),
    rope: S('Rope, coiled the chandler\'s way.'),
    bottles: S('Bottles, stoppered and labelled in a careful hand.'),
    cot: S('A cot with a clean sheet, and a basin under it.'),
    kettle: S('A kettle on the hob.'),
    bed: S('A bed, made.'),
    notebooks: S('Notebooks in a pile: years of them, in a Cantor\'s hand.'),
    casks: S('Casks behind the bar, the nearest one on tap.'),
    barrels: S('Barrels of the tannery\'s liquor, and a basket of scraped hides.'),
    // talk
    petition: [
      S('"—a petition about the well-house. Third time. He\'ll read it this time—"'),
      S('"—the Cantor\'s chair used to stand there. Now it\'s glass and a frame—"'),
      S('"—you don\'t ask the Governor for anything now. You ask the Factor, and she writes it down in green—"'),
    ],
    bake: [
      S('"—a loaf for the night-hummers first. They\'ve had the first loaf since the first autumn of the Hedge—"'),
      S('"—proving\'s slow. Everything\'s slow since the bore went in—"'),
    ],
    tan: [
      S('"—the reek covers it. That\'s why they all went down to the Hollow, the first ones—"'),
      S('"—runoff\'s green again. Out through the culvert and under the Hedge, and good luck to it—"'),
    ],
    patientTalk: [
      S('"—it\'s only in the wrist. Only the wrist. He\'ll graft it back, he says—"'),
      S('"—he counts us. Every Rootday. He says it\'s so he knows how many beds. I know what it\'s for—"'),
    ],
    shop: [S('"—tallow, not wax. Wax is for the chapel and the Governor—"')],
  };

  const KIND = { p159_petitioner: 'petitioner', p159_baker: 'baker', p159_hand: 'hand', p159_patient: 'patient', p159_customer: 'customer' };
  function register() {
    const Q = P(); if (!Q) return;
    for (const [id, k] of Object.entries(KIND)) { Q.TX['p159_' + k] = TX[k]; Q.KINDS[id] = 'p159_' + k; }
    try { if (typeof NPCS !== 'undefined') for (const [id, k] of Object.entries(KIND)) if (!NPCS[id]) NPCS[id] = { name: TX[k], sprite: 'townsman', portrait: 'townsman', tier: 'low', greet: { polite: Q.TX.greet, normal: Q.TX.greet, blunt: Q.TX.greet }, topics: {} }; } catch (e) { warnOnce('npcs', e); }
    const turn = {};
    const pick = (set, pool, e) => { const n = turn[set] = ((turn[set] == null ? e._p148.k * 3 : turn[set]) + 1) % pool.length; return pool[n]; };
    Q.EXTRA.p159petition = (e) => pick('p', TX.petition, e);
    Q.EXTRA.p159bake = (e) => pick('b', TX.bake, e);
    Q.EXTRA.p159tan = (e) => pick('t', TX.tan, e);
    Q.EXTRA.p159patient = (e) => pick('s', TX.patientTalk, e);
    Q.EXTRA.p159shop = () => TX.shop[0];
  }

  const has = (s) => typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[s];
  const spr = (a, b) => (has(a) ? a : b);
  function thing(m, sprite, x, y, label, o) {
    return m.add(Object.assign({ kind: 'deco', sprite, x, y, scale: 0.7, solid: false, radius: 0.2, label, transient: true, _p148: { set: 'deco' }, _p159: 1 }, o || {}));
  }
  const DAY = [7, 18];
  const hours = (K, from, w) => { for (let i = from; i < K.out.length; i++) K.out[i]._p157h = w; };   // people157 applies the hours

  function dressGreenhall(m) {
    const Q = P(); if (!Q || oakGone()) return 0;
    const K = Q.kit(m); let n = 0;
    thing(m, spr('p12_banner', 'shelf'), 5.5, 1.3, TX.banner, { scale: 1.1 }); thing(m, spr('p12_banner', 'shelf'), 11.5, 1.3, TX.banner, { scale: 1.1 });
    thing(m, spr('legionnaire', 'townsman'), 6.4, 10.2, TX.legion, { solid: true, radius: 0.3, scale: 1.0, facing: -PI / 2 });
    thing(m, spr('legionnaire', 'townsman'), 10.6, 10.2, TX.legion, { solid: true, radius: 0.3, scale: 1.0, facing: -PI / 2 });
    thing(m, spr('p16d_ledgers', 'bookpile'), 10.2, 3.3, TX.ledgers, { scale: 0.55 });
    const f = K.out.length;
    n += K.near(3.0, 5.0, 0, 'townsman', { id: 'p159_petitioner', set: 'p159petition' });
    n += K.near(3.0, 6.0, 0, 'townswoman', { id: 'p159_petitioner', set: 'p159petition' });
    n += K.near(13.6, 7.4, PI, spr('p150_farmer', 'townsman'), { id: 'p159_petitioner', set: 'p159petition' });
    hours(K, f, [9, 16]);
    return n;
  }
  function dressBakery(m) {
    const Q = P(); if (!Q || oakGone()) return 0;
    const K = Q.kit(m); let n = 0;
    thing(m, spr('p9p_bread', 'crates'), 8.4, 3.9, TX.loaves, { scale: 0.55 });
    thing(m, spr('p9p_bread', 'crates'), 6.5, 2.6, TX.loaves, { scale: 0.5 });
    thing(m, spr('p_barrel_open', 'p_barrel'), 1.6, 4.4, TX.flour, { scale: 0.6, solid: true, radius: 0.3 });
    const f = K.out.length;
    n += K.near(2.9, 2.6, -PI / 2 - 0.4, 'townsman', { id: 'p159_baker', set: 'p159bake' });
    hours(K, f, [4, 19]);
    return n;
  }
  function dressTannery(m) {
    const Q = P(); if (!Q || oakGone()) return 0;
    const K = Q.kit(m); let n = 0;
    thing(m, 'p_barrel', 13.2, 2.4, TX.barrels, { solid: true, radius: 0.3, scale: 0.65 }); thing(m, 'p_barrel', 13.2, 3.4, TX.barrels, { solid: true, radius: 0.3, scale: 0.65 });
    thing(m, spr('p60_basket', 'crates'), 1.8, 4.6, TX.barrels, { scale: 0.55 });
    const f = K.out.length;
    n += K.near(3.5, 6.0, PI / 2, spr('p60_man_a', 'townsman'), { id: 'p159_hand', set: 'p159tan' });
    n += K.near(10.5, 6.0, PI / 2, spr('p60_man_c', 'townsman'), { id: 'p159_hand', set: 'p159tan' });
    hours(K, f, DAY);
    return n;
  }
  function dressSurgery(m) {
    const Q = P(); if (!Q || oakGone()) return 0;
    const K = Q.kit(m); let n = 0;
    thing(m, spr('p113_cot', spr('p96v_cot', 'bed')), 2.6, 1.8, TX.cot, { scale: 0.8 });
    thing(m, spr('p73_bottle', 'p17c_bottle'), 9.2, 6.2, TX.bottles, { scale: 0.45 }); thing(m, spr('p17c_bottle', 'p73_bottle'), 9.7, 6.0, TX.bottles, { scale: 0.45 });
    const f = K.out.length;
    n += K.near(3.6, 6.4, 0, 'townswoman', { id: 'p159_patient', set: 'p159patient' });
    hours(K, f, [8, 17]);
    return n;
  }
  function dressChandler(m) {
    const Q = P(); if (!Q || oakGone()) return 0;
    const K = Q.kit(m); let n = 0;
    thing(m, spr('p12_candle', 'shelf'), 6.4, 2.1, TX.candles, { scale: 0.5 }); thing(m, spr('p12_candle', 'shelf'), 6.4, 5.9, TX.candles, { scale: 0.5 });
    thing(m, spr('coil', 'p16d_rope'), 4.2, 6.4, TX.rope, { scale: 0.55 }); thing(m, spr('p16d_rope', 'coil'), 1.4, 1.4, TX.rope, { scale: 0.55 });
    const f = K.out.length;
    n += K.near(3.4, 3.8, 0, 'townswoman', { id: 'p159_customer', set: 'p159shop' });
    hours(K, f, [9, 17]);
    return n;
  }
  function dressOrla(m) {
    if (oakGone()) return 0;
    thing(m, spr('p13h_kettle', 'p9p_kettle'), 1.6, 2.0, TX.kettle, { scale: 0.45 });
    thing(m, spr('p29_bed', 'bed'), 7.6, 1.6, TX.bed, { scale: 0.8 });
    thing(m, spr('p60_basket', 'crates'), 5.6, 3.4, '', { scale: 0.45 });
    return 0;
  }
  function dressLyra(m) {
    if (oakGone()) return 0;
    thing(m, spr('p30_book', 'bookpile'), 6.2, 4.3, TX.notebooks, { scale: 0.5 });
    thing(m, spr('p13h_kettle', 'p9p_kettle'), 1.6, 4.6, TX.kettle, { scale: 0.45 });
    return 0;
  }
  function dressBoarThings(m, base) {
    thing(m, 'p_barrel', 14.6, 1.6, TX.casks, { solid: true, radius: 0.3, scale: 0.6 }); thing(m, 'p_barrel', 15.2, 2.4, TX.casks, { solid: true, radius: 0.3, scale: 0.6 });
    return base ? base(m) : 0;
  }

  // the rooms with no people of their own still need dressing once each time they are entered: a dresser that returns 0
  // would be called again (people148 dresses a map with none of its own figures), so these mark the map themselves
  const once = (fn) => (m) => { const r = fn(m); if (!r) m._p148 = 1; return r || 0; };
  function wire() {
    const Q = P(); if (!Q) return;
    register();
    const D = Q.DRESSERS, boar = D.tavern;
    Object.assign(D, {
      greenhall: dressGreenhall, p29_bakery: dressBakery, tannery: dressTannery, surgery: dressSurgery, p29_chandler: dressChandler,
      orla_house: once(dressOrla), lyra_house: once(dressLyra), tavern: (m) => (oakGone() ? 0 : dressBoarThings(m, boar)),
    });
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { TX, TEXTS, KIND, dressGreenhall, dressBakery, dressTannery, dressSurgery, dressChandler, dressOrla, dressLyra };
})();
if (typeof window !== 'undefined') window.PEOPLE159 = PEOPLE159;
