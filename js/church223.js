// ============================================================
//  church223 — Phase 223: the Church's three, each with a fight of his own.
//
//  The owner, 24 Dec 2026 (18:14): "as few enemies as possible to have the same attack patterns and moves"; 25 Dec (01:57):
//  "approve all" (story/Game Layer/Phase 220 - The foes ... (for ruling).md, 11 to 13). Every number here is [PROPOSED].
//
//    A Flambeau of   never flinches, never gives ground and never stops for a wound; he runs if you run (Book Two, Part Two, l.3047:
//    the Chain       "censers swinging ... coming at a run"). He lets out chain and the censer goes round him three times: get inside
//                    it, where the chain is too long to touch you. Stay there and he winds the chain round his fist (Book One, l.181)
//                    and strikes with what is left [ADDED]: step out. He lifts it over his head and brings it down in a line before
//                    him: step aside. His fire is your shade on the chain, as it was (js/pilgrim95.js).
//    The Lamplighter draws with fire: he sets the lit end of the stave on the boards and runs a ring round you. Closed, it flares
//                    ("a Flambeau ... raised his stave, and the white-gold fire in its cage flared", Book One, l.2271). Cross the
//                    line before he closes it (or through it, and your coat burns): he stands spent. Fire on the boards is a wall
//                    to him too; over it he can only push you with the shaft. Near him he sweeps the stave round before him.
//    Aurel Sant      almost a service, always in the same order: the stave high, and down in a line; the stave low, and round, under a guard; both
//                    hands wide, and the fire climbs: stand close to him, or stand off. Then he bows. It burned "for as long as
//                    faith did" (Book Four, Part One, l.828): his fire is his life. As he fails it sinks: his reach shortens, and so
//                    does the shade that keeps the white off you both. He is not killed: it goes out, and he kneels.
//
//  Glass-fire on the ground (fires) burns whoever stands in it, and on the Pilgrim Chain the white stands off it. Fire that has hit
//  you takes in your coat for a moment ("Her coat was on fire", Book Four, Part One, l.762).
//
//  How it runs: as js/machines222.js, with the same borrowed parts (OFFICE221.kit). js/game.js enemyUpdate asks step(e) for a foe
//  with def.church ('flambeau', 'lamplighter' or 'sant'). What he is doing is e.m223 = { k, t, dur, ... }, never saved. Nothing is
//  drawn by chance but the blows' own rolls. Pictures: js/figs223.js. The censer at the end of its chain, and the edge of Sant's
//  shade on the ground, are drawn here.
//  Co-op: the host decides. What he is doing goes in the foe's five bits (js/sync19.js), the way the Lamplighter has turned and where
//  the censer is in its round in the foe's direction byte, the fires on the ground and a burning coat in the extension 's223'.
//
//  CHURCH223.step(e, dt, dist, canSee) · show(e) · code(e) · heard(e, n) · fire(e) · shade(e) · lay(x, y, o) · snuff() · fires · seen()
//  · burning() · S · G2 · B · TX · reset()
// ============================================================
'use strict';

