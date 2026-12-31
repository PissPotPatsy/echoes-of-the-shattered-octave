// ============================================================
//  dress182 — Phase 182, "each place dresses its own" (the owner, 8 Dec 2026: "Not every place of course has the same
//  people and some places that look wildly different from one another should have people that dress different as well").
//
//  The audit (army/P182-DRESS/AUDIT.md) found the same few painted people everywhere: the Watch's lead coats on Port
//  Cantabile's Lantern Yard and Stillwater's quay (a default in people148's kit), Oakhaven's six recolours mending nets on
//  the Salt Stair, Wethercombe's drovers in the Boar, Oakhaven's children in the Cantabile child's picture. This module
//  gives every region its own crowd: a pool of looks per region, and a fixed rule that re-dresses each ANONYMOUS crowd
//  figure in its region's clothes. Named people (anyone with a name and a face, and the game's named people who wear a
//  generic picture) are never touched.
//
//  CANON (army/P182-DRESS/LORE.md has every line): Reach clothes, "Homespun and sacking and good boots caked to the ankle
//  in dried green; two carters' smocks; a woman in the grey apron of a dye-works" (Book One, MS 4882); the night-hummers'
//  "stools and their shawls" (MS 422); children's cloaks "wool, mostly brown" (MS 4684); Whisper-Grove's Hollows in "a
//  good wool coat" and "a Whisper-Grove apron that had not been washed" in three years (MS 4213, 5154); Port Cantabile in "warm weather" where
//  "you do not board in good wool", dockhands and net-women, the knitted cap tied down (Book Two P1:350, 51, 45; Ch4-7:
//  425); the Organum's grey (B3 P2:701, 961); the Grafters' "long aprons of white leather over white smocks, white gloves
//  to the elbow, and masks: a shell of stiffened leather over the whole face, with round glass eyepieces and, over the
//  mouth, a lattice of fine wire" (MS 945). The Watch and Redoubt Zero are one garrison in lead (Series Bible 229): kept.
//  [PROPOSED] (ruled acceptable by the owner, 8 Dec): every palette and garment the books do not give: Oakhaven's shawls and
//  dye-works colours, Wethercombe paler and woollier, Stillwater tarred and river-blue, Cantabile's stripes, sashes, coral
//  and saffron, the Hollows' faded plum, bottle-green and slate, greyed and lilac-cast, the Organum's grey wool.
//
//  HOW: every new look is made from the game's own painted townsman or townswoman, zone by zone (cap, shirt, apron, legs,
//  boots; scarf, bodice, apron, skirt, shoes): each zone is given a new colour with the painting's own light and shade
//  kept (the colour times the pixel's brightness against the zone's mean), then patterns (stripes, a sash, a shawl, a
//  coat's V and buttons, a felt hat, earrings, bare feet, three years' grime) and the face, hair and hands put back from
//  the painting (FACES124's mask). So the new people are paintings like the named ones, not drawn blocks, and the moving-
//  paintings rig finds them (PAINTFOLK auto-rig). Sprites are painted the first time a region needs them; nothing at boot.
//  WHO: an entity whose id is a crowd id (p60_*, p152_*, p157_*, p160_*, ...) and whose picture is a crowd picture. Its
//  look is chosen by a fixed hash of who it is (Phase 191: DRESS182.identity, a stable name, never its place in the list,
//  its spawn cell or the clock), so it wears the same clothes every time, on every page. No Math.random.
//  WHERE: one pass after every loadMap and over each new person after every update; LIVED160's sitters are dressed in
//  lookOf (so their seated picture is the region's), LIFE155's travellers wear their HOME region's clothes on the road,
//  and PEOPLE148's kit asks kitLook for a pair or walkers given no look (the default that put the Watch on the coast).
//  Switch GFX.dress182, Options "Each place dresses its own" (on in every preset but Original: a GFX.FX flag). Off, every re-dressed
//  person is put back and the hooks return the old look: the game exactly as before. Nothing is saved.
// ============================================================
'use strict';

