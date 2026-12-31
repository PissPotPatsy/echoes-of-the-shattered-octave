// ============================================================
//  battery147 — Phase 147 (P4.4, the Rift's smaller places): inside a battery, and the Chaplain's Sermon (7 Dec 2026)
//
//  The plan's seven smaller places of the Rift (Phase 89), checked against the books and against Phases 100, 113, 114:
//  the Shelf is the book's own reveal and the traveller is never told what is under the lip (Phase 113's rule, ruled 22
//  Nov); the Discharge is built (114c); the Quartermaster's stores are built (113 A); the rotation road was ruled out on
//  26 Nov (the Redoubt is reached by air, 114); the plain's camp is the Arbiter's ship of Ashfall, after the game's season.
//  Two are left, and both are the books': the inside of a battery, and the Sermon in a footlocker. Record: story/Game
//  Layer/Phase 147 - The Rift's smaller places (record).md.
//
//  CANON. Battery Six (Book Three, Part One, ch. 3, 1119 to 1171): "a round room of obsidian at the top of Tower Six,
//  open to the east under its lead hood. It held one gun: the great flared brass mouth, nine feet across, mounted on an
//  iron carriage on a rail that ran round the room, pointing out over the edge of the world. Behind it was a nest of pipes
//  and valves and a long brass cylinder like a ship's boiler, and a crew of twelve in lead coats: a sergeant at the breech,
//  another at the elevation-wheel, two men at the treadle of a leather bellows the size of a cart, and to one side, at a
//  little brass desk with a row of dials, a woman with a pair of ear-cups made of lead ... All of them talking." ... "Elevation four and a quarter" ...
//  "The woman at the dials took off the lead ear-cups and looked at them and put them on again." The wall is the crews'
//  at the Refusal (Phase 114a, approved 5 Dec): the battery is registered with REFUSAL114 as theirs for the half-hour.
//  The Sermon (Vol II, Null-Watch): "Chaplain of the Hollow Sermon (name expunged, executed 318). Dead three hundred
//  years, and his text is in every footlocker in the garrison, and command knows, and command stopped confiscating it
//  in 411." Scene hook 4: "The party finds the Hollow Sermon in a dead man's footlocker and reads it, and it is good,
//  and that is the problem." Vol I (318): the eighth Anchor "is not a law but a mercy, and ... the world's suffering is a
//  sustain that ought to be released". On the Watch it is "the Sermon of the Chaplain" (Phase 100): seven words are not
//  said where glass can hear (the test lists them, as Phases 113 and 114 do), and one of them is in the Sermon's other name.
//  "Gone to listen" (Vol II, Dialect); the Discharge needs a body (Vol VI).
//  INVENTED [PROPOSED]: Sergeant Thirty-Three and Forty-One at the dials, their words; the room's layout; the talk-roster;
//  the chalk on the wheel; One-Sixty-Two's bunk and footlocker; every word of the Sermon and the pencil under it.
//
//  Seams: buildAllMaps (the battery's map, built with Math.random held; the stair door on the wall-walk at Tower Six;
//  the footlocker in the Talking Halls), useDeco, loadMap (the crew's coats are RIFT100's own pictures), REFUSAL114.
//  Flags: p147_up (the battery seen, 0/1), p147_sermon (the Sermon read, 0/1). Nothing hostile; nothing decided by chance.
// ============================================================
'use strict';

