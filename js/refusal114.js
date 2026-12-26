// ============================================================
//  refusal114 — Phase 114a: the dawn Refusal, heard and felt inside Null-Watch (4 Dec 2026)
//
//  The audit of 23 Nov, item 8: "The dawn Refusal, heard and felt from inside Null-Watch, with a rule that keeps glass
//  off the Watch at that hour." Design: story/Game Layer/Phase 114 - Redoubt Zero, the Edge and the dawn Refusal
//  (lore brief and design).md, section 1.
//
//  CANON (Book Three, Part One, ch. 3): "Toward the sixth hour, the grey of the sky over the Rift began, very faintly,
//  to lighten." (1115) Battery Six, "a round room of obsidian at the top of Tower Six, open to the east under its lead
//  hood", a crew of twelve, all of them talking (1119). The talk turns to a chant, the days of the week, over and over
//  (1125); the bellows groan; the cylinder hums, "every note at once" (1129); "Fire." (1139). "It was not a bang. It
//  was a roar." (1143) "It was a door held shut for one more day." (1149) Far below, something "turned over, the way a
//  sleeper turns over when a door bangs in the house. Turned. And settled." (1153) "Thirty seconds. A minute." (1163)
//  "The silence after was enormous, and full of talk ... onions probably." (1167 to 1171) Every dawn for six years
//  (Part Three, 1063). The sleeper is never shown and never named (the owner's ruling of 23 Nov: the wall feels it turn
//  over at the dawn Refusal).
//  NEVER IN HARVESTMONTH: "on the first dawn when Dawning glass stood on the wall above it, it had turned over and
//  reached. Forty-seven people had gone into the quiet" (Part One, 1856). That dawn is the book's, in Ashfall. So a
//  glassed traveller is never on the wall at the Refusal. Nobody at the Watch knows why yet, so the rule here is the
//  same for everyone [PROPOSED]: from half past the fifth hour until the Refusal is done, the wall is the crews'. A
//  trooper walks you down off the wall-walk, out of the sally-way, off the stage and the Edge; the stairs are shut.
//  You hear it and feel it from the streets of the Watch or from the Talking Halls. A glassed traveller feels the arm
//  lean east, "the way a compass needle swings toward iron" (1117), and go slack at the roar (1149); nothing reaches.
//  A bunk in the Halls lets you sleep until it [PROPOSED]: the watchers by the bunks talk to the sleepers (Phase 100).
//
//  Switch (Options, "The dawn Refusal", on): off is the game exactly as before. Flags (small ints, read safely):
//  p114r_day (the last day it was heard here, plus one), p114r_seen (bits: lines said once). Everything not in the
//  books is [PROPOSED]. Nothing is decided by chance; the roar's noise is a fixed sequence.
// ============================================================
'use strict';

