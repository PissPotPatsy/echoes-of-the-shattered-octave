// node tools/dev/bench230.js <mode> [key=value ...]            env: PREVIEW_URL, PLAYWRIGHT_MODULE
// The bench (Phase 230, D): seeded fights of the real fight code, stepped by hand, with nothing drawn. One line of JSON a fight.
//   run     play every fight that is not in `out` yet, for at most `minutes`; start it again and it goes on from there
//   node    the same with no browser (tools/dev/world230.js): root=TREE procs=2. Ten seconds to start, and slower a fight than a browser
//   twice   play a few fights twice (another order, another page) and say whether they are the same fight, step for step
//   match   play three fights on the bench, and the same three in a page at its own speed: the game's own loop, clock,
//           timers and drawing. Health lost and blows landed must agree
//   table   (no browser) read before=FILE [after=FILE] and write the tables into md=FILE, under the line MARK. What stands above
//           the line is kept. sum=FILE also writes the cells of `before` as JSON; before= and after= take that file too
// keys:
//   set=EXPR  something evaluated in the page before the first fight: a number of the game tried another way (RULES88.B.BLOCK = 2)
//   out=/home/claude/p206/d230/before.jsonl   foes=hound,golem (or all, or a list)   callings=blade,cantor (ids, js/data.js)
//   hands=careless,careful,noparry,guard,idle   seeds=8   minutes=18   pages=2   batch=1500 (ms of work a call)
//
// THE HANDS are one player for every foe, not one written for each:
//   careless  walks in and strikes, and minds nothing
//   noparry   careful, with slow hands: strikes, steps back out of reach, and steps out of whatever he sees coming (a quarter of a second
//             and more after it begins). Never touches the guard. Strikes at an open foe
//   careful   the same, but stands to a blow that can be turned, and presses the guard for it, about a tenth of a second out either way
//   guard     walks up with the guard button held, and lets go of it only to strike, when a blow has just gone by
//   idle      stands still and does nothing
//   held      (only when asked for) stands still with the guard button held, turning to face the foe
// Everything goes in as a player's own input: keys, the look (4 radians a second at most), attack(), the guard key. All of them shoot
// what they have as the foe comes on, take the better weapon in the hand up close, and struggle when held. NOBODY SINGS (Phase 234).
// What a hand sees of a foe is what is drawn of it (show(e), the drawn-back arm), never its counters.
//
// THE FIGHT: a new character of the calling in his own clothes, his own health and no more, on open grass outside the Hedge, the foe five
// cells off and coming. When his health is gone the fight is lost; it goes on with his health filled up, so that harm can be compared,
// until the foe is down, three healths are gone or the time is up (75 s; standing still, 30).
// Every step has its own dice, from the seed and the step's number: what is drawn on the screen cannot change them.
//
// WHAT LEAKED from one fight into the next, and is put back in stage(): (1) the hold on a hard blow (js/flourish11.js, 80 ms): the blow
// that ended a fight held the next one's first steps still; (2) the callings were made when first asked for, so that the order of the fights
// changed the worlds they were made in: all six are made first, always in one order. Besides, one save is restored before every fight.
'use strict';
const fs = require('fs'), path = require('path');
const MODE = process.argv[2] || 'run', A = { out: '/home/claude/p206/d230/before.jsonl', foes: 'all', callings: 'all', hands: 'all', seeds: '8', minutes: '18', pages: '2', batch: '1500', gear: 'all,hand' };
for (const kv of process.argv.slice(3)) { const i = kv.indexOf('='); if (i > 0) A[kv.slice(0, i)] = kv.slice(i + 1); }
const CALLINGS = { blade: 'Glass-Hand', cantor: 'Cantor', corsair: 'Corsair', archivist: 'Catalogue Clerk', penitent: 'Flambeau Penitent', quarry: 'Quarry-Hand' };
const HANDS = ['careless', 'careful', 'noparry', 'guard', 'idle'];
// the foe families: [id, name, what sort]. `x3`: three of them
const FOES = [
  ['hound', 'Cacophony Hound', 'beast'], ['hound.x3', 'Three hounds', 'pack'], ['mites', 'Cacophony Swarm', 'beast'], ['weaverling', 'Weaverling', 'beast'], ['hushmoth', 'Hush-Moths', 'beast'],
  ['briarsprite', 'Briar-sprite', 'beast'], ['fretcrawler', 'Fret-crawler', 'beast'], ['legionnaire', 'Carillon Legionnaire', 'man'], ['proctor', 'Catalogue Proctor', 'man'], ['marine', 'Cutter-Man', 'man'],
  ['outrider', 'Office Outrider', 'man'], ['hushwarden', 'Office Hushwarden', 'man'], ['tongueless', 'Tongueless', 'man'], ['p95_flambeau', 'Flambeau', 'man'], ['golem', 'Steam Golem', 'machine'],
  ['drowned', 'Drowned Hollow', 'hollow'], ['quiet', 'A Quiet', 'quiet'],
];
const list = (v, all) => (v === 'all' ? all : v.split(','));
// gear all: what he starts with, thrown and shot too. hand: only what he strikes with in the hand (the Clerk has nothing such, and standing still needs none)
const specs = () => { const L = []; for (let n = 1; n <= +A.seeds; n++) for (const foe of list(A.foes, FOES.map((f) => f[0]))) for (const calling of list(A.callings, Object.keys(CALLINGS))) for (const gear of A.gear.split(',')) for (const hand of list(A.hands, HANDS)) if (gear === 'all' || (calling !== 'archivist' && hand !== 'idle')) L.push({ foe, calling, hand, seed: n, gear }); return L; };
const keyOf = (s) => [s.foe, s.calling, s.hand, s.seed, s.gear || 'all'].join('|');

