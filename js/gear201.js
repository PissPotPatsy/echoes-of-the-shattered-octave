// gear201 — Phase 201: every keeper's gear (14 Dec 2026)
//
// The owner, 5 Dec, on Phase 114d's fourth question: "yes the other keeps should do the same"; on the Phase 114f sheets:
// "1 yes. 2 no. 3 yes" (the pieces as drawn; the reused set pieces stay; the Reach's four road keepers leave pairs too);
// and: "although these weapons are good they cannot be the best ones in the game by a long shot". On 14 Dec: "Build the
// realm gear for the keepers."
//
// As the Rift's two keepers have done since Phase 114d (js/gear114d.js), each keeper leaves a weapon and a piece of armour
// chosen by the calling being played, once, in its own place, and late to a save that had already dealt with it:
//   the seven of Phase 114f   the Flint-Back, the Standing Note, the Lamplighter of the Seventh Chain, the Nineteen,
//                             Brother-Captain Aurel Sant, the Tallyman (met, not fought: his pair comes with his gift),
//                             the Stray. Their pieces are the ones on the approved sheets (tools/dev/gear114e/proto.html).
//   the Reach's road keepers  the Hiss, the Briar Queen, the Hollow Dog, the Sunk Bell (js/roads86.js). The sheets had no
//                             drawings for these: every piece of theirs is [PROPOSED], made from each road's own lore.
// What a keeper already left (the Ridge-Flint, the Beam-Key, the Lamplighter's Hood, the Brake-Gloves, the Dark Stave, the
// Tallyman's Hook, the Magazine Mallet) is that keeper's piece for the calling the sheet marks "already left", and lies
// where it always lay: this module never takes it from anyone and never gives a second. A place's own set piece in a pair
// (the Winchman's Cap, the Brake-Lever, the Bearer's Cowl, the Pilgrim's Sandals and Robe) comes with the pair if you have
// none. Everyone keeps getting the trophy. The Cantor's weapon from every keeper is something she sings with.
//
// THE LIMITS (Rulings of 5 Dec 2026): no weapon above 16 damage a second (mean damage over swing time), body armour 7 at
// most, a helm or a shield 3, hands or feet 2. A piece's worth is its one gift. test/gear201.test.js holds every piece to it.
//
// Every gift is worked by wrapping the game's own functions (attack, castSong, addNoise, updateNarrow, damagePlayer,
// enemyUpdate, beginLockpick, GEAR87.special, GEAR114D.poleLit), and four places ask this module one question each
// (fireMul: js/heights92.js, js/pilgrim95.js; deaf: js/whitemile97.js; fallMul: js/game.js). Nothing is drawn by chance,
// no entity is added to any map, nothing is timed by the clock on the wall, and nothing here acts until a piece is held or
// worn. Like js/gear114d.js, the frame's work rides on updateNarrow and update() is never wrapped.
// Flags (0 or 1): p201_<keeper> (that keeper's pair given).
'use strict';