const REFUSAL114 = (function () {
  const PI = Math.PI;
  const TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; if (typeof console !== 'undefined') console.warn('refusal114: ' + k, e); } };
  const TX = {
    // the wall is the crews'
    clear: S('A trooper takes you by the elbow, talking. "Refusal inside the half-hour. The wall is the crews\' till it\'s fired. Down you go, stranger, and keep talking on the way."'),
    clearShort: S('"Refusal. The wall is the crews\'. Down you go."'),
    chain: S('Two-Eleven has the chain up. "Not till it\'s fired. The wall is the crews\' at the Refusal. You\'ll hear it from down here. You\'ll hear it from anywhere. Rufus hears it from under the bed."'),
    shut: S('"Not till it\'s fired." The way out to the rock is the crews\' at the Refusal.'),
    // the chant and the hum
    chantHalls: S('The talk in the Halls changes. Nobody stops; everybody turns to the same words. Rootday, Hearthday, Massday, Stasisday. The whole hall says the days of the week together, like a crew hauling as one.'),
    chantTown: S('Up on the towers the talk turns to a chant, four miles of it: the days of the week, over and over, like a crew hauling as one. Somewhere above you a bellows the size of a cart begins to groan.'),
    chantShort: S('Rootday, Hearthday, Massday, Stasisday. The Watch says the days of the week together.'),
    hum: S('Through the obsidian, a hum: low, and building, and not a note. Every note at once.'),
    // fire
    fireHalls: S('Far off through the stone, a sergeant\'s voice: "Fire."'),
    fireTown: S('From the towers, over your head: "Fire."'),
    roarHalls: S('It is not a bang. The whole hall shakes. Dust comes down out of the vault, every lamp-flame lies down flat, and the Halls go on saying the days of the week into it.'),
    roarTown: S('It is not a bang. It is a roar: every sound in the world at once, poured out of forty brass mouths over the edge of the world and over your head. You cannot hear yourself say the days of the week. You say them anyway.'),
    roarShort: S('The Refusal. Forty batteries, every sound in the world at once, out over the edge of the world.'),
    turn: S('Under your boots, under the Watch, very far down, something turns over, the way a sleeper turns over when a door bangs in the house. And settles. Nobody near you says anything about it.'),
    turnShort: S('Somewhere far down, something turns over in its sleep. And settles.'),
    // the glass
    glassLean: S('Your arm leans east, very gently, the way a compass needle swings toward iron.'),
    glassSlack: S('At the roar the pull goes out of your arm all at once, like a line cut.'),
    // after
    after: S('Then it stops, and the silence after is enormous, and full of talk. "And that\'s the Refusal done, and that\'s another one, and what\'s for breakfast?" "Onions, probably." The talk comes back up off four miles of obsidian like steam off a horse.'),
    afterShort: S('"That\'s the Refusal done. Onions, probably."'),
    open: S('The wall is open again.'),
    // the bunk
    bunkTitle: S('A bunk, made up tight'),
    bunkBody: S('Sleep until the Refusal? Somebody will sit on the stool by the bunk and talk to your breathing.'),
    bunkSleep: S('Sleep until the Refusal'),
    bunkNot: S('Not now'),
    bunkLabel: S('A bunk, made up tight. Use it to sleep until the Refusal.'),
    bunkLate: S('The Refusal is coming. Nobody sleeps through it.'),
    wake: S('You wake. A trooper on the stool by the bunk is still talking, about the price of lamp-oil, to your breathing. It is nearly the sixth hour.'),
    // Options
    optLabel: S('The dawn Refusal '),
    optSmall: S('Null-Watch fires its batteries at every dawn, and the wall is cleared for it'),
    // captions
    capChant: S('[the days of the week, chanted]'),
    capRoar: S('[the batteries roar]'),
    capTurn: S('[something far below settles]'),
  };
  // the hours (of the game's clock: an hour is ninety seconds of play)
  const HOUR = { CLEAR: 5.5, CHANT: 5.8, FIRE: 6.0, TURN: 6.12, END: 6.42, OPEN: 6.5, WAKE: 5.72 };
  const SHAKE = 0.9, DIM = 0.42;

  // ---------------------------------------------------------------- the switch
  const KEY = 'octave.refusal114.v1';
  const cfg = { on: true };
  function loadCfg() { try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o && typeof o === 'object') cfg.on = o.on !== false; } catch (e) { /* defaults */ } }
  function saveCfg() { try { localStorage.setItem(KEY, JSON.stringify({ on: cfg.on })); } catch (e) { /* session only */ } }
  const on = () => cfg.on !== false;
  function setOn(v) { cfg.on = !!v; saveCfg(); if (!cfg.on) stopAll(); }

  // ---------------------------------------------------------------- flags, read safely
  const hasG = () => typeof G !== 'undefined' && G && G.flags;
  const f = () => G.flags;
  const fint = (k, max) => { const v = Number(f()[k]); return Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0; };
  const say = (t, cls, ms) => { try { msg(t, cls || '', ms || 6000); } catch (e) { /* quiet */ } };
  const seen = (bit) => !!(fint('p114r_seen', 0xffff) & bit);
  const mark = (bit) => { f().p114r_seen = fint('p114r_seen', 0xffff) | bit; };
  const longOnce = (bit, long, short, cls, ms) => { if (!seen(bit)) { mark(bit); say(long, cls, ms); } else if (short) say(short, cls, Math.min(ms || 6000, 5000)); };
  const word = (w) => { try { return (typeof STORY_I18N !== 'undefined' && STORY_I18N.translate && STORY_I18N.translate(w)) || w; } catch (e) { return w; } };
  function caption(text) {
    try {
      if (typeof ACCESS === 'undefined' || !ACCESS.settings || !ACCESS.settings.cap) return;
      const g = document.getElementById('game'); if (!g) return;
      let b = document.getElementById('ac-captions');
      if (!b) { b = document.createElement('div'); b.id = 'ac-captions'; b.setAttribute('role', 'log'); b.setAttribute('aria-live', 'polite'); b.setAttribute('aria-label', 'Sound captions'); g.appendChild(b); }
      const d = document.createElement('div'); d.textContent = word(text); b.appendChild(d);
      while (b.children.length > 4) b.removeChild(b.firstChild);
      setTimeout(() => { if (d.parentNode) d.remove(); }, 3200);
    } catch (e) { /* cosmetic */ }
  }
  const BIT = { CLEAR: 1, CHANT: 2, ROAR: 4, TURN: 8, GLASS: 16, AFTER: 32 };

  // ---------------------------------------------------------------- where: the Watch, and the places that are the crews' at the Refusal
  const R = () => (typeof RIFT100 !== 'undefined' ? RIFT100 : null);
  const OUTSIDE = {};   // mapId -> () => the portal back inside (other modules register their stretches of the rock)
  function addOutside(mapId, back) { if (mapId && typeof back === 'function') OUTSIDE[mapId] = back; }
  const hour = () => { const t = Number(G.tod); return Number.isFinite(t) ? (((t % 1) + 1) % 1) * 24 : 12; };
  const inWindow = (h) => h >= HOUR.CLEAR && h < HOUR.OPEN;
  const here = (id) => G.map && G.mapId === id && G.map.id === id;
  const atWatch = () => { const r = R(); return !!r && (here(r.MAP) || here(r.HALLS)); };
  // on the wall-walk, a stair or the wall's mass (RIFT100's own plan): kinds 3, 4, 5
  function onWallWalk(x, y) {
    const r = R(); if (!r || !here(r.MAP)) return false;
    const d = G.map._p100; if (!d || !d.kind) return false;
    const i = x | 0, j = y | 0; if (i < 0 || j < 0 || i >= r.W || j >= r.H) return false;
    const k = d.kind[j * r.W + i]; return k === 3 || k === 4 || k === 5;
  }
  // where a stranger is walked down to: the foot of the nearer stair
  function stairFoot(x, y) {
    const r = R(), deg = r.degOf(x, y), s = r.STAIRS;
    if (s && s[1] && Math.abs(deg - s[1].deg) < Math.abs(deg - s[0].deg)) { const p = r.pol(s[1].r0 - 1.6, s[1].deg); return { x: p[0], y: p[1], dir: PI + s[1].deg * PI / 180 }; }
    return { x: r.P.chain[0] - 1.6, y: r.P.chain[1], dir: PI };
  }

  // ---------------------------------------------------------------- sound (the shared audio context; nothing before the first gesture)
  const snd = { nodes: [], noiseBuf: null };
  function ctxOk() { return typeof Audio_ !== 'undefined' && Audio_.ctx && !Audio_.muted && Audio_.sfxBus; }
  function noise() {
    const ac = Audio_.ctx; if (snd.noiseBuf && snd.noiseBuf.sampleRate === ac.sampleRate) return snd.noiseBuf;
    const n = (ac.sampleRate * 2) | 0, b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0); let s = 852;
    for (let i = 0; i < n; i++) { s = (s * 1103515245 + 12345) & 0x7fffffff; d[i] = (s / 0x3fffffff) - 1; }
    snd.noiseBuf = b; return b;
  }
  function stopAll() { for (const n of snd.nodes) { try { n.stop && n.stop(); } catch (e) { /* stopped */ } try { n.disconnect(); } catch (e) { /* gone */ } } snd.nodes.length = 0; }
  // the bellows and the hum, building to the firing; then the roar, for its length; muffled through the Halls' stone
  function soundBuild(secs, indoors) {
    if (!ctxOk()) return;
    try {
      const ac = Audio_.ctx, t = ac.currentTime, out = Audio_.sfxBus, len = Math.max(1, secs);
      const src = ac.createBufferSource(); src.buffer = noise(); src.loop = true;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 180;
      const g = ac.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(indoors ? 0.05 : 0.08, t + len);
      const lfo = ac.createOscillator(), lg = ac.createGain(); lfo.frequency.value = 0.42; lg.gain.value = indoors ? 0.03 : 0.05; lfo.connect(lg); lg.connect(g.gain);
      src.connect(lp); lp.connect(g); g.connect(out); src.start(t); lfo.start(t); src.stop(t + len + 0.2); lfo.stop(t + len + 0.2);
      snd.nodes.push(src, lfo, lp, g, lg);
      // the hum: a cluster, "every note at once"
      for (const hz of [55, 61.7, 82.4, 98, 116.5, 146.8]) {
        const o = ac.createOscillator(), og = ac.createGain(); o.type = 'sawtooth'; o.frequency.value = hz;
        og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(indoors ? 0.006 : 0.01, t + len);
        const f2 = ac.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = indoors ? 300 : 700;
        o.connect(f2); f2.connect(og); og.connect(out); o.start(t); o.stop(t + len + 0.2); snd.nodes.push(o, og, f2);
      }
    } catch (e) { warnOnce('build sound', e); }
  }
  function soundRoar(secs, indoors) {
    if (!ctxOk()) return;
    try {
      const ac = Audio_.ctx, t = ac.currentTime, out = Audio_.sfxBus, len = Math.max(1, secs);
      const src = ac.createBufferSource(); src.buffer = noise(); src.loop = true;
      const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 90;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = indoors ? 650 : 5200;
      const g = ac.createGain(), top = indoors ? 0.32 : 0.5;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(top, t + 0.35); g.gain.setValueAtTime(top, t + Math.max(0.4, len - 2.5)); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      src.connect(hp); hp.connect(lp); lp.connect(g); g.connect(out); src.start(t); src.stop(t + len + 0.2);
      snd.nodes.push(src, hp, lp, g);
    } catch (e) { warnOnce('roar sound', e); }
  }
  function soundTurn() {
    if (!ctxOk()) return;
    try {
      const ac = Audio_.ctx, t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(34, t); o.frequency.exponentialRampToValueAtTime(22, t + 3.2);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 0.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.4);
      o.connect(g); g.connect(Audio_.sfxBus); o.start(t); o.stop(t + 3.6); snd.nodes.push(o, g);
    } catch (e) { warnOnce('turn sound', e); }
  }

  // ---------------------------------------------------------------- the morning, stage by stage
  // state for the morning being heard (not saved: the flag p114r_day keeps a morning from being heard twice)
  const st = { day: -1, map: null, chant: false, roar: false, turn: false, after: false, shake: 0, t: 0, shook: 0 };
  function resetMorning(day) { st.day = day; st.chant = st.roar = st.turn = st.after = false; }
  const doneToday = () => fint('p114r_day', 1e7) === (Math.floor(Number(G.day) || 0) + 1);
  function heard(h) {
    const r = R(), indoors = here(r.HALLS), day = Math.floor(Number(G.day) || 0);
    if (st.day !== day) resetMorning(day);
    // the sound is the place's: walk from the streets into the Halls and you hear the rest of it through stone
    if (st.map !== G.mapId) {
      st.map = G.mapId; stopAll();
      if (h >= HOUR.CHANT && h < HOUR.FIRE && st.chant) soundBuild((HOUR.FIRE - h) * 90, indoors);
      if (h >= HOUR.FIRE && h < HOUR.END && st.roar) soundRoar((HOUR.END - h) * 90, indoors);
    }
    const glassed = !!(G.player && G.player.glassed);
    if (h >= HOUR.CHANT && h < HOUR.FIRE && !st.chant) {
      st.chant = true;
      longOnce(BIT.CHANT, indoors ? TX.chantHalls : TX.chantTown, TX.chantShort, '', 9000); caption(TX.capChant);
      if (!seen(BIT.CHANT << 8)) { mark(BIT.CHANT << 8); setTimeout(() => { if (atWatch()) say(TX.hum, '', 6000); }, 3500); }
      if (glassed) say(TX.glassLean, 'warn', 7000);
      soundBuild((HOUR.FIRE - h) * 90, indoors);
    }
    if (h >= HOUR.FIRE && h < HOUR.END && !st.roar) {
      st.roar = true; st.chant = true; stopAll();
      say(indoors ? TX.fireHalls : TX.fireTown, 'voice', 3000);
      longOnce(BIT.ROAR, indoors ? TX.roarHalls : TX.roarTown, TX.roarShort, 'warn', 9000); caption(TX.capRoar);
      if (glassed) say(TX.glassSlack, 'warn', 7000);
      soundRoar((HOUR.END - h) * 90, indoors);
    }
    if (h >= HOUR.TURN && h < HOUR.END && !st.turn) {
      st.turn = true; longOnce(BIT.TURN, TX.turn, TX.turnShort, '', 8000); caption(TX.capTurn); soundTurn(); st.shook = 1.6;
    }
    if (h >= HOUR.END && !st.after && (st.roar || st.chant)) {
      st.after = true; longOnce(BIT.AFTER, TX.after, TX.afterShort, 'good', 9000);
      f().p114r_day = day + 1; stopAll();
    }
  }
  // the roar shakes what you stand on and lays the lamp-flames down (gently; none of it with Reduce motion or No flashes)
  function shakeAndDim(dt, h) {
    const c = typeof Engine !== 'undefined' && Engine.cam; if (!c) return;
    const roaring = h >= HOUR.FIRE && h < HOUR.END && atWatch() && !doneToday();
    const calm = typeof GFX !== 'undefined' && (GFX.reduceMotion || GFX.noFlash);
    st.t += dt; if (st.shook > 0) st.shook = Math.max(0, st.shook - dt);
    const want = roaring && !calm ? (SHAKE * (0.6 + 0.4 * Math.sin(st.t * 3.1)) * Math.sin(st.t * 37) + (st.shook > 0 ? 1.4 * Math.sin(st.t * 9) * st.shook : 0)) : 0;
    c.pitch = (c.pitch || 0) + (want - st.shake); st.shake = want;
    if (roaring && !calm && G.map && !G.map.outdoor && Engine.setFlicker) { try { Engine.setFlicker(1 - DIM * (0.55 + 0.45 * Math.abs(Math.sin(st.t * 7.3)))); } catch (e) { /* cosmetic */ } }
  }
  // the wall is the crews': walked down, or kept off
  // once you have been walked down, it is Two-Eleven at the chain who turns you back
  let clearT = 0, wasOff = false;
  function clearing(dt) {
    const r = R(), c = Engine.cam; if (!r || G.state !== 'play' || G.dead) return;
    clearT = Math.max(0, clearT - dt);
    if (here(r.MAP) && onWallWalk(c.x, c.y)) {
      const to = stairFoot(c.x, c.y); c.x = to.x; c.y = to.y; c.dir = to.dir; try { G.player.feet = G.map.groundAt(c.x, c.y); } catch (e) { /* level ground */ }
      try { r.talk(); } catch (e) { /* not on the wall */ }
      const atChain = Math.hypot(to.x - r.P.chain[0], to.y - r.P.chain[1]) < 3;
      if (!seen(BIT.CLEAR)) { mark(BIT.CLEAR); say(TX.clear, 'warn', 9000); } else if (clearT <= 0) say(atChain && wasOff ? TX.chain : TX.clearShort, 'warn', 6000);
      clearT = 4; return;
    }
    for (const id in OUTSIDE) if (here(id)) {
      let back = null; try { back = OUTSIDE[id](); } catch (e) { warnOnce('back ' + id, e); }
      if (!back || !G.maps[back.map]) return;
      if (!seen(BIT.CLEAR)) { mark(BIT.CLEAR); say(TX.clear, 'warn', 9000); } else say(TX.clearShort, 'warn', 6000);
      try { transfer({ map: back.map, x: back.x, y: back.y, dir: back.dir }); } catch (e) { warnOnce('clear ' + id, e); }
      return;
    }
  }
  function tick(dt) {
    if (!on() || !hasG() || !G.map || typeof Engine === 'undefined') return;
    const h = hour();
    if (inWindow(h)) { clearing(dt); wasOff = !onWallWalk(Engine.cam.x, Engine.cam.y) || wasOff; } else wasOff = false;
    if (atWatch() && h >= HOUR.CHANT && h < HOUR.END + 0.25 && !doneToday()) heard(h);
    shakeAndDim(dt, h);
  }

  // ---------------------------------------------------------------- the bunks in the Talking Halls
  function join(maps) {
    const r = R(); if (!r || !maps) return;
    const m = maps[r.HALLS]; if (!m || !Array.isArray(m.entities)) return;
    for (const e of m.entities) if (e && e.sprite === 'p100_bunk' && e.label === r.TX.bunk && !e.use) { e.use = 'p114r_bunk'; e._p114r = 1; }
  }
  function syncBunks() { try { const r = R(), m = r && G.maps && G.maps[r.HALLS]; if (!m) return; for (const e of m.entities) if (e && e._p114r) e.label = on() ? TX.bunkLabel : r.TX.bunk; } catch (e) { warnOnce('bunks', e); } }
  function sleep() {
    const h = hour(); let hrs = HOUR.WAKE - h; if (hrs <= 0.02) hrs += 24;
    try { if (typeof passHours === 'function') passHours(hrs); else { G.tod += hrs / 24; while (G.tod >= 1) { G.tod -= 1; G.day++; } } } catch (e) { warnOnce('sleep', e); }
    try { G.player.hp = G.player.hpMax; } catch (e) { /* no player */ }
    resetMorning(Math.floor(Number(G.day) || 0)); say(TX.wake, 'good', 9000);
  }
  function useOwn(e) {
    if (!e || e.use !== 'p114r_bunk') return false;
    if (!on()) { say(R().TX.bunk, '', 3000); return true; }
    const h = hour();
    if (h >= HOUR.CLEAR && h < HOUR.END) { say(TX.bunkLate, '', 5000); return true; }
    try { showEvent(TX.bunkTitle, TX.bunkBody, [{ t: TX.bunkSleep, f: sleep }, { t: TX.bunkNot, f: null }]); } catch (err) { sleep(); }
    return true;
  }

  // ---------------------------------------------------------------- wiring
  function wire() {
    loadCfg();
    try {
      // the stage and the sally-way (Phase 113): back through the cart gate into its yard, on the Watch's side
      if (typeof TIP113 !== 'undefined') {
        const back = () => ({ map: TIP113.MAP, x: TIP113.P.gateFront[0], y: TIP113.P.gateFront[1], dir: (TIP113.P.gateDir || 0) + PI });
        addOutside(TIP113.SALLY, back); addOutside(TIP113.TIP, back);
      }
    } catch (e) { warnOnce('tip', e); }
    if (typeof buildAllMaps === 'function') { const _b = buildAllMaps; buildAllMaps = function () { const maps = _b.apply(this, arguments); try { join(maps); } catch (e) { warnOnce('build', e); } return maps; }; }
    if (typeof useDeco === 'function') { const _ud = useDeco; useDeco = function (e) { try { if (useOwn(e)) return undefined; } catch (err) { warnOnce('use', err); } return _ud.apply(this, arguments); }; }
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function () { const r = _l.apply(this, arguments); try { stopAll(); st.map = null; if (Engine && Engine.cam && st.shake) { Engine.cam.pitch = (Engine.cam.pitch || 0) - st.shake; st.shake = 0; } syncBunks(); } catch (e) { warnOnce('load', e); } return r; }; }
    if (typeof update === 'function') { const _u = update; update = function (dt) { const r = _u.apply(this, arguments); try { tick(Number(dt) || 0); } catch (e) { warnOnce('tick', e); } return r; }; }
    // the way out onto the rock (a portal to a stretch the crews hold) is shut in the half-hour
    if (typeof transfer === 'function') { const _t = transfer; transfer = function (portal) {
      try { if (on() && portal && OUTSIDE[portal.map] && hasG() && inWindow(hour()) && !(G.mapId in OUTSIDE)) { say(TX.shut, 'warn', 5000); return undefined; } } catch (e) { warnOnce('shut', e); }
      return _t.apply(this, arguments); }; }
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById('p114-refusal')) {
            const label = document.createElement('span'); label.className = 'gfx-label'; label.appendChild(document.createTextNode(TX.optLabel));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optSmall; label.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'p114-refusal'; b.type = 'button'; b.setAttribute('aria-label', TX.optLabel.trim());
            const s = () => { b.textContent = on() ? 'On' : 'Off'; b.setAttribute('aria-pressed', on() ? 'true' : 'false'); };
            b.onclick = () => { setOn(!on()); syncBunks(); s(); }; s(); grid.appendChild(label); grid.appendChild(b);
          }
        } catch (e) { /* the menu still opens without the row */ }
        return r;
      };
    }
  }
  if (typeof window !== 'undefined') wire();

  return { TX, TEXTS, HOUR, BIT, on, setOn, addOutside, outside: () => Object.keys(OUTSIDE), tick, join, useOwn, sleep, onWallWalk, stairFoot, hour, inWindow, doneToday, syncBunks,
    state: () => Object.assign({}, st), reset: () => { resetMorning(-1); st.map = null; st.shake = 0; st.shook = 0; wasOff = false; clearT = 0; stopAll(); } };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = REFUSAL114;
if (typeof window !== 'undefined') window.REFUSAL114 = REFUSAL114;
