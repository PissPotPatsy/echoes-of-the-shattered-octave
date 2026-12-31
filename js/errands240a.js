// ============================================================
//  errands240a — Phase 240 (30 Dec 2026): errands in the far places. The kit they all stand on (ERRANDS240), and the
//  errands of the Umbral Tiers and the Anchorage. (errands240b: the White Mile, the Pilgrim Chain, the Vigil, the school
//  and the black square. errands240c: Null-Watch, Redoubt Zero, the Edge. roam240: why you may wander.)
//
//  Design: /story/Game Layer/Phase 240 - Errands in the far places (record).md. Every errand could only happen where it is, no two
//  ask the same thing of your hands, most end in a choice, and somebody remembers it. Harvestmonth 419: nothing the books do later is
//  done, met or hinted. Everything not quoted is [PROPOSED].
//
//  AN ERRAND: { id, maps, giver, sketch, jAsk, jEnd: [one line for each choice], talk: { npcId: () => null | { text, choices } },
//    dress(K, map), use: { name: (entity) => ... }, tick(dt), reset() }
//  FLAGS: e240_<id> 0 not asked, 1 asked, 2 to 8 its own steps, 9 done; e240c_<id> the choice (1, 2, 3). Small whole numbers, read
//  through a clamp; every word shown comes from the tables here, never from a save.
//  Its people and props are put on the map after everything else and marked transient, so no save changes its shape; they are put on
//  again at every door and at every change of step. What was half done when you left, died or loaded goes back to its last step.
//  No chance is drawn anywhere: every sway is a sine of the errand's own clock, and the clock stops when the game does.
//  CO-OP: people and props are entities, so the guest is sent them; the one status line goes by SYNC19.extend('e240').
// ============================================================
'use strict';

const ERRANDS240 = (function () {
  const PI = Math.PI, TEXTS = [], S = (t) => { TEXTS.push(t); return t; };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; if (typeof console !== 'undefined') console.warn('errands240: ' + k, e); } };
  const LIST = [], BY = {}, PEOPLE = {};
  const TX = { log: S('Your logbook has it.'), refuse: S('Not now.'), taken: S('You say you will.') };

  // ---------------------------------------------------------------- state
  const f = () => G.flags;
  const fint = (k, max) => { const v = Number(f()[k]); return Number.isFinite(v) ? Math.max(0, Math.min(max, Math.floor(v))) : 0; };
  const step = (id) => fint('e240_' + id, 9), choice = (id) => fint('e240c_' + id, 3), done = (id) => step(id) === 9;
  const say = (t, cls, ms) => { try { msg(t, cls || '', ms || 6000); } catch (e) { /* quiet */ } };
  const fmt = (s, ...a) => String(s).replace(/\{(\d)\}/g, (_, i) => String(a[+i]));
  const here = (id) => typeof G !== 'undefined' && !!G.map && G.mapId === id;
  const cam = () => Engine.cam;
  const dist = (x, y) => Math.hypot(cam().x - x, cam().y - y);
  const guest = () => { try { return typeof SYNC19 !== 'undefined' && !!SYNC19.isGuest && SYNC19.isGuest(); } catch (e) { return false; } };
  const sfx = (k, ...a) => { try { Audio_.sfx[k](...a); } catch (e) { /* no sound */ } };
  const noise = (n) => { try { addNoise(n); } catch (e) { /* no gauge */ } };
  function hurt(n, why) { const p = G.player; p.hp -= n; G.hurtT = 0.12; if (p.hp <= 0) { p.hp = 0; try { die(why); } catch (e) { /* no death */ } } }
  function push(x, y) { const c = cam(); try { playerMove(c, x - c.x, y - c.y); } catch (e) { /* stays */ } }
  const night = () => { const t = ((Number(G.tod) % 1) + 1) % 1; return t < 0.25 || t >= 0.77; };

  function set(id, n) { f()['e240_' + id] = n; redress(); }
  function accept(id) { const E = BY[id]; if (!E || step(id)) return; set(id, 1); try { journal('side', E.jAsk); } catch (e) { warnOnce('journal', e); } }
  function finish(id, c) {
    const E = BY[id]; if (!E || done(id)) return;
    f()['e240c_' + id] = Math.max(1, Math.min(3, c | 0)); set(id, 9); hud('');
    try { journal('side', E.jEnd[c - 1] || E.jEnd[0]); } catch (e) { warnOnce('journal', e); }
    try { questXp(E.xp || 140); } catch (e) { /* none */ }
  }

  // ---------------------------------------------------------------- people and props
  // what a prop of ours is drawn with where its place in the world is not enough (the guest reads it here too: only the name is sent)
  const LOOK = {};
  function prop(sprite, x, y, o) {
    const L = LOOK[sprite] || {};
    const e = Object.assign({ kind: 'deco', sprite, x, y, scale: 1, solid: false, radius: 0.25, _h: true, transient: true }, L, o || {}, { _e240: (o && o.key) || sprite });
    G.ents.push(e); return e;
  }
  function person(id, x, y, facing, o) {
    const N = NPCS[id]; if (!N) return null;
    const e = Object.assign({ kind: 'npc', id, sprite: N.sprite, x, y, facing: facing || 0, scale: 1, solid: true, radius: 0.28, _h: true, transient: true, homeX: x, homeY: y, wanderT: 0, dir: facing || 0 }, o || {}, { _e240: (o && o.key) || id });
    G.ents.push(e); return e;
  }
  const ent = (key) => (G.ents || []).find((e) => e && e._e240 === key);
  const drop = (test) => { for (let i = G.ents.length - 1; i >= 0; i--) { const e = G.ents[i]; if (e && e._e240 && test(e)) G.ents.splice(i, 1); } };
  // somebody of ours goes on foot toward a place; true when there (nobody is pushed through a wall: the ways are laid clear)
  function go(e, x, y, v, dt) {
    const dx = x - e.x, dy = y - e.y, d = Math.hypot(dx, dy); if (d < 0.06) { e.moving = false; return true; }
    const s = Math.min(d, v * dt); e.x += dx / d * s; e.y += dy / d * s; e.facing = e.dir = Math.atan2(dy, dx); e.homeX = e.x; e.homeY = e.y; e.moving = true; return false;
  }
  function redress() {
    if (typeof G === 'undefined' || !G.map || !G.ents || guest()) return;
    drop(() => true);
    for (const E of LIST) if (E.maps.includes(G.mapId) && E.dress) { try { E.dress(G.mapId); } catch (e) { warnOnce('dress ' + E.id, e); } }
    marks();
  }
  // the pale-blue disc on whoever still wants something of you
  const OURS = new Set();
  function marks() {
    if (typeof LOGMAP === 'undefined' || !LOGMAP || !Array.isArray(LOGMAP.QUEST_GIVERS)) return;
    const Q = LOGMAP.QUEST_GIVERS, want = new Set(); for (const E of LIST) if (!done(E.id)) want.add(E.giver);
    for (const E of LIST) { const i = Q.indexOf(E.giver); if (want.has(E.giver)) { if (i < 0) { Q.push(E.giver); OURS.add(E.giver); } } else if (i >= 0 && OURS.has(E.giver)) { Q.splice(i, 1); OURS.delete(E.giver); } }
  }
  // something that comes a little later, by the game's own clock; forgotten at a door, at a death and at a load
  let LATER = [];
  const after = (sec, fn) => { LATER.push({ t: sec, fn }); };
  function resetAll() { LATER = []; for (const E of LIST) if (E.reset) { try { E.reset(); } catch (e) { warnOnce('reset ' + E.id, e); } } hud(''); }

  // ---------------------------------------------------------------- one line of status (and a bar), on both travellers' screens
  let hudT = 0, hudText = '', hudFrac = null, hudEl = null;
  function hud(text, frac) { hudText = text || ''; hudFrac = Number.isFinite(frac) ? Math.max(0, Math.min(1, frac)) : null; hudT = text ? 0.5 : 0; drawHud(); }
  function drawHud() {
    if (typeof document === 'undefined') return;
    if (!hudText) { if (hudEl) hudEl.classList.add('hidden'); return; }
    if (!hudEl) {
      const game = document.getElementById('game'); if (!game) return;
      const st = document.createElement('style'); st.id = 'e240-style';
      st.textContent = '#e240-hud{position:absolute;left:50%;bottom:21cqh;transform:translateX(-50%);max-width:72cqw;background:rgba(14,13,16,.86);border:1px solid #6a5a3c;color:#e4dcc6;font:1.5cqw/1.3 "Alegreya SC",serif;padding:.5cqw 1.1cqw;z-index:6;pointer-events:none;text-align:center}#e240-hud.hidden{display:none}#e240-hud i{display:block;height:.5cqw;margin-top:.4cqw;background:#2a261e;border:1px solid #6a5a3c}#e240-hud i b{display:block;height:100%;background:#c9a860}@media (max-width:900px){#e240-hud{font-size:2.3cqw}}';
      document.head.appendChild(st); hudEl = document.createElement('div'); hudEl.id = 'e240-hud'; hudEl.setAttribute('role', 'status'); hudEl.setAttribute('aria-live', 'off');
      hudEl.appendChild(document.createElement('span')); const i = document.createElement('i'); i.appendChild(document.createElement('b')); hudEl.appendChild(i); game.appendChild(hudEl);
    }
    hudEl.classList.remove('hidden'); const s = hudEl.firstChild, bar = hudEl.lastChild; if (s.textContent !== hudText) s.textContent = hudText;
    bar.style.display = hudFrac == null ? 'none' : 'block'; if (hudFrac != null) bar.firstChild.style.width = Math.round(hudFrac * 100) + '%';
  }

  // ---------------------------------------------------------------- talk
  // a choice may be answered with more choices: they stay open
  function ask(text, choices) { DLG.choices = choices.map((c) => ({ t: c[0], f: c[1] })); DLG.choices._e240 = true; return text; }
  function talkOf(id) { for (const E of LIST) { const t = E.talk && E.talk[id]; if (!t) continue; let r = null; try { r = t(); } catch (e) { warnOnce('talk ' + E.id, e); } if (r) return { text: r.text, choices: r.choices ? r.choices.map((c) => ({ t: c[0], f: c[1] })) : null }; } return null; }
  // the usual asking: yes takes it on, no leaves it for another time
  function offer(id, text, yes, no, onYes) { return { text, choices: [[yes, () => { accept(id); return onYes ? onYes() : null; }], [no, () => null]] }; }

  function errand(E) {
    LIST.push(E); BY[E.id] = E;
    if (E.people && typeof NPCS !== 'undefined') for (const id in E.people) if (!NPCS[id]) NPCS[id] = Object.assign({ tier: 'low', portrait: 'townsman', topics: {} }, E.people[id]);
    if (E.sketch && typeof LOGMAP !== 'undefined' && Array.isArray(LOGMAP.PATTERNS)) LOGMAP.PATTERNS.unshift([E.sketch[0], E.sketch[1]]);
    return E;
  }
  const greet = (a, b, c) => ({ polite: a, normal: b || a, blunt: c || b || a });

  // ---------------------------------------------------------------- pictures (code only, fixed patterns)
  const h2 = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const ART = [];
  function art() {
    if (typeof Engine === 'undefined' || !Engine.addSprite || typeof document === 'undefined') return;
    const px = (x, c, i, j, w, h) => { x.fillStyle = c; x.fillRect(i, j, w || 1, h || 1); };
    const add = (name, w, h, hs, fn) => { if (Engine.sprites[name]) return; const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); fn(x, px, w, h); Engine.addSprite(name, { w, h, hs, cx: 0.5, dy: 0, data: new Uint32Array(x.getImageData(0, 0, w, h).data.buffer.slice(0)) }); };
    const alias = (name, of) => { const s = Engine.sprites[of]; if (s && !Engine.sprites[name]) Engine.addSprite(name, Object.assign({}, s)); };
    for (const fn of ART) { try { fn(add, alias, px, h2); } catch (e) { warnOnce('art', e); } }
  }

  // ---------------------------------------------------------------- the clock, and the seams
  let deadWas = false;
  function tick(dt) {
    if (typeof G === 'undefined' || !G.map) return;
    if (guest()) { looks(); if (hudT > 0) { hudT -= dt; if (hudT <= 0) hud(''); } return; }
    if (G.dead) { if (!deadWas) { deadWas = true; resetAll(); } return; } deadWas = false;
    if (G.state !== 'play' || !G.player) return;
    if (hudT > 0) { hudT -= dt; if (hudT <= 0) hud(''); }
    if (LATER.length) { for (const l of LATER) l.t -= dt; const due = LATER.filter((l) => l.t <= 0); LATER = LATER.filter((l) => l.t > 0); for (const l of due) { if (G.state !== 'play') { l.t = 0.1; LATER.push(l); } else { try { l.fn(); } catch (e) { warnOnce('after', e); } } } }
    for (const E of LIST) if (E.tick && E.maps.includes(G.mapId)) { try { E.tick(dt); } catch (e) { warnOnce('tick ' + E.id, e); } }
  }
  // on the guest's side: a prop of ours comes with its name and its place only
  function looks() { for (const e of G.ents) if (e && e.kind === 'deco' && !e._e240l && LOOK[e.sprite]) { Object.assign(e, LOOK[e.sprite]); e._e240l = true; } }
  function useOwn(e) {
    if (!e || typeof e.use !== 'string' || !/^e240_/.test(e.use)) return false;
    const [, id, name] = e.use.split('_'); const E = BY[id]; if (E && E.use && E.use[name]) E.use[name](e); return true;
  }
  // an errand may have its own answer for something that is not its own: one of the Bleached, a shutter; or somebody of its own, answered without a word
  function anyOf(k, e) { if (!e || guest()) return false; for (const E of LIST) if (E[k] && E.maps.includes(G.mapId) && E[k](e)) return true; return false; }
  function wire() {
    (typeof LATEART !== 'undefined' ? LATEART.later('errands240', art) : art());
    if (typeof loadMap === 'function') { const _l = loadMap; loadMap = function () { const r = _l.apply(this, arguments); try { resetAll(); redress(); } catch (e) { warnOnce('load', e); } return r; }; }
    if (typeof useDeco === 'function') { const _u = useDeco; useDeco = function (e) { try { if (useOwn(e) || anyOf('any', e)) return undefined; } catch (err) { warnOnce('use', err); } return _u.apply(this, arguments); }; }
    if (typeof update === 'function') { const _t = update; update = function (dt) { const r = _t.apply(this, arguments); try { tick(Number(dt) || 0); } catch (e) { warnOnce('tick', e); } return r; }; }
    if (typeof talk === 'function') { const _k = talk; talk = function (e) {
      const n = e && NPCS[e.id]; let r = null; try { if (!guest() && n && anyOf('anyTalk', e)) return undefined; if (n && !guest()) r = talkOf(e.id); } catch (err) { warnOnce('talk', err); }
      if (!r) return _k.apply(this, arguments);
      const q = n.quest; n.quest = () => r; try { return _k.apply(this, arguments); } finally { if (q) n.quest = q; else delete n.quest; } }; }
    if (typeof renderDialogue === 'function') { const _r = renderDialogue; renderDialogue = function (mode) { return _r.call(this, !mode && DLG.choices && DLG.choices._e240 ? 'choice' : mode); }; }
    if (typeof SYNC19 !== 'undefined' && SYNC19.extend) SYNC19.extend('e240', { host: () => (hudText ? { t: hudText.slice(0, 160), f: hudFrac == null ? -1 : Math.round(hudFrac * 100) } : undefined), guest: (d) => { if (d && typeof d.t === 'string') hud(d.t.slice(0, 160), d.f >= 0 ? d.f / 100 : undefined); } });
  }

  return { S, TEXTS, TX, LIST, BY, PEOPLE, LOOK, ART, PI, f, fint, step, choice, done, say, fmt, here, cam, dist, sfx, noise, hurt, push, night, set, accept, finish, prop, person, ent, drop, go, redress, resetAll, after, hud, ask, offer, errand, greet, h2, wire, tick, art, guest, talkOf, useOwn, anyOf, state: () => ({ text: hudText, frac: hudFrac }), warnOnce };
})();
if (typeof window !== 'undefined') window.ERRANDS240 = ERRANDS240;

