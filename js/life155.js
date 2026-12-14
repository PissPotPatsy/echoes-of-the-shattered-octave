// ============================================================
//  life155 — Phase 155, a living, breathing world (the owner, 7 Dec 2026): "npcs can move between areas with their own
//  lives but not all at the same time ... I don't want everyone leaving at once and leaving an entire area empty ...
//  on occasion guards fighting beasts or hunters out hunting and scavengers scavenging, explorers exploring, farmers
//  farming, people fishing." Asked, he ruled: the fights are the Watch's at the Rift; hunters take small game only; the
//  journeys are Wethercombe to Oakhaven, Oakhaven and its roads, the Tiers to the White Mile, the Wall to Redoubt Zero.
//
//  JOURNEYS. A few named-by-their-work people of each place have a journey they make on their own days: out at an hour,
//  along each stretch of road in turn (seen walking it, at the pace a person walks), a few hours at the far end, and back.
//  Each place's travellers take turns (one day in three, or in two), so no more than one or two of a place are ever away,
//  and the place's own people (the crowds of Phases 148 to 152, its residents) never leave it. Where a stretch has no
//  road drawn through it (a town's streets, the clearing, the Downs), the traveller passes through unseen.
//    CANON: the White Mile's edge is "where the Tiers go up to the line to scavenge" (Book Two); Redoubt Zero's
//    "Ninety-day rotations, strictly enforced" (Vol II): the Watch's relief comes and goes by the mast. Reach timber
//    leaves Stillwater Landing for Fortis (Vol II). Everything else here, who and when, is [PROPOSED].
//  AT WORK, NOW AND THEN.
//    The Watch at the Rift (canon in kind: the Watch's work is the Maw's things; fret-crawlers are "Solitary, ambush. Flat,
//    broad, invisible against stone until they move", Vol II): some days, at an hour of its own, a fret-crawler comes up
//    on Redoubt Zero's apron and three troopers kill it with the butts of their carbines, talking all the while.
//    Hunters (small game only, ruled 7 Dec): in the Deep Woods, the Hanger and on the Downs, a hunter at a snare and
//    another with a brace of hares, morning and evening, away from the hounds.
//    Fishing: on Driftwood Cay, the Port Cantabile mole and Stillwater's basin, someone with a rod at the water's edge.
//    (Scavengers: the White Mile's, Phase 149, now coming up from the Tiers; explorers: the antiquarian and her digger at
//    the Howe, Phase 79; farmers: Wethercombe's harvest, Phase 150.)
//  Everything is transient: worked out from the day and the hour, rebuilt as you arrive, never saved. No random numbers.
// ============================================================
'use strict';