// ================================================================ in the page
// real: the fight is played at the page's own speed by the game's own loop; otherwise nothing runs but what run() steps
function install(how) {
  const real = how === 'real', bare = how === 'node';
  const mul = (a) => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let sd = 1; let count = 0, sites = null; const dice = () => { count++; if (sites) sites.push((new Error().stack || '').split('\n').slice(2, 5).map((l) => (l.match(/([\w.-]+\.js)[^:]*:(\d+)/) || []).slice(1).join(':')).join('<')); const v = mul(sd); sd = sd + 0x6D2B79F5 | 0; return v; }, throwAt = (seed, i) => { sd = Math.imul(seed * 65537 + i + 1, 2654435761 | 0) ^ 0x5bd1e995; };
  const DT = 1 / 60, CLASS_IDS = CLASSES.map((c) => c.id), WORLD = {}, sys = { raf: window.requestAnimationFrame, up: null };
  // ---- the clock, when it is ours: performance.now, Date.now and every timer go by the fight's own steps
  let vt = 5e6, tid = 1e6; const timers = new Map();
  if (!real) {
    window.requestAnimationFrame = () => 0; performance.now = () => vt; Date.now = () => 1.7e12 + vt;
    window.setTimeout = (fn, ms, ...a) => { timers.set(++tid, [vt + (+ms || 0), fn, a]); return tid; }; window.clearTimeout = (i) => { timers.delete(i); };
    window.setInterval = () => 0;
  }
  const due = () => { if (!timers.size) return; const L = []; for (const [i, t] of timers) if (t[0] <= vt) L.push([t[0], i]); if (!L.length) return; L.sort((a, b) => a[0] - b[0] || a[1] - b[1]); for (const [, i] of L) { const t = timers.get(i); if (t) { timers.delete(i); if (typeof t[1] === 'function') t[1](...t[2]); } } };
  // ---- a death is counted, not acted: the fight goes on (see the head of the file)
  let F = null; const _die = die; die = function () { if (!F) return _die.apply(this, arguments); F.fell++; if (F.diedAt == null) F.diedAt = F.i; F.lost += F.hp0; G.player.hp = F.hp0 = G.player.hpMax; G.dead = false; G.state = 'play'; };

  // ---- a new character of each calling, made by the game's own creation, and the world as he finds it
  function make(id) {
    if (WORLD[id]) return WORLD[id];
    sd = 777; Math.random = dice; GFX.illustratedScreens = false; G.dead = false; CREATE.name = 'Wren Ashby'; CREATE.cls = CLASS_IDS.indexOf(id); CREATE.face = 1; CREATE.bio = BIOGRAPHY.map(() => 0);
    const at = Object.assign({}, CLASSES[CREATE.cls].attrs); for (const q of BIOGRAPHY) for (const k in q.a[0].mod) at[k] += q.a[0].mod[k];   // (what the last page of the creation does: the first answer to every question)
    CREATE.attrs = at; startGame(); document.querySelector('#btn-intro-skip').onclick({ stopPropagation() {} }); if (G.state !== 'play') throw new Error('no game began for ' + id);
    const W = WORLD[id] = { player: JSON.stringify(Object.assign({}, G.player, { cls: 0 })), cls: G.player.cls, flags: JSON.stringify(G.flags), save: '' }; { const d = snapshotGame(); for (const k in d.maps) if (k !== d.mapId) delete d.maps[k]; W.save = JSON.stringify(d); } return W;
  }
  const AT = { x: 15.5, y: 28.5 };
  function stage(s) {
    for (const id of CLASS_IDS) make(id);                          // all six, always in the same order, before the first fight
    const W = make(s.calling); timers.clear(); throwAt(s.seed, -1); Math.random = dice;
    G.dead = false; G.state = 'play';
    // the save is put back whole, but for the other maps: building all of them again is nine tenths of a fight's cost, and no fight goes there
    // (`twice` plays its third time over with every map built: the same fights)
    const maps = G.maps, _b = buildAllMaps, d = JSON.parse(W.save); if (!window.__whole) { buildAllMaps = () => maps; }
    try { restoreGame(d); } finally { buildAllMaps = _b; }
    G.player = Object.assign(JSON.parse(W.player), { cls: W.cls }); G.flags = JSON.parse(W.flags); G.dead = false; G.state = 'play';
    const m = G.maps.clearing; m.entities.length = 0; m.baseCount = 0; m.triggers = []; m.danger = 0; loadMap('clearing', { x: AT.x, y: AT.y, dir: 0 }); m.entities.length = 0;
    G.state = 'play'; G.fadeT = 0; G.keys = {}; G.vel.x = G.vel.y = 0; G.turnV = 0; G.noise = 2; G.tod = 0.45; G.day = 1; G.openPanel = null; for (const k of ['glassLock', 'webT', 'mutedT', 'rootWard', 'murmurT', 'whistleT', 'stillT', 'hurtT', 'boreHold', 'escapeTimer', 'songFx', 'lawGrace', 'bobPhase']) G[k] = 0; G.time = 1000; G.lastStep = 0; if (G.touch) { G.touch.fx = G.touch.fy = 0; }
    G.attack.t = G.song.t = 0; UPG.blocking = false; UPG.parryCool = UPG.parryWindow = 0; UPG._ambT = 1e9; for (const k in UPG.status) UPG.status[k] = 0; UPG.tutorial = false; document.querySelector('#msgs').innerHTML = ''; if (typeof Weather !== 'undefined' && Weather.hold) Weather.hold('clear');
    STRIKE200.reset(); FLOURISH11.hitstop.state.left = 0; for (const M of ['SEIZE205', 'PRESS219', 'OFFICE221', 'MACHINES222', 'CHURCH223', 'QUIET224', 'DROWNED225', 'QUIET226']) { try { window[M] && window[M].reset && window[M].reset(); } catch (e) { /* none to put back */ } }
    const p = G.player; p.hp = p.hpMax; p.fat = p.fatMax; p.voice = p.voiceMax;
    const [type, many] = s.foe.split('.x'), n = +many || 1, foes = [];
    for (let i = 0; i < n; i++) { const e = hydrate({ kind: 'enemy', type, x: AT.x + 5 - (i ? 0.4 : 0), y: AT.y + (i === 1 ? -1.6 : i === 2 ? 1.6 : 0), facing: Math.PI }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; G.ents.push(e); foes.push(e); }
    settleFeet(); return foes;
  }

  // ---- what is seen of a foe
  const modShow = (e) => { for (const M of ['OFFICE221', 'MACHINES222', 'CHURCH223', 'QUIET224', 'FIGHTS225']) { const o = window[M]; const r = o && o.show && o.show(e); if (r) return r; } return null; };
  // what the careful do about an act, once they have seen it. go: back, side, in (close, where it cannot touch), out (right away from it), strike.
  // hit: how long after the act begins its blow falls, where a guard can turn it. from: not before this
  const T = {
    marine: { whirl: { go: 'side', from: 0.6 }, throwHook: { go: 'side' }, haul: { go: 'strike' }, drawIn: { go: 'strike' }, chop: { go: 'back', hit: 0.465 }, chopBack: { go: 'strike' }, lost: { go: 'strike' }, drop: { go: 'strike' } },
    outrider: { aim: { go: 'side', from: 0.75 }, shoot: { go: 'side' }, load: { go: 'strike' }, shoveUp: { go: 'back' }, shove: { go: 'back' } },
    hushwarden: { lift: { go: 'strike' }, fall: { go: 'back' }, rise: { go: 'strike' }, spill: { go: 'strike' } },
    golem: { wind: { go: 'back', hit: 1.32 }, swing: { go: 'back' }, back: { go: 'strike' }, open: { go: 'back' }, grab: { go: 'back' }, buckle: { go: 'strike' } },
    p95_flambeau: { letOut: { go: 'in' }, ring: { go: 'in' }, gather: { go: 'strike' }, wrap: { go: 'back' }, short: { go: 'back' }, lift: { go: 'side' }, down: { go: 'side' } },
    tongueless: { cut: { go: 'back', hit: 0.425 }, limp: { go: 'strike' } },
    drowned: { scream: { go: 'strike' }, thrown: { go: 'side', hit: 0.5 } },
    quiet: { settle: { go: 'out' }, lean: { go: 'out' }, swell: { go: 'out' }, pinned: { go: 'strike' }, shrunk: { go: 'strike' } },
  };
  // the act a foe is in, as one sees it: { k, act, u }
  // left: how long until it falls, once there are tells to say so (js/tells230.js, from Phase 230); before it he goes by what he knows of the foe
  const KIND = { light: { go: 'back', hit: 1 }, heavy: { go: 'back', hit: 1 }, grab: { go: 'back', hit: 1 }, unguarded: { go: 'back' }, shot: { go: 'side' }, song: { go: 'out' } };
  function sees(e) {
    const o = modShow(e), t = T[e.type]; let w = null; try { w = typeof TELLS230 === 'object' && TELLS230 && TELLS230.tell ? TELLS230.tell(e) : null; } catch (err) { w = null; }
    const left = w && Number.isFinite(w.left) ? w.left : null;
    if (o && o.mv && t && t[o.mv]) return { k: o.mv, act: t[o.mv], left };
    if (w && KIND[w.kind]) return { k: (o && o.mv) || w.key || 'wind', act: KIND[w.kind], left };
    if (e.s200 === 'wind') return { k: 'wind', act: { go: 'back', hit: STRIKE200.windOf(e) }, left };
    return null;
  }
  const stands = (e) => { try { return typeof BLOW230 === 'object' && BLOW230 && BLOW230.open ? BLOW230.open(e) > 0 : false; } catch (err) { return false; } };

  // ---- the hands
  const wrap = (a) => normAng(a), near = (L) => { let b = null, bd = 1e9; for (const e of L) if (!e.dead && !e.hidden) { const d = Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y); if (d < bd) { bd = d; b = e; } } return b; };
  const KEYS = [['w'], ['w', 'd'], ['d'], ['s', 'd'], ['s'], ['s', 'a'], ['a'], ['w', 'a']];
  let keyDown = false;
  function guardKey(on) {   // as his finger does it: the key itself, so that whatever reads the key is what is tried
    if (on === keyDown) return; keyDown = on; const key = (UPG.keybinds && UPG.keybinds.block) || 'f'; if (bare) { if (held230()) GUARD230[on ? 'press' : 'release']('key'); else if (on) triggerBlock(); return; } window.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', { key, code: 'Key' + key.toUpperCase(), bubbles: true }));
  }
  // held: from Phase 230 the key itself is held. Before it a held key did nothing, and the pad's trigger and the phone's Block raised the guard again on every frame
  const held230 = () => typeof GUARD230 === 'object' && GUARD230 && Object.keys(GUARD230).length > 0;
  function guardHeld(on) { if (held230()) guardKey(on); else if (on) triggerBlock(); }
  function legs(rel, run) { const k = KEYS[((Math.round(rel / (Math.PI / 4)) % 8) + 8) % 8]; for (const q of ['w', 'a', 's', 'd']) G.keys[q] = k.includes(q); G.keys.shift = !!run; }
  const room = (a) => { const c = Engine.cam; let r = 0; while (r < 1.6 && !solidAt(c.x + Math.cos(a) * (r + 0.25), c.y + Math.sin(a) * (r + 0.25), null)) r += 0.2; return r; };
  function step1(f) {   // away from it, or off its line: the one of eight ways that does it best and has room
    const c = Engine.cam, e = f.e, a = Math.atan2(c.y - e.y, c.x - e.x); let best = 4, bs = -1e9;
    for (let i = 0; i < 8; i++) { const w = c.dir + i * Math.PI / 4, r = Math.min(1.6, room(w)), al = Math.cos(wrap(w - a)), off = Math.abs(Math.sin(wrap(w - a))); const v = r * (f.go === 'side' ? off + 0.25 * al : al) + (i === f.way ? 0.15 : 0); if (v > bs) { bs = v; best = i; } }
    f.way = best; legs(best * Math.PI / 4, f.run);
  }
  function weapon(e, d, gear) {   // a shot while there is one and the foe is off; close to, the best thing in the hand
    const p = G.player, c = e.def.cacophony, hand = p.weapons.filter((w) => !WEAPONS[w].ranged), worth = (id) => { const w = WEAPONS[id]; return (w.dmg[0] + w.dmg[1]) / 2 / w.speed * (w.type === 'glass' && c ? 1.6 : w.type === 'iron' && c && id !== 'hands' ? 0.6 : w.type === 'bronze' && c ? 1.35 : 1) * (w.type === 'glass' && G.glassLock > 0 ? 0 : 1) * (id === 'hands' && hand.length > 1 ? 0 : 1); };
    const blades = hand.slice().sort((a, b) => worth(b) - worth(a)), arms = blades.length && blades[0] !== 'hands', shots = gear === 'hand' ? [] : p.weapons.filter((w) => WEAPONS[w].ranged && (p[WEAPONS[w].ammo] || 0) > 0 && !(WEAPONS[w].type === 'shot' && (e.def.quiet || e.def.hushkin)));
    if (shots.length && (d > 2.2 || !arms)) return shots[0]; return blades[0] || null;
  }
  function think(f) {
    const p = G.player, c = Engine.cam, hand = f.s.hand, i = f.i; for (const q of ['w', 'a', 's', 'd', 'shift']) G.keys[q] = false;
    const e = near(f.foes); if (hand === 'idle' || !e) return; if (f.e !== e) { f.e = e; f.way = -1; }
    const d = Math.hypot(e.x - c.x, e.y - c.y), a = Math.atan2(e.y - c.y, e.x - c.x), da = wrap(a - c.dir); c.dir = wrap(c.dir + clamp(da, -4 * DT, 4 * DT)); const on = Math.abs(wrap(a - c.dir));
    // held: struggle, as fast as an ordinary thumb goes (five a second)
    if ((typeof SEIZE205 === 'object' && SEIZE205.S.by) || (typeof PRESS219 === 'object' && PRESS219.S.by)) { if (hand !== 'careless' || true) { if (i % 12 === 0) attack('slash right'); } return; }
    const wid = weapon(e, d, f.s.gear); if (wid && G.attack.t <= 0 && p.weapons[p.weapon] !== wid) p.weapon = p.weapons.indexOf(wid); const w = currentWeapon(), empty = !wid;
    const reach = Math.max(0.6, (w.ranged ? Math.min(w.reach, 6) : w.reach) + (w.ranged ? 0 : 0.2)), aim = w.ranged ? 0.1 : 0.4, can = !empty && d <= reach && on < aim && G.attack.t <= 0 && !(w.ranged && !los(c.x, c.y, e.x, e.y));
    const swing = () => { if (can) { attack('slash right'); if (!w.ranged) f.swung = i; } }, come = (to) => { if (d > to && on < 0.8) legs(0, false); };
    const stand = w.ranged ? 4.5 : Math.max(0.7, reach - 0.3), hers = (e.def.reach || 1) + 0.45;
    if (hand === 'held') { guardHeld(true); return; }
    if (hand === 'careless') { come(stand); swing(); return; }
    // ---- what he has seen, and for how long
    const see = sees(e); if (!see) f.act = null; else if (f.act !== see.k || f.actE !== e) { f.act = see.k; f.actE = e; f.act0 = i; const r = mul(f.s.seed * 7919 + i * 31 + 5), r2 = mul(f.s.seed * 104729 + i * 17 + 9), r3 = mul(f.s.seed * 1299709 + i * 13 + 3); f.react = 0.25 + 0.1 * r; f.err = 0.1 * Math.sqrt(-2 * Math.log(Math.max(1e-9, r2))) * Math.cos(2 * Math.PI * r3); }
    const t = see ? (i - f.act0) * DT : 0, seen = see && t >= f.react, open = e.stun > 0.05 || stands(e) || (seen && see.act.go === 'strike');
    if (hand === 'guard') {
      // a blow has just gone by: that is when he strikes. Or nothing comes for a while
      if (see && see.act.go !== 'strike') f.threat = i; const gone = f.threat != null && !see && i - f.threat < 40, dull = f.threat == null || i - f.threat > 90;
      if (d > hers + 1) { guardHeld(false); come(stand); if (!see) swing(); return; }
      if (G.attack.t <= 0 && !(see && see.act.go !== 'strike') && (open || gone || dull) && can) { guardHeld(false); swing(); return; }
      if (G.attack.t > 0) { guardHeld(false); return; }
      guardHeld(true); come(stand); return;
    }
    // ---- careful, and careful who never parries
    // he stands to a blow that can be turned, and presses for it: the middle of the window on the blow, as near as he can. Once begun he sees it through
    if (hand === 'careful' && see && see.act.hit != null && i === f.act0 && d <= hers + 0.6 && !open) { const hit = see.left != null ? see.left : see.act.hit; f.plan = { e, at: i + Math.round(Math.max(f.react, hit - 0.14 + f.err) * 60), hit: i + Math.round(hit * 60) }; }
    const pl = f.plan; if (pl) { if (pl.e !== e || e.dead || e.stun > 0.05 || i > pl.hit + 5) { f.plan = null; guardKey(false); } else { guardKey(i >= pl.at); f.back = 0; return; } }
    if (seen && !open) {
      const go = see.act.go; if (go === 'in') { come(0.75); if (d < 1.3) swing(); return; }
      if (t >= (see.act.from || 0)) { if (go === 'side' || go === 'out' || d < hers + 0.5) { f.go = go; f.run = false; step1(f); return; } if (!w.ranged) return; }
    }
    if (open) { f.back = 0; come(stand); swing(); return; }
    // strike, and step back out of its reach; then in again
    if (f.swung != null && G.attack.t <= 0.5 * G.attack.dur && !w.ranged) { f.back = i + 50; f.swung = null; }
    if (f.back > i && d < hers + 0.35) { f.go = 'back'; f.run = false; step1(f); return; }
    if (w.ranged && d < hers + 0.6) { swing(); f.go = 'back'; f.run = false; if (!can) step1(f); return; }
    come(stand); swing();
  }

  // ---- a fight
  function start(s) {
    F = null; if (keyDown) guardKey(false); const foes = stage(s), g = GUARD.state;
    F = { s, foes, i: 0, lost: 0, fell: 0, diedAt: null, hp0: G.player.hp, landed: 0, strikes0: STRIKE200.st.strikes, b0: g.blocked, p0: g.parried, hits: 0, plan: null, max: (s.hand === 'idle' || s.hand === 'held' ? 30 : 75) * 60, e: null, way: -1, trace: s.trace ? [] : null, h0: foes.map((e) => e.hp), sum: 0 }; return F;
  }
  function tick() {   // one step; true when the fight is over
    const f = F, p = G.player; throwAt(f.s.seed, f.i); count = 0; if (f.trace) sites = []; if (Math.random !== dice) Math.random = dice;
    think(f); const st0 = STRIKE200.st.strikes, h = f.foes.map((e) => e.hp); f.hp0 = p.hp; const fell0 = f.fell;
    if (!real) { vt += 1000 / 60; due(); } sys.up(DT); G.state = 'play';
    if (p.hp < f.hp0) { f.lost += f.hp0 - p.hp; if (f.hp0 - p.hp >= 0.5) f.hits++; }   // (cold, bleeding and burning take a little every step: harm, but no blow)
    else if (f.fell > fell0) f.hits++;
    if (STRIKE200.st.strikes > st0 && f.foes.some((e, j) => e.hp < h[j] || (e.dead && h[j] > 0 && e.hp <= 0))) f.landed++;
    for (const q of G.ents) if (q.kind === 'enemy' && !f.foes.includes(q)) q.dead = q.hidden = true;   // (one fight at a time: whoever else is drawn by the noise)
    f.sum = Math.imul(f.sum ^ Math.round((Engine.cam.x * 7 + Engine.cam.y * 13 + p.hp * 17 + f.foes.reduce((n, e) => n + e.x * 19 + e.y * 23 + e.hp * 29, 0)) * 1000), 16777619) >>> 0;
    if (f.trace) (f.all = f.all || []).push(f.foes.map((e) => { const o = {}; for (const k in e) if (e[k] === null || typeof e[k] !== 'object') o[k] = String(e[k]); return o; }));
    if (f.trace) f.trace.push([f.i, count + ' ' + sites.join(' '), +Engine.cam.x.toFixed(2), +Engine.cam.y.toFixed(2), +p.hp.toFixed(1), +(+p.fat).toFixed(0), p.weapons[p.weapon], ...f.foes.map((e) => [+e.x.toFixed(2), +e.y.toFixed(2), +e.hp.toFixed(1), (sees(e) || {}).k || (modShow(e) || {}).mv || e.state, +(e.stun || 0).toFixed(2)].join(' '))]);
    f.i++; return f.foes.every((e) => e.dead || e.hidden) || (f.fell >= 3 && f.s.hand !== 'held') || f.i >= f.max;
  }
  function result() {
    const f = F, p = G.player, g = GUARD.state, down = f.foes.every((e) => e.dead || e.hidden), strikes = STRIKE200.st.strikes - f.strikes0; if (keyDown) guardKey(false); G.keys = {}; F = null; sites = null;
    const r = { k: [f.s.foe, f.s.calling, f.s.hand, f.s.seed, f.s.gear || 'all'].join('|'), won: down && !f.fell ? 1 : 0, left: f.fell ? 0 : +(p.hp / p.hpMax).toFixed(3), lost: +(f.lost / p.hpMax).toFixed(3), hp: +f.lost.toFixed(1), s: +(f.i / 60).toFixed(1), down: down ? 1 : 0, died: f.diedAt == null ? null : +(f.diedAt / 60).toFixed(1), landed: f.landed, missed: strikes - f.landed, hits: f.hits, blocked: g.blocked - f.b0, parried: g.parried - f.p0, foe: +(f.foes.reduce((n, e) => n + Math.max(0, e.hp), 0) / f.h0.reduce((a, b) => a + b, 0)).toFixed(2), sum: f.sum };
    if (f.trace) { r.trace = f.trace; r.all = f.all; } return r;
  }
  // a foe's step and a blow of his own are thrown for afresh, each from its own number: something else on the map that happens to throw a die in
  // the same sixtieth (a mote, a far sound, by a timer older than the fight) does not change what the fight throws
  { const _e = enemyUpdate, _a = attack; enemyUpdate = function (e) { if (F) throwAt(F.s.seed * 131 + 17 + F.foes.indexOf(e), F.i); return _e.apply(this, arguments); }; attack = function () { if (F) throwAt(F.s.seed * 131 + 7, F.i); return _a.apply(this, arguments); }; }
  sys.up = update;
  if (real) {   // the game's own frame calls update with whatever time has passed; it is given to the fight in sixtieths
    let acc = 0; update = function (dt) { if (!F || !B.done) return undefined; acc += dt; while (acc >= DT - 1e-9 && F) { acc -= DT; if (tick()) { const d = B.done; B.done = null; acc = 0; d(result()); } } return undefined; };
  }
  const B = window.BENCH230 = { done: null, start, tick, result, make,
    run(s) { const was = [update]; void was; start(s); while (!tick()); return result(); },
    runFor(L, ms) { const t0 = B.wall(), out = []; for (const s of L) { try { out.push(B.run(s)); } catch (e) { F = null; out.push({ k: [s.foe, s.calling, s.hand, s.seed, s.gear || 'all'].join('|'), err: String(e && e.stack || e).slice(0, 400) }); } if (B.wall() - t0 > ms) break; } return out; },
    play(s) { return new Promise((ok) => { const t0 = performance.now(); let n = 0; const _r = render; render = function () { n++; return _r.apply(this, arguments); }; start(s); B.done = (r) => { render = _r; r.wall = +((performance.now() - t0) / 1000).toFixed(1); r.frames = n; ok(r); }; }); } };
}