const CHURCH223 = (() => {
  if (typeof OFFICE221 === 'undefined' || !OFFICE221 || !OFFICE221.kit) return null;
  const K = OFFICE221.kit, { blow, heading, walk, shove, level, guestTurn, isGuest, say, both, also, unguarded, toView, ground, groundRing, postAt, PS, SY, sfx, clamp } = K;
  const PI2 = Math.PI * 2;
  const B = {
    FLAM: { march: 0.85, slow: 0.55, run: 2.3, far: 4.2, flee: 1.1, runs: 0.8, near: 2.7, stop: 0.7, rest: 0.55, stay: 1.0,   // stay: stun shorter than this is a flinch, and he does not
      letOut: 0.85, turn: 0.8, turns: 3, inner: 1.2, outer: 2.65, R: 2.15, ringDmg: [3, 7], gather: 0.6,
      wrap: 1.05, short: 0.5, shortAt: 0.4, shortR: 1.4, shortArc: 1.0,
      lift: 0.9, lock: 0.28, down: 0.6, downAt: 0.42, downR: 2.5, wide: 0.42, downDmg: [6, 12] },
    LAMP: { first: 2.0, every: 7.5, again: 0.8, near: 4.6, plant: 0.8, R: 2.0, v: 3.5, gap: 0.3, most: 7.5, out: 0.35, line: 0.3, burns: 6.5,
      lift: 0.9, flare: 0.5, flareAt: 0.4, flareDmg: [9, 15], spent: 1.5, wall: 0.55,
      reach: 1.95, back: 0.85, sweep: 0.55, sweepAt: 0.42, arc: 1.15, after: 0.5, close: 1.15, set: 0.4, push: 0.45, pushAt: 0.35, pushR: 2.1, pushArc: 0.6, pushTo: 1.6, pushDmg: [2, 4] },
    SANT: { pace: 0.75, rest: 0.6, raise: 1.15, lock: 0.3, bring: 0.6, bringAt: 0.44, L: [1.35, 1.15], wide: 0.45, mark: [3, 6], markR: 0.6,
      lower: 0.95, pass: 0.6, passAt: 0.4, P: [1.2, 0.85], arc: 1.3, passDmg: [5, 10], open: 1.6, bless: 0.7, blessAt: 0.35, inner: 1.3, past: 0.6, blessDmg: [8, 14], bow: 1.8,
      shade: [1.35, 1.45], least: 0.12, gutter: 0.36 },
    FIRE: { hurt: 5, coat: 3, coatHurt: 1.4 },                     // harm a second on it, and for how long and how hard a coat burns
  };
  const TX = {
    letOut: 'The Flambeau lets out chain, and the censer begins to go round.', inside: 'Inside the swing the chain is too long to touch you.', ring: 'The censer comes round on its chain and catches you.',
    wrap: 'He winds the chain round his fist. Get clear of him.', short: 'He strikes you with the censer in his fist.', lift: 'The Flambeau swings the censer up over his head.', down: 'The censer comes down on you.', runs: 'He comes on at a run.',
    plant: 'The Lamplighter sets the lit end of his stave on the ground, and the ground takes fire.', draws: 'He is drawing a ring round you. Cross the line before he closes it.', closed: 'The ring is closed. He lifts his stave, and the fire in it climbs.', flare: 'He brings the stave down, and everything inside the ring burns.',
    crossed: 'You are over the line, and he has drawn it round nobody. He leans on his stave.', wall: 'He will not cross his own fire.', sweep: 'He sweeps the stave round, and fire runs along the ground after it.', push: 'He shoves you back with the shaft of the stave.',
    raise: 'The Brother-Captain lifts his stave high.', lower: 'The Brother-Captain lowers his stave.', open: 'He opens both his hands, and the fire climbs. Stand close to him, or stand off.', bless: 'The light comes down all round him, and you are standing in it.', close: 'It falls all round him, and not on you.',
    gutter: 'The fire in his stave gutters, and sinks into its cage. The shade round you both draws in.', bow: 'He bows his head over the stave.', under: 'The stave goes low, under your guard.',
    coat: 'Your coat has caught.', src: 'Glass-fire',
  };
  const S = { coat: 0, acc: 0, cx: null, told: {}, st: { rings: 0, ringHits: 0, inside: 0, wraps: 0, shorts: 0, downs: 0, downHits: 0, draws: 0, closed: 0, flares: 0, crossed: 0, sweeps: 0, pushes: 0, walls: 0, raises: 0, brought: 0, passes: 0, blessed: 0, bows: 0, laid: 0, coats: 0 } };
  const G2 = { coat: 0, acc: 0 };                                // the co-op partner's, on the host's page
  const fires = [];                                              // glass-fire on the ground, on the host's page: { x, y, r, t, k, map }
  let far = null, dirty = 0, lastSent = 0;                        // on a guest's page: what the host sent; on the host's: what has yet to be sent
  const ents = new Map();                                        // the pictures of the fires, made by each page for itself
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('church223: ' + k, e); } catch (_) { /* no console */ } } };
  const once = (k, fn) => { if (!S.told[k]) { S.told[k] = 1; fn(); } };
  const FL = B.FLAM, LA = B.LAMP, SA = B.SANT, cam = () => Engine.cam;

  // ---------------------------------------------------------------- what he is doing
  const LISTS = { flambeau: ['letOut', 'ring', 'gather', 'wrap', 'short', 'lift', 'down'], lamplighter: ['plant', 'draw', 'lift', 'flare', 'spent', 'back', 'sweep', 'set', 'push'], sant: ['raise', 'bring', 'lower', 'pass', 'open', 'bless', 'bow'] };
  const DUR = { flambeau: { letOut: FL.letOut, ring: FL.turn * FL.turns, gather: FL.gather, wrap: FL.wrap, short: FL.short, lift: FL.lift, down: FL.down },
    lamplighter: { plant: LA.plant, draw: LA.most, lift: LA.lift, flare: LA.flare, spent: LA.spent, back: LA.back, sweep: LA.sweep, set: LA.set, push: LA.push },
    sant: { raise: SA.raise, bring: SA.bring, lower: SA.lower, pass: SA.pass, open: SA.open, bless: SA.bless, bow: SA.bow } };
  const kindOf = (e) => (e && e.kind === 'enemy' && e.def && LISTS[e.def.church] ? e.def.church : null);
  const act = (e, k, o) => { e.m223 = Object.assign({ k, t: 0, dur: DUR[kindOf(e)][k] }, o || {}); return true; };
  const rest = (e, s) => { e.m223 = null; e.m223w = s || 0; };
  const doing = (e) => { const f = e._m223g; if (isGuest() && f) return { k: f.k, t: ANIM.T - f.T0, dur: DUR[kindOf(e)][f.k] }; const o = e.m223; return o && e.state === 'chase' && !(e.stun > 0) ? o : null; };
  function show(e) {
    const kind = kindOf(e); if (!kind) return null; const o = doing(e);
    if (o) return { mv: o.k, u: clamp(o.t / o.dur, 0, 1) };
    return kind === 'flambeau' && (e._spd || 0) > 2 ? { walk: 'run' } : null;
  }
  const code = (e) => { const L = LISTS[kindOf(e)], o = e.m223; return L && o && e.state === 'chase' && !(e.stun > 0) ? L.indexOf(o.k) + 1 : 0; };
  function heard(e, n) { const L = LISTS[kindOf(e)]; if (!L) return; const k = L[n - 1] || null, f = e._m223g; if (!k) e._m223g = null; else if (!f || f.k !== k) e._m223g = { k, T0: ANIM.T }; }

  // ---------------------------------------------------------------- his fire, and what it holds off
  const fire = (e) => clamp((e.hpMax > 0 ? e.hp / e.hpMax : 1), 0, 1);          // Aurel Sant's: it is his life
  const shade = (e) => (e.dead ? 0 : SA.shade[0] + SA.shade[1] * fire(e));

  // ---------------------------------------------------------------- glass-fire on the ground
  const open = (x, y) => { try { return !G.map.isBlocked(x | 0, y | 0) && Math.abs(ground(x, y) - feetOf(G.player)) <= 1.2; } catch (e) { return true; } };
  function lay(x, y, o) {
    o = o || {}; if (!open(x, y)) return null; const f = { x, y, r: o.r || LA.line, t: o.t || LA.burns, k: o.k || 0, map: G.mapId }; if (fires.length > 63) fires.shift();
    fires.push(f); dirty = 1; S.st.laid++; return f;
  }
  const seen = () => (isGuest() ? (far ? far.f : []) : fires);
  const onFire = (x, y) => { for (const f of fires) if (f.r > 0 && f.map === G.mapId && Math.hypot(f.x - x, f.y - y) < f.r) return true; return false; };
  // on the Pilgrim Chain the white stands off it (js/pilgrim95.js shadeAt)
  const shades = (x, y) => { for (const f of seen()) if (f.k === 1 && Math.hypot(f.x - x, f.y - y) < 1.9) return true; return false; };
  // what fire does to whoever is being struck: nothing at all, to one who is proof against it (js/gear201.js)
  const fireK = () => { try { return GEAR201.fireMul(); } catch (e) { return 1; } };
  function catchCoat() { if (!(fireK() > 0)) return; const R = guestTurn() ? G2 : S; if (R.coat <= 0) { S.st.coats++; say(TX.coat, 'bad', 2200); } R.coat = B.FIRE.coat; }
  // hurt by fire, not by a blow: no guard turns it, and what is fire-proof counts (js/gear201.js). Run as whoever is burning
  function scorch(n) { const p = G.player; p.hp -= n; if (!guestTurn()) G.hurtT = 0.12; if (p.hp <= 0 && !guestTurn()) die(TX.src); }
  function burnTick(R, x, y, dt) {
    const on = onFire(x, y); if (!on && !(R.coat > 0)) { R.acc = 0; return; }
    if (R.coat > 0) R.coat = Math.max(0, R.coat - dt);
    R.acc += dt * (on ? B.FIRE.hurt : B.FIRE.coatHurt) * fireK();
    if (R.acc >= 1) { const n = Math.floor(R.acc); R.acc -= n; scorch(n); }
  }
  const burning = () => (isGuest() ? !!(far && far.b) : S.coat > 0 || onFire(cam().x, cam().y));
  // "High and bright and untroubled" (Book Four, Part One, l.790): four pictures of a
  // low flame of a few tongues, drawn once, by sums and never by chance
  const FLAMES = 4;
  function flames() {
    if (Engine.sprites.p223_flame0 || typeof document === 'undefined') return;
    const W = 112, H = 52;
    for (let n = 0; n < FLAMES; n++) {
      const d = new Uint32Array(W * H), tongues = [[-48, 0.3, 8], [-37, 0.52, 10], [-25, 0.78, 11], [-13, 0.5, 9], [-3, 1, 12], [10, 0.72, 11], [21, 0.9, 11], [33, 0.56, 10], [43, 0.4, 9], [50, 0.24, 6]];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        let v = 0; const up = (H - 1 - y) / (H - 3), px = x - W / 2 + 0.5;
        tongues.forEach(([cx, h, w], i) => {
          const hh = h * (0.86 + 0.14 * Math.sin(n / FLAMES * PI2 + i * 2.1)), u = up / hh; if (u > 1) return;
          const sway = 5 * u * u * Math.sin(n / FLAMES * PI2 + i * 1.7 + u * 2.4), half = w * (u < 0.22 ? 0.75 + 1.3 * u : 1.04 * Math.pow(1 - (u - 0.22) / 0.78, 1.15)); v = Math.max(v, 1 - Math.abs(px - cx * (1 - 0.2 * u) - sway) / Math.max(0.5, half) - 0.3 * u);
        });
        if (v <= 0.02) continue;
        const c = v > 0.66 ? [255, 236, 180] : v > 0.42 ? [250, 198, 98] : v > 0.2 ? [226, 142, 48] : [168, 84, 26];
        d[y * W + x] = (255 << 24 | c[2] << 16 | c[1] << 8 | c[0]) >>> 0;
      }
      const name = 'p223_flame' + n; Engine.addSprite(name, { w: W, h: H, hs: 0.4, cx: 0.5, dy: 0, data: d }); if (Engine.setEmissive) { const m = new Uint8Array(W * H); for (let i = 0; i < m.length; i++) m[i] = (d[i] >>> 24) && (d[i] >>> 8 & 255) > 100 ? 1 : 0; Engine.setEmissive(name, m); }
    }
  }
  // each page makes its own pictures of the fires, from the list
  function picture() {
    const L = seen(); if (!L.length && !ents.size) return; flames();
    const now = new Set();
    for (const f of L) {
      if (f.map && f.map !== G.mapId) continue; const key = Math.round(f.x * 8) + ',' + Math.round(f.y * 8); now.add(key); let e = ents.get(key);
      if (!e || G.ents.indexOf(e) < 0) {
        // a light for the great ones, and for one in twelve of a line: they stand close, and together would drown the place
        const lit = f.k === 1 || ents.size % 12 === 3;
        e = { kind: 'deco', sprite: 'p223_flame0', x: f.x, y: f.y, scale: 1, solid: false, radius: 0.05, transient: true, _decor: true, _fx19: true, _own19: true, nopick: true, m223: 1 }; if (lit) { e.glow = 0.25; e.lightCol = f.k === 1 ? [34, 27, 15] : [44, 34, 18]; } G.ents.push(e); ents.set(key, e);
      }
      const still = GFX.reduceMotion, h = (f.k === 1 ? 1.5 : f.k === 2 ? 1.2 : 1.1) * (0.8 + 0.4 * (((Math.round(f.x * 16) * 7 + Math.round(f.y * 16) * 13) % 11) / 10)); e.sprite = 'p223_flame' + (still ? 0 : Math.floor(ANIM.T * 9 + f.x * 3 + f.y * 5) % FLAMES);
      e.scale = h * (1 + (still ? 0 : Math.sin(ANIM.T * 7 + f.x * 5 + f.y * 3) * 0.08)) * (f.t != null ? clamp(f.t / 0.5, 0.25, 1) : 1);
    }
    for (const [key, e] of ents) if (!now.has(key)) { const j = G.ents.indexOf(e); if (j >= 0) G.ents.splice(j, 1); ents.delete(key); }
  }

  const snuff = () => { for (const f of fires) f.t = Math.min(f.t, 0.4); };   // (he is down: js/heights92.js, js/pilgrim95.js)

  // ---------------------------------------------------------------- where they stand
  const away = (e) => Math.hypot(cam().x - e.x, cam().y - e.y);
  const sight = (e) => level(e) && los(e.x, e.y, cam().x, cam().y);
  const off = (e, a) => Math.abs(normAng(heading(e) - a));
  const inLine = (e, a, L, w) => { const dx = cam().x - e.x, dy = cam().y - e.y, f = dx * Math.cos(a) + dy * Math.sin(a), s = Math.abs(-dx * Math.sin(a) + dy * Math.cos(a)); return f > 0 && f <= L && s <= w && sight(e); };
  // done to the one he is after, and to the other traveller too if it falls on both
  const each = (e, fn) => { fn(); also(e, fn); };
  const hit = (e, d, o) => { const r = blow(e, 9, d[0], d[1], o || {}); if (r === 'hit' && !G.dead) catchCoat(); return r; };

  // ---------------------------------------------------------------- a Flambeau of the Chain
  // he comes on. False: something is in the way (the game's own step then goes round it)
  function come(e, k, dt) { if (away(e) <= FL.stop) return true; const x = e.x, y = e.y; walk(e, heading(e), k, dt); return Math.hypot(e.x - x, e.y - y) > 0.3 * e.def.speed * k * dt; }
  const CENSER = {
    letOut(e, o, dt) { come(e, FL.slow, dt); if (o.t >= o.dur) { S.st.rings++; act(e, 'ring', { a: heading(e) + Math.PI, way: (e.m223n || 0) % 4 === 0 ? 1 : -1 }); } },
    // round and round, and his feet do not stop. It finds whoever it passes over, at the end of the chain and not inside it
    ring(e, o, dt) {
      come(e, FL.slow, dt); const s = PI2 / FL.turn * dt, a0 = o.a; o.a = normAng(o.a + o.way * s); e.m222f = o.a;
      if (Math.floor(o.t / FL.turn) !== o.n) { o.n = Math.floor(o.t / FL.turn); sfx('swing', { twoHanded: true }); }
      each(e, () => {
        const d = away(e); if (d < FL.inner) { if (!guestTurn()) once('inside', () => say(TX.inside, 'good', 2600)); if (!o.in) { o.in = 1; S.st.inside++; } return; }
        if (d > FL.outer || !sight(e)) return; const q = normAng(heading(e) - a0) * o.way; if (q < 0 || q > s) return;
        if (hit(e, FL.ringDmg) === 'hit') { S.st.ringHits++; say(TX.ring, 'bad', 2200); }
      });
      if (o.t >= o.dur) act(e, 'gather', { in: o.in });
    },
    gather(e, o, dt) { come(e, FL.slow, dt); if (o.t >= o.dur) rest(e, FL.rest * 0.5); },
    wrap(e, o, dt) { come(e, FL.slow * 0.5, dt); if (o.t >= o.dur) act(e, 'short', { a: heading(e) }); },
    short(e, o) {
      if (!o.hit && o.t >= o.dur * FL.shortAt) { o.hit = true; S.st.shorts++; const f = () => { if (away(e) <= FL.shortR && sight(e) && off(e, o.a) <= FL.shortArc) { if (hit(e, e.def.dmg) === 'hit') say(TX.short, 'bad', 2200); } else if (!guestTurn()) sfx('swing', {}); }; each(e, f); }
      if (o.t >= o.dur) rest(e, FL.rest);
    },
    lift(e, o, dt) { if (o.t < o.dur - FL.lock) { come(e, FL.slow, dt); o.a = heading(e); } if (o.t >= o.dur) act(e, 'down', { a: o.a == null ? heading(e) : o.a }); e.m222f = o.a; },
    down(e, o) {
      e.m222f = o.a;
      if (!o.hit && o.t >= o.dur * FL.downAt) {
        o.hit = true; S.st.downs++; sfx('hit', { metal: true }, { blunt: true }); const x = e.x + Math.cos(o.a) * FL.R, y = e.y + Math.sin(o.a) * FL.R;
        each(e, () => { if (inLine(e, o.a, FL.downR, FL.wide) && hit(e, FL.downDmg, { heavy: true }) === 'hit') { S.st.downHits++; say(TX.down, 'bad', 2200); } }); lay(x, y, { r: 0.4, t: 2.5, k: 2 });
      }
      if (o.t >= o.dur) rest(e, FL.rest);
    },
  };
  function flambeau(e, dt, dist, see) {
    if (!see) return false;
    // if you run, he runs (a stretch at a time, so that he does not stutter)
    const gone = e.m223d != null && dt > 0 ? (dist - e.m223d) / dt : 0; e.m223d = dist; if (dist > FL.far || (gone > FL.flee && dist > 2)) { if (!(e.m223r > 0)) once('runs', () => say(TX.runs, 'warn', 1800)); e.m223r = FL.runs; }
    if (e.m223r > 0) e.m223r -= dt;
    if (dist < FL.near && level(e)) {
      e.m223r = 0; const n = e.m223n = (e.m223n || 0) + 1;
      if (dist < FL.inner) { S.st.wraps++; say(TX.wrap, 'warn', 1800); sfx('hit', { metal: true }); return act(e, 'wrap'); }
      if (n % 3 === 0) { say(TX.lift, 'warn', 1600); return act(e, 'lift'); }
      say(TX.letOut, 'warn', 2000); sfx('hit', { metal: true }); return act(e, 'letOut');
    }
    return come(e, e.m223r > 0 ? FL.run : FL.march, dt);
  }

  // ---------------------------------------------------------------- the Lamplighter of the Seventh Chain
  // where the ring round (cx, cy) lies in direction a: drawn in where the floor ends or a wall stands
  const room = (x, y, e) => open(x, y) && open(x + 0.22, y) && open(x - 0.22, y) && open(x, y + 0.22) && open(x, y - 0.22) && !postAt(x, y, e);   // (he is as wide as that)
  function onRing(o, a, e) { for (let r = LA.R; r > 0.9; r -= 0.2) { const x = o.cx + Math.cos(a) * r, y = o.cy + Math.sin(a) * r; if (room(x, y, e)) return [x, y]; } return null; }
  // is there floor for a whole ring round (cx, cy), and for him to walk to it and all the way round? If not he does not begin one
  function fits(e, cx, cy) {
    const o = { cx, cy }, a0 = Math.atan2(e.y - cy, e.x - cx), way = (p, q) => { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.12); for (let i = 1; i <= n; i++) if (!room(p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n, e)) return false; return true; };
    let p = [e.x, e.y]; for (let i = 0; i <= 50; i++) { const q = onRing(o, a0 + i / 50 * PI2, e); if (!q || !way(p, q)) return false; p = q; } return true;
  }
  // whoever he has begun a ring round is the one he finishes it on (js/partner19.js would have him think again)
  const keep = (e, o) => { if (PS()) { o.who = o.who || (guestTurn() ? 'guest' : 'host'); e.p19t = o.who; e.p19r = 1; } };
  const face = (e, a) => { e.m222f = normAng(a); e.gaze = e.m222f; };
  const BRUSH = {
    plant(e, o) { keep(e, o); face(e, heading(e)); if (o.t >= o.dur) { const c = cam(); say(TX.draws, 'bad', 3000); sfx('swing', { twoHanded: true }); S.st.draws++; act(e, 'draw', { who: o.who, cx: c.x, cy: c.y, a: Math.atan2(e.y - c.y, e.x - c.x), way: (e.m223q = (e.m223q || 0) + 1) % 2 ? 1 : -1, went: 0, last: null, out: 0 }); } },
    draw(e, o, dt) {
      keep(e, o); if (PS() && (o.who === 'guest') !== guestTurn()) { act(e, 'spent'); return; }   // (the one he was drawing round is down, or gone)
      const c = cam(); o.out = Math.hypot(c.x - o.cx, c.y - o.cy) > LA.R + LA.out ? o.out + dt : 0;
      if (o.out > 0.12) { S.st.crossed++; say(TX.crossed, 'good', 2800); act(e, 'spent'); return; }
      if (o.t >= o.dur) { act(e, 'spent'); return; }
      for (let left = LA.v * (e.slowed ? 0.6 : 1) * dt; left > 1e-6;) {
        const s = Math.min(0.06, left), p = onRing(o, o.a, e), dx = p ? p[0] - e.x : 0, dy = p ? p[1] - e.y : 0, d = Math.hypot(dx, dy);
        if (!p || (d >= 0.03 && !room(e.x + dx / d * Math.min(s, d), e.y + dy / d * Math.min(s, d), e))) { act(e, 'spent'); return; }   // (no floor that way: he leaves it)
        if (d < 0.03) { o.on = true; o.a += o.way * 0.05 / LA.R; o.went += 0.05 / LA.R; }
        else { const m = Math.min(s, d); left -= m; e.x += dx / d * m; e.y += dy / d * m; face(e, Math.atan2(dy, dx)); }
        if (o.on && (!o.last || Math.hypot(e.x - o.last[0], e.y - o.last[1]) >= LA.gap)) { if (o.last) lay(o.last[0], o.last[1], { t: LA.burns }); o.last = [e.x, e.y]; }
        if (o.went >= PI2) { if (o.last) lay(o.last[0], o.last[1], { t: LA.burns }); S.st.closed++; say(TX.closed, 'bad', 2200); act(e, 'lift', { cx: o.cx, cy: o.cy }); return; }
      }
    },
    lift(e, o) { face(e, Math.atan2(o.cy - e.y, o.cx - e.x)); if (o.t >= o.dur) act(e, 'flare', { cx: o.cx, cy: o.cy }); },
    flare(e, o) {
      if (!o.hit && o.t >= o.dur * LA.flareAt) {
        o.hit = true; S.st.flares++; sfx('hit', { metal: true }, { blunt: true });
        for (const f of fires) f.t = Math.min(f.t, 1.2);
        for (let i = 0; i < 12; i++) { const a = i * 2.39996, r = LA.R * 0.85 * Math.sqrt((i + 0.5) / 12); lay(o.cx + Math.cos(a) * r, o.cy + Math.sin(a) * r, { r: 0.0001, t: 0.8, k: 2 }); }
        each(e, () => { if (Math.hypot(cam().x - o.cx, cam().y - o.cy) > LA.R - 0.1) return; unguarded(() => damagePlayer(rndi(LA.flareDmg[0], LA.flareDmg[1]), TX.src)); if (!G.dead && fireK() > 0) { catchCoat(); say(TX.flare, 'bad', 2600); } });
      }
      if (o.t >= o.dur) act(e, 'spent');
    },
    spent(e, o) { if (o.t >= o.dur) { e.m223c = LA.every; rest(e, 0.2); } },
    back(e, o) { if (o.t < o.dur - 0.3) face(e, heading(e)); if (o.t >= o.dur) { S.st.sweeps++; act(e, 'sweep'); } },
    sweep(e, o) {
      if (!o.hit && o.t >= o.dur * LA.sweepAt) {
        o.hit = true; each(e, () => { if (away(e) <= LA.reach + 0.1 && sight(e) && off(e, e.m222f) <= LA.arc) { if (hit(e, e.def.dmg, { heavy: true }) === 'hit') say(TX.sweep, 'bad', 2200); } });
        for (const q of [-0.75, -0.25, 0.25, 0.75]) lay(e.x + Math.cos(e.m222f + q) * 1.55, e.y + Math.sin(e.m222f + q) * 1.55, { t: 3.2 });
      }
      if (o.t >= o.dur) rest(e, LA.after);
    },
    set(e, o) { face(e, heading(e)); if (o.t >= o.dur) act(e, 'push'); },
    push(e, o) {
      if (!o.hit && o.t >= o.dur * LA.pushAt) { o.hit = true; if (away(e) <= LA.pushR && sight(e) && off(e, e.m222f) <= LA.pushArc) { const r = blow(e, 9, LA.pushDmg[0], LA.pushDmg[1], {}); if (r === 'hit' && !G.dead) { S.st.pushes++; shove(e, LA.pushTo); say(TX.push, 'bad', 1800); } } }
      if (o.t >= o.dur) rest(e, LA.after);
    },
  };
  // fire on the ground between him and where he would step: "a wall to him too"
  function walled(e, a, s) { const x = e.x + Math.cos(a) * s, y = e.y + Math.sin(a) * s; for (const f of fires) if (f.map === G.mapId && f.r > 0.01) { const d = Math.hypot(f.x - x, f.y - y); if (d < LA.wall && d < Math.hypot(f.x - e.x, f.y - e.y)) return true; } return false; }
  function lamplighter(e, dt, dist, see) {
    if (!see) { e.m222f = null; return false; }
    const a = heading(e); face(e, a); if (e.m223c == null) e.m223c = LA.first;
    const wall = walled(e, a, 0.25);
    if (level(e)) {
      if (wall && dist < LA.pushR - 0.1) return act(e, 'set');
      if (!wall && e.m223c <= 0 && dist < LA.near && !fits(e, cam().x, cam().y)) e.m223c = LA.again;
      if (!wall && e.m223c <= 0 && dist < LA.near) { say(TX.plant, 'warn', 2600); return act(e, 'plant'); }
      if (dist < LA.close && (e.m223n = (e.m223n || 0) + 1) % 2) return act(e, 'set');
      if (dist < LA.reach - 0.1) return act(e, 'back');
    }
    if (wall) { once('wall', () => { S.st.walls++; say(TX.wall, 'good', 2800); }); return true; }
    if (dist > 0.9) { const x = e.x, y = e.y; walk(e, a, 1, dt); if (Math.hypot(e.x - x, e.y - y) < 0.3 * e.def.speed * dt) return false; }
    return true;
  }

  // ---------------------------------------------------------------- Brother-Captain Aurel Sant
  const reachOf = (e, r) => r[0] + r[1] * fire(e);
  const ORDER = ['raise', 'lower', 'open'];
  const next = (e) => { e.m223n = ((e.m223n || 0) + 1) % ORDER.length; };
  const SERVICE = {
    raise(e, o) { if (o.t < o.dur - SA.lock) o.a = heading(e); if (o.t >= o.dur) act(e, 'bring', { a: o.a == null ? heading(e) : o.a }); },
    bring(e, o) {
      if (!o.hit && o.t >= o.dur * SA.bringAt) {
        o.hit = true; next(e); const L = reachOf(e, SA.L), d = clamp(away(e), 0.9, L); sfx('hit', { metal: true }, { blunt: true });
        each(e, () => { if (inLine(e, o.a, L, SA.wide) && hit(e, e.def.dmg, { heavy: true }) === 'hit') S.st.brought++; });
        lay(e.x + Math.cos(o.a) * d, e.y + Math.sin(o.a) * d, { r: SA.markR, t: SA.mark[0] + SA.mark[1] * fire(e), k: 1 });
      }
      if (o.t >= o.dur) rest(e, SA.rest);
    },
    lower(e, o) { if (o.t < o.dur - SA.lock) o.a = heading(e); if (o.t >= o.dur) act(e, 'pass', { a: o.a == null ? heading(e) : o.a }); },
    pass(e, o) {
      if (!o.hit && o.t >= o.dur * SA.passAt) { o.hit = true; next(e); sfx('swing', { twoHanded: true }); each(e, () => { if (away(e) > reachOf(e, SA.P) || !sight(e) || off(e, o.a) > SA.arc) return; const up = UPG.blocking; if (unguarded(() => hit(e, SA.passDmg)) === 'hit') { S.st.passes++; if (up && !guestTurn()) say(TX.under, 'bad', 2200); } }); }   // low: under a guard. Step back
      if (o.t >= o.dur) rest(e, SA.rest);
    },
    open(e, o) { if (o.t >= o.dur) act(e, 'bless'); },
    // the light falls in a ring: not on whoever stands close, nor on whoever stands off
    bless(e, o) {
      if (!o.hit && o.t >= o.dur * SA.blessAt) {
        o.hit = true; next(e); try { Audio_.sfx.bell(); } catch (err) { /* silent */ }
        each(e, () => { const d = away(e); if (d > shade(e) + SA.past || !sight(e)) return; if (d < SA.inner) { say(TX.close, 'good', 2200); return; } unguarded(() => damagePlayer(rndi(SA.blessDmg[0], SA.blessDmg[1]), TX.src)); if (!G.dead && fireK() > 0) { S.st.blessed++; catchCoat(); say(TX.bless, 'bad', 2600); } });
      }
      if (o.t >= o.dur) { S.st.bows++; say(TX.bow, 'good', 2000); act(e, 'bow'); }
    },
    bow(e, o) { if (o.t >= o.dur) rest(e, 0.2); },
  };
  function sant(e, dt, dist, see) {
    if (!see) return false;
    if (fire(e) < SA.gutter && !e.m223lo) { e.m223lo = true; both(TX.gutter, 'warn'); }
    const k = ORDER[e.m223n || 0], near = k === 'raise' ? reachOf(e, SA.L) - 0.1 : k === 'lower' ? reachOf(e, SA.P) - 0.05 : shade(e);
    if (level(e) && dist < near) { if (k === 'raise') S.st.raises++; say(TX[k], 'warn', k === 'open' ? 2600 : 1600); return act(e, k); }
    const x = e.x, y = e.y; walk(e, heading(e), SA.pace, dt); return Math.hypot(e.x - x, e.y - y) >= 0.3 * e.def.speed * SA.pace * dt;
  }

  // ---------------------------------------------------------------- his step
  const KINDS = { flambeau: [flambeau, CENSER], lamplighter: [lamplighter, BRUSH], sant: [sant, SERVICE] };
  function step(e, dt, dist, see) {
    const kind = kindOf(e), KD = KINDS[kind]; if (!KD) return false;
    e.cool = 1; if (e.m223c > 0) e.m223c -= dt;
    if (kind !== 'lamplighter') e.m222f = null;
    if (e.m223) { const o = e.m223; o.t += dt; KD[1][o.k](e, o, dt, dist, see); return true; }
    if (e.m223w > 0) { e.m223w -= dt; if (kind === 'flambeau') { if (see) come(e, FL.slow, dt); e.m223d = null; return true; } if (kind === 'lamplighter') face(e, heading(e)); return true; }
    return !!KD[0](e, dt, dist, see);
  }
  // before his step: a Flambeau does not flinch (a Song or a hammer that holds a man longer still holds him); staggered, the others
  // lose what they were doing; and nobody goes on with it who has stopped fighting
  function before(e) {
    // (a new one is judged as it is given him, not as it runs out)
    if (kindOf(e) === 'flambeau') { const was = e.m223s > 0 ? e.m223s : 0; if (e.stun > was + 1e-6 && e.stun <= FL.stay) e.stun = was; e.m223s = e.stun > 0 ? e.stun : 0; }
    if (e.m223 && (e.stun > 0 || e.state !== 'chase' || e._p12netEnt)) { const k = e.m223.k; e.m223 = null; e.m223w = 0; if (kindOf(e) === 'lamplighter' && k !== 'back' && k !== 'sweep' && k !== 'set' && k !== 'push') e.m223c = LA.every; }
  }

  // ---------------------------------------------------------------- drawn over the view: the censer on its chain, the edge of the shade
  const chainOut = (e) => { const o = doing(e); return o && kindOf(e) === 'flambeau' && (o.k === 'ring' || (o.k === 'down' && o.t / o.dur > 0.12 && o.t / o.dur < 0.85) || (o.k === 'gather' && o.t / o.dur < 0.3)) ? o : null; };
  // where the censer is: { x, y, z } in the world. The host says how far round it is; between one word and the next a guest's page carries it on
  function censerAt(e) {
    const o = chainOut(e); if (!o) return null; const z0 = ground(e.x, e.y), sc = e.scale || 1; let a = Number.isFinite(e.m222f) ? e.m222f : e._m223a || 0, R, z;
    if (isGuest() && o.k === 'ring') { const g = e._m223g; if (g.a !== e.m222f) { g.way = g.a != null && Math.abs(normAng(e.m222f - g.a)) > 0.05 ? Math.sign(normAng(e.m222f - g.a)) || 1 : g.way || 1; g.a = e.m222f; g.aT = ANIM.T; } a = normAng((g.a || 0) + (g.way || 1) * PI2 / FL.turn * Math.min(0.25, ANIM.T - (g.aT || ANIM.T))); }
    if (o.k === 'ring') { const u = clamp(o.t / 0.45, 0, 1); R = 0.6 + (FL.R - 0.6) * u; z = z0 + sc * (0.62 + 0.2 * (1 - u)); e._m223a = a; }
    else if (o.k === 'gather') { const u = o.t / o.dur / 0.3; R = FL.R * (1 - u) + 0.5 * u; z = z0 + sc * 0.6; }
    else { const u = clamp((o.t / o.dur - 0.12) / (FL.downAt - 0.12), 0, 1); R = Math.max(0.15, FL.R * Math.sin(u * Math.PI / 2)); z = z0 + sc * (0.14 + 1.5 * Math.cos(u * Math.PI / 2)); }
    return { x: e.x + Math.cos(a) * R, y: e.y + Math.sin(a) * R, z, e };
  }
  function drawChain(ctx, C) {
    const e = C.e, sc = e.scale || 1, Z = toView(C.x, C.y, C.z), a = Math.atan2(C.y - e.y, C.x - e.x), A = toView(e.x + Math.cos(a) * 0.1, e.y + Math.sin(a) * 0.1, ground(e.x, e.y) + sc * 0.98); if (!A || !Z) return;
    const hid = (q) => { try { return q.x >= 0 && q.x < VW && q.y >= 0 && q.y < VIEW_H && Engine.depthAt(q.x, q.y) < q.depth - 0.35; } catch (err) { return false; } };
    const x0 = e.x + Math.cos(a) * 0.1, y0 = e.y + Math.sin(a) * 0.1, z0 = ground(e.x, e.y) + sc * 0.98, long = Math.hypot(C.x - x0, C.y - y0, C.z - z0), n = clamp(Math.round(long / 0.075), 4, 34); let p = null;
    for (let i = 0; i <= n; i++) {   // links, turn about: one seen flat, one seen on its edge; and the whole hangs a little
      const u = i / n, q = toView(x0 + (C.x - x0) * u, y0 + (C.y - y0) * u, z0 + (C.z - z0) * u - 0.12 * Math.sin(u * Math.PI));
      if (q && p && !hid(q) && Math.abs(q.x - p.x) < 40) {
        const l = Math.hypot(q.x - p.x, q.y - p.y), b = Math.atan2(q.y - p.y, q.x - p.x), h = clamp(4.6 / Math.max(0.4, q.depth), 0.9, 8), mx = (p.x + q.x) / 2, my = (p.y + q.y) / 2, flat = i % 2;
        for (const [col, k] of [['#120f0c', 1], ['#7d7264', 0.5]]) { ctx.strokeStyle = col; ctx.lineWidth = Math.max(0.5, h * 0.42 * k); ctx.beginPath(); if (flat) ctx.ellipse(mx, my, Math.max(0.6, l * 0.62), h * 0.42, b, 0, PI2); else { ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); } ctx.stroke(); }
      }
      p = q;
    }
    if (hid(Z)) return; const s = clamp(15 / Math.max(0.45, Z.depth), 2, 34);   // the censer: a glow, a pierced iron pot, the fire in it
    const g = ctx.createRadialGradient(Z.x, Z.y, 0, Z.x, Z.y, s * 1.9); g.addColorStop(0, 'rgba(255,232,170,.75)'); g.addColorStop(0.4, 'rgba(255,190,90,.28)'); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(Z.x - s * 2, Z.y - s * 2, s * 4, s * 4);
    ctx.fillStyle = '#191512'; ctx.beginPath(); ctx.arc(Z.x, Z.y, s * 0.52, 0, PI2); ctx.fill(); ctx.fillStyle = '#4a423a'; ctx.beginPath(); ctx.arc(Z.x - s * 0.12, Z.y - s * 0.14, s * 0.3, 0, PI2); ctx.fill();
    ctx.fillStyle = '#ffdf9a'; for (let i = 0; i < 5; i++) { const b = i / 5 * PI2 + 0.4; ctx.fillRect(Z.x + Math.cos(b) * s * 0.3 - s * 0.07, Z.y + Math.sin(b) * s * 0.22 - s * 0.05, s * 0.14, s * 0.12); }
    const fl = GFX.reduceMotion ? 1 : 1 + 0.15 * Math.sin(ANIM.T * 17); ctx.fillStyle = 'rgba(255,236,180,.9)'; ctx.beginPath(); ctx.moveTo(Z.x - s * 0.24, Z.y - s * 0.36); ctx.quadraticCurveTo(Z.x - s * 0.1, Z.y - s * 0.9 * fl, Z.x, Z.y - s * 1.15 * fl); ctx.quadraticCurveTo(Z.x + s * 0.12, Z.y - s * 0.8 * fl, Z.x + s * 0.24, Z.y - s * 0.36); ctx.fill();
  }
  function draw() {
    if (typeof Engine === 'undefined' || !Engine.ctx || !G.map || G.state === 'title') return; const ctx = Engine.ctx; let on = false;
    const begin = () => { if (!on) { on = true; ctx.save(); ctx.lineCap = 'round'; ctx.beginPath(); ctx.rect(0, 0, VW, VIEW_H); ctx.clip(); } };
    for (const e of G.ents) {
      const kind = kindOf(e); if (!kind || e.dead || e.hidden) continue;
      if (kind === 'sant' && e.state === 'chase') {
        begin(); groundRing(ctx, e.x, e.y, shade(e), 0.6, [['#5a4a30', 2.6, 0.25], ['#e8d8a8', 0.9, 0.6]]); const o = doing(e);
        if (o && (o.k === 'open' || o.k === 'bless')) { const u = o.k === 'open' ? clamp(o.t / o.dur, 0, 1) : 1; groundRing(ctx, e.x, e.y, SA.inner, u, [['#ffd98a', 1.6, 0.9]]); groundRing(ctx, e.x, e.y, shade(e) + SA.past, u, [['#ffd98a', 1.6, 0.9]]); if (o.k === 'bless' && !GFX.reduceMotion) { const v = clamp(o.t / o.dur, 0, 1); for (let i = 0; i < 4; i++) groundRing(ctx, e.x, e.y, SA.inner + (shade(e) + SA.past - SA.inner) * (i + v) / 4, 1 - v, [['#fff0c4', 3, 0.5]]); } }
      }
      const C = censerAt(e); if (C) { begin(); drawChain(ctx, C); }
    }
    if (on) ctx.restore();
  }

  // ---------------------------------------------------------------- every frame
  function reset() {
    fires.length = 0; dirty = 1; far = null; for (const e of ents.values()) { const j = G.ents ? G.ents.indexOf(e) : -1; if (j >= 0) G.ents.splice(j, 1); } ents.clear();
    S.coat = G2.coat = S.acc = G2.acc = 0; S.told = {}; try { for (const e of G.ents) if (kindOf(e)) { e.m223 = null; e.m223w = 0; e.m223c = null; e.m223n = 0; e.m223s = 0; e._m223g = null; e.m222f = null; } } catch (err) { /* no world */ }
  }
  function tick(dt) {
    if (!isGuest()) {
      far = null; const ps = PS();
      for (let i = fires.length - 1; i >= 0; i--) { const f = fires[i]; f.t -= dt; if (f.t <= 0 || f.map !== G.mapId) { fires.splice(i, 1); dirty = 1; } }
      if (fires.length || S.coat > 0) { if (!(ps && ps.hostDown) && !G.dead) burnTick(S, cam().x, cam().y, dt); }
      if (ps && !ps.down && (fires.length || G2.coat > 0)) PARTNER19.alsoOn('guest', null, () => burnTick(G2, cam().x, cam().y, dt)); else if (!ps) G2.coat = 0;
      if (G.dead || (ps && ps.hostDown)) S.coat = 0; if (ps && ps.down) G2.coat = 0;   // (down: it is out)
    }
    picture();
    if (burning() && !G.dead) { try { if (/^(p223-burn)?$/.test(document.getElementById('fx').className)) fx('p223-burn', 160); } catch (e) { /* no overlay */ } }
  }
  function wire() {
    const _eu = enemyUpdate; enemyUpdate = function (e) { if (!e.dead && kindOf(e)) { try { before(e); } catch (err) { warnOnce('before', err); } } return _eu.apply(this, arguments); };
    const _up = update; update = function (dt) { const r = _up.apply(this, arguments); try { if (dt > 0 && G.map && G.player && G.state === 'play') tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    const _dh = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('draw', e); } return _dh.apply(this, arguments); };   // before the hands are drawn: the ground and the chain are behind them
    const _lm = loadMap; loadMap = function () { reset(); const r = _lm.apply(this, arguments); try { if (G.ents.some(kindOf)) flames(); } catch (e) { warnOnce('flames', e); } return r; };
    const _rg = restoreGame; restoreGame = function () { reset(); return _rg.apply(this, arguments); };
    if (typeof document !== 'undefined' && document.head) { const st = document.createElement('style'); st.id = 'p223-style'; st.textContent = '#fx.p223-burn{background:radial-gradient(ellipse at 50% 120%,rgba(255,196,96,.34),rgba(255,170,60,0) 62%)}'; document.head.appendChild(st); }
    const sy = SY(); if (sy && sy.extend) sy.extend('s223', {
      // the whole list, when it has changed and once a second besides; nothing in between
      host: () => { const now = performance.now(), b = G2.coat > 0 ? 1 : 0; if (!dirty && b === lastSent.b && now - lastSent.t < 1000) return undefined; dirty = 0; lastSent = { t: now, b }; return fires.length || b ? [b].concat(...fires.map((f) => [Math.round(f.x * 16), Math.round(f.y * 16), f.k])) : 0; },
      guest: (v) => { if (!Array.isArray(v) || v.length > 200 || !v.every((q) => typeof q === 'number' && Number.isFinite(q))) { far = null; return; } const f = []; for (let i = 1; i + 2 < v.length; i += 3) f.push({ x: v[i] / 16, y: v[i + 1] / 16, k: v[i + 2] | 0 }); far = { b: v[0] === 1, f }; },
    });
  }
  lastSent = { t: -1e9, b: 0 };
  const api = { step, open: (e) => !!e.m223 && (e.m223.k === 'spent' || e.m223.k === 'bow'),   // (Phase 230) leaning on his stave; his head bowed over it (js/blow230.js asks)
    show, code, heard, fire, shade, shades, lay, snuff, fires, seen, onFire, burning, censerAt, reachOf, reset, S, G2, B, TX, LISTS, DUR, kindOf };
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return api;
})();
if (typeof window !== 'undefined') window.CHURCH223 = CHURCH223;
