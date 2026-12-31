// ============================================================
//  people229 — Phase 229 (30 Dec 2026): Kaelen Vance and Lyra Ashgrove, moving, wherever they are put down.
//
//  Until now the engine of the foes' full moves (js/moves203.js, js/moves221.js) drew foes only, and the moving paintings
//  (js/paintfolk76.js) drew people but not the figures that a scene puts down (`kind: 'deco'`): in the Greening Lyra slid through
//  the lanes as one still picture, and their hurt, their limp and her singing never reached the screen at all (the lore brief, 0.1
//  and 0.2). Here the two of them are drawn by figures of their own (js/figs229a.js, js/figs229b.js) as people, as companions and in
//  the scenes, by what they are asked to do:
//
//  PEOPLE229.is(e)                 'kaelen' | 'lyra' | ''   (never a foe, never an item)
//  PEOPLE229.act(e, mv, o)         begins a move. o: dur (seconds; the move's own if left out), loop, hold (its last picture stays until
//                                  stop), then (a function, once, when it is over; not when another move takes its place).
//                                  Asked for again while it runs, it does not begin again. Returns whether it began
//  PEOPLE229.stop(e[, mv])         ends it (only that one, if named)
//  PEOPLE229.now(e)                { mv, u, t } or null: the act (never what is only kept), how far through (0 to 1), and its seconds
//  PEOPLE229.keep(e, mv | null)    what this one does when nothing else: sits at the camp, sings in the choir. Walking gets them up first
//  PEOPLE229.kept(e)               that move, or ''
//  PEOPLE229.dress(e)              Kaelen 'sleeve' | 'bare'; Lyra 'shawl' | 'shift' | 'coat'
//  PEOPLE229.wear(e, state|null)   a scene says otherwise (the sleeve torn off at the Boar). null: by the day again
//  PEOPLE229.face(e, angle|null)   looks that way whatever it does (backing off with her face to it). null: its own heading again
//  PEOPLE229.lit(e), green(e)      0 to 1: how bright his arm is, and how much of her breath is in it (Book One, l.1153)
//  PEOPLE229.light(e, lit, green, secs)   sets them, for so long (secs left out: until set again; null: by what he does again)
//  PEOPLE229.shine(e)              what the light he throws on the place is worth, 1 as it always was (js/engine.js, js/body21.js)
//  PEOPLE229.figure(who, F)        a figure signs in: { MOVES (all its moves by name), of(e, dress, mv) -> the js/moves221.js figure that
//                                  has that move, as: { a move it has not: the move it shows }, state(e, F, mv) -> the move's name in the state he is in }
//
//  The moves' names: kaelen `stand, walk, run, through, above, back, knee, drink, strike, between, look, hurt, hum, sit, string, kneel,
//  write, turf, lock, down`, and for the scenes `seat, belt, wall, tear, hand`; lyra `stand, walk, hum, sing, cost, whistle, point, breathe, ground, sit, slate, show, wipe, kneel, drop, door,
//  hush, hurt, down`. A name a figure has no picture for is still an act (`now` tells it); the picture is then its `as`, or standing.
//
//  Presentation only: nothing here touches a rule, a place or a save (all of it is kept beside the figure, in a WeakMap), and no random
//  number is drawn. The acts go by the game's clock, and by the picture's while two people talk. No switch: the tests'
//  GFX.paintfolk = false alone shows the still paintings.
// ============================================================
'use strict';