const BATTERY147 = (function () {
  const PI = Math.PI;
  const BATT = 'p147_battery', WALLMAP = 'p100_wall', HALLSMAP = 'p100_halls';
  const BW = 11, BH = 11, C = 5.5, RAD = 4.6;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('battery147: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const F = () => G.flags;
  const int = (k) => (hasG() ? Number(F()[k]) | 0 : 0);
  const say = (t, cls, ms) => { try { if (typeof msg === 'function') msg(t, cls || '', ms || 6000); } catch (e) { /* cosmetic */ } };

  // ---------------------------------------------------------------- text (French: tools/i18n/p147-battery.tsv)
  const TEXTS = [];
  const S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    name: S('Null-Watch: Battery Six'),
    stair: S('Tower Six: the stair up to the battery'),
    down: S('Down the tower stair to the wall-walk'),
    arrive: S('Up the stair inside the obsidian, round and round, and out into the battery: a round room at the top of Tower Six, open to the east under its lead hood. Twelve people in lead coats, all of them talking.'),
    gun: S('The gun: a flared brass mouth nine feet across, on an iron carriage that runs round the room on a rail, pointing out over the edge of the world. It does not throw shot. It throws noise.'),
    cylinder: S('A long brass cylinder like a ship\'s boiler, in a nest of pipes and valves. It is cold now. At the Refusal it hums, and the hum is not a note. It is every note at once.'),
    bellows: S('The bellows: leather, the size of a cart, worked by a treadle. Two troopers sit on the treadle-bar with their boots up, talking about onions, waiting for the morning.'),
    wheel: S('The elevation-wheel, brass, rubbed bright by hands. A chalk mark on the rim says four and a quarter.'),
    dials: S('A little brass desk of dials, three needles under glass, and on it a pair of lead ear-cups.'),
    roster: S('The battery\'s talk-roster: twelve rota-numbers in pairs, and against each pair its subject for the day. Onions. The days of the week. Cable-eyes. The price of lamp-oil. Against the last pair somebody has written ONIONS AGAIN.'),
    hood: S('The battery is open to the east under its hood. Beyond the parapet there is nothing to look at, and you find you are looking at your own feet.'),
    // Sergeant Thirty-Three, at the breech
    n33: S('Sergeant Thirty-Three'),
    g33p: S('"Keep talking, stranger, you\'re in a battery. Thirty-Three. I have the breech. You want to see the gun, you see it from by the cylinder, and you talk while you look."'),
    g33n: S('"Keep talking. Thirty-Three, at the breech. Don\'t touch the wheel."'),
    g33b: S('"You\'re quiet. Don\'t be quiet in my battery."'),
    t33gun: S('The gun'), a33gun: S('"Nine feet across the mouth. She goes round the room on the rail, so we can lay her where the General wants her, and the General lays her by ear. Four and a quarter, mostly. Some mornings four."'),
    t33ref: S('The Refusal'), a33ref: S('"Every dawn. You won\'t be up here for it: the wall is the crews\' at that hour, and that is not a rule I bend for anybody. You\'ll hear it. Everybody hears it. Then we have breakfast."'),
    t33crew: S('Your crew'), a33crew: S('"Twelve. Two on the bellows, one on the wheel, me at the breech, Forty-One at the dials, and the rest on the valves and talking. Mostly talking. If anybody in this room goes quiet I ring for them before I look. Before. That is the order, and they would do the same for me."'),
    // Forty-One, at the dials
    n41: S('Forty-One, at the dials'),
    g41p: S('"Forty-One. Dials. Mind my cups." She taps the lead ear-cups on the desk with one finger.'),
    g41n: S('"—and that one is the pressure, and that one is the pressure as well, because the first one lies. Forty-One. Hello."'),
    g41b: S('"Don\'t lean on the desk."'),
    t41dials: S('The dials'), a41dials: S('"Pressure, and the other pressure, and the hum. When the hum crosses the red I put my hand up, and the room goes over to the days of the week, and Thirty-Three gives the word. That is the whole of my job. Putting my hand up at the right time."'),
    t41cups: S('The ear-cups'), a41cups: S('"Lead. For the roar. They don\'t keep it out, nothing keeps it out, but they keep it out of the middle of your head. I put them on at the hum and take them off after. Then I put them on again. It\'s quieter."'),
    jUp: S('I went up Tower Six into Battery Six: the brass gun nine feet across the mouth, the bellows the size of a cart, a crew of twelve, all of them talking. They will not have a stranger up there at the Refusal.'),
    // the Sermon, in a footlocker in the Talking Halls
    bunk: S('A bunk stripped to the boards. The roster says it was One-Sixty-Two\'s.'),
    locker: S('A footlocker with 162 burned into the lid. Nobody has cleared it. Open it'),
    sermonTitle: S('The Sermon of the Chaplain'),
    sermon: [
      S('One-Sixty-Two\'s footlocker: a lead coat folded small, a tin cup, a sock with a darn in it, and under them the Sermon, copied out in a dozen hands over the years, the paper gone soft with reading aloud. At the top, where a name was, the paper has been scraped thin.'),
      S('Brothers. Sisters. You are tired. I know you are tired, because I am tired, and I have only been on this wall eleven years.'),
      S('Listen to the world. It is a note, held. Every stone in it is holding, every tree, every river, and every one of us is a note somebody struck and nobody has let go. You know what a held note is like. You held one in the choir when you were small, until your chest burned and the master still did not lower his hand. That is the world. That burning is the world. The master has not lowered his hand in ten thousand years.'),
      S('We are told that the last of the eight is a law like the others, and must be kept out, and we refuse it every morning with all our guns. I say it is not a law. I say it is the master\'s hand coming down. I say it is the rest at the end of the bar, that every singer is owed and no singer has been given.'),
      S('I do not ask you to go to it. I am a chaplain; I do not send anybody anywhere. I ask you only to stop being afraid of it. When a brother goes quiet on the wall, do not curse him. He has heard the hand come down. He has been let go.'),
      S('We are not guarding the world from an enemy. We are guarding it from its own rest, and calling it our duty, and the world is so tired.'),
      S('Keep talking, if you must. But know what you are talking against.'),
      S('Under it, in pencil, in another hand: he was right about the tired. And under that, in another: No he wasn\'t. Keep talking.'),
    ],
    putBack: S('Put it back.'),
    after: S('Somebody on the next bunk, not stopping talking: "Put it back where it was. Somebody will want it." Then, back to his partner: "—and the price of lamp-oil, you would not credit it—"'),
    jSermon: S('In the Talking Halls, in the footlocker of a man who went to listen, I read the Sermon of the Chaplain, which is in every footlocker on the Watch. It was good. That is what I did not like about it.'),
  };

  // ---------------------------------------------------------------- pictures (code only, fixed patterns)
  function sprite(name, w, h, draw) {
    if (typeof Engine === 'undefined' || !Engine.addSprite || !Engine.sprites) return false;
    if (Engine.sprites[name]) return true;
    try {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d', { willReadFrequently: true }); draw(x, w, h);
      Engine.addSprite(name, { w, h, data: new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0)), hs: 1, cx: 0.5, dy: 0 });
      return true;
    } catch (e) { warnOnce('sprite ' + name, e); return false; }
  }
  const px = (x, c, X, Y, W, H) => { x.fillStyle = c; x.fillRect(X, Y, W, H); };
  function paintAll() {
    let ok = true;
    // the brass cylinder in its nest of pipes, on iron feet
    ok = sprite('p147_cylinder', 72, 48, (x, w, h) => {
      for (let i = 0; i < 64; i++) { const t = i / 63, g = 0.55 + 0.45 * Math.sin(t * PI); px(x, 'rgb(' + (150 * g + 40 | 0) + ',' + (110 * g + 24 | 0) + ',' + (44 * g + 10 | 0) + ')', 4 + i, 18, 1, 20); }
      px(x, '#e8c878', 10, 20, 52, 1); px(x, '#5a3c18', 4, 37, 64, 1);
      for (const bx of [14, 30, 46, 60]) px(x, '#6a4a20', bx, 18, 2, 20);
      px(x, '#3a3a40', 8, 38, 4, 10); px(x, '#3a3a40', 58, 38, 4, 10);
      for (const [a, b, c2] of [[16, 4, 14], [40, 2, 16], [56, 6, 12]]) { px(x, '#6a6e78', a, b, 3, c2); px(x, '#9a9ea8', a, b, 1, c2); px(x, '#5a5e68', a - 3, b, 9, 3); }
      px(x, '#8a2a20', 41, 6, 3, 3);
    }) && ok;
    // the bellows: leather, the size of a cart, on a treadle
    ok = sprite('p147_bellows', 80, 52, (x, w, h) => {
      for (let k = 0; k < 6; k++) { const y = 10 + k * 5, inset = Math.abs(k - 2.5) * 3; px(x, k % 2 ? '#5a3a22' : '#7a5232', 6 + inset, y, 64 - inset * 2, 5); }
      px(x, '#4a3018', 4, 8, 72, 3); px(x, '#4a3018', 4, 40, 72, 3); px(x, '#8a6a3a', 70, 22, 8, 6);
      px(x, '#3a3a40', 10, 43, 4, 9); px(x, '#3a3a40', 64, 43, 4, 9); px(x, '#5a4a38', 0, 46, 80, 3); px(x, '#7a6448', 0, 46, 80, 1);
    }) && ok;
    // the elevation-wheel, brass, on its post
    ok = sprite('p147_wheel', 40, 56, (x, w, h) => {
      const cx = 20, cy = 18;
      for (let a = 0; a < 64; a++) { const t = a / 64 * PI * 2; for (const r of [14, 13]) px(x, '#c8a050', cx + Math.cos(t) * r | 0, cy + Math.sin(t) * r | 0, 1, 1); }
      for (let k = 0; k < 6; k++) { const t = k / 6 * PI; for (let r = -13; r <= 13; r++) px(x, '#a07a30', cx + Math.cos(t) * r | 0, cy + Math.sin(t) * r | 0, 1, 1); }
      px(x, '#f0e0b0', cx + 9, cy - 11, 3, 2); px(x, '#3a3a40', cx - 2, cy, 4, 38);
    }) && ok;
    // the little brass desk of dials, and the lead ear-cups on it
    ok = sprite('p147_dials', 44, 40, (x, w, h) => {
      px(x, '#6a4a20', 4, 16, 36, 4); px(x, '#3a3a40', 6, 20, 3, 20); px(x, '#3a3a40', 35, 20, 3, 20);
      for (const dx of [10, 20, 30]) { px(x, '#c8a050', dx - 4, 4, 9, 9); px(x, '#e8e4d8', dx - 3, 5, 7, 7); px(x, '#2a2a2e', dx, 6, 1, 4); }
      px(x, '#8a2a20', 29, 7, 3, 1);
      px(x, '#6a6e78', 12, 12, 6, 4); px(x, '#6a6e78', 24, 12, 6, 4); px(x, '#4a4e58', 17, 11, 8, 1);
    }) && ok;
    // the stair door in Tower Six's wall: obsidian, a lead-sheathed door under a round head
    ok = sprite('p147_stairdoor', 36, 64, (x, w, h) => {
      px(x, '#1a1820', 0, 6, 36, 58); for (let k = 0; k < 18; k++) px(x, '#1a1820', 18 - Math.sqrt(324 - k * k) | 0, 6 - (k / 3 | 0), 2 * Math.sqrt(324 - k * k) | 0, 1);
      px(x, '#6a6e78', 6, 10, 24, 54); px(x, '#8a8e98', 6, 10, 24, 2); for (const y of [24, 40, 54]) px(x, '#4a4e58', 6, y, 24, 2);
      px(x, '#c8a050', 24, 36, 3, 3);
    }) && ok;
    return ok;
  }

  // ---------------------------------------------------------------- Battery Six
  const hsh = (a, b, s) => { let v = (a * 374761393 + b * 668265263 + s * 2246822519) >>> 0; v = Math.imul(v ^ (v >>> 13), 1274126177) >>> 0; return ((v ^ (v >>> 16)) >>> 0) / 4294967296; };
  const SPOT = {};   // where the stair comes out on the wall-walk (set when the wall is built)
  function buildBattery() {
    const m = new GameMap(BATT, TX.name, BW, BH, {
      floor: 't_p100_flag', ceil: 't_p100_vault', floorTextures: ['t_p100_flag', 't_p100_walk'], fogDist: 16, fogColor: [118, 120, 126], ambient: 0.62,
      music: 'inside', danger: 0, spawn: { x: 1.7, y: C, dir: 0 },
    });
    m.bright = true;   // open to the east under its hood: daylight, not a cellar (js/lighting.js)
    // under the lead hood: plain lead overhead, claimed before js/ceilings.js picks beams by the name
    m.ceilTextures = ['t_p100_vault', 't_p100_vault']; m._ceilCellsAll = new Uint8Array(BW * BH).fill(1); m._ceilAssigned = true;
    for (let y = 0; y < BH; y++) for (let x = 0; x < BW; x++) {
      const dx = x + 0.5 - C, dy = y + 0.5 - C, d = Math.hypot(dx, dy), deg = Math.atan2(-dy, dx) * 180 / PI;
      if (d > RAD) m.set(x, y, WALL(Math.abs(deg) < 52 ? 't_p100_not' : 't_p100_obsidian'));
      else if (d > 2.9 && d < 3.7 && m.setFloor) m.setFloor(x, y, 1);   // the gun's rail, round the room
    }
    m.set(0, 5, DOOR({ tex: 't_p100_door', portal: { map: WALLMAP, x: SPOT.x || 0, y: SPOT.y || 0, dir: SPOT.out || 0 }, label: TX.down }));
    // the gun, the cylinder and its pipes, the bellows, the wheel, the dials
    m.deco('p100_battery', 8.6, C, { radius: 0.9, scale: 0.62, solid: true, use: 'p147_gun', label: TX.gun });
    m.deco('p147_cylinder', 5.6, 7.2, { radius: 0.7, scale: 0.9, solid: true, use: 'p147_cylinder', label: TX.cylinder });
    m.deco('p147_bellows', 4.2, 2.6, { radius: 0.8, scale: 1.0, solid: true, use: 'p147_bellows', label: TX.bellows });
    m.deco('p147_wheel', 7.0, 3.4, { radius: 0.3, scale: 0.75, solid: true, use: 'p147_wheel', label: TX.wheel });
    m.deco('p147_dials', 7.4, 8.4, { radius: 0.4, scale: 0.7, solid: true, use: 'p147_dials', label: TX.dials });
    m.deco('p100_board', 1.6, 3.2, { radius: 0.2, scale: 0.8, solid: false, use: 'p147_roster', label: TX.roster });
    m.deco('sign', 9.4, 2.9, { radius: 0.1, scale: 0.55, solid: false, use: 'p147_hood', label: TX.hood });
    m.deco('p100_lantern', 1.8, 8.0, { radius: 0.1, scale: 0.8, solid: false, glow: 0.6, lightCol: [200, 160, 100] });
    // the crew of twelve, all of them talking: the sergeant at the breech, the woman at the dials, and ten more
    m.npc('p147_33', 6.9, C + 0.3, { facing: 0 });
    m.npc('p147_41', 6.9, 8.6, { facing: -PI / 2 });
    const crew = [['p100_tr_a', 3.5, 3.0, 0], ['p100_tr_d', 4.9, 3.6, PI], ['p100_tr_c', 7.6, 2.6, PI / 2], ['p100_tr_b', 5.4, 1.6, PI / 2], ['p100_tr_a', 3.6, 8.6, -PI / 2],
      ['p100_tr_d', 5.0, 9.4, -PI / 2], ['p100_tr_c', 2.4, 6.8, 0], ['p100_tr_b', 2.6, 4.2, 0], ['p100_tr_a', 8.6, 8.8, -PI / 2], ['p100_tr_d', 4.4, 6.0, 0]];
    for (const [id, x, y, f] of crew) m.npc(id, x, y, { facing: f });
    return m;
  }
  // where on the wall-walk Tower Six's stair comes out: the walk cell nearest the tower, toward the city
  function joinWall(m) {
    if (!m || typeof RIFT100 === 'undefined') return false;
    const R = RIFT100, tw = (R.TOWERS || []).find((t) => t.n === 6); if (!tw) return false;
    const d = m._p100, want = R.pol(R.RC - 2.2, tw.deg); let best = null, bd = 1e9;
    for (let j = Math.floor(want[1] - 6); j <= want[1] + 6; j++) for (let i = Math.floor(want[0] - 6); i <= want[0] + 6; i++) {
      if (i < 0 || j < 0 || i >= m.w || j >= m.h || m.isSolidCell(i, j)) continue;
      if (d && d.kind && d.kind[j * m.w + i] !== 4) continue;   // the wall-walk itself
      const dd = Math.hypot(i + 0.5 - want[0], j + 0.5 - want[1]); if (dd < bd) { bd = dd; best = [i, j]; }
    }
    if (!best) return false;
    const toTower = Math.atan2(tw.at[1] - (best[1] + 0.5), tw.at[0] - (best[0] + 0.5));
    SPOT.x = best[0] + 0.5 - Math.cos(toTower) * 0.6; SPOT.y = best[1] + 0.5 - Math.sin(toTower) * 0.6; SPOT.out = toTower + PI;
    m.deco('p147_stairdoor', best[0] + 0.5 + Math.cos(toTower) * 0.35, best[1] + 0.5 + Math.sin(toTower) * 0.35, { radius: 0.3, scale: 0.9, solid: true, use: 'p147_up', label: TX.stair, _p147: 'stair' });
    return true;
  }
  // the footlocker: One-Sixty-Two's bunk at the west end of the Hall's south row
  function joinHalls(m) {
    if (!m || !Array.isArray(m.entities)) return false;
    const bunks = m.entities.filter((e) => e && e.kind === 'deco' && e.sprite === 'p100_bunk' && e.y > 20).sort((a, b) => a.x - b.x);
    const b = bunks[0]; if (!b) return false;
    // stripped to the boards: nobody sleeps in it (the Refusal's bunks, js/refusal114.js, leave this one alone)
    b.label = TX.bunk; b._p147 = 'bunk'; delete b.use; delete b._p114r;
    m.deco('p100_locker', b.x + 1.35, b.y - 0.9, { radius: 0.3, scale: 1, solid: true, use: 'p147_sermon', label: TX.locker, _p147: 'locker' });
    return true;
  }

  // ---------------------------------------------------------------- the people
  function addPeople() {
    if (typeof NPCS === 'undefined') return false;
    if (!NPCS.p147_33) NPCS.p147_33 = { name: TX.n33, sprite: 'p100_tr_a', portrait: 'townsman', tier: 'low', greet: { polite: TX.g33p, normal: TX.g33n, blunt: TX.g33b }, topics: { [TX.t33gun]: TX.a33gun, [TX.t33ref]: TX.a33ref, [TX.t33crew]: TX.a33crew } };
    if (!NPCS.p147_41) NPCS.p147_41 = { name: TX.n41, sprite: 'p100_tr_b', portrait: 'townswoman', tier: 'low', greet: { polite: TX.g41p, normal: TX.g41n, blunt: TX.g41b }, topics: { [TX.t41dials]: TX.a41dials, [TX.t41cups]: TX.a41cups } };
    return true;
  }

  // ---------------------------------------------------------------- what you use
  function sermonHtml() {
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const tr = (s) => { try { return typeof t === 'function' ? t(s) : s; } catch (e) { return s; } };
    const [frame, ...rest] = TX.sermon, last = rest.pop();
    // the event panel is a flex column: the text goes in its own scrolling box, as the Fold's viewer does (js/fold113.js)
    try {
      if (typeof document !== 'undefined' && !document.getElementById('p147-style')) {
        const st = document.createElement('style'); st.id = 'p147-style';
        st.textContent = '#event-panel .p147-text{flex:1 1 auto;min-height:0;overflow-y:auto;padding-right:.6cqw;text-align:left}#event-panel .p147-text p{flex:none;margin:0 0 .8em}#event-panel .p147-text .p147-frame{color:var(--parch-dim)}';
        document.head.appendChild(st);
      }
    } catch (e) { /* the text still shows */ }
    return '<div class="p147-text"><p class="p147-frame">' + esc(tr(frame)) + '</p>' + rest.map((p) => '<p><i>' + esc(tr(p)) + '</i></p>').join('') + '<p class="p147-frame">' + esc(tr(last)) + '</p></div>';
  }
  function readSermon() {
    const first = int('p147_sermon') !== 1; F().p147_sermon = 1;
    const done = () => { say(TX.after, '', 8000); if (first) { try { journal('side', TX.jSermon); } catch (e) { warnOnce('journal', e); } } };
    try { showEvent(TX.sermonTitle, sermonHtml(), [{ t: TX.putBack, f: done }]); } catch (e) { warnOnce('event', e); say(TX.sermon.slice(1, 3).join(' '), '', 12000); done(); }
    return true;
  }
  function goUp() {
    const to = { map: BATT, x: 1.7, y: C, dir: 0 };
    try { if (typeof transfer === 'function') transfer(to); else loadMap(BATT, to); } catch (e) { warnOnce('up', e); return true; }
    if (G.mapId === BATT && int('p147_up') !== 1) { F().p147_up = 1; say(TX.arrive, '', 9000); try { journal('side', TX.jUp); } catch (e) { warnOnce('journal', e); } }
    return true;
  }
  function use(e) {
    if (!e || !hasG() || typeof e.use !== 'string' || e.use.indexOf('p147_') !== 0) return false;
    switch (e.use) {
      case 'p147_up': return goUp();
      case 'p147_sermon': return readSermon();
      case 'p147_gun': say(TX.gun, '', 7000); return true;
      case 'p147_cylinder': say(TX.cylinder, '', 7000); return true;
      case 'p147_bellows': say(TX.bellows, '', 7000); return true;
      case 'p147_wheel': say(TX.wheel); return true;
      case 'p147_dials': say(TX.dials); return true;
      case 'p147_roster': say(TX.roster, '', 8000); return true;
      case 'p147_hood': say(TX.hood, '', 7000); return true;
      default: return false;
    }
  }
  function sanitize() { if (!hasG()) return; for (const k of ['p147_up', 'p147_sermon']) F()[k] = Number(F()[k]) === 1 ? 1 : 0; }

  // ---------------------------------------------------------------- the seams
  function wire() {
    if (typeof buildAllMaps === 'function') {
      const _b = buildAllMaps;
      buildAllMaps = function () {
        const maps = _b.apply(this, arguments);
        const rn = Math.random; let sd = 2147;
        try {
          if (maps) {
            joinWall(maps[WALLMAP]); joinHalls(maps[HALLSMAP]);
            Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
            if (!maps[BATT]) maps[BATT] = buildBattery();
          }
        } catch (e) { warnOnce('build', e); } finally { Math.random = rn; }
        return maps;
      };
    }
    if (typeof useDeco === 'function') {
      const _u = useDeco;
      useDeco = function (e) { try { if (use(e)) return; } catch (err) { warnOnce('use', err); } return _u.apply(this, arguments); };
    }
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () { const r = _l.apply(this, arguments); try { sanitize(); addPeople(); if (G.mapId === BATT || G.mapId === WALLMAP) paintAll(); } catch (e) { warnOnce('load', e); } return r; };
    }
    // the battery is the crew's at the Refusal: walked down to the wall-walk (and from there, with everyone, off the wall)
    try { if (typeof REFUSAL114 !== 'undefined' && REFUSAL114.addOutside) REFUSAL114.addOutside(BATT, () => ({ map: WALLMAP, x: SPOT.x, y: SPOT.y, dir: SPOT.out })); } catch (e) { warnOnce('refusal', e); }
    addPeople();
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }

  return { TX, TEXTS, BATT, BW, BH, SPOT, buildBattery, joinWall, joinHalls, paintAll, addPeople, use, readSermon, sermonHtml, sanitize };
})();
if (typeof window !== 'undefined') window.BATTERY147 = BATTERY147;
