// ============================================================
//  redoubt114 — Phase 114c: Redoubt Zero, and the Null-Amalgam survived (4 Dec 2026)
//
//  Design: story/Game Layer/Phase 114 - Redoubt Zero, the Edge and the dawn Refusal (lore brief and design).md, section 3.
//  Rulings: 23 Nov (the Null-Amalgam walks the Maw's lip in Harvestmonth 419, as Vol I and II have it; it is SURVIVED,
//  not beaten and not simply passed; the sleeper under the Shelf is another thing and is never shown).
//
//  CANON. "He had drunk in the taverns of Redoubt Zero, where the dead don't rot." (Book One, 1367, Vane.) "Whisper-Grove
//  to the garrison at Redoubt Zero. Thirteen hundred-odd crates' worth, and I signed for every one" (Book One, 3888): a
//  garrison supplied by air, with crates of cores ("four hundred murmuring people stacked in straw", 3882). "Forward
//  position. Closest permanent structure to the Maw. Ninety-day rotations, strictly enforced." (Vol II, 418; "Vaelen
//  stayed longer" is struck by Vol III, 20.) "Redoubt Zero guards the southern lip" (Series Bible, 229). The Maw: looking
//  at it is "forgetting that you were looking" (Vol II, 406). The Lip: "It simply stops being ground, gradually, at a rate
//  correlated with how long you look at it." (Vol II, 539) The Null-Amalgam: "Nine and a half tonnes of absence wearing
//  the geometry of things it has eaten: tiles, cannon, and two hundred and six Null-Watch personnel. It eats the floor's
//  agreement to exist. White-noise bursts strip Signatures within forty meters." (Vol II, 545) "It is the Maw's immune
//  response" (Vol I, 533). "Every legionnaire wears lead." (Series Bible, 229) Rota numbers in service; names come back at
//  discharge (Vol II, 423). The Discharge: the General's hand flat on the chest, the name, the place, the service, the
//  word Discharged, and the whole garrison stops talking, one breath, two, three (Vol VI, iron-cant). "The Watch does not
//  bury." (Vol VI) Silence breach: "sound the alarm immediately, do not check" (Vol II, 440). Within thirty yards of the
//  Maw's lip the Dawning glass goes silent (Vol III (b), 44; Vol VI, 141).
//  NO BOOK places a causeway or a rotation road (Phase 113 recheck, item 9): none is built. The Redoubt is reached the way
//  the book's crates reached it, by air.
//
//  THE PLACE [PROPOSED where not above]. p114_redoubt: a tongue of land on the Maw's southern lip, the not-colour round it.
//  South, the mooring-mast and the garrison's yard: lead-roofed blocks, two taverns (the Tally and the Lead Cup, inside
//  p114_taverns), the rotation board, the crate store. North, the Redoubt: a squat round tower of obsidian and lead, its
//  guard-room (p114_guard) under it, its top reached by an outside stair. Beyond it the apron, a tongue of black tiles out
//  toward the Maw, with lead mantlets where its guns stood before they were eaten. Standing Order Nine on the apron.
//  THE LOOK: face the Maw from the top long enough and you forget that you were looking; minutes are gone, and so are
//  tiles where you looked. THE KEEPER, survived: the look brings the Maw's immune response. The alarm is sounded and not
//  checked; the guard-room door is barred with you outside. It comes up over the lip onto the apron and walks: tiles stop
//  being there around it; every few seconds a burst of white noise strips what it can see within forty metres (twenty-
//  seven cells), unless lead or stone stands between. Live through it until it goes back over the lip. Then the door is
//  unbarred. A rota-patch lies where it went over: One-Ninety-One. Take it to General Ward and she gives it the Discharge;
//  or keep it.
//  Flags (small ints, read safely): p114z_k (survived), p114z_door (the guard-room door open: 1), p114z_patch (1 lying, 2
//  carried, 3 discharged), p114z_seen (bits: lines said once). Nothing is decided by chance.
// ============================================================
'use strict';

