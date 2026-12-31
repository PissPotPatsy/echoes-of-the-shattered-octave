// ============================================================
//  gate236 — Phase 236 (30 Dec 2026): Old Harrow in the thorn. Book One, ch. 11 (l.3616 to 3628).
//
//  "Old Harrow was in it. He had gone to open the gate, and it had closed on him at the lock, and he was about four feet in, upright, with his face to
//  the iron and his right arm out. He had the key home. They could hear it. It went round a quarter, and stuck, and came back, and went round a quarter."
//
//  It comes between the North Gate's card and the Hedge's first word (js/greening44.js, stage 5, g44_gate 1). He is seen from behind, through it. Four
//  men go at it with axes, and you may take one; you may call to him. The thorn grows back faster than anybody cuts, the cutting stops, he is seven
//  feet in and cannot be seen; and the key goes on, for as long as the town stands there. Nothing gets him out. Lines marked b are the book's (its
//  tense brought to the game's); the rest, and every measure, are [PROPOSED].
//  Saved: g236 (1 while it goes on, 2 after), g236_cut, g236_spoke. A reload begins it again. A guest's page puts up the same people by the host's clock.
// ============================================================
'use strict';

const GATE236 = (() => {
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; }, PI = Math.PI;
  const hasG = () => typeof G !== 'undefined' && G && G.map && G.player && G.flags, F = () => G.flags;
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; console.warn('gate236: ' + k + ' failed', e); } };
  const SY = () => (typeof SYNC19 === 'object' && SYNC19 ? SYNC19 : null), guest = () => { try { const y = SY(); return !!(y && y.isGuest()); } catch (e) { return false; } };
  const cam = () => Engine.cam, dist = (a, b, c, d) => Math.hypot(a - c, b - d), clamp = (v, a, b) => (v < a ? a : v > b ? b : v), ease = (u) => { const t = clamp(u, 0, 1); return t * t * (3 - 2 * t); };
  const say = (t, cls, ms) => { try { msg(t, cls || '', ms || 6500); } catch (e) { /* cosmetic */ } };

  const TX = {
    harrow: S('Old Harrow went to open the gate, and it closed on him at the lock. He is about four feet in, upright, with his face to the iron and his right arm out. He has the key home. You can hear it. It goes round a quarter, and sticks, and comes back, and goes round a quarter.'),   // b l.3620
    stiff: S('"She\'s stiff," says Harrow, when they call to him. "She\'s always stiff in the wet."'),   // b l.3622
    axes: S('They go at it with axes. They go at it with hedging-bills and hay-knives and a Legionnaire\'s halberd somebody has pulled off a Legionnaire who is no longer using it.'),   // b l.3624
    stops: S('The thorn grows back faster than they cut, and after a while the cutting stops, and the town stands in the mud in the green light and listens to itself breathing.'),   // b l.3624
    seven: S('There is the key, as well. It goes round a quarter, and sticks, and comes back. He is seven feet in by now, and you cannot see him.'),   // b l.3626
    river: S('They have tried the river gate, and the Flume is over it, green from bank to bank. Two men went for the tannery culvert, because Lyra knows it, and have come back and said that it is full. Not of roots. Of voices.'),   // b l.3628
    thorn: S('The thorn, and an axe lying by it'), him: S('Old Harrow, in the thorn'), gone: S('The thorn'),
    cut: [S('You take up an axe that somebody has put down, and cut. It goes in to the eye. When you pull it out there is no cut there.'), S('It closes behind the blade.'), S('You clear a foot of it, as wide as a door. You look round for somebody to hold it back, and it is a wall again.')],
    call: [S('You call to him. "I hear you," says Harrow. He does not turn round. "Get them back off the post. She opens inward."'), S('You tell him to leave it. "It\'s my gate," says Harrow.'), S('"One more go," says Harrow. The key goes round a quarter.')],
    late: S('You call his name. The key goes round a quarter, and sticks, and comes back.'),
    ledger: S('Harrow'), where: S('at the North Gate, with the key home'),
    end: S('Old Harrow was in the thorn at the North Gate with the key home. It was still going round a quarter when you left.'),
    endCut: S('Old Harrow was in the thorn at the North Gate with the key home. You took an axe to it, and it closed behind the blade. The key was still going round a quarter when you left.'),
    key: S('(a key: a quarter round, and it sticks)'),
  };
  const DOOR_AT = [23.5, 1.15], FACE = 2.75, STOP = 24, HID = 31, TOLD = 38, END = 45;
  const SAYS = [[0.6, TX.harrow, '', 9000], [8.5, TX.stiff, 'voice', 6500], [14.5, TX.axes, '', 8000], [STOP, TX.stops, '', 7500], [HID, TX.seven, '', 7500], [TOLD, TX.river, '', 8500]];
  const X = { t: 0, on: false, cuts: 0, calls: 0, hit: 0, key: 0 };
  const stage = () => (hasG() ? F().g236 | 0 : 0), atGate = () => hasG() && G.mapId === 'oakhaven' && typeof GREEN44 !== 'undefined' && !!F().greening && !F().escaped && GREEN44.stage() === 5;

  // ================================================================ the people and the thorn (each page's own: js/sync19.js leaves `_own19` alone)
  let P = new Map();
  const ent = (k, make) => { let e = P.get(k); if (e && G.map.entities.includes(e)) return e; e = Object.assign(make(), { transient: true, _decor: true, _fx19: true, _own19: true, _g236: k }); if (!e.use) e.nopick = true; G.map.entities.push(e); P.set(k, e); return e; };
  const gone = (k) => { const e = P.get(k); if (e) { const i = hasG() ? G.map.entities.indexOf(e) : -1; if (i >= 0) G.map.entities.splice(i, 1); P.delete(k); } };
  function clear(m) { if (m && Array.isArray(m.entities)) for (let i = m.entities.length - 1; i >= 0; i--) if (m.entities[i] && m.entities[i]._g236) m.entities.splice(i, 1); P = new Map(); }
  const hash = (a, b) => { let n = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
  // the thorn, in rows: the first behind him, the last in front. It thickens to the front as the time goes
  const ROWS = [[0.72, 7, 2.9], [1.0, 6, 2.3], [2.05, 5, 1.15], [2.45, 6, 1.35], [2.85, 6, 1.5]];
  const MEN = [[22.35, 3.35, -1.35], [24.75, 3.4, -1.8], [23.1, 3.75, -1.5], [25.5, 3.05, -2.1]];
  function place(t, dt) {
    const M = typeof FIGS236 !== 'undefined' ? FIGS236 : null, thick = ease((t - 6) / 28);
    ROWS.forEach(([y, n, sc], r) => { for (let q = 0; q < n; q++) { const front = r > 1, k = 'thorn' + r + '_' + q, e = ent(k, () => ({ kind: 'deco', sprite: 'p20_thorn', x: 0, y: 0, scale: 1, solid: false, radius: 0.2 })), mid = q === (n >> 1) || (n % 2 === 0 && q === (n >> 1) - 1), sees = front && mid && r < 4 ? 0.25 + 0.75 * ease((t - STOP) / (HID - STOP)) : r === 4 ? 0.3 + 0.7 * thick : 1;
      const hit = r >= 3 && X.hit > 0 && Math.abs(q - n / 2) < 1.6 ? 1 - 0.5 * X.hit : 1; e.x = 23.5 + (q - (n - 1) / 2) * 0.62 + 0.2 * (hash(q, r) - 0.5); e.y = y + 0.22 * hash(q, r + 9); e.scale = Math.max(0.05, sc * (0.85 + 0.3 * hash(q, r + 4)) * (front ? sees * hit : 1)); } });
    if (M) {
      if (t < HID + 0.5) { const e = ent('harrow', () => M.make('harrow', DOOR_AT[0], 1.5, { facing: -PI / 2, use: 'g236', label: TX.him, radius: 0.35 })); e.y = 1.55 - 0.45 * ease((t - 10) / (HID - 10)); e.x = 23.42; M.act(e, 'key'); e.nopick = false; } else gone('harrow');
      MEN.forEach(([x, y, d], q) => { const e = ent('axe' + q, () => M.make('man', x, y, { facing: d, look236: q % 3 })); e.f236.i = q; M.act(e, t > 3 + q * 0.7 && t < STOP - 1.2 + q * 0.6 ? 'axe' : 'axeStill'); });
    }
    const h = ent('hand', () => ({ kind: 'deco', sprite: Engine.sprites.p82b_none ? 'p82b_none' : 'p20_thorn', x: 23.5, y: FACE + 0.1, scale: 0.05, solid: true, radius: 0.42, use: 'g236', label: TX.thorn })); h.nopick = false; h.label = t < STOP ? TX.thorn : TX.gone; void dt;
  }

  // ================================================================ sound: iron in a lock, and the axes
  function knock(f, vol, dur, at, type) { try { const ctx = Audio_.ctx; if (!ctx || Audio_.muted) return; let g0 = vol, pan = 0; if (typeof SPATIAL !== 'undefined' && SPATIAL.mix) { const c = cam(), m = SPATIAL.mix({ x: c.x, y: c.y, dir: c.dir }, at, 0); g0 *= m.gain; pan = m.pan; } const t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'square'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f * 0.7), t + dur); g.gain.setValueAtTime(g0, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); let tail = g; o.connect(g); if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); tail = p; } tail.connect(Audio_.sfxBus); o.start(t); o.stop(t + dur + 0.02); } catch (e) { warnOnce('sound', e); } }
  function sounds(t, t0) {
    const crossed = (every, off) => Math.floor((t - off) / every) > Math.floor((t0 - off) / every), L = { x: DOOR_AT[0], y: DOOR_AT[1] };
    if (crossed(3.6, 1.1)) { knock(410, 0.05, 0.05, L); knock(190, 0.05, 0.16, L, 'sawtooth'); } if (crossed(3.6, 1.55)) knock(120, 0.1, 0.09, L); if (crossed(3.6, 2.3)) knock(360, 0.04, 0.06, L);   // round a quarter; it sticks; back
    if (t > 4 && t < STOP) for (let q = 0; q < MEN.length; q++) if (crossed(1.7, 0.5 + q * 0.43)) { try { if (!(typeof FOLEY209 !== 'undefined' && FOLEY209.play('thud', { at: { x: MEN[q][0], y: 2.8 }, gain: 0.45 }))) knock(95, 0.09, 0.09, { x: MEN[q][0], y: 2.8 }, 'triangle'); } catch (e) { warnOnce('axe', e); } }
  }

  // ================================================================ each step
  function begin() { if (!hasG() || guest() || stage() >= 2) return; F().g236 = 1; arrive(); }
  function arrive() { clear(G.map); Object.assign(X, { t: 0, on: true, cuts: 0, calls: 0, hit: 0 }); if (typeof FIGS236 !== 'undefined' && FIGS236) FIGS236.warm(['harrow', 'man']); }
  // js/greening44.js asks this of it while its own clock has not begun
  function tick(dt) {
    if (!atGate()) return; if (!stage()) F().g236 = 1; if (!X.on || X.t >= END) arrive();
    const t0 = X.t; X.t = Math.min(END, X.t + dt); for (const q of SAYS) if (q[0] > t0 && q[0] <= X.t) say(q[1], q[2], q[3]);
    if (t0 < HID && X.t >= HID) { const L = G.ledger || (G.ledger = []); if (!L.some((r) => r && r.name === TX.ledger)) L.push({ name: TX.ledger, where: TX.where, day: G.day }); }
    if (X.t >= END) F().g236 = 2;
  }
  // what stands there and what is heard goes on as long as the town does
  function each(dt) {
    if (!hasG()) return; const g = guest(); if (g && !far) { if (X.on) { X.on = false; clear(G.map); } return; }
    if (!g && !(atGate() && (F().g44_gate | 0) >= 1 && ((typeof ROPE45 === 'undefined') || ROPE45.stage() < 1))) { if (X.on && G.mapId === 'oakhaven' && !atGate()) { X.on = false; clear(G.map); } return; }
    if (g && G.mapId !== 'oakhaven') return;
    if (!X.on) { arrive(); if (g) X.t = far / 20; else if (stage() >= 2) X.t = END; }
    const k0 = X.key; if (g) { const w = far / 20; X.t = Math.abs(w - X.t) > 1.2 ? w : X.t + dt; X.key = X.t; } else X.key = X.t < END ? X.t : X.key + dt;
    X.hit = Math.max(0, X.hit - dt * 0.9); place(X.t, dt); if (X.key > k0) sounds(X.key, k0);
  }
  function act(kind) {
    if (!atGate() || !X.on) return ''; const f = F();
    if (kind === 'call') { if (X.t >= HID) return TX.late; f.g236_spoke = (f.g236_spoke | 0) + 1; return TX.call[Math.min(TX.call.length - 1, X.calls++)]; }
    if (X.t >= STOP) return TX.late; f.g236_cut = (f.g236_cut | 0) + 1; X.hit = 1; knock(95, 0.12, 0.1, { x: 23.5, y: FACE }, 'triangle'); return TX.cut[Math.min(TX.cut.length - 1, X.cuts++)];
  }
  function use(e) { const kind = e._g236 === 'harrow' ? 'call' : 'cut'; if (guest()) { try { SY().sendAction({ a: 'p.g236', v: [kind] }); } catch (x) { /* gone */ } return; } const r = act(kind); if (r) say(r, kind === 'call' ? 'voice' : '', 5000); }
  const endLines = () => (hasG() && stage() >= 2 ? [(F().g236_cut | 0) ? TX.endCut : TX.end] : []);

  let far = null;
  function wire() {
    if (typeof update === 'function') { const _u = update; update = function (dt) { const go = hasG() && G.state === 'play', r = _u.apply(this, arguments); try { if (go && dt > 0) each(Math.min(dt, 0.1)); } catch (e) { warnOnce('step', e); } return r; }; }
    for (const fn of ['loadMap', 'restoreGame']) { const _f = window[fn]; if (typeof _f !== 'function') continue; window[fn] = function () { if (hasG()) clear(G.map); X.on = false; far = null; return _f.apply(this, arguments); }; }
    if (typeof useDeco === 'function') { const _ud = useDeco; useDeco = function (e) { if (e && e.use === 'g236') { try { use(e); } catch (x) { warnOnce('use', x); } return undefined; } return _ud.apply(this, arguments); }; }
    if (typeof interact === 'function') { const _in = interact; interact = function () { try { if (guest() && X.on && far) { const c = cam(); for (const k of ['harrow', 'hand']) { const e = P.get(k); if (!e) continue; const a = Math.abs(Math.atan2(Math.sin(Math.atan2(e.y - c.y, e.x - c.x) - c.dir), Math.cos(Math.atan2(e.y - c.y, e.x - c.x) - c.dir))); if (a < 0.6 && dist(e.x, e.y, c.x, c.y) < (k === 'harrow' ? 3.2 : 1.9)) { use(e); return undefined; } } } } catch (e) { warnOnce('hand', e); } return _in.apply(this, arguments); }; }
    const y = SY(); if (y) { if (y.extend) y.extend('g236', { host: () => (X.on && !guest() ? Math.round(X.t < END ? X.t * 20 : X.key * 20) + 1 : 0), guest: (v) => { far = Number.isFinite(v) && v > 0 && v < 1e6 ? v : null; } }); if (y.onGuestAction) y.onGuestAction((a) => { try { if (!a || a.a !== 'p.g236' || !Array.isArray(a.v)) return; const r = act(a.v[0] === 'call' ? 'call' : 'cut'); if (r) y.tellGuest(r.slice(0, 200), 'voice'); } catch (e) { warnOnce('the partner', e); } }); }
  }
  try { wire(); } catch (e) { console.warn('gate236 failed to wire', e); }
  return { TX, TEXTS, SAYS, X, STOP, HID, END, stage, begin, tick, each, act, use, endLines, place };
})();
if (typeof window !== 'undefined') window.GATE236 = GATE236;