// ================================================================ the Umbral Tiers
(function () {
  const K = ERRANDS240, { S, PI, say, fmt, ent, hud, sfx } = K, T = 'p92_tiers';
  const U = { tier: 'low', portrait: 'townswoman' };

  K.LOOK.e240_cord = { yOff: -0.62 }; K.LOOK.e240_beam = { glow: 0.5, lightCol: [250, 246, 232] };
  K.LOOK.e240_cradle = { yOff: -58.2, scale: 2.3 }; K.LOOK.e240_freighter = { yOff: -58.6, scale: 4.6 };
  K.ART.push((add, alias, px, h2) => {
    add('e240_cord', 8, 8, 0.05, (x) => { px(x, '#b8a888', 1, 2, 6, 3); px(x, '#6a5c44', 1, 5, 6, 1); });
    add('e240_post', 12, 64, 1.0, (x) => { px(x, '#2a2018', 3, 2, 6, 62); px(x, '#4a3a2a', 3, 2, 2, 62); px(x, '#8a7a5c', 2, 22, 8, 4); });
    add('e240_beam', 48, 192, 2.6, (x, _p, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = 1 - Math.abs(i - w / 2) / (w / 2); if (h2(i, j) < e * 0.42) px(x, 'rgba(255,253,242,' + (0.25 + e * 0.5).toFixed(2) + ')', i, j); } });
    add('e240_butt', 40, 44, 0.62, (x) => { for (let i = 4; i < 36; i += 4) px(x, i % 8 ? '#2e2620' : '#3a3028', i, 6, 4, 36); for (const j of [10, 24, 38]) { px(x, '#4e545a', 3, j, 34, 2); } px(x, '#141a22', 5, 5, 30, 4); px(x, '#5a6a7a', 9, 6, 12, 1); });
    add('e240_polerest', 14, 128, 1.9, (x) => { px(x, '#3a2c1e', 6, 14, 3, 114); px(x, '#5c4a34', 6, 14, 1, 114); px(x, '#70767c', 5, 2, 5, 12); px(x, '#70767c', 9, 2, 4, 3); px(x, '#a0a6ac', 12, 3, 1, 6); });
    alias('e240_cradle', 'p92_cradle'); alias('e240_freighter', 'p92_freighter');
  });

  // ---------------------------------------------------------------- 1. a hammock on the sixth
  // CANON (Book Two, Part Two): "She's on the sixth. She mends hammocks. She can't abide a noise." (659); "a little square woman called Thirza
  // Marsh with a hammock across her knees and her mouth full of thread" (2921). "Is he eating?" is Vane's to hear, a month on; and nobody
  // here tells her where her son is, or that he has lost the dawns (Series Bible 941: "He does not know that they are gone, and neither does she").
  {
    const L = {
      name: S('Thirza Marsh, hammock-mender on the sixth'),
      hi: S('She is a little square woman with a hammock across her knees and her mouth full of thread. She looks at your feet until they stop making a noise. Then she takes the thread out. "Can you hold a line?"'),
      hiB: S('"Not in that voice. There\'s a row asleep under these boards." She waits. "Can you hold a line?"'),
      yes: S('Take the end of the line.'), no: S('Not now.'),
      how: S('"That\'s the whole of it, holding. The city goes one way and you go the other. Slack, and I\'m sewing a bag. Tight, and I\'m sewing nothing, because it\'s gone out of my hand. Three seams." She puts the thread back.'),
      again: S('"You let go. People do. Take it up again when you\'ve got your feet."'), take: S('Take it up again.'),
      hSlack: S('Slack. Step back. Seam {0} of three.'), hTight: S('Too tight. Step in. Seam {0} of three.'), hGood: S('It holds. Seam {0} of three.'),
      lost: S('The line runs out through your fingers. Thirza Marsh says nothing, round the thread, in a way that carries.'),
      seam: S('She bites the thread and turns the hem.'), last: S('She bites the thread for the last time, and pulls on the seam with both fists as though it owed her money.'),
      after: S('"That\'ll bear a man and two children, and it has to." She looks at you properly for the first time. She has a long face that seems to have been meant for somebody taller. "You\'ve the Reach on your boots. I\'ve a boy went to the Reach. In the Office. He writes on the first of the month, and it\'s past the first." She has begun folding the hammock, very small. "I took him up the Pilgrims\' Stair of a morning, when he was so high, to hear the choir. He\'d stand there with his mouth open. I used to put a bit of bread in it."'),
      a1: S('He is well.'), a2: S('He told a friend of mine about the stair.'), a3: S('Say nothing.'),
      r1: S('"That\'s three words," says Thirza Marsh, "and you picked them up one at a time." She goes on folding. After a while she says, "Well. It\'s the right three."'),
      r2: S('The thread goes slack in her fingers. "Did he," she says. She finds the end again, and looks at it. "He never said a thing to me about it. I thought it was the bread he came for."'),
      r3: S('She folds it once more, though there is no more fold in it. "No," she says. "Well. You\'d have said, if it was bad. People can\'t wait to."'),
      gift: S('She slings the hammock from two hooks and leans on it. "It\'s a week before they come for it. If you\'re ever on the sixth and can\'t stand up, don\'t."'),
      d1: S('"Well, he was well," says Thirza Marsh. "You said. I\'ve not had it wear out yet." She moves her feet to let you by.'),
      d2: S('"I\'ve been thinking about that bread," says Thirza Marsh. "It was only the heel. I\'d have cut him a better bit."'),
      d3: S('"You don\'t say much," says Thirza Marsh, round the thread. "I like that in a person. I don\'t like it in a letter."'),
      rest: S('A hammock, slung for you over two thousand feet of nothing. Lie down in it'),
      rested: S('You lie down. The row breathes on either side of you, and the city swings, and for the length of a sleep you weigh what everybody else weighs.'),
      restedNo: S('You have had your sleep today. Somebody else is in the row beside you with a foot out of the blanket.'),
      post: S('A post at the edge of the walkway, worn in a ring where a line has been made fast to it for years.'),
      tob: S('Tobiah Marsh gets up when he sees you. "You were on the sixth," he says. "Somebody said. Was there a shutter?" You say that there was. "And did it bang?" You say that it did not; you were careful. He is so pleased that he has to look at something else. "She\'d have liked that," he says.'),
      tob1: S('"What did you tell her?" You tell him: three words. He counts them over. "I\'d have said four," says Tobiah, "and she\'d have wanted to know what the fourth was for."'),
    };
    const POST = [77.6, 64.4], SEAT = [77.5, 65.3], HAM = [83.4, 63.8]; let on = false, t = 0, prog = 0, seam = 0;
    const E = K.errand({
      id: 'thirza', maps: [T, 'deepwoods'], giver: 'e240_thirza', sketch: ['reed', /hammock|thirza marsh/],
      people: { e240_thirza: Object.assign({}, U, { name: L.name, sprite: 'p92_folk_b', greet: K.greet(L.hi, L.hi, L.hiB) }) },
      jAsk: S('Thirza Marsh mends hammocks on the sixth tier of Sol-Luminary. The city sways and the thread does not like it. I am to hold her line.'),
      jEnd: [S('Thirza Marsh has her three seams. She has a son in the Office who has not written. I told her that he is well. It is true, and she knew how much it left out.'),
        S('Thirza Marsh has her three seams. She used to take her boy up the Pilgrims\' Stair to hear the choir. I told her that he had spoken of it. I did not say when.'),
        S('Thirza Marsh has her three seams. She has a son in the Office who has not written. I had something to say to her, and I folded a hammock instead.')],
      reset() { on = false; prog = 0; seam = 0; },
      dress(m) { if (m !== T) return; K.person('e240_thirza', SEAT[0], SEAT[1], 0); K.prop('e240_post', POST[0], POST[1], { label: L.post }); if (K.done('thirza')) K.prop('p149_hammock1', HAM[0], HAM[1], { label: L.rest, use: 'e240_thirza_rest', radius: 0.5, yOff: -0.2 }); },
      talk: {
        e240_thirza() {
          const s = K.step('thirza');
          if (s === 0) return K.offer('thirza', DLG.tone === 'blunt' ? L.hiB : L.hi, L.yes, L.no, () => { begin(); return L.how; });
          if (s === 1) return on ? null : { text: L.again, choices: [[L.take, () => { begin(); return L.how; }], [L.no, () => null]] };
          if (s === 2) return { text: L.after, choices: [[L.a1, () => end(1, L.r1)], [L.a2, () => end(2, L.r2)], [L.a3, () => end(3, L.r3)]] };
          return { text: [L.d1, L.d2, L.d3][K.choice('thirza') - 1] || L.d1 };
        },
        tobiah_dw() { if (!K.done('thirza') || K.fint('e240_tob', 1)) return null; K.f().e240_tob = 1; return { text: L.tob + (K.choice('thirza') === 1 ? '<br><br>' + L.tob1 : '') }; },
      },
      use: { rest() { const d = Math.max(1, G.day | 0); if (K.fint('e240_slept', 99999) === d) { say(L.restedNo, '', 6000); return; } K.f().e240_slept = d; const p = G.player; p.hp = p.hpMax; if (Number.isFinite(p.voiceMax)) p.voice = p.voiceMax; say(L.rested, 'good', 9000); } },
      tick(dt) {
        if (!on || K.step('thirza') !== 1 || G.mapId !== T) return;
        t += dt; const c = K.cam(), d = Math.hypot(c.x - POST[0], c.y - POST[1]), want = 3.3 + 0.55 * Math.sin(t * 0.55) + 0.22 * Math.sin(t * 0.31 + 1), off = d - want;
        if (d > 6.4) { on = false; K.drop((e) => e._e240 === 'cord'); say(L.lost, 'warn', 7000); hud(''); return; }
        const good = Math.abs(off) < 0.6; if (good) prog += dt / 9;
        hud(fmt(good ? L.hGood : off < 0 ? L.hSlack : L.hTight, seam + 1), prog);
        // the line itself: it hangs when it is slack
        const sag = Math.max(0, Math.min(0.5, -off * 0.45)); let k = 0;
        for (const e of G.ents) if (e && e._e240 === 'cord') { const u = (++k) / 9; e.x = POST[0] + (c.x - POST[0]) * u * 0.92; e.y = POST[1] + (c.y - POST[1]) * u * 0.92; e.yOff = -(0.66 - sag * 4 * u * (1 - u)); }
        if (prog >= 1) { prog = 0; seam++; sfx('pickup'); if (seam >= 3) { on = false; say(L.last, 'good', 7000); K.set('thirza', 2); } else say(L.seam, '', 4000); }
      },
    });
    const begin = () => { on = true; prog = 0; seam = 0; K.drop((e) => e._e240 === 'cord'); for (let i = 0; i < 8; i++) K.prop('e240_cord', POST[0], POST[1], { key: 'cord', nopick: true }); };
    const end = (c, r) => { K.finish('thirza', c); return r + '<br><br>' + L.gift; };
    E.begin = begin; E.POST = POST;
  }

  // ---------------------------------------------------------------- 2. it's only Posy, and 3. both feet on
  // CANON (Book Two, Part Two, 2935 to 2945): Joel Sark, "a broad plain man who lived in the last hammock in the city, because the pitch was cheap, with a
  // daughter and no wife"; "It's how you do a ladder ... By the belt, see. Not the hand. They'll snatch a hand back. You take the belt, and over they go, and you
  // don't leave go till they tell you. Both feet on, they say. And then you leave go."; Posy, "five, and a half", who "told the ladders, and the lamps, and the
  // bucket", and "had once told the white, her father said, the time she got nearer to it than she should have". The epigraph (2907): "Walk in the shade
  // of the one ahead of you." That this was that time is [PROPOSED].
  {
    const L = {
      joel: S('Joel Sark, of the last hammock'), posy: S('Posy Sark'),
      joelHi: S('A broad plain man is sitting at the ladder-head with his boots over the edge, looking up into the white the way you would look at the sky for rain. He does not turn round. "I can\'t leave the ladder. There\'s five up." He talks in the Narrow, and not fast. "My girl went for the water, and the light\'s got in behind her. Through the wall there, in three places. She\'s sat by the butt. She\'ll not cross it. She\'s been told." He shifts his boots. "She\'d cross behind somebody."'),
      yes: S('I will bring her.'), no: S('I am sorry. Not now.'),
      joelGo: S('"You go in it, and you stand, and she walks in your shade. Be quick, for your own sake; but don\'t be quicker than she is."'),
      joelWait: S('"She\'s by the butt yet," says Joel Sark. He has his fist in somebody\'s belt.'),
      posyHi: S('A very small girl is sitting on an upturned bucket with her hands under her. She takes her thumb out of her mouth. "It\'s only Posy," she says. She thinks about you. "Did it have its back to you when you came in it?"'),
      posyGo: S('Walk behind me, Posy.'), posyR: S('She gets up, and picks up the bucket in both arms, and comes and stands exactly behind you.'),
      hFollow: S('Posy is behind you. Go to the next light, and stand in it.'), hStand: S('Stand in the light, above her, so your shade falls across.'), hHold: S('Hold still. She is crossing.'), hTell: S('Posy is telling the {0} who she is. Wait for her.'),
      tell: [S('"It\'s only Posy," she tells the lamp.'), S('"It\'s only Posy," she tells the ladder up to the gutted house. She has to put the bucket down to do it.'), S('"It\'s only Posy," she tells the hook. There is nothing on the hook.')],
      things: [S('lamp'), S('ladder'), S('hook')],
      first: S('At the edge of the first light she stops, and leans out round you, and says to the white itself, in case it had not noticed, "It\'s only Posy."'),
      back: S('Your shade goes off her. She pulls in her foot, and goes back the way she came, and waits.'),
      crossed: S('She is across.'), burn: S('The light is on you, and it eats. She is not in it. That is what you are for.'),
      home: S('She goes the last few steps by herself, because it is her own hammock, and tells it.'),
      secret: S('Posy pulls at your coat. She turns the bucket round, a little at a time. On one side of it the handle has gone as white as a plate. "I put it in to see," she says. "I didn\'t put me in." She considers how much of that you are likely to repeat.'),
      sYes: S('I shall have to tell your father.'), sNo: S('I did not see any bucket.'),
      sR1: S('"All right," says Posy. She sighs through her nose. She is five, and a half, and it is not the first time she has been let down by a grown person.'),
      sR2: S('Posy turns the white side to the wall, and pats it. "It\'s only a bucket," she tells you.'),
      joelTold: S('You tell him. He listens with his eyes on the ladder. "The bucket," says Joel Sark. After a time he says, "I\'d have wanted to see, too." And a good while after that, "Thank you for not making it smaller than it was."'),
      joelNot: S('"She came back quiet," says Joel Sark, "and she\'s stood the bucket with its face to the wall." He waits, in case you had something to put to that. "No," he says. "Well. She\'ll tell me. She tells everything. It\'s only a matter of when it\'s the bucket\'s turn."'),
      posyD1: S('"You told," says Posy, without heat. "He says I can have the bucket for my own now. It\'s no good for water."'), posyD2: S('"It\'s only Posy," she says; and then, lower, "It\'s only you."'),
      butt: S('A water-butt, black, with a wooden lid. The Tiers sell water by the cup.'), beam: S('White light, coming down through a crack in the Basilica\'s wall no wider than a hand. Where it falls the planks have no colour.'),
      ladder: S('The ladder up to the line, through the gutted house. Its rungs are worn bright, and then, near the top, just worn.'), ham: S('The last hammock in the city. The pitch is cheap.'),
      // the ladder-head
      askHold: S('Joel Sark has his eyes shut, and opens them when you stop. "I\'ve had two nights of this," he says. "There\'s five still up and I\'ve a girl wants her supper. You\'ve a fist. Would you do my ladder, an hour?"'),
      hYes: S('Show me how.'), hNo: S('Not tonight.'),
      hHow: S('He takes hold of the back of your own belt, to show you, and it is like being picked up by a crane. "That. Not the hand, they\'ll take a hand back. And you don\'t leave go because they\'re down, or because they say they\'re down. There\'s only the one thing they can say. *Both feet on.* You\'ll hear it." He lets go. He has not slept in two nights, and he is asleep before he has sat down.'),
      onLadder: S('Somebody coming down off the line, backwards, feeling for the rung. Take hold of the belt'), hold: S('You have the belt. Leave go when they say it. (Use)'),
      waitNext: S('The ladder. Wait for the next one down. {0} of five.'),
      lines: [
        [S('"Whose hand\'s that?"'), S('"That\'s five blankets and a door-knob."'), S('"Both feet on."')],
        [S('"I\'m down." He is not down.'), S('"One foot."'), S('"Is Joel poorly?"'), S('"Both feet on."')],
        [S('"You can leave go now, love, I\'ve been doing this since before you were born."'), S('She has missed the rung, and found it.'), S('"Well, all right. Both feet on."')],
        [S('"Let go. Let go, I\'m all right. Let *go*."'), S('He is looking up, not down. They do, for a bit.'), S('"One. Two." He appears to be counting his feet. "Both feet on."')],
        [S('She comes down without a word, with black cloth over all of her but the eyes.'), S('You can feel through the belt that she is standing on the planks. She does not say anything.')],
      ],
      slip: S('You leave go. There was still a rung. The whole weight of a person goes past you, and you catch it, by the cloth and the skin of your knuckles, and haul. "Not yet," says somebody, quite politely, into your coat. "I hadn\'t said."'),
      ok: S('You leave go of the belt.'),
      lastT: S('The last one down'), lastB: S('She stands there with your fist in her belt. She is down; you would swear to it. She has nothing in her hands. The others all had something in their hands. She is looking at the place where the ladder goes up into the white, and she has not said it.'),
      l1: S('"Both feet on?" you ask her.'), l2: S('Leave go. She is down.'), l3: S('Hold on, and say nothing.'),
      lr1: S('She looks at her feet, as if somebody had handed them to her. "Yes," she says. "Both. Yes." You leave go; and she goes away down the walkway with one hand on the wall, saying it over.'),
      lr2: S('You leave go. Nothing happens. She was down, after all. She stands there a little longer, and then sits, all at once, where she is, and stays there till it is nearly day.'),
      lr3: S('It is a long time. Your arm begins to shake. The lamp burns down a finger\'s breadth. Then she breathes in, and says it so low that you have it more through the belt than the air: "Both feet on." You leave go.'),
      jd: [S('"She\'d somebody up there," says Joel Sark. "In a window. She goes up and looks." He has been told what you asked her. "I never thought to put it to them the other way about," he says. "I shall, now."'),
        S('"They tell me you did the five," says Joel Sark. "And the last one sat down." He lets that alone. "I\'ve done that. Left go of one that hadn\'t said. You think you know." He moves over, to give you some of the plank.'),
        S('"They tell me you held on to Annot Crewe till she said it," says Joel Sark. "I timed the lamp. That\'s most of an hour." He looks at your hand. "You\'d do," he says.')],
    };
    const HAM = [71.7, 9.6], JOEL = [74.4, 7.5], LAD = [75.3, 6.7], BUTT = [90.2, 8.6], WAY = 10.4, BEAMS = [86.6, 82.0, 77.6], TELLX = [84.4, 79.8, 75.9];
    let on = false, posX = 0, posY = 0, leg = 0, told = 0, tellT = 0, burnT = 0, saidB = false;
    const inBeam = (x, y) => y < WAY + 2.6 && y > 6 && BEAMS.some((b) => Math.abs(x - b) < 0.75);
    K.errand({
      id: 'posy', maps: [T], giver: 'e240_joel', sketch: ['lantern', /posy sark|joel sark/],
      people: { e240_joel: { name: L.joel, sprite: 'p149_father', portrait: 'townsman', greet: K.greet(L.joelHi) }, e240_posy: { name: L.posy, sprite: 'p149_child', portrait: 'nell', greet: K.greet(L.posyD2) } },
      jAsk: S('Joel Sark keeps the ladder-head on the ninth tier. His daughter Posy went for water, and the light has come in between them in three places. I am to stand in it, and she is to walk in my shade.'),
      jEnd: [S('Posy Sark is home. She had held the bucket in the light to see what it would do, and I told her father so.'), S('Posy Sark is home. She told the lamp and the ladder and the white who she was. There is a thing about a bucket that I did not see.')],
      reset() { on = false; leg = 0; told = 0; tellT = 0; saidB = false; },
      dress() {
        K.prop('p149_hammock2', HAM[0], HAM[1], { label: L.ham, radius: 0.5, yOff: -0.2 }); K.prop('p95_ladder', LAD[0], LAD[1], { label: L.ladder, radius: 0.2 }); K.prop('e240_butt', BUTT[0] + 0.9, BUTT[1], { label: L.butt, solid: true, radius: 0.35 });
        K.person('e240_joel', JOEL[0], JOEL[1], -PI / 4);
        const s = K.step('posy'); if (s === 9) { K.person('e240_posy', HAM[0] + 1.3, HAM[1] + 0.9, PI / 4, { solid: false }); return; }
        for (const b of BEAMS) for (let k = 0; k < 5; k++) K.prop('e240_beam', b, 6.5 + k * 1.5, { key: 'beam', label: L.beam });
        if (s < 2) K.person('e240_posy', BUTT[0], BUTT[1] + 0.6, PI, { solid: false }); else K.person('e240_posy', HAM[0] + 1.3, HAM[1] + 0.9, PI / 4, { solid: false });
      },
      talk: {
        e240_joel() {
          const s = K.step('posy'); if (s === 0) return K.offer('posy', L.joelHi, L.yes, L.no, () => L.joelGo);
          if (s < 9) return { text: L.joelWait };
          if (K.fint('e240_posyj', 1) === 0) { K.f().e240_posyj = 1; return { text: K.choice('posy') === 1 ? L.joelTold : L.joelNot }; }
          const h = K.step('joel');
          if (h === 0) return K.offer('joel', L.askHold, L.hYes, L.hNo, () => { hBegin(); return L.hHow; });
          if (h === 1) return hold.on ? null : { text: L.askHold, choices: [[L.hYes, () => { hBegin(); return L.hHow; }], [L.hNo, () => null]] };
          return { text: L.jd[K.choice('joel') - 1] || L.jd[0] };
        },
        e240_posy() {
          const s = K.step('posy'); if (s === 1 && !on) return { text: L.posyHi, choices: [[L.posyGo, () => { on = true; leg = 0; told = 0; const e = ent('e240_posy'); posX = e.x; posY = e.y; return L.posyR; }], [L.no, () => null]] };
          if (s === 2) return { text: L.secret, choices: [[L.sYes, () => { K.finish('posy', 1); return L.sR1; }], [L.sNo, () => { K.finish('posy', 2); return L.sR2; }]] };
          return { text: s === 9 ? (K.choice('posy') === 1 ? L.posyD1 : L.posyD2) : L.posyHi };
        },
      },
      tick(dt) {
        const c = K.cam();
        if (!K.done('posy') && inBeam(c.x, c.y)) { burnT += dt; try { fx('p92-white', 220); } catch (e) { /* no overlay */ } if (!saidB) { saidB = true; say(L.burn, 'bad', 5000); } if (burnT > 0.5) { burnT -= 0.5; K.hurt(1, L.beam); } }
        if (!on || K.step('posy') !== 1) return;
        const e = ent('e240_posy'); if (!e) return; const v = 1.15;
        if (tellT > 0) { tellT -= dt; hud(fmt(L.hTell, L.things[told - 1])); e.moving = false; return; }
        const b = BEAMS[leg];
        if (b != null) {
          const edge = b + 1.25, far = b - 1.25, shade = Math.abs(c.x - b) < 0.75 && c.y < WAY - 0.25 && c.y > 6;
          if (posX > edge + 0.02) { hud(L.hFollow); if (K.dist(posX, posY) < 5.5 || c.x < posX) K.go(e, edge, WAY, v, dt); }
          else {
            if (leg === 0 && !e._said) { e._said = true; say(L.first, '', 9000); }
            if (shade) { hud(L.hHold, (edge - posX) / (edge - far)); if (K.go(e, far, WAY, v, dt)) { leg++; sfx('pickup'); say(L.crossed, 'good', 3000); } }
            else { if (posX < edge - 0.15) { say(L.back, 'warn', 5000); e.x = edge; e.y = WAY; } hud(L.hStand); e.moving = false; }
          }
        } else { hud(L.hFollow); if (K.go(e, HAM[0] + 1.3, HAM[1] + 0.9, v, dt)) { on = false; hud(''); say(L.home, 'good', 7000); K.set('posy', 2); return; } }
        posX = e.x; posY = e.y;
        if (told < 3 && leg > told && posX <= TELLX[told]) { say(L.tell[told], '', 6000); told++; tellT = 1.8; }
      },
    });
    // the ladder-head: one after another they come down, and you hold each of them until it is said
    const hold = { on: false, i: 0, t: 0, got: false, k: -1, wait: 0 };
    const FIG = ['p149_u4', 'p149_bolt', 'p149_u2', 'p149_u5', 'p149_slit1'];
    const hBegin = () => { hold.on = true; hold.i = 0; hold.got = false; hold.wait = 2.5; };
    const next = () => { K.drop((e) => e._e240 === 'comer'); hold.i++; hold.got = false; hold.wait = 2.5; hold.k = -1; };
    const last = () => showEvent(L.lastT, L.lastB, [[L.l1, 1, L.lr1], [L.l2, 2, L.lr2], [L.l3, 3, L.lr3]].map(([t, c, r]) => ({ t, f: () => { hold.on = false; K.drop((e) => e._e240 === 'comer'); say(r, c === 2 ? '' : 'good', 11000); K.finish('joel', c); } })));
    K.errand({
      id: 'joel', maps: [T], giver: 'e240_joel', sketch: ['lantern', /ladder-head on nine|both feet on/],
      jAsk: S('I am doing Joel Sark\'s ladder-head on nine for an hour. Five are still up in the light. By the belt, not the hand; and not till they say it. Both feet on.'),
      jEnd: [S('Five came down the ladder-head on nine, and I had each of them by the belt. The last one forgot to say it, so I asked her.'), S('Five came down the ladder-head on nine. The last had not said it, and I left go.'), S('Five came down the ladder-head on nine. The last did not say it for the better part of an hour, and then she did.')],
      reset() { hold.on = false; hold.got = false; },
      use: { take() { if (!hold.on) return; const Ls = L.lines[hold.i];
        if (!hold.got) { hold.got = true; hold.t = 0; hold.k = -1; sfx('creak'); return; }
        if (hold.i < 4 && hold.k >= Ls.length - 1) { say(L.ok, 'good', 2500); next(); return; }
        if (hold.i === 4) { if (hold.k >= 1) last(); return; }
        say(L.slip, 'bad', 7000); sfx('hurt'); K.hurt(4, L.ladder); hold.t = 0; hold.k = -1; } },
      tick(dt) {
        if (!hold.on || K.step('joel') !== 1) return;
        if (!ent('comer')) { hud(fmt(L.waitNext, hold.i + 1)); hold.wait -= dt; if (hold.wait <= 0) K.prop(FIG[hold.i], LAD[0] + 0.1, LAD[1] + 0.35, { key: 'comer', label: L.onLadder, use: 'e240_joel_take', radius: 0.4, facing: -PI / 2 }); return; }
        if (!hold.got) { hud(fmt(L.waitNext, hold.i + 1)); return; }
        if (K.dist(LAD[0], LAD[1]) > 3.2) { say(L.slip, 'bad', 7000); hold.got = false; return; }
        hold.t += dt; hud(L.hold); const n = Math.min(L.lines[hold.i].length - 1, Math.floor(hold.t / 3.4) - 0); if (n > hold.k) { hold.k = n; say(L.lines[hold.i][n], 'voice', 5200); }
        if (hold.i === 4 && hold.t > 9.5) last();
      },
    });
    K.JOEL = { hold, BEAMS, WAY, BUTT, HAM, LAD, begin: hBegin };
  }

  // ---------------------------------------------------------------- 4. the late freighter
  // CANON (Book Two, Part Two): the cradles, "great iron baskets hung on chains below the city's lowest tier, swinging gently over a two-thousand-foot drop" (640s);
  // "two men in black with long poles that had iron hooks on the ends"; "Your mirrors ... any lens that shows a face. A reflection is a second light. The Light is
  // jealous. They'll be returned when you leave the chains." The books give the harbourmaster no name, and neither do we.
  {
    const L = {
      ask: S('The harbourmaster does not look at you. She looks at the shadow you have. "One of my men has put his shoulder out. There is a freighter standing off with her lamp down, and she will not come in to a cradle that swings." She holds out a pole with a hook on it, quite level, across both gloves. "It must be still. You will do that by hooking it as it passes."'),
      yes: S('Take the pole.'), no: S('I have other business.'),
      how: S('"As it passes," she says. "Not when you would like it to be there. Three times, and it will have forgotten that it was swinging."'),
      wait: S('"The fifth cradle from the end," says the harbourmaster. "It swings."'),
      pole: S('The edge of the dock, and the fifth cradle swinging below it. Reach out with the pole'),
      hud: S('Reach when it swings past you. {0} of three.'), near: S('Now.'),
      miss: S('The hook goes through the place where the cradle was. The pole tries to follow it, and you do not.'),
      got: [S('The hook takes the rim, and your arms take the rest. The swing goes out of it by a third.'), S('You have it again. The chain says something long and low, up in the dark.'), S('The cradle stops under the pole, and hangs there, as if it had never been any other way.')],
      come: S('A shape comes up out of the gulf with its lamp down. The freighter puts her keel into the iron as gently as an old man sitting, and there is a long groan of chain.'),
      T: S('Off the freighter'),
      B: S('They come up one at a time: four with bundles, and then a woman with a girl of seven or so by the hand. The harbourmaster goes along them with the black bag open. "Glass," she says, to each, and into the bag go a shaving-glass, a tin looking-glass, a pair of spectacles that show a face if you hold them wrong.<br><br>The girl has a rag doll. From where you are standing with the pole you can see what the harbourmaster cannot. The doll has a round of mirror sewn in for a face. The girl sees you see it, and turns the doll\'s face into her coat.<br><br>"Is that all of it?" says the harbourmaster.'),
      c1: S('Say that is all of it.'), c2: S('Say there is one in the doll.'),
      r1: S('"Thank you," says the harbourmaster. She draws the string of the bag. She is a woman who counts everything the city eats, and she has looked at that doll once already. She goes back up her ladder.'),
      r2: S('The harbourmaster goes down on one knee in her skirts. "It will be returned when you leave the chains," she says, not to the mother. She unpicks four stitches, with her gloves on, and puts the glass in the bag without looking at it; and she takes the ribbon from her own lantern and ties it round where the face was. The girl does not cry. She looks at you.'),
      d1: S('"There was a doll came off that freighter," says the harbourmaster. "I find I did not write it down." She lets you by, on the shaded side.'),
      d2: S('"The child asks after her glass every morning," says the harbourmaster. "I tell her that it is quite well." She lets you by.'),
      girl: S('A girl off the freighter'), g1: S('She holds up the doll, a very little way out of her coat, so that it can see you, and puts it back.'), g2: S('The doll has a black ribbon where its face was. The girl turns it round, so that you may have the back of its head.'),
      off: S('The freighter you brought in, quiet in her cradle.'), pr: S('An iron cradle, swinging.'),
    };
    const X = 75.3, Y = 221.0; let t = 0, amp = 1.9, w = 0.95, got = 0, slide = 0, cool = 0;
    K.errand({
      id: 'cradle', maps: [T], giver: 'p92_ysolde', sketch: ['cutterlog', /freighter|harbourmaster/],
      people: { e240_dollgirl: { name: L.girl, sprite: 'p149_child2', portrait: 'nell', greet: K.greet(L.g1) } },
      jAsk: S('The harbourmaster of the Keel Docks is a man short. I am to catch a swinging cradle with a hook on a pole, so that a freighter can come in with her lamp down.'),
      jEnd: [S('The freighter is in. There was a round of looking-glass sewn in the face of a child\'s doll, and I told the harbourmaster that she had all of it.'), S('The freighter is in. A child had a round of looking-glass in the face of her doll. I said so, and it went into the black bag with the others.')],
      reset() { got = 0; amp = 1.9; slide = 0; cool = 0; },
      dress() {
        const s = K.step('cradle');
        if (s) K.prop('e240_cradle', X, Y, { key: 'cr', label: L.pr }); if (s === 1) K.prop('e240_polerest', X, 219.55, { label: L.pole, use: 'e240_cradle_reach', radius: 0.35 });
        if (s >= 2) K.prop('e240_freighter', X, 222.4, { key: 'fr', label: L.off });
        if (s === 9) K.person('e240_dollgirl', 82.6, 214.2, PI, {});
      },
      talk: {
        p92_ysolde() { const s = K.step('cradle'); if (s === 0) return K.offer('cradle', L.ask, L.yes, L.no, () => L.how); if (s === 1) return { text: L.wait }; if (s === 2) return { text: L.B, choices: [[L.c1, () => { K.finish('cradle', 1); return L.r1; }], [L.c2, () => { K.finish('cradle', 2); return L.r2; }]] };
          if (!K.fint('e240_crsaid', 1)) { K.f().e240_crsaid = 1; return { text: K.choice('cradle') === 1 ? L.d1 : L.d2 }; } return null; },
        e240_dollgirl() { return { text: K.choice('cradle') === 2 ? L.g2 : L.g1 }; },
      },
      use: { reach() {
        if (K.step('cradle') !== 1 || slide > 0 || cool > 0) return; const e = ent('cr'); if (!e) return; cool = 0.7;
        if (Math.abs(e.x - X) < 0.62) { say(L.got[got], 'good', 5000); sfx('creak'); got++; amp *= 0.62; if (got >= 3) { amp = 0; slide = 0.01; } }
        else { say(L.miss, 'warn', 4000); amp = Math.max(0.7, amp * 0.9); w = Math.max(0.5, w * 0.94); }
      } },
      tick(dt) {
        const s = K.step('cradle'); if (!s || s === 9) return; cool = Math.max(0, cool - dt); t += dt; const e = ent('cr'); if (!e) return;
        if (s === 1 && !slide) { e.x = X + amp * Math.sin(t * w); if (K.dist(X, 219.5) < 4) hud(Math.abs(e.x - X) < 0.62 ? L.near : fmt(L.hud, got + 1)); return; }
        if (s === 1) { e.x = X; let fr = ent('fr'); if (!fr) { fr = K.prop('e240_freighter', X - 14, 224.5, { key: 'fr', label: L.off }); say(L.come, '', 9000); } slide += dt / 6; const u = Math.min(1, slide), q = u * u * (3 - 2 * u); fr.x = X - 14 * (1 - q); fr.y = 224.5 - 2.1 * q; if (u >= 1) { sfx('creak'); K.set('cradle', 2); glass(); } }
      },
    });
    const glass = () => showEvent(L.T, L.B, [{ t: L.c1, f: () => { say(L.r1, '', 10000); K.finish('cradle', 1); } }, { t: L.c2, f: () => { say(L.r2, '', 12000); K.finish('cradle', 2); } }]);
    K.CRADLE = { X, glass, now: () => (ent('cr') || {}).x };
  }
})();