const PEOPLE229 = (() => {
  if (typeof MOVES203 === 'undefined' || !MOVES203.engine) return null;
  const E = MOVES203.engine, clamp = E.clamp;
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('people229: ' + k, e); } catch (_) { /* none */ } } };
  const WHO = { kaelen: 'kaelen', lyra: 'lyra', lyra_seated: 'lyra' };
  const is = (e) => (e && e.kind !== 'enemy' && e.kind !== 'item' && !e.deathArt && typeof e.sprite === 'string' && Object.prototype.hasOwnProperty.call(WHO, e.sprite) ? WHO[e.sprite] : '');
  const flags = () => { try { return (G && G.flags) || {}; } catch (e) { return {}; } }, mapId = () => { try { return G.mapId || ''; } catch (e) { return ''; } };

  // ---------------------------------------------------------------- the clock, and what each is doing
  let clk = 0; const ST = new WeakMap(), live = new Set(), FIG = {};
  const st = (e) => { let s = ST.get(e); if (!s) ST.set(e, s = { act: null, keep: '', wear: null, face: null, light: null, low: null, spd: 0, ph: 0, x: null, y: null, T: -1, mv: '', mt: 0, up: 0, pk: null, pf: null }); return s; };
  const DUR = {   // [PROPOSED] seconds, when the asker says none
    run: 0.5, through: 0.62, above: 0.7, back: 0.6, knee: 0.8, drink: 1.8, strike: 0.7, between: 0.45, look: 1.6, hurt: 0.5, string: 4, write: 3.2, turf: 5, lock: 3, down: 1.2,
    cost: 1.6, whistle: 0.8, point: 1.1, breathe: 2.6, ground: 0.9, slate: 3, show: 2.4, wipe: 1.2, drop: 0.7, temple: 1.1, hush: 2, kneel: 1, sit: 1, tear: 0.9,
  };
  function act(e, mv, o) {
    if (!is(e) || !mv) return false; const s = st(e); o = o || {};
    if (s.act && s.act.mv === mv && running(s.act)) return false;
    s.act = { mv, t0: clk, dur: Math.max(0.01, o.dur || DUR[mv] || 1), loop: !!o.loop, hold: !!o.hold, then: typeof o.then === 'function' ? o.then : null };
    if (s.act.then) live.add(e); else live.delete(e); return true;
  }
  const running = (a) => !!a && (a.loop || a.hold || clk - a.t0 < a.dur - 1e-6);
  const stop = (e, mv) => { const s = e && ST.get(e); if (s && s.act && (!mv || s.act.mv === mv)) { s.act = null; live.delete(e); } };
  function now(e) { const s = e && ST.get(e), a = s && s.act; if (!a || !running(a)) return null; const t = clk - a.t0; return { mv: a.mv, u: a.loop ? (t / a.dur) % 1 : Math.min(1, t / a.dur), t, dur: a.dur }; }
  const keep = (e, mv) => { if (is(e)) { const s = st(e); if (s.keep !== (mv || '')) { s.keep = mv || ''; s.kt = clk; } } };
  const kept = (e) => { const s = e && ST.get(e); return s ? s.keep : ''; };
  const face = (e, a) => { if (is(e)) st(e).face = Number.isFinite(a) ? a : null; };
  function tick(dt) {
    clk += dt; for (const e of Array.from(live)) { const s = ST.get(e), a = s && s.act; if (a && a.then && (a.hold ? clk - a.t0 >= a.dur : !running(a))) { const f = a.then; a.then = null; live.delete(e); if (!a.hold) s.act = null; try { f(e); } catch (err) { warnOnce('then ' + a.mv, err); } } else if (!a || !a.then) live.delete(e); }
  }

  // ---------------------------------------------------------------- the clothes, by the day
  // Kaelen: "last of all he drew the felt sleeve up over the glass arm and laced it tight at the shoulder" (Book One, l.658, Day 2), to go in
  // to the town; the arm is bare in the clearing, and from the Greening on (l.3604, l.3802). Lyra: her mother's shawl (l.306, 2351); "A shift of
  // white wool, new" on the day of the Rite (l.2942); from the ship on the same shift, stained, in "Vane's own coat" (l.3952, l.6570)
  const TOWN = new Set(['oakhaven', 'tavern', 'lyra_house', 'rootvault']);
  function dress(e) {
    const who = is(e); if (!who) return ''; const s = ST.get(e); if (s && s.wear) return s.wear; const f = flags(), later = !!(f.escaped || f.part3 || f.part4);
    if (who === 'kaelen') return !later && !f.greening && TOWN.has(mapId()) ? 'sleeve' : 'bare';
    return later ? 'coat' : f.greening || (f.rite_started && mapId() === 'rootvault') ? 'shift' : 'shawl';
  }
  const wear = (e, state) => { if (is(e)) st(e).wear = state || null; };

  // ---------------------------------------------------------------- his light. At rest a third; it blazes when he strikes (l.1654, l.3802), and is low and full
  // after it has drunk (l.1891); locked it "would not answer him at all" (l.4465)
  const REST = 0.35, up = (u, a, b) => { const t = clamp((u - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const LIT = {
    run: (u) => REST + 0.5 * up(u, 0, 0.5), through: (u) => REST + 0.55 * up(u, 0.05, 0.35) * (1 - up(u, 0.55, 1)), above: (u) => REST + 0.55 * up(u, 0.05, 0.4) * (1 - up(u, 0.6, 1)), back: (u) => REST + 0.5 * up(u, 0.05, 0.4) * (1 - up(u, 0.6, 1)), knee: (u) => REST + 0.55 * up(u, 0.1, 0.45) * (1 - up(u, 0.65, 1)),
    strike: (u) => 0.75 + 0.25 * up(u, 0.1, 0.4) - 0.3 * up(u, 0.7, 1), drink: (u) => REST - 0.15 * up(u, 0, 0.3) + 0.8 * up(u, 0.3, 0.75) - 0.5 * up(u, 0.8, 1), look: (u) => 0.85 - 0.5 * up(u, 0.3, 1), lock: () => 0.12, tear: (u) => up(u, 0.5, 0.7), down: (u) => REST - 0.25 * up(u, 0, 1), between: () => 0.6,
  };
  const lightOf = (e) => { const s = ST.get(e), l = s && s.light; if (!l) return null; if (l.until && clk > l.until) { s.light = null; return null; } return l; };
  function lit(e) { if (is(e) !== 'kaelen') return 0; const l = lightOf(e); if (l && l.lit != null) return l.lit; const n = now(e); return n && LIT[n.mv] ? clamp(LIT[n.mv](n.u), 0, 1) : !n && kept(e) === 'hand' ? 0.5 : REST; }
  function green(e) { if (is(e) !== 'kaelen') return 0; const l = lightOf(e); return l && l.green != null ? l.green : 0; }
  const light = (e, v, g, secs) => { if (is(e)) st(e).light = v == null && g == null ? null : { lit: v == null ? null : clamp(v, 0, 1), green: g == null ? null : clamp(g, 0, 1), until: secs > 0 ? clk + secs : 0 }; };
  // (the felt is on his arm yet, though the scene has said that it is off: until the teeth have done it)
  const tearing = (e) => { const n = now(e); return !!n && n.mv === 'tear' && n.u < 0.53; };
  // under the sky by day it hardly shows on the ground or on anybody's face: by night, below ground and indoors it is what it was
  const byDay = () => { try { if (!G.map || !G.map.outdoor) return 1; const h = (((+G.tod || 0) % 1) + 1) % 1 * 24, d = clamp(Math.min((h - 5.5) / 2, (19.5 - h) / 2), 0, 1); return 1 - 0.9 * d; } catch (err) { return 1; } };
  const shine = (e) => { if (is(e) !== 'kaelen') return 1; return byDay() * thrown(e); };
  const thrown = (e) => { if (dress(e) === 'sleeve' || tearing(e)) return 0.15; const v = lit(e); return v <= REST ? 0.35 + 0.65 * v / REST : 1 + 0.35 * (v - REST) / (1 - REST); };

  // ---------------------------------------------------------------- which picture
  // (Options, Glowing glass and flame, off: his arm is only what falls on it)
  const unlit = (s) => { try { if (!s.emit || GFX.emissive !== false) return s; } catch (e) { return s; } return s._unlit || (s._unlit = Object.assign({}, s, { emit: null, _mask: null, _half: undefined })); };
  const on = () => { try { return GFX.paintfolk !== false && GFX.pixelfolk !== true; } catch (e) { return true; } };
  const figure = (who, F) => { FIG[who] = F; };
  const figOf = (e, who, mv) => { const P = FIG[who]; if (!P) return null; const F = P.of(e, dress(e), mv || 'stand'); return F && F.fig && E.onF(F.fig) ? F : null; };
  // (js/paintfolk76.js leaves to this file whoever is drawn here, and does not spend a painting on them)
  const takes = (e) => { const who = on() && is(e); return !!(who && figOf(e, who)); };
  const rigOf = (e) => { const who = on() && is(e), F = who && figOf(e, who); return F ? F.id : ''; };   // (its painting's name, for the queue of js/paintfolk76.js)
  const STRIDE = 1.15, RUNS = 3.7;
  // the ground each covers is measured here, for a figure of a scene has nobody who does it (js/anim.js measures people and foes)
  function step(e, s) {
    const T = ANIM.T; if (T === s.T) return; const dt = s.T < 0 || T < s.T ? 0 : T - s.T, d = s.x == null ? 0 : Math.hypot(e.x - s.x, e.y - s.y), v = dt > 0 && d < 1.2 ? Math.min(7, d / dt) : 0;
    if (dt > 0) { const k = Math.min(1, dt * 12); s.spd += (v - s.spd) * k; if (d < 1.2) { s.ph += d; if (d > 1e-4) s.dir = Math.atan2(e.y - s.y, e.x - s.x); } } s.mt += dt; s.dt = dt; s.x = e.x; s.y = e.y; s.T = T;
  }
  const heading = (e, s) => {
    if (s.face != null) return s.face; if (e.kind === 'deco' && s.spd > 0.3 && Number.isFinite(s.dir)) return s.dir;
    return Number.isFinite(e.facing) ? e.facing : Math.atan2(Engine.cam.y - e.y, Engine.cam.x - e.x);
  };
  const octant = (e, s) => { const c = Engine.cam, rel = Math.atan2(c.y - e.y, c.x - e.x) - heading(e, s); return ((Math.round(-rel / (Math.PI / 4)) % 8) + 8) % 8; };
  const inTalk = (e) => { try { return G.state === 'dialogue' && DLG.ent === e; } catch (err) { return false; } };
  // { mv, i }: the move of the figure's own list, and which of its pictures
  function choose(e, s, P) {
    const MV = P.MOVES, has = (m) => (MV[m] ? m : P.as && MV[P.as[m]] ? P.as[m] : ''), a = now(e), moving = s.spd > 0.25, one = (m, u) => { const n = MV[m].n; return { mv: m, i: MV[m].loop ? Math.floor((((u % 1) + 1) % 1) * n) % n : Math.round(clamp(u, 0, 1) * (n - 1)) }; };
    const set = (m) => { if (s.mv !== m) { s.mv = m; s.mt = 0; } };
    if (a) { const m = has(a.mv); if (m && !(a.mv === 'run' && !moving && a.t > 0.25)) { set(m); s.low = MV[m].low || ''; const p = MV[m].period; return one(m, MV[m].loop && p ? (/^(walk|run)$/.test(m) ? s.ph / p : a.t / p) : a.u); } }
    if (moving && !(s.low && !a && s.spd < 0.4)) { const run = s.spd > RUNS && has('run'), m = run || has('walk'); s.low = ''; if (m) { set(m); return one(m, s.ph / (MV[m].period || STRIDE) / (e.scale || 1)); } }
    // sat or knelt, he goes down to it and gets up from it (`down`: the move that takes him there); the first time he is seen he is there already
    const k = s.keep && has(s.keep), talk = inTalk(e) && has('talk'), base = k || talk || has('stand'), want = (MV[base] && MV[base].low) || '';
    if ((s.low || '') !== want && s.low != null && s.pk) {
      const go = want || s.low, m = go + (want ? 'Down' : 'Up'), src = go + 'Down'; if (MV[src]) { if (s.mv !== m) { s.mv = m; s.mt = 0; } const D = MV[src].secs || 0.7; if (s.mt < D) return one(src, want ? s.mt / D : 1 - s.mt / D); }
    }
    s.low = want; if (!base) return null; set(base); const M = MV[base], still = E.reduced() && M.loop && base !== 'talk';
    return one(base, still ? 0 : M.loop ? s.mt / (M.period || 3.4) : 1);
  }
  function picture(e) {
    const who = is(e), P = FIG[who]; if (!figOf(e, who)) return null; const s = st(e); E.allowance(); step(e, s);
    const c = choose(e, s, P), F = c && figOf(e, who, c.mv); if (!F) return null; const o = octant(e, s), m = P.state ? P.state(e, F, c.mv) : c.mv; s.shown = { mv: c.mv, i: c.i, o, m };
    let sp = E.frameOrNear(F.fig, m, c.i, o); if (!sp) sp = s.pk && s.pf === F ? s.pk : E.getFrame(F.fig, m, c.i, o, true);
    // (what comes next of an act is painted while there is leave to, so that it comes whole)
    if (s.act && running(s.act) && E.budget() > 0) { const mv = F.fig.from ? c.mv : m, n = F.MOVES[mv].alone ? 0 : F.MOVES[mv].n; for (let j = c.i + 1; j < n && j < c.i + 5 && E.budget() > 0; j++) E.getFrame(F.fig, mv, j, o); }   // (his brighter pictures are made from the plain one; hers, sat or walking, are pictures of their own)
    if (sp) { s.pk = sp; s.pf = F; } return sp;
  }

  // ---------------------------------------------------------------- hooks
  try {
    if (typeof update === 'function') { const _u = update; update = function (dt) { const go = typeof G !== 'undefined' && G.state === 'play'; const r = _u.apply(this, arguments); try { if (go) tick(dt || 0); } catch (e) { warnOnce('tick', e); } return r; }; }
    if (typeof animFrame === 'function') { const _a = animFrame; animFrame = function () { const r = _a.apply(this, arguments); try { if (typeof G !== 'undefined' && G.state === 'dialogue') tick(ANIM.dt || 0); } catch (e) { warnOnce('tick', e); } return r; }; }
    if (typeof animDirectionalSprite === 'function') {
      const _d = animDirectionalSprite; animDirectionalSprite = function (e) {
        const r = _d.apply(this, arguments);
        if (e && is(e)) try { if (on()) { const sp = picture(e); if (sp) { e.animSkew = 0; e.animLift = 0; e.animSX = 1; e.animSY = 1; return { sprite: E.sized(e, unlit(sp)), flip: false }; } } } catch (err) { warnOnce('picture', err); }
        return r;
      };
    }
  } catch (e) { warnOnce('wire', e); }

  return { is, act, stop, now, keep, kept, dress, wear, face, lit, green, light, shine, tearing, figure, takes, rigOf, picture, shown: (e) => { const s = e && ST.get(e); return (s && s.shown) || null; }, tick, clock: () => clk, FIG, DUR, REST };
})();
if (typeof window !== 'undefined') window.PEOPLE229 = PEOPLE229;