const GEAR201 = (function () {
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; if (typeof console !== 'undefined') console.warn('gear201: ' + k, e); } };
  const CALLINGS = ['blade', 'cantor', 'corsair', 'archivist', 'penitent', 'quarry'];

  // ---------------------------------------------------------------- the colours (the sheets' own, and the roads')
  const P = {
    chalk: '#e8e4d8', chalkD: '#b9b3a2', flint: '#1c1b20', flintL: '#4a4856', shell: '#efe9da', shellD: '#c7bfaa', antler: '#c9b48c', antlerD: '#8f7b58',
    tallow: '#e9d9a2', moth: '#9a958c', mothD: '#6c675f', iron: '#4a4c52', ironL: '#7a7d84', ironH: '#a9acb3', rust: '#7c4a2c', rustL: '#a4673f',
    oil: '#3a3a2c', oilL: '#5c5a44', horn: '#a8875a', hornD: '#6e5534', felt: '#7a756c', feltD: '#57534c', soot: '#2a2828', sootL: '#4c4848',
    black: '#0d0d10', velvet: '#22142a', velvetL: '#3e2a48', amber: '#d8963a', amberL: '#f6d58c', white: '#f3f1ea', whiteG: '#c8c4bb', brass: '#b28a3a', brassL: '#e0bd6a', brassD: '#7d5e22',
    bronze: '#b4873e', bronzeL: '#e3b86a', bronzeD: '#7a5524', copper: '#b06a3e', verd: '#5fa88a', wood: '#6e5136', woodD: '#4c3825', ash: '#a5875f', leather: '#5b3f2b', leatherD: '#3f2b1d',
    linen: '#e6e0cf', linenD: '#bdb5a0', silk: '#16141a', silkL: '#3a3642', red: '#8c2f2a', paper: '#d9cfb4', ink: '#2a2620', glass: '#9fd8e6', glassD: '#5aa6bc', powder: '#4a4a4e', fire: '#f0a040', fireL: '#ffe090',
    grey: '#7d8189', greyD: '#5a5e66', greyL: '#a7abb3',
    // the roads [PROPOSED]
    turf: '#4f6a3a', turfD: '#34472a', peat: '#3b2c22', peatL: '#5d4635', thorn: '#3f5a34', lampP: '#dfe8c8', bone: '#e4dcc4', boneD: '#b3a98c', mist: '#aab0b4', mistD: '#7c8388',
    tar: '#1f1c1c', tarL: '#3b3634', cork: '#b08a5c', corkD: '#7d6038', pool: '#4a7a6a', poolD: '#2f5449', wool: '#cfc6ae', woolD: '#9d947c', rope: '#b8a47a', hide: '#7a5a3c', hideD: '#54402b', stat: '#b9a6e0',
  };
  // the shapes the sheets were drawn from: (d, main, light, dark, accent)
  const SHAPE = {
    blade: (d, m, l, k, a) => { d.l(8, 31, 29, 10, m, 3); d.l(9, 31, 29, 11, l); d.l(29, 10, 31, 8, l, 2); d.l(5, 28, 11, 34, k, 3); d.r(3, 33, 5, 5, a); },
    knife: (d, m, l, k, a) => { d.l(12, 27, 27, 12, m, 3); d.l(13, 27, 27, 13, l); d.l(6, 33, 12, 27, k, 3); d.r(10, 26, 5, 2, a); },
    club: (d, m, l, k, a) => { d.l(10, 35, 24, 15, k, 3); d.e(27, 11, 7, 7, m); d.e(26, 10, 3, 3, l); d.r(8, 33, 4, 4, a); },
    maul: (d, m, l, k, a) => { d.l(8, 36, 22, 13, k, 4); d.r(14, 3, 22, 12, m); d.r(15, 4, 20, 3, l); d.r(14, 3, 3, 12, l); d.r(16, 13, 18, 2, a); },
    pole: (d, m, l, k, a) => { d.l(8, 38, 28, 6, k, 3); d.l(28, 6, 32, 2, m, 3); d.l(28, 6, 34, 8, m, 2); d.p(31, 3, l); d.r(6, 36, 4, 3, a); },
    flail: (d, m, l, k, a) => { d.l(6, 36, 16, 22, k, 3); for (let i = 0; i < 5; i++) d.e(18 + i * 3, 19 - i * 2, 2, 2, a); d.e(32, 9, 6, 6, m); d.e(31, 8, 2, 2, l); },
    pistol: (d, m, l, k, a) => { d.l(4, 31, 13, 25, k, 4); d.l(13, 24, 34, 14, m, 3); d.l(14, 23, 34, 13, l); d.r(14, 24, 5, 4, m); d.l(18, 27, 20, 31, m); d.p(16, 23, a); d.p(17, 22, a); },
    horn: (d, m, l, k, a) => { d.r(4, 28, 6, 5, k); d.l(9, 30, 22, 19, m, 4); d.l(10, 29, 22, 18, l); d.e(28, 14, 7, 8, m); d.e(29, 13, 5, 6, k); d.e(30, 12, 3, 4, 'black'); d.p(25, 8, a); },
    bell: (d, m, l, k, a) => { d.r(18, 4, 4, 5, k); d.e(20, 18, 11, 12, m); d.r(9, 18, 23, 12, m); d.e(16, 15, 3, 6, l); d.r(8, 29, 25, 3, k); d.e(20, 33, 3, 3, a); },
    reed: (d, m, l, k, a) => { d.l(8, 34, 30, 8, m, 4); d.l(9, 33, 30, 9, l); for (let i = 0; i < 4; i++) d.p(13 + i * 4, 28 - i * 4, k); d.e(31, 7, 3, 3, a); },
    tine: (d, m, l, k, a) => { d.l(10, 36, 22, 10, m, 4); d.l(17, 22, 27, 17, m, 3); d.l(22, 10, 26, 3, m, 3); d.l(11, 35, 22, 11, l); d.l(9, 37, 4, 39, a, 2); d.l(12, 37, 14, 39, a); },
    gauntlet: (d, m, l, k, a) => { d.e(20, 20, 10, 11, m); d.r(10, 24, 20, 11, m); d.e(10, 19, 3, 6, m); d.e(20, 17, 7, 6, l); d.r(10, 32, 20, 4, k); d.r(13, 33, 14, 2, a); },
    hood: (d, m, l, k, a) => { d.e(20, 18, 12, 14, m); d.r(8, 22, 24, 15, m); d.e(20, 15, 10, 11, k); d.e(20, 20, 7, 9, a); d.l(8, 36, 13, 24, k); d.l(32, 36, 27, 24, k); },
    cap: (d, m, l, k, a) => { d.e(20, 18, 12, 10, m); d.r(8, 18, 24, 6, m); d.e(18, 14, 5, 4, l); d.r(6, 23, 28, 3, k); d.r(18, 9, 4, 3, a); },
    boots: (d, m, l, k, a) => { for (const ox of [3, 20]) { d.r(ox + 4, 6, 9, 22, m); d.r(ox + 4, 26, 15, 6, m); d.r(ox + 4, 6, 9, 3, k); d.r(ox + 5, 8, 2, 16, l); d.r(ox + 3, 32, 17, 3, a); } },
    coat: (d, m, l, k, a) => { d.r(10, 7, 20, 30, m); d.r(5, 9, 6, 20, m); d.r(29, 9, 6, 20, m); d.r(15, 5, 10, 3, k); d.l(20, 8, 20, 36, k); d.r(11, 9, 3, 26, l); d.r(22, 14, 6, 6, a); },
    robe: (d, m, l, k, a) => { d.e(20, 9, 7, 7, m); d.r(10, 14, 20, 24, m); d.r(6, 15, 5, 17, m); d.r(29, 15, 5, 17, m); d.r(12, 15, 3, 22, l); d.l(20, 15, 20, 37, k); d.r(10, 26, 20, 2, a); },
    apron: (d, m, l, k, a) => { d.r(10, 6, 20, 31, m); d.r(12, 8, 16, 26, l); d.r(13, 9, 14, 24, m); d.l(10, 6, 14, 2, k); d.l(30, 6, 26, 2, k); d.r(13, 22, 14, 4, a); },
    shield: (d, m, l, k, a) => { d.e(20, 20, 14, 15, m); d.e(18, 17, 9, 9, l); d.e(20, 20, 4, 4, a); d.l(6, 20, 34, 20, k); },
    plate: (d, m, l, k, a) => { d.e(20, 20, 13, 15, m); d.r(7, 6, 26, 4, k); d.e(20, 18, 10, 12, l); d.r(19, 7, 2, 28, k); d.r(7, 31, 26, 3, k); d.e(20, 16, 3, 3, a); },
  };
  // how each shape is held and swung, and how it looks in the hand and on the doll (js/gearlook21.js, js/fp87.js)
  const WSHAPE = {
    blade: { img: 'fp_sword', speed: 0.5, reach: 1.45, noise: 1.2, type: 'iron', kind: 'sword', len: 8.5 },
    knife: { img: 'fp_knife', speed: 0.4, reach: 1.2, noise: 0.5, type: 'iron', kind: 'knife', len: 4 },
    club: { img: 'fp_mace', speed: 0.45, reach: 1.25, noise: 0.9, type: 'iron', blunt: true, kind: 'mace', len: 7 },
    maul: { img: 'fp_mace', speed: 0.8, reach: 1.45, noise: 2.2, type: 'iron', blunt: true, twoHanded: true, kind: 'maul', len: 16, form: { head: 'sledge', haft: 'ash' } },
    pole: { img: 'fp_mace', speed: 0.65, reach: 2.0, noise: 0.9, type: 'iron', twoHanded: true, kind: 'spear', len: 22 },
    flail: { img: 'fp_mace', speed: 0.65, reach: 1.5, noise: 1.2, type: 'iron', blunt: true, kind: 'mace', len: 8, form: { head: 'flanged', haft: 'iron' } },
    pistol: { img: 'fp_pistol', speed: 1.0, reach: 9, noise: 4.5, type: 'shot', ranged: true, ammo: 'pellets', kind: 'pistol', len: 6 },
    horn: { img: 'fp_mace', speed: 0.5, reach: 1.6, noise: 0.8, type: 'song', sung: true, voiceCost: 1, kind: 'mace', len: 4, form: { head: 'pipe', haft: 'none', len: 0.2 } },
    bell: { img: 'fp_mace', speed: 0.5, reach: 1.6, noise: 0.8, type: 'song', sung: true, voiceCost: 1, kind: 'hammer', len: 3.5, form: { head: 'bell', haft: 'ash', len: 0.3 } },
    reed: { img: 'fp_knife', speed: 0.5, reach: 1.6, noise: 0.8, type: 'song', sung: true, voiceCost: 1, kind: 'knife', len: 5, form: { blade: 'spike', w: 14, guard: 'none', pommel: 'none', wrap: 'cord' } },
    tine: { img: 'fp_mace', speed: 0.42, reach: 1.2, noise: 0.7, type: 'iron', blunt: true, kind: 'mace', len: 5, form: { head: 'antler', haft: 'antler', len: 0.4 } },
  };
  const ASHAPE = {
    gauntlet: { slot: 'hands', shape: 'gauntlets', material: 'leather', pattern: 'none' },
    hood: { slot: 'head', shape: 'hood', material: 'linen', pattern: 'none' },
    cap: { slot: 'head', shape: 'cap', material: 'felt', pattern: 'none' },
    boots: { slot: 'feet', shape: 'hobnails', material: 'leather', pattern: 'none' },
    coat: { slot: 'body', shape: 'longcoat', material: 'oilcloth', pattern: 'none', len: 0.9 },
    robe: { slot: 'body', shape: 'robe', material: 'linen', pattern: 'none', len: 1.0 },
    apron: { slot: 'body', shape: 'jerkin', material: 'leather', pattern: 'none', len: 0.7 },
    shield: { slot: 'shield', shape: 'buckler', material: 'wood', pattern: 'none' },
    plate: { slot: 'body', shape: 'cuirass', material: 'bellbronze', pattern: 'rivets' },
  };

  // ---------------------------------------------------------------- the pieces
  const WEAPON_DEFS = {}, ARMOR_DEFS = {}, ART = {}, LOOK = {}, PROPOSED = [], SRC = {};
  let proposing = false, keeperNow = null;
  // W(id, shape, [main, light, dark, accent], name, what it is and does, [damage], { its own numbers, g: its gift, src: its lore })
  function W(id, shape, cols, name, desc, dmg, o) {
    o = o || {}; const b = WSHAPE[shape], key = 'p201_' + id;
    const def = { name: S(name), img: b.img, dmg, reach: b.reach, noise: b.noise, speed: b.speed, type: b.type, value: 80, desc: S(desc) };
    for (const k of ['blunt', 'twoHanded', 'ranged', 'ammo', 'sung', 'voiceCost']) if (b[k] != null) def[k] = b[k];
    for (const k of ['reach', 'noise', 'speed', 'type', 'blunt', 'twoHanded', 'value', 'voiceCost', 'sung', 'g', 'n', 'cone', 'noSpark', 'img']) if (o[k] != null) def[k] = o[k];
    if (o.twoHanded === false) delete def.twoHanded;
    WEAPON_DEFS[key] = def; ART[key] = [shape, cols, o.det || null];
    LOOK[key] = { w: true, kind: o.kind || b.kind, len: o.len || b.len, material: o.material || (def.type === 'bronze' ? 'bellbronze' : 'iron'), form: o.form || b.form || null, cols: o.lc || cols, keeper: keeperNow, note: o.note || name };
    SRC[key] = o.src || ''; if (proposing) PROPOSED.push(key);
    return key;
  }
  // A(id, shape, colours, name, what it is and does, armour, { noise, g: its gift, src })
  function A(id, shape, cols, name, desc, ar, o) {
    o = o || {}; const b = ASHAPE[shape], key = 'a_p201_' + id;
    const def = { name: S(name), slot: b.slot, ar, noise: o.noise || 0, value: o.value || 60, desc: S(desc) };
    for (const k of ['g', 'maps']) if (o[k] != null) def[k] = o[k];
    ARMOR_DEFS[key] = def; ART[key] = [shape, cols, o.det || null];
    LOOK[key] = { w: false, slot: b.slot, shape: o.shape || b.shape, material: o.material || b.material, pattern: o.pattern || b.pattern, len: o.len != null ? o.len : b.len, form: o.form || id, cols: o.lc || cols, keeper: keeperNow, note: o.note || name };
    SRC[key] = o.src || ''; if (proposing) PROPOSED.push(key);
    return key;
  }
  const HEIGHTS = /^p9[245]_/, MILE = /^p97_/, RIFT = /^p1(00|14)_/;
  // lore sources (file:line) the pieces are made from; the record quotes them
  const L = {
    p85: 'js/antler85.js:5', flintOwn: 'js/keepers98.js:26', floor: 'js/antler85.js:14', niche: 'js/antler85.js:12', moths: 'js/antler85.js:13',
    note: 'js/dryflume85.js:15', reed: 'js/keepers98.js:27', key: 'js/keepers98.js:28',
    lamp: 'js/heights92.js:110', velvet: 'js/heights92.js:22', ladders: 'js/roads86.js:78', bolt: 'js/heights92.js:36', felt: 'js/heights92.js:34', chains: 'js/heights92.js:26', pin: 'js/heights92.js:28', soot: 'js/heights92.js:40',
    bardo: 'js/anchorage94.js:15', nineteen: 'js/anchorage94.js:33', jerk: 'js/anchorage94.js:35', capstan: 'js/anchorage94.js:26',
    faith: 'js/pilgrim95.js:15', censer: 'js/pilgrim95.js:35', canopy: 'js/pilgrim95.js:26', warrant: 'js/pilgrim95.js:142', stave: 'js/pilgrim95.js:166', robes: 'js/pilgrim95.js:30',
    tally: 'js/whitemile97.js:25', unison: 'js/whitemile97.js:20', kit: 'js/whitemile97.js:19', hook: 'js/whitemile97.js:141',
    stray: 'js/rift100.js:52', mallet: 'js/rift100.js:190', felts: 'js/rift100.js:193',
    hiss: 'js/roads86.js:36', cutter: 'js/roads86.js:65', collar: 'js/roads86.js:42',
    queen: 'js/roads86.js:37', sprite: 'story/World Bibles/Vol II - Gazetteer and Bestiary.md:55', lengths: 'js/roads86.js:68', rafts: 'js/roads86.js:57',
    dog: 'js/roads86.js:38', farm: 'js/roads86.js:71', den: 'js/roads86.js:44',
    sunk: 'js/roads86.js:39', salv: 'js/roads86.js:74', rings: 'story/World Bibles/Vol VIII - The Game Layer.md:251', clapper: 'js/roads86.js:45',
  };

  const KEEPERS = {};
  // a keeper's own spot: where the keeper itself is (or lies, or kneels, or stands) on the map you are on; a road keeper's
  // is where js/roads86.js puts it out (worked out from its plan once for each road)
  function entAt(is) { try { for (const e of G.ents) if (e && is(e)) return [e.x, e.y]; } catch (e) { /* not here */ } return null; }
  const roadSpot = {};
  function roadAt(k, map) {
    try {
      if (roadSpot[k] !== undefined) return roadSpot[k];
      const m = G.maps && G.maps[map]; if (!m || typeof ROADS86 === 'undefined') return null;
      const S0 = ROADS86.spotsOf(m, 10, map.length * 7 + map.charCodeAt(map.length - 1)), g = ROADS86.PLAN[map](m, S0).find((q) => q.keeper === k);
      roadSpot[k] = g && g.at && g.at[0] ? [g.at[0][0], g.at[0][1]] : null; return roadSpot[k];
    } catch (e) { return null; }
  }
  // (each line is filed twice, for one piece and for two, so that its French can name each piece: tools/i18n)
  function keeper(id, o, rows) { KEEPERS[id] = Object.assign({ id, flag: 'p201_' + id, doneValue: 1, own: [], pairs: rows, near: 9 }, o); KEEPERS[id].line2 = S(o.line.replace('{0}', '{0} and {1}')); }

  // ======== the seven of Phase 114f (the approved sheets) ========
  keeperNow = 'flint';
  keeper('flint', { done: 'p98_ka', maps: ['p85_galleries', 'p85_antlerdeep'], own: ['p98_ridge'], where: () => entAt((e) => e._p85a === 'keeper'),
    set: S('What the Flint-Back Left'), home: S('the Antler Galleries'), line: S('In the chalk where the Flint-Back lay, things come to hand that it had lain on: {0}. They are yours now.') }, {
    blade: [W('fblade', 'blade', ['flint', 'flintL', 'shell', 'shellD'], 'Floorstone Blade', 'Knapped from the floorstone, the seam of black flint the galleries were cut to reach. Flint parts iron: armour does not blunt it.', [5, 11], { noise: 0.5, g: 'unblunt', material: 'glass', form: { blade: 'flint', w: 30, guard: 'bar', gw: 56, pommel: 'none', wrap: 'hide' }, src: L.floor }),
      A('shellgaunt', 'gauntlet', ['shell', 'white', 'shellD', 'glass'], 'Shell Gauntlet', 'A plate of the Flint-Back\'s white shell, bound over the glass hand. The glass arm\'s blows make half the noise.', 2, { g: 'glassQuiet', material: 'iron', src: L.flintOwn })],
    cantor: [W('tine', 'tine', ['antler', 'shell', 'antlerD', 'chalkD'], 'The Rooting Tine', 'A tine off a pick that took root in the chalk and is still putting out roots. Hum down it and the tending note runs through living antler: each hum mends you a little.', [2, 6], { type: 'song', sung: true, voiceCost: 1, blunt: false, speed: 0.5, reach: 1.6, noise: 0.8, g: 'heal', material: 'wood', src: L.p85 }),
      A('mothhood', 'hood', ['moth', 'chalk', 'mothD', 'sootL'], 'Moth-Wing Hood', 'Grey wings, sewn close. Hush-moths do not come to you while you wear it.', 1, { noise: -0.2, g: 'mothBlind', material: 'hushwool', src: L.moths })],
    corsair: [W('fpistol', 'pistol', ['iron', 'ironH', 'wood', 'flint'], 'Floorstone-Lock Pistol', 'A flintlock with a knapped floorstone in the lock, the best flint there is. It never fails to strike, and hits more often. Takes glass shot.', [9, 18], { g: 'sure', form: { pistol: 'flintlock' }, src: L.floor }),
      A('shellbuckler', 'shield', ['shell', 'white', 'shellD', 'flint'], 'Shell Buckler', 'A round of the Flint-Back\'s shell, a fret-crawler\'s, grown against the things that sever intervals. The Cacophony\'s bites do a third less through it.', 2, { g: 'cacoThird', material: 'iron', src: L.p85 })],
    archivist: [W('tallytine', 'tine', ['antler', 'shell', 'antlerD', 'ink'], 'Tally-Tine', 'A short antler tine notched along its length, as a pick-man kept count of his baskets. What it hits staggers.', [3, 8], { g: 'stagger', material: 'wood', len: 4, lc: ['antlerD', 'antler', 'ink', 'ink'], form: { head: 'antler', haft: 'antler', len: 0.3 }, src: L.p85 }),
      A('lampapron', 'apron', ['leather', 'tallow', 'leatherD', 'tallow'], 'Lamp-Keeper\'s Apron', 'A leather apron with pockets of tallow for the niches\' cups. In the galleries your lamp burns twice as long.', 3, { g: 'lampLong', src: L.niche })],
    penitent: [W('crownmaul', 'maul', ['antler', 'shell', 'antlerD', 'chalkD'], 'Antler-Crown Maul', 'The crown of a rooted pick, roots and all, on its own beam. Twice the damage against the armoured.', [8, 15], { g: 'arm2', material: 'wood', form: { head: 'antler', haft: 'antler' }, src: L.p85 }),
      A('chalkhabit', 'robe', ['chalk', 'white', 'chalkD', 'flint'], 'Chalk-Whitened Habit', 'A habit for a man who keeps still, whitened with the galleries\' chalk. Standing still, the Hush leans in half as fast.', 6, { noise: -0.3, g: 'hushHalf', material: 'hushwool', src: L.floor })],
    quarry: ['p98_ridge',
      A('knapper', 'gauntlet', ['leather', 'chalk', 'leatherD', 'flint'], 'Knapper\'s Leathers', 'A stonecutter\'s gloves, white with chalk, a flint-scar across each palm. Your blows with flint stagger.', 2, { g: 'flintStagger', src: L.floor })],
  });

  keeperNow = 'note';
  keeper('note', { done: 'p98_kf', maps: ['p85_dryflume'], own: ['p98_beamkey'], where: () => entAt((e) => e._p85 === 'keeper'),
    set: S('What the Standing Note Left'), home: S('the Dry Flume'), line: S('Under the beam, where the Standing Note lay two hundred years, the engine-men\'s things are still on their hooks: {0}. They are yours now.') }, {
    blade: [W('rod', 'blade', ['iron', 'ironH', 'rust', 'brass'], 'Piston-Rod Sword', 'Filed from a rod of the beam engine, its gauge-marks still on it. Long as a rod off the beam: it keeps foes at length.', [6, 12], { speed: 0.6, reach: 1.65, g: 'reach', len: 10.5, form: { blade: 'straight', w: 20, guard: 'disc', gw: 44, pommel: 'ring', wrap: 'wire', notch: true }, src: L.note }),
      A('engauntlet', 'gauntlet', ['iron', 'ironH', 'rust', 'brass'], 'Engine-Man\'s Gauntlet', 'Riveted iron for the beam\'s great nuts. A proctor\'s hand-press finds nothing in it to ring on: it cannot lock the glass arm rigid.', 2, { noise: 0.1, g: 'pressProof', material: 'iron', pattern: 'rivets', src: L.note })],
    cantor: [W('reed', 'reed', ['horn', 'antler', 'hornD', 'brass'], 'The Standing Note\'s Reed', 'The reed out of the Standing Note\'s throat, hers to sing with now. Held near iron it hums the one note it ever made. While she holds it, the Root note\'s ward lasts twice as long.', [3, 8], { g: 'ward', material: 'wood', src: L.reed }),
      A('muffler', 'cap', ['felt', 'feltD', 'feltD', 'brass'], 'Pump-Hall Muffler', 'The engine-men\'s felt, against two hundred years of one note. Your Songs make a third less noise.', 1, { noise: -0.3, g: 'songQuiet', src: L.note })],
    corsair: [W('gauge', 'pistol', ['iron', 'ironH', 'wood', 'brass'], 'Gauge-Barrel Pistol', 'A pistol rebored from a gauge-pipe off the engine. Armour does not blunt its shot. Takes glass shot.', [10, 18], { reach: 10, g: 'unblunt', form: { pistol: 'gauge' }, src: L.note }),
      A('oilskins', 'coat', ['oil', 'oilL', 'black', 'brass'], 'Flume-Man\'s Oilskins', 'Oilskins for the flume and the root\'s great fall. The Dry Flume\'s surge does not sweep you off your feet.', 4, { g: 'water', src: L.note })],
    archivist: ['p98_beamkey',
      A('ledgercoat', 'coat', ['leather', 'paper', 'leatherD', 'ink'], 'Engine-Man\'s Ledger Coat', 'Its pockets are full of drawings of the engine\'s works. A clerk who reads them reads a lock: Lockpicking +15 while you wear it.', 4, { g: 'lock', material: 'leather', src: L.key })],
    penitent: [W('spanner', 'maul', ['iron', 'ironH', 'rust', 'ironL'], 'Sluice-Wheel Spanner', 'The spanner that wound the sluice, as long as a man\'s leg. It knocks down what it hits.', [8, 15], { g: 'knock', form: { head: 'ringspanner', haft: 'iron' }, src: L.note }),
      A('smock', 'robe', ['sootL', 'ironL', 'soot', 'fire'], 'Stoker\'s Smock, Scorched', 'The firemen\'s smock from the engine\'s boiler-hole, scorched black at the hem. Fire does half harm.', 7, { noise: -0.2, g: 'fireHalf', material: 'quilt', src: L.note })],
    quarry: [W('sledge', 'maul', ['iron', 'ironH', 'woodD', 'rust'], 'Engine Sledge', 'The sledge that drove the beam\'s wedges home. It staggers even the armoured.', [9, 19], { speed: 0.9, g: 'stagarm', len: 17, src: L.note }),
      A('irontoes', 'boots', ['leather', 'leatherD', 'leatherD', 'iron'], 'Iron-Toed Boots', 'Boots for the iron galleries on their iron columns, high over the pit. Falls do half harm.', 2, { noise: 0.1, g: 'fallHalf', lc: ['leatherD', 'leather', 'black', 'iron'], src: L.note })],
  });

  keeperNow = 'lamp';
  keeper('lamp', { done: 'p92_kdrop', maps: ['p92_tiers'], own: ['a_p92_lamphood'], where: () => entAt((e) => e._p92 === 'keeper'),
    set: S('What the Lamplighter Left'), home: S('the Umbral Tiers, Sol-Luminary'), line: S('On the hanging square, in the dark that has come back over the planks, lie the things of a man who stayed below seven years: {0}. They are yours now.') }, {
    blade: [W('flail', 'flail', ['iron', 'ironH', 'ironL', 'iron'], 'Chain-Link Flail', 'Five links of the Seventh Chain on an iron haft. It comes round a guard: it hits more often.', [6, 14], { g: 'sure', form: { head: 'chainflail', haft: 'iron' }, src: L.chains }),
      A('sootwraps', 'gauntlet', ['soot', 'sootL', 'black', 'glass'], 'Soot Wraps', 'Black cloth wound over the glass hand and sooted, so that the light does not find it. Glass-fire does not catch on it: fire does half harm.', 1, { noise: -0.2, g: 'fireHalf', shape: 'gloves', material: 'linen', src: L.soot })],
    cantor: [W('feltbell', 'bell', ['brass', 'brassL', 'brassD', 'felt'], 'The Felt-Clapper Bell', 'The harbourmaster\'s kind: a bell with a felt clapper. Her hum through it carries no further than the room: a third of the noise.', [3, 8], { noise: 0.27, g: 'quiethum', material: 'bellbronze', src: L.felt }),
      'a_p92_lamphood'],
    corsair: [W('gaff', 'pole', ['iron', 'ironH', 'wood', 'iron'], 'Pole-Man\'s Gaff', 'The gaff of one of the two pole-men who walk in the harbourmaster\'s shadow. It hooks a foe back toward you.', [6, 12], { speed: 0.6, g: 'hook', form: { head: 'gaff', haft: 'ash' }, src: L.felt }),
      A('blackcoat', 'coat', ['black', 'silkL', 'black', 'velvet'], 'Umbral Black Coat', 'Black cloth, as the Tiers sell it by the bolt, for those who live under the line. Under a roof or by night, a foe at rest must be a yard nearer to see you.', 4, { noise: -0.2, g: 'shadeSight', material: 'linen', src: L.bolt })],
    archivist: [W('wick', 'knife', ['iron', 'ironH', 'woodD', 'amber'], 'Wick-Trimmer', 'The Lamplighter\'s scissors-blade for wicks, straightened. Quick, and nearly silent.', [3, 8], { noise: 0.4, g: 'quick', form: { blade: 'shears', w: 22, guard: 'none', pommel: 'none', wrap: 'bow' }, src: L.lamp }),
      A('mirrorcoat', 'coat', ['velvet', 'velvetL', 'black', 'glass'], 'Velvet Mirror-Coat', 'Lined with the black velvet the harbourmaster keeps mirrors in. Leaving shade, the Bleach waits a few breaths before it begins on you.', 3, { g: 'afterglow', material: 'hushwool', src: L.velvet })],
    penitent: [W('censer', 'flail', ['brass', 'brassL', 'iron', 'iron'], 'Censer on a Chain', 'A Flambeau\'s censer on its chain. You walked eleven years behind the fire. Its smoke: what it strikes staggers and loses sight of you.', [6, 13], { speed: 0.62, reach: 1.6, g: 'smoke', material: 'bellbronze', form: { head: 'censer', haft: 'iron', len: 0.5 }, src: L.censer }),
      A('sootrobe', 'robe', ['linen', 'white', 'sootL', 'soot'], 'Grey-Sooted Robe', 'The Lamplighter\'s white robe, gone grey with soot. Glass-fire does half harm.', 6, { g: 'fireHalf', src: L.soot })],
    quarry: [W('chainhammer', 'maul', ['iron', 'ironH', 'woodD', 'ironL'], 'Chain-Hammer', 'The hammer that knocks out a goods-cage\'s pin. Twice the damage against the armoured.', [9, 18], { speed: 0.85, g: 'arm2', len: 13, lc: ['ironL', 'ironH', 'woodD', 'iron'], form: { head: 'sledge', haft: 'iron' }, src: L.pin }),
      A('plankboots', 'boots', ['black', 'silkL', 'black', 'iron'], 'Plank-Walker\'s Boots', 'Soft black boots for the hanging square and the walkways of black planks. On the planks and chains of Sol-Luminary your footsteps make no sound.', 2, { noise: -0.3, g: 'steps', maps: HEIGHTS, shape: 'softboots', src: L.chains })],
  });

  keeperNow = 'nineteen';
  keeper('nineteen', { done: 'p94_kdrop', maps: ['p94_anchorage'], own: ['a_p94_gloves'], where: () => entAt((e) => e._p94 === 'keeper'),
    set: S('What the Nineteen Left'), home: S('the Winch-Deep, Sol-Luminary'), line: S('The bars of the old capstan are still. Hung on them, where nineteen men hung theirs: {0}. They are yours now.') }, {
    blade: [W('cutter', 'blade', ['iron', 'ironH', 'leather', 'glass'], 'Tether-Cutter', 'A heavy blade for cutting a fouled tether before it jerks. It cuts the Remnant\'s kind: twice the damage against things of voltage and static.', [5, 11], { g: 'volt', len: 8, form: { blade: 'broad', w: 38, guard: 'bar', gw: 70, pommel: 'cap', wrap: 'leather' }, src: L.jerk }),
      'a_p94_gloves'],
    cantor: [W('hailer', 'horn', ['brass', 'brassL', 'brassD', 'iron'], 'The Winch-Room Hailer', 'Bardo\'s hailing-horn for the Chain-Yards, where the haul goes on a beat. Sing the hauling count through it, for two Voice: every Remnant and every chain-worked thing in front of you stops for three seconds.', [0, 0], { speed: 1.0, reach: 7, noise: 3, voiceCost: 2, g: 'cone', cone: 'volt', material: 'bellbronze', form: { head: 'hailer', haft: 'none', len: 0.2 }, src: L.bardo }),
      'a_p94_cap'],
    corsair: [W('handgun', 'pistol', ['iron', 'ironH', 'woodD', 'copper'], 'Chain-Yard Hand-Gun', 'A yard-guard\'s short gun, made to be fired from a walkway that sways. It hits more often. Takes glass shot.', [10, 19], { g: 'sure', len: 5, form: { pistol: 'short' }, src: L.jerk }),
      A('harnesscoat', 'coat', ['leather', 'leatherD', 'black', 'iron'], 'Tether-Harness Coat', 'A coat with a tether-harness sewn through it. A tether\'s jerk weighs on you half as long.', 5, { noise: 0.1, g: 'weight', material: 'leather', src: L.jerk })],
    archivist: [W('link', 'club', ['iron', 'ironH', 'ink', 'red'], 'The Notched Link', 'A chain-link with nineteen notches, on a haft. Bardo cut a tally of his nineteen into his winch housing. Each blow counts: the nineteenth blow on one foe does double.', [4, 9], { g: 'nth', n: 19, src: L.bardo }),
      A('tallycoat', 'coat', ['grey', 'greyL', 'greyD', 'paper'], 'Bardo\'s Tally-Coat', 'A grey coat with the nineteen names in its lining. When your blow lands, you see how hurt the foe is.', 4, { g: 'hurtSeen', material: 'quilt', src: L.bardo })],
    penitent: [W('capstan', 'maul', ['iron', 'ironH', 'ironL', 'brass'], 'Capstan Bar', 'A bar out of the old capstan the Nineteen turned. It knocks down what it hits.', [8, 16], { g: 'knock', len: 18, form: { head: 'capstanbar', haft: 'ash' }, src: L.capstan }),
      A('grounding', 'robe', ['grey', 'greyL', 'greyD', 'glass'], 'Grounding Robe', 'A grey robe wired with copper to the ground, as the yards wire their chains. Static and voltage do half harm.', 7, { g: 'voltHalf', material: 'quilt', src: L.nineteen })],
    quarry: ['p94_lever',
      A('haulleathers', 'apron', ['leather', 'leatherD', 'leatherD', 'iron'], 'Haul-Leathers', 'A hauling-man\'s leathers, iron at the shoulder where the chain lies. Standing still, nothing can move you: a third less harm.', 7, { noise: 0.2, g: 'stillThird', pattern: 'plates', src: L.capstan })],
  });

  keeperNow = 'sant';
  keeper('sant', { done: 'p95_kdrop', maps: ['p95_chain'], own: ['p95_stave'], where: () => entAt((e) => e._p95 === 'keeper' || e._p95 === 'kneel'),
    set: S('What Sant Laid Down'), home: S('the Pilgrim Chain, Sol-Luminary'), line: S('Brother-Captain Sant does not look up. On the lowest step, beside where the dark stave lay, the chain\'s own things have been left for whoever came this far: {0}. They are yours now.') }, {
    blade: [W('bearersword', 'blade', ['iron', 'ironH', 'linen', 'amber'], 'Bearer\'s Sword', 'The plain sword a bearer carries behind the fire. While you hold it glass-fire does not take hold on the glass arm: fire does half harm.', [5, 11], { g: 'glassfire', len: 9, form: { blade: 'taper', w: 26, fuller: 0.5, guard: 'cross', gw: 90, pommel: 'disc', wrap: 'cord' }, src: L.faith }),
      A('mitts', 'gauntlet', ['linen', 'white', 'linenD', 'amber'], 'Bearer\'s Mitts', 'White linen mitts, for carrying the censers. Carrying fire is safe in them: fire does half harm.', 1, { g: 'fireHalf', shape: 'gloves', material: 'linen', src: L.robes })],
    cantor: [W('bowl', 'bell', ['linen', 'white', 'linenD', 'amber'], 'The Pure-Note Bowl', 'A white bowl of the Church\'s, of the kind the Pure Note is sounded with at the Altar every dawn, sung against itself. Hum round its rim and a Flambeau\'s fire is held down: for a few breaths glass-fire does you no harm.', [3, 8], { g: 'fireoff', material: 'wood', kind: 'mace', len: 3, form: { head: 'bowl', haft: 'none', len: 0.17 }, src: L.canopy }),
      'a_p95_cowl'],
    corsair: [W('censerlock', 'pistol', ['brass', 'brassL', 'woodD', 'fire'], 'Censer-Lock Pistol', 'A pistol with a censer\'s ember-cup for a pan. Its shot carries a spark: what it hits burns for a moment. Takes glass shot.', [9, 18], { g: 'burn', material: 'bellbronze', form: { pistol: 'censer' }, src: L.faith }),
      'a_p95_sandals'],
    archivist: [W('warrantknife', 'knife', ['iron', 'ironH', 'paper', 'red'], 'Warrant-Knife', 'The folded paper he laid beside the stave is a warrant, and a clerk\'s knife cut it. Quick, and nearly silent.', [3, 8], { noise: 0.4, g: 'quick', len: 4.4, form: { blade: 'taper', w: 20, guard: 'ring', gw: 22, pommel: 'ball', wrap: 'ivory' }, src: L.warrant }),
      'a_p95_robe'],
    penitent: ['p95_stave',
      A('penance', 'robe', ['linen', 'white', 'linenD', 'fire'], 'Flambeau\'s Penance-Robe', 'You carried for the Flambeaux eleven years. Fire does half harm, and the Flambeaux of the Chain take you for one of theirs until you are close.', 7, { g: ['white', 'fireHalf'], src: L.stave })],
    quarry: [W('altarhammer', 'maul', ['linen', 'white', 'iron', 'amber'], 'Altar-Step Hammer', 'A mason\'s hammer from the Altar\'s steps, white with their stone. It staggers even the armoured.', [9, 18], { speed: 0.85, g: 'stagarm', material: 'wood', len: 14, form: { head: 'nightsledge', haft: 'ash' }, src: L.canopy }),
      A('pavise', 'shield', ['linen', 'white', 'linenD', 'amber'], 'Canopy-Pole Pavise', 'A pavise of the canopies\' poles and black cloth. Stand still behind it and fire does not reach you.', 3, { g: 'fireShield', shape: 'kite', material: 'canvas', src: L.canopy })],
  });

  keeperNow = 'tally';
  keeper('tally', { done: 'p97_tally', maps: ['p97_mile'], own: ['p97_hook', 'a_p97_wrap', 'a_p97_gloves', 'a_p97_coat'], where: () => entAt((e) => e._p97 === 'tally'),
    set: S('What the Tallyman Gave'), home: S('the White Mile, Sol-Luminary'), line: S('The Tallyman looks at you a while longer, and then at your hands. "And these. I counted you coming." He adds to the bundle: {0}.') }, {
    blade: [W('wrapblade', 'blade', ['black', 'silkL', 'black', 'glass'], 'Black-Wrapped Blade', 'Wrapped black, as the scavengers wrap everything that might shine. On the White Mile its blows make half their noise: the Unison hears it at half the distance.', [5, 11], { noise: 0.5, g: 'mile', len: 8.2, form: { blade: 'straight', w: 24, guard: 'none', pommel: 'none', wrap: 'cord' }, src: L.kit }),
      'a_p97_gloves'],
    cantor: [W('pipe', 'horn', ['silk', 'silkL', 'black', 'glass'], 'The Counting-Pipe', 'A black pipe. He counts; she sings the count. Sing through it and what hunts by sound is turned aside for a while: it cannot hear you.', [3, 8], { g: 'deaf', material: 'wood', len: 5.5, form: { head: 'pipe', haft: 'none', len: 0.2 }, src: L.unison }),
      'a_p97_wrap'],
    corsair: ['p97_hook', 'a_p97_coat'],
    archivist: [W('tallyknife', 'knife', ['iron', 'ironH', 'black', 'white'], 'Tally-Knife', 'Five and a bar: the knife that cut the notches. It notches a foe: the third blow on one foe does double.', [2, 7], { g: 'nth', n: 3, len: 3.8, form: { blade: 'taper', w: 30, back: true, notch: true, guard: 'none', pommel: 'ring', wrap: 'cord' }, src: L.hook }),
      A('counter', 'coat', ['black', 'silkL', 'black', 'paper'], 'Counter\'s Coat', 'He counts the ones still standing. Wearing it, you know how many foes are near, and where.', 4, { noise: -0.2, g: 'count', material: 'linen', src: L.tally })],
    penitent: [W('clothpole', 'pole', ['ash', 'antler', 'black', 'black'], 'Black-Cloth Pole', 'A scavenger\'s ash pole with a black cloth on a crossbar at its head, for finding where the Bleach is too strong. While you hold it, leaving shade, the Bleach waits a few breaths before it begins on you.', [7, 13], { g: 'bleachpole', material: 'wood', form: { head: 'cloth', haft: 'ash' }, src: L.kit }),
      A('linewalker', 'robe', ['black', 'silkL', 'black', 'whiteG'], 'Line-Walker\'s Blacks', 'All black, for under the line. The Unison must be a third nearer to hear you.', 6, { noise: -0.3, g: 'unheard', src: L.unison })],
    quarry: [W('marketsledge', 'maul', ['whiteG', 'white', 'iron', 'black'], 'Glassmarket Sledge', 'A sledge gone white, for breaking what the market left standing. Twice the damage against the armoured.', [9, 18], { speed: 0.85, g: 'arm2', len: 15.5, src: L.tally }),
      A('feltboots', 'boots', ['black', 'silkL', 'black', 'black'], 'Felt-Wrapped Boots', 'Black felt over the boots, for the ninth tier\'s stone. On the White Mile your footsteps make no sound.', 2, { noise: -0.4, g: 'steps', maps: MILE, shape: 'softboots', material: 'felt', src: L.unison })],
  });

  keeperNow = 'stray';
  keeper('stray', { done: 'p100_kdrop', maps: ['p100_halls'], own: ['p100_mallet'], where: () => entAt((e) => e._p100 === 'stood' || e._p100 === 'stray'),
    set: S('What the Stray Stood Down From'), home: S('Magazine Four, Null-Watch'), line: S('The squad of Magazine Four have been through the racks while you were not looking. On the keg nearest the door: {0}. Nobody says anything about it.') }, {
    blade: [W('shard', 'blade', ['bronze', 'bronzeL', 'bronzeD', 'glass'], 'Bell-Bronze Shard Blade', 'A shard of a Legionnaire\'s bell-cast plate, ground to an edge. It rings against the Cacophony as a bell does.', [5, 11], { type: 'bronze', g: 'bronze', len: 7.6, form: { blade: 'flint', w: 36, guard: 'none', pommel: 'cap', wrap: 'bronze' }, src: L.stray }),
      A('magfelts', 'gauntlet', ['felt', 'feltD', 'feltD', 'bronze'], 'Magazine Felts, Hands', 'Cut for the hands from the magazines\' felt overshoes, grey with powder. Your blows strike no spark, and make half the noise.', 1, { noise: -0.3, g: 'quietBlows', shape: 'gloves', material: 'felt', src: L.felts })],
    cantor: [W('cradle', 'bell', ['bronze', 'bronzeL', 'bronzeD', 'copper'], 'The Cradle-Bell', 'A small bell of the Legion\'s bronze. The Stray stood down to the fourth line of its cradle-song. While she holds it, a Legion core that hears her sing stands down for a breath.', [3, 8], { g: 'corestand', material: 'bellbronze', len: 3.2, form: { head: 'bell', haft: 'iron', len: 0.24 }, src: L.stray }),
      A('powderhood', 'hood', ['grey', 'greyL', 'greyD', 'powder'], 'Powder-Grey Hood', 'Grey wool, grey with powder. The Stray\'s song is in it: in the Rift your Songs cost a third less Voice.', 1, { g: 'riftSong', material: 'hushwool', src: L.stray })],
    corsair: [W('copper', 'pistol', ['copper', 'bronzeL', 'woodD', 'verd'], 'Copper Magazine Pistol', 'Magazine Four\'s copper, no iron anywhere. Copper strikes no spark: it can be fired in a magazine. Takes glass shot.', [9, 17], { g: 'nospark', noSpark: true, material: 'bellbronze', len: 6.4, form: { pistol: 'copper' }, src: L.mallet }),
      A('monkeycoat', 'coat', ['grey', 'greyL', 'greyD', 'white'], 'Powder-Monkey\'s Coat', 'A magazine-man\'s thick grey coat. Blasts do half harm.', 5, { g: 'blastHalf', material: 'quilt', src: L.stray })],
    archivist: ['p100_mallet',
      A('bookcoat', 'coat', ['grey', 'paper', 'greyD', 'ink'], 'Magazine-Book Coat', 'The magazine\'s book is in its pocket. A Legion core says its name to you when you come near.', 4, { g: 'coreName', material: 'quilt', src: L.stray })],
    penitent: [W('clapper', 'maul', ['bronze', 'bronzeL', 'woodD', 'bronzeD'], 'Bell-Clapper Maul', 'The clapper out of a Legion bell, on a haft. It rings: the Cacophony it strikes stops for a breath.', [8, 16], { type: 'bronze', g: 'ring', len: 15.2, form: { head: 'bell', haft: 'ash' }, src: L.stray }),
      A('bellplate', 'plate', ['bronze', 'bronzeL', 'bronzeD', 'glass'], 'Stray\'s Bell-Plate', 'The Legionnaire\'s cuirass, bell-cast, and as loud as the Legion\'s. A blow that lands on it rings, and the Cacophony near you loses a breath.', 7, { noise: 1.4, g: 'ring', src: L.stray })],
    quarry: [W('kegram', 'maul', ['copper', 'bronzeL', 'woodD', 'verd'], 'Keg-Ram', 'A copper-shod ram for driving keg-hoops. It staggers even the armoured, and strikes no spark.', [9, 19], { speed: 0.9, type: 'bronze', g: 'stagarm', len: 14.6, form: { head: 'kegram', haft: 'ash' }, src: L.mallet }),
      A('overshoes', 'boots', ['felt', 'feltD', 'feltD', 'powder'], 'Magazine Overshoes, Heavy', 'The heavy pair from the rack of felt overshoes for the magazines. On the Rift\'s stone your footsteps make no sound.', 2, { noise: -0.4, g: 'steps', maps: RIFT, shape: 'softboots', material: 'felt', src: L.felts })],
  });

  // ======== the Reach's four road keepers: every piece [PROPOSED] ========
  proposing = true;
  keeperNow = 'hiss';
  keeper('hiss', { done: 'p86k_hiss', maps: ['p79_road_w'], proposed: true, where: () => roadAt('hiss', 'p79_road_w'),
    set: S('What the Hiss Lay On'), home: S('the Long Common'), line: S('Where the Hiss lay up on the Common, the turf is worn to the peat, and things lie in it that she took off men in the wet: {0}. They are yours now.') }, {
    blade: [W('turfiron', 'blade', ['turfD', 'ironH', 'peat', 'turf'], 'Turf-Iron', 'A turf-cutter\'s paring iron, long and ground down one edge, green from the Common. Static does not turn it: it cuts the Cacophony as well as it cuts anything.', [5, 11], { g: 'caco', len: 8.8, form: { blade: 'broad', w: 44, guard: 'none', pommel: 'ball', wrap: 'wood' }, src: L.cutter }),
      A('cuff', 'gauntlet', ['hide', 'stat', 'hideD', 'brass'], 'Collar-Leather Cuff', 'A dog\'s collar-leather, buckled over the wrist, from a dog the pack had. The Cacophony\'s bites do a third less through it.', 2, { g: 'cacoThird', src: L.collar })],
    cantor: [W('whistle', 'horn', ['bone', 'white', 'boneD', 'turf'], 'The Common Whistle', 'A bone whistle of the kind the turf-cutters call their dogs with. Sing through it, for two Voice: every hound in front of you stops for three seconds.', [0, 0], { speed: 1.0, reach: 7, noise: 3, voiceCost: 2, g: 'cone', cone: 'hound', material: 'wood', len: 4.6, form: { head: 'whistle', haft: 'none', len: 0.2 }, src: L.cutter }),
      A('rainhood', 'hood', ['woolD', 'wool', 'peat', 'mistD'], 'Rain-Hood of Oiled Wool', 'An oiled wool hood for the Common in the wet. Your Songs make a third less noise.', 1, { noise: -0.1, g: 'songQuiet', material: 'hushwool', src: L.hiss })],
    corsair: [W('compistol', 'pistol', ['peatL', 'ironH', 'peat', 'turf'], 'Common-Keeper\'s Pistol', 'A long-barrelled pistol kept dry in a turf stack. You hear her before you see her, and this is for the hearing: it hits more often. Takes glass shot.', [9, 17], { g: 'sure', len: 7, form: { pistol: 'long' }, src: L.hiss }),
      A('hideboots', 'boots', ['hide', 'hideD', 'peat', 'turf'], 'Hound-Hide Boots', 'Boots soled with the hide of something that ran on the Common. Running in them makes no more noise than walking.', 2, { noise: -0.3, g: 'runQuiet', shape: 'softboots', src: L.hiss })],
    archivist: [W('peatknife', 'knife', ['peatL', 'ironH', 'peat', 'bone'], 'Peat-Knife', 'A short knife for squaring turves, its handle a knuckle of bog-oak. The third blow on one foe does double.', [2, 7], { g: 'nth', n: 3, len: 4.2, form: { blade: 'broad', w: 34, guard: 'none', pommel: 'cap', wrap: 'wood' }, src: L.cutter }),
      A('sackcoat', 'coat', ['rope', 'wool', 'peatL', 'turf'], 'Turf-Cutter\'s Sacking Coat', 'A coat of sacking, the colour of the stacks. Wearing it, you know how many foes are near, and where.', 4, { g: 'count', material: 'canvas', src: L.cutter })],
    penitent: [W('beetle', 'maul', ['peatL', 'wool', 'peat', 'turf'], 'Turf-Beetle', 'The great wooden beetle that beats cut turf flat. It knocks down what it hits.', [8, 15], { g: 'knock', material: 'wood', len: 13, form: { head: 'turfbeetle', haft: 'ash' }, src: L.cutter }),
      A('wethabit', 'robe', ['woolD', 'wool', 'peat', 'turfD'], 'Wet-Wool Habit', 'A habit of undyed wool that has never once been dry. Fire does half harm.', 6, { g: 'fireHalf', material: 'hushwool', src: L.hiss })],
    quarry: [W('plough', 'maul', ['turf', 'ironH', 'peat', 'turfD'], 'Breast-Plough', 'The turf-cutter\'s breast-plough: a broad iron share on a beam, pushed with the chest. Twice the damage against the armoured.', [9, 17], { speed: 0.85, g: 'arm2', len: 19, form: { head: 'plough', haft: 'ash' }, src: L.cutter }),
      A('leggings', 'boots', ['hideD', 'hide', 'peat', 'stat'], 'Bitten Leggings', 'Leather leggings to the knee, tooth-marked from heel to top and not once through. The Cacophony\'s bites do a third less.', 2, { g: 'cacoThird', shape: 'greaves', src: L.collar })],
  });

  keeperNow = 'queen';
  keeper('queen', { done: 'p86k_queen', maps: ['p83_stride'], proposed: true, where: () => roadAt('queen', 'p83_stride'),
    set: S('What the Briar Queen Stripped'), home: S('the Stride, the Flume road'), line: S('In the verge where the Briar Queen bedded, the briar has let go of what she had off the raft-hands, stripped to the buckles: {0}. They are yours now.') }, {
    blade: [W('bill', 'blade', ['thorn', 'ironH', 'woodD', 'lampP'], 'Lengthsman\'s Bill', 'The lengthsman\'s slashing-hook for the Stride\'s verges. What it cuts bleeds for a moment.', [5, 10], { g: 'burn', len: 7.8, form: { blade: 'leaf', w: 30, ridge: true, guard: 'none', pommel: 'ring', wrap: 'wood' }, src: L.lengths }),
      A('lampcuff', 'gauntlet', ['thorn', 'lampP', 'turfD', 'lampP'], 'Lamp-Thorn Cuff', 'A cuff of briar-leather with three of her pale lamps still lit on it. They show the glass hand its mark: the glass arm hits more often.', 1, { g: 'glassSure', src: L.queen })],
    cantor: [W('lampstem', 'reed', ['thorn', 'lampP', 'turfD', 'lampP'], 'The Lamp-Stem', 'A stem of the Queen\'s briar with a cluster of her little lamps at its head. Hum to it and they brighten: while you hold it your lantern is lit, and throws its light half as far again.', [2, 6], { g: 'lantern', material: 'wood', len: 5.6, form: { blade: 'leaf', w: 16, ridge: true, guard: 'none', pommel: 'none', wrap: 'wood' }, src: L.queen }),
      A('lacecoif', 'cap', ['rope', 'lampP', 'peatL', 'thorn'], 'Bootlace Coif', 'A close cap knotted from bootlaces, every one of them off a raft-hand\'s boot and found in her bed. Your Songs make a third less noise.', 1, { noise: -0.1, g: 'songQuiet', material: 'linen', src: L.lengths })],
    corsair: [W('raftpike', 'pole', ['ironL', 'ironH', 'tarL', 'rope'], 'Raft-Pike', 'The pike a raft-hand fends the bank off with, six days at a time: a spike and a blunt spur on a tarred pole. What it hits staggers.', [6, 12], { speed: 0.6, g: 'stagger', form: { head: 'boathook', haft: 'bough' }, len: 23, src: L.rafts }),
      A('tarjacket', 'coat', ['tar', 'tarL', 'black', 'rope'], 'Raft-Hand\'s Tarred Jacket', 'A raft-hand\'s short jacket, tarred, six days on the water in it. The Dry Flume\'s surge does not sweep you off your feet.', 4, { g: 'water', len: 0.5, src: L.rafts })],
    archivist: [W('rule', 'club', ['brassD', 'brassL', 'wood', 'ink'], 'Lengthsman\'s Rule', 'A brass-shod measuring rod, marked in Compact lengths. What it hits staggers.', [3, 8], { g: 'stagger', material: 'bellbronze', len: 7.4, form: { head: 'shoe', haft: 'ash' }, src: L.lengths }),
      A('waistcoat', 'apron', ['oilL', 'paper', 'oil', 'brass'], 'Lengthsman\'s Waistcoat', 'A waistcoat with the Stride\'s lengths pencilled inside it. When your blow lands, you see how hurt the foe is.', 3, { g: 'hurtSeen', material: 'canvas', len: 0.3, src: L.lengths })],
    penitent: [W('scythe', 'pole', ['ironL', 'ironH', 'ash', 'thorn'], 'Verge-Scythe', 'The long scythe that keeps the towpath clear. It hooks a foe back toward you.', [6, 12], { speed: 0.6, g: 'hook', form: { head: 'glaive', haft: 'ash' }, len: 21, src: L.lengths }),
      A('thornleathers', 'apron', ['hide', 'hideD', 'leatherD', 'thorn'], 'Thorn-Proof Leathers', 'A raft-hand\'s leathers sewn over with flattened tin, because briar-sprites strip plain leather in under a minute. Standing still, a third less harm.', 6, { g: 'stillThird', src: L.sprite })],
    quarry: [W('gatebeetle', 'maul', ['wood', 'ash', 'woodD', 'pool'], 'Lock-Gate Beetle', 'The beetle that drives the wedges of a lock-gate, green to the haft. It staggers even the armoured.', [9, 18], { speed: 0.85, g: 'stagarm', material: 'wood', len: 14.2, form: { head: 'gatebeetle', haft: 'ash' }, src: L.lengths }),
      A('ladderboots', 'boots', ['tar', 'tarL', 'black', 'pool'], 'Lock-Ladder Boots', 'A lock-hand\'s boots, laced with wire since the briar had the laces, cleated for the wet rungs of the lock-ladders. Falls do half harm.', 2, { noise: 0.1, g: 'fallHalf', src: L.ladders })],
  });

  keeperNow = 'dog';
  keeper('dog', { done: 'p86k_dog', maps: ['p83_hollows'], proposed: true, where: () => roadAt('dog', 'p83_hollows'),
    set: S('What the Hollow Dog Denned On'), home: S('the Hundred Hollows'), line: S('In the deepest den, under the bones, there are things the Hollow Dog carried down out of the mist and lay on: {0}. They are yours now.') }, {
    blade: [W('hanger', 'blade', ['mistD', 'mist', 'hideD', 'bone'], 'Drover\'s Hanger', 'A drover\'s short sword, its blade greased grey against the mist. Quiet: it makes less than half a sword\'s noise.', [5, 11], { noise: 0.5, g: 'quiet', len: 7.2, form: { blade: 'taper', w: 30, back: true, guard: 'basket', gw: 60, pommel: 'ball', wrap: 'leather' }, src: L.dog }),
      A('bracer', 'gauntlet', ['hideD', 'bone', 'peat', 'bone'], 'Den-Bitten Bracer', 'A bracer gnawed white along one edge. The Cacophony\'s bites do a third less through it.', 2, { g: 'cacoThird', src: L.den })],
    cantor: [W('misthorn', 'horn', ['horn', 'bone', 'hornD', 'mist'], 'The Mist-Horn', 'A drover\'s ram\'s-horn for calling across a hollow in mist. Sing through it, for two Voice: every hound in front of you stops for three seconds.', [0, 0], { speed: 1.0, reach: 7, noise: 3, voiceCost: 2, g: 'cone', cone: 'hound', material: 'wood', len: 6.6, form: { head: 'ramhorn', haft: 'none', len: 0.2 }, src: L.dog }),
      'a_p87_dro_hat'],
    corsair: ['p87_sling',
      A('gaiters', 'boots', ['mistD', 'mist', 'hideD', 'bone'], 'Hollow-Walker\'s Gaiters', 'Grey gaiters over the boots, for wet grass. Running in them makes no more noise than walking.', 2, { noise: -0.25, g: 'runQuiet', src: L.dog })],
    archivist: [W('cartpin', 'club', ['iron', 'ironH', 'ash', 'bone'], 'Handcart Linchpin', 'The iron linchpin of a handcart that did not get home, on its lanyard. What it hits staggers.', [3, 8], { g: 'stagger', len: 6.2, src: L.farm }),
      A('cartcoat', 'coat', ['mist', 'white', 'mistD', 'rope'], 'Cart-Cover Coat', 'A coat cut from a handcart\'s canvas cover, the grey of the mist. Under a roof or by night, a foe at rest must be a yard nearer to see you.', 4, { g: 'shadeSight', material: 'canvas', src: L.farm })],
    penitent: [W('gatebar', 'maul', ['ash', 'bone', 'woodD', 'iron'], 'Drove-Gate Bar', 'The ash bar off a drove-gate, iron-shod at one end. It knocks down what it hits.', [8, 15], { g: 'knock', material: 'wood', len: 17.4, form: { head: 'gatebar', haft: 'ash' }, src: L.dog }),
      A('fleecehabit', 'robe', ['wool', 'white', 'woolD', 'mistD'], 'Fleece-Lined Habit', 'A habit lined with fleece, for standing a long time in a cold hollow. Standing still, the Hush leans in half as fast.', 6, { noise: -0.2, g: 'hushHalf', material: 'hushwool', src: L.dog })],
    quarry: [W('mattock', 'maul', ['ironL', 'ironH', 'ash', 'peat'], 'Den-Digger\'s Mattock', 'A mattock for digging out a den. Twice the damage against the armoured.', [9, 17], { speed: 0.85, g: 'arm2', len: 15.8, form: { head: 'mattock', haft: 'ash' }, src: L.den }),
      'a_p22_droverboots'],
  });

  keeperNow = 'bell';
  keeper('bell', { done: 'p86k_bell', maps: ['p85_sunklanes'], proposed: true, where: () => roadAt('bell', 'p85_sunklanes'),
    set: S('What the Sunk Bell Lay Under'), home: S('the Sunk Lanes'), line: S('The pool is still. Where the Sunk Bell came up, things have come up with it from under the fallen tower: {0}. They are yours now.') }, {
    blade: [W('leadknife', 'blade', ['grey', 'greyL', 'tar', 'pool'], 'Roof-Lead Cutter', 'A salvager\'s long knife for cutting lead off the garret roofs. Armour does not blunt it.', [5, 11], { g: 'unblunt', len: 7.4, form: { blade: 'straight', w: 26, back: true, guard: 'bar', gw: 40, pommel: 'none', wrap: 'cord' }, src: L.salv }),
      A('flashcuff', 'gauntlet', ['grey', 'greyL', 'greyD', 'pool'], 'Lead-Flashing Cuff', 'A cuff beaten out of roof-lead, soft and heavy. Over the glass hand: the glass arm\'s blows make half the noise.', 2, { g: 'glassQuiet', material: 'iron', src: L.salv })],
    cantor: [W('handbell', 'bell', ['pool', 'verd', 'poolD', 'bronze'], 'The Drowned Handbell', 'A hand-bell out of the fallen tower, green with the pool. Hum against it and it answers in the bell\'s note: what the hum hits staggers.', [3, 7], { g: 'stagger', material: 'bellbronze', len: 3.8, form: { head: 'bell', haft: 'pale', len: 0.34 }, src: L.sunk }),
      A('coif', 'cap', ['rope', 'wool', 'peatL', 'pool'], 'Bell-Rope Coif', 'A close cap plaited from the sally of a bell-rope. Your Songs make a third less noise.', 1, { noise: -0.1, g: 'songQuiet', material: 'linen', src: L.sunk })],
    corsair: ['p85_pole',
      A('corkjacket', 'coat', ['cork', 'rope', 'corkD', 'tar'], 'Salvager\'s Cork Jacket', 'A jacket quilted with cork, for working roof to roof over knee-deep green water. The Dry Flume\'s surge does not sweep you off your feet.', 4, { g: 'water', material: 'quilt', len: 0.45, src: L.rings })],
    archivist: [W('soundlead', 'flail', ['grey', 'greyL', 'rope', 'rope'], 'Sounding-Lead', 'A lead weight on a marked line, for finding where the street still has a bottom. What it hits staggers.', [3, 8], { speed: 0.45, g: 'stagger', len: 6.6, form: { head: 'soundlead', haft: 'none', len: 0.2 }, src: L.rings }),
      A('tallyapron', 'apron', ['tar', 'paper', 'black', 'grey'], 'Salvager\'s Tally-Apron', 'A tarred apron with a slate in its pocket. Salvagers open what the water shut: Lockpicking +15 while you wear it.', 3, { g: 'lock', src: L.salv })],
    penitent: [W('stay', 'pole', ['ash', 'wool', 'woodD', 'pool'], 'Belfry Stay', 'The ash stay that held a bell at rest, mouth up, until the tower went down. It knocks down what it hits.', [7, 14], { speed: 0.7, g: 'knock', material: 'wood', form: { head: 'stay', haft: 'pale' }, len: 20, src: L.sunk }),
      A('ringersmock', 'robe', ['linenD', 'linen', 'woolD', 'pool'], 'Bell-Ringer\'s Smock', 'A ringer\'s smock, the cuffs green. Standing still, as a ringer stands, a third less harm.', 6, { g: 'stillThird', src: L.sunk })],
    quarry: [W('dresser', 'maul', ['grey', 'greyL', 'ash', 'tar'], 'Lead-Dresser', 'A plumber\'s great dresser for beating sheet lead flat, its head lead-filled. It staggers even the armoured.', [9, 17], { speed: 0.85, g: 'stagarm', len: 13.4, form: { head: 'dresser', haft: 'ash' }, src: L.salv }),
      'a_p85_buckler'],
  });
  proposing = false; keeperNow = null;

  // the pieces the game already had: the keepers' own leavings, their places' set pieces, and the roads' reused ones
  const OLD_NAMES = { p98_ridge: 'Ridge-Flint', p98_beamkey: 'Beam-Key', a_p92_lamphood: 'Lamplighter\'s Hood', a_p94_gloves: 'Brake-Gloves', a_p94_cap: 'Winchman\'s Cap', p94_lever: 'Brake-Lever',
    a_p95_cowl: 'Bearer\'s Cowl', a_p95_sandals: 'Pilgrim\'s Sandals', a_p95_robe: 'Pilgrim\'s Robe', p95_stave: 'The Dark Stave', a_p97_gloves: 'Scavenger\'s Gloves', a_p97_wrap: 'Scavenger\'s Wrap',
    p97_hook: 'The Tallyman\'s Hook', a_p97_coat: 'Scavenger\'s Coat', p100_mallet: 'Magazine Mallet' };
  const OLD = []; for (const k in KEEPERS) for (const c of CALLINGS) for (const id of KEEPERS[k].pairs[c]) if (!WEAPON_DEFS[id] && !ARMOR_DEFS[id] && !OLD.includes(id)) OLD.push(id);

  const TX = {
    humQuiet: S('You hum, and nothing comes back. The air here cannot carry it.'), humTorn: S('Your voice is torn. Nothing comes of it.'),
    coneNone: S('You sing the count through it, and it goes out ahead of you. Nothing in front of you keeps time.'),
    coneOne: S('You sing the count through it. The thing in front of you stops on the beat.'),
    coneSome: S('You sing the count through it. {0} of them stop on the beat.'),
    fireOff: S('The bowl takes the note and holds it. For a few breaths the glass-fire near you sinks to its coals.'),
    deaf: S('You sing the count into the pipe. Whatever was listening for you has lost you, for a while.'),
    pressOff: S('The hand-press rings on the gauntlet\'s iron and finds nothing. Your arm stays your own.'),
    paviseStop: S('The fire breaks on the pavise and goes round you.'),
    bellRing: S('The blow rings on the bell-plate.'),
    hooked: S('The hook takes hold, and it comes in.'),
    hurt0: S('It is barely marked.'), hurt1: S('It is hurt.'), hurt2: S('It is badly hurt.'), hurt3: S('It is nearly done.'),
    countSome: S('By your count: {0} near. {1}.'), countNone: S('By your count: nothing near.'),
    ahead: S('{0} ahead'), behind: S('{0} behind'), left: S('{0} to the left'), right: S('{0} to the right'),
    coreName: S('Close to, the bell says who it was: "{0}."'),
    pairLine: S('(a pair: there is no third piece)'), pairFull: S('the pair together gives nothing more: each piece has its own gift'),
  };

  // ---------------------------------------------------------------- the pictures (40 x 40, sampled down to the icon grid)
  function grid(id) {
    const G40 = new Array(1600).fill(null);
    const d = {
      r: (x, y, w, h, col) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= 0 && j >= 0 && i < 40 && j < 40) G40[j * 40 + i] = col; return d; },
      p: (x, y, col) => d.r(x, y, 1, 1, col),
      l: (x0, y0, x1, y1, col, w) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); d.r(x - ((w || 1) >> 1), y - ((w || 1) >> 1), w || 1, w || 1, col); } return d; },
      e: (cx, cy, rx, ry, col) => { for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / (ry * ry) <= 1) d.p(cx + x, cy + y, col); return d; },
    };
    const a = ART[id]; SHAPE[a[0]](d, a[1][0], a[1][1], a[1][2], a[1][3]); if (a[2]) a[2](d);
    return G40;
  }
  function iconOf(id) {
    return (d) => {
      const g = grid(id), byCol = {};
      for (let y = 0; y < 24; y++) for (let x = 0; x < 24; x++) { const c = g[Math.min(39, Math.round((y + 0.5) * 40 / 24 - 0.5)) * 40 + Math.min(39, Math.round((x + 0.5) * 40 / 24 - 0.5))]; if (c) (byCol[c] = byCol[c] || []).push(x, y); }
      for (const c in byCol) { const Lr = d.layer(P[c] || c); const a = byCol[c]; for (let i = 0; i < a.length; i += 2) Lr.rect(a[i], a[i + 1], 1, 1); }
    };
  }

  function defs() {
    if (typeof WEAPONS !== 'undefined') for (const k in WEAPON_DEFS) if (!WEAPONS[k]) WEAPONS[k] = Object.assign({}, WEAPON_DEFS[k]);
    if (typeof ARMOR !== 'undefined') for (const k in ARMOR_DEFS) if (!ARMOR[k]) { const a = Object.assign({}, ARMOR_DEFS[k]); delete a.maps; ARMOR[k] = a; }
    if (typeof ITEMS !== 'undefined') {
      for (const k in ARMOR_DEFS) if (!ITEMS[k]) { const a = Object.assign({ sprite: 'gear', armor: true }, ARMOR_DEFS[k]); delete a.maps; ITEMS[k] = a; }
      for (const k in WEAPON_DEFS) if (!ITEMS['w_' + k]) ITEMS['w_' + k] = { name: WEAPON_DEFS[k].name, sprite: 'gear', weapon: k, value: WEAPON_DEFS[k].value, desc: WEAPON_DEFS[k].desc };
    }
    try {
      if (typeof ICONS !== 'undefined' && ICONS.PIX) {
        for (const k in ARMOR_DEFS) if (!Object.prototype.hasOwnProperty.call(ICONS.PIX, k)) ICONS.PIX[k] = iconOf(k);
        for (const k in WEAPON_DEFS) if (!Object.prototype.hasOwnProperty.call(ICONS.PIX, 'w_' + k)) { const f = iconOf(k); ICONS.PIX['w_' + k] = f; ICONS.PIX['weapon:' + k] = f; }
      }
    } catch (e) { warnOnce('icons', e); }
    // each weapon's own shape in the hand (js/fp87.js paints it from its look and this form)
    try { if (typeof FP87 !== 'undefined' && FP87.FORM) for (const k in WEAPON_DEFS) if (LOOK[k].form && !FP87.FORM[k]) FP87.FORM[k] = LOOK[k].form; } catch (e) { warnOnce('forms', e); }
    // each keeper's pieces are one set in the inventory (js/gear87.js): a keeper's armour pieces are one place in it
    try {
      if (typeof GEAR87 !== 'undefined' && GEAR87.SETS && GEAR87.BY_ID && GEAR87.SET_OF) for (const k in KEEPERS) {
        const K = KEEPERS[k], sid = 'p201_' + k; if (GEAR87.BY_ID[sid]) continue;
        const ws = [], as = []; for (const c of CALLINGS) { const pr = K.pairs[c]; if (WEAPON_DEFS[pr[0]]) ws.push(pr[0]); if (ARMOR_DEFS[pr[1]]) as.push(pr[1]); }
        const set = { id: sid, name: K.set, home: K.home, armor: [as], weapons: ws, t: {}, f: {}, tLine: TX.pairLine, fLine: TX.pairFull };
        GEAR87.SETS.push(set); GEAR87.BY_ID[sid] = set; for (const id of ws.concat(as)) GEAR87.SET_OF[id] = sid;
      }
    } catch (e) { warnOnce('sets', e); }
  }

  // ---------------------------------------------------------------- reading the player
  const flags = () => (typeof G !== 'undefined' && G && G.flags) || {};
  const fnum = (k) => { const v = Number(flags()[k]); return Number.isFinite(v) ? v : 0; };
  const player = () => (typeof G !== 'undefined' && G && G.player) || null;
  const heldId = () => { const p = player(); return p && Array.isArray(p.weapons) ? p.weapons[p.weapon] : null; };
  const heldG = (g) => { const d = WEAPON_DEFS[heldId()]; return !!(d && d.g === g); };
  const callingOf = () => { const p = player(), c = p && p.cls && p.cls.id; return CALLINGS.includes(c) ? c : 'corsair'; };
  const pairFor = (k, calling) => { const K = KEEPERS[k]; return K ? K.pairs[calling || callingOf()] || null : null; };
  // which gifts are worn: worked out again only when a worn piece changes (asked many times a frame)
  const SLOTS = ['head', 'body', 'hands', 'feet', 'shield', 'cape'], NONE = Object.freeze({ any: false });
  let wKey = [], wMemo = NONE, wFor = null;
  function wornG() {
    const p = player(), a = p && p.armor; if (!a) return NONE;
    let same = p === wFor; for (let i = 0; same && i < 6; i++) if (wKey[i] !== a[SLOTS[i]]) same = false;
    if (same) return wMemo;
    wFor = p; let out = null;
    for (let i = 0; i < 6; i++) { const id = a[SLOTS[i]]; wKey[i] = id; const d = id && ARMOR_DEFS[id]; if (d && d.slot === SLOTS[i] && d.g) { out = out || { any: true }; for (const g of [].concat(d.g)) out[g] = d; } }
    wMemo = out || NONE; return wMemo;
  }
  const worn = (g) => !!wornG()[g];
  const isVolt = (e) => !!e && (e.type === 'p94_nineteen' || e.type === 'p96c_remnant' || /remnant|voltage/i.test(String((e.def && e.def.name) || '')));
  const isHound = (e) => !!e && /hound/i.test(String(e.type || '') + ' ' + String((e.def && e.def.name) || ''));
  const FLINT = ['p85_pick', 'p85_knife', 'p98_ridge', 'p201_fblade'];
  const FIRE = /fire|flame|burn|scald|ember|cinder|furnace/i, BLAST = /blast|explo|powder|burst/i;
  function quietNear() { const c = Engine.cam; for (const e of G.ents) if (e.kind === 'enemy' && !e.dead && !e.hidden && e.def && e.def.quiet && dist2(e.x, e.y, c.x, c.y) < 16) return true; return false; }
  const hourNow = () => ((((Number(G.tod) || 0) % 1) + 1) % 1) * 24;
  const inShade = () => { try { const h = hourNow(); return !(G.map && G.map.outdoor) || h < 6 || h >= 20; } catch (e) { return false; } };

  // ---------------------------------------------------------------- the gifts
  const st = { still: 0, lx: null, ly: null, noiseK: 1, giveT: 0, deafT: 0, fireOffT: 0, stillT: null, oil: null, countT: 0, countN: 0, pressT: 0, ringT: 0, burning: [], hits: new Map(), cores: new Set(), wait: {} };
  const stats = { hums: 0, cones: 0, bonus: 0, given: 0, eased: 0 };
  let inEnemy = null;

  // sung in a cone: everything of one kind in front stops for three seconds; nothing is harmed
  function cone(w) {
    const c = Engine.cam; let n = 0;
    G.attack.t = w.speed; G.attack.dur = w.speed; addNoise(w.noise); G.songFx = 0.6;
    try { Audio_.sfx.song(w.cone === 'volt' ? 264 : 396, 0.7); } catch (e) { /* sound is optional */ }
    for (const e of G.ents) {
      if (e.kind !== 'enemy' || e.dead || e.hidden || !e.def) continue;
      if (!(w.cone === 'volt' ? isVolt(e) : isHound(e))) continue;
      const dx = e.x - c.x, dy = e.y - c.y, dd = Math.sqrt(dx * dx + dy * dy);
      if (dd > w.reach || Math.abs(normAng(Math.atan2(dy, dx) - c.dir)) > 0.55 || !los(c.x, c.y, e.x, e.y)) continue;
      e.stun = Math.max(e.stun || 0, 3); n++;
    }
    stats.cones++;
    msg(n === 0 ? TX.coneNone : n === 1 ? TX.coneOne : TX.coneSome.replace('{0}', String(n)), n ? 'good' : '', 3000);
  }
  function hurtLine(e) { const full = Number(e.def && e.def.hp) || 0; if (!(full > 0) || e.dead) return; const k = e.hp / full; msg(k > 0.75 ? TX.hurt0 : k > 0.5 ? TX.hurt1 : k > 0.25 ? TX.hurt2 : TX.hurt3, '', 1800); }
  // after a blow has landed: the piece's own effect on what it hit
  function afterHit(e, dealt, id, w, behind) {
    if (!e || e.dead || !(dealt > 0)) return;
    const d = e.def || {}, g = w && w.g, wg = wornG(); let extra = 0;
    const base = dealt / (behind > 1 ? behind : 1);
    if (g === 'unblunt' && d.armored && !w.blunt) extra = 3;
    // twice against the armoured, in all: the game already gives a blunt weapon half as much again (js/game.js attack)
    if (g === 'arm2' && d.armored) extra = w.blunt ? base / 3 : base;
    if (g === 'volt' && isVolt(e)) extra = base;
    if (g === 'caco' && d.cacophony) extra = base * 0.67;
    if (g === 'nth') { const k = (st.hits.get(e) || 0) + 1; st.hits.set(e, k); if (k % w.n === 0) extra = base; }
    if (extra > 0) { extra = Math.max(1, Math.round(extra)); hurtEnemy(e, extra, { by: 'host', kind: 'gear', id }); stats.bonus += extra; }
    if (g === 'stagger') e.stun = Math.max(e.stun || 0, 0.8);
    if (g === 'stagarm') e.stun = Math.max(e.stun || 0, 1.0);
    if (g === 'ring' && d.cacophony) { e.stun = Math.max(e.stun || 0, 1.0); try { Audio_.sfx.bell(); } catch (er) { /* */ } }
    if (g === 'smoke') { e.stun = Math.max(e.stun || 0, 0.8); if (e.state === 'chase') { e.state = 'idle'; e.alertT = 0; } }
    if (g === 'knock') { e.stun = Math.max(e.stun || 0, 1.6); try { const c = Engine.cam, dx = e.x - c.x, dy = e.y - c.y, l = Math.hypot(dx, dy) || 1; if (typeof moveWithSlide === 'function') moveWithSlide(e, dx / l * 0.5, dy / l * 0.5, e); } catch (er) { /* a wall is in the way */ } }
    if (g === 'hook') { try { const c = Engine.cam, dx = c.x - e.x, dy = c.y - e.y, l = Math.hypot(dx, dy) || 1, step = Math.min(1.2, Math.max(0, l - 0.9)); if (step > 0 && typeof moveWithSlide === 'function') { moveWithSlide(e, dx / l * step, dy / l * step, e); msg(TX.hooked, '', 1400); } } catch (er) { /* a wall is in the way */ } e.stun = Math.max(e.stun || 0, 0.4); }
    if (g === 'burn') { const b = st.burning.find((q) => q.e === e); if (b) b.t = 2; else st.burning.push({ e, t: 2, acc: 0 }); }   // one burn on a foe at a time
    if (wg.flintStagger && FLINT.includes(id)) e.stun = Math.max(e.stun || 0, 0.8);
    if (e.hp <= 0 && !e.dead) { killEnemy(e, id === 'glass'); return; }
    if (wg.hurtSeen) hurtLine(e);
  }

  function wire() {
    defs();
    if (typeof attack === 'function') { const _a = attack; attack = function () {
      let id = null, w = null, wg = NONE; try { id = heldId(); w = id ? WEAPON_DEFS[id] : null; wg = wornG(); } catch (e) { return _a.apply(this, arguments); }
      const glass = id === 'glass';
      if (!w && !(wg.any && (wg.flintStagger || wg.hurtSeen || wg.quietBlows || (glass && (wg.glassQuiet || wg.glassSure))))) return _a.apply(this, arguments);
      if (G.attack.t > 0 || G.song.t > 0) return undefined;
      const p = G.player;
      if (w && w.sung) {
        if (quietNear()) { msg(TX.humQuiet, 'bad'); return undefined; }
        if ((Number(p.voice) || 0) < w.voiceCost) { msg(TX.humTorn, 'bad'); return undefined; }
        p.voice -= w.voiceCost; stats.hums++;
        if (w.g === 'cone') { try { cone(w); } catch (e) { warnOnce('cone', e); } return undefined; }
        try { Audio_.sfx.song(w.g === 'ward' ? 174 : 348, 0.4); } catch (e) { /* */ }
        if (w.g === 'heal') p.hp = Math.min(p.hpMax, p.hp + 2);
        if (w.g === 'fireoff') { st.fireOffT = 5; msg(TX.fireOff, 'good', 3000); }
        if (w.g === 'deaf') { st.deafT = 6; for (const e of G.ents) if (e.kind === 'enemy' && !e.dead && e.state === 'investigate') { delete e.investigation; e.state = 'idle'; } msg(TX.deaf, 'good', 3000); }
      }
      // it hits more often: the game's own roll, a fifth likelier (no draw is added or moved)
      const sure = (w && w.g === 'sure') || (glass && wg.glassSure), agi = p.attrs ? p.attrs.Agility : null;
      if (sure && p.attrs) p.attrs.Agility = (Number(agi) || 0) + 50;
      if ((glass && wg.glassQuiet) || wg.quietBlows || (w && w.g === 'mile' && MILE.test(String(G.mapId || '')))) st.noiseK = 0.5;
      // copper strikes no spark: in the magazines its shot is not the Watch's forbidden shot (js/rift100.js)
      let typed = null; const live = w && w.noSpark && typeof WEAPONS !== 'undefined' ? WEAPONS[id] : null;
      if (live && /^p100_halls$/.test(String(G.mapId || ''))) { typed = live.type; live.type = 'copper'; }
      const before = new Map(); for (const e of G.ents) if (e.kind === 'enemy' && !e.dead) before.set(e, [e.hp, e.state]);
      const cw = typeof currentWeapon === 'function' ? currentWeapon() : null;
      let r;
      try { r = _a.apply(this, arguments); } finally { st.noiseK = 1; if (sure && p.attrs) p.attrs.Agility = agi; if (typed != null) live.type = typed; }
      try {
        for (const [e, was] of before) if (e.hp < was[0]) {
          // what the game's own blow from behind made of it (Phase 200), read as the foe stood before the blow woke it
          let bm = 1; if (typeof behindMult === 'function' && cw) { const now = e.state; e.state = was[1]; try { bm = Number(behindMult(e, cw)) || 1; } finally { e.state = now; } }
          afterHit(e, was[0] - e.hp, id, w, bm); break;
        }
      } catch (e) { warnOnce('hit', e); }
      return r;
    }; }
    // Songs: the mufflers, the Reed's ward, the Cradle-Bell, the Powder-Grey Hood
    if (typeof castSong === 'function') { const _c = castSong; castSong = function (sid) {
      const p = player(), wg = wornG(), held = WEAPON_DEFS[heldId()];
      if (!p || (!wg.songQuiet && !wg.riftSong && !(held && (held.g === 'ward' || held.g === 'corestand')))) return _c.apply(this, arguments);
      const v0 = Number(p.voice) || 0, ward0 = Number(G.rootWard) || 0;
      if (wg.songQuiet) st.noiseK = 2 / 3;
      let r; try { r = _c.apply(this, arguments); } finally { st.noiseK = 1; }
      try {
        const spent = v0 - (Number(p.voice) || 0);
        if (spent > 0 && wg.riftSong && RIFT.test(String(G.mapId || ''))) { p.voice += spent / 3; stats.eased++; }
        if (held && held.g === 'ward' && sid === 'root' && G.rootWard > ward0) G.rootWard *= 2;
        if (held && held.g === 'corestand' && spent > 0) { const c = Engine.cam; for (const e of G.ents) if (e.kind === 'enemy' && !e.dead && !e.hidden && e.def && e.def.core && dist2(e.x, e.y, c.x, c.y) < 64) e.stun = Math.max(e.stun || 0, 2); }
      } catch (e) { warnOnce('song', e); }
      return r;
    }; }
    if (typeof addNoise === 'function') { const _n = addNoise; addNoise = function (n) { if (st.noiseK !== 1 && Number(n) > 0) n = Number(n) * st.noiseK; return _n.call(this, n); }; }
    // footsteps (and each frame's own work rides here: js/game.js calls updateNarrow once a frame in play)
    if (typeof updateNarrow === 'function') { const _u = updateNarrow; updateNarrow = function (dt, moving, running) {
      const wg = wornG();
      if (wg.any) { if (running && wg.runQuiet) running = false; if (moving && wg.steps && wg.steps.maps.test(String(G.mapId || ''))) { moving = false; running = false; } }
      const r = _u.call(this, dt, moving, running); try { tick(Number(dt) || 0); } catch (e) { warnOnce('tick', e); } return r;
    }; }
    // harm at the moment it lands
    if (typeof damagePlayer === 'function') { const _d = damagePlayer; damagePlayer = function (dmg, src) {
      const wg = wornG(), w = WEAPON_DEFS[heldId()];
      if (!wg.any && !(w && w.g === 'glassfire') && !(st.fireOffT > 0)) return _d.call(this, dmg, src);
      try {
        const s = String(src || ''), by = inEnemy;
        if (FIRE.test(s)) { const m = fireMul(); if (m === 0) { msg(TX.paviseStop, 'good', 2000); return undefined; } if (m < 1) dmg = Math.max(1, Math.round(Number(dmg) * m)); }
        if (wg.blastHalf && BLAST.test(s)) dmg = Math.max(1, Math.round(Number(dmg) / 2));
        if (by && by.def) { if (wg.cacoThird && by.def.cacophony) dmg = Math.max(1, Math.round(Number(dmg) * 2 / 3)); if (wg.voltHalf && isVolt(by)) dmg = Math.max(1, Math.round(Number(dmg) / 2)); }
        if (wg.stillThird && st.still >= 0.5 && Number(dmg) > 1) dmg = Math.max(1, Math.round(Number(dmg) * 2 / 3));
      } catch (e) { warnOnce('hurt', e); }
      const r = _d.call(this, dmg, src);
      try { if (wg.ring && !G.dead) { const c = Engine.cam; let n = 0; for (const e of G.ents) if (e.kind === 'enemy' && !e.dead && !e.hidden && e.def && e.def.cacophony && dist2(e.x, e.y, c.x, c.y) < 9) { e.stun = Math.max(e.stun || 0, 0.5); n++; } if (n && st.ringT <= 0) { st.ringT = 3; msg(TX.bellRing, '', 1500); try { Audio_.sfx.bell(); } catch (er) { /* */ } } } } catch (e) { warnOnce('ring', e); }
      return r;
    }; }
    // whose blow it is; who does not see or hear you; the hand-press
    if (typeof enemyUpdate === 'function') { const _e = enemyUpdate; enemyUpdate = function (e, dt) {
      const wg = wornG(), deaf = st.deafT > 0;
      if (!wg.any && !deaf) return _e.apply(this, arguments);
      // how far a foe at rest sees: nothing for a Hush-moth under the Moth-Wing Hood (it still hears); four sevenths (a yard
      // less of its five) under a roof or by night in the black coats. Asked through the weather's own sight measure, for
      // this one foe's step, so the foe still wanders, still hears and still runs its stun down.
      let k = 1;
      try { if (e && !e.dead && e.def && (e.state === 'idle' || e.state === 'investigate')) { if (wg.mothBlind && e.def.moth) k = 0; else if (wg.shadeSight && inShade()) k = 4 / 7; } } catch (er) { warnOnce('unseen', er); }
      const fx0 = typeof UPG !== 'undefined' ? UPG.weatherFx : undefined, dimmed = k < 1 && typeof UPG !== 'undefined';
      if (dimmed) UPG.weatherFx = Object.assign({ sight: 1, hear: 1 }, fx0 || {}, { sight: (fx0 && Number.isFinite(fx0.sight) ? fx0.sight : 1) * k });
      const was = inEnemy, lock0 = G.glassLock, n0 = deaf ? G.noise : null; inEnemy = e; if (deaf) G.noise = 0;
      try { return _e.apply(this, arguments); }
      finally {
        if (dimmed) UPG.weatherFx = fx0;
        inEnemy = was; if (deaf) G.noise = Math.min(10, n0 + (Number(G.noise) || 0));
        if (wg.pressProof && G.glassLock > (Number(lock0) || 0)) { G.glassLock = Number(lock0) || 0; if (st.pressT <= 0) { st.pressT = 4; try { msg(TX.pressOff, 'good', 2500); } catch (er) { /* */ } } }
      }
    }; }
    // the Ledger Coat and the Tally-Apron: the lock is read with fifteen more skill, and none of it is kept
    if (typeof beginLockpick === 'function') { const _b = beginLockpick; beginLockpick = function () {
      const b = lockBonus(), p = player(), sk = p && p.skills;
      if (!b || !sk) return _b.apply(this, arguments);
      const had = sk.Lockpicking; sk.Lockpicking = (Number(had) || 15) + b;
      try { return _b.apply(this, arguments); } finally { if (had === undefined) delete sk.Lockpicking; else sk.Lockpicking = had; }
    }; }
    // pieces that work through their places' own rules (js/gear87.js's set-specials, asked by the places every frame)
    try { if (typeof GEAR87 !== 'undefined' && typeof GEAR87.special === 'function') { const _s = GEAR87.special; GEAR87.special = function (name, p) {
      if (_s.apply(this, arguments)) return true;
      try {
        if (p && p !== player()) return false;
        if (name === 'afterglow') return worn('afterglow') || heldG('bleachpole');
        if (name === 'white' || name === 'unheard' || name === 'weight' || name === 'water') return worn(name);
      } catch (e) { /* as before */ }
      return false;
    }; } } catch (e) { warnOnce('specials', e); }
    // the Lamp-Stem lights the lantern, as the Rift's Lantern-Pole does (js/lighting.js asks GEAR114D.poleLit)
    try { if (typeof GEAR114D !== 'undefined' && typeof GEAR114D.poleLit === 'function') { const _p = GEAR114D.poleLit; GEAR114D.poleLit = function () { return !!_p.apply(this, arguments) || heldG('lantern'); }; } } catch (e) { warnOnce('lantern', e); }
  }

  // ---------------------------------------------------------------- asked by other modules
  // how much of a fire's harm reaches you (glass-fire patches, a Flambeau's fire, any blow named for fire)
  function fireMul() {
    try {
      if (st.fireOffT > 0) return 0;
      const wg = wornG();
      if (wg.fireShield && st.still >= 0.5 && !(typeof shieldBlocked === 'function' && shieldBlocked())) return 0;
      return wg.fireHalf || heldG('glassfire') ? 0.5 : 1;
    } catch (e) { return 1; }
  }
  // how much of a blast reaches you: the Amalgam's burst at Redoubt Zero (js/redoubt114.js), and any blow named for one
  const blastMul = () => { try { return worn('blastHalf') ? 0.5 : 1; } catch (e) { return 1; } };
  const fallMul = () => { try { return worn('fallHalf') ? 0.5 : 1; } catch (e) { return 1; } };
  const deaf = () => st.deafT > 0;
  const lockBonus = () => { try { return worn('lock') ? 15 : 0; } catch (e) { return 0; } };

  // ---------------------------------------------------------------- each frame
  function tick(dt) {
    if (typeof G === 'undefined' || !G || G.state !== 'play' || !G.player || typeof Engine === 'undefined') return;
    const c = Engine.cam, wg = wornG();
    if (st.lx != null && Math.hypot(c.x - st.lx, c.y - st.ly) < 0.01) st.still += dt; else st.still = 0;
    st.lx = c.x; st.ly = c.y;
    if (st.deafT > 0) st.deafT -= dt; if (st.fireOffT > 0) st.fireOffT -= dt; if (st.pressT > 0) st.pressT -= dt; if (st.ringT > 0) st.ringT -= dt;
    // what a spark or a bill's cut goes on doing for a moment
    if (st.burning.length) for (let i = st.burning.length - 1; i >= 0; i--) {
      const b = st.burning[i]; b.t -= dt; b.acc += dt;
      if (!b.e.dead && b.acc >= 1) { const n = Math.floor(b.acc); b.acc -= n; hurtEnemy(b.e, n, { by: 'host', kind: 'gear' }); stats.bonus += n; if (b.e.hp <= 0) killEnemy(b.e, false); }
      if (b.t <= 0 || b.e.dead) st.burning.splice(i, 1);
    }
    if (wg.any) {
      // the Chalk-Whitened Habit: the Hush leans in half as fast
      const sT = Number(G.stillT) || 0;
      if (wg.hushHalf && st.stillT != null && sT > st.stillT) G.stillT = st.stillT + (sT - st.stillT) / 2;
      st.stillT = Number(G.stillT) || 0;
      // the Lamp-Keeper's Apron: in the galleries the lamp burns twice as long
      if (wg.lampLong && typeof ANTLER85 !== 'undefined' && (G.mapId === ANTLER85.UP || G.mapId === ANTLER85.DEEP)) {
        const o = Number(ANTLER85.oil()) || 0; if (st.oil != null && o < st.oil && o > 0) ANTLER85.setOil(st.oil - (st.oil - o) / 2);
        st.oil = Number(ANTLER85.oil()) || 0;
      } else st.oil = null;
      // the Counter's Coat: how many are near, and where
      if (wg.count) { st.countT -= dt; if (st.countT <= 0) { st.countT = 2; countNear(c); } }
      // the Magazine-Book Coat: a Legion core says its name
      if (wg.coreName) for (const e of G.ents) {
        if (e.kind !== 'enemy' || e.dead || e.hidden || !e.def || !e.def.core || e.def.nobell || !e.name || st.cores.has(e)) continue;
        if (dist2(e.x, e.y, c.x, c.y) < 16) { st.cores.add(e); msg(TX.coreName.replace('{0}', e.name), 'voice', 4500); }
      }
    } else { st.stillT = null; st.oil = null; }
    // the keepers' leavings: in the keeper's own place, a few breaths after it is dealt with, once
    st.giveT -= dt; if (st.giveT > 0) return; st.giveT = 0.5;
    for (const k in KEEPERS) {
      const K = KEEPERS[k];
      if (fnum(K.flag) >= 1 || !(fnum(K.done) > 0) || !K.maps.includes(G.mapId)) { st.wait[k] = 0; continue; }
      const at = K.where(); if (!at || Math.hypot(at[0] - c.x, at[1] - c.y) > K.near) { st.wait[k] = 0; continue; }
      st.wait[k] = (st.wait[k] || 0) + 0.5; if (st.wait[k] >= 3) give(k);
    }
  }
  function countNear(c) {
    let n = 0; const q = [0, 0, 0, 0];
    for (const e of G.ents) {
      if (e.kind !== 'enemy' || e.dead || e.hidden || e.state === 'passive') continue;
      const dx = e.x - c.x, dy = e.y - c.y; if (dx * dx + dy * dy > 64) continue;
      const a = normAng(Math.atan2(dy, dx) - c.dir); q[Math.abs(a) < 0.79 ? 0 : Math.abs(a) > 2.36 ? 1 : a < 0 ? 2 : 3]++; n++;
    }
    if (n === st.countN) return; st.countN = n;
    if (!n) { msg(TX.countNone, '', 2000); return; }
    const parts = []; [TX.ahead, TX.behind, TX.left, TX.right].forEach((t, i) => { if (q[i]) parts.push(t.replace('{0}', String(q[i]))); });
    msg(TX.countSome.replace('{0}', String(n)).replace('{1}', parts.join(', ')), 'warn', 3000);
  }
  function give(k) {
    const K = KEEPERS[k], pr = pairFor(k), p = player(); if (!K || !pr || !p) return;
    flags()[K.flag] = 1;
    const got = [];
    for (const id of pr) {
      if (WEAPON_DEFS[id]) got.push(gainItem('w_' + id));
      else if (ARMOR_DEFS[id]) got.push(gainItem(id));
      else if (!K.own.includes(id)) {   // a piece of the place's own set: with the pair, if you have none
        const isW = typeof WEAPONS !== 'undefined' && !!WEAPONS[id], item = isW ? 'w_' + id : id;
        if (typeof ITEMS === 'undefined' || !ITEMS[item]) continue;
        const has = isW ? (p.weapons.includes(id) || G.has(item)) : G.has(id);
        if (!has) got.push(gainItem(item));
      }
    }
    stats.given++;
    if (!got.length) return;
    try { Audio_.sfx.pickup(); } catch (e) { /* */ }
    msg(got.length > 1 ? K.line2.replace('{0}', got[0]).replace('{1}', got[1]) : K.line.replace('{0}', got[0]), 'good', 9000);
  }

  if (typeof window !== 'undefined') { try { wire(); } catch (e) { warnOnce('wire', e); } }
  return { TX, TEXTS, P, SHAPE, WEAPON_DEFS, ARMOR_DEFS, ART, LOOK, SRC, PROPOSED, KEEPERS, CALLINGS, OLD, OLD_NAMES, grid, pairFor, stats, st, fireMul, fallMul, blastMul, deaf, lockBonus, give, roadAt, tick, defs, wornG };
})();
if (typeof window !== 'undefined') window.GEAR201 = GEAR201;
if (typeof module !== 'undefined' && module.exports) module.exports = GEAR201;