// ================================================================ out here
// The game with no browser (tools/dev/world230.js, builder B's), but run in this process's own global scope: in a scope of its own (vm) every
// word the game says to itself goes through a doorman, and a step takes ten times as long. One game a process, then.
function bare(root) {
  const vm = require('vm'), cc = vm.createContext, rc = vm.runInContext;
  vm.createContext = (g) => { for (const k of Object.getOwnPropertyNames(g)) { if (k === 'console') continue; Object.defineProperty(globalThis, k, { value: g[k], writable: true, configurable: true, enumerable: true }); } for (const k of ['window', 'self', 'top', 'parent']) globalThis[k] = globalThis; return g; };
  vm.runInContext = (code, c, o) => vm.runInThisContext(code, o);
  const wall = performance.now.bind(performance), con = console.warn, warns = []; console.warn = (...a) => { warns.push(a.map((x) => (x && x.stack) || String(x)).join(' ').slice(0, 300)); };
  let w; try { w = require('./world230.js').world(root || path.join(__dirname, '../..')); } finally { vm.createContext = cc; vm.runInContext = rc; }
  void con; if (w.errs.length) throw new Error('the game did not start: ' + JSON.stringify(w.errs.slice(0, 3))); w.timers.length = 0;
  vm.runInThisContext('(' + install.toString() + ')')('node'); globalThis.BENCH230.wall = wall; return { go: (L, ms) => globalThis.BENCH230.runFor(L, ms || 1e9), warns, wall };
}
async function boot(browser, real) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); page.errs = [];
  page.on('pageerror', (e) => page.errs.push(e.message.slice(0, 200))); page.on('console', (m) => { if (m.type() === 'warning' && /\d{2,3}[: ]/.test(m.text())) page.errs.push(m.text().slice(0, 200)); });
  await page.addInitScript(() => { let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const pn = performance.now.bind(performance); window.__wall = pn; });
  if (!real) await page.route(/\.(mp3|ogg|wav|m4a)(\?|$)/, (r) => r.abort());
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3984') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title' && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 180000 });
  await page.evaluate(install, real ? 'real' : 'page'); await page.evaluate(() => { BENCH230.wall = window.__wall; }); if (A.set) console.log('set', A.set, JSON.stringify(await page.evaluate((x) => (0, eval)(x), A.set))); return page;
}
const launch = () => require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright').chromium.launch({ headless: true, args: ['--no-sandbox'] });
// play with no browser at all: root=TREE says whose game. One game a process: `procs` of them, each with its own share of the seeds
function node() {
  const n = +(A.procs || 1);
  if (n > 1 && !process.env.BENCH_PART) return Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok) => require('child_process').spawn(process.execPath, process.argv.slice(1), { stdio: 'inherit', env: Object.assign({}, process.env, { BENCH_PART: i + '/' + n }) }).on('exit', ok))));
  const [i, m] = (process.env.BENCH_PART || '0/1').split('/').map(Number), have = new Set(fs.existsSync(A.out) ? lines(A.out).filter((r) => !r.err).map((r) => r.k) : []), todo = specs().filter((s, j) => j % m === i && !have.has(keyOf(s)));
  fs.mkdirSync(path.dirname(path.resolve(A.out)), { recursive: true }); const w = bare(A.root), t0 = w.wall(); if (A.set) console.log('set', A.set, JSON.stringify((0, eval)(A.set))); let k = 0, bad = 0;
  while (todo.length && w.wall() - t0 < 60000 * +A.minutes) { const out = w.go(todo.splice(0, 5)); k += out.length; for (const r of out) if (r.err && bad++ < 3) console.log(r.k, r.err); fs.appendFileSync(A.out, out.map((r) => JSON.stringify(r)).join('\n') + '\n'); }
  console.log(`played ${k} in ${((w.wall() - t0) / 1000).toFixed(0)} s, ${(process.cpuUsage().user / 1e6).toFixed(0)} s of the processor; left ${todo.length}`, bad ? 'FAILED ' + bad : '', [...new Set(w.warns)].slice(0, 3)); process.exit(0);
}
const lines = (f) => fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => { try { return JSON.parse(l); } catch (e) { return null; } }).filter(Boolean);

