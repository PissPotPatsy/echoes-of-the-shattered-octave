// ============================================================
//  door228 — Phase 228: the shut vault has a door of its own, in Oakhaven's burying ground.
//
//  The owner, 29 Dec 2026, lifting "Nothing new joins Oakhaven" for this one door. The place was there already: the pack
//  `under_oakhaven`, map `unbound` (Phase 227, tools/cymatic/under/unbound.mjs). This is the way in, and nothing of the place is told here.
//
//  CANON  "You stepped around the churchyard ... The sexton had started salting every new grave by the barrow-load" (Book One, the
//         manuscript, l.308); "The sexton's salt lay in white drifts along the paths" (l.3418); "And if it grew with its mouth open, it
//         hummed." (Book Four, Part One, l.1681). The door, where it stands and the salt against it are ours [PROPOSED].
//  THE DOOR  in the north-east corner, backed into the Hedge, where nobody lies and nobody walks: a hump of turf, a cobble front (as the
//         vault's own walls), a lintel and a low door. In the 3D view it is real (R3D.extendMesh); the classic view has its picture.
//         It stands whatever the churchyard's picture switches say, and only while the Reach's time lasts (LIFE155.reachTime).
//  FINDING IT  it hums within HEAR cells until the nine are quiet, and is felt once within FELT. It is shut, until Orrin Pale has been
//         asked: one subject of his, under whichever of his four ids you meet him. Whoever has met him below already finds it open.
//  THE PACK  is fetched by the game itself through MODS.addOurs: our own file, the one checker. It is in the offline list (tools/pwa/
//         precache.js). Off, it is switched on; older, made new (or used as it is, when the new one cannot come); taken out, put back.
//  ORRIN  is below for as long as anybody is (GRAVES194.orrinAt says so), at any hour; two travellers are always on one map.
//  UP     js/mods.js asks comesUp() on the way in and upWords() on the way out.
//  CO-OP  the host goes and the guest comes with him. While the host is at the open door, his page says which copy he has
//         (SYNC19.extend 'door228'), and the guest's fetches the same by itself, if its game has that version.
//  SAVED  two flags, door228_seen and door228_told. No Math.random. To shut it all again: DOOR = false.
// ============================================================
'use strict';
const DOOR228 = (() => {
  const DOOR = true;   // false: no door, and the vault is in the list of dungeons only

  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const TX = {
    felt: S('Something under the turf is humming, low. You feel it in your boots before you hear it.'),
    label: S('A low door'),
    shut: S('A low door, iron on old oak. Somebody has pulled it to, and banked salt against it. It hums.'),
    subject: S('The low door'),
    answer: S('You felt it, then. In the boots first. The salt is mine, and I will see it moved. The door was never locked. Go down at any hour you like. I shall be at the foot of the stair, with a lamp.'),
    asleep: S('He does not open his eyes.'),
    slow: S('It gives, slowly.'),
    net: S('It does not give. What is behind it has not reached this device yet. Try again when you are online.'),
    full: S('It does not give. There is no room in this browser to keep what is behind it. Take something out of "Dungeons under the cities" first.'),
    up: S('You come up among the graves, and pull the door to behind you.'),
    guest: 'Not without your companion. Where they go, you go.',   // (the game's own line, js/sync19.js)
  };
  const PACK = 'under_oakhaven', MAP = 'unbound', VAULT = 'mod:' + PACK + ':' + MAP, OAK = 'oakhaven', PI = Math.PI;
  const AT = { x: 67.9, y: 54.9, r: 0.56 }, FACE = 67.4, FRONT = { x: 66.7, y: 54.9, dir: PI };          // the hump's middle, the plane of its front, and where you stand
  const HW = 0.7, BANK = { x0: 67.0, y0: AT.y - HW, x1: 68, y1: AT.y + HW }, HEAR = 7, FELT = 3, NEAR = 2.4, WAIT = 8000;
  const ORRIN = ['orrin', 'p16h_orrin', 'p29_sexton', 'p194_sexton'];
  // What comes through the door: two of the nine, Will Mabbot's note (73) and Kit Tibbet's (98), as unbound.mjs has them. A phone's
  // speaker gives back neither, so the first is heard again, quietly, an octave and a twelfth up, and a hair sharp
  // (147, 220: at 146 and 219 the two cancelled one another): still low. Nothing near 417.
  const HUM = [73, 98], OVER = [147, 220];
  const QUIET = ['loading', 'title', 'create', 'intro', 'dead', 'ending'];                              // where the town is not heard (the score's own list, and a death)
  const warned = {}, warnOnce = (k, e) => { if (warned[k]) return; warned[k] = 1; try { console.warn('door228: ' + k + ': ' + (e && e.message ? e.message : e)); } catch (x) { /* none */ } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.flags;
  const SY = () => (typeof SYNC19 !== 'undefined' && SYNC19 && SYNC19.active ? SYNC19 : null);
  const guest = () => { const y = SY(); return !!(y && y.isGuest()); };
  const reach = () => { try { return typeof LIFE155 === 'undefined' || !!LIFE155.reachTime(); } catch (e) { return true; } };
  const below = (f) => hasG() && G.flags['mod:' + PACK + ':f_' + f] === true;
  const stands = () => DOOR && hasG() && reach();
  const open = () => stands() && (G.flags.door228_told === true || below('u_met'));
  const hums = () => stands() && !below('u_nine');
  const dist = (x, y) => Math.hypot(x - FACE, y - AT.y);
  const here = () => hasG() && G.mapId === OAK && G.state === 'play' && !G.dead && dist(Engine.cam.x, Engine.cam.y) < NEAR;

  // ---------------------------------------------------------------- the pack
  const rec = () => MODS.list().find((m) => m.id === PACK) || null;
  const num = (v) => String(v || '').split('.').reduce((n, p) => n * 1000 + (+p || 0), 0);
  const usable = (m) => !!m && m.maps.includes(MAP), good = (m) => usable(m) && num(m.version) >= num(MODS.oursVersion(PACK));
  const hard = () => !!(G.player && G.player.hardcore);                                                 // a hardcore run gets our own copy, read again each time
  const ready = () => { const m = rec(); return good(m) && m.on && !hard(); };
  const hashes = new WeakMap(), hash = () => { const m = MODS.get(PACK); if (!m) return 0; if (!hashes.has(m)) hashes.set(m, MODS.hashOf(m)); return hashes.get(m); };
  let coming = null;
  // '' when it is there, or why it is not
  function ensure(anew) { if (!coming) coming = bring(anew).catch((e) => { warnOnce('pack', e); return TX.net; }).then((w) => { coming = null; return w; }); return coming; }
  async function bring(anew) {
    const m = rec(), was = m && MODS.get(PACK), keep = usable(m) && !hard();
    if (good(m) && !hard() && !anew) { if (!m.on) MODS.setEnabled(PACK, true); return ''; }
    const r = await MODS.addOurs(PACK);
    if (r.ok && r.stored !== false) { if (!rec().on) MODS.setEnabled(PACK, true); return ''; }
    if (r.ok) { if (was) MODS.install(was, { enabled: m.on }); else MODS.remove(PACK); }              // it could not be kept: as it was before
    if (keep) { MODS.setEnabled(PACK, true); return ''; }
    return r.ok || /full|cap/.test(r.errors[0]) ? TX.full : TX.net;
  }

  // ---------------------------------------------------------------- the door is pressed
  let busy = false;
  const go = () => { try { Audio_.sfx.door(); } catch (e) { /* silent */ } return MODS.enter(PACK, MAP, { door: true }); };
  function press() {
    if (guest() || !stands() || busy) return;
    if (!open()) { G.flags.door228_seen = true; msg(TX.shut, 'voice', 7000); return; }
    if (ready()) { const r = go(); if (r.ok) return; if (!r.apart) { msg(r.why, 'warn', 5000); return; } }
    lead();
  }
  async function lead() {
    busy = true; const t0 = Date.now(), slow = setTimeout(() => { if (busy && here()) msg(TX.slow, '', 3000); }, 700);
    try {
      const no = ready() ? '' : await ensure(); if (no) { if (here()) msg(no, 'warn', 9000); return; }
      while (here()) {                                                                                // (walk away and you have thought better of it)
        const r = MODS.enter(PACK, MAP, { door: true }); if (r.ok) return;
        if (!r.apart || Date.now() - t0 > WAIT) { msg(r.why, 'warn', 6000); return; }
        await new Promise((f) => setTimeout(f, 250));                                                  // the companion's page is fetching it
      }
    } finally { busy = false; clearTimeout(slow); }
  }

  // ---------------------------------------------------------------- up again: asked by js/mods.js
  // From the town's streets, or a room that opens on them, the stair leads to the door. From anywhere else (the list of dungeons can be
  // opened anywhere) you go back where you stood: it must not be a way through the Hedge.
  function comesUp(id) {
    if (id !== VAULT || !stands()) return '';
    const town = G.mapId === OAK || (G.map && !G.map.outdoor && !['rootvault', 'underhedge', 'quarry', 'watchhouse'].includes(G.mapId) && G.maps[OAK].cells.some((c) => c && c.portal && c.portal.map === G.mapId));
    return town ? [OAK, FRONT.x, FRONT.y, Math.round(FRONT.dir * 100) / 100].join('|') : '';
  }
  const upWords = (from, r) => (from === VAULT && stands() && r && r.map === OAK && Math.hypot(r.x - FRONT.x, r.y - FRONT.y) < 0.1 ? TX.up : '');

  // ---------------------------------------------------------------- Orrin's one subject
  const asleep = (id) => { try { return id === 'p16h_orrin' && G.flags.p16h_l_br === true && !HEIST16.done('L') && !HEIST16.closed('L'); } catch (e) { return false; } };
  function subject(id) {
    const n = typeof NPCS !== 'undefined' && NPCS[id]; if (!n || !n.topics) return;
    if (stands() && G.flags.door228_seen === true && !below('u_met')) n.topics[TX.subject] = (asleep(id) ? TX.asleep + ' ' : '') + TX.answer; else delete n.topics[TX.subject];
  }
  function asked(t) {
    if (guest() || t !== TX.subject || !hasG() || typeof DLG === 'undefined' || !DLG.ent || !ORRIN.includes(DLG.ent.id)) return;
    const l = DLG.log[DLG.log.length - 1]; if (l && l.who === 'them' && l.t.includes(TX.answer)) G.flags.door228_told = true;   // (a blunt question may get no answer)
  }

  // ---------------------------------------------------------------- the thing itself (transient)
  const PIC = ['p228_door', 'p228_door_open'], stage = () => (stands() ? (open() ? 2 : 1) : 0);
  let shown = -1;
  function place(m) {
    if (!m || m.id !== OAK || !Array.isArray(m.entities)) return;
    const st = stage(), i = m.entities.findIndex((e) => e && e.use === 'door228'); let e = m.entities[i];
    if (!st) { if (e) m.entities.splice(i, 1); }
    else if (paint()) {
      if (!e) { e = { kind: 'deco', use: 'door228', x: AT.x, y: AT.y, scale: 1, solid: true, radius: AT.r, label: TX.label, transient: true, _decor: true, _h: true }; m.entities.push(e); }
      e.sprite = PIC[st - 1];
    }
    if (shown !== st) { shown = st; try { if (typeof R3D !== 'undefined' && R3D.invalidate) R3D.invalidate(); } catch (x) { /* no 3D view */ } }
  }

  // ---------------------------------------------------------------- the hum
  let onAir = null, look = 0, felt = null, ask = 0, seenNo = 0;
  const humming = () => !!onAir && AIR227.S.on && AIR227.S.map === onAir;
  function still() { if (onAir) { try { if (AIR227.S.map === onAir) AIR227.leave(); } catch (e) { /* gone */ } onAir = null; } }
  function hum(d, dt) {
    if (typeof AIR227 === 'undefined') return;
    if (d >= HEAR || !hums()) { still(); return; }
    if (!humming()) { onAir = G.map; AIR227.enter(G.map, { mod: PACK, voices: [[HUM, 0.6], [OVER, 0.45]].map(([hz, level]) => ({ kind: 'hum', hz, level, reach: HEAR, x: FACE, y: AT.y })) }); AIR227.S.capAt[1] = Infinity;   // (one caption for the two)
      const g = document.getElementById('game'); if (g) g.classList.remove('p227'); }   // (that class is for reading labels underground)
    AIR227.tick(dt);
  }
  function tick(dt) {
    if (!DOOR || !hasG()) return;
    if ((ask -= dt) <= 0) { ask = 1; joining(); }
    if (!G.map || G.mapId !== OAK) { if (onAir) still(); return; }
    if (G.state !== 'play') { if (onAir && (QUIET.includes(G.state) || G.openPanel === 'loadtitle')) still(); return; }   // (a panel or a talk keeps it)
    const c = Engine.cam, d = dist(c.x, c.y);
    if ((look -= dt) <= 0) {
      look = 0.25; if (stage() !== shown || !G.map.entities.some((e) => e && e.use === 'door228')) place(G.map);
      const g = !guest() && SY() && SY().active() ? SY().guestHere() : null, by = d < FELT || !!(g && dist(g.x, g.y) < FELT);
      if (by && hums() && G.flags.door228_seen !== true) { if (d < FELT && !(guest() && felt === G.flags)) { felt = G.flags; msg(TX.felt, 'voice', 6000); } if (!guest()) G.flags.door228_seen = true; }
    }
    hum(d, dt);
  }

  // ---------------------------------------------------------------- co-op
  let tried = 0;
  function joining() {   // asked to join a host who is below already: his map is not known here, so it is fetched before he is asked again
    const y = SY(); if (!y || y.isGuest() || typeof NET19 === 'undefined' || !NET19.role || NET19.role() !== 'guest') { seenNo = 0; return; }
    const n = (y.stats().rejected || {})['welcome-map'] | 0; if (n > seenNo && !ready()) ensure(); seenNo = n;
  }
  function wireCoop() {
    const y = SY(); if (!y || !y.extend) return;
    y.extend('door228', {
      host: () => (busy || (hasG() && G.mapId === OAK && dist(Engine.cam.x, Engine.cam.y) < HEAR)) && open() && ready() ? { v: rec().version, h: hash() } : undefined,
      guest: (d) => {
        if (!DOOR || !d || d.v !== MODS.oursVersion(PACK) || !Number.isInteger(d.h) || (ready() && hash() === d.h) || Date.now() - tried < 5000) return;
        tried = Date.now(); ensure(ready()).then((no) => { if (no) msg(no, 'warn', 9000); });
      },
    });
    y.onGuestAction((a) => { if (!a || a.a !== 'use' || !a.ent || a.ent.use !== 'door228' || guest()) return; if (!open()) G.flags.door228_seen = true; y.tellGuest(open() ? TX.guest : TX.shut, open() ? 'warn' : 'voice'); });
  }

  // ---------------------------------------------------------------- its pictures
  const N = 64, clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const pack = (r, g, b) => ((255 << 24) | ((clamp(b, 0, 255) | 0) << 16) | ((clamp(g, 0, 255) | 0) << 8) | (clamp(r, 0, 255) | 0)) >>> 0;
  const h3 = (x, y, s) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 1442695041)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; };
  const noise = (x, y, s) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const a = h3(xi, yi, s), b = h3(xi + 1, yi, s), c = h3(xi, yi + 1, s), d = h3(xi + 1, yi + 1, s); return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; };
  const T_ = { leaf: 'p228_leaf', cob: 'p228_cobble', slab: 'p228_slab', dark: 'p228_dark', turf: 'p194_turf', salt: 'p194_salt', drift: 'p194_drift' };   // the turf and the salt are the graves'
  function paintTex() {
    if (typeof Engine === 'undefined' || !Engine.addTexture || !Engine.textures || typeof GRAVES194 === 'undefined' || !GRAVES194.paintTextures()) return false;
    const add = (name, fn) => { if (Engine.textures[name]) return; const d = new Uint32Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) d[y * N + x] = pack(...fn(x, y)); Engine.addTexture(name, d); };
    // the leaf: five oak boards gone grey, a studded frame, two strap hinges running from the left, a ring
    add(T_.leaf, (x, y) => {
      const b = Math.floor(x / 12.8), e = x - b * 12.8, grain = noise(x * 0.9 + b * 31, y / 9, 3) * 26 + noise(x / 1.5, y / 22 + b * 7, 4) * 22, wet = Math.max(0, y - 48) * 0.9;
      let r = 74 + grain + h3(b, 1, 5) * 16 - wet, g = 58 + grain * 0.86 + h3(b, 1, 5) * 12 - wet * 0.7, l = 40 + grain * 0.62 - wet * 0.5;
      if (e < 1.2) { r *= 0.34; g *= 0.34; l *= 0.36; }
      const strap = (y0) => { const t = 1 - x / 62, half = 1.6 + t * 1.7; return x < 56 && Math.abs(y - y0) <= half ? (Math.abs(y - y0) > half - 1 ? 0.7 : 1) : x >= 56 && Math.hypot(x - 57, y - y0) < 3.6 ? 1 : 0; };
      const s = strap(13) || strap(49); if (s) { const ru = noise(x / 3, y / 3, 8); r = (50 + ru * 40) * s; g = (46 + ru * 20) * s; l = (44 + ru * 8) * s; if ((x % 11) === 5 && (Math.abs(y - 13) < 1.5 || Math.abs(y - 49) < 1.5)) { r += 48; g += 44; l += 40; } }
      const q = Math.hypot(x - 52, y - 33); if (q < 6 && q > 3.6) { const k = y < 33 ? 1.3 : 0.9; r = 62 * k; g = 58 * k; l = 56 * k; } else if (Math.hypot(x - 52, y - 27) < 2.2) { r = 92; g = 86; l = 80; }
      return [r, g, l];
    });
    // river cobble in old lime
    const P = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) P.push([(i + 0.5 + (j % 2) * 0.5) * 64 / 6 + (h3(i, j, 21) - 0.5) * 4, (j + 0.5) * 64 / 7 + (h3(i, j, 22) - 0.5) * 3, h3(i, j, 23), h3(i, j, 24)]);
    add(T_.cob, (x, y) => {
      let a = 99, b = 99, k = null, ox = 0, oy = 0; for (const p of P) { let dx = x - p[0], dy = y - p[1]; dx -= Math.round(dx / 64) * 64; dy -= Math.round(dy / 64) * 64; const d = Math.hypot(dx * 0.86, dy * 1.08); if (d < a) { b = a; a = d; k = p; ox = dx; oy = dy; } else if (d < b) b = d; }
      const n = noise(x / 2, y / 2, 25) * 18; if (b - a < 1.5) return [112 + n, 106 + n, 92 + n];
      const lit = 1 - (ox * 0.02 + oy * 0.045), v = 78 + k[2] * 46 + n, moss = noise(x / 5, y / 5, 27) + noise(x / 2, y / 2, 28) * 0.3 > 0.92 && oy < 1;
      return moss ? [(v * 0.62) * lit, (v * 0.78) * lit, (v * 0.4) * lit] : [v * lit * (1 + k[3] * 0.06), v * lit, v * lit * (0.94 - k[3] * 0.1)];
    });
    add(T_.slab, (x, y) => { const v = 128 + noise(x / 9, y / 9, 31) * 30 + (h3(x, y, 32) - 0.5) * 14 - (noise(x / 3, y / 18, 33) > 0.72 ? 26 : 0), li = noise(x / 5, y / 5, 34) > 0.78; return li ? [v * 0.92, v, v * 0.72] : [v, v * 0.96, v * 0.86]; });
    // what is past the door: the dark, and at the foot of it a lamp a long way down
    add(T_.dark, (x, y) => { const k = Math.pow(y / 63, 3) * (0.8 + 0.2 * noise(x / 6, 1, 41)); return [6 + 176 * k, 5 + 98 * k, 5 + 34 * k]; });
    return true;
  }
  const top = (dy) => 1.03 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(dy) / HW, 2.3)), 1.1) * (0.97 + 0.06 * noise(dy * 5 + 9, 1, 60));         // the hump's height across its front (game units)
  const LEAF = { w: 0.17, h: 0.68 }, JAMB = 0.085, LINT = { w: 0.3, h: 0.13 };                         // half the opening and its height; the jambs; the lintel
  const PX = 110, ZK = 0.61875;
  let painted = false;
  function paint() {
    if (painted) return true; if (!paintTex() || !Engine.addSprite) return false;
    const tex = (n, x, y) => { const c = Engine.textures[n][((y | 0) & 63) * N + ((x | 0) & 63)]; return [c & 255, (c >>> 8) & 255, (c >>> 16) & 255, c >>> 24]; };
    for (const isOpen of [false, true]) {
      const W = Math.round(HW * 2 / ZK * PX) + 4, H = Math.round(1.06 * PX), d = new Uint32Array(W * H), cell = ZK / PX;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dy = (x + 0.5 - W / 2) * cell, z = (H - 1 - y) / PX, a = Math.abs(dy), t = top(dy); let c = null, k = 1;
        const heap = isOpen ? 0.17 * Math.sqrt(Math.max(0, 1 - Math.pow((dy - 0.4) / 0.17, 2))) : 0.2 * Math.sqrt(Math.max(0, 1 - Math.pow(dy / 0.27, 2)));
        if (z < heap + (noise(x / 5, 2, 51) - 0.5) * 0.03 && heap > 0) { c = tex(T_.salt, x, y); k = 0.8 + z; }
        else if (z <= t) {
          if (z > t - 0.08 - noise(x / 4, 3, 52) * 0.05) { c = tex(T_.turf, x, y); k = 1.05; }
          else if (a < LINT.w && z > LEAF.h && z < LEAF.h + LINT.h) { c = tex(T_.slab, x, y); k = z > LEAF.h + LINT.h - 0.02 ? 1.15 : 0.95; }
          else if (a < LEAF.w && z <= LEAF.h) {
            const u = (dy + LEAF.w) / (2 * LEAF.w), v = 63 * (1 - z / LEAF.h);
            if (isOpen && u > 0.8) c = tex(T_.dark, 20, v); else { c = tex(T_.leaf, 63 * (isOpen ? u / 0.8 : u), v); k = z > LEAF.h - 0.05 || dy < -LEAF.w + 0.015 ? 0.5 : 0.85; }
          } else if (a < LEAF.w + JAMB && z <= LEAF.h) { c = tex(T_.slab, x + 20, y); k = dy < 0 ? 1.05 : 0.85; }
          else { c = tex(T_.cob, dy * 150 + 320, z * 92 + 9); k = 0.92 - a * 0.25; }
        }
        if (c) d[y * W + x] = pack(c[0] * k, c[1] * k, c[2] * k);
      }
      Engine.addSprite(PIC[isOpen ? 1 : 0], { w: W, h: H, data: d, hs: H / PX, cx: 0.5, dy: 0 });
    }
    return (painted = true);
  }
  // the same in the world's own mesh. Cells across, game units up; every face wound by its first corner's normal
  const BUILT = { map: null };
  function meshExt(m, ctx) {
    BUILT.map = null; const st = m && m.id === OAK ? stage() : 0; if (!st || !paintTex()) return 0;
    const { B, tex, MAT } = ctx, g0 = typeof m.groundAt === 'function' ? m.groundAt(FACE, AT.y) : 0, L = {}; for (const k in T_) L[k] = tex(T_[k]); let tris = 0;
    const V = (x, dy, z, u, v, l, n, side, mat) => B.vert(x, AT.y + dy, g0 + z, u, v, l, -1, mat === undefined ? MAT.other : mat, side || 1, n[0], n[1], n[2]);
    const Q = (p, uv, l, n, side, mat) => { const i = p.map((q, k) => V(q[0], q[1], q[2], uv[k][0], uv[k][1], l, n, side, mat)); B.quad(i[0], i[1], i[2], i[3]); tris += 2; };
    const W3 = [-1, 0, 0];
    // the front, in strips: cobble from the ground (or the lintel) up to the turf
    const cut = []; for (let k = 0; k <= 24; k++) cut.push(-HW + 2 * HW * k / 24); for (const a of [LEAF.w, LINT.w]) cut.push(-a, a); cut.sort((a, b) => a - b);
    for (let k = 0; k < cut.length - 1; k++) {
      const a = cut[k], b = cut[k + 1]; if (b - a < 1e-6) continue; const mid = Math.abs((a + b) / 2), lo = mid < LEAF.w ? LEAF.h : -0.04, ta = Math.max(lo, top(a)), tb = Math.max(lo, top(b));
      Q([[FACE, a, lo], [FACE, b, lo], [FACE, b, tb], [FACE, a, ta]], [[a * 2.3, -lo * 1.45], [b * 2.3, -lo * 1.45], [b * 2.3, -tb * 1.45], [a * 2.3, -ta * 1.45]], L.cob, W3, 1, MAT.wall);
    }
    // a block of dressed stone: its front, top or underside, and ends
    const block = (x0, x1, a, b, z0, z1, s) => {
      const flat = b - a > z1 - z0, uv = (y, z) => (flat ? [-z * 1.6 + s, y * 1.8] : [y * 3 + s, -z * 2]);                 // the grain runs along the stone
      Q([[x0, a, z0], [x0, b, z0], [x0, b, z1], [x0, a, z1]], [uv(a, z0), uv(b, z0), uv(b, z1), uv(a, z1)], L.slab, W3, 1, MAT.wall);
      for (const [z, n] of [[z1, 1], [z0, -1]]) Q([[x0, a, z], [x0, b, z], [x1, b, z], [x1, a, z]], [[a * 3, 0], [b * 3, 0], [b * 3, 0.3], [a * 3, 0.3]], L.slab, [0, 0, n], n > 0 ? 1 : 0.6, MAT.wall);
      for (const [y, n] of [[a, -1], [b, 1]]) Q([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [[0, -z0 * 2], [0.3, -z0 * 2], [0.3, -z1 * 2], [0, -z1 * 2]], L.slab, [0, n, 0], 0.85, MAT.wall);
    };
    block(FACE - 0.03, FACE + 0.12, -LEAF.w - JAMB, -LEAF.w, -0.04, LEAF.h, 0.1); block(FACE - 0.025, FACE + 0.12, LEAF.w, LEAF.w + JAMB, -0.04, LEAF.h, 0.6);
    block(FACE - 0.05, FACE + 0.12, -LINT.w, LINT.w - 0.02, LEAF.h, LEAF.h + LINT.h, 0.3); block(FACE - 0.13, FACE + 0.02, -LEAF.w - 0.04, LEAF.w + 0.05, -0.04, 0.035, 0.8);   // and the sill
    // behind it the dark, and the leaf: shut, or a hand open on the lamp below
    const back = FACE + 0.3; Q([[back, -LEAF.w, 0], [back, LEAF.w, 0], [back, LEAF.w, LEAF.h], [back, -LEAF.w, LEAF.h]], [[0, 0.98], [1, 0.98], [1, 0.02], [0, 0.02]], L.dark, W3, 1, MAT.glow);
    Q([[FACE + 0.1, LEAF.w, 0], [back, LEAF.w, 0], [back, LEAF.w, LEAF.h], [FACE + 0.1, LEAF.w, LEAF.h]], [[0, 0.98], [1, 0.98], [1, 0.02], [0, 0.02]], L.dark, [0, -1, 0], 1, MAT.glow);
    const th = st === 2 ? 0.42 : 0, x0 = FACE + 0.06, xe = x0 + Math.sin(th) * 2 * LEAF.w, ye = -LEAF.w + Math.cos(th) * 2 * LEAF.w, n = [-Math.cos(th), Math.sin(th), 0];
    Q([[x0, -LEAF.w, 0], [xe, ye, 0], [xe, ye, LEAF.h], [x0, -LEAF.w, LEAF.h]], [[0.01, 0.99], [0.99, 0.99], [0.99, 0.01], [0.01, 0.01]], L.leaf, n, 1, MAT.wall);
    if (st === 2) Q([[xe, ye, 0], [xe + 0.03, ye - 0.01, 0], [xe + 0.03, ye - 0.01, LEAF.h], [xe, ye, LEAF.h]], [[0.1, 0.99], [0.2, 0.99], [0.2, 0.01], [0.1, 0.01]], L.leaf, [Math.sin(th), Math.cos(th), 0], 0.7, MAT.wall);
    // the turf over it, back into the Hedge, hanging a little over the front
    const nu = 22, nd = 5, deep = 68.03 - FACE + 0.05, wob = (a, d) => (noise(a * 9 + 3, d * 5, 61) - 0.5) * 0.08, id = [], arc = [];
    // (it spreads as it goes back, so that its sides lie down into the grass)
    const pt = (i, j) => { const t = -1 + 2 * i / nu, d = j / nd, z = top(t * HW); return [FACE - 0.05 + deep * d, t * (HW + 0.04 + 0.2 * d * (0.4 + Math.abs(t))), (z < 0.03 ? -0.05 : z + 0.03 + wob(t, d)) * (1 - 0.1 * d)]; };
    for (let i = 0, l = 0; i <= nu; i++) { if (i) { const p = pt(i - 1, 0), q = pt(i, 0); l += Math.hypot(q[1] - p[1], (q[2] - p[2]) * ZK); } arc.push(l * 2.4); }   // (the turf is laid by length, not stretched down the sides)
    for (let j = 0; j <= nd; j++) for (let i = 0; i <= nu; i++) { const p = pt(i, j), a = pt(Math.max(0, i - 1), j), b = pt(Math.min(nu, i + 1), j), ny = -(b[2] - a[2]) * ZK, nz = b[1] - a[1], l = Math.hypot(ny, nz) || 1; id.push(V(p[0], p[1], p[2], p[0] * 2.4, arc[i], L.turf, [0, ny / l, nz / l], 0.82)); }
    for (let j = 0; j < nd; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i; B.quad(id[a], id[a + 1], id[a + nu + 2], id[a + nu + 1]); tris += 2; }
    for (let i = 0; i < nu; i++) { const a = pt(i, 0), b = pt(i + 1, 0), drop = (p, k) => Math.max(-0.05, p[2] - 0.05 - noise(k * 1.7, 5, 62) * 0.12); Q([[a[0], a[1], drop(a, i)], [b[0], b[1], drop(b, i + 1)], [b[0], b[1], b[2]], [a[0], a[1], a[2]]], [[arc[i], 0.2], [arc[i + 1], 0.2], [arc[i + 1], 0], [arc[i], 0]], L.turf, W3, 0.8); }
    // the salt: banked against the door, or shovelled to one side of it
    const heap = (cx, cy, rx, ry, h, seed) => { const R = 5, K = 12, ring = []; const p = (r, k) => { const f = r / R, q = k / K * 2 * PI, w = 1 + (h3(k % K, 3, seed) - 0.5) * 0.25, z = h * Math.pow(1 - f, 0.8) * (r ? 0.88 + 0.2 * h3(r, k % K, seed) : 0.95); return [cx + Math.cos(q) * rx * f * w, cy + Math.sin(q) * ry * f * w, r === R ? -0.02 : z, Math.cos(q) * 0.55, Math.sin(q) * 0.55]; };
      for (let r = 0; r <= R; r++) for (let k = 0; k <= K; k++) { const q = p(r, k); ring.push(V(q[0], q[1], q[2], q[0] * 3, q[1] * 3, L.salt, r ? [q[3], q[4], 0.75] : [0, 0, 1])); }
      for (let r = 0; r < R; r++) for (let k = 0; k < K; k++) { const a = r * (K + 1) + k; B.quad(ring[a], ring[a + K + 1], ring[a + K + 2], ring[a + 1]); tris += 2; } };
    if (st === 1) heap(FACE - 0.06, 0.01, 0.2, 0.27, 0.24, 71); else { heap(FACE - 0.13, 0.42, 0.15, 0.17, 0.2, 72); Q([[FACE - 0.42, -0.3, 0.006], [FACE - 0.42, 0.34, 0.006], [FACE - 0.02, 0.34, 0.006], [FACE - 0.02, -0.3, 0.006]], [[0, 0], [1, 0], [1, 1], [0, 1]], L.drift, [0, 0, 1], 11); }
    BUILT.map = m; return tris;
  }
  const meshHere = () => { try { return !!BUILT.map && BUILT.map === G.map; } catch (e) { return false; } };

  // ---------------------------------------------------------------- wiring
  function wire() {
    if (typeof R3D !== 'undefined' && R3D.extendMesh) R3D.extendMesh((m, ctx) => { try { return meshExt(m, ctx); } catch (e) { warnOnce('mesh', e); return 0; } });
    if (typeof SPRITES21 !== 'undefined' && SPRITES21 && typeof SPRITES21.frame === 'function') { const _f = SPRITES21.frame; SPRITES21.frame = function (ents, view) { if (ents && ents.length && meshHere()) ents = ents.filter((e) => !e || e.use !== 'door228'); return _f.call(this, ents, view); }; }
    if (typeof useDeco === 'function') { const _u = useDeco; useDeco = function (e) { if (e && e.use === 'door228') { press(); return undefined; } return _u.apply(this, arguments); }; }
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function () { const r = _l.apply(this, arguments); try { if (hasG()) { if (G.map !== onAir) still(); place(G.map); } } catch (e) { warnOnce('load', e); } return r; }; }
    if (typeof update === 'function') { const _u = update; update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('tick', e); } return r; }; }
    if (typeof talk === 'function') { const _t = talk; talk = function (e) { try { if (e && ORRIN.includes(e.id) && hasG()) subject(e.id); } catch (x) { warnOnce('subject', x); } return _t.apply(this, arguments); }; }
    if (typeof askTopic === 'function') { const _a = askTopic; askTopic = function (t) { const r = _a.apply(this, arguments); try { asked(t); } catch (x) { warnOnce('asked', x); } return r; }; }
    wireCoop();
  }
  if (typeof document !== 'undefined' && DOOR) try { wire(); } catch (e) { warnOnce('wire', e); }
  return { TX, TEXTS, AT, FRONT, BANK, VAULT, open, press, ready, ensure, humming, comesUp, upWords, place, meshExt, BUILT, meshHere };
})();
if (typeof window !== 'undefined') window.DOOR228 = DOOR228;