// ================================================================ the Anchorage
(function () {
  const K = ERRANDS240, { S, PI, say, fmt, ent, hud, sfx } = K, A = 'p94_anchorage';
  // which of the nine is speaking, and how long into its two seconds (js/anchorage94.js: a plain hunt on nine)
  const toll = () => { try { const c = ANCHORAGE94.clock(); return { bone: ANCHORAGE94.bellAt(c), u: c % 2 }; } catch (e) { return { bone: 0, u: 0 }; } };
  const nextSeventh = () => { try { const c = ANCHORAGE94.clock(); for (let k = 0; k < 18; k++) if (ANCHORAGE94.bellAt(c + k * 2) === 7) return Math.max(0, k * 2 - (k ? c % 2 : 0)); } catch (e) { /* none */ } return 9; };
  K.TOLL = { toll, nextSeventh };
  K.ART.push((add, alias, px) => {
    add('e240_pin', 20, 26, 0.36, (x) => { px(x, '#2a2c30', 6, 4, 8, 22); px(x, '#54585e', 6, 4, 2, 22); px(x, '#1c1d20', 3, 2, 14, 5); px(x, '#6a6e74', 3, 2, 14, 1); });
    add('e240_pinchalk', 20, 26, 0.36, (x) => { px(x, '#2a2c30', 6, 4, 8, 22); px(x, '#54585e', 6, 4, 2, 22); px(x, '#1c1d20', 3, 2, 14, 5); px(x, '#f2eee2', 7, 10, 6, 1); px(x, '#f2eee2', 7, 15, 6, 1); px(x, '#f2eee2', 9, 8, 1, 10); });
    add('e240_stove', 40, 44, 0.8, (x) => { px(x, '#141416', 6, 12, 28, 28); px(x, '#2c2d31', 6, 12, 28, 2); px(x, '#e07a2a', 12, 24, 16, 7); px(x, '#ffc25a', 15, 27, 10, 3); px(x, '#1e1f22', 9, 40, 4, 4); px(x, '#1e1f22', 27, 40, 4, 4); px(x, '#1a1a1d', 18, 0, 5, 12); });
    add('e240_kettle', 28, 24, 0.34, (x) => { px(x, '#1a1b1e', 4, 8, 20, 14); px(x, '#3a3c42', 5, 8, 2, 14); px(x, '#0e0f11', 3, 6, 22, 3); px(x, '#55585e', 6, 1, 16, 1); px(x, '#55585e', 5, 2, 1, 5); px(x, '#55585e', 22, 2, 1, 5); });
    add('e240_bowls', 56, 16, 0.22, (x) => { for (let k = 0; k < 9; k++) { const i = 2 + (k % 5) * 11, j = k < 5 ? 8 : 2; px(x, '#5a4a36', i, j, 9, 5); px(x, '#c08a4a', i + 1, j, 7, 1); } });
  });
  K.LOOK.e240_stove = { glow: 0.4, lightCol: [230, 130, 60] };

  // ---------------------------------------------------------------- 5. sound iron
  // CANON (Vol II): "The Chain-Yards — where the sky-chains are maintained by crews on three-month contracts and a 1-in-9 mortality rate."
  {
    const L = {
      name: S('Nan Ollery, pin-woman of the seventh'),
      ask: S('An old woman in a harness is going down the seventh chain with a hammer. She hits a pin, and puts her head on one side, and hits it again, and frowns; and then she sees you, and stops frowning. "You\'ve young ears," says Nan Ollery. "I\'ve nine pins here that a crew stands on when the bone speaks. One of them isn\'t right. I\'ve had it in my teeth all week. Would you go down and knock?"'),
      yes: S('Give me the hammer.'), no: S('Not today.'),
      how: S('"Sound iron rings, and goes on ringing. Count it. Cracked iron says a short word and shuts its mouth. And don\'t knock while the seventh\'s speaking, for you\'ll hear nothing but the seventh. When you know, chalk it."'),
      wait: S('"Knock at all nine," says Nan Ollery. "I\'ve known people stop at the first one they didn\'t like."'),
      pin: S('A pin in the seventh chain, thick as an arm. Knock on it'), pinC: S('A pin in the seventh chain, with a chalk cross on it.'),
      drown: S('The seventh is speaking. You might as well knock on the sea.'),
      r5: S('It rings: one, two, three, four, five, and you lose it.'), r5r: S('It rings a little flat. There is rust in it. One, two, three, four, five.'), r4: S('It rings: one, two, three, four. It is a short pin.'), r2: S('It rings: one, two; and stops, as if somebody had put a hand on it.'),
      hud: S('Pins knocked: {0} of nine.'), T: S('The pin'), B: S('You have knocked at all nine. You have the chalk in your hand. Is it this one?'), c: S('Chalk it.'), cn: S('Knock again first.'),
      wrong: S('Up the chain, Nan Ollery knocks where you chalked, and listens with her mouth open. "That one\'ll see my grandchildren out," she calls down. "Again."'),
      T2: S('The cracked pin'), B2: S('You chalk it. Close to, you can see the crack, as fine as a hair, running down behind the head. And above the crack is the mark of whoever passed it last. Everybody on the crew has a mark, and cuts it when they have knocked and are satisfied. This one is a month old: an N, and an O round it.<br><br>She is watching you from up the chain with her hand behind her ear. She has had it there the whole time.'),
      c1: S('Tell her whose mark it is.'), c2: S('Tell her you could not read the mark.'),
      e1: S('She does not say anything. She takes the hammer out of your hand and knocks at the next pin, the good one, and watches your face to see how long it goes on. "Five?" says Nan Ollery. You nod. "I had two," she says. "I had two for all of them. I thought it was the iron." She hangs the hammer on her belt, and then she unhangs it, and gives it back to you to carry up.'),
      e2: S('"Can\'t have been anybody, then," says Nan Ollery. She looks at you for some time. She has been forty years reading faces across a noise. "I\'ll have the lad with me, after this," she says. "To carry the chalk."'),
      d1: S('Nan Ollery is sitting on an upturned bucket beside the winch with a tally-stick. "Bardo has me counting them down and counting them up," she says. "You don\'t need ears for it. You need to not stop at the first number you like."'),
      d2: S('A lad of twelve is knocking on a pin. Nan Ollery is not listening to the pin. She is looking at the lad. "Five," she says, before he can.'),
      lad: S('Nan Ollery\'s lad'), ladS: S('"She\'s never wrong," says the lad, very low. "And she\'s never once looked at the pin."'),
    };
    const PINS = [[35, 29], [44, 32], [36, 35.5], [43, 38.5], [35.5, 42], [44, 45], [36.5, 48.5], [43.5, 52], [36, 56]].map(([x, y]) => [x + 0.5, y + 0.5]), BAD = 5, RING = [5, 5, 4, 5, 6, 2, 5, 4, 6];
    let heard = 0;
    const count = (n) => { let k = 0; for (let i = 0; i < 9; i++) if (n & (1 << i)) k++; return k; };
    K.errand({
      id: 'pins', maps: [A], giver: 'e240_nan', sketch: ['tank', /nan ollery|nine pins/],
      people: { e240_nan: { name: L.name, sprite: 'p149_crew2', portrait: 'townswoman', greet: K.greet(L.ask) }, e240_lad: { name: L.lad, sprite: 'p149_child2', portrait: 'pim', greet: K.greet(L.ladS) } },
      jAsk: S('Nan Ollery passes the pins on the seventh chain, which the crews stand on when it speaks. One of the nine pins is cracked. I am to knock at each, and count how long it rings.'),
      jEnd: [S('One of Nan Ollery\'s nine pins was cracked, and she had passed it herself. She cannot hear them any more. I told her whose mark it was.'), S('One of Nan Ollery\'s nine pins was cracked. I said that I could not read the mark on it. She is having a boy to carry the chalk.')],
      reset() { heard = 0; },
      dress() {
        const s = K.step('pins'), c = K.choice('pins');
        if (s === 9 && c === 1) K.person('e240_nan', 47.6, 9.0, PI); else K.person('e240_nan', 39.6, 26.6, PI / 2); if (s === 9 && c === 2) K.person('e240_lad', 40.8, 27.6, PI);
        if (s) PINS.forEach(([x, y], i) => K.prop(s === 9 && i === BAD ? 'e240_pinchalk' : 'e240_pin', x, y, { key: 'pin' + i, _i: i, label: s === 9 && i === BAD ? L.pinC : L.pin, use: s === 1 ? 'e240_pins_knock' : undefined, radius: 0.3 }));
      },
      talk: { e240_nan() { const s = K.step('pins'); if (s === 0) return K.offer('pins', L.ask, L.yes, L.no, () => L.how); return { text: s === 1 ? L.wait : K.choice('pins') === 1 ? L.d1 : L.d2 }; } },
      use: { knock(e) {
        const i = e._i | 0, tl = toll(); if (tl.bone === 7) { say(L.drown, 'warn', 3500); return; }
        const n = RING[i]; heard |= 1 << i; sfx('song', 330 + i * 9 - (n === 6 ? 14 : 0), n === 2 ? 0.35 : n === 4 ? 1.7 : 2.6); K.noise(1.2); say(n === 2 ? L.r2 : n === 4 ? L.r4 : n === 6 ? L.r5r : L.r5, 'voice', 4200);
        if (count(heard) === 9) K.after(1.4, () => showEvent(L.T, L.B, [{ t: L.c, f: () => chalk(i) }, { t: L.cn, f: () => null }]));
      } },
      tick() { if (K.step('pins') === 1 && heard && K.cam().y > 25 && K.cam().y < 62) hud(fmt(L.hud, count(heard)), count(heard) / 9); },
    });
    const chalk = (i) => { if (i !== BAD) { say(L.wrong, 'warn', 7000); return; } showEvent(L.T2, L.B2, [{ t: L.c1, f: () => { say(L.e1, '', 13000); K.finish('pins', 1); } }, { t: L.c2, f: () => { say(L.e2, '', 9000); K.finish('pins', 2); } }]); };
    K.PINS = { PINS, BAD, chalk };
  }

  // ---------------------------------------------------------------- 6. nine bowls
  {
    const L = {
      name: S('Merle Dorrit, cook to the yard'), gname: S('Gaffer Bertil, of the landing gang'), boy: S('A new hand, on his first week'),
      ask: S('There is a stove in the corner of the winch-room, and a big slow woman standing over it with a ladle as if somebody might take it off her. "Eight men on the third bone\'s landing," says Merle Dorrit, "and they\'ve had nothing hot since the change of the moon, because the lad who carries it down is a lad. It gets there half a kettle." She looks at your hands, and then your feet. "It isn\'t the hands," she says.'),
      yes: S('Take the kettle.'), no: S('Not today.'),
      how: S('"Walk. Don\'t run, or you\'ll wear it. When the seventh goes to speak, get your feet on a pin and stand, for it\'ll throw you and the soup goes first. It\'s down the bone, through the long gallery, and the lamp on the far side."'),
      wait: S('"Back again," says Merle Dorrit. There is always more in the pot. "Walk."'), again: S('Take another.'),
      hud: S('The kettle. Walk, and mind the chain.'), slop: S('It goes over the side, and down your leg, and hot.'), thrown: S('The chain throws you, and a good third of the soup goes on without you, down into the dark.'), empty: S('There is a cupful left in the bottom, and it is mostly pepper. You had better go back.'),
      here: S('Eight men look at the kettle and nobody looks at you, and it is the best welcome you have had in a week.'),
      full: S('It is nearly full. Gaffer Bertil looks into it for a long time.'), half: S('It is something over half. Gaffer Bertil nods. It will go round.'), thin: S('There is not much. Gaffer Bertil tilts it, and works out how it will go round, and it does.'),
      T: S('Nine bowls'), B: S(' There are nine bowls set out on the plank, and eight men. He fills all nine, level, one after another. The ninth he puts at the end, where there is no one, and the talk goes round it.<br><br>There is a boy at that end, on his first week by the newness of his gloves. He has finished his own. He looks at the ninth bowl; and then, since nobody else will meet his eye, at you. "Is that anybody\'s?" he says.'),
      c1: S('Yes. Leave it stand.'), c2: S('It is yours. Eat it while it is hot.'), c3: S('Give him the bowl they have filled for you.'),
      r1: S('The boy takes his hand back into his glove. The ninth bowl goes cold, a skin comes on it, and the talk goes round it. When they get up Gaffer Bertil empties it over the edge, not carelessly. "You\'ll set it out tomorrow," he tells the boy.'),
      r2: S('Nobody speaks. The boy has the spoon half way. "He\'d have said so," says Gaffer Bertil, at last, to the plank. "Wick would. He\'d have had it off you by now." And somebody laughs, down the far end, as if it had been got out of him with a hook; and the boy eats.'),
      r3: S('He eats yours in about four breaths. Gaffer Bertil has watched the whole of it. He pushes the ninth bowl along the plank until it is in front of you. "One night," he says. "It\'s only manners. He\'d a stranger in once himself."'),
      d1: S('"You found the way down," says Merle Dorrit. "They say the boy sets out the ninth, now. Nobody told him to stop."'), d2: S('"I\'m sending eight bowls down," says Merle Dorrit, "and they\'re sending eight up washed, and one that\'s been licked." She turns the ladle over. "I never liked that ninth. I never said."'), d3: S('"They tell me you had Wick\'s," says Merle Dorrit. She fills something and gives it to you without asking. "Well, it was hot."'),
      g: S('"Hot," says Gaffer Bertil, of nothing in particular. He says it again. It is a good word.'), b: S('The boy grins at you with his mouth full.'), stove: S('The yard\'s stove, and the yard\'s pot.'), bowls: S('Nine wooden bowls on a plank.'), full1: S('A trivet by the stove. The kettle goes here.'),
    };
    const COOK = [36.6, 8.0], STOVE = [35.4, 7.2], LAND = [55.0, 85.4]; let on = false, lvl = 1, px0 = 0, py0 = 0, hp0 = 0, slopT = 0;
    const take = () => { on = true; lvl = 1; const c = K.cam(); px0 = c.x; py0 = c.y; hp0 = G.player.hp; };
    K.errand({
      id: 'supper', maps: [A], giver: 'e240_cook', sketch: ['table', /merle dorrit|nine bowls/],
      people: { e240_cook: { name: L.name, sprite: 'p149_u3', portrait: 'hetty', greet: K.greet(L.ask) }, e240_gaffer: { name: L.gname, sprite: 'p149_crew1', portrait: 'hob', greet: K.greet(L.g) }, e240_newhand: { name: L.boy, sprite: 'p149_child2', portrait: 'pim', greet: K.greet(L.b) } },
      jAsk: S('Merle Dorrit cooks for the Chain-Yard. I am carrying a full kettle down the seventh bone to the landing gang, and through the gallery. The chain throws people. It throws soup first.'),
      jEnd: [S('The landing gang sets out nine bowls for eight men. A new boy wanted the ninth, and I told him that it was somebody\'s.'), S('The landing gang sets out nine bowls for eight men. I told the new boy to eat the ninth. It was very quiet, and then somebody laughed.'), S('The landing gang sets out nine bowls for eight men. I gave the new boy mine, and they gave me the ninth.')],
      reset() { on = false; lvl = 1; },
      dress() { K.prop('e240_stove', STOVE[0], STOVE[1], { label: L.stove, solid: true, radius: 0.4 }); K.person('e240_cook', COOK[0], COOK[1], PI / 2); const s = K.step('supper'); if (s) { K.person('e240_gaffer', LAND[0], LAND[1], PI); K.person('e240_newhand', LAND[0] - 2.6, LAND[1] + 1.4, 0, { solid: false }); K.prop('e240_bowls', LAND[0] - 1.3, LAND[1] + 1.0, { label: L.bowls }); } },
      talk: {
        e240_cook() { const s = K.step('supper'); if (s === 0) return K.offer('supper', L.ask, L.yes, L.no, () => { take(); return L.how; }); if (s === 1) return on ? { text: L.how } : { text: L.wait, choices: [[L.again, () => { take(); return L.how; }], [L.no, () => null]] }; return { text: [L.d1, L.d2, L.d3][K.choice('supper') - 1] || L.d1 }; },
        e240_gaffer() { if (K.step('supper') !== 1) return null; return { text: L.g }; },
      },
      tick(dt) {
        if (!on || K.step('supper') !== 1) return; const c = K.cam(), d = Math.hypot(c.x - px0, c.y - py0), v = d / Math.max(dt, 1e-3); px0 = c.x; py0 = c.y; slopT = Math.max(0, slopT - dt);
        if (d > 0.7 && d < 3) { lvl -= 0.3; say(L.thrown, 'bad', 5000); } else if (v > 4.6 && v < 60) { lvl -= 0.09 * dt * 1.6; if (!slopT) { slopT = 6; say(L.slop, 'warn', 3500); } } else if (v > 0.4) lvl -= 0.0035 * dt;
        if (G.player.hp < hp0 - 0.5) lvl -= 0.1; hp0 = G.player.hp;
        hud(L.hud, lvl); if (lvl < 0.12) { on = false; hud(''); say(L.empty, 'warn', 7000); return; }
        if (K.dist(LAND[0], LAND[1]) < 2.2) eat();
      },
    });
    const eat = () => { if (!on) return; on = false; hud(''); const q = lvl > 0.75 ? L.full : lvl > 0.4 ? L.half : L.thin; showEvent(L.T, L.here + ' ' + q + L.B, [[L.c1, 1, L.r1], [L.c2, 2, L.r2], [L.c3, 3, L.r3]].map(([t, n, r]) => ({ t, f: () => { say(r, 'good', 12000); K.finish('supper', n); } }))); };
    K.SUPPER = { take, lvl: () => lvl, on: () => on, eat, LAND };
  }

  // ---------------------------------------------------------------- 7. two houses
  // CANON (Vol II, hazards of the Heights): "Tether jerk. A gravity tether slips. Everything on the walkway weighs four times normal for six seconds." Bardo is Vol II's.
  {
    const L = {
      ask: S('Winchmaster Bardo is swearing at a wall. He does it beautifully, without repeating himself, and it takes him a moment to come to the end. "Two houses down on the third tier. *Down.* Hung off my chains two hundred years and tonight the pair of them have slipped a foot, and I\'ve half a crew. You see that capstan? That\'s a foot of house. Five times round is a house. There\'s arms for one tonight."'),
      which: S('"There\'s the Orchards\', which is eleven people and a baby, on the slant, and they\'ll sleep on each other as they always have. And there\'s old Ephraim Lunt, that\'s by himself, and he\'s lame, and his door\'s jammed." He looks at the capstan. "Whichever it is, the other\'s Dawnday."'),
      yes: S('I will push.'), no: S('Not tonight.'), h1: S('The eleven and the baby.'), h2: S('The old man with the jammed door.'),
      how: S('"Chest to the bar and walk. She\'ll click. That\'s the pawl; that\'s your friend. And when the seventh goes to speak you *stand*, do you hear me, you stand and you hold the bar and you think about your mother, for everything on that rope weighs four times itself till it\'s done."'),
      cap: S('The house-capstan: a drum as thick as a man, with four bars in it, polished by chests.'),
      hud: S('Walk round with the bar. Turn {0} of five.'), warn: S('The seventh is about to speak. Stand.'), stand: S('Stand. Hold the bar.'), way: S('The other way round. Sunwise.'),
      kick: S('The seventh speaks, and the bar comes round by itself with a house behind it, and takes you off your feet. The pawl catches. You have lost most of a turn.'),
      held: S('The bar leans on you with the weight of four houses. You think about your mother. It goes off.'), click: S('Click.'),
      up1: S('Five times round. High up through the frame you hear a great many people stop sliding, and a baby, very cross, begin.'), up2: S('Five times round. High up through the frame a door that has been jammed since noon opens by itself, and bangs, and an old man\'s voice says a word that Bardo stops to admire.'),
      end: S('"That\'s a house," says Bardo. He puts his hand flat on the drum, as you would on a horse. "You\'ve a back on you."'),
      d1: S('"The Orchards sent you down a thing," says Bardo, "and I\'ve been asked to say it\'s from the baby." It was a spoon. "And I went up myself for Lunt on Dawnday, and he said he\'d been very comfortable on the slant, thank you, and who was asking."'),
      d2: S('"Lunt\'s been down," says Bardo. "On that leg. Two hundred and six rungs, to tell me his door sticks." He is trying not to look pleased. "The Orchards went up on Dawnday. The baby\'s learnt to roll. They say it\'s our doing."'),
    };
    const C0 = [40.5, 18.4]; let on = false, ang = null, turn = 0, spoke = false, wayT = 0, clicks = 0;
    const start = (n) => { K.f().e240_house = n; on = true; ang = null; turn = 0; clicks = 0; return L.how; };
    const pick = () => K.ask(L.which, [[L.h1, () => start(1)], [L.h2, () => start(2)]]);
    K.errand({
      id: 'capstan', maps: [A], giver: 'p94_bardo', sketch: ['pumps', /bardo|capstan/],
      jAsk: S('Two hanging houses have slipped a foot on Bardo\'s chains, and there are arms tonight for one of them. Five times round the capstan is a house. When the seventh speaks I am to stand still and think about my mother.'),
      jEnd: [S('I walked a house up a foot, for the eleven Orchards and their baby. Old Ephraim Lunt slept on the slant till Dawnday.'), S('I walked a house up a foot, for old Ephraim Lunt, whose door had jammed. The eleven Orchards slept on each other till Dawnday, as they always have.')],
      reset() { on = false; ang = null; },
      dress() { K.prop('p94_capstan', C0[0], C0[1], { label: L.cap, solid: true, radius: 0.75 }); },
      talk: { p94_bardo() { const s = K.step('capstan'); if (s === 0) return K.offer('capstan', L.ask, L.yes, L.no, pick); if (s === 1) return on ? { text: L.how } : { text: L.ask, choices: [[L.yes, pick], [L.no, () => null]] }; if (!K.fint('e240_bsaid', 1)) { K.f().e240_bsaid = 1; return { text: K.choice('capstan') === 1 ? L.d1 : L.d2 }; } return null; } },
      tick(dt) {
        if (!on || K.step('capstan') !== 1) return; const c = K.cam(), dx = c.x - C0[0], dy = c.y - C0[1], r = Math.hypot(dx, dy); wayT = Math.max(0, wayT - dt);
        if (r > 3.0) { ang = null; if (r < 7) hud(fmt(L.hud, Math.min(5, Math.floor(turn) + 1)), turn / 5); return; }
        const a = Math.atan2(dy, dx), n = nextSeventh(), tl = toll(), speaking = tl.bone === 7;
        let d = ang == null ? 0 : a - ang; if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; ang = a;
        if (speaking) { hud(L.stand, turn / 5); if (Math.abs(d) > 0.9 * dt && tl.u > 0.35 && !spoke) { spoke = true; turn = Math.max(0, turn - 0.8); say(L.kick, 'bad', 6500); sfx('hurt'); K.hurt(5, L.cap); K.push(C0[0] + Math.cos(a + 0.5) * 2.6, C0[1] + Math.sin(a + 0.5) * 2.6); ang = null; return; } if (!spoke && tl.u > 1.8) { spoke = true; say(L.held, 'good', 4500); } return; }
        spoke = false;
        if (d > 0) { turn += d / (2 * PI); if (Math.floor(turn * 6) > clicks) { clicks = Math.floor(turn * 6); sfx('creak'); } } else if (d < -1.2 * dt && !wayT) { wayT = 6; say(L.way, '', 3000); }
        if (Math.floor(turn * 6) < clicks) clicks = Math.floor(turn * 6);
        hud(n < 2.4 ? L.warn : fmt(L.hud, Math.min(5, Math.floor(turn) + 1)), turn / 5);
        if (turn >= 5) { on = false; hud(''); const h = K.fint('e240_house', 2) || 1; say(h === 1 ? L.up1 : L.up2, 'good', 9000); say(L.end, '', 9000); K.finish('capstan', h); }
      },
    });
    K.CAPSTAN = { C0, start, turn: () => turn };
  }
})();