const LIFE155 = (function () {
  const PI = Math.PI;
  const warned = {};
  const warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('life155: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && G && G.map && Array.isArray(G.ents);
  function hash(a, b, c) { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  const strHash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return h; };
  const SPEED = 80;             // cells a game-hour: a person walking (a game-hour is ninety seconds)
  const THROUGH = 0.35;         // hours to pass through a place with no road drawn through it
  const hourNow = () => (((+G.tod || 0) % 1) + 1) % 1 * 24;
  const dayNow = () => G.day | 0;

  // ---------------------------------------------------------------- the journeys [PROPOSED: who, when]
  // home, dest, chain (the places between, in order), who (one or two sprites), id (their kind), set (their talk),
  // every / off (which days), dep (the hour they set out), stay (hours at the far end), at: the spot at the far end
  // (or a function of the built maps), wait: a spot at home to wait at before setting out (the Watch's relief)
  const J = [];
  const add = (o) => J.push(Object.assign({ off: 0, every: 3, stay: 2.5 }, o));
  // "More often" (the owner, 8 Dec): a group or two out on each road most hours of the day, still in turns, so that
  // no place has more than four or five small groups (a dozen people at most) away at once.
  // The story in order (Phase 158, the owner 8 Dec: "make sure that everything happens in order based off the lore"):
  //   Oakhaven is shut in. The Hedge gate is "a real gate, oak and iron, always locked" (Book One, MS 472), opened by Old
  //   Harrow for the charcoal barrows and the Consortium's freight (1705, 1883); "nobody walked outside the Hedge in the
  //   Listening Hour" (492). So Wethercombe's people come as far as the gate and wait outside it, in the charcoal
  //   clearing; Oakhaven's own people do not walk out to Wethercombe (that journey of 8 Dec is withdrawn); the Timber
  //   Compact's carters keep the Flume road. And when the Greening comes (Oakhaven's people gone), none of these journeys
  //   is made: the Reach's roads are the refugees' then, and the story has gone to Whisper-Grove.
  const reachTime = () => { try { const f = G.flags; return !(f.greening || f.escaped || f.part3 || f.part4); } catch (e) { return true; } };
  const gateSpot = (m) => {
    let door = null; if (m && m.cells) m.cells.forEach((c, i) => { if (!door && c && c.portal && c.portal.map === 'oakhaven') door = [i % m.w + 0.5, (i / m.w | 0) + 0.5]; });
    if (!door) return null;
    for (let r = 2.5; r <= 6; r += 0.5) for (let a = 0; a < 16; a++) { const x = door[0] + Math.cos(a * PI / 8) * r, y = door[1] + Math.sin(a * PI / 8) * r; if (open(m, x, y) && open(m, x + 0.7, y) && open(m, x - 0.7, y)) return [x, y]; }
    return null;
  };
  // Wethercombe to the Hedge gate and back: four groups, two setting out each day
  [['p150_drover', 'p150_farmer'], ['p150_farmwife'], ['p150_farmgirl', 'p150_picker'], ['p150_farmer']].forEach((who, i) => add({ key: 'combe' + i, home: 'p22_combe', dest: 'clearing', chain: ['p83_hollows', 'p83_wethers', 'p20_downs'], who, id: 'p150_drover', set: 'drove', every: 2, off: i >> 1, dep: [6, 9, 6.5, 9.5][i], stay: 3, at: gateSpot, when: reachTime }));
  // Oakhaven's carters: to Stillwater Landing by the Flume road, and to Greenroot by the Greenroot road
  [['p150_farmer', 'p150_drover'], ['p150_drover'], ['p150_picker', 'p150_farmer']].forEach((who, i) => add({ key: 'flume' + i, home: 'oakhaven', dest: 'flume_landing', chain: ['flume_road', 'p83_stride', 'p83_poundstair'], who, id: 'p152_timber', set: 'flume', every: 2, off: [0, 1, 0][i], dep: [7, 7.5, 11][i], stay: 2.5, when: reachTime }));
  [['p150_drover', 'p150_farmwife'], ['p150_picker'], ['p150_farmer', 'p150_drover']].forEach((who, i) => add({ key: 'green' + i, home: 'clearing', dest: 'greenroot', chain: ['p79_road_w', 'p79_greenroad', 'p79_road_e'], who, id: 'p152_carter', set: 'road', every: 2, off: [0, 1, 1][i], dep: [6.5, 6.5, 9][i], stay: 1.5, when: reachTime }));
  // the Tiers to the White Mile: up the waist at the dead hour, the shelf till four, and down; every night now
  [['p149_u4', 'p149_u2'], ['p149_bolt'], ['p149_u2']].forEach((who, i) => add({ key: 'scav' + i, home: 'p92_tiers', dest: 'p97_mile', chain: [], tiersUp: true, who, id: 'p149_scav', set: 'scav', every: 1, off: 0, dep: [0.25, 0.5, 1][i], stay: 2.5 - i * 0.4 }));
  // the Wall to Redoubt Zero by the mast: the relief waits in the mooring-yard, and is at the Redoubt's mast-yard after
  [0, 1, 2].forEach((i) => add({ key: 'relief' + i, home: 'p100_wall', dest: 'p114_redoubt', chain: [], who: [['p100_tr_a', 'p100_tr_c'], ['p100_tr_b', 'p100_tr_d'], ['p100_tr_c']][i], id: 'p148_trooper', set: 'relief', every: 1, off: 0, dep: [10, 13.5, 16][i], stay: 4, wait: [[305.5, 99.5], [303.5, 101.5], [307.5, 101]][i], at: (m) => (typeof REDOUBT114 !== 'undefined' ? [REDOUBT114.Z.arrive[0] + 2.4 - i * 1.3, REDOUBT114.Z.arrive[1] - 1.6 + (i & 1) * 1.1] : null), byAir: 1.5 }));

  // where a road runs through a place (the people of Phase 152 walk the same roads)
  function roadOf(id) { try { return typeof PEOPLE148 !== 'undefined' && PEOPLE148.roadOf ? PEOPLE148.roadOf(id) : null; } catch (e) { return null; } }
  const pathLen = (pts) => { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; };
  function along(pts, t) {
    for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (t <= l || i === pts.length - 1) { const f = l ? Math.max(0, Math.min(1, t / l)) : 0; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, -(b[1] - a[1]) / (l || 1), (b[0] - a[0]) / (l || 1)]; } t -= l; }
    const p = pts[pts.length - 1]; return [p[0], p[1], 0, 1];
  }
  // ways across places that have no road of their own (Phase 156: the Watch Downs), given by other modules
  const ROUTES = {};
  function extraWay(id) { try { return ROUTES[id] && typeof G !== 'undefined' && G.maps ? ROUTES[id](G.maps[id]) : null; } catch (e) { warnOnce('route ' + id, e); return null; } }
  // which end of a road faces a place: the end nearer the door that leads there (or toward the next door along)
  const orientCache = {};
  function oriented(id, prev) {
    const k = id + '<' + prev; if (orientCache[k]) return orientCache[k];
    const pts = id === 'p92_tiers' ? tiersWay() : (roadOf(id) || extraWay(id)); if (!pts || pts.length < 2) return null;
    let out = pts;
    try {
      const m = G.maps[id]; let best = null, bd = 1e9;
      if (m && m.cells) m.cells.forEach((c, i) => { if (c && c.portal && c.portal.map === prev) { const x = i % m.w + 0.5, y = (i / m.w | 0) + 0.5; const d = Math.hypot(pts[0][0] - x, pts[0][1] - y); const e = Math.hypot(pts[pts.length - 1][0] - x, pts[pts.length - 1][1] - y); if (Math.min(d, e) < bd) { bd = Math.min(d, e); best = e < d; } } });
      if (best === true) out = pts.slice().reverse();
    } catch (e) { warnOnce('orient', e); }
    orientCache[k] = out; return out;
  }
  function tiersWay() { try { if (typeof HEIGHTS92 === 'undefined') return null; return HEIGHTS92.ROUTES.waist.map(([x, y]) => [x + 0.5, y + 0.5]); } catch (e) { return null; } }

  // walking a stretch, but not by night: from nine at night to five in the morning a traveller on the road camps where
  // they are, by a small fire (the roads are walked by day, Phase 152); the scavengers, who go at the dead hour, are the
  // exception. Returns the segments and the hour it ends: { map, t0, t1, pts, f0, f1 } walking, with camp: true camping
  function walkSegs(map, pts, t, dur, nightOK) {
    const segs = []; let done = 0;
    while (done < dur - 1e-6) {
      const hd = ((t % 24) + 24) % 24;
      if (!nightOK && (hd >= 21 || hd < 5)) { const until = t + (hd >= 21 ? 24 - hd + 5 : 5 - hd); segs.push({ map, t0: t, t1: until, pts, f0: done / dur, f1: done / dur, camp: true }); t = until; continue; }
      const room = nightOK ? dur - done : Math.min(dur - done, (hd < 21 ? 21 - hd : 1e9));
      segs.push({ map, t0: t, t1: t + room, pts, f0: done / dur, f1: (done + room) / dur });
      t += room; done += room;
    }
    return { segs, t };
  }
  // the day's timeline of one journey: [{ map, t0, t1, pts (oriented the way walked) } | { map, t0, t1, spot }]
  function plan(j, day) {
    if (j.when && !j.when()) return null;
    if (((day + j.off) % j.every + j.every) % j.every !== 0) return null;
    const segs = []; let t = j.dep;
    if (j.wait) segs.push({ map: j.home, t0: j.dep - 0.75, t1: j.dep, spot: j.wait });
    const N = !!j.tiersUp;
    const walk = (map, pts, dur) => { const r = walkSegs(map, pts, t, dur, N); if (pts) segs.push(...r.segs); t = r.t; };
    if (j.tiersUp) { const w = tiersWay(); if (w) walk(j.home, w.slice().reverse(), pathLen(w) / SPEED); }
    const out = [j.home].concat(j.chain), back = [];
    for (let i = 0; i < j.chain.length; i++) {
      const id = j.chain[i], pts = oriented(id, out[i]);
      const dur = pts ? pathLen(pts) / SPEED : THROUGH;
      walk(id, pts, dur);
      back.unshift({ id, pts, dur });
    }
    if (j.byAir) t += j.byAir;
    // a short stay, then home; arriving late, they stay the night and set out in the morning
    let t1 = t + j.stay; const hd = ((t1 % 24) + 24) % 24; if (!N && (hd >= 17 || hd < 5)) t1 += (hd >= 17 ? 24 - hd + 6 : 6 - hd);
    segs.push({ map: j.dest, t0: t, t1, spot: 'dest' });
    t = t1 + (j.byAir || 0);
    for (const b of back) walk(b.id, b.pts ? b.pts.slice().reverse() : null, b.dur);
    if (j.tiersUp) { const w = tiersWay(); if (w) walk(j.home, w, pathLen(w) / SPEED); }
    return segs;
  }
  // where in the destination they stand: the journey's own spot, else a few steps in from the door they came in by
  function destSpot(j, m) {
    if (j.at) { const s = j.at(m); if (s) return s; }
    const from = j.chain.length ? j.chain[j.chain.length - 1] : j.home;
    let door = null;
    if (m && m.cells) m.cells.forEach((c, i) => { if (!door && c && c.portal && c.portal.map === from) door = [i % m.w + 0.5, (i / m.w | 0) + 0.5]; });
    if (!door) return null;
    let best = null, bd = 1e9; const cx = m.w / 2, cy = m.h / 2;
    for (let r = 3; r <= 6 && !best; r++) for (let a = 0; a < 16; a++) { const x = door[0] + Math.cos(a * PI / 8) * r, y = door[1] + Math.sin(a * PI / 8) * r; if (open(m, x, y)) { const d = Math.hypot(x - cx, y - cy); if (d < bd) { bd = d; best = [x, y]; } } }
    return best;
  }
  function open(m, x, y) { try { if (x < 1 || y < 1 || x >= m.w - 1 || y >= m.h - 1 || m.isBlocked(x | 0, y | 0)) return false; return !m.entities.some((e) => e && e.solid && !e.hidden && Math.hypot(e.x - x, e.y - y) < (e.radius || 0.35) + 0.4); } catch (e) { return false; } }

  // ---------------------------------------------------------------- at work, now and then
  const EV = [];
  const SEA = new Set(['cantabile_cay', 'cantabile_harbour']);   // the rest of the fishing is in fresh water
  // the Watch at the Rift: a fret-crawler on Redoubt Zero's apron, some days, at an hour of its own
  EV.push({ key: 'fight', maps: ['p114_redoubt'], days: 0.5, len: 0.45, hourOf: (d) => 8 + hash(d, 1, 155) * 9, kind: 'fight' });
  // hunters, small game only: morning and evening, away from the hounds
  // (not in the Deep Woods: "There was nobody left in the Spectral Woods to stand in a queue", Book One MS 4878)
  for (const id of ['p22_hanger', 'p20_downs', 'p79_road_w', 'p79_road_e', 'p83_stride']) for (const [h0, h1] of [[6.5, 10], [16.5, 19]]) EV.push({ key: 'hunt_' + id + h0, maps: [id], days: 0.6, from: h0, to: h1, kind: 'hunt' });
  // fishing at the water's edge
  for (const id of ['cantabile_cay', 'cantabile_harbour', 'flume_landing', 'p49_meadow', 'p83_poundstair', 'oakhaven', 'p22_combe', 'p85_crosspool']) for (const [h0, h1] of [[5, 11], [15, 19.5]]) EV.push({ key: 'fish_' + id + h0, maps: [id], days: 0.75, from: h0, to: h1, kind: 'fish' });
  function evWindow(ev, day) {
    if (hash(day, strHash(ev.key), 3) >= ev.days) return null;
    if (ev.hourOf) { const h0 = ev.hourOf(day); return [h0, h0 + ev.len]; }
    return [ev.from, ev.to];
  }
  // a place for it: open ground, off any walked way, away from every foe, near the water for the fishers
  const WALK = /road|track|cobble|_path|path$|sett|flag|lane|causeway|street|pave/i, WATER = /water|sea|tide|basin|surf|wave|harbour|brine|shallow/i;
  function floorAt(m, x, y) { try { return m.floorTextures[m.floorCells[(y | 0) * m.w + (x | 0)]] || ''; } catch (e) { return ''; } }
  // the ground a player can walk to from where the place is entered (a strip behind a palisade is no place to stand)
  const reachCache = new WeakMap();
  function reach(m) {
    if (reachCache.has(m)) return reachCache.get(m);
    const R = new Uint8Array(m.w * m.h), q = [];
    const seed = (x, y) => { const i = (y | 0) * m.w + (x | 0); if (x >= 0 && y >= 0 && x < m.w && y < m.h && !R[i] && !m.isBlocked(x | 0, y | 0)) { R[i] = 1; q.push(i); } };
    try { seed(m.spawn.x, m.spawn.y); m.cells.forEach((c, i) => { if (c && c.portal) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) seed(i % m.w + dx, (i / m.w | 0) + dy); }); } catch (e) { warnOnce('reach', e); }
    while (q.length) { const i = q.pop(), x = i % m.w, y = i / m.w | 0; seed(x + 1, y); seed(x - 1, y); seed(x, y + 1); seed(x, y - 1); }
    reachCache.set(m, R); return R;
  }
  const spotCache = {};
  function placeFor(ev, m) {
    const k = ev.key + '@' + m.id; if (k in spotCache) return spotCache[k];
    const foes = m.entities.filter((e) => e && e.kind === 'enemy');
    let best = null;
    if (ev.kind === 'fight' && typeof REDOUBT114 !== 'undefined') { const A = REDOUBT114.Z.apron; for (let i = 0; i < 40 && !best; i++) { const x = A[0] + 2 + hash(i, 5, 155) * (A[2] - A[0] - 4), y = A[1] + 3 + hash(i, 6, 155) * (A[3] - A[1] - 6); if (open(m, x, y) && open(m, x + 1.4, y) && open(m, x - 1.4, y) && open(m, x, y + 1.4)) best = [x, y, 0]; } }
    for (let i = 0; i < 600 && !best; i++) {
      const x = 2 + hash(i, strHash(ev.key), 11) * (m.w - 4), y = 2 + hash(i, strHash(ev.key), 13) * (m.h - 4);
      if (!open(m, x, y) || !reach(m)[(y | 0) * m.w + (x | 0)] || WALK.test(floorAt(m, x, y)) || foes.some((f) => Math.hypot(f.x - x, f.y - y) < 14)) continue;
      if (ev.kind === 'fish') { let w = null; for (let a = 0; a < 8 && !w; a++) { const dx = Math.cos(a * PI / 4), dy = Math.sin(a * PI / 4); if (WATER.test(floorAt(m, x + dx * 1.2, y + dy * 1.2))) w = Math.atan2(dy, dx); } if (w == null) continue; best = [x, y, w]; }
      else if (open(m, x + 1.2, y) && open(m, x - 1.2, y)) best = [x, y, hash(i, 9, 155) * PI * 2];
    }
    spotCache[k] = best; return best;
  }

  // ---------------------------------------------------------------- the people, as they are now
  const live = new Map();   // key -> [entities]
  let liveMap = null;
  const NAMES = { p155_hunter: 'hunterName', p155_fisher: 'fisherName', p152_timber: 'timberName', p152_carter: 'carter', p150_drover: 'drover', p149_scav: 'scavName', p148_trooper: 'trooper' };
  function ensureNPC(id) {
    try {
      if (typeof NPCS === 'undefined' || NPCS[id] || typeof PEOPLE148 === 'undefined') return;
      const T = PEOPLE148.TX; NPCS[id] = { name: T[NAMES[id]] || '', sprite: 'p100_tr_a', portrait: 'townsman', tier: 'low', greet: { polite: T.greet, normal: T.greet, blunt: T.greet }, topics: {} };
    } catch (e) { warnOnce('npc', e); }
  }
  function person(m, key, i, sprite, id, set, x, y, facing) {
    ensureNPC(id);
    const name = (typeof NPCS !== 'undefined' && NPCS[id] && NPCS[id].name) || '';
    return { kind: 'npc', id, name, sprite, scale: 1, x, y, facing: facing || 0, solid: false, radius: 0.28, transient: true, _p155: key, homeX: x, homeY: y,
      _p148: { set, k: 900 + (strHash(key) & 255) + i, g: 900 + (strHash(key) & 255), walk: null, s: 0, night: 'stay' } };
  }
  function prop(key, sprite, x, y, label, o) { return Object.assign({ kind: 'deco', sprite, x, y, scale: 1, solid: false, radius: 0.2, label, nopick: true, transient: true, _p155: key, _p148: { set: 'deco' } }, o || {}); }
  const TXp = () => (typeof PEOPLE148 !== 'undefined' ? PEOPLE148.TX : {});
  // what should be in the map now: key -> { make(), move(list, h) }
  function wanted(m, day, h) {
    const out = new Map();
    for (const j of J) {
      // (Phase 183) fewer out in the rain, fewer still in a storm: the same people every run (js/weather183.js keep)
      try { if (typeof WEATHER183 !== 'undefined' && WEATHER183.keep && !WEATHER183.keep(j.key, m.id, day, h)) continue; } catch (e) { /* all out */ }
      const all = [];
      for (let back = 0; back <= 3; back++) for (const q of plan(j, day - back) || []) if (q.t1 > back * 24) all.push(back ? Object.assign({}, q, { t0: q.t0 - back * 24, t1: q.t1 - back * 24 }) : q);
      for (const s of all) {
        if (s.map !== m.id || h < s.t0 || h >= s.t1) continue;
        const key = j.key + ':' + s.map + ':' + s.t0.toFixed(2);
        if (s.pts) out.set(key, { j, seg: s, walk: !s.camp, camp: !!s.camp });
        else { const sp = s.spot === 'dest' ? destSpot(j, m) : s.spot; if (sp) out.set(key, { j, seg: s, at: sp }); }
      }
    }
    for (const ev of EV) {
      if (!ev.maps.includes(m.id)) continue;
      const w = evWindow(ev, day); if (!w || h < w[0] || h >= w[1]) continue;
      const at = placeFor(ev, m); if (at) out.set(ev.key + ':' + day, { ev, at, w });
    }
    return out;
  }
  function make(m, key, o) {
    const list = [];
    if (o.j) {
      const j = o.j;
      if (o.walk) { j.who.forEach((spr, i) => list.push(person(m, key, i, spr, j.id, j.set, o.seg.pts[0][0], o.seg.pts[0][1], 0))); }
      else if (o.camp) {
        const L = pathLen(o.seg.pts), [x, y, nx, ny] = along(o.seg.pts, o.seg.f0 * L), cx = x + nx * 2.2, cy = y + ny * 2.2, T = TXp();
        list.push(prop(key, 'campfire', cx, cy, T.smallFire || '', { scale: 0.55, glow: 0.35, lightCol: [120, 70, 30] }));
        j.who.forEach((spr, i) => { const a = i * 2.4 + 0.6; list.push(prop(key, 'p97_bedroll', cx + Math.cos(a) * 1.1, cy + Math.sin(a) * 1.1, T.bedroll || '')); list.push(person(m, key, i, spr, j.id, j.set, cx + Math.cos(a) * 1.3, cy + Math.sin(a) * 1.3, a + PI)); });
      }
      else { const [x, y] = o.at; j.who.forEach((spr, i) => list.push(person(m, key, i, spr, j.id, j.set, x + (i ? 0.62 : -0.62) * (j.who.length > 1 ? 1 : 0), y + (hash(i, strHash(key), 4) - 0.5) * 0.4, i ? PI : 0))); }
    } else {
      const ev = o.ev, [x, y, a] = o.at, T = TXp();
      if (ev.kind === 'fight') {
        // a real foe ("Let me join in", the owner, 8 Dec): the player may fight it beside the troopers. Arriving late,
        // it has taken the troopers' blows already; arriving after they have killed it (or after you did), it lies still
        const f = fightF(o, hourNow());
        if (slain[key] || f >= KILL || typeof ENEMIES === 'undefined' || !ENEMIES.fretcrawler || typeof hydrate !== 'function') list.push(flat(key, x, y));
        else {
          const e = { kind: 'enemy', type: 'fretcrawler', x, y, facing: a, transient: true, _p155: key, _crawler: 1 };
          hydrate(e); e.hp = Math.max(1, Math.ceil(e.hpMax * (1 - f / KILL))); e.alertT = 4;
          list.push(e);
        }
        [0, 2.1, 4.2].forEach((da, i) => list.push(person(m, key, i, ['p100_tr_a', 'p100_tr_b', 'p100_tr_d'][i], 'p148_trooper', 'wall', x + Math.cos(da) * 1.25, y + Math.sin(da) * 1.25, da + PI)));
      } else if (ev.kind === 'hunt') {
        list.push(prop(key, 'p155_snare', x + Math.cos(a) * 0.55, y + Math.sin(a) * 0.55, T.snare || '', { scale: 0.6 }));
        list.push(person(m, key, 0, 'p150_drover', 'p155_hunter', 'hunt', x, y, a));
        const bx = x + Math.cos(a + 2.2) * 1.4, by = y + Math.sin(a + 2.2) * 1.4;
        list.push(person(m, key, 1, 'p150_farmer', 'p155_hunter', 'hunt', bx, by, a + PI));
        list.push(prop(key, 'p155_brace', bx + Math.cos(a + 1) * 0.42, by + Math.sin(a + 1) * 0.42, T.brace || '', { scale: 0.55 }));
      } else if (ev.kind === 'fish') {
        list.push(person(m, key, 0, (strHash(key) & 1) ? 'p150_farmer' : 'p150_farmwife', 'p155_fisher', SEA.has(m.id) ? 'fish' : 'fishFresh', x, y, a));
        list.push(prop(key, 'p155_rod', x + Math.cos(a) * 0.45, y + Math.sin(a) * 0.45, T.rod || '', { scale: 0.9 }));
        list.push(prop(key, 'p60_basket', x - Math.cos(a) * 0.5 + Math.sin(a) * 0.3, y - Math.sin(a) * 0.5 - Math.cos(a) * 0.3, T.brace ? '' : '', { scale: 0.45 }));
      }
    }
    return list;
  }
  // the fight: a fret-crawler the troopers kill at about three-fifths of its window if nobody helps
  const KILL = 0.62, slain = {};
  const fightF = (o, h) => Math.max(0, Math.min(1, (h - o.w[0]) / (o.w[1] - o.w[0])));
  function flat(key, x, y) { return prop(key, 'fretcrawler', x, y, TXp().crawler || '', { _crawler: 1, _flat: 1, scale: 0.5 }); }
  function move(list, o, h) {
    if (o.walk) {
      const s = o.seg, L = pathLen(s.pts), k = Math.max(0, Math.min(1, (h - s.t0) / (s.t1 - s.t0))), f = s.f0 + (s.f1 - s.f0) * k;
      const [x, y, nx, ny] = along(s.pts, f * L), [x2, y2] = along(s.pts, Math.min(L, f * L + 0.5));
      list.forEach((e, i) => { const off = list.length > 1 ? (i ? 0.42 : -0.42) : 0; e.x = x + nx * off; e.y = y + ny * off; e.facing = Math.atan2(y2 - y, x2 - x); });
      return;
    }
    if (o.ev && o.ev.kind === 'fight') {
      // the troopers close and strike in turn; its strength goes as their blows land (never above what they leave it),
      // and the player's blows count as well. When it is dead, by their hands or the player's, it lies flat and still
      const f = fightF(o, h), t = h * 90, c = list[0], key = c && c._p155;
      if (c && c.kind === 'enemy' && !c._gone) {
        const cap = c.hpMax * (1 - f / KILL);
        if (!c.dead && cap <= 0) { c.dead = true; c.solid = false; c.hidden = true; }   // the troopers' kill: no reward for the player
        else if (!c.dead && c.hp > Math.ceil(cap)) { c.hp = Math.max(1, Math.ceil(cap)); c.animHurt = Math.max(c.animHurt || 0, 0.4); }   // a trooper's blow lands: it flinches, and shows
        if (c.dead) { c._gone = true; slain[key] = true; const fl = flat(key, c.x, c.y); list.push(fl); if (G.map && G.map.entities) G.map.entities.push(fl); }
      }
      const live = c && c.kind === 'enemy' && !c.dead, at = live ? c : (list.find((e) => e && e._flat) || c);
      for (let i = 1, k = 0; i < list.length; i++) {
        const e = list[i]; if (!e || e.kind !== 'npc') continue;
        const da = [0, 2.1, 4.2][k] + (live ? 0 : 0.4), lunge = live ? Math.max(0, Math.sin(t * 3.2 + k * 2.1)) * 0.45 : 0; k++;
        const r = (live ? 1.25 : 1.6) - lunge; e.x = at.x + Math.cos(da) * r; e.y = at.y + Math.sin(da) * r; e.facing = da + PI;
      }
    }
  }
  function sync(force) {
    if (!hasG()) return;
    const m = G.map; if (!m || !m.id) return;
    if (liveMap !== m) { live.clear(); liveMap = m; }
    let want;
    // the crowds' switch (Options) is theirs too: off, the game is as it was
    let on = true; try { on = typeof PEOPLE148 === 'undefined' || !PEOPLE148.on || PEOPLE148.on(); } catch (e) { /* none */ }
    try { want = on ? wanted(m, dayNow(), hourNow()) : new Map(); } catch (e) { warnOnce('wanted', e); return; }
    // gone: out of the map
    for (const [key, list] of live) if (!want.has(key)) { for (const e of list) { const i = m.entities.indexOf(e); if (i >= 0) m.entities.splice(i, 1); } live.delete(key); }
    // come: into it
    for (const [key, o] of want) {
      if (!live.has(key)) { const list = make(m, key, o); for (const e of list) m.entities.push(e); live.set(key, list); }
      move(live.get(key), o, hourNow());
    }
    void force;
  }
  let acc = 0;
  function tick(dt) { acc += dt || 0; if (acc < 0.1) return; acc = 0; try { sync(); } catch (e) { warnOnce('tick', e); } }

  // ---------------------------------------------------------------- the pictures (code only)
  function paint() {
    try { if (typeof PEOPLE148 !== 'undefined') { PEOPLE148.paint(); PEOPLE148.paintSol(); PEOPLE148.paintVillage(); } } catch (e) { warnOnce('paintfolk', e); }
    if (typeof Engine === 'undefined' || !Engine.addSprite || (Engine.sprites && Engine.sprites.p155_rod)) return;
    const mk = (name, w, h, hs, draw) => { const d = new Uint32Array(w * h); const px = (x, y, r, g, b) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = (255 << 24) | (b << 16) | (g << 8) | r; }; draw(px, w, h); Engine.addSprite(name, { w, h, data: d, hs, cx: 0.5, dy: 0 }); };
    // a snare: a peg in the turf and a loop of wire set low
    mk('p155_snare', 32, 20, 0.22, (px, w, h) => { for (let y = 4; y < h; y++) { px(15, y, 96, 72, 44); px(16, y, 120, 92, 58); } for (let a = 0; a < 6.3; a += 0.08) px(22 + Math.cos(a) * 6, 14 + Math.sin(a) * 4, 170, 172, 176); for (let x = 16; x < 22; x++) px(x, 12, 160, 162, 168); });
    // a brace of hares hung on a stick
    mk('p155_brace', 32, 44, 0.5, (px, w, h) => { for (let x = 2; x < 30; x++) { px(x, 3, 104, 78, 48); px(x, 4, 84, 62, 38); } for (const hx of [10, 21]) { for (let y = 5; y < 40; y++) { const k = (y - 5) / 35, half = y < 12 ? 1 : Math.round(2 + 3 * Math.sin(Math.min(1, k * 1.4) * Math.PI)); for (let x = hx - half; x <= hx + half; x++) { const sh = x < hx ? 0.85 : 1; px(x, y, 146 * sh, 118 * sh, 84 * sh); } } px(hx - 1, 38, 220, 214, 200); px(hx, 38, 220, 214, 200); px(hx - 2, 6, 120, 92, 64); px(hx + 2, 6, 120, 92, 64); } });
    // a rod: a long cane from the bank, its line hanging to the water
    mk('p155_rod', 64, 64, 1.2, (px, w, h) => { for (let i = 0; i < 60; i++) { const x = 4 + i * 0.95, y = 60 - i * 0.92; px(x, y, 122, 96, 58); if (i < 20) px(x, y + 1, 96, 74, 44); } const tx = 61, ty = 5; for (let y = ty; y < 60; y++) px(tx - (y - ty) * 0.04, y, 210, 210, 206); px(tx - 2, 58, 200, 60, 40); px(tx - 3, 58, 200, 60, 40); });
  }
  function wire() {
    if (typeof loadMap === 'function') {
      const _l = loadMap;
      loadMap = function () {
        // whoever was shown in the place being left goes with it (they are worked out afresh where you arrive)
        try { if (liveMap) for (const list of live.values()) for (const e of list) { const i = liveMap.entities.indexOf(e); if (i >= 0) liveMap.entities.splice(i, 1); } } catch (e) { warnOnce('leave', e); }
        live.clear(); liveMap = null;
        const r = _l.apply(this, arguments);
        // (Phase 202) the ten-a-second count starts afresh with the place: it used to run on from whatever the page had
        // done before, so two pages arriving at the same moment showed a traveller up to a tenth of a second apart
        acc = 0;
        try { paint(); sync(true); } catch (e) { warnOnce('load', e); }
        return r;
      };
    }
    if (typeof update === 'function') { const _u = update; update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('tick', e); } return r; }; }
  }
  try { wire(); } catch (e) { warnOnce('wire', e); }
  return { reachTime, SEA, ROUTES, slain, KILL, reach, J, EV, plan, wanted, sync, tick, live, destSpot, placeFor, evWindow, paint, SPEED, oriented, walkSegs };
})();
if (typeof window !== 'undefined') window.LIFE155 = LIFE155;
