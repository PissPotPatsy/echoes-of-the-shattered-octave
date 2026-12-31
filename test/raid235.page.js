// The page's side of test/raid235.test.js and test/coopraid235.test.js: a traveller who plays the raid through RAID235's own doors (the keys and the use of things).
var T = {
  log: [], spoke: [], order: [], over: 0, t: 0, busy: 0,
  BASE: JSON.parse(JSON.stringify(G.flags)),
  shut() { try { hide('#event'); closeModal(); } catch (e) { /* none */ } if (G.state !== 'dead' && G.state !== 'title') G.state = 'play'; },
  fresh(f) {
    T.shut(); G.dead = false; G.state = 'play'; G.maps = buildAllMaps(); if (!G.maps[RAID235.map()]) G.maps[RAID235.map()] = T.room();
    for (const k in G.flags) delete G.flags[k]; Object.assign(G.flags, JSON.parse(JSON.stringify(T.BASE)), { greening: true, escaped: true, part3: true, sable_joined: true, wg_plan: true, p61: 2, p61_seen: 1 }, f || {});
    G.player.inv = G.player.inv.filter((s) => s.id !== 'press741'); G.ledger = []; G.player.hp = G.player.hpMax; G.escapeTimer = 0; G.fadeT = 0; G.party = null;
    T.log = []; T.spoke = []; T.order = []; T.over = 0; T.t = 0; T.busy = 0;
    loadMap('p61_yard', { x: 24, y: 14.5, dir: 0 }); T.shut();
  },
  // the room, where js/kiln235.js is not there yet: its published places and nothing else
  room() { const m = new GameMap(RAID235.map(), 'The kiln floor', 15, 18, { floor: 't_flag', ceil: 't_wood', spawn: { x: 7.5, y: 4.6, dir: Math.PI / 2 } }); m.border('t_stone'); m.baseCount = m.entities.length; return m; },
  enter(p) { loadMap(RAID235.map(), p || { x: 7.5, y: 5, dir: Math.PI / 2 }); G.fadeT = 0; T.shut(); T.look(); },
  look() { const s = RAID235.name(); if (T.order[T.order.length - 1] !== s) T.order.push(s); },
  fast(b) { RAID235.B.TALK = b ? 0.25 : 1; T.dt = b ? 0.1 : 0; },
  step(secs, dt) { dt = dt || T.dt || 1 / 30; for (let i = 0, k = Math.max(1, Math.round(secs / dt)); i < k; i++) { if (G.state === 'event') T.shut(); update(dt); T.t += dt; if (T.busy > 0) T.busy -= dt; T.look(); } },
  at(x, y, tx, ty) { const c = Engine.cam; c.x = x; c.y = y; c.dir = Math.atan2(ty - y, tx - x); G.vel.x = G.vel.y = 0; },
  ent(key, i) { return G.ents.find((e) => e && !e.hidden && e._r235 === key && (i == null || e.r235.i === i)) || null; },
  // walk up to a thing, look at it, and use it, as a player would
  use(key, i) { const e = T.ent(key, i); if (!e) return false; const c = Engine.cam, d = Math.hypot(c.x - e.x, c.y - e.y); if (d > 1.3 || d < 0.3) { const a = Math.atan2(8 - e.y, 7.5 - e.x) || 0; T.at(e.x + Math.cos(a) * 0.9, e.y + Math.sin(a) * 0.9, e.x, e.y); } else c.dir = Math.atan2(e.y - c.y, e.x - c.x); interact(); return true; },
  until(f, max, each) { const t0 = T.t; while (!f() && T.t - t0 < max) { if (each) each(); T.step(0.1); } return f(); },
  // the whole of it. help: does what he is asked; otherwise he only stands there
  play(o) {
    o = o || {}; const N = RAID235.N, st = () => RAID235.stage(), max = o.max || 400; let last = -1;
    while (st() < N.yard && T.t < max) {
      const s = st(); if (s !== last) { last = s; if (o.on) o.on(s); }
      if (s === N.archive && o.archive !== false) { T.step(3); G.flags.p58 = 1; loadMap('malting', { x: 13.5, y: 20.2, dir: -Math.PI / 2 }); T.shut(); T.step(0.5); RAID235.go('smoke'); T.enter({ x: 3.4, y: 15.4, dir: -1 }); continue; }
      if (o.help) {
        if (s === N.bolts && !RAID235.S.bolts[0] && !RAID235.S.work.host) T.use('bolt', 0);
        if (s === N.tackle && !RAID235.S.hold.host) T.use('rope');
      }
      if (s === N.cart && RAID235.S.k === 'ready') { loadMap('p61_yard', { x: 26.3, y: 14.5, dir: Math.PI }); T.shut(); }
      T.step(0.1);
    }
    T.look();
  },
};
{ const _m = msg; msg = function (t, c, ms) { const r = _m.apply(this, arguments); if (typeof RAID235 !== 'undefined' && RAID235.speaking && RAID235.speaking() === String(t)) { if (T.busy > 0.05) T.over++; T.busy = RAID235.S.line; T.spoke.push(String(t)); T.log.push([Math.round(T.t * 10) / 10, RAID235.name(), RAID235.S.k, String(t)]); } return r; }; }
0;
