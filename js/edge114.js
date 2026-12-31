// ============================================================
//  edge114 — Phase 114b: the Edge, and the Drift of Wells (4 Dec 2026)
//
//  Design: story/Game Layer/Phase 114 - Redoubt Zero, the Edge and the dawn Refusal (lore brief and design).md, section
//  2. The Phase 89 plan's "magical place" of the Rift, with the keeper the owner kept on 22 Nov (the Drift of Wells).
//
//  CANON. Book Three, Part One: down the tower stair and "Out through a postern at the foot of the tower onto the bare
//  grey ground beyond the wall, in the pitchless wind, under no stars. Toward the edge." (983) The Lead Brothers,
//  lead-robed, hooded, "that stood along the edge"; where the face should have been, "a sheet of hammered lead, pressed to
//  the shape of the features like a death-mask, with no holes in it" (991); "the only men on the Watch allowed to be
//  silent ... They stood along the lip day and night in shifts, and listened for the Watch. When one of them began to
//  walk, very slowly, toward the edge, the ones on either side took hold of his arms and brought him back." (993); "a
//  hundred yards apart, facing the edge, like posts along a field" (787); "The Lead Brothers do not stop anyone who is not
//  theirs." (Vol VI, 118) "The not-colour came up in front of him like a wall, and like no wall, and he found he was
//  looking at his own feet" (995). Thirty yards from the edge the glass goes quiet (1013 to 1027; Vol VI, 141). "Bare grey
//  rock for thirty yards, and then the land stops being there." (Vol VI, 115) Gravewells, kept at the Rift by the ruling
//  of 22 Nov: "Patches where decay runs a thousandfold. Invisible; the only warning is that insects avoid the air above.
//  They drift. A gravewell that was mapped last season is not where it was." (Vol II, 531) "a man crosses four meters and
//  arrives as a dry outline" (Vol I, 521).
//  NEVER HERE: Kaelen's walk with the General; anything said at the edge that cannot be heard; the Justiciary.
//
//  THE PLACE [PROPOSED where not above]. Tower Six's postern, at the tower's foot inside the Watch, down a lane cut from
//  the mooring-yard; Two-Oh-Eight keeps it. Through it, the Edge (p114_edge): the grey rock between the wall's outer
//  foot and the lip, twenty cells (thirty yards) deep and a hundred and ninety long, the not-colour beyond. Three Lead
//  Brothers a hundred yards apart. No lamp. Standing Order Nine over all of it (RIFT100's rule); the stage's light by
//  the hour. The keeper, the Drift of Wells: three gravewells drifting on fixed paths by the world's clock; midges hang a
//  yard off the rock everywhere but over a well. Into one and you are dry in about a second and a half. Two-Oh-Eight's
//  three pegs: set one at each well's rim, where it is now, so the Brothers' reliefs can walk. All three set and the
//  keeper is crossed: the reliefs come out, and where the last well was a Brother's mask lies on the rock. Take it to
//  Two-Oh-Eight and it goes on the nail by the postern with the others. Once, a Brother begins to walk, and the two
//  either side come and bring him back.
//  Flags (small ints, read safely): p114e_pegs (bits: wells pegged), p114e_give (pegs given), p114e_pg1..3 (where each
//  peg stands, x*4*1000 + y*4), p114e_k (the keeper crossed), p114e_mask (1 lying there, 2 carried in, 3 on the nail),
//  p114e_seen (bits: lines said once). Nothing visual is decided by chance.
// ============================================================
'use strict';