async function run() {
  fs.mkdirSync(path.dirname(A.out), { recursive: true }); const have = new Set(fs.existsSync(A.out) ? lines(A.out).filter((r) => !r.err).map((r) => r.k) : []), todo = specs().filter((s) => !have.has(keyOf(s)));
  console.log('to play', todo.length, 'of', specs().length); if (!todo.length) return; const t0 = Date.now(), end = t0 + 60000 * +A.minutes; let n = 0, bad = 0;
  const browser = await launch(); const errs = [];
  const one = async () => { const page = await boot(browser, false); while (todo.length && Date.now() < end) { const L = todo.splice(0, 40), out = await page.evaluate(([L, ms]) => BENCH230.runFor(L, ms), [L, +A.batch]); todo.unshift(...L.slice(out.length)); fs.appendFileSync(A.out, out.map((r) => JSON.stringify(r)).join('\n') + '\n'); n += out.length; for (const r of out) if (r.err) { bad++; if (bad < 4) console.log(r.k, r.err); } } errs.push(...page.errs); };
  await Promise.all(Array.from({ length: Math.min(+A.pages, Math.ceil(todo.length / 10)) }, one)); await browser.close();
  console.log('played', n, 'in', ((Date.now() - t0) / 1000).toFixed(0) + ' s;', 'left', todo.length, bad ? 'FAILED ' + bad : '', errs.length ? 'warnings ' + JSON.stringify([...new Set(errs)].slice(0, 6)) : '');
}
const SAMPLES = () => (A.only ? A.only.split(',').map((k) => { const q = k.split('|'); return { foe: q[0], calling: q[1], hand: q[2], seed: +q[3], gear: q[4] || 'all' }; }) : [{ foe: 'marine', calling: 'corsair', hand: 'careless', seed: 1, gear: 'hand' }, { foe: 'golem', calling: 'quarry', hand: 'careful', seed: 2, gear: 'hand' }, { foe: 'hound.x3', calling: 'penitent', hand: 'guard', seed: 3, gear: 'all' }]);
const same = (a, b) => a.sum === b.sum && a.lost === b.lost && a.landed === b.landed && a.s === b.s && a.won === b.won;
const short = (r) => `won ${r.won} health lost ${r.hp} landed ${r.landed} missed ${r.missed} blocked ${r.blocked} parried ${r.parried} in ${r.s} s, all steps ${r.sum.toString(16)}`;
async function twice() {
  const browser = await launch(), a = await boot(browser), b = await boot(browser); await b.evaluate(() => { window.__whole = true; }); const L = A.only ? SAMPLES() : FOES.map((f, i) => ({ foe: f[0], calling: Object.keys(CALLINGS)[i % 6], hand: HANDS[i % 4], seed: 1 + i % 8, gear: i % 2 && i % 6 !== 3 ? 'hand' : 'all' })); let bad = 0;
  const R = [await a.evaluate((L) => BENCH230.runFor(L, 1e9), L), await a.evaluate((L) => BENCH230.runFor(L, 1e9), L.slice().reverse()), await b.evaluate((L) => BENCH230.runFor(L, 1e9), L.slice(5).concat(L.slice(0, 5)))].map((q) => new Map(q.map((r) => [r.k, r])));
  for (const s of L) { const [x, y, z] = R.map((m) => m.get(keyOf(s))), ok = !x.err && same(x, y) && same(x, z); if (!ok) bad++; console.log((ok ? 'SAME ' : 'NOT THE SAME ') + x.k + '  ' + (x.err || short(x)) + (ok ? '' : '  / ' + (y.err || short(y)) + '  / ' + (z.err || short(z)))); }
  console.log([...new Set(a.errs.concat(b.errs))].slice(0, 6).join('\n')); await browser.close(); process.exitCode = bad ? 1 : 0;
}
async function match() {
  const browser = await launch(), a = await boot(browser), L = SAMPLES(), R = await a.evaluate((L) => BENCH230.runFor(L, 1e9), L); await a.close(); const b = await boot(browser, true); let bad = 0;
  for (const [i, s] of L.entries()) { const p = await b.evaluate((s) => BENCH230.play(s), s), q = R[i], ok = p.lost === q.lost && p.landed === q.landed; if (!ok) bad++; console.log((ok ? 'MATCH ' : 'NO MATCH ') + q.k + '\n   bench: ' + short(q) + '\n   page:  ' + short(p) + ` (${p.wall} s by the clock on the wall, ${p.frames} frames drawn)`); }
  await browser.close(); process.exitCode = bad ? 1 : 0;
}
async function trace() { const browser = await launch(), a = await boot(browser); for (const s of SAMPLES()) { const r = await a.evaluate((s) => BENCH230.runFor([s], 1e9)[0], Object.assign(s, { trace: true })); if (r.err) { console.log(r.err); continue; } const T = r.trace; delete r.trace; console.log(JSON.stringify(r)); const ev = +A.every || 6; for (let i = 0; i < T.length; i += ev) console.log(T[i].join(' | ')); } await browser.close(); }
const table = () => require('./bench230-table.js')({ A, FOES, CALLINGS, HANDS, lines });
if (require.main === module) Promise.resolve(({ run, node, twice, match, table, trace })[MODE]()).catch((e) => { console.error(e); process.exit(1); });
module.exports = { install, bare, boot, launch, FOES, CALLINGS, HANDS, specs, keyOf };