const REDOUBT114 = (function () {
  const PI = Math.PI;
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; if (typeof console !== 'undefined') console.warn('redoubt114: ' + k, e); } };
  const TX = {
    name: S('Redoubt Zero'), nameTav: S('Redoubt Zero: the taverns'), nameGuard: S('Redoubt Zero: the guard-room'),
    // the Kestrel
    fly: S('Fly to Redoubt Zero, on the Maw\'s southern lip.'),
    arrive: S('South and east of the Watch the grey goes on, and then it stops going on: a tongue of land runs out into the not-colour, and at the end of it, the closest built thing in the world to the Maw, a squat round tower of black glass and lead. Below it a yard of low lead roofs, and a mooring-mast, and men in grey coats who look up at the ship and do not stop talking.'),
    down: S('You come down the mast-ladder into the yard. A sergeant with a chalk in his fingers looks you over, writes something on the board behind him, and goes back to counting.'),
    toLabel: S('the mooring-mast, Redoubt Zero'),
    ladder: S('The Kestrel\'s ladder, at the Redoubt\'s mooring-mast. Climb aboard'),
    mast: S('The Redoubt\'s mooring-mast. The crates come down it, and the men come and go by it, ninety days apart.'),
    // the yard
    board: S('The rotation board. Every man at the Redoubt has a row, and every row has ninety chalk boxes, and the boxes are crossed off one a day. Nobody\'s row runs over. At the bottom, in an older chalk: STRICTLY.'),
    barrack: S('A barrack under a lead roof. Somebody inside is talking about the weather in Greystairs.'),
    tally: S('The Tally'), lead: S('The Lead Cup'),
    tallySign: S('A tavern under a lead roof. Over the door, painted on a plank: THE TALLY.'),
    leadSign: S('A tavern under a lead roof. Over the door, painted on a plank: THE LEAD CUP.'),
    store: S('The crate store: three walls and a lead roof, and pine crates stacked in straw, stencilled with a grove and a number. They are talking, low, among themselves. Nobody here looks at them.'),
    crateGlass: S('Through your arm, faintly: voices. A great many, packed close, murmuring, none of them to you.'),
    gate: S('The Redoubt\'s south gate, shut and barred. The road beyond it is not yours today.'),
    palisade: S('A palisade of lead sheet on oak posts, on the landward side.'),
    // the Redoubt
    towerDoor: S('The guard-room door, in the foot of the Redoubt'),
    barred: S('The guard-room door is barred from inside. You can hear them in there, talking, all at once, louder than they need to. Nobody opens it. Nobody checks.'),
    out: S('Out to the yard'),
    stair: S('The outside stair, up to the Redoubt\'s top.'),
    top: S('The top of the Redoubt: a round of lead floor inside a low parapet. North, past the apron, the not-colour. You should not look at it for long. Everyone here says so.'),
    lookGo: S('You look at the Maw.'),
    lookBack: S('You are looking at your own hands. The light has moved. You do not remember the minutes between, and you do not remember looking away.'),
    lookTiles: S('Out on the apron, where you were looking, there are fewer tiles than there were.'),
    lookAgain: S('You look at the Maw, and then at your hands, and some time has gone.'),
    // the apron
    apron: S('The apron: black tiles laid on the rock, out toward the edge. Some are cracked. Some are not there, and the gaps are not holes; they are just not there.'),
    mantlet: S('A lead mantlet, the height of a man, the shield of a gun. The gun is not behind it. Nobody here says what happened to the guns.'),
    edge: S('The lip. You find you are looking at your feet.'),
    glass: S('Your arm has stopped. Nothing in it. Nothing in the bone. You had forgotten what your own blood sounds like.'),
    // the keeper
    bell: S('Below you the alarm bell goes, hard and flat, and keeps going. Somebody is shouting the standing order: sound it, do not check. The guard-room door slams, and a bar drops across it. You are on the outside of it.'),
    rise: S('Something comes up over the edge of the world onto the apron. It is the size of a cart and a half and it is made of things: black tiles, a brass gun-mouth, grey coats with numbers on, all of it heaped and moving, and round all of it a not-colour you cannot look at. Where it puts its weight, the tiles stop being there.'),
    burstWarn: S('The air round it begins to hiss.'),
    burstHit: S('A roar of white noise goes through you, and something goes with it: a word you knew, the colour of a door, somebody\'s name.'),
    burstCover: S('The white noise breaks on the lead in front of you.'),
    fell: S('The floor under you stops agreeing to be there.'),
    burst: S('The white noise takes the last of what you were.'),
    sink: S('It turns, the way a tide turns, and goes back over the lip, and the hissing goes with it. The tiles it took do not come back.'),
    unbar: S('The bar comes up off the guard-room door. A trooper looks out, and at you, and at the apron. "You were outside," he says. "We don\'t look first. That\'s the order." He does not say sorry. He does not stop talking either.'),
    patchFound: S('On the last tiles before the lip, where it went over, something grey lies flat: a square of coat-wool with a number stitched on it.'),
    relaid: S('The apron has been relaid. They keep a store of tiles for it.'),
    // the patch
    patchItem: S('A rota-patch: One-Ninety-One'),
    patchDesc: S('A square of grey coat-wool, cut from a trooper\'s breast, with ONE-NINETY-ONE stitched on it in black thread. No name. Names come back at discharge.'),
    tPatch: S('The rota-patch'),
    discharge: S('General Ward takes the patch from you and lays it flat on the iron over her heart, and lays her hand flat on it, and taps. Ninety-Four says it after her, slowly: "One-Ninety-One. Jory Pell, of Greystairs. Penal legion. Five years and some, on the wall and at the Redoubt. Discharged."'),
    silence: S('And the whole Watch stops talking. One breath. Two. Three. Then somebody up on the wall says "Rootday" in a voice that cracks, and they all pick it up, and go on.'),
    // the people
    nameSerg: S('Rota-Sergeant Seventy, at the rotation board'), nameSutler: S('The sutler of the Tally'), nameClerk: S('Store-Clerk One-Twelve'),
    sergPolite: S('"Ninety days, strictly. Seventy-one, crossed. Seventy-two, crossed. Good day to you. You came on the ship; you\'ll go on the ship. Nobody stays past their row."'),
    sergNormal: S('"Seventy-one, crossed. Seventy-two, crossed. Ninety days, strictly—"'),
    sergBlunt: S('"Ninety days. Not ninety-one. Ask your question."'),
    tRotation: S('The rotation'), aRotation: S('"Ninety days, a man, and then he goes back to the wall, and somebody comes out on the ship to take his row. Strictly. A man who stays past his row starts to like it here. That is how you know. I have eleven boxes to go, and I do not like it here, and I check that every morning."'),
    tRedoubt: S('The Redoubt'), aRedoubt: S('"The closest built thing to the Maw. It guards the southern lip, which is to say we stand here and talk at it. There were guns on the apron once. The mantlets are still there."'),
    tLook: S('The top'), aLook: S('"Go up if you like. Don\'t look north for long. You\'ll forget you were looking, and you\'ll lose the time, and the apron loses tiles. And if you look long enough, something looks back. We sound the bell for that, and we don\'t check. That\'s the order."'),
    tutPolite: S('"Come in out of the grey. There\'s two of us, the Tally and the Lead Cup, because a man who\'s had a bad day in one wants the other."'),
    tutNormal: S('"Come in, sit, talk. Everybody talks in here. It\'s the law, and it\'s also the beer."'),
    tutBlunt: S('"Drink or talk. Both if you\'re staying."'),
    tTaverns: S('The taverns'), aTaverns: S('"Two taverns on a rock at the end of the world. People laugh. Then they\'ve done ninety days here and they don\'t. The skyship men drink here when they bring the crates, and say nothing about the crates, which is how you know they know."'),
    tFortyFour: S('Forty-Four'), aFortyFour: S('"He\'s been sat at that table since the spring. The Watch doesn\'t bury, and he liked that table. He doesn\'t mind and he doesn\'t go off. Nothing does, here. We talk to him like the rest. Somebody has to."'),
    clerkPolite: S('"Signed, signed, signed for. Good day. If you have come about a crate, you sign, and the skyship man signs, and nobody opens anything."'),
    clerkNormal: S('"Signed, signed, signed for—"'),
    clerkBlunt: S('"Sign or step back."'),
    tCrates: S('The crates'), aCrates: S('"Whisper-Grove, by air. They come down the mast in nets and go in the store, and then they go in the Redoubt, and I sign for them both ways. They talk. Low, all night. You get so you don\'t hear it. That is the job: not hearing it."'),
    // the taverns inside
    fortyFour: S('Forty-Four, at his table. A trooper in a lead coat, sitting very straight, a cup in front of him. He has been dead since the spring. He looks as he did.'),
    drinker: S('A trooper of the Redoubt, off the apron, talking into his cup.'),
    calendar: S('A calendar chalked on the wall: ninety boxes, most of them crossed, in a dozen hands.'),
    counter: S('The counter. Scrubbed white, and the cups upside down on it in a row.'),
    // the guard-room
    slate: S('A slate by the door, in big letters: SOUND IT. DO NOT CHECK.'),
    coats: S('A rack of lead coats, each with a rota-number on the breast.'),
    // Souls lamps
    lampYard: S('Redoubt Zero: the mooring-mast'), lampGuard: S('Redoubt Zero: the guard-room'),
    lampLabel: S('A talking-post: a lantern on an iron post with a slate under it. Unlit.'), lampLit: S('A talking-post, lit. Use it to rest.'),
  };

  // ---------------------------------------------------------------- the places
  const RZ = 'p114_redoubt', TAV = 'p114_taverns', GUARD = 'p114_guard';
  const RW = 60, RH = 72, TW = 24, TH = 11, GW = 12, GH = 9;
  const C = { x: 30.5, y: 28.5, top: 4.2, ring: 5.4, H: 5 };        // the tower: its centre, the top's radius, the ring's, the top's height
  const Z = {
    mast: [30.5, 64.0], ladder: [31.6, 62.4], arrive: [31.5, 61.0], lampYard: [35.5, 61.5], wakeYard: [35.5, 60.0],
    board: [31.5, 50.6], serg: [32.9, 51.6], store: [23, 44, 29, 48], crates: [[24.5, 45.5], [26.0, 45.4], [27.6, 45.6], [25.2, 46.9], [27.0, 47.0]], clerk: [26.2, 49.8],
    tally: [43, 40, 51, 46], leadc: [43, 50, 51, 56], tallyDoor: [43, 43], leadDoor: [43, 53],
    barracks: [[9, 40, 17, 49], [9, 53, 17, 61]], gate: [29, 69], palisade: 69,
    towerDoor: [30, 33], towerFront: [30.5, 34.6], stair: [19, 30, 20, 45], landing: [19, 28, 24, 29], gap: [[25, 28], [25, 29]],
    apron: [22, 3, 38, 21], mantlets: [[25, 8], [26, 8], [34, 8], [35, 8], [29, 13], [30, 13], [31, 13], [24, 17], [36, 17], [37, 17]],
    look: [26, 3, 34, 6], pairs: [[20.5, 52.5, 'p100_tr_a', 0], [22.0, 52.6, 'p100_tr_d', PI], [36.5, 58.5, 'p100_tr_b', PI / 2], [37.8, 58.4, 'p100_tr_c', PI / 2]],
  };
  const TQ = { tallyDoor: [5, 10], leadDoor: [18, 10], sutler: [5.5, 1.6], counter: [2, 2, 8, 2], tables: [[5.5, 5.9], [3.0, 7.5], [8.3, 7.6], [16.0, 5.0], [20.0, 6.5]],
    fortyFour: [5.5, 5.15], drinkers: [[3.0, 6.75, 'p100_tr_b'], [16.6, 5.8, 'p100_tr_a'], [19.6, 5.7, 'p100_tr_d']], calendar: [15.5, 1.2] };
  const GQ = { door: [6, 8], lamp: [6.0, 2.4], wake: [6.0, 4.0], slate: [4.2, 7.2], coats: [9.8, 2.2], troop: [[3.5, 3.5, 'p100_tr_c', 0], [9.0, 5.0, 'p100_tr_b', PI]] };
  // the keeper's numbers: forty metres is twenty-seven cells (a cell a step and a half)
  const K = { REACH: 27, BURST_EVERY: 6.5, WARN: 1.6, HIT: 0.34, SPEED: 0.85, EAT_R: 2.1, LIVE: 75, RISE: 5, SINK: 5, BELL: 3, LOOK_S: 3.0, LOOK_COS: 0.82, LOST_H: 0.25 };
  const inLand = (i, j) => (i >= 22 && i <= 38 && j >= 3 && j <= 21) || (i >= 17 && i <= 43 && j >= 20 && j <= 37) || (i >= 7 && i <= 53 && j >= 36 && j <= 68);
  const inApron = (i, j) => i >= Z.apron[0] && i <= Z.apron[2] && j >= Z.apron[1] && j <= Z.apron[3];
  const rTower = (x, y) => Math.hypot(x - C.x, y - C.y);

  // ---------------------------------------------------------------- the pictures (code only, fixed patterns; drawn when the place is first entered)
  const h2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  let drawn = false;
  function art() {
    if (drawn || typeof Engine === 'undefined' || !Engine.addSprite || typeof document === 'undefined') return; drawn = true;
    const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); fn(x, w, h); return x; };
    const add = (name, w, h, hs, fn) => { if (Engine.sprites[name]) return; const x = canvas(w, h, fn); Engine.addSprite(name, { w, h, hs, cx: 0.5, dy: 0, data: new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0)) }); };
    const tex = (name, fn) => { if (Engine.textures && Engine.textures[name]) return; const x = canvas(64, 64, fn); try { Engine.addTexture(name, new Uint32Array(x.getImageData(0, 0, 64, 64).data.buffer.slice(0))); } catch (e) { warnOnce('tex ' + name, e); } };
    const px = (x, c, i, j, w, h) => { x.fillStyle = c; x.fillRect(i, j, w || 1, h || 1); };
    if (Engine.addTexture) {
      // the apron's tiles: black glazed squares, four to a cell, the glaze catching a little grey; a few crazed
      tex('t_p114z_tile', (x) => { px(x, '#3a3c42', 0, 0, 64, 64); for (const [tx, ty] of [[1, 1], [33, 1], [1, 33], [33, 33]]) { const b = 18 + ((h2(tx, ty) * 8) | 0); px(x, `rgb(${b},${b + 1},${b + 4})`, tx, ty, 30, 30); px(x, 'rgba(150,154,170,0.22)', tx + 2, ty + 2, 24, 1); px(x, 'rgba(150,154,170,0.12)', tx + 2, ty + 3, 1, 22);
        if (h2(tx + 3, ty) > 0.5) { x.strokeStyle = 'rgba(120,124,136,0.45)'; x.lineWidth = 1; x.beginPath(); x.moveTo(tx + 5, ty + 26); x.lineTo(tx + 14, ty + 15); x.lineTo(tx + 22, ty + 18); x.lineTo(tx + 28, ty + 6); x.stroke(); } } });
      // lead sheet: dull grey, its seams dressed over, its face dented with hammer-marks
      tex('t_p114z_lead', (x) => { for (let j = 0; j < 64; j++) for (let i = 0; i < 64; i++) { const v = 92 + h2(i >> 2, j >> 2) * 10 + h2(i, j) * 4; px(x, `rgb(${v | 0},${(v + 2) | 0},${(v + 8) | 0})`, i, j); } px(x, '#5c6068', 0, 31, 64, 2); px(x, '#b0b4bc', 0, 33, 64, 1); for (let k = 0; k < 10; k++) { const cx = (h2(k, 1) * 60) | 0, cy = (h2(k, 2) * 60) | 0; px(x, 'rgba(60,62,70,0.4)', cx, cy, 3, 2); px(x, 'rgba(200,204,214,0.35)', cx, cy, 2, 1); } });
    }
    // the Null-Amalgam: a heap of what it has eaten. Black tiles, a brass gun-mouth, grey coats with numbers on, all of it
    // pressed together and moving, and round it a not-colour edge, a pale grey hatching that is not quite any colour
    add('p114z_amalgam', 176, 176, 3.4, (x) => {
      const blob = (cx, cy, rx, ry, c, rot) => { x.fillStyle = c; x.beginPath(); x.ellipse(cx, cy, rx, ry, rot || 0, 0, PI * 2); x.fill(); };
      // the mound: a heap wider at the foot, lumped where things are packed into it
      const LUMPS = [[88, 140, 80, 34], [60, 116, 40, 34], [118, 112, 44, 36], [88, 88, 44, 40], [52, 84, 22, 22], [126, 76, 26, 24], [92, 52, 28, 24], [72, 60, 18, 16]];
      const depth = (px0, py0) => Math.max(...LUMPS.map(([cx, cy, rx, ry]) => 1 - Math.hypot((px0 - cx) / rx, (py0 - cy) / ry)));
      // the not-colour round it: a thick ragged halo of white static, brightest at its edge, so the shape stands off any ground
      for (let k = 0; k < 2600; k++) { const px0 = h2(k, 41) * 176, py0 = 8 + h2(k, 42) * 168, d = depth(px0, py0); if (d > 0.02 || d < -0.42) continue; const t = 1 + d / 0.42, v = 200 + ((h2(k, 43) * 55) | 0); px(x, `rgba(${v},${v},${Math.min(255, v + 12)},${(0.25 + t * 0.7 * (0.5 + h2(k, 44) * 0.5)).toFixed(2)})`, px0 | 0, py0 | 0, 1 + ((h2(k, 45) * 2) | 0), 1); }
      for (const [cx, cy, rx, ry] of LUMPS) blob(cx, cy, rx, ry, '#141519');
      // a cold rim of light along the top of each lump
      for (const [cx, cy, rx, ry] of LUMPS) { x.strokeStyle = 'rgba(190,196,214,0.55)'; x.lineWidth = 2; x.beginPath(); x.ellipse(cx, cy, rx - 1, ry - 1, 0, PI * 1.12, PI * 1.88); x.stroke(); }
      // tiles, eaten and worn: black squares at every angle, the glaze catching hard
      for (let k = 0; k < 110; k++) { const cx = 10 + h2(k, 11) * 156, cy = 30 + h2(k, 12) * 144; if (depth(cx, cy) < 0.12) continue; x.save(); x.translate(cx, cy); x.rotate(h2(k, 13) * PI); const b = 26 + ((h2(k, 14) * 20) | 0); px(x, '#06060a', -7, -7, 14, 14); px(x, `rgb(${b},${b + 2},${b + 8})`, -6, -6, 12, 12); px(x, 'rgba(220,226,244,0.85)', -5, -5, 10, 1); px(x, 'rgba(220,226,244,0.5)', -5, -4, 1, 8); px(x, 'rgba(120,126,150,0.6)', 1, 1, 4, 1); x.restore(); }
      // grey coats with their numbers, sleeves hanging, folded in among the tiles: paler, so they read
      for (const [cx, cy, rot] of [[54, 118, -0.3], [100, 136, 0.15], [128, 104, 0.45], [78, 82, -0.6], [112, 64, 0.2], [64, 146, 0.4]]) { x.save(); x.translate(cx, cy); x.rotate(rot); x.fillStyle = '#868a95'; x.beginPath(); x.moveTo(-10, -12); x.lineTo(10, -12); x.lineTo(13, 14); x.lineTo(-13, 14); x.closePath(); x.fill(); px(x, '#6c707a', -16, -10, 6, 18); px(x, '#6c707a', 10, -10, 6, 18); px(x, '#b4b8c2', -10, -12, 20, 2); px(x, '#5a5e68', -1, -10, 2, 24); px(x, '#ece8d8', -6, -7, 12, 6); px(x, '#1a1612', -5, -6, 2, 4); px(x, '#1a1612', -2, -6, 2, 4); px(x, '#1a1612', 2, -6, 2, 4); for (const [lx, ly] of [[-9, 0], [3, 0], [-9, 7], [3, 7]]) { px(x, '#9ea2ac', lx, ly, 6, 5); px(x, '#c4c8d0', lx, ly, 6, 1); px(x, '#3e4048', lx, ly + 4, 6, 1); } x.restore(); }
      // the geometry of the people it has eaten (Vol II, 545): the outline of a head and shoulders, and nothing inside it
      for (const [cx, cy] of [[70, 100], [104, 92], [88, 124], [118, 132]]) { x.strokeStyle = 'rgba(200,204,220,0.75)'; x.lineWidth = 1.5; x.beginPath(); x.arc(cx, cy - 10, 5.5, 0, PI * 2); x.moveTo(cx - 13, cy + 10); x.quadraticCurveTo(cx - 12, cy - 2, cx, cy - 2); x.quadraticCurveTo(cx + 12, cy - 2, cx + 13, cy + 10); x.stroke(); }
      // a brass gun-mouth, and the barrel of another, half swallowed
      x.save(); x.translate(124, 72); x.rotate(-0.25); x.fillStyle = '#a47c2c'; x.beginPath(); x.moveTo(-26, -4); x.lineTo(-6, -6); x.quadraticCurveTo(4, -8, 10, -20); x.lineTo(14, 20); x.quadraticCurveTo(4, 8, -6, 6); x.lineTo(-26, 4); x.closePath(); x.fill();   // the throat flaring to the bell
      blob(12, 0, 7, 20, '#e2bc5e'); blob(13, 0, 4.5, 15, '#22160a'); px(x, '#fff0b8', -24, -4, 28, 2); x.restore();
      x.save(); x.translate(56, 92); x.rotate(-0.5); px(x, '#8a6c28', -20, -5, 34, 10); px(x, '#d8b05a', -20, -5, 34, 3); blob(14, 0, 6, 7, '#22160a'); x.restore();
      // and the white static that crawls over all of it
      for (let k = 0; k < 260; k++) { const cx = h2(k, 31) * 176, cy = 30 + h2(k, 32) * 146; if (depth(cx, cy) > 0) px(x, `rgba(235,238,250,${(0.25 + h2(k, 33) * 0.5).toFixed(2)})`, cx | 0, cy | 0, 1, 1); }
    });
    // its halo and its brass take no shadow: they show at night, too
    try { const sp = Engine.sprites.p114z_amalgam; if (sp && Engine.setEmissive) { const d = new Uint8Array(sp.data.buffer), mask = new Uint8Array(sp.w * sp.h); for (let i = 0; i < sp.w * sp.h; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], al = d[i * 4 + 3]; mask[i] = al > 60 && ((r > 195 && g > 195 && b > 195) || (r > 200 && g > 160 && b < 120)) ? 1 : 0; } Engine.setEmissive('p114z_amalgam', mask); } } catch (e) { warnOnce('glow', e); }
    // a pine crate in straw, stencilled with a grove and a number
    add('p114z_crate', 48, 44, 0.62, (x) => { px(x, '#b89a66', 4, 8, 40, 32); px(x, '#d4b880', 4, 8, 40, 2); for (const i of [4, 18, 32]) px(x, '#8a6e44', i, 8, 2, 32); px(x, '#8a6e44', 4, 22, 40, 2); px(x, '#3a3020', 12, 14, 10, 1); px(x, '#3a3020', 16, 12, 2, 8); px(x, '#3a3020', 26, 28, 12, 1); for (let k = 0; k < 18; k++) px(x, '#d8c890', ((h2(k, 1) * 46) | 0), 38 + ((h2(k, 2) * 5) | 0), 3, 1); });
    // the rotation board: rows of ninety boxes, most of them crossed
    add('p114z_board', 64, 56, 1.25, (x) => { px(x, '#3a3226', 4, 4, 56, 40); px(x, '#24201a', 6, 6, 52, 36); for (let r = 0; r < 8; r++) for (let c = 0; c < 18; c++) { const yy = 9 + r * 4, xx = 8 + c * 2.8; px(x, 'rgba(220,216,200,0.55)', xx | 0, yy, 2, 2); if (c < 18 - ((h2(r, 3) * 9) | 0)) px(x, 'rgba(240,236,220,0.9)', (xx | 0), yy + 1, 2, 1); } px(x, '#5a4a36', 8, 44, 3, 12); px(x, '#5a4a36', 53, 44, 3, 12); px(x, 'rgba(240,236,220,0.8)', 20, 39, 24, 1); });
    // the rota-patch, lying on the tiles
    add('p114z_patch', 24, 16, 0.18, (x) => { px(x, '#6e7078', 2, 2, 20, 12); px(x, '#8a8c94', 2, 2, 20, 1); px(x, '#1a1a1e', 5, 6, 2, 5); px(x, '#1a1a1e', 9, 6, 3, 5); px(x, '#1a1a1e', 14, 6, 2, 5); for (let i = 2; i < 22; i += 2) { px(x, '#4a4c54', i, 2, 1, 1); px(x, '#4a4c54', i, 13, 1, 1); } });
    // Forty-Four, at his table: a trooper in a lead coat sitting very straight, a cup in front of him
    add('p114z_fortyfour', 56, 90, 1.25, (x) => { px(x, '#6c6f78', 16, 30, 24, 40); px(x, '#80838c', 16, 30, 24, 2); px(x, '#c8b4a0', 21, 10, 14, 18); px(x, '#3a3430', 20, 6, 16, 6); px(x, '#5a5048', 24, 18, 3, 1); px(x, '#5a5048', 30, 18, 3, 1); px(x, '#a08e7c', 25, 24, 6, 1); px(x, '#d8d4c4', 20, 40, 10, 5); px(x, '#2a2420', 21, 41, 2, 3); px(x, '#2a2420', 25, 41, 2, 3); px(x, '#5c4a36', 4, 66, 48, 6); px(x, '#3e3226', 8, 72, 4, 18); px(x, '#3e3226', 44, 72, 4, 18); px(x, '#9a9ea6', 38, 58, 6, 8); px(x, '#c0c4ca', 38, 58, 6, 1); px(x, '#4a4e56', 14, 70, 28, 20); });
    // a slate on the guard-room wall
    add('p114z_slate', 32, 24, 0.5, (x) => { px(x, '#2a2c30', 2, 2, 28, 20); px(x, '#1a1c20', 4, 4, 24, 16); for (let k = 0; k < 4; k++) px(x, 'rgba(235,232,220,0.85)', 6, 7 + k * 3, 14 + ((h2(k, 3) * 6) | 0), 1); });
    // a rack of lead coats
    add('p114z_coats', 64, 64, 1.1, (x) => { px(x, '#4a3a28', 4, 6, 56, 3); for (let k = 0; k < 4; k++) { const cx = 8 + k * 13; px(x, '#6c6f78', cx, 9, 11, 46); px(x, '#80838c', cx, 9, 11, 2); px(x, '#d8d4c4', cx + 2, 18, 6, 4); px(x, '#2a2420', cx + 3, 19, 1, 2); px(x, '#2a2420', cx + 5, 19, 1, 2); } });
    add('p114z_none', 4, 4, 0.1, () => {});
  }

  // ---------------------------------------------------------------- items, people
  function defs() {
    if (typeof ITEMS !== 'undefined' && !ITEMS.v_p114z_patch) ITEMS.v_p114z_patch = { name: TX.patchItem, sprite: 'gear', valuable: true, value: 0, desc: TX.patchDesc };
    try { if (typeof ICONS !== 'undefined' && ICONS.PIX && !Object.prototype.hasOwnProperty.call(ICONS.PIX, 'v_p114z_patch')) ICONS.PIX.v_p114z_patch = (d) => { d.layer('#6e7078').rrect(3, 5, 18, 14); d.layer('#8a8c94').rect(3, 5, 18, 1.2); d.layer('#1a1a1e').rect(6, 9, 1.6, 6); d.layer('#1a1a1e').rect(10, 9, 2.6, 6); d.layer('#1a1a1e').rect(15, 9, 1.6, 6); }; } catch (e) { warnOnce('icons', e); }
    if (typeof NPCS === 'undefined') return;
    if (!NPCS.p114z_serg) NPCS.p114z_serg = { name: TX.nameSerg, sprite: 'p100_tr_a', portrait: 'townsman', tier: 'low', greet: { polite: TX.sergPolite, normal: TX.sergNormal, blunt: TX.sergBlunt }, topics: { [TX.tRotation]: TX.aRotation, [TX.tRedoubt]: TX.aRedoubt, [TX.tLook]: TX.aLook } };
    if (!NPCS.p114z_sutler) NPCS.p114z_sutler = { name: TX.nameSutler, sprite: 'p100_tr_d', portrait: 'townsman', tier: 'low', greet: { polite: TX.tutPolite, normal: TX.tutNormal, blunt: TX.tutBlunt }, topics: { [TX.tTaverns]: TX.aTaverns, [TX.tFortyFour]: TX.aFortyFour } };
    if (!NPCS.p114z_clerk) NPCS.p114z_clerk = { name: TX.nameClerk, sprite: 'p100_tr_b', portrait: 'townswoman', tier: 'low', greet: { polite: TX.clerkPolite, normal: TX.clerkNormal, blunt: TX.clerkBlunt }, topics: { [TX.tCrates]: TX.aCrates } };
  }

  // ---------------------------------------------------------------- the lamps (a group of their own: 'z')
  let LAMPS = [];
  function lamps() {
    if (LAMPS.length || typeof SOULS91 === 'undefined' || !SOULS91.register) return LAMPS;
    const base = { sprite: 'p100_post', litSprite: 'p100_postlit', label: TX.lampLabel, litLabel: TX.lampLit, lightCol: [240, 196, 120] };
    LAMPS = SOULS91.register('z', { maps: [RZ, TAV, GUARD], revive: [], keeper: () => false, kflag: null, note: 852 }, [
      Object.assign({ map: RZ, x: Z.lampYard[0], y: Z.lampYard[1], wx: Z.wakeYard[0], wy: Z.wakeYard[1], dir: -PI / 2, name: TX.lampYard }, base),
      Object.assign({ map: GUARD, x: GQ.lamp[0], y: GQ.lamp[1], wx: GQ.wake[0], wy: GQ.wake[1], dir: PI / 2, name: TX.lampGuard }, base),
    ]);
    return LAMPS;
  }

  // ---------------------------------------------------------------- building the Redoubt
  const ROCK = 0, TILE = 1, NOTC = 2, FLAG = 3, LEAD = 4;
  function build() {
    const m = new GameMap(RZ, TX.name, RW, RH, { floor: 't_p113t_rock', ceil: null, floorTextures: ['t_p113t_rock', 't_p114z_tile', 't_p100_not', 't_p100_flag', 't_p114z_lead'], fogDist: 120, fogColor: [118, 120, 126], ambient: 0.95, music: 'inside', danger: 0,
      spawn: { x: Z.arrive[0], y: Z.arrive[1], dir: -PI / 2 } });
    m.bright = true;
    const L = m.ensureLvls(); m.ensureVerts();
    m.setSide(0, 0, RW - 1, RH - 1, 't_p100_obsidian');
    for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) {
      if (!inLand(i, j)) { L[j * RW + i] = -40; m.setFloor(i, j, NOTC); continue; }
      if (inApron(i, j)) m.setFloor(i, j, TILE);
    }
    // a flagged path: from the mast north to the Redoubt's door, and across to the taverns
    for (let j = 35; j <= 62; j++) for (const i of [30, 31]) if (inLand(i, j)) m.setFloor(i, j, FLAG);
    for (let i = 32; i <= 42; i++) for (const j of [43, 53]) m.setFloor(i, j, FLAG);
    // the palisade and the shut gate, landward
    for (let i = 7; i <= 53; i++) { if (i === Z.gate[0] || i === Z.gate[0] + 1) m.block(i, Z.palisade, 't_p100_door', 2.6, { capTex: 't_p114z_lead' }); else m.block(i, Z.palisade, 't_p114z_lead', 2.2, { capTex: 't_p114z_lead' }); }
    // the yard's blocks under lead roofs
    const house = (r, h) => { for (let j = r[1]; j <= r[3]; j++) for (let i = r[0]; i <= r[2]; i++) m.block(i, j, 't_p100_obsidian', h, { capTex: 't_p114z_lead' }); };
    for (const b of Z.barracks) house(b, 2.2);
    house(Z.tally, 2.4); house(Z.leadc, 2.4);
    // the crate store: three walls, open to the south
    { const [x0, y0, x1, y1] = Z.store; for (let i = x0; i <= x1; i++) m.block(i, y0, 't_p100_obsidian', 2.0, { capTex: 't_p114z_lead' }); for (let j = y0; j <= y1; j++) { m.block(x0, j, 't_p100_obsidian', 2.0, { capTex: 't_p114z_lead' }); m.block(x1, j, 't_p100_obsidian', 2.0, { capTex: 't_p114z_lead' }); } }
    // the tavern doors
    m.set(Z.tallyDoor[0], Z.tallyDoor[1], DOOR({ tex: 't_p100_door', portal: { map: TAV, x: TQ.tallyDoor[0] + 0.5, y: TQ.tallyDoor[1] - 1.1, dir: -PI / 2 }, label: TX.tallySign })); m.setLvl(Z.tallyDoor[0], Z.tallyDoor[1], 0);
    m.set(Z.leadDoor[0], Z.leadDoor[1], DOOR({ tex: 't_p100_door', portal: { map: TAV, x: TQ.leadDoor[0] + 0.5, y: TQ.leadDoor[1] - 1.1, dir: -PI / 2 }, label: TX.leadSign })); m.setLvl(Z.leadDoor[0], Z.leadDoor[1], 0);
    // the Redoubt: a ring of obsidian and lead round a top of lead at the height of the wall-walk
    for (let j = 20; j <= 37; j++) for (let i = 17; i <= 43; i++) {
      const r = rTower(i + 0.5, j + 0.5);
      if (r <= C.top) { L[j * RW + i] = C.H; m.setFloor(i, j, LEAD); }
      else if (r <= C.ring) m.block(i, j, 't_p100_obsidian', C.H + 0.3, { capTex: 't_p114z_lead' });   // (the parapet, knee-high: you look over it)
    }
    for (const [i, j] of Z.gap) { m.set(i, j, null); L[j * RW + i] = C.H; m.setFloor(i, j, LEAD); }
    // the outside stair, up the west of it, and its landing
    { const [x0, y0, x1, y1] = Z.landing; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { m.set(i, j, null); L[j * RW + i] = C.H; m.setFloor(i, j, LEAD); } }
    { const [x0, y0, x1, y1] = Z.stair; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) { m.set(i, j, null); L[j * RW + i] = C.H * Math.max(0, Math.min(1, (y1 + 1 - (j + 0.5)) / (y1 + 1 - y0))); m.setFloor(i, j, FLAG); } }
    // the guard-room door, in the foot of the ring on the south
    m.set(Z.towerDoor[0], Z.towerDoor[1], DOOR({ tex: 't_p100_door', portal: { map: GUARD, x: GQ.door[0] + 0.5, y: GQ.door[1] - 1.1, dir: -PI / 2 }, label: TX.towerDoor, locked: 'p114z_door', lockMsg: TX.barred })); m.setLvl(Z.towerDoor[0], Z.towerDoor[1], 0);
    // the apron's mantlets, where its guns stood
    for (const [i, j] of Z.mantlets) m.block(i, j, 't_p114z_lead', 1.6, { capTex: 't_p114z_lead' });
    // things to look at, and the people
    const look = (k, sprite, at, extra) => m.deco(sprite, at[0], at[1], Object.assign({ radius: 0.1, scale: 1, solid: false, label: TX[k], _p114z: k }, extra || {}));
    m.add({ kind: 'deco', sprite: 'p100_mast', x: Z.mast[0], y: Z.mast[1], scale: 1, solid: true, radius: 0.5, label: TX.mast, _decor: true });
    m.deco('ladder', Z.ladder[0], Z.ladder[1], { radius: 0.2, scale: 1.5, solid: false, use: 'p114z_kestrel', label: TX.ladder });
    look('board', 'p114z_board', Z.board, { solid: true, radius: 0.3 });
    Z.crates.forEach((c) => look('store', 'p114z_crate', c, { solid: true, radius: 0.4, _p114z: 'crate' }));
    look('gate', 'p114z_none', [Z.gate[0] + 1, Z.palisade - 0.6]); look('palisade', 'p114z_none', [12.5, Z.palisade - 0.6]); look('palisade', 'p114z_none', [46.5, Z.palisade - 0.6]);
    look('barrack', 'p114z_none', [17.9, 44.5]); look('barrack', 'p114z_none', [17.9, 57.5]);
    look('stair', 'p114z_none', [19.9, 46.4]); look('top', 'p114z_none', [C.x, C.y - 2.5]);
    for (const [x, y] of [[26.5, 10.5], [33.5, 15.5], [30.5, 19.5]]) look('apron', 'p114z_none', [x, y]);
    for (const [x, y] of [[23.5, 2.6], [30.5, 2.6], [37.5, 2.6]]) look('edge', 'p114z_none', [x, y]);
    for (const [i, j] of [Z.mantlets[0], Z.mantlets[2], Z.mantlets[4], Z.mantlets[7]]) look('mantlet', 'p114z_none', [i + 0.5, j + 1.3]);
    const people = [];
    if (typeof NPCS !== 'undefined') {
      if (NPCS.p114z_serg) people.push(m.npc('p114z_serg', Z.serg[0], Z.serg[1], { facing: PI }));
      if (NPCS.p114z_clerk) people.push(m.npc('p114z_clerk', Z.clerk[0], Z.clerk[1], { facing: PI / 2 }));
      for (const [x, y, id, f] of Z.pairs) if (NPCS[id]) people.push(m.npc(id, x, y, { facing: f }));
    }
    for (const e of m.entities) if (e && e.kind === 'npc') e._p114zYard = true;
    lamps(); if (typeof SOULS91 !== 'undefined' && SOULS91.lampEnt) for (const L0 of LAMPS) if (L0.map === RZ) m.add(SOULS91.lampEnt(L0));
    // the keeper and the patch: there from the start, out of sight
    m.add({ kind: 'deco', sprite: 'p114z_amalgam', x: 30.5, y: 1.0, scale: 1, solid: false, radius: 0.05, label: '', nopick: true, _decor: true, _p114z: 'amalgam', hidden: true });
    m.add({ kind: 'item', item: 'v_p114z_patch', sprite: 'p114z_patch', x: 30.5, y: 4.5, scale: 0.6, solid: false, radius: 0.2, hidden: true, _p114z: 'patch' });
    m.baseCount = m.entities.length;
    m._p114zTile = new Uint8Array(RW * RH);
    for (let j = 0; j < RH; j++) for (let i = 0; i < RW; i++) if (inApron(i, j) && !m.isBlocked(i, j)) m._p114zTile[j * RW + i] = 1;
    m._p114zWas = m._p114zTile.slice();   // what was tiled, so that a tile gone from under you can be told from the rock
    return m;
  }
  function buildTaverns() {
    const m = new GameMap(TAV, TX.nameTav, TW, TH, { floor: 't_p100_boards', ceil: 't_p100_vault', floorTextures: ['t_p100_boards', 't_p100_flag'], fogDist: 22, fogColor: [30, 27, 24], ambient: 0.92, music: 'inside', danger: 0,
      spawn: { x: TQ.tallyDoor[0] + 0.5, y: TQ.tallyDoor[1] - 1.1, dir: -PI / 2 } });
    m.rect(0, 0, TW - 1, TH - 1, 't_p100_obsidian'); m.clear(1, 1, 10, TH - 2); m.clear(13, 1, TW - 2, TH - 2);
    m.set(TQ.tallyDoor[0], TQ.tallyDoor[1], DOOR({ tex: 't_p100_door', portal: { map: RZ, x: Z.tallyDoor[0] - 0.6, y: Z.tallyDoor[1] + 0.5, dir: PI }, label: TX.out }));
    m.set(TQ.leadDoor[0], TQ.leadDoor[1], DOOR({ tex: 't_p100_door', portal: { map: RZ, x: Z.leadDoor[0] - 0.6, y: Z.leadDoor[1] + 0.5, dir: PI }, label: TX.out }));
    for (let i = TQ.counter[0]; i <= TQ.counter[2]; i++) m.block(i, TQ.counter[1], 't_p100_obsidian', 1.05, { capTex: 't_p100_boards' });
    m.deco('p114z_none', 5.5, 2.9, { radius: 0.05, scale: 1, solid: false, label: TX.counter });
    for (const [x, y] of TQ.tables) m.deco('p100_table', x, y, { radius: 0.7, scale: 1, solid: true, label: TX.counter });
    m.deco('p114z_fortyfour', TQ.fortyFour[0], TQ.fortyFour[1], { radius: 0.4, scale: 1, solid: true, label: TX.fortyFour, _p114z: 'fortyfour' });
    for (const [x, y, sp] of TQ.drinkers) m.deco(sp, x, y, { radius: 0.35, scale: 1, solid: true, label: TX.drinker });
    m.deco('p114z_board', TQ.calendar[0], TQ.calendar[1], { radius: 0.05, scale: 0.7, solid: false, label: TX.calendar, yOff: -0.5 });
    for (const [x, y] of [[2.5, 8.5], [9.5, 8.5], [14.5, 8.5], [21.5, 8.5], [3.0, 2.95], [8.0, 2.95], [18.0, 1.6]]) m.deco('p100_lantern', x, y, { radius: 0.1, scale: 1, solid: false, glow: 0.8, lightCol: [240, 196, 120], label: TX.drinker, nopick: true, _decor: true });
    if (typeof NPCS !== 'undefined' && NPCS.p114z_sutler) m.npc('p114z_sutler', TQ.sutler[0], TQ.sutler[1], { facing: PI / 2 });
    m.baseCount = m.entities.length;
    return m;
  }
  function buildGuard() {
    const m = new GameMap(GUARD, TX.nameGuard, GW, GH, { floor: 't_p100_flag', ceil: 't_p100_vault', floorTextures: ['t_p100_flag', 't_p100_boards'], fogDist: 18, fogColor: [26, 24, 22], ambient: 0.78, music: 'inside', danger: 0,
      spawn: { x: GQ.door[0] + 0.5, y: GQ.door[1] - 1.1, dir: -PI / 2 } });
    m.rect(0, 0, GW - 1, GH - 1, 't_p100_obsidian'); m.clear(1, 1, GW - 2, GH - 2);
    m.set(GQ.door[0], GQ.door[1], DOOR({ tex: 't_p100_door', portal: { map: RZ, x: Z.towerFront[0], y: Z.towerFront[1], dir: PI / 2 }, label: TX.out }));
    m.deco('p114z_slate', GQ.slate[0], GQ.slate[1], { radius: 0.05, scale: 1, solid: false, label: TX.slate, yOff: -0.55 });
    m.deco('p114z_coats', GQ.coats[0], GQ.coats[1], { radius: 0.3, scale: 1, solid: true, label: TX.coats });
    Z.crates.slice(0, 3).forEach((c, n) => m.deco('p114z_crate', 9.5 - n * 1.2, 6.8, { radius: 0.4, scale: 1, solid: true, label: TX.store, _p114z: 'crate' }));
    for (const [x, y] of [[1.6, 1.6], [10.4, 1.6]]) m.deco('p100_lantern', x, y, { radius: 0.1, scale: 1, solid: false, glow: 0.8, lightCol: [240, 196, 120], label: TX.coats, nopick: true, _decor: true });
    if (typeof NPCS !== 'undefined') for (const [x, y, id, f] of GQ.troop) if (NPCS[id]) m.npc(id, x, y, { facing: f });
    lamps(); if (typeof SOULS91 !== 'undefined' && SOULS91.lampEnt) for (const L0 of LAMPS) if (L0.map === GUARD) m.add(SOULS91.lampEnt(L0));
    m.baseCount = m.entities.length;
    return m;
  }

  // ---------------------------------------------------------------- joined into the world
  function join(maps) {
    if (!maps || maps[RZ] || typeof GameMap === 'undefined' || typeof RIFT100 === 'undefined' || !maps.p113_tip) return false;
    defs();
    maps[RZ] = build(); maps[TAV] = buildTaverns(); maps[GUARD] = buildGuard();
    try { if (typeof POST !== 'undefined' && POST.config && POST.config.grade && POST.config.gradePresets && POST.config.gradePresets.p100_grey && !POST.config.grade[RZ]) POST.config.grade[RZ] = 'p100_grey'; } catch (e) { warnOnce('grade', e); }
    if (typeof RIFT100.addZone === 'function') RIFT100.addZone({ map: RZ, on: (x, y) => onLipZone(x, y), out: (x, y) => outOf(x, y) });
    return true;
  }
  // Standing Order Nine: on the apron, and anywhere else within a few steps of the lip
  function onLipZone(x, y) { const i = x | 0, j = y | 0; if (inApron(i, j)) return true; if (j >= 20 && j <= 37 && (i <= 19 || i >= 41)) return true; return false; }
  function outOf(x, y) {
    const i = x | 0, j = y | 0;
    if (inApron(i, j)) { const dn = y - 3, dw = x - 22, de = 39 - x; if (dn <= dw && dn <= de) return [0, -1]; return dw < de ? [-1, 0] : [1, 0]; }
    return x < 30 ? [-1, 0] : [1, 0];
  }

  // ================================================================ play
  const f = () => G.flags;
  const fint = (k, max) => { const v = Number(f()[k]); return Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0; };
  const say = (t, cls, ms) => { try { msg(t, cls || '', ms || 6000); } catch (e) { /* quiet */ } };
  const here = (id) => typeof G !== 'undefined' && G.map && G.mapId === id && G.map.id === id;
  const seen = (bit) => !!(fint('p114z_seen', 0xffff) & bit), mark = (bit) => { f().p114z_seen = fint('p114z_seen', 0xffff) | bit; };
  const once = (bit, t, cls, ms) => { if (seen(bit)) return false; mark(bit); say(t, cls, ms); return true; };
  const ent = (k) => (G.ents || []).find((e) => e && e._p114z === k);
  const survived = () => fint('p114z_k', 1) === 1;
  // the light: the Watch's own curve by the hour
  function light(force) {
    const m = G.maps && G.maps[RZ], R = RIFT100; if (!m || !R.wallDay || !R.LIGHT) return;
    if (!m._p114day) m._p114day = { dist: m.fogDist };
    const LT = R.LIGHT, k = R.wallDay(G.tod), a = R.wallAmbient(G.tod), lerp = (n, d) => n + (d - n) * k;
    if (!force && Math.abs(a - (m.ambient || 0)) < 0.005 && !(k === 1 && m.ambient !== LT.DAY)) return;
    m.ambient = a; m.fogColor = k === 1 ? LT.FOG_DAY.slice() : LT.FOG_DAY.map((c, i) => Math.round(lerp(LT.FOG_NIGHT[i], c)));
    m.fogDist = k === 1 ? m._p114day.dist : lerp(LT.DIST_NIGHT, m._p114day.dist); m.bright = a >= LT.BRIGHT_UNDER;
    if (here(RZ) && Engine.setMap) { const cam = Object.assign({}, Engine.cam); Engine.setMap(m); Object.assign(Engine.cam, cam); }
  }
  // ---- tiles that stop being there, and the relaying of them
  const eaten = [];
  function eat(i, j) {
    const m = G.maps[RZ]; if (!m || !m._p114zTile || !m._p114zTile[j * RW + i]) return false;
    m._p114zTile[j * RW + i] = 0; eaten.push(j * RW + i);
    const L = m.ensureLvls(); L[j * RW + i] = -40; m.setFloor(i, j, NOTC);
    return true;
  }
  function relay(quiet) {
    const m = G.maps && G.maps[RZ]; if (!m || !eaten.length) return;
    const L = m.ensureLvls();
    for (const k of eaten) { m._p114zTile[k] = 1; L[k] = 0; m.setFloor(k % RW, (k / RW) | 0, TILE); }
    eaten.length = 0; meshDirty();
    if (!quiet) say(TX.relaid, '', 5000);
  }
  const meshDirty = () => { try { if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (e) { /* the classic view reads the cells each frame */ } };
  const onTop = (x, y) => rTower(x, y) <= C.top + 0.2 || (x >= Z.landing[0] && x <= Z.gap[0][0] + 1 && y >= Z.landing[1] && y <= Z.landing[3] + 1);
  // ---- the look
  let lookT = 0;
  function looking(dt) {
    const c = Engine.cam;
    if (!onTop(c.x, c.y) || (G.player.feet || 0) < C.H - 0.6) { lookT = Math.max(0, lookT - dt * 2); return; }
    const north = -Math.sin(c.dir) >= K.LOOK_COS && (c.pitch || 0) > -20;
    if (!north) { lookT = Math.max(0, lookT - dt * 2); return; }
    lookT += dt; if (lookT < K.LOOK_S) return;
    lookT = 0; look();
  }
  function look() {
    const c = Engine.cam;
    say(TX.lookGo, '', 2500);
    try { if (typeof fx === 'function') fx('hush', 1600); } catch (e) { /* cosmetic */ }
    try { if (typeof passHours === 'function') passHours(K.LOST_H); else G.tod = (G.tod + K.LOST_H / 24) % 1; } catch (e) { warnOnce('time', e); }
    c.pitch = -30; c.dir = PI / 2;
    const [x0, y0, x1, y1] = Z.look; let n = 0; for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) if (eat(i, j)) n++;
    meshDirty();
    if (!seen(1)) { mark(1); say(TX.lookBack, 'warn', 9000); if (n) setTimeout(() => say(TX.lookTiles, '', 7000), 1200); } else say(TX.lookAgain, 'warn', 6000);
    if (!survived() && !enc.stage) begin();
  }
  // ---- the keeper: the Maw's immune response, lived through
  const enc = { stage: 0, t: 0, x: 30.5, y: 1.0, burstT: 0, warned: false, eatT: 0, hits: 0, last: [30.5, 4.5] };
  function begin() { enc.stage = 1; enc.t = 0; enc.x = 30.5; enc.y = 1.0; enc.burstT = K.BURST_EVERY; enc.warned = false; enc.hits = 0; f().p114z_door = 0; say(TX.bell, 'bad', 9000); try { Audio_.sfx.bell(); } catch (e) { /* no bell */ } yardPeople(false); }
  function end(won) {
    const a = ent('amalgam'); if (a) a.hidden = true;
    enc.stage = 0; f().p114z_door = 1; yardPeople(true);
    if (won) {
      f().p114z_k = 1; say(TX.unbar, 'good', 10000);
      if (!fint('p114z_patch', 3)) { f().p114z_patch = 1; const p = ent('patch'); if (p) { p.x = Math.max(23, Math.min(37, enc.last[0])); p.y = 4.5; p.hidden = false; p.dead = false; } setTimeout(() => { if (here(RZ)) say(TX.patchFound, '', 8000); }, 3000); }
      try { if (typeof questXp === 'function') questXp(420); } catch (e) { /* no experience */ }
    }
  }
  function yardPeople(show) { try { const m = G.maps[RZ]; for (const e of m.entities) if (e && e._p114zYard && !e.dead) e.hidden = !show; } catch (e) { warnOnce('people', e); } }
  // can it see you? nothing solid between, and you are not up on the Redoubt behind its parapet
  function exposed(x, y) {
    const m = G.maps[RZ], dx = x - enc.x, dy = y - enc.y, d = Math.hypot(dx, dy); if (d > K.REACH) return false;
    const n = Math.ceil(d * 4);
    for (let s = 1; s < n; s++) { const px0 = enc.x + dx * s / n, py0 = enc.y + dy * s / n, i = px0 | 0, j = py0 | 0; if (m.isSolidCell(i, j) && !(i === (x | 0) && j === (y | 0))) return false; }   // (walls and blocks stand between; the not-colour does not)
    return true;
  }
  // where it is drawn: a sprite stands on the floor of its cell, and past the lip that floor is the void; base is the
  // height its feet are at (below 0 while it rises over the lip or sinks back)
  const standAt = (a, base) => { a.yOff = G.map.groundAt(a.x, a.y) - base; };
  function keeper(dt) {
    const c = Engine.cam, p = G.player, a = ent('amalgam'); if (!a) return;
    enc.t += dt;
    if (enc.stage === 1) { if (enc.t >= K.BELL) { enc.stage = 2; enc.t = 0; a.hidden = false; a.x = enc.x; a.y = enc.y; say(TX.rise, 'bad', 11000); } return; }
    if (enc.stage === 2) { enc.y = 1.0 + 2.5 * (enc.t / K.RISE); a.x = enc.x; a.y = enc.y; standAt(a, -3.4 * (1 - enc.t / K.RISE)); if (enc.t >= K.RISE) { enc.stage = 3; enc.t = 0; standAt(a, 0); } return; }
    if (enc.stage === 3) {
      // it walks for you, over the apron and round the Redoubt, never past the yard's edge
      let tx = Math.max(20.5, Math.min(40.5, c.x)), ty = Math.max(3.5, Math.min(36, c.y));
      const dx = tx - enc.x, dy = ty - enc.y, d = Math.hypot(dx, dy);
      if (d > 1.5) { enc.x += dx / d * K.SPEED * dt; enc.y += dy / d * K.SPEED * dt; }
      const rt = rTower(enc.x, enc.y); if (rt < C.ring + 1.6) { const k = (C.ring + 1.6) / Math.max(0.01, rt); enc.x = C.x + (enc.x - C.x) * k; enc.y = C.y + (enc.y - C.y) * k; }
      a.x = enc.x; a.y = enc.y; standAt(a, Math.sin(enc.t * 1.3) * 0.05);
      // where it puts its weight the tiles stop being there
      enc.eatT -= dt; if (enc.eatT <= 0) { enc.eatT = 0.8; /* (each bite rebuilds the 3D floor: so not too often) */ let n = 0; for (let j = Math.floor(enc.y - K.EAT_R); j <= enc.y + K.EAT_R; j++) for (let i = Math.floor(enc.x - K.EAT_R); i <= enc.x + K.EAT_R; i++) { const dd = Math.hypot(i + 0.5 - enc.x, j + 0.5 - enc.y); if (dd <= K.EAT_R && dd > 1.15 && eat(i, j)) n++; } if (n) meshDirty(); enc.last = [enc.x, enc.y]; }
      // and the floor under you
      { const i = c.x | 0, j = c.y | 0, m = G.maps[RZ], k = j * RW + i; if (m._p114zWas && m._p114zWas[k] && !m._p114zTile[k]) { p.hp = 0; try { die(TX.fell); } catch (e) { warnOnce('die', e); } fail(); return; } }
      // the bursts
      enc.burstT -= dt;
      if (enc.burstT <= K.WARN && !enc.warned) { enc.warned = true; if (Math.hypot(c.x - enc.x, c.y - enc.y) <= K.REACH + 4) say(TX.burstWarn, 'warn', 2500); }
      if (enc.burstT <= 0) {
        enc.burstT = K.BURST_EVERY; enc.warned = false;
        const dd = Math.hypot(c.x - enc.x, c.y - enc.y);
        if (dd <= K.REACH) {
          const gm = ((typeof GEAR114D !== 'undefined' && GEAR114D.burstMul) ? GEAR114D.burstMul() : 1) * ((typeof GEAR201 !== 'undefined' && GEAR201.blastMul) ? GEAR201.blastMul() : 1);   // (Phase 114d: the penal coat's lead, the tuner's ear-cups; Phase 201: the Powder-Monkey's Coat)
          if (exposed(c.x, c.y) && gm === 0) say(GEAR114D.TX.burstCoat, 'good', 3500);
          else if (exposed(c.x, c.y)) { enc.hits++; p.hp = (Number(p.hp) || 0) - (Number(p.hpMax) || 10) * K.HIT * gm; say(TX.burstHit, 'bad', 5000); try { if (typeof fx === 'function') fx('hurt', 400); } catch (e) { /* cosmetic */ } if (p.hp <= 0) { p.hp = 0; try { die(TX.burst); } catch (e) { warnOnce('die', e); } fail(); return; } }
          else say(TX.burstCover, 'good', 3500);
        }
      }
      if (enc.t >= K.LIVE) { enc.stage = 4; enc.t = 0; say(TX.sink, 'good', 9000); }
      return;
    }
    if (enc.stage === 4) {
      const dy = 1.0 - enc.y; enc.y += Math.sign(dy) * Math.min(Math.abs(dy), K.SPEED * 2 * dt); a.y = enc.y; standAt(a, -3.4 * Math.min(1, enc.t / K.SINK));
      if (enc.t >= K.SINK) end(true);
    }
  }
  // died, or left: it goes back over the lip, the door is unbarred, and the apron is relaid for the next time
  function fail() { const a = ent('amalgam'); if (a) a.hidden = true; enc.stage = 0; f().p114z_door = 1; yardPeople(true); }
  let glassSaid = false;
  function tick(dt) {
    if (typeof G === 'undefined' || G.state !== 'play' || !G.player || G.dead || !G.flags) return;
    if (here(RZ)) {
      light(false);
      if (!enc.stage && fint('p114z_door', 1) !== 1) f().p114z_door = 1;
      if (enc.stage) keeper(dt); else looking(dt);
      const c = Engine.cam;
      if (!glassSaid && G.player.glassed && onLipZone(c.x, c.y)) { glassSaid = true; const tb = fint('p113_tbits', 255); if (!(tb & 1)) { f().p113_tbits = tb | 1; say(TX.glass, 'warn', 8000); } }
      if (G.player.glassed && !seen(4)) { for (const e of G.ents) if (e && e._p114z === 'crate' && Math.hypot(e.x - c.x, e.y - c.y) < 2.2) { once(4, TX.crateGlass, 'warn', 7000); break; } }
    } else if (here(GUARD) && G.player.glassed && !seen(4)) {
      const c = Engine.cam; for (const e of G.ents) if (e && e._p114z === 'crate' && Math.hypot(e.x - c.x, e.y - c.y) < 2.2) { once(4, TX.crateGlass, 'warn', 7000); break; }
    }
  }
  // the patch, at the Watch: General Ward gives it the Discharge
  function wardTopics() { try { const n = NPCS.p100_ward; if (!n || !n.topics) return; if (G.has('v_p114z_patch')) n.topics[TX.tPatch] = TX.discharge; else delete n.topics[TX.tPatch]; } catch (e) { warnOnce('ward', e); } }
  function askHook(t) {
    if (t !== TX.tPatch || typeof DLG === 'undefined' || !DLG.npc || DLG.npc !== (typeof NPCS !== 'undefined' && NPCS.p100_ward) || !G.has('v_p114z_patch')) return false;
    while (G.has('v_p114z_patch')) G.take('v_p114z_patch');
    f().p114z_patch = 3; delete NPCS.p100_ward.topics[TX.tPatch];
    DLG.log.push({ who: 'you', t: 'Tell me about ' + t + '.' }); DLG.log.push({ who: 'them', t: TX.discharge }); DLG.log.push({ who: 'them', t: TX.silence });
    try { if (Audio_.muffle) { Audio_.muffle(1); setTimeout(() => { try { Audio_.muffle(0); } catch (e) { /* */ } }, 3200); } } catch (e) { /* the world's sound is a courtesy */ }
    return true;
  }
  function useOwn(e) {
    if (!e || e.use !== 'p114z_kestrel' || !here(RZ)) return false;
    if (typeof KESTREL16 !== 'undefined' && KESTREL16.board) KESTREL16.board(); return true;
  }

  // ---------------------------------------------------------------- wiring
  function wire() {
    defs();
    if (typeof buildAllMaps === 'function') { const _b = buildAllMaps; buildAllMaps = function () { const maps = _b.apply(this, arguments); try { join(maps); } catch (e) { warnOnce('build', e); } return maps; }; }
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function (id) {
      try { if (id === RZ || id === TAV || id === GUARD) art(); if (id === RZ && G.maps && G.maps[RZ]) light(true); } catch (e) { warnOnce('light', e); }
      // leaving the Redoubt, or waking: whatever was out on the apron has gone back, and the tiles are relaid
      try { if (enc.stage) fail(); if (id !== RZ && eaten.length) relay(true); else if (id === RZ && eaten.length) relay(false); } catch (e) { warnOnce('relay', e); }
      const r = _l.apply(this, arguments);
      try { lookT = 0; glassSaid = false; if (id === RZ) { const p = ent('patch'); if (p) p.hidden = fint('p114z_patch', 3) !== 1; const a = ent('amalgam'); if (a) a.hidden = true; } } catch (e) { warnOnce('load', e); }
      return r; }; }
    if (typeof update === 'function') { const _u = update; update = function (dt) { const r = _u.apply(this, arguments); try { tick(Number(dt) || 0); } catch (e) { warnOnce('tick', e); } return r; }; }
    if (typeof useDeco === 'function') { const _ud = useDeco; useDeco = function (e) { try { if (useOwn(e)) return undefined; } catch (err) { warnOnce('use', err); } return _ud.apply(this, arguments); }; }
    if (typeof pickUp === 'function') { const _p = pickUp; pickUp = function (e) { const r = _p.apply(this, arguments); try { if (e && e._p114z === 'patch' && G.has('v_p114z_patch')) f().p114z_patch = 2; } catch (err) { warnOnce('pick', err); } return r; }; }
    if (typeof talk === 'function') { const _tk = talk; talk = function () { try { wardTopics(); } catch (e) { warnOnce('talk', e); } return _tk.apply(this, arguments); }; }
    if (typeof askTopic === 'function') { const _a = askTopic; askTopic = function (t) { try { if (askHook(t)) { try { renderDialogue(); } catch (e) { /* redrawn later */ } return undefined; } } catch (e) { warnOnce('ask', e); } return _a.apply(this, arguments); }; }
    if (typeof KESTREL16 !== 'undefined' && KESTREL16.addFar) KESTREL16.addFar({ id: RZ, name: TX.fly, arrive: TX.arrive, down: TX.down, toLabel: TX.toLabel, hours: 52, landing: () => ({ map: RZ, x: Z.arrive[0], y: Z.arrive[1], dir: -PI / 2 }) });
  }
  if (typeof window !== 'undefined') wire();

  return { TX, TEXTS, RZ, TAV, GUARD, RW, RH, C, Z, K, TQ, GQ, join, build, buildTaverns, buildGuard, tick, look, begin, end, fail, relay, exposed, onTop, onLipZone, inApron, inLand, askHook, wardTopics, useOwn, lamps: () => LAMPS,
    state: () => ({ enc: Object.assign({}, enc), lookT, eaten: eaten.length }), place: (x, y) => { enc.x = Number(x) || enc.x; enc.y = Number(y) || enc.y; }, reset: () => { enc.stage = 0; enc.t = 0; lookT = 0; glassSaid = false; }, art };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = REDOUBT114;
if (typeof window !== 'undefined') window.REDOUBT114 = REDOUBT114;