const EDGE114 = (function () {
  const PI = Math.PI;
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; if (typeof console !== 'undefined') console.warn('edge114: ' + k, e); } };
  const TX = {
    name: S('Null-Watch: the Edge'),
    lane: S('Tower Six\'s lane'),
    postern: S('Tower Six\'s postern. It goes out onto the rock.'),
    posternBack: S('Tower Six\'s postern, back inside the Watch'),
    posternShut: S('Tower Six\'s postern. Two-Oh-Eight has his back to it. "Not without a subject. Nobody goes out there without one."'),
    masks: S('Lead masks on nails beside the postern, each pressed to the shape of a face, with no holes in it. Nobody says whose.'),
    // out on the rock
    arrive: S('Out through the postern onto bare grey rock, in a wind that has no voice, under a sky with no stars in it. Thirty yards ahead the land stops being there. Along the lip, a long way apart, tall hooded figures stand facing it, quite still. Everything near you is very quiet, and you are talking.'),
    rock: S('Bare grey rock, flat and dry. Nothing grows in it. Nothing lies on it long.'),
    edge: S('The edge. You find you are looking at your own feet, and you cannot remember lowering your eyes.'),
    brother: S('A Lead Brother. Hooded, quite still, his face a sheet of hammered lead pressed to the shape of it, with no holes for the eyes or the mouth. He does not turn his head. You do not think he can.'),
    midges: S('Grey midges, a cloud of them, hanging a yard off the rock in the voiceless wind.'),
    peg: S('One of your pegs: oak, with a grey rag tied on and a lead weight at its foot.'),
    // the wells
    inWell: S('Your boot-soles go to grey dust under you, and the leather after them, and you are not walking on anything you can feel.'),
    dry: S('A gravewell: four metres of it, and what comes out the other side is dry.'),
    midgeHint: S('The midges hang everywhere out here. Nearly everywhere.'),
    // the pegs
    pegSet: S('You set a peg at the rim, where the midges stop. The rag hangs straight down. ({0} of three.)'),
    pegNone: S('There is no well near enough to mark. Watch where the midges are not, and stand at the edge of it.'),
    pegClose: S('Closer. Ahead of you the midges thin out and stop.'),
    pegDone: S('That well has its peg.'),
    crossed: S('The third peg goes in. Behind you the postern opens, and two Lead Brothers come out for the change of shift. They walk the way your pegs say, slowly, and do not look at you.'),
    maskFound: S('Where the last well lay a moment ago, something is on the rock that was not there before: a mask of hammered lead, pressed to the shape of a face. Nothing else of him.'),
    // the walker
    walk: S('The Brother in the middle of the stretch has begun to walk, very slowly, toward the edge.'),
    fetch: S('The Brothers either side of him are coming along the lip. They do not hurry and they do not stop.'),
    fetched: S('They take hold of his arms, one either side, and turn him, and walk him back to where he stood. Then they go back to their own places. None of them has made a sound.'),
    // the glass, once
    glass: S('Your arm has stopped. Nothing in it. Nothing in the bone. You had forgotten what your own blood sounds like.'),
    // Two-Oh-Eight
    nameTrooper: S('Two-Oh-Eight, at Tower Six\'s postern'),
    greetPolite: S('"Bolt, bar, bolt, hinge, hinge, that\'s the postern, and again: bolt, bar, bolt. Good day to you, stranger. You\'ll be wanting the wells. Everyone who comes down this lane wants the wells."'),
    greetNormal: S('"Bolt, bar, bolt, hinge, hinge, and that\'s the postern, and again: bolt, bar, bolt—"'),
    greetBlunt: S('"Bolt, bar, bolt. Postern. Bolt. Ask, or move along, but say something."'),
    tPostern: S('The postern'),
    aPostern: S('"Tower Six\'s postern. It goes out onto the rock. The Brothers\' reliefs go out by it at the change of shift, and the wells\' man went out by it every morning to peg the wells for them. Nine days ago he went out, and he went to listen. We had nobody else who could watch midges and talk at the same time."'),
    tWells: S('The wells'),
    aWells: S('"Wells. You won\'t see them. Nobody does. Watch the midges: they hang a yard off the rock everywhere out there, except over a well. Four metres of well and a man comes out the other side dry. Here: three pegs. Set one at the rim of each well on this stretch, where it is now, so the reliefs can walk. Talk the whole time. Don\'t step where the midges aren\'t."'),
    aWellsGiven: S('"You\'ve got the pegs. One at each rim, where the midges stop. Talk the whole time."'),
    aWellsDone: S('"Three pegs. The reliefs walked your way. By next season the pegs will be wrong; the wells drift. That\'s next season."'),
    tBrothers: S('The Brothers'),
    aBrothers: S('"The Lead Brothers. The only men on the Watch allowed to be silent. They stand the lip in shifts, day and night, and listen for us. If one starts to walk, the ones either side fetch him back. Nobody knows how they know. You don\'t need to. And they won\'t fetch you. You\'re not theirs."'),
    tMask: S('The mask'),
    aMask: S('He takes it from you in both hands and looks at it for a long moment, and does not stop talking: bolt, bar, bolt. Then he hangs it on the nail beside the postern, with the others.'),
    gotPegs: S('Two-Oh-Eight gives you three pegs: oak, a grey rag on each, a lead weight at the foot.'),
    // items
    pegsItem: S('Well-pegs'),
    pegsDesc: S('Three oak pegs with a grey rag tied to each and a lead weight at the foot. One goes at the rim of each gravewell on the Edge, where it is now.'),
    maskItem: S('A Brother\'s mask'),
    maskDesc: S('Hammered lead, pressed to the shape of a man\'s face, with no holes in it for the eyes or the mouth. It is lighter than it should be.'),
  };

  // ---------------------------------------------------------------- the place
  const MAP = 'p100_wall', EDGE = 'p114_edge', EW = 26, EH = 190, LIP = 21;
  const E0 = {
    door: [0, 95], spawn: [1.6, 95.5],
    brothers: [[18.6, 28.5], [18.6, 95.5], [18.6, 162.5]],
    edge: [[20.55, 20.5], [20.55, 60.5], [20.55, 95.5], [20.55, 130.5], [20.55, 170.5]],
    rocks: [[6.5, 40.5], [12.5, 112.5], [8.5, 150.5], [4.5, 75.5]],
  };
  // the wells: fixed paths by the world's clock (seconds of play since day 0), each kept to its own stretch
  const WELLS = [
    { x0: 10.5, y0: 58, ax: 6.4, ay: 13, w1: 0.0123, w2: 0.0071, p1: 0.3, p2: 1.7 },
    { x0: 10.0, y0: 124, ax: 6.0, ay: 13, w1: 0.0097, w2: 0.0083, p1: 2.1, p2: 0.4 },
    { x0: 10.5, y0: 176, ax: 6.0, ay: 5.5, w1: 0.0111, w2: 0.0131, p1: 4.0, p2: 2.6 },
  ];
  const K = { R: 1.45, RIM: 1.7, DRAIN: 0.72, GRACE: 0.18, NEAR: 4.5, GRID: 3, POOL: 49, WALK_V: 0.035, FETCH_V: 1.45, BACK_S: 6 };
  const P = {};   // on the wall: worked out from RIFT100's own plan when the lane is cut (door, front, trooper, masks)

  // ---------------------------------------------------------------- the pictures (code only, fixed patterns)
  const h2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  function art() {
    if (typeof Engine === 'undefined' || !Engine.addSprite || typeof document === 'undefined') return;
    const canvas = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); fn(x, w, h); return x; };
    const add = (name, w, h, hs, fn) => { if (Engine.sprites[name]) return; const x = canvas(w, h, fn); Engine.addSprite(name, { w, h, hs, cx: 0.5, dy: 0, data: new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0)) }); };
    const px = (x, c, i, j, w, h) => { x.fillStyle = c; x.fillRect(i, j, w || 1, h || 1); };
    // a cloud of midges: twenty-odd dark specks in a loose ball, nothing else
    add('p114e_midges', 32, 32, 0.32, (x) => { for (let k = 0; k < 26; k++) { const a = h2(k, 1) * PI * 2, r = Math.sqrt(h2(k, 2)) * 13; px(x, `rgba(34,36,40,${(0.55 + h2(k, 3) * 0.4).toFixed(2)})`, (16 + Math.cos(a) * r) | 0, (16 + Math.sin(a) * r * 0.7) | 0, 1, 1); } });
    // a well-peg: an oak peg, a grey rag hanging straight down from its head, a lead weight at its foot
    add('p114e_peg', 16, 40, 0.42, (x) => { px(x, '#6a5238', 7, 4, 3, 32); px(x, '#8a6e4c', 7, 4, 1, 32); px(x, '#9aa0a8', 3, 6, 6, 13); px(x, '#7e848c', 4, 18, 4, 3); px(x, '#c0c4ca', 3, 6, 6, 1); px(x, '#5c6068', 4, 34, 9, 5); px(x, '#9a9ea6', 4, 34, 9, 1); });
    // a lead mask, lying on the rock: a dull grey oval pressed to a face, the brow and the nose standing up, no holes
    add('p114e_mask', 32, 20, 0.22, (x) => { x.fillStyle = '#7c8088'; x.beginPath(); x.ellipse(16, 11, 12, 8, 0, 0, PI * 2); x.fill(); x.fillStyle = '#a4a8b0'; x.fillRect(7, 6, 18, 2); x.fillRect(15, 7, 2, 7); x.fillStyle = '#5c6068'; x.fillRect(9, 9, 5, 1); x.fillRect(18, 9, 5, 1); x.fillRect(13, 15, 6, 1); x.fillStyle = 'rgba(200,204,210,0.5)'; x.fillRect(10, 5, 8, 1); });
    // the masks on their nails beside the postern: three, or four once the one from the rock is hung
    const masks = (n) => (x) => { for (let k = 0; k < n; k++) { const cx = 7 + k * 12; px(x, '#2a2c30', cx + 3, 2, 2, 3); x.fillStyle = '#5c6068'; x.beginPath(); x.ellipse(cx + 4, 13, 5, 7, 0, 0, PI * 2); x.fill(); px(x, '#80848c', cx, 9, 8, 1); px(x, '#80848c', cx + 3, 10, 2, 5); px(x, '#3c4048', cx + 1, 11, 2, 1); px(x, '#3c4048', cx + 5, 11, 2, 1); } };
    add('p114e_masks3', 56, 24, 0.3, masks(3)); add('p114e_masks4', 56, 24, 0.3, masks(4));
    // a Lead Brother near to: tall, a robe of dull lead-grey cloth hanging straight in heavy folds, the hood deep; turned a
    // little toward the edge, so that the sheet of hammered lead over his face shows in the hood's mouth, no holes in it
    add('p114e_brother', 64, 156, 1.62, (x) => {
      const poly = (c, pts) => { x.fillStyle = c; x.beginPath(); x.moveTo(pts[0], pts[1]); for (let k = 2; k < pts.length; k += 2) x.lineTo(pts[k], pts[k + 1]); x.closePath(); x.fill(); };
      poly('#62656e', [9, 155, 13, 104, 16, 60, 20, 49, 27, 44, 38, 44, 45, 49, 49, 60, 52, 104, 56, 155]);       // the robe, sloping from the shoulders
      for (let i = 14; i < 54; i += 6) { px(x, 'rgba(40,42,48,0.42)', i + ((h2(i, 2) * 2) | 0), 96, 2, 58); px(x, 'rgba(150,154,166,0.18)', i + 2, 98, 1, 54); }
      px(x, 'rgba(36,38,44,0.6)', 9, 150, 47, 6);                                                          // the hem, dark with dust
      poly('#575a63', [17, 62, 22, 52, 32, 76, 42, 52, 47, 62, 44, 96, 32, 100, 20, 96]);                   // the sleeves, the hands hidden in them
      px(x, 'rgba(30,32,38,0.55)', 31, 76, 2, 24); px(x, 'rgba(150,154,166,0.2)', 19, 64, 1, 30); px(x, 'rgba(150,154,166,0.2)', 45, 64, 1, 30);
      x.fillStyle = '#585b64'; x.beginPath(); x.moveTo(19, 52); x.lineTo(21, 20); x.quadraticCurveTo(33, 3, 45, 20); x.lineTo(46, 52); x.closePath(); x.fill();   // the hood
      x.fillStyle = '#1e2024'; x.beginPath(); x.moveTo(31, 50); x.lineTo(33, 22); x.quadraticCurveTo(40, 13, 45, 24); x.lineTo(45, 50); x.closePath(); x.fill();   // its mouth
      x.fillStyle = '#8a8e98'; x.beginPath(); x.moveTo(35, 47); x.lineTo(36, 28); x.quadraticCurveTo(40, 21, 44, 29); x.lineTo(43, 47); x.closePath(); x.fill();  // the lead
      px(x, '#b4b8c2', 36, 31, 7, 1); px(x, '#a4a8b2', 41, 32, 2, 8); px(x, '#6a6e78', 37, 35, 3, 1); px(x, '#6a6e78', 37, 42, 5, 1);   // brow, nose, the shut line of a mouth
      for (let k = 0; k < 6; k++) px(x, 'rgba(200,204,214,0.35)', 35 + ((h2(k, 9) * 8) | 0), 29 + ((h2(k, 4) * 16) | 0), 1, 1);   // the hammer-marks
      px(x, 'rgba(170,174,186,0.25)', 21, 22, 2, 30);                                                       // the hood's light edge
    });
    add('p114e_none', 4, 4, 0.1, () => {});
  }

  // ---------------------------------------------------------------- items, the trooper
  function defs() {
    if (typeof ITEMS !== 'undefined') {
      if (!ITEMS.q_p114e_pegs) ITEMS.q_p114e_pegs = { name: TX.pegsItem, sprite: 'loot', key: true, value: 0, desc: TX.pegsDesc };
      if (!ITEMS.v_p114e_mask) ITEMS.v_p114e_mask = { name: TX.maskItem, sprite: 'gear', valuable: true, value: 0, desc: TX.maskDesc };
    }
    try { if (typeof ICONS !== 'undefined' && ICONS.PIX) {
      if (!Object.prototype.hasOwnProperty.call(ICONS.PIX, 'q_p114e_pegs')) ICONS.PIX.q_p114e_pegs = (d) => { for (const o of [5, 11, 17]) { d.layer('#7a5e40').rect(o, 3, 2.4, 16); d.layer('#a4aab2').rect(o - 2, 4, 3.4, 6); d.layer('#5c6068', { shiny: 1 }).rect(o - 1, 17.5, 4.4, 3); } };
      if (!Object.prototype.hasOwnProperty.call(ICONS.PIX, 'v_p114e_mask')) ICONS.PIX.v_p114e_mask = (d) => { d.layer('#7c8088', { shiny: 1 }).rrect(5, 3, 14, 18); d.layer('#a4a8b0').rect(6, 8, 12, 1.4); d.layer('#a4a8b0').rect(11.3, 8, 1.4, 7); d.layer('#5c6068').rect(7.5, 10.5, 3.5, 1); d.layer('#5c6068').rect(13, 10.5, 3.5, 1); d.layer('#5c6068').rect(9.5, 17, 5, 1); };
    } } catch (e) { warnOnce('icons', e); }
    if (typeof NPCS !== 'undefined' && !NPCS.p114e_trooper) {
      NPCS.p114e_trooper = { name: TX.nameTrooper, sprite: 'p100_tr_c', portrait: 'townsman', tier: 'low',
        greet: { polite: TX.greetPolite, normal: TX.greetNormal, blunt: TX.greetBlunt },
        topics: { [TX.tPostern]: TX.aPostern, [TX.tWells]: TX.aWells, [TX.tBrothers]: TX.aBrothers } };
    }
  }

  // ---------------------------------------------------------------- on the wall: Tower Six's lane, its postern, the trooper, the masks
  function onWall(w) {
    if (!w || w._p114e || !w._p100 || typeof RIFT100 === 'undefined') return false; w._p114e = true;
    const R = RIFT100, kind = w._p100.kind, Wm = w.w, L = w.ensureLvls(), RC = R.RC;
    const lane = new Uint8Array(Wm * w.h);
    const cut = (i, j) => { if (i < 1 || j < 1 || i >= Wm - 1 || j >= w.h - 1) return; const k = j * Wm + i; if (kind[k] === 3 || kind[k] === 4 || kind[k] === 5 || kind[k] === 10 || lane[k]) return; w.set(i, j, null); if (w.smooth) w.smooth[k] = 0; L[k] = 0; w.setFloor(i, j, 1); kind[k] = 6; lane[k] = 1; };
    // the lane: from the mooring-yard's north-east corner to the foot of Tower Six, two cells wide
    const a = R.pol(RC - 20.5, 7.0), b = R.pol(RC - 8.2, 9.0), n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 3);
    for (let s = 0; s <= n; s++) { const t = s / n, x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) if (Math.hypot(di, dj) <= 1.2) cut((x + di) | 0, (y + dj) | 0); }
    // and a little yard at the tower's foot
    for (let j = 0; j < w.h; j++) for (let i = 0; i < Wm; i++) { const r = R.rOf(i + 0.5, j + 0.5), d = R.degOf(i + 0.5, j + 0.5); if (r >= RC - 11 && r < RC - 7.2 && d >= 7.7 && d <= 10.3) cut(i, j); }
    // the postern: the first wall cell on the tower's ray beside the yard
    let door = null;
    for (let r = RC - 7.6; r < RC - 4.5 && !door; r += 0.25) {
      const [x, y] = R.pol(r, 9.0), i = x | 0, j = y | 0, k = j * Wm + i; if (kind[k] !== 3) continue;
      for (const [di, dj] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) { const nk = (j + dj) * Wm + i + di; if (lane[nk]) { door = { at: [i, j], front: [i + di + 0.5, j + dj + 0.5], dir: Math.atan2(dj, di) }; break; } }
    }
    if (!door) { warnOnce('lane', 'no place for the postern'); return false; }
    P.door = door.at; P.front = door.front; P.dir = door.dir; P.lane = lane;
    w.set(door.at[0], door.at[1], DOOR({ tex: 't_p100_door', portal: { map: EDGE, x: E0.spawn[0], y: E0.spawn[1], dir: 0, _p114e: true }, label: TX.postern, locked: 'p100_subj', lockMsg: TX.posternShut })); w.setLvl(door.at[0], door.at[1], 0);
    // the trooper and the masks on their nails, a little off the door
    const back = [-Math.cos(door.dir), -Math.sin(door.dir)], side = [-back[1], back[0]];
    P.trooper = [door.front[0] - back[0] * -1.4 + side[0] * 1.4, door.front[1] - back[1] * -1.4 + side[1] * 1.4];
    P.masks = [door.front[0] - side[0] * 1.3 - back[0] * 0.35, door.front[1] - side[1] * 1.3 - back[1] * 0.35];
    const base = w.baseCount != null ? w.baseCount : w.entities.length; let added = 0;
    if (typeof NPCS !== 'undefined' && NPCS.p114e_trooper) { w.entities.splice(base + added, 0, { kind: 'npc', id: 'p114e_trooper', x: P.trooper[0], y: P.trooper[1], sprite: NPCS.p114e_trooper.sprite, scale: 1, solid: true, radius: 0.35, facing: Math.atan2(door.front[1] - P.trooper[1], door.front[0] - P.trooper[0]) }); added++; }
    w.entities.splice(base + added, 0, { kind: 'deco', sprite: 'p114e_masks3', x: P.masks[0], y: P.masks[1], scale: 1, solid: false, radius: 0.1, yOff: -0.45, label: TX.masks, _decor: true, _p114e: 'masks' }); added++;
    w.baseCount = base + added;
    // the brazier at the foot of Tower Six (Book Three, Part One, 1842; placed by js/roads128.js in the built-up ground
    // beside it): the lane now reaches the tower's foot, so it stands there, against the tower's wall, clear of the postern
    try {
      const br = w.entities.find((e) => e && e._p128 === 'brazier6');
      if (br) {
        const want = [door.front[0] - side[0] * 2.6, door.front[1] - side[1] * 2.6]; let best = null, bd = 1e9;
        for (let j = 0; j < w.h; j++) for (let i = 0; i < Wm; i++) {
          const k = j * Wm + i; if (!lane[k]) continue;
          if (![[1, 0], [-1, 0], [0, 1], [0, -1]].some(([di, dj]) => kind[(j + dj) * Wm + i + di] === 3)) continue;
          if (Math.hypot(i + 0.5 - door.front[0], j + 0.5 - door.front[1]) < 1.6 || Math.hypot(i + 0.5 - P.trooper[0], j + 0.5 - P.trooper[1]) < 1.2 || Math.hypot(i + 0.5 - P.masks[0], j + 0.5 - P.masks[1]) < 0.9) continue;
          const d = Math.hypot(i + 0.5 - want[0], j + 0.5 - want[1]); if (d < bd) { bd = d; best = [i, j]; }
        }
        if (best) { br.x = best[0] + 0.5; br.y = best[1] + 0.5; P.brazier = [br.x, br.y]; }
      }
    } catch (e) { warnOnce('brazier', e); }
    return true;
  }

  // ---------------------------------------------------------------- building the Edge
  function buildEdge() {
    const m = new GameMap(EDGE, TX.name, EW, EH, { floor: 't_p113t_rock', ceil: null, floorTextures: ['t_p113t_rock', 't_p113t_rockrut', 't_p100_not'], fogDist: 150, fogColor: [118, 120, 126], ambient: 0.95, music: 'inside', danger: 0,
      spawn: { x: E0.spawn[0], y: E0.spawn[1], dir: 0 } });
    m.bright = true;
    const L = m.ensureLvls(); m.ensureVerts();
    m.setSide(0, 0, EW - 1, EH - 1, 't_p113t_rockface');
    for (let j = 0; j < EH; j++) {
      m.block(0, j, (j % 3) ? 't_p100_obsidian' : 't_p100_cable', 9.0, { capTex: 't_p100_walk' });   // the wall's outer foot
      for (let i = LIP; i < EW; i++) { L[j * EW + i] = -40; m.setFloor(i, j, 2); }                // the not-colour: nobody steps onto it
    }
    for (const i of [1, 2, 3, 4, 5]) m.block(i, 0, 't_p100_obsidian', 9.0, { capTex: 't_p100_walk' });   // the ends: the wall turns out to the lip
    for (const i of [1, 2, 3, 4, 5]) m.block(i, EH - 1, 't_p100_obsidian', 9.0, { capTex: 't_p100_walk' });
    for (let i = 6; i < LIP; i++) { m.block(i, 0, 't_p113t_rockface', 1.6, { capTex: 't_p113t_rock' }); m.block(i, EH - 1, 't_p113t_rockface', 1.6, { capTex: 't_p113t_rock' }); }
    m.set(E0.door[0], E0.door[1], DOOR({ tex: 't_p100_door', portal: { map: MAP, x: 0, y: 0, dir: 0, _p114eBack: true }, label: TX.posternBack }));
    const look = (k, sprite, at, extra) => m.deco(sprite, at[0], at[1], Object.assign({ radius: 0.1, scale: 1, solid: false, label: TX[k], _p114e: k }, extra || {}));
    for (const e of E0.edge) look('edge', 'p114e_none', e);
    for (const r of E0.rocks) look('rock', 'p114e_none', r);
    E0.brothers.forEach((b, n) => m.add({ kind: 'deco', sprite: 'p114e_brother', x: b[0], y: b[1], scale: 1, solid: false, radius: 0.05, label: TX.brother, _decor: true, _p114e: 'brother' + n, facing: 0 }));
    // the two reliefs, waiting inside till the wells are pegged; the pegs, laid out of sight till set; the mask
    for (const n of [0, 1]) m.add({ kind: 'deco', sprite: 'p114e_brother', x: E0.spawn[0] + 0.6, y: E0.spawn[1] + (n ? 0.7 : -0.7), scale: 1, solid: false, radius: 0.05, label: TX.brother, _decor: true, _p114e: 'relief' + n, hidden: true });
    for (const n of [0, 1, 2]) m.add({ kind: 'deco', sprite: 'p114e_peg', x: 2, y: 2 + n, scale: 1, solid: false, radius: 0.05, label: TX.peg, _decor: true, _p114e: 'peg' + n, hidden: true });
    m.add({ kind: 'item', item: 'v_p114e_mask', sprite: 'p114e_mask', x: 2, y: 5, scale: 0.6, solid: false, radius: 0.2, hidden: true, _p114e: 'mask' });
    // the midges: a small pool that follows you, set on a fixed grid of the rock, so they never swim
    for (let n = 0; n < K.POOL; n++) m.add({ kind: 'deco', sprite: 'p114e_midges', x: 2, y: 2, scale: 0.55, solid: false, radius: 0.01, yOff: -0.28, nopick: true, _decor: true, _p114e: 'midge', _n: n, hidden: true });
    m.baseCount = m.entities.length;
    return m;
  }

  // ---------------------------------------------------------------- joined into the world
  function join(maps) {
    if (!maps || maps[EDGE] || !maps[MAP] || typeof GameMap === 'undefined' || typeof RIFT100 === 'undefined' || !maps.p113_tip) return false;
    defs();
    if (!onWall(maps[MAP])) return false;
    maps[EDGE] = buildEdge();
    const back = maps[EDGE].cells[E0.door[1] * EW + E0.door[0]]; if (back && back.portal) { back.portal.x = P.front[0]; back.portal.y = P.front[1]; back.portal.dir = P.dir + PI; }
    try { if (typeof POST !== 'undefined' && POST.config && POST.config.grade && POST.config.gradePresets && POST.config.gradePresets.p100_grey && !POST.config.grade[EDGE]) POST.config.grade[EDGE] = 'p100_grey'; } catch (e) { warnOnce('grade', e); }
    if (typeof RIFT100.addZone === 'function') RIFT100.addZone({ map: EDGE, on: () => true, out: () => [1, 0] });
    try { if (typeof SOULS91 !== 'undefined' && SOULS91.GROUPS && SOULS91.GROUPS.m && !SOULS91.GROUPS.m.maps.includes(EDGE)) SOULS91.GROUPS.m.maps.push(EDGE); } catch (e) { warnOnce('souls', e); }
    try { if (typeof REFUSAL114 !== 'undefined') REFUSAL114.addOutside(EDGE, () => ({ map: MAP, x: P.front[0], y: P.front[1], dir: P.dir + PI })); } catch (e) { warnOnce('refusal', e); }
    return true;
  }

  // ================================================================ play
  const f = () => G.flags;
  const fint = (k, max) => { const v = Number(f()[k]); return Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0; };
  const say = (t, cls, ms) => { try { msg(t, cls || '', ms || 6000); } catch (e) { /* quiet */ } };
  const fmt = (s, ...a) => String(s).replace(/\{(\d)\}/g, (_, i) => String(a[+i]));
  const here = (id) => typeof G !== 'undefined' && G.map && G.mapId === id && G.map.id === id;
  const seen = (bit) => !!(fint('p114e_seen', 0xffff) & bit), mark = (bit) => { f().p114e_seen = fint('p114e_seen', 0xffff) | bit; };
  const once = (bit, t, cls, ms) => { if (seen(bit)) return false; mark(bit); say(t, cls, ms); return true; };
  const pegs = () => fint('p114e_pegs', 7), given = () => fint('p114e_give', 1) === 1, crossed = () => fint('p114e_k', 1) === 1;
  const pegCount = () => (pegs() & 1) + ((pegs() >> 1) & 1) + ((pegs() >> 2) & 1);
  const ent = (k) => (G.ents || []).find((e) => e && e._p114e === k);
  const has = (id) => { try { return G.has(id); } catch (e) { return false; } };
  const give = (id) => { try { G.give(id, 1); } catch (e) { warnOnce('give', e); } };
  const takeAway = (id) => { try { while (G.has(id)) G.take(id); } catch (e) { warnOnce('take', e); } };
  // the world's clock in seconds of play: the wells drift by it, so they are where they are whether you watch or not
  const worldT = () => ((Math.floor(Number(G.day) || 0) * 24) + ((Number(G.tod) || 0) % 1) * 24) * 90;
  function wellAt(n, t) { const w = WELLS[n], T = t == null ? worldT() : t; return [w.x0 + w.ax * Math.sin(T * w.w1 + w.p1), w.y0 + w.ay * Math.sin(T * w.w2 + w.p2)]; }
  function wellUnder(x, y, t, pad) { for (let n = 0; n < WELLS.length; n++) { const c = wellAt(n, t); if (Math.hypot(x - c[0], y - c[1]) < K.R + (pad || 0)) return n; } return -1; }
  // ---- the light: the stage's own (the wall's curve by the hour)
  function edgeLight(force) {
    const m = G.maps && G.maps[EDGE], R = typeof RIFT100 !== 'undefined' ? RIFT100 : null; if (!m || !R || !R.wallDay || !R.LIGHT) return;
    if (!m._p114day) m._p114day = { dist: m.fogDist };
    const LT = R.LIGHT, k = R.wallDay(G.tod), a = R.wallAmbient(G.tod), lerp = (n, d) => n + (d - n) * k;
    if (!force && Math.abs(a - (m.ambient || 0)) < 0.005 && !(k === 1 && m.ambient !== LT.DAY)) return;
    m.ambient = a;
    m.fogColor = k === 1 ? LT.FOG_DAY.slice() : LT.FOG_DAY.map((c, i) => Math.round(lerp(LT.FOG_NIGHT[i], c)));
    m.fogDist = k === 1 ? m._p114day.dist : lerp(LT.DIST_NIGHT, m._p114day.dist);
    m.bright = a >= LT.BRIGHT_UNDER;
    if (here(EDGE) && Engine.setMap) { const cam = Object.assign({}, Engine.cam); Engine.setMap(m); Object.assign(Engine.cam, cam); }
  }
  // ---- where things stand, from the flags (on entering, and when they change)
  function pegPos(n) { const v = fint('p114e_pg' + (n + 1), 200000); return v ? [Math.floor(v / 1000) / 4, (v % 1000) / 4] : null; }
  function sync() {
    try {
      const w = G.maps && G.maps[MAP];
      if (w) { const mk = w.entities.find((e) => e && e._p114e === 'masks'); if (mk) mk.sprite = fint('p114e_mask', 3) === 3 ? 'p114e_masks4' : 'p114e_masks3'; }
      const m = G.maps && G.maps[EDGE]; if (!m) return;
      for (const e of m.entities) {
        if (!e || !e._p114e) continue;
        if (/^peg\d$/.test(e._p114e)) { const n = +e._p114e[3], p = (pegs() & (1 << n)) ? pegPos(n) : null; e.hidden = !p; if (p) { e.x = p[0]; e.y = p[1]; } }
        if (e._p114e === 'mask') { const p = maskAt(); e.hidden = !(fint('p114e_mask', 3) === 1 && p); if (p) { e.x = p[0]; e.y = p[1]; } }
        if (/^relief\d$/.test(e._p114e) && !relief.on) e.hidden = true;
      }
    } catch (e) { warnOnce('sync', e); }
  }
  const maskAt = () => { const v = fint('p114e_mpos', 200000); return v ? [Math.floor(v / 1000) / 4, (v % 1000) / 4] : null; };
  // ---- the midges: the pool set on the fixed grid round you, each hidden where a well lies under it
  let clock = 0;
  function midges() {
    const c = Engine.cam, g = K.GRID, side = Math.round(Math.sqrt(K.POOL)), half = (side - 1) / 2;
    const gx0 = Math.round(c.x / g) - half, gy0 = Math.round(c.y / g) - half, t = worldT();
    for (const e of G.ents) {
      if (!e || e._p114e !== 'midge') continue;
      const gx = gx0 + (e._n % side), gy = gy0 + Math.floor(e._n / side);
      const x = gx * g + 0.5 + (h2(gx, gy) - 0.5) * 1.6, y = gy * g + 0.5 + (h2(gy, gx + 7) - 0.5) * 1.6;
      if (x < 1.2 || x > LIP - 0.6 || y < 1.2 || y > EH - 1.2) { e.hidden = true; continue; }
      e.hidden = wellUnder(x, y, t, 0.35) >= 0;
      e.x = x + Math.sin(clock * 1.3 + e._n) * 0.12; e.y = y + Math.cos(clock * 1.1 + e._n * 1.7) * 0.12; e.yOff = -0.28 + Math.sin(clock * 0.9 + e._n * 0.7) * 0.05;
    }
  }
  // ---- the wells: into one and you are dry
  let inWellT = 0;
  function wells(dt) {
    const c = Engine.cam, p = G.player, n = wellUnder(c.x, c.y);
    if (n < 0) { inWellT = 0; return; }
    inWellT += dt; if (inWellT < K.GRACE) return;
    if (inWellT - dt < K.GRACE) { say(TX.inWell, 'bad', 5000); try { Audio_.sfx.hurt && Audio_.sfx.hurt(); } catch (e) { /* no sound */ } }
    p.hp = (Number(p.hp) || 0) - (Number(p.hpMax) || 10) * K.DRAIN * dt;
    if (p.hp <= 0) { p.hp = 0; inWellT = 0; try { die(TX.dry); } catch (e) { warnOnce('die', e); } }
  }
  // ---- the pegs: Use at a rim with nothing else in front of you
  function tryPeg() {
    if (!here(EDGE) || !given() || pegCount() >= 3 || G.state !== 'play' || G.dead) return false;
    const c = Engine.cam, t = worldT();
    let best = -1, bd = 1e9;
    for (let n = 0; n < WELLS.length; n++) { const w = wellAt(n, t), d = Math.hypot(c.x - w[0], c.y - w[1]); if (d < bd) { bd = d; best = n; } }
    if (best < 0) return false;
    if (pegs() & (1 << best)) { if (bd < K.R + K.RIM + 1) { say(TX.pegDone, '', 3500); return true; } say(TX.pegNone, '', 5000); return true; }
    if (bd >= K.R && bd <= K.R + K.RIM) {
      const w = wellAt(best, t), ux = (c.x - w[0]) / bd, uy = (c.y - w[1]) / bd, px0 = w[0] + ux * (K.R + 0.3), py0 = w[1] + uy * (K.R + 0.3);
      f()['p114e_pg' + (best + 1)] = Math.round(px0 * 4) * 1000 + Math.round(py0 * 4);
      f().p114e_pegs = pegs() | (1 << best);
      say(fmt(TX.pegSet, pegCount()), 'good', 6000);
      try { RIFT100.talk(); } catch (e) { /* not talking */ }
      if (pegCount() >= 3) settle(best);
      sync(); return true;
    }
    say(bd < K.R + K.NEAR ? TX.pegClose : TX.pegNone, '', 5000); return true;
  }
  // ---- crossed: the reliefs come out, and the mask is where the last well lay
  const relief = { on: false, t: 0 };
  function settle(last) {
    f().p114e_k = 1;
    if (has('q_p114e_pegs')) takeAway('q_p114e_pegs');
    const w = wellAt(last); f().p114e_mpos = Math.round(Math.max(1.5, Math.min(LIP - 1.5, w[0])) * 4) * 1000 + Math.round(w[1] * 4); f().p114e_mask = 1;
    say(TX.crossed, 'good', 9000); setTimeout(() => { if (here(EDGE)) say(TX.maskFound, '', 9000); }, 2500);
    relief.on = true; relief.t = 0;
    try { if (typeof questXp === 'function') questXp(260); } catch (e) { /* no experience */ }
    sync();
  }
  function reliefs(dt) {
    if (!relief.on) return;
    relief.t += dt;
    const goals = [E0.brothers[0], E0.brothers[2]];
    for (const n of [0, 1]) {
      const e = ent('relief' + n); if (!e) continue;
      const g = goals[n], s0 = E0.spawn, k = Math.min(1, relief.t / 45), x = s0[0] + 0.6 + (g[0] - 1.2 - s0[0]) * k, y = s0[1] + (g[1] - s0[1]) * k;
      e.hidden = relief.t > 46; e.x = x; e.y = y;
    }
    if (relief.t > 46) relief.on = false;
  }
  // ---- the walker: once, the middle Brother walks, and the two either side bring him back
  const walker = { stage: 0, t: 0, x: E0.brothers[1][0], n: [E0.brothers[0][1], E0.brothers[2][1]] };
  function resetWalker() { walker.stage = 0; walker.t = 0; walker.x = E0.brothers[1][0]; walker.n = [E0.brothers[0][1], E0.brothers[2][1]]; placeBrothers(); }
  function placeBrothers() {
    const b0 = ent('brother0'), b1 = ent('brother1'), b2 = ent('brother2'); if (!b0 || !b1 || !b2) return;
    b1.x = walker.x; b0.y = walker.n[0]; b2.y = walker.n[1];
    b0.x = walker.stage >= 2 && walker.stage <= 3 ? E0.brothers[1][0] - 0.2 : E0.brothers[0][0];
    b2.x = walker.stage >= 2 && walker.stage <= 3 ? E0.brothers[1][0] - 0.2 : E0.brothers[2][0];
  }
  function walkerTick(dt, onEdgeFor) {
    const W2 = walker, mid = E0.brothers[1];
    if (W2.stage === 0) { if (onEdgeFor > 25 && !seen(4)) { mark(4); W2.stage = 1; W2.t = 0; say(TX.walk, 'warn', 7000); setTimeout(() => { if (here(EDGE) && walker.stage) say(TX.fetch, '', 7000); }, 5000); } return; }
    W2.t += dt;
    if (W2.stage === 1) {   // he walks, very slowly; they come along the lip
      W2.x = Math.min(LIP - 0.45, W2.x + K.WALK_V * dt);
      W2.n[0] = Math.min(mid[1] - 0.8, W2.n[0] + K.FETCH_V * dt); W2.n[1] = Math.max(mid[1] + 0.8, W2.n[1] - K.FETCH_V * dt);
      if (W2.n[0] >= mid[1] - 0.8 && W2.n[1] <= mid[1] + 0.8) { W2.stage = 2; W2.t = 0; }
    } else if (W2.stage === 2) {   // they take his arms and walk him back
      W2.x = Math.max(mid[0], W2.x - (dt / K.BACK_S) * 2.5);
      if (W2.t > K.BACK_S) { W2.stage = 3; W2.t = 0; say(TX.fetched, '', 9000); }
    } else if (W2.stage === 3) { W2.stage = 4; }
    else if (W2.stage === 4) {   // and go back to their own places
      W2.n[0] = Math.max(E0.brothers[0][1], W2.n[0] - K.FETCH_V * dt); W2.n[1] = Math.min(E0.brothers[2][1], W2.n[1] + K.FETCH_V * dt);
      if (W2.n[0] <= E0.brothers[0][1] && W2.n[1] >= E0.brothers[2][1]) W2.stage = 5;
    }
    placeBrothers();
  }
  let onEdgeFor = 0, arriveSaid = false;
  function tick(dt) {
    if (typeof G === 'undefined' || G.state !== 'play' || !G.player || G.dead || !G.flags) return;
    clock += dt;
    if (!here(EDGE)) { onEdgeFor = 0; return; }
    onEdgeFor += dt;
    edgeLight(false);
    if (!arriveSaid) { arriveSaid = true; once(1, TX.arrive, '', 11000); if (G.player.glassed) { const tb = fint('p113_tbits', 255); if (!(tb & 1)) { f().p113_tbits = tb | 1; say(TX.glass, 'warn', 8000); } } }
    midges(); wells(dt); reliefs(dt); walkerTick(dt, onEdgeFor);
    if (onEdgeFor > 12 && !seen(2) && given() && !crossed()) once(2, TX.midgeHint, '', 6000);
  }

  // ---------------------------------------------------------------- the trooper's subjects
  function askHook(t) {
    if (typeof DLG === 'undefined' || !DLG.npc || !DLG.ent || DLG.ent.id !== 'p114e_trooper') return false;
    if (t === TX.tWells) {
      if (crossed()) { DLG.log.push({ who: 'you', t: 'Tell me about ' + t + '.' }); DLG.log.push({ who: 'them', t: TX.aWellsDone }); return true; }
      if (given()) { DLG.log.push({ who: 'you', t: 'Tell me about ' + t + '.' }); DLG.log.push({ who: 'them', t: TX.aWellsGiven }); return true; }
      f().p114e_give = 1; give('q_p114e_pegs'); setTimeout(() => say(TX.gotPegs, 'good', 6000), 0); return false;   // the answer as written, then the pegs
    }
    if (t === TX.tMask && has('v_p114e_mask')) { takeAway('v_p114e_mask'); f().p114e_mask = 3; sync(); DLG.log.push({ who: 'you', t: 'Tell me about ' + t + '.' }); DLG.log.push({ who: 'them', t: TX.aMask }); delete NPCS.p114e_trooper.topics[TX.tMask]; return true; }
    return false;
  }
  function topicsNow() {
    try { const n = NPCS.p114e_trooper; if (!n) return; if (has('v_p114e_mask')) n.topics[TX.tMask] = TX.aMask; else delete n.topics[TX.tMask]; } catch (e) { warnOnce('topics', e); }
  }

  // ---------------------------------------------------------------- wiring
  function wire() {
    defs();   // (the pictures are drawn the first time the Watch is entered: nothing of this place is needed before)
    if (typeof buildAllMaps === 'function') { const _b = buildAllMaps; buildAllMaps = function () { const maps = _b.apply(this, arguments); try { join(maps); } catch (e) { warnOnce('build', e); } return maps; }; }
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function (id) {
      try { if (id === EDGE || id === MAP) art(); if (id === EDGE && G.maps && G.maps[EDGE]) edgeLight(true); } catch (e) { warnOnce('light', e); }
      const r = _l.apply(this, arguments);
      try { inWellT = 0; arriveSaid = false; if (walker.stage && walker.stage < 5) resetWalker(); if (id !== EDGE) relief.on = false; sync(); if (id === EDGE) { resetWalker(); if (walker.stage === 0 && seen(4)) walker.stage = 5; } } catch (e) { warnOnce('load', e); }
      return r; }; }
    if (typeof update === 'function') { const _u = update; update = function (dt) { const r = _u.apply(this, arguments); try { tick(Number(dt) || 0); } catch (e) { warnOnce('tick', e); } return r; }; }
    if (typeof interact === 'function') { const _i = interact; interact = function () {
      try { if (here(EDGE) && given() && pegCount() < 3) { const e = Engine.pick(G.ents, typeof USE_RANGE === 'number' ? USE_RANGE : 2); if (!e || e.hidden || (e.kind === 'deco' && !e.use && e._decor)) { if (tryPeg()) return undefined; } } } catch (err) { warnOnce('peg', err); }
      return _i.apply(this, arguments); }; }
    if (typeof talk === 'function') { const _tk = talk; talk = function () { try { topicsNow(); } catch (e) { warnOnce('talk', e); } return _tk.apply(this, arguments); }; }
    if (typeof askTopic === 'function') { const _a = askTopic; askTopic = function (t) { try { if (askHook(t)) { try { renderDialogue(); } catch (e) { /* redrawn later */ } return undefined; } } catch (e) { warnOnce('ask', e); } return _a.apply(this, arguments); }; }
    if (typeof pickUp === 'function') { const _p = pickUp; pickUp = function (e) { const r = _p.apply(this, arguments); try { if (e && e._p114e === 'mask' && has('v_p114e_mask')) { f().p114e_mask = 2; sync(); } } catch (err) { warnOnce('pick', err); } return r; }; }
  }
  if (typeof window !== 'undefined') wire();

  return { TX, TEXTS, MAP, EDGE, EW, EH, LIP, E0, WELLS, K, P, join, onWall, buildEdge, tick, tryPeg, wellAt, wellUnder, worldT, sync, settle, askHook, topicsNow, edgeLight,
    state: () => ({ walker: Object.assign({}, walker), relief: Object.assign({}, relief), inWellT, onEdgeFor }), resetWalker, reset: () => { resetWalker(); relief.on = false; inWellT = 0; onEdgeFor = 0; arriveSaid = false; } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = EDGE114;
if (typeof window !== 'undefined') window.EDGE114 = EDGE114;
