// ============================================================
//  air227 — Phase 227: what is heard and felt under the cities (story: DESIGN227, A5 and A7).
//
//  js/mods.js reads a pack's file and checks it; this sounds it, and says how hard the air pushes on your note. It wraps nothing of the
//  game's and calls nothing of the loader's but MODS.on(cond), which says whether a condition holds.
//
//  THE SEAM (js/mods.js calls these, each behind `typeof AIR227 !== 'undefined'`)
//   AIR227.enter(map, spec)   on coming into a dungeon. spec: { mod, air, swell, voices }
//        air    { from: [x, y], to: [x, y], low 0-5, high 0-5 }: the floor under your noise, from one end of the road to the other
//        swell  { every, warn, lasts, order: ['fifth' | 'fourth' | 'tritone'...], lees: [[x0, y0, x1, y1]... whole cells, both ends in], then: { if, every } }
//        voices [{ kind, hz: [one or two], level 0-1, reach (cells, or 'map' for a beat), every (seconds), if, x, y, ent }]. ent: the thing or foe it
//               belongs to, whose place and hidden/dead are read as they change. An entity in G.ents with a `voice` of its own is found too.
//   AIR227.tick(dt)           once a step while the game plays
//   AIR227.floor()            what the air adds to your noise now (the bar itself stops at 10)
//   AIR227.knocked()          null, or in the step a knock falls { x, y, n }. He strikes three blows; the first is only the warning, so n is 2, then 3
//   AIR227.holds(ent)         true while a knocker stands to strike and to listen (never within five cells of the stair): whoever walks him lets him stand
//   AIR227.hushed(x, y)       true within the reach of a `silence`: a foot there makes no sound
//   AIR227.voices()           who is heard now, for the tests: at most four, the nearest
//   AIR227.leave()            on going out: nothing goes on sounding
//   AIR227.give() / take(s)   the clock and the swell, small and plain, for co-op's extension 'm227'
//  THE SAND. A swell: quiet, one low note (`warn`), the chord (`lasts`). Its order is fixed. It is heard (two held voices, 98 Hz and the fifth,
//   fourth or tritone over it), seen (sand from the roof: a thread, a rope, a curtain) and named in one line, every time.
//  Its sounds are made in code, from its own stream of numbers. No part of any chord lies within eight of 417 or a multiple of it (the books
//   keep that note for the Dial, and nobody may hear it here): a voice leaves out the partial that would.
//  A knocker who has seen somebody (any state but idle) knocks on nothing.
//  Nothing here is saved, but that a line said once was said (true flags of the pack's own).
// ============================================================
'use strict';
const AIR227 = (() => {
  const NEAR = 4, BEAT = 4, PI = Math.PI, ROOT = 98;                                    // four voices at once; the Beat falls "once every four seconds"
  const ADD = { fifth: 0.5, fourth: 1.2, tritone: 6 }, RATIO = { fifth: 3 / 2, fourth: 4 / 3, tritone: Math.SQRT2 };
  const KINDS = ['hum', 'drip', 'steps', 'knock', 'beat', 'hiss', 'silence'];
  const KNOCK = { gap: 0.7, before: 0.9, after: 1.7, clear: 5 };                                  // seconds between his blows; how long he stands before the first, and listens after the last; and how far from the stair he must be
  const STRIDE = 0.8;                                                                   // cells to a step of the shift: three steps, and one count standing
  const TX = {
    tune: 'One low note, and a thread of sand from the roof. It is tuning.', fifth: 'A fifth.', fourth: 'A fourth.', tritone: 'A tritone.', first: 'A tritone. Get in.',
    inlee: 'The chord goes by outside. You are in the lee.',
    lee: 'It goes past the mouth of the lee like a wagon. You can see your own breath shake, and hear nothing.',
    open: 'It is in your teeth and in your name. Whatever is out there has heard you from one end of the road to the other.',
  };
  const CAP = { hum: 'Humming', drip: 'Water dripping', steps: 'Boots', knock: 'Three flat knocks on brick', beat: 'A hammer, far off, through the rock', hiss: 'A hiss' };
  const S = { on: false, map: null, mod: '', air: null, sw: null, run: null, list: [], near: [], clock: 0, falls: 0, feet: 0, hit: null, capAt: {}, dust: [], leeT: 0, openT: 0, chordT: 0, inT: 0 };
  let seed = 0x2f6e2b1; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;   // its own, never the game's
  const hash = (a, b, c) => { let h = Math.imul((a | 0) + 0x9e37, 374761393) ^ Math.imul((b | 0) + 0x7f4a, 668265263) ^ Math.imul((c | 0) + 0x1b87, 2147483647); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v), num = (v, d) => (typeof v === 'number' && Number.isFinite(v) ? v : d);
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('air227: ' + k, e); } catch (_) { /* none */ } } };
  const holds_ = (c) => { if (!c) return true; try { return typeof MODS !== 'undefined' && MODS.on ? !!MODS.on(c, S.mod) : true; } catch (e) { return false; } };
  const cam = () => (typeof Engine !== 'undefined' && Engine.cam) || { x: 0, y: 0, dir: 0 };
  const flagged = (k) => { try { return G.flags['mod:' + S.mod + ':a_' + k] === true; } catch (e) { return false; } };
  const flag = (k) => { try { if (S.mod) G.flags['mod:' + S.mod + ':a_' + k] = true; } catch (e) { /* none */ } };
  const say = (t, cls, ms) => { try { msg(t, cls, ms); } catch (e) { /* no page */ } };

  // ---------------------------------------------------------------- coming in, going out
  const mark = (on) => { try { const g = document.getElementById('game'); if (g) g.classList.toggle('p227', on); if (!on && typeof PROPS227B !== 'undefined') PROPS227B.drop(); } catch (e) { /* no page */ } };   // (js/props227b.js: a label that can be read against a furnace; the held hands put away)
  function enter(map, spec) {
    leave(); mark(true); spec = spec || {}; S.on = true; S.map = map || null; S.mod = String(spec.mod || (map && map.modded) || '');
    S.air = spec.air || null; S.sw = spec.swell && Array.isArray(spec.swell.order) && spec.swell.order.length ? spec.swell : null;
    if (S.sw) { S.run = { n: 0, ph: 'rest', left: 0 }; S.run.left = rest(); }
    const seen = new Set(), add = (v, x, y, ent) => {
      if (!v || !KINDS.includes(v.kind) || S.list.length >= 40) return; if (ent) { if (seen.has(ent)) return; seen.add(ent); }
      const q = { i: S.list.length, kind: v.kind, hz: (Array.isArray(v.hz) ? v.hz : v.hz ? [v.hz] : []).slice(0, 2), level: clamp(num(v.level, 0.5), 0, 1), reach: v.reach === 'map' ? 'map' : num(v.reach, 8), every: num(v.every, v.kind === 'drip' ? 5 : 8), if: v.if || null, x, y, x0: x, y0: y, ent: ent || null, walls: 0, wt: -1 };
      if (q.kind === 'steps') { q.path = way(map, x, y); q.at = q.path ? Math.floor(hash(q.i, 7, 1) * q.path.length * 1.99) : 0; }
      if (q.kind === 'drip') q.at = hash(q.i, 3, 5) * q.every; S.list.push(q);
    };
    try { if (typeof PROPS227B !== 'undefined') for (const e of (map && map.entities) || []) PROPS227B.light(e); } catch (e) { /* no light but the lamps' */ }
    for (const v of spec.voices || []) add(v, num(v.x, v.ent ? v.ent.x : 0), num(v.y, v.ent ? v.ent.y : 0), v.ent);
    for (const e of (map && map.entities) || []) if (e && e.voice) add(e.voice, e.x, e.y, e);
    try { if (typeof G !== 'undefined' && G.ents !== (map && map.entities)) for (const e of G.ents || []) if (e && e.voice) add(e.voice, e.x, e.y, e); } catch (e) { /* none */ }
  }
  function leave() { quietAll(); mark(false); Object.assign(S, { on: false, map: null, mod: '', air: null, sw: null, run: null, list: [], near: [], clock: 0, falls: 0, feet: 0, hit: null, capAt: {}, dust: [], leeT: 0, openT: 0, chordT: 0, inT: 0 }); }
  // the way from the mouth of the stair foot to a station, a cell at a time: never the last three cells to the stair itself
  function way(map, x, y) {
    const w = map.w, h = map.h, s = (Math.floor(y) * w + Math.floor(x)), g = Math.floor(map.spawn.y) * w + Math.floor(map.spawn.x), from = new Int32Array(w * h).fill(-1), q = [s]; from[s] = s;
    for (let k = 0; k < q.length && from[g] < 0; k++) { const c = q[k], cx = c % w, cy = (c - cx) / w; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + a, ny = cy + b, n = ny * w + nx; if (nx < 0 || ny < 0 || nx >= w || ny >= h || from[n] >= 0 || map.isSolidCell(nx, ny)) continue; from[n] = c; q.push(n); } }
    if (from[g] < 0) return null; const cells = []; for (let c = g; ; c = from[c]) { cells.push([c % w + 0.5, Math.floor(c / w) + 0.5]); if (c === s) break; }
    if (cells.length < 6) return null; const P = cells.slice(3), out = [];
    for (let d = 0; d < P.length - 1; d += STRIDE) { const i = Math.floor(d), f = d - i; out.push([P[i][0] + (P[i + 1][0] - P[i][0]) * f, P[i][1] + (P[i + 1][1] - P[i][1]) * f]); }
    out.push([x, y]); return out;
  }

  // ---------------------------------------------------------------- the sand's own time
  const every = () => { const t = S.sw.then; return t && holds_(t.if) ? t.every : S.sw.every; };
  const rest = () => Math.max(0.5, every() - S.sw.warn - S.sw.lasts), chordOf = (n) => S.sw.order[n % S.sw.order.length];
  const inLee = (x, y) => !!(S.sw && (S.sw.lees || []).some((r) => x >= r[0] && x < r[2] + 1 && y >= r[1] && y < r[3] + 1));
  function sand(dt) {
    const R = S.run, c = cam(); R.left -= dt;
    if (R.ph === 'chord' && chordOf(R.n) === 'tritone') { S.chordT += dt; if (inLee(c.x, c.y)) S.leeT += dt; else { S.openT += dt; if (S.openT > 1.2 && !flagged('open')) { flag('open'); say(TX.open, 'bad', 7000); } } }
    if (R.ph === 'chord' && !flagged('in') && inLee(c.x, c.y)) { S.inT += dt; if (S.inT > 0.8) { flag('in'); say(TX.inlee, 'good', 6000); } } else S.inT = 0;
    if (R.left > 1e-9) return;
    const over = R.left;
    if (R.ph === 'rest') { R.ph = 'tune'; R.left = S.sw.warn; say(TX.tune, 'warn', 2600); }
    else if (R.ph === 'tune') { R.ph = 'chord'; R.left = S.sw.lasts; const k = chordOf(R.n), one = k === 'tritone' && !flagged('tri'); if (one) flag('tri'); S.chordT = S.leeT = S.openT = 0; say(one ? TX.first : TX[k], k === 'tritone' ? 'bad' : 'warn', k === 'tritone' ? 5000 : 3000); }
    else { if (chordOf(R.n) === 'tritone' && S.leeT > S.chordT - 1 && !flagged('lee')) { flag('lee'); say(TX.lee, 'voice', 7000); } R.n++; R.ph = 'rest'; R.left = rest(); }
    R.left += over; swellSound();
  }
  const far = (x, y) => { const a = S.air; if (!a) return 1; const dx = a.to[0] - a.from[0], dy = a.to[1] - a.from[1], l = dx * dx + dy * dy; return l ? clamp(((x - a.from[0]) * dx + (y - a.from[1]) * dy) / l, 0, 1) : 1; };
  function floor(x, y) {
    if (!S.on) return 0; const c = cam(); if (x === undefined) { x = c.x; y = c.y; }
    const f = far(x, y); let n = S.air ? clamp(S.air.low + (S.air.high - S.air.low) * f, 0, 5) : 0;
    if (S.run && S.run.ph === 'chord' && !inLee(x, y)) { let a = ADD[chordOf(S.run.n)] * (S.air ? (1 + 2 * f) / 3 : 1); try { if (G.murmurT > 0) a = Math.max(0, a - 1.5); } catch (e) { /* none */ } n += a; }
    return Math.min(10, n);
  }
  const swell = () => (S.run ? { ph: S.run.ph, chord: S.run.ph === 'rest' ? '' : chordOf(S.run.n), left: S.run.left, n: S.run.n } : null);
  const give = () => (S.on ? { clock: Math.round(S.clock * 1000) / 1000, n: S.run ? S.run.n : 0, ph: S.run ? S.run.ph : 'rest', left: S.run ? S.run.left : 0, knock: S.list.filter((q) => q.kind === 'knock' && q.start != null).map((q) => [q.i, q.k, Math.round(q.start * 1000) / 1000]) } : null);
  function take(s) {   // from the other screen: only what a clock can be
    if (!S.on || !s || typeof s !== 'object') return; if (Number.isFinite(s.clock) && s.clock >= 0 && s.clock < 1e6) S.clock = s.clock;
    if (Array.isArray(s.knock)) for (const v of s.knock.slice(0, 8)) if (Array.isArray(v) && v.every((n) => Number.isFinite(n) && n >= 0 && n < 1e6)) { const q = S.list[v[0]]; if (q && q.kind === 'knock' && Math.abs(v[2] - v[1] * q.every) <= q.every) { q.k = v[1]; q.start = v[2]; } }
    if (!S.run || !['rest', 'tune', 'chord'].includes(s.ph) || !Number.isInteger(s.n) || s.n < 0 || s.n > 1e6 || !Number.isFinite(s.left) || s.left < 0 || s.left > 60) return;
    const was = S.run.ph + S.run.n; Object.assign(S.run, { n: s.n, ph: s.ph, left: s.left }); if (was !== s.ph + s.n) swellSound();
  }

  // ---------------------------------------------------------------- the voices
  function wallsTo(q, L) {   // solid runs between: asked again four times a second
    if (S.clock - q.wt < 0.25 && q.wt >= 0) return q.walls; q.wt = S.clock; try { q.walls = typeof SPATIAL !== 'undefined' && SPATIAL.wallsBetween ? SPATIAL.wallsBetween(S.map, q.x, q.y, L.x, L.y) : 0; } catch (e) { q.walls = 0; } return q.walls;
  }
  const alive = (q) => !(q.ent && (q.ent.hidden || q.ent.dead)) && holds_(q.if);
  function listen() {
    const L = cam(), out = [];
    for (const q of S.list) {
      if (q.ent && q.kind !== 'steps') { q.x = q.ent.x; q.y = q.ent.y; } q.live = alive(q); if (!q.live) continue;
      if (q.reach === 'map') { out.push({ q, d: 0, gain: q.level, pan: 0, cut: 20000, side: 'all' }); continue; }
      if (q.kind === 'silence') continue;
      const dx = q.x - L.x, dy = q.y - L.y, d = Math.hypot(dx, dy); if (d >= q.reach) continue;
      const lat = -Math.sin(L.dir) * dx + Math.cos(L.dir) * dy, front = Math.cos(L.dir) * dx + Math.sin(L.dir) * dy, w = wallsTo(q, L), k = 1 - d / q.reach;
      out.push({ q, d, gain: q.level * Math.pow(k, 1.4) * (w ? 0.72 : 1), pan: d < 0.01 ? 0 : clamp(lat / Math.max(d, 1.2), -1, 1) * 0.8, cut: w ? Math.max(480, 1900 / w) : 9000, side: Math.abs(lat) < Math.abs(front) * 0.6 ? (front < 0 ? 'behind' : 'ahead') : lat < 0 ? 'left' : 'right' });
    }
    out.sort((a, b) => a.d - b.d || a.q.i - b.q.i); S.near = out.slice(0, NEAR);
  }
  const heard = (q) => S.near.find((n) => n.q === q) || null;
  const voices = () => S.near.map((n) => ({ kind: n.q.kind, hz: n.q.hz.slice(), x: n.q.x, y: n.q.y, level: n.q.level, gain: n.gain, pan: n.pan, side: n.side, ent: n.q.ent }));
  const places = () => S.list.filter((q) => q.kind === 'steps').map((q) => ({ x: q.x, y: q.y, live: !!q.live, at: q.at }));
  const hushed = (x, y) => S.on && S.list.some((q) => q.kind === 'silence' && q.live !== false && alive(q) && Math.hypot(q.x - x, q.y - y) < q.reach);
  const knocked = () => S.hit;
  // A knock is due every `every` seconds of the shared clock. He stands for it first; but never within five cells of the stair: there it is put off until he is past
  // it, and if that is too late it is let go. The next is due in its own place, whatever became of this one. q.k: which knock; q.start: when its first blow falls
  function due(q, t) {
    const k = Math.floor((t + KNOCK.before + 1e-6) / q.every); if (q.k !== k) { q.k = k; q.start = null; } if (k < 1 || q.start !== null) return;
    if (q.ent && q.ent.state && q.ent.state !== 'idle') return;   // he has found somebody: it is not the wall he is busy with
    const p = S.map && S.map.spawn; if (p && Math.hypot(q.x - p.x, q.y - p.y) < KNOCK.clear) return; const at = Math.max(k * q.every, t + KNOCK.before); if (at === k * q.every || at + KNOCK.gap * 2 + KNOCK.after <= (k + 1) * q.every - KNOCK.before) q.start = at;
  }
  function holds(ent) { for (const q of S.list) if (q.kind === 'knock' && q.ent === ent) return q.start != null && S.clock >= q.start - KNOCK.before - 1e-6 && S.clock < q.start + KNOCK.gap * 2 + KNOCK.after; return false; }
  const crossed = (t0, t1, per, at) => Math.floor((t1 - at) / per) > Math.floor((t0 - at) / per);   // whether a moment `at`, `at + per`... lies in this step
  function time(dt) {
    const a = S.clock, b = a + dt; S.clock = b; S.hit = null;
    const beat = S.list.some((q) => q.kind === 'beat' && q.live), count = Math.floor(b), stepNow = count > Math.floor(a);
    for (const q of S.list) {
      if (!q.live) continue; const n = heard(q);
      if (q.kind === 'beat') { if (crossed(a, b, BEAT, 0)) { S.falls++; if (n) thud(n); shake(); cap(q, n); } }
      else if (q.kind === 'drip') { if (crossed(a, b, q.every, q.at) && n) { drop(n); cap(q, n); } }
      else if (q.kind === 'hum' || q.kind === 'hiss') { if (n && n.gain > 0.03) cap(q, n); }
      else if (q.kind === 'knock') { if (q.start != null && q.ent && q.ent.state && q.ent.state !== 'idle') q.start = null; due(q, b); if (q.start != null) for (let k = 0; k < 3; k++) { const at = q.start + k * KNOCK.gap; if (at > a + 1e-9 && at <= b + 1e-9) { if (k) S.hit = { x: q.x, y: q.y, n: k + 1, ent: q.ent }; if (n) { blow(n); if (!k) cap(q, n, true); } } } }
      if (q.kind === 'steps' && stepNow && count % BEAT) {                                // the shift: a step on one, two and three; on four the Beat falls, and it stands
        S.feet++; if (q.path) { const L = q.path.length, two = L * 2 - 2; q.at = (q.at + 1) % two; const p = q.path[q.at < L ? q.at : two - q.at]; q.x = p[0]; q.y = p[1]; }
        if (n) { boot(n, q.at % 2); cap(q, n); if (n.d < 7) S.dust.push({ x: q.x, y: q.y, t: b, k: 'foot' }); }
      }
    }
    if (S.dust.length) S.dust = S.dust.filter((d) => b - d.t < 1.4).slice(-24);
  }
  function shake() { const c = cam(); for (let k = 0; k < 5; k++) S.dust.push({ x: Math.floor(c.x) + 0.5 + (hash(S.falls, k, 2) * 7 - 3.5), y: Math.floor(c.y) + 0.5 + (hash(S.falls, k, 9) * 7 - 3.5), t: S.clock + hash(S.falls, k, 4) * 0.12, k: 'fall' }); }
  // a caption for those who asked for them, into the game's own box (js/access.js): what, and from where; the same voice again after a while
  function cap(q, n, always) {
    if (!n) return; const t = S.clock, last = S.capAt[q.i]; if (!always && last !== undefined && t - last < (q.kind === 'beat' ? 60 : q.kind === 'hum' ? 7 : 14)) return;
    try {
      if (typeof ACCESS === 'undefined' || !ACCESS.settings || !ACCESS.settings.cap) return; S.capAt[q.i] = t;
      const from = { left: ', to the left', right: ', to the right', behind: ', behind you', ahead: ', ahead', all: '' }[n.side], text = '[' + CAP[q.kind] + from + ']';
      let box = document.getElementById('ac-captions'); if (!box) { const g = document.getElementById('game'); if (!g) return; box = document.createElement('div'); box.id = 'ac-captions'; box.setAttribute('role', 'log'); box.setAttribute('aria-live', 'polite'); box.setAttribute('aria-label', 'Sound captions'); g.appendChild(box); }
      const d = document.createElement('div'); d.textContent = text; box.appendChild(d); while (box.children.length > 4) box.removeChild(box.firstChild); setTimeout(() => { if (d.parentNode) d.remove(); }, 3200);
    } catch (e) { warnOnce('caption', e); }
  }

  // ---------------------------------------------------------------- the sounds themselves (Web Audio, into the game's own effects bus)
  const ctxNow = () => { try { return typeof Audio_ !== 'undefined' && Audio_.ctx && Audio_.sfxBus && !Audio_.muted ? Audio_.ctx : null; } catch (e) { return null; } };
  const noises = new Map();
  function noise(ctx) { let b = noises.get(ctx.sampleRate); if (!b) { b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = b.getChannelData(0); let s = 0x51f15e; for (let i = 0; i < d.length; i++) d[i] = (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2147483648 - 1; noises.set(ctx.sampleRate, b); } return b; }
  function chain(ctx, n) { const g = ctx.createGain(), f = ctx.createBiquadFilter(); g.gain.value = n.gain; f.type = 'lowpass'; f.frequency.value = n.cut; f.Q.value = 0.4; g.connect(f); let t = f; if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = n.pan; f.connect(p); t = p; } t.connect(Audio_.sfxBus); return { g, f, p: t === f ? null : t, end: t }; }
  function once(n, fn, secs) { const ctx = ctxNow(); if (!ctx || n.gain <= 0.004) return; try { const c = chain(ctx, n); fn(ctx, c.g, ctx.currentTime + 0.01); setTimeout(() => { try { c.end.disconnect(); } catch (e) { /* gone */ } }, secs * 1000 + 400); } catch (e) { warnOnce('sound', e); } }
  function puff(ctx, out, t, dur, vol, freq, q, type) { const s = ctx.createBufferSource(); s.buffer = noise(ctx); const f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.frequency.value = freq; f.Q.value = q || 1; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0002, t + dur); s.connect(f).connect(g).connect(out); s.start(t, rnd() * 1.5, dur + 0.05); }
  function ping(ctx, out, t, f0, f1, dur, vol, type) { const o = ctx.createOscillator(); o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05); }
  const thud = (n) => once(n, (c, o, t) => { ping(c, o, t, 62, 34, 0.9, 0.85); ping(c, o, t, 124, 70, 0.35, 0.22, 'triangle'); puff(c, o, t, 0.5, 0.4, 150, 0.8, 'lowpass'); puff(c, o, t + 0.12, 0.8, 0.02, 2400, 0.8); }, 1.6);
  const boot = (n, odd) => once(n, (c, o, t) => { ping(c, o, t, odd ? 118 : 104, 62, 0.11, 0.5); puff(c, o, t, 0.07, 0.75, 420 + rnd() * 90, 1.2); puff(c, o, t + 0.07, 0.09, 0.3, 1100 + rnd() * 200, 0.9); puff(c, o, t + 0.005, 0.03, 0.18, 3100, 2); }, 0.4);
  const drop = (n) => once(n, (c, o, t) => { const f = 900 + rnd() * 500; ping(c, o, t, f, f * 1.5, 0.07, 0.35); ping(c, o, t + 0.09, f * 1.25, f * 1.7, 0.05, 0.12); }, 0.4);
  const blow = (n) => once(n, (c, o, t) => { ping(c, o, t, 210, 150, 0.06, 0.7, 'triangle'); puff(c, o, t, 0.06, 0.9, 900, 1.1); puff(c, o, t, 0.16, 0.5, 260, 1, 'lowpass'); }, 0.5);
  // the held ones: a closed mouth and a note (hum), steam (hiss). Kept while they are heard, faded when they are not
  const held = new Map();
  function hold(ctx, n) {
    const q = n.q, c = chain(ctx, n), L = [], t = ctx.currentTime; c.g.gain.value = 0;
    if (q.kind === 'hum') {
      for (const hz of q.hz.length ? q.hz : [110]) {
        const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), m = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain(); o.type = 'sawtooth'; o.frequency.value = hz; f.type = 'lowpass'; f.frequency.value = Math.max(240, hz * 2.4); f.Q.value = 1.1; m.gain.value = 0.34 / Math.max(1, q.hz.length);
        v.frequency.value = 4.1 + hash(q.i, 1, 1) * 1.4; vg.gain.value = hz * 0.004; v.connect(vg).connect(o.frequency); o.connect(f).connect(m).connect(c.g); o.start(t); v.start(t); L.push(o, v);
      }
      const b = ctx.createOscillator(), bg = ctx.createGain(); b.frequency.value = 0.13 + hash(q.i, 2, 2) * 0.06; bg.gain.value = 0.0; b.connect(bg).connect(c.g.gain); b.start(t); L.push(b); c.breath = bg;
    } else { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), m = ctx.createGain(); s.buffer = noise(ctx); s.loop = true; f.type = 'bandpass'; f.frequency.value = q.hz[0] ? q.hz[0] * 8 : 4200; f.Q.value = 0.7; m.gain.value = 0.16; s.connect(f).connect(m).connect(c.g); s.start(t); L.push(s); }
    c.src = L; held.set(q, c); return c;
  }
  function drive() {
    const ctx = ctxNow(); if (!ctx) { if (held.size) quietAll(); return; } const t = ctx.currentTime, want = new Map(S.near.filter((n) => n.q.kind === 'hum' || n.q.kind === 'hiss').map((n) => [n.q, n]));
    for (const [q, n] of want) { const c = held.get(q) || hold(ctx, n); c.g.gain.setTargetAtTime(n.gain * 0.86, t, 0.12); if (c.breath) c.breath.gain.setTargetAtTime(n.gain * 0.14, t, 0.2); c.f.frequency.setTargetAtTime(n.cut, t, 0.15); if (c.p) c.p.pan.setTargetAtTime(n.pan, t, 0.1); }
    for (const [q, c] of held) if (!want.has(q)) drop_(c, t), held.delete(q);
    if (chordNow) { const c = cam(), lee = inLee(c.x, c.y), f = far(c.x, c.y); chordNow.lp.frequency.setTargetAtTime(lee ? 260 : 5200, t, 0.18); chordNow.g.gain.setTargetAtTime((lee ? 0.34 : 1) * (0.55 + 0.45 * f), t, 0.18); }
  }
  function drop_(c, t) { try { c.g.gain.setTargetAtTime(0, t, 0.09); if (c.breath) c.breath.gain.setTargetAtTime(0, t, 0.05); for (const o of c.src) o.stop(t + 0.7); setTimeout(() => { try { c.end.disconnect(); } catch (e) { /* gone */ } }, 900); } catch (e) { /* gone */ } }
  function quietAll() { let t = 0; try { t = Audio_.ctx.currentTime; } catch (e) { /* no sound */ } for (const [, c] of held) drop_(c, t); held.clear(); stopChord(0.2); }

  // the sand's chord. Every partial, [hertz, how loud]: a voice at 98, a voice over it; what would lie by 417 is left out
  const LOUD = { tune: 0.5, fifth: 0.62, fourth: 0.8, tritone: 1.32 };
  function partials(k) {
    const V = k === 'tune' ? [[ROOT, 1]] : [[ROOT, 1], [ROOT * RATIO[k], 0.9]], out = [];
    for (const [f, a] of V) for (let p = 1; p <= 7; p++) { const h = f * p, m = Math.round(h / 417) * 417; if (m && Math.abs(h - m) <= 8) continue; out.push([h, a / Math.pow(p, k === 'tritone' ? 0.7 : 0.95)]); } return out;
  }
  let chordNow = null;
  function voiceSand(ctx, out, k, t, dur) {   // drawn into any context: the game's, or one that only renders (tools and tests)
    const L = [], P = partials(k), sum = P.reduce((s, p) => s + p[1], 0), m = ctx.createGain(), lv = 0.42 * LOUD[k], up = k === 'tune' ? 1.1 : 0.55; m.gain.setValueAtTime(0.0001, t); m.gain.linearRampToValueAtTime(lv, t + up); m.gain.setValueAtTime(lv, t + Math.max(up, dur - 0.9)); m.gain.linearRampToValueAtTime(0.0001, t + dur); m.connect(out);
    for (const [h, a] of P) {
      const g = ctx.createGain(); g.gain.value = a / sum * 0.8; g.connect(m);
      for (const s of [-1, 1]) { const o = ctx.createOscillator(); o.frequency.value = h + s * (0.35 + h * 0.0012); o.connect(g); o.start(t); o.stop(t + dur + 0.05); L.push(o); }      // two grains to a note, a hair apart: they beat
      if (h > 180) { const n = ctx.createBufferSource(), f = ctx.createBiquadFilter(), ng = ctx.createGain(); n.buffer = noise(ctx); n.loop = true; f.type = 'bandpass'; f.frequency.value = h; f.Q.value = 26; ng.gain.value = a / sum * 2.6; n.connect(f).connect(ng).connect(m); n.start(t); n.stop(t + dur + 0.05); L.push(n); }   // grain against grain, on the note
    }
    const r = ctx.createBufferSource(), rf = ctx.createBiquadFilter(), rg = ctx.createGain(); r.buffer = noise(ctx); r.loop = true; rf.type = 'highpass'; rf.frequency.value = 2600; rg.gain.value = { tune: 0.05, fifth: 0.035, fourth: 0.07, tritone: 0.14 }[k]; r.connect(rf).connect(rg).connect(m); r.start(t); r.stop(t + dur + 0.05); L.push(r);   // the sand itself, running
    return L;
  }
  function swellSound() {
    const R = S.run; stopChord(0.35); if (!R || R.ph === 'rest') return; const ctx = ctxNow(); if (!ctx) return;
    try { const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.3; g.connect(lp).connect(Audio_.sfxBus); const c = cam(), lee = inLee(c.x, c.y); g.gain.value = lee ? 0.34 : 0.55 + 0.45 * far(c.x, c.y); if (lee) lp.frequency.value = 260; chordNow = { g, lp, src: voiceSand(ctx, g, R.ph === 'tune' ? 'tune' : chordOf(R.n), ctx.currentTime + 0.02, R.left + 0.3) }; } catch (e) { warnOnce('chord', e); }
  }
  function stopChord(fade) { const c = chordNow; chordNow = null; if (!c) return; try { const t = Audio_.ctx.currentTime; c.g.gain.setTargetAtTime(0, t, fade / 3); for (const o of c.src) { try { o.stop(t + fade + 0.1); } catch (e) { /* stopped */ } } setTimeout(() => { try { c.lp.disconnect(); } catch (e) { /* gone */ } }, fade * 1000 + 300); } catch (e) { /* no sound */ } }
  // ten seconds of one of them, as numbers (tools/dev/sand227.js writes them to a wav and measures them)
  function render(k, secs) { const rate = 44100, ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, rate * secs, rate); voiceSand(ctx, ctx.destination, k, 0, secs); return ctx.startRendering().then((b) => b.getChannelData(0)); }

  // ---------------------------------------------------------------- once a step
  function tick(dt) {
    if (!S.on || !(dt > 0)) return; try { if (typeof PROPS227B !== 'undefined') { PROPS227B.seats(); PROPS227B.hands(dt); } } catch (e) { /* the pictures stay */ }
    if (S.run) sand(dt);
    if (S.list.length) { for (const q of S.list) if (q.live === undefined) q.live = alive(q); listen(); time(dt); } else S.clock += dt;
    try { drive(); } catch (e) { warnOnce('drive', e); }
  }

  const api = { enter, leave, tick, floor, swell, knocked, holds, hushed, voices, places, give, take, partials, render, inLee, far, TX, CAP, ADD, KNOCK, S };
  return api;
})();
if (typeof module !== 'undefined' && module.exports) module.exports = AIR227;