const DRESS182 = (function () {
  const FLAG = 'dress182';
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    opt: S('Each place dresses its own'),
    optSub: S('crowds wear their own region\'s clothes: Port Cantabile\'s jerseys, Stillwater\'s tar, Whisper-Grove\'s good coats'),
  };
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('dress182: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  if (typeof GFX !== 'undefined') {
    // a picture switch that is not art-in-every-preset: on in every preset but Original (presets.js: a flag of GFX.FX that
    // LOW_OFF does not name), and off with GFX.plain()
    if (Array.isArray(GFX.FX) && !GFX.FX.includes(FLAG)) GFX.FX.push(FLAG);
    if (typeof PRESETS !== 'undefined' && PRESETS.keep) PRESETS.keep(FLAG); else if (GFX[FLAG] === undefined) GFX[FLAG] = true;
  }
  const on = () => typeof GFX === 'undefined' || GFX[FLAG] !== false;
  const hasG = () => typeof G !== 'undefined' && !!G;
  const hash = (a, b, c) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 2246822519)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const strHash = (s) => { let h = 2166136261; s = String(s || ''); for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h | 0; };

  // ---------------------------------------------------------------- the regions (the game's map list, by its doors)
  const REGIONS = [
    ['OAK', /^(tavern|lyra_house|greenhall|surgery|mill|chapel|tannery|orla_house|underhedge|oakhaven|quarry|rootvault|watchhouse|cooper_house|arena|p13h_tarrow|p29_bakery|p29_chandler|p30_.*|p46_.*|lib_conservatory|lib_bonded|ln17_.*|p59_.*|p16h_depot3|p16h_vestry|p49_meadow)$/],
    ['REACH', /^(clearing|greenroot.*|p79_.*|p20_downs|p22_.*|p47_stones|p83_wethers|p83_hollows|p150_farmcellar|p151_cot_.*|p151_bellrooms|p29_farmhouse|p29_barn|p29_cottage)$/],
    ['STILL', /^(flume_.*|p16d_lower|p83_stride|p83_poundstair|p85_.*|p178_tobit)$/],
    ['WG', /^(whispergrove|cloister|malting|p61_yard|catacombs|wickhouse|lib_moot|p31_.*|p146_.*|p16k_.*|p50_.*)$/],
    ['DW', /^(deepwoods|mausoleum|belfry|lib_scriptorium)$/],
    ['CANT', /^(cantabile_.*|p150_orph.*)$/],
    ['TIERS', /^(p92_.*|p94_.*|p149_.*|p151_berth|p95_chain)$/],
    ['BLEACH', /^(p95_house|p96_.*|p97_.*)$/],
    ['NW', /^(p100_.*|p113_.*|p147_.*|p151_halls)$/],
    ['RZ', /^(p114_.*|p151_rzb_.*)$/],
    ['ORG', /^p179_.*$/],
  ];
  const regionCache = {};
  function regionOf(mapId) {
    if (regionCache[mapId] !== undefined) return regionCache[mapId];
    let r = null; for (const [k, rx] of REGIONS) if (rx.test(String(mapId))) { r = k; break; }
    return (regionCache[mapId] = r);
  }

  // ---------------------------------------------------------------- the looks (outfits on the two painted bases)
  // M = the townsman (60 x 160): cap, shirt, apron, legs, boots. W = the townswoman (55 x 160): scarf, bodice, apron,
  // skirt, shoes. split: the apron below this row becomes the legs' colour (a jersey or jacket to the hip, not an apron);
  // stripe: [colour, period, width] over the shirt (and the apron above split); sash: [colour, row]; shawl: [colour, row
  // of its point]; vneck: the shirt shows in a V (coats); buttons: [colour]; hat: a felt hat [colour]; kerchief: a
  // neckerchief [colour]; ears: earrings [colour]; bare: bare feet; grime: three years in the mist (the Hollows);
  // pallor: a Hollow's grey face.
  const L = {
    // Oakhaven [PROPOSED from MS 296, 412, 1614, 2850, 3652, 3692, 4684, 4882]
    oak_carter: { base: 'M', cap: '#5a4a36', shirt: '#b8a988', apron: '#b0a07e', legs: '#4a3e30', hat: '#4a3a2a' },
    oak_old: { base: 'M', cap: '#6b6258', shirt: '#9a8a70', apron: '#5a4030', legs: '#3e342a' },
    oak_jerkin: { base: 'M', cap: '#4e3a2a', shirt: '#c8b898', apron: '#6a4a2e', split: 86, legs: '#4a4034' },
    oak_shawl1: { base: 'W', scarf: '#d8ccb0', bodice: '#5a4636', shawl: ['#8a3a2e', 60], apron: '#cfc4a8', skirt: '#5a4232' },
    oak_shawl2: { base: 'W', scarf: '#7a6a50', bodice: '#4a3e34', shawl: ['#6a5a70', 58], apron: '#b0a688', skirt: '#6a5236' },
    oak_dyer: { base: 'W', scarf: '#8a8a84', bodice: '#8a6a2e', apron: '#7c7c78', skirt: '#4e4038' },
    oak_kid1: { base: 'W', scarf: '#5e4630', bodice: '#5e4630', apron: '#54402c', skirt: '#5e4630', kid: true },
    oak_kid2: { base: 'M', cap: '#7a6448', shirt: '#8a7456', apron: '#7e6a4e', split: 84, legs: '#4a3e30', kid: true },
    oak_kid3: { base: 'W', scarf: '#6a6660', bodice: '#6a6660', apron: '#5e5a54', skirt: '#6a6660', kid: true },
    // the Reach outside the Hedge: paler and woollier [PROPOSED]
    reach_smock1: { base: 'M', cap: '#6a5a3a', shirt: '#d6d0bc', apron: '#cfc8b2', legs: '#5a4e3c', hat: '#6a5a3a', kerchief: '#a8302a' },
    reach_smock2: { base: 'M', cap: '#4a4030', shirt: '#b49a74', apron: '#a89070', legs: '#4e4434', kerchief: '#3a5a8a' },
    reach_sheep: { base: 'M', cap: '#5a4a34', shirt: '#c9bfa6', apron: '#e4dccb', fleece: true, legs: '#4e4232' },
    reach_wife1: { base: 'W', scarf: '#a39a84', bodice: '#8a7a62', apron: '#e2dccc', skirt: '#6a6250' },
    reach_wife2: { base: 'W', scarf: '#d8d0bc', bodice: '#5a5040', shawl: ['#cfc6b0', 58], apron: '#d0c8b0', skirt: '#7a6a52' },
    // Stillwater and the Flume: tarred and river-blue [PROPOSED]
    still_lighter: { base: 'M', cap: '#3a4a5c', shirt: '#54687a', apron: '#24262a', legs: '#3a3e44', sheen: true },
    still_tar: { base: 'M', cap: '#7a6a4a', shirt: '#4a6680', apron: '#1e2024', split: 82, legs: '#46505a', sheen: true },
    still_rafter: { base: 'M', cap: '#2a3440', shirt: '#8a9aa6', apron: '#5a3e26', split: 86, legs: '#3a3e44' },
    still_salv: { base: 'M', cap: '#3a4636', shirt: '#6a7660', apron: '#4a5a46', legs: '#3a3a30', grime: 0.25 },
    still_eel: { base: 'W', scarf: '#3a4a5c', bodice: '#4a5a6a', apron: '#b89a3a', skirt: '#2e3440', sheen: true },
    still_wife: { base: 'W', scarf: '#c8c0a8', bodice: '#3a4450', shawl: ['#4e5866', 58], apron: '#9aa0a0', skirt: '#2c3440' },
    still_kid: { base: 'M', cap: '#3a4a5c', shirt: '#5a7088', apron: '#5a7088', split: 80, legs: '#3a3e44', kid: true },
    // Port Cantabile and Driftwood Cay: sea-blue, coral, saffron, sun-white [PROPOSED; the knitted cap, B2 Ch4-7:425]
    cant_stripe1: { base: 'M', cap: '#7a3a2e', shirt: '#e6e0d2', apron: '#e6e0d2', stripe: ['#2f5f8a', 6, 3], split: 84, legs: '#3c4654', ears: '#d0a040' },
    cant_stripe2: { base: 'M', cap: '#2f5f8a', shirt: '#e6e0d2', apron: '#e6e0d2', stripe: ['#c8862a', 7, 3], split: 84, legs: '#5a5040', sash: ['#c8604a', 76] },
    cant_sash: { base: 'M', cap: '#d09a32', shirt: '#ece6d8', apron: '#ece6d8', split: 82, legs: '#2f4a66', sash: ['#c8604a', 74], ears: '#d8705a' },
    cant_captain: { base: 'M', cap: '#1a1a22', shirt: '#1e2a40', apron: '#1e2a40', vneck: '#e0d8c8', buttons: '#d0a040', legs: '#2a2a30', hat: '#1a1a22' },
    cant_boat: { base: 'M', cap: '#4a5a6a', shirt: '#2a3448', apron: '#2a3448', split: 84, legs: '#2a2a2a' },
    cant_net1: { base: 'W', scarf: '#c8604a', bodice: '#3a6a8e', apron: '#e8e2d4', skirt: '#b8862e', ears: '#d8705a' },
    cant_net2: { base: 'W', scarf: '#d09a32', bodice: '#ddd6c6', bstripe: ['#2f5f8a', 6, 2], apron: '#c8b89a', skirt: '#2f5f8a', ears: '#d0a040' },
    cant_fish: { base: 'W', scarf: '#e6e0d2', bodice: '#a84a3a', apron: '#3a3c3e', skirt: '#4a5a6a', sheen: true },
    cant_sail: { base: 'W', scarf: '#2f5f8a', bodice: '#6a4a3a', shawl: ['#e2dccd', 58], apron: '#c8b89a', skirt: '#8a3a2e' },
    cant_kid1: { base: 'M', cap: '#c8604a', shirt: '#e6e0d2', apron: '#e6e0d2', stripe: ['#2f5f8a', 6, 3], split: 82, legs: '#6a6a5a', bare: true, kid: true },
    cant_kid2: { base: 'W', scarf: '#c8604a', bodice: '#e6e0d2', apron: '#2f5f8a', skirt: '#2f5f8a', bare: true, kid: true },
    // Whisper-Grove's Hollows, as they were taken in spring 416: good coats, greyed and lilac-cast by three years of mist
    wg_coat1: { base: 'W', scarf: '#8a8090', bodice: '#5a3a4e', apron: '#5a3a4e', skirt: '#5a3a4e', collar: '#d8d2c8', grime: 0.5, pallor: true },
    wg_coat2: { base: 'W', scarf: '#c8c2b8', bodice: '#2e4a3a', apron: '#2e4a3a', skirt: '#2e4a3a', collar: '#d8d2c8', grime: 0.5, pallor: true },
    wg_coat3: { base: 'M', cap: '#2a2a2e', shirt: '#3e4a56', apron: '#3e4a56', vneck: '#d8d2c8', legs: '#2e2e34', grime: 0.5, pallor: true },
    wg_coat4: { base: 'M', cap: '#3a3030', shirt: '#6a3a28', apron: '#6a3a28', vneck: '#d8d2c8', buttons: '#8a8070', legs: '#2e2a2a', grime: 0.5, pallor: true },
    wg_coat5: { base: 'M', cap: '#2a3a30', shirt: '#2a3e30', apron: '#2a3e30', vneck: '#c8c2b8', legs: '#2a2a2a', hat: '#262628', grime: 0.5, pallor: true },
    wg_apron1: { base: 'W', scarf: '#9a90a0', bodice: '#4e4a5a', apron: '#b0a898', skirt: '#3e3a48', grime: 0.62, pallor: true },
    wg_apron2: { base: 'W', scarf: '#c8c0b0', bodice: '#5a3a3a', apron: '#a8a090', skirt: '#4a4040', grime: 0.62, pallor: true },
    // the Organum: grey wool, and one blue [PROPOSED from B3 P2:691, 701, 961]
    org_m1: { base: 'M', cap: '#5a5c60', shirt: '#4a4c52', apron: '#4a4c52', vneck: '#c8c8c4', legs: '#2e3034' },
    org_m2: { base: 'M', cap: '#3a3c40', shirt: '#6a6c70', apron: '#64666a', legs: '#34363a' },
    org_m3: { base: 'M', cap: '#22232a', shirt: '#22232a', apron: '#22232a', vneck: '#b8b8b4', legs: '#1e1f24' },
    org_w1: { base: 'W', scarf: '#6a6c70', bodice: '#565860', shawl: ['#3a5a8a', 58], apron: '#7a7c80', skirt: '#4a4c52' },
    org_w2: { base: 'W', scarf: '#7a7c80', bodice: '#3e4450', apron: '#8a8c90', skirt: '#3e4450' },
    org_w3: { base: 'W', scarf: '#5a5c60', bodice: '#26272c', apron: '#3a3b40', skirt: '#26272c' },
  };
  const NAME = (k) => 'd182_' + k;

  // ---------------------------------------------------------------- the pools, and who is kept
  const OAK = {
    m: ['townsman', 'p60_man_a', 'p60_man_b', 'p60_man_c', NAME('oak_carter'), NAME('oak_old'), NAME('oak_jerkin')],
    w: ['townswoman', 'p60_wom_a', 'p60_wom_b', 'p60_wom_c', NAME('oak_shawl1'), NAME('oak_shawl2'), NAME('oak_dyer')],
    c: [NAME('oak_kid1'), NAME('oak_kid2'), NAME('oak_kid3')],
    fresh: { m: [NAME('oak_carter'), NAME('oak_old'), NAME('oak_jerkin')], w: [NAME('oak_shawl1'), NAME('oak_shawl2'), NAME('oak_dyer')] },
    share: 0.42,
  };
  const POOL = {
    OAK,
    DW: OAK,     // the Deep Woods camp is Oakhaven's people (Book Two P1:218)
    REACH: {
      m: ['p150_farmer', 'p150_drover', 'p150_picker', NAME('reach_smock1'), NAME('reach_smock2'), NAME('reach_sheep')],
      w: ['p150_farmwife', 'p150_farmgirl', NAME('reach_wife1'), NAME('reach_wife2')],
      c: OAK.c,
      keep: /^p150_/,
    },
    STILL: {
      m: ['p16f_dockman', 'p16f_cutter', NAME('still_lighter'), NAME('still_tar'), NAME('still_rafter'), NAME('still_salv')],
      w: ['p16f_dockwoman', NAME('still_eel'), NAME('still_wife')],
      c: [NAME('still_kid')],
      keep: /^p16f_/,
      hints: [[/eel/, NAME('still_eel')], [/rope|barrel|dock/, NAME('still_lighter')]],
    },
    CANT: {
      m: ['p17c_hand', NAME('cant_stripe1'), NAME('cant_stripe2'), NAME('cant_sash'), NAME('cant_boat'), NAME('cant_captain')],
      w: [NAME('cant_net1'), NAME('cant_net2'), NAME('cant_fish'), NAME('cant_sail')],
      c: ['p17c_child', NAME('cant_kid1'), NAME('cant_kid2')],
      keep: /^(p17c_hand|p17c_child|p150_cay\d|p150_carer\d)$/,
      hints: [[/cap[AB]$|pilot/, NAME('cant_captain')], [/net[AB]$|sail$/, [NAME('cant_net1'), NAME('cant_net2'), NAME('cant_sail')]], [/fish$/, NAME('cant_fish')], [/caulk$|rope$/, [NAME('cant_sash'), NAME('cant_stripe2')]]],
    },
    WG: {
      h: ['hollow', 'p62_hollow_a', 'p62_hollow_b', 'p62_hollow_c', NAME('wg_coat1'), NAME('wg_coat2'), NAME('wg_coat3'), NAME('wg_coat4'), NAME('wg_coat5'), NAME('wg_apron1'), NAME('wg_apron2')],
      fresh: { h: [NAME('wg_coat1'), NAME('wg_coat2'), NAME('wg_coat3'), NAME('wg_coat4'), NAME('wg_coat5'), NAME('wg_apron1'), NAME('wg_apron2')] },
      share: 0.66,
      m: OAK.m, w: OAK.w, c: OAK.c,     // anyone else at Whisper-Grove in a crowd id is a Reach refugee (MS 4882)
      keep: /^(p61_clerk|p146c_tr_.*)$/,
    },
    ORG: {
      m: [NAME('org_m1'), NAME('org_m2'), NAME('org_m3')],
      w: [NAME('org_w1'), NAME('org_w2'), NAME('org_w3')],
      c: [NAME('org_m2')],
    },
  };
  // the kind of person a crowd picture shows
  const KIND = {};
  for (const n of ['townsman', 'p60_man_a', 'p60_man_b', 'p60_man_c', 'p60_man_drab', 'p60_man_drab2', 'p150_farmer', 'p150_drover', 'p150_picker', 'p150_ladder', 'p16f_dockman', 'p16f_cutter', 'p17c_hand']) KIND[n] = 'm';
  for (const n of ['townswoman', 'p60_wom_a', 'p60_wom_b', 'p60_wom_c', 'p150_farmwife', 'p150_farmgirl', 'p16f_dockwoman', 'p16f_rafter']) KIND[n] = 'w';
  KIND.p17c_child = 'c';
  for (const n of ['hollow', 'p62_hollow_a', 'p62_hollow_b', 'p62_hollow_c']) KIND[n] = 'h';
  for (let i = 1; i <= 8; i++) KIND['p148_t' + i] = 'a';
  for (const n of ['p148_pail', 'p148_loaf', 'p148_slate', 'p148_crate', 'p148_rammer', 'p100_tr_a', 'p100_tr_b', 'p100_tr_c', 'p100_tr_d']) KIND[n] = 'a';
  for (const k of Object.keys(L)) KIND[NAME(k)] = L[k].kid ? 'c' : (L[k].pallor ? 'h' : L[k].base === 'M' ? 'm' : 'w');
  // anonymous crowd ids only: never a person with a name and a face
  const CROWD_ID = /^(townsman|townswoman|hollow|p60_(?!q_bettis$).+|p148_(trooper|gunner|sentry|watcher)|p150_(combe|drover|child|carer)|p152_.+|p155_.+|p156_(refugee|child|dye|hollow)|p157_.+|p159_(petitioner|patient|hand)|p160_.+|p161_.+|p162_.+|p31_(sweeper|jugs|shutters))$/;
  const RIFT = new Set(['NW', 'RZ']);

  // ---------------------------------------------------------------- painting a look
  const hexRGB = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const clamp8 = (v) => (v < 0 ? 0 : v > 255 ? 255 : v | 0);
  const lumV = (v) => 0.3 * (v & 255) + 0.59 * ((v >>> 8) & 255) + 0.11 * ((v >>> 16) & 255);
  const pack = (a, r, g, b) => ((a << 24) | (clamp8(b) << 16) | (clamp8(g) << 8) | clamp8(r)) >>> 0;
  function hsl(v) {
    const r = (v & 255) / 255, g = ((v >>> 8) & 255) / 255, b = ((v >>> 16) & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2;
    if (mx === mn) return [0, 0, l];
    const d = mx - mn, s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
    const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, s, l];
  }
  // the zones of the two paintings, by row and column (and, on the townsman, the apron's darker leather)
  function zoneM(x, y, v) {
    if (y < 13) return 'cap';
    if (y < 26) return null;
    if (y >= 140) return 'boots';
    if (y >= 116) return 'legs';
    const half = y < 30 ? 0 : y < 40 ? 7 : y < 62 ? 16 : y < 92 ? 18 : 21;
    if (Math.abs(x + 0.5 - 30) <= half && lumV(v) < 107) return 'apron';
    return 'shirt';
  }
  function zoneW(x, y) {
    if (y < 30) return 'scarf';
    if (y >= 146) return 'shoes';
    if (y < 66) return 'bodice';
    if (y <= 136 && x >= 9 && x <= 34) return 'apron';
    return 'skirt';
  }
  const BASES = { M: { src: 'townsman', zone: zoneM, cx: 30 }, W: { src: 'townswoman', zone: zoneW, cx: 24.5 } };
  const means = {};
  function zoneMeans(B, sp) {
    if (means[B.src] && means[B.src].data === sp.data) return means[B.src].m;
    const s = {}, n = {};
    for (let y = 0; y < sp.h; y++) for (let x = 0; x < sp.w; x++) { const v = sp.data[y * sp.w + x]; if ((v >>> 24) < 8) continue; const z = B.zone(x, y, v); if (!z) continue; s[z] = (s[z] || 0) + lumV(v); n[z] = (n[z] || 0) + 1; }
    const m = {}; for (const z in s) m[z] = s[z] / n[z];
    means[B.src] = { data: sp.data, m }; return m;
  }
  // a colour in the painting's own light: the target times the pixel's brightness against its zone's mean
  function shade(v, col, mean, sheen) {
    const k = Math.pow(Math.max(0.05, lumV(v) / Math.max(8, mean)), 0.9);
    const [r, g, b] = col; let R = r * k, Gc = g * k, Bc = b * k;
    if (sheen && k > 1.18) { const s = (k - 1.18) * 120; R += s; Gc += s; Bc += s; }   // tar and oilcloth catch the light
    return pack(v >>> 24, R, Gc, Bc);
  }
  function paintLook(key) {
    const name = NAME(key);
    if (typeof Engine === 'undefined' || !Engine.sprites || !Engine.addSprite) return false;
    if (Engine.sprites[name]) return true;
    const o = L[key], B = BASES[o.base], sp = Engine.sprites[B.src];
    if (!sp || !(sp.data instanceof Uint32Array)) return false;
    const w = sp.w, h = sp.h, src = sp.data, d = new Uint32Array(src), M = zoneMeans(B, sp);
    const C = {}; for (const k of ['cap', 'shirt', 'apron', 'legs', 'boots', 'scarf', 'bodice', 'skirt', 'shoes']) if (o[k]) C[k] = hexRGB(o[k]);
    const stripe = o.stripe && [hexRGB(o.stripe[0]), o.stripe[1], o.stripe[2]], bstripe = o.bstripe && [hexRGB(o.bstripe[0]), o.bstripe[1], o.bstripe[2]];
    const sash = o.sash && [hexRGB(o.sash[0]), o.sash[1]], shawl = o.shawl && [hexRGB(o.shawl[0]), o.shawl[1]];
    const vneck = o.vneck && hexRGB(o.vneck), collar = o.collar && hexRGB(o.collar);
    const isJar = (x, y, v) => o.base === 'W' && x >= 31 && y >= 34 && y <= 72 && (() => { const [hu, sa, li] = hsl(v); return hu >= 8 && hu <= 42 && sa > 0.22 && li > 0.12 && li < 0.75; })();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x, v = src[i]; if ((v >>> 24) < 8) continue;
      let z = B.zone(x, y, v); if (!z) continue;
      if (isJar(x, y, v)) continue;                           // the townswoman's clay jar keeps its clay
      const mean = M[z]; let col = C[z];
      if (z === 'apron' && o.split && y >= o.split) { col = C.legs; }
      if (stripe && (z === 'shirt' || (z === 'apron' && !(o.split && y >= o.split))) && y >= 28 && ((y - 28) % stripe[1]) < stripe[2]) col = stripe[0];
      if (bstripe && z === 'bodice' && y >= 34 && ((y - 34) % bstripe[1]) < bstripe[2]) col = bstripe[0];
      if (sash && (z === 'shirt' || z === 'apron') && y >= sash[1] && y < sash[1] + 6 && Math.abs(x + 0.5 - B.cx) < 19) col = sash[0];
      if (shawl && z === 'bodice' && y < shawl[1] - Math.abs(x + 0.5 - B.cx) * 0.62) col = shawl[0];
      if (vneck && (z === 'shirt' || z === 'apron') && y >= 26 && y < 44 && Math.abs(x + 0.5 - B.cx) < (44 - y) * 0.42) col = vneck;
      if (collar && z === 'bodice' && y < 36 && Math.abs(x + 0.5 - B.cx) < 7) col = collar;
      if (!col) continue;
      let out = shade(v, col, mean, o.sheen);
      if (o.fleece && z === 'apron' && !(o.split && y >= o.split) && hash(x, y, 182) < 0.22) out = shade(v, [188, 180, 162], mean, false);   // the sheepskin's curl
      if (o.grime) {
        const g = o.grime, l = lumV(out), hem = (z === 'skirt' || z === 'legs' || z === 'apron') && y > (o.base === 'M' ? 104 : 126) ? 0.78 : 1;
        out = pack(out >>> 24, ((out & 255) * (1 - g) + l * g + 6) * hem, (((out >>> 8) & 255) * (1 - g) + l * g) * hem, (((out >>> 16) & 255) * (1 - g) + l * g + 14) * hem);
      }
      d[i] = out;
    }
    // the face, the hair and the hands: back from the painting (FACES124's mask of it)
    try {
      const mk = typeof FACES124 !== 'undefined' && FACES124.maskOf ? FACES124.maskOf(sp) : null;
      if (mk && mk.wt) for (let i = 0; i < d.length; i++) { const k = mk.wt[i]; if (!(k > 0) || !(d[i] >>> 24)) continue; const p = d[i], q = src[i]; const mix = (sh) => Math.round(((p >>> sh) & 255) * (1 - k) + ((q >>> sh) & 255) * Math.min(1, k)); d[i] = ((p & 0xff000000) | (mix(16) << 16) | (mix(8) << 8) | mix(0)) >>> 0; }
      if (o.pallor && mk && mk.wt) for (let i = 0; i < d.length; i++) { if (!(mk.wt[i] > 0.5) || !(d[i] >>> 24)) continue; const l = lumV(d[i]); d[i] = pack(d[i] >>> 24, l * 0.8 + 44, l * 0.8 + 42, l * 0.8 + 54); }
    } catch (e) { warnOnce('skin', e); }
    // things drawn over the painting: a neckerchief, a felt hat, buttons, earrings, bare feet
    const put = (x, y, rgb, k) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = y * w + x; const a = d[i] >>> 24; const kk = k == null ? 1 : k; d[i] = pack(a || 255, rgb[0] * kk, rgb[1] * kk, rgb[2] * kk); };
    if (o.kerchief) { const c = hexRGB(o.kerchief); for (let y = 25; y < 30; y++) for (let x = 24; x <= 36; x++) if (Math.abs(x - 30) <= 6 - (y - 25) * 0.8 && (src[y * w + x] >>> 24)) put(x, y, c, 0.85 + ((x + y) & 1) * 0.15); }
    if (o.hat && o.base === 'M') {
      const c = hexRGB(o.hat);
      for (let y = 0; y < 10; y++) for (let x = 22; x <= 38; x++) put(x, y, c, (x < 25 ? 0.72 : x > 35 ? 0.82 : 1) * (y < 2 ? 1.12 : 1));
      for (let x = 22; x <= 38; x++) put(x, 8, c, 0.6);            // the band
      for (let y = 10; y < 13; y++) for (let x = 15; x <= 45; x++) put(x, y, c, y === 10 ? 1.1 : y === 12 ? 0.62 : 0.85);
    }
    if (o.buttons) { const c = hexRGB(o.buttons); for (let y = 46; y < 108; y += 10) { put(31, y, c, 1.15); put(32, y, c, 0.8); put(31, y + 1, c, 0.7); } }
    if (o.ears) { const c = hexRGB(o.ears); if (o.base === 'M') { put(21, 22, c, 1.1); put(21, 23, c, 0.8); put(39, 22, c, 1.1); put(39, 23, c, 0.8); } else { put(16, 22, c, 1.1); put(16, 23, c, 0.8); } }
    if (o.bare) {
      const sk = [190, 140, 104], z0 = o.base === 'M' ? 140 : 146;
      for (let y = z0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x, v = src[i]; if ((v >>> 24) < 8) continue; d[i] = shade(v, sk, 70, false); }
    }
    Engine.addSprite(name, Object.assign({}, sp, { data: d }));
    return true;
  }

  // ---------------------------------------------------------------- the Grafters' masks (MS 945): a correction
  // hollow30's three Grafters were Rooke's own picture, unmasked. The book's Grafters wear a shell of stiffened leather over
  // the whole face, with round glass eyepieces, and a lattice of fine wire over the mouth; long white leather aprons over
  // white smocks, white gloves to the elbow. The two who are not Rooke ('g1', 'g2') wear it; Rooke ('g0') unbuckles his for
  // Lyra in the book (MS 949), so he keeps his face (js/grafters67.js).
  function paintGrafter() {
    const name = 'd182_grafter';
    if (typeof Engine === 'undefined' || !Engine.sprites || !Engine.addSprite) return false;
    if (Engine.sprites[name]) return true;
    const sp = Engine.sprites.rooke; if (!sp || !(sp.data instanceof Uint32Array)) return false;
    const w = sp.w, h = sp.h, d = new Uint32Array(sp.data);
    let mk = null; try { mk = FACES124.maskOf(sp); } catch (e) { mk = null; }
    // whiten the cloth (everything but the face and hands): white leather and white smock
    for (let i = 0; i < d.length; i++) { const v = d[i]; if ((v >>> 24) < 8) continue; const y = (i / w) | 0; if (mk && mk.wt && mk.wt[i] > 0.5 && y < (mk.neckY || 26) + 2) continue; const l = lumV(v); d[i] = pack(v >>> 24, 120 + l * 0.52, 118 + l * 0.52, 110 + l * 0.5); }
    // the mask: over the head from its top to the neck
    const top = mk ? mk.top : 0, neck = mk ? mk.neckY : 26, hx = mk ? mk.hx : w / 2, hw = mk ? mk.headW / 2 : 9;
    const put = (x, y, r, g, b) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= w || y >= h || !(d[y * w + x] >>> 24)) return; d[y * w + x] = pack(255, r, g, b); };
    const fy0 = Math.round(top + (neck - top) * 0.3), fy1 = neck;
    for (let y = fy0; y < fy1; y++) for (let x = Math.floor(hx - hw); x <= Math.ceil(hx + hw); x++) { const t = (x - hx) / hw; const sh = 1 - Math.abs(t) * 0.35; put(x, y, 196 * sh, 182 * sh, 150 * sh); }
    const ey = Math.round(fy0 + (fy1 - fy0) * 0.32), ex = Math.max(3, Math.round(hw * 0.45));
    for (const sx of [-1, 1]) { const cx = Math.round(hx + sx * ex); for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) { const r2 = dx * dx + dy * dy; if (r2 > 5) continue; if (r2 >= 4) put(cx + dx, ey + dy, 70, 60, 44); else put(cx + dx, ey + dy, 52, 88, 74); } put(cx - 1, ey - 1, 190, 230, 210); }
    const my = Math.round(fy0 + (fy1 - fy0) * 0.68);
    for (let y = my; y < Math.min(fy1, my + 5); y++) for (let x = Math.round(hx - 4); x <= Math.round(hx + 4); x++) put(x, y, ((x + y) & 1) ? 150 : 96, ((x + y) & 1) ? 150 : 98, ((x + y) & 1) ? 152 : 104);
    Engine.addSprite(name, Object.assign({}, sp, { data: d }));
    return true;
  }

  const painted = new Set();
  function ensure(n) {
    if (!n || typeof Engine === 'undefined' || !Engine.sprites) return false;
    if (Engine.sprites[n]) return true;
    if (painted.has(n)) return false;
    painted.add(n);
    if (n === 'd182_grafter') return paintGrafter();
    if (n.startsWith('d182_') && L[n.slice(5)]) { try { return paintLook(n.slice(5)); } catch (e) { warnOnce('paint ' + n, e); return false; } }
    return false;
  }
  function paintAll() { let n = 0; for (const k of Object.keys(L)) if (ensure(NAME(k))) n++; if (ensure('d182_grafter')) n++; return n; }

  // ---------------------------------------------------------------- choosing a look
  const pickFrom = (list, u) => { const ok = list.filter((n) => ensure(n) || (typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites[n])); return ok.length ? ok[Math.floor(u * ok.length) % ok.length] : null; };
  // the region whose clothes this person wears: their home (LIFE155's travellers), the refugees' Oakhaven, or where they are
  function regionFor(mapId, id, e) {
    if (e && e._p155 && typeof LIFE155 !== 'undefined' && Array.isArray(LIFE155.J)) { const jk = String(e._p155).split(':')[0], j = LIFE155.J.find((jj) => jj.key === jk); if (j) return regionOf(j.home); }
    if (/^p60_q_|^p156_(refugee|child|dye)$/.test(String(id || ''))) return 'OAK';
    return regionOf(mapId);
  }
  // the look for a crowd figure: old look (picture), key (a fixed number for this person), id (their kind)
  function choose(R, old, key, id) {
    const P = POOL[R]; if (!P) return old;
    let kind = KIND[old]; if (!kind) return old;
    if (kind === 'a') kind = hash(key, 7, 182) < 0.3 ? 'w' : 'm';     // the Watch's men and women
    if (kind === 'h' && !P.h) return old;
    const list = P[kind]; if (!list) return old;
    if (list.includes(old) || (P.keep && P.keep.test(old))) {
      const fresh = P.fresh && P.fresh[kind];
      if (!fresh || hash(key, 11, 182) >= (P.share || 0)) return old;
      return pickFrom(fresh, hash(key, 13, 182)) || old;
    }
    if (P.hints && id && kind !== 'c') for (const [rx, to] of P.hints) if (rx.test(id)) { const t = Array.isArray(to) ? pickFrom(to, hash(key, 17, 182)) : (ensure(to) ? to : null); if (t && KIND[t] === kind) return t; }
    return pickFrom(list, hash(key, 19, 182)) || old;
  }
  function lookFor(mapId, old, key, id) {
    try {
      if (!on() || !old) return old;
      if (id != null && !CROWD_ID.test(String(id))) return old;
      const R = regionFor(mapId, id, null); if (!R || RIFT.has(R)) return old;
      return choose(R, old, typeof key === 'number' ? Math.floor(key * 1e6) ^ strHash(id) : strHash(String(key)), id);
    } catch (e) { warnOnce('lookFor', e); return old; }
  }
  // PEOPLE148's kit: a pair or walkers given no look were the Watch's troopers everywhere. Outside the Rift they are the
  // region's crowd instead.
  function kitLook(m, s, k) {
    try {
      if (!on() || !m) return s;
      const R = regionOf(m.id); if (!R || RIFT.has(R) || !POOL[R]) return s;
      return choose(R, s, (k | 0) * 7919 ^ strHash(m.id), null);
    } catch (e) { warnOnce('kitLook', e); return s; }
  }

  // ---------------------------------------------------------------- who a person is (Phase 191)
  // A person's look follows a stable identity: never their place in the map's list (other modules' people shift it),
  // never where they were spawned (a walker's round is wherever the clock and the crowd let it start), never the clock.
  //   - a name their module gives them: the Organum's (e._p179), the festivals' crew and trappers (e._p12f), the Chapel's
  //     congregation (e._p15s), the Willow Walks' and the Cordon's Hollows (e.p146, e.p146c);
  //   - LIFE155's travellers: their journey and their place in its party (the same clothes on every map of the road);
  //   - people148's kit: their id, their talk set, and their creation ordinal among the module's people of that id and set;
  //   - anyone else: their own id, and for a second or third person of the same id in the same place, their ordinal
  //     among the people of that id, the map's own people (saved with the map) counted apart from the passing ones.
  const OWN_NAME = ['_p12f', '_p15s', 'p146', 'p146c'];
  function ordinal(m, e, own) {
    const a = m && Array.isArray(m.entities) ? m.entities : null; if (!a) return 0;
    let n = 0;
    for (let i = 0; i < a.length; i++) { const o = a[i]; if (o === e) return n; if (o && o.kind === 'npc' && o.id === e.id && !o.transient === own && !named(o)) n++; }
    return n;
  }
  // a kit person's place among the module's people of the same id and talk set (the kit's own count, k, also counts
  // whoever was made before them in the kit, and a spot that was blocked at one hour shifts it: Port Cantabile's seller
  // of glass shot is the kit's sixth at one hour and its seventh at another)
  function kitOrdinal(m, e) {
    const a = m && Array.isArray(m.entities) ? m.entities : null; if (!a) return 0;
    const k = e._p148.k | 0, set = e._p148.set; let n = 0;
    for (let i = 0; i < a.length; i++) { const o = a[i]; if (o && o !== e && o.kind === 'npc' && o.id === e.id && o._p148 && o._p148.set === set && !o._p155 && (o._p148.k | 0) < k) n++; }
    return n;
  }
  const named = (e) => (typeof e._p179 === 'string') || (e._p155 && e._p148) || (e._p148 && e._p148.k != null) || OWN_NAME.some((t) => e[t] != null && e[t] !== false);
  function identity(e, m) {
    if (!e || e.kind !== 'npc') return null;
    if (e._d191 !== undefined) return e._d191;
    let k;
    if (typeof e._p179 === 'string') k = 'p179:' + e._p179;
    else if (e._p155 && e._p148) k = 'p155:' + String(e._p155).split(':')[0] + ':' + ((e._p148.k | 0) - (e._p148.g | 0)) + ':' + (e.id || '');
    else if (e._p148 && e._p148.k != null) k = 'kit:' + (e.id || '') + ':' + (e._p148.set || '') + '#' + kitOrdinal(m, e);
    else { const t = OWN_NAME.find((x) => e[x] != null && e[x] !== false); if (t) k = t.replace(/^_/, '') + ':' + e[t] + ':' + (e.id || ''); }
    if (k === undefined) { const own = !e.transient, n = ordinal(m, e, own); k = (own ? 'own:' : '') + (e.id || '') + (n || own ? '#' + n : ''); }
    return (e._d191 = k);
  }
  // the number the look is drawn with (a passing person alone of their id keeps the number their id gave before)
  const keyOf = (e, m) => strHash(identity(e, m));
  // The people with their own name whose clothes were the same at every load before Phase 191: they keep them (the owner,
  // 12 Dec: "keep everyone with a stable id in the clothes they wear now"). Measured against main at 11:00 and 19:45 at
  // the Reach stage and at 11:00 in the Third Part, every place: of the people with a name of their own, these seven were
  // the only ones the new key re-dressed; and the festivals' and the Chapel's people, by their scenes. A look named here
  // that is the person's own picture means: not re-dressed.
  const KEPT = {
    'cantabile_harbour|kit:p157_sheet:p157sheet#0': NAME('cant_boat'),     // the man with the broadsheet on the Lantern Yard
    'p31_bellyard|own:p31_sweeper#0': NAME('wg_coat5'), 'p31_bellyard|own:p31_jugs#0': NAME('wg_coat2'), 'p31_bellyard|own:p31_shutters#0': 'hollow',   // Bell Yard
    'p146_willows|p146:door:hollow': NAME('wg_coat3'), 'p146_willows|p146:basket:hollow': NAME('wg_apron1'),   // the Plaza's doorway, the woman with the basket
    'p146_cordon|p146c:pole:hollow': NAME('wg_apron2'),                      // the Hollow at the Cordon's pole
    // the Last Sheaf's crew in the north field and the Eel-Run's trappers (js/festivals12.js), the Chapel's congregation
    // (js/synod15.js): measured on main on two pages with different histories, the same both times
    'oakhaven|p12f:crew0:townsman': NAME('oak_carter'), 'oakhaven|p12f:crew1:townswoman': 'townswoman', 'oakhaven|p12f:crew2:townsman': 'townsman', 'oakhaven|p12f:crew3:townswoman': NAME('oak_dyer'),
    'oakhaven|p12f:trapper0:townsman': 'townsman', 'oakhaven|p12f:trapper1:townswoman': 'townswoman', 'oakhaven|p12f:trapper2:townsman': 'townsman',
    'chapel|p15s:cong0:townsman': 'townsman', 'chapel|p15s:cong1:townswoman': 'townswoman', 'chapel|p15s:cong2:townsman': NAME('oak_old'), 'chapel|p15s:cong3:townswoman': NAME('oak_shawl2'), 'chapel|p15s:cong4:townsman': 'townsman', 'chapel|p15s:cong5:townswoman': 'townswoman',
  };

  // ---------------------------------------------------------------- the pass over a place's people
  const SEATED = /^(.*)_l160s([01])$/;
  function dressOne(e, m) {
    const mapId = m && m.id;
    if (!e || e._d182 !== undefined) return;
    e._d182 = 0;                                        // looked at: nothing to change
    if (e._l160p || e._s176spr != null || !e.sprite) return;
    // the Grafters (hollow30's 'g1' and 'g2')
    if ((e._p30 === 'g1' || e._p30 === 'g2') && e.sprite === 'rooke') { if (ensure('d182_grafter')) e._d182 = { from: 'rooke', to: 'd182_grafter' }; return; }
    // the Organum's travellers and its chapel's people (organum179 deco walkers, Oakhaven's townsfolk by default)
    if (e._p179 && typeof e._p179 === 'string') {
      const sm = SEATED.exec(e.sprite), base = sm ? sm[1] : e.sprite;
      if (base !== 'townsman' && base !== 'townswoman') return;
      const to = choose('ORG', base, strHash(e._p179), null); if (!to || to === base) return;
      const t2 = sm && typeof LIVED160 !== 'undefined' && LIVED160.seatedSprite ? LIVED160.seatedSprite(to, sm[2] === '1') : to;
      e._d182 = { from: e.sprite, to: t2 }; return;
    }
    if (e.kind !== 'npc' || !CROWD_ID.test(String(e.id || ''))) return;
    const R = regionFor(mapId, e.id, e); if (!R || RIFT.has(R)) return;
    const kept = KEPT[mapId + '|' + identity(e, m)];
    if (kept !== undefined) { if (kept !== e.sprite && KIND[kept] && KIND[kept] === KIND[e.sprite] && ensure(kept)) e._d182 = { from: e.sprite, to: kept }; return; }
    const to = choose(R, e.sprite, keyOf(e, m), e.id);
    if (to && to !== e.sprite) e._d182 = { from: e.sprite, to };
  }
  function apply(m, all) {
    if (!m || !Array.isArray(m.entities)) return 0;
    const v = on(); let n = 0;
    for (let i = 0; i < m.entities.length; i++) {
      const e = m.entities[i]; if (!e) continue;
      if (e._d182 === undefined) { if (!v) continue; dressOne(e, m); }
      else if (!all) continue;
      const d = e._d182; if (!d) continue;
      const want = v ? d.to : d.from;
      if (e.sprite === d.from || e.sprite === d.to) { if (e.sprite !== want) { e.sprite = want; n++; } }
    }
    return n;
  }
  // the pass after each step (the optimisation of 12 Dec 2026). apply(m, false) walked every entity every step to find the
  // few never looked at (Wethercombe's 2,269, 40 ms of the step on the slowed machine); nearly every step changes nothing in
  // the list. Now: a step that left the list as it was (the same place, the same list, its length, its last entity and its
  // baseCount) looks at nothing; one that only added people at the end looks at those, in the old walk's
  // order; anything else walks the whole list, as before. A whole walk every NET-th step is the safety net for the one way
  // past this: someone put in the middle of the list in the same step as someone else is taken out before its end (no
  // module that makes people does that; 15 steps at most, test/opt12dec). Same answers: the same dressOne, at the same
  // moment (since Phase 191 a person's look no longer depends on their index at all).
  const NET = 15;
  const W = { m: null, a: null, n: 0, tail: undefined, base: undefined, k: 0 };
  const stats = { quiet: 0, tail: 0, full: 0 };
  function stepPass(m) {
    if (!m || !Array.isArray(m.entities)) { W.m = null; return 0; }
    const a = m.entities, n = a.length; let r = 0;
    if (++W.k >= NET || m !== W.m || a !== W.a || m.baseCount !== W.base || n < W.n || (W.n && a[W.n - 1] !== W.tail)) { W.k = 0; stats.full++; r = apply(m, false); }
    else if (n === W.n) stats.quiet++;
    else {
      stats.tail++;
      for (let i = W.n; i < a.length; i++) {       // (as apply: new people, the switch on)
        const e = a[i]; if (!e || e._d182 !== undefined) continue;
        dressOne(e, m);
        const d = e._d182; if (!d) continue;
        if (e.sprite === d.from || e.sprite === d.to) { if (e.sprite !== d.to) { e.sprite = d.to; r++; } }
      }
    }
    W.m = m; W.a = a; W.n = a.length; W.tail = a[a.length - 1]; W.base = m.baseCount;
    return r;
  }
  // every place, after the switch changes (the people of other places keep their mark and are set right here)
  function sync() {
    if (!hasG() || !G.maps) return;
    for (const id in G.maps) { const m = G.maps[id]; if (m) apply(m, true); }
    try { if (typeof LIVED160 !== 'undefined' && LIVED160.refresh) LIVED160.refresh(); } catch (e) { warnOnce('refresh', e); }
  }
  // was this person, before the switch dressed them, the given picture? (the touches' "he"/"she"; look10's Hollows)
  const was = (e, s) => !!(e && (e.sprite === s || (e._d182 && e._d182.from === s)));

  // ---------------------------------------------------------------- the seams
  function wire() {
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { if (hasG() && G.map) apply(G.map, true); } catch (e) { warnOnce('load', e); } return r; };
    }
    if (typeof update === 'function') {
      const _u = update;
      // (12 Dec 2026: API.stepPass, not apply(G.map, false) every step; test/opt12dec puts the old pass in its place)
      update = function () { const r = _u.apply(this, arguments); try { if (hasG() && G.map && on()) API.stepPass(G.map); else W.m = null; } catch (e) { W.m = null; warnOnce('update', e); } return r; };
    }
    if (typeof GFX !== 'undefined' && GFX.onChange) {
      let last = on();
      GFX.onChange(() => { const v = on(); if (v === last) return; last = v; try { sync(); } catch (e) { warnOnce('change', e); } });
    }
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('gfx-dress182')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.opt + ' '));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optSub; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'gfx-dress182'; b.type = 'button'; b.setAttribute('aria-label', TX.opt);
            const show = () => { b.textContent = on() ? 'On' : 'Off'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
            b.onclick = () => { GFX[FLAG] = !on(); if (typeof PRESETS !== 'undefined' && PRESETS.current) GFX.preset = PRESETS.current(); if (typeof GFX.changed === 'function') GFX.changed(); sync(); show(); };
            show(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
  }
  const API = { TX, TEXTS, FLAG, on, L, POOL, KIND, REGIONS, CROWD_ID, NAME, regionOf, regionFor, lookFor, kitLook, choose, identity, KEPT, apply, stepPass, stats, NET, sync, ensure, paintAll, paintLook, paintGrafter, was };
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return API;
})();
if (typeof module !== 'undefined' && module.exports) module.exports = DRESS182;
