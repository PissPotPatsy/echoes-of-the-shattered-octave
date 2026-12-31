// ============================================================
//  hush237 — Phase 237 (30 Dec 2026): the Boar's silence, after the hounds (Book One, l.1624 to 1646). And first, HOLD237: the buttons of a
//  phone and of a pad for whatever asks to be held (this, and the six moments in a hero's boots, js/boots125.js, that only a keyboard could reach).
//
//  "The shots had put them out, every reed in the room. There was a red inch of coals in the hearth, and by that he could make out shapes: the bar,
//  the settles, forty people exactly where they had stopped." Nobody "was going to be the first to make a noise". When the last hound has gone up the
//  chimney (js/boar48.js) the card shuts and you are in it: the lamps out, no sound of any kind, everybody stopped where they stood, your own legs
//  slow. The book's lines come one after another: the bath of it, the dark arm, the cold, the old man on the settle with his sleeve lying flat.
//    You may break it: hold Use, or press it (or Strike, or Sing) a few times. Nothing runs out and nothing is lost by being slow; the first tries bring
//    nothing up, as his did not ("could not for the life of him think how it went", l.1638). Then you choose what it is you say [PROPOSED].
//    Or you wait, and Hetty Bram does it, with a rag, on the bar (l.1642).
//  Either way the bar squeals, a lamp catches, and he has three fingers: they were in the sleeve before anyone moved. Which of you it was is remembered:
//  by the logbook, by the old man, who sits there in the evenings after, by Hetty, and at the end of Part Four [PROPOSED, all three].
//
//  The scene stays js/boar48.js's: its stage stands at 4 all through this, and what comes after (the boots, the clerk, the board) is its own card.
//  A save made in it takes it up from its beginning. A map left, or a death, ends it as Hetty ends it.
//  Co-op: the guest's page is as dark and as still ('h237'), and the guest may be the one who gets it out ('p.s237').
//  Flags: p237_hush (1 in it, 2 you broke it, 3 Hetty), p237_say (1 to 3), p237_man, p237_het (1: said once). No random number.
//  HUSH237.begin(done) · live() · frozen() · tick(dt) · draw() · TX
// ============================================================
'use strict';

// ================================================================ HOLD237: a thing held down, from a phone's button or a pad's
// ask({ on: () => bool, input: (name, down) => void, keys }) · name: 'use' (Use, Strike) or 'song' (Sing). With `keys` the keyboard's own are taken too
const HOLD237 = (function () {
  const asks = [], held = new Map(), pad = {};
  const now = () => { for (const a of asks) { try { if (a.on()) return a; } catch (e) { /* not that one */ } } return null; };
  const ask = (a) => { asks.push(a); };
  const ready = () => typeof G !== 'undefined' && G && G.state === 'play';
  const BTN = [['#t-use', 'use'], ['#t-atk', 'use'], ['#p131-sing', 'song'], ['#t-song', 'song']];
  function named(ev) { const t = ev.target; if (!t || !t.closest) return null; for (const [q, n] of BTN) { const b = t.closest(q); if (b) return [n, b]; } return null; }
  function down(ev) {
    const a = ready() ? now() : null, n = a && named(ev); if (!n) return; ev.preventDefault(); ev.stopImmediatePropagation();
    try { Audio_.init(); Audio_.resume(); } catch (e) { /* no sound */ }
    n[1].classList.add('held'); held.set(ev.pointerId, { a, n: n[0], b: n[1] }); a.input(n[0], true);
  }
  function up(ev) { const h = held.get(ev.pointerId); if (!h) return; held.delete(ev.pointerId); ev.preventDefault(); ev.stopImmediatePropagation(); h.b.classList.remove('held'); h.a.input(h.n, false); }
  function drop() { for (const [k, h] of Array.from(held)) { held.delete(k); h.b.classList.remove('held'); try { h.a.input(h.n, false); } catch (e) { /* gone */ } } }
  const PAD = { 0: 'use', 7: 'use', 2: 'song', 12: 'song', 13: 'song' };
  function pads() {
    const a = ready() ? now() : null; let gp = null; if (a) try { for (const p of navigator.getGamepads ? navigator.getGamepads() : []) if (p && p.connected !== false) { gp = p; break; } } catch (e) { gp = null; }
    for (const n of ['use', 'song']) { const v = !!gp && Object.keys(PAD).some((i) => PAD[i] === n && gp.buttons[i] && gp.buttons[i].pressed); if (v !== !!pad[n]) { const to = v ? a : pad.a; pad[n] = v; if (v) pad.a = a; if (to) to.input(n, v); } }
  }
  const KEYS = (ev) => { const k = typeof keyOf === 'function' ? keyOf(ev) : String(ev.key || '').toLowerCase(); return k === 'e' || k === ' ' || k === 'f' ? 'use' : k === 'n' || /^f[1-9]$/.test(k) ? 'song' : k === 'tab' || k === 'g' || k === 'x' ? 'none' : null; };
  const key = (d) => (ev) => {
    const a = ready() ? now() : null; if (!a || !a.keys || (ev.target && /^(INPUT|TEXTAREA)$/.test(ev.target.tagName || ''))) return; const n = KEYS(ev); if (!n) return;
    ev.preventDefault(); ev.stopImmediatePropagation(); if (n !== 'none' && !(d && ev.repeat)) a.input(n, d);
  };
  if (typeof document !== 'undefined' && document.addEventListener) { document.addEventListener('pointerdown', down, true); document.addEventListener('pointerup', up, true); document.addEventListener('pointercancel', up, true); }
  if (typeof window !== 'undefined' && window.addEventListener) { window.addEventListener('keydown', key(true), true); window.addEventListener('keyup', key(false), true); window.addEventListener('blur', drop); }
  // in a hero's boots Use is the hero's (js/boots125.js takes the keyboard's E itself): a tap on the picture is a press of it, and talks to nobody near
  if (typeof interact === 'function') { const _i = interact; interact = function () { const a = ready() ? now() : null; if (a) { if (!pad.use) { a.input('use', true); a.input('use', false); } return undefined; } return _i.apply(this, arguments); }; }
  if (typeof update === 'function') { const _u = update; update = function () { try { pads(); } catch (e) { /* no pad */ } return _u.apply(this, arguments); }; }
  ask({ on: () => typeof BOOTS125 === 'object' && !!BOOTS125 && !!BOOTS125.active(), input: (n, d) => BOOTS125.input(n, d) });
  // the words at the foot of the view that say what may be done, and how far on it is (0 to 1; no number). Set back from the edges, on a dark ground
  function prompt(ctx, text, hint, u, al) {
    const W = typeof VW === 'number' ? VW : 320, H = typeof VIEW_H === 'number' ? VIEW_H : 150, y = H - 17; ctx.save(); ctx.globalAlpha = al === undefined ? 1 : Math.max(0, Math.min(1, al)); ctx.textAlign = 'center'; ctx.font = '9px "Alegreya SC", serif';
    let w = ctx.measureText(text).width || 60; ctx.font = 'italic 6.5px "Alegreya", serif'; if (hint) w = Math.max(w, ctx.measureText(hint).width || 0); w = Math.max(64, w) + 16; ctx.fillStyle = 'rgba(8,6,6,0.62)'; ctx.fillRect(W / 2 - w / 2, y - 10, w, 22);
    ctx.font = '9px "Alegreya SC", serif'; ctx.fillStyle = '#e2d6bb'; ctx.fillText(text, W / 2, hint ? y - 1 : y + 3); if (hint) { ctx.font = 'italic 6.5px "Alegreya", serif'; ctx.fillStyle = '#b3a68c'; ctx.fillText(hint, W / 2, y + 6); }
    if (u !== null && u !== undefined) { const L = w - 14, q = L * Math.max(0, Math.min(1, u)); ctx.fillStyle = '#3a302a'; ctx.fillRect(W / 2 - L / 2, y + 9, L, 1.4); ctx.fillStyle = '#c9a77a'; ctx.fillRect(W / 2 - q / 2, y + 9, q, 1.4); }
    ctx.restore();
  }
  return { ask, now, drop, pads, prompt };
})();
if (typeof window !== 'undefined') window.HOLD237 = HOLD237;

const HUSH237 = (function () {
  const TEXTS = [], S_ = (t) => { TEXTS.push(t); return t; };
  const B = { can: 5, need: 2.6, tap: 0.55, slow: 1.05, hetty: 49, dark: 0.7, lit: 2.2 };   // [PROPOSED] every number: the fifth breath; seconds of holding in all; what one press is worth; cells a second
  const TX = {
    breathing: S_('Then there is nothing in the Boar & Dulcimer but people breathing.'),
    lamps: S_('It is some time before you notice the lamps. The shots have put them out, every reed in the room.'),
    forty: S_('There is a red inch of coals in the hearth, and by that you can make out shapes: the bar, the settles, forty people exactly where they stopped. No one has got up. No one has coughed.'),
    first: S_('They have just been taught the lesson again, in front of their children, and not one of them is going to be the first to make a noise.'),
    bath: S_('It is pleasant, for about five breaths. It is like getting into a bath.'),
    arm: S_('The glass arm has gone quiet too. It hangs at the tall man\'s side with no more light in it than a bottle, like something that has fed and lain down. And where hounds have lain nothing carries. They have been over the whole of the floor.'),
    cold: S_('You are cold. It began in your hands. You put one of them inside your coat to warm it, and it comes to you after a time that you have laid it over your heart, and that there is nothing going on in there that you can make out.'),
    man: S_('On the settle by the chimney sits one of the old men, with his hat on his knee. His left sleeve is lying flat. There is a cuff, and beyond the cuff, on the hat, there is a hand, or the place where a hand goes; and in between, the cloth has settled down on to the wood as a sleeve does when you have taken it off.'),
    look: S_('While you watch, the shoulder goes down a little to join it. The old man is looking across at you. It is a polite look, with some worry in it, the look of a man who knows you well and has lost your name, and is hoping that you will be the one to speak.'),
    say: S_('Say something.'),
    try1: S_('You open your mouth. You know that there is a thing you do then, and that you do it with the breath.'),
    try2: S_('You stand in the dark with your mouth open and cannot for the life of you think how it goes. The only thing that troubles you is how little it troubles you.'),
    door: S_('The door is barred and felted and packed round with wool. Your hand is on it. It makes no sound.'),
    hold: S_('Say something'), holdHint: S_('hold, or press again'),
    // it comes up: what it is [PROPOSED]
    title: S_('Say something'),
    comes: S_('It comes up like a bucket from a long way down. You have hold of it. The old man is looking at you.'),
    evening: S_('"Good evening."'), name: S_('"What do they call you?"'), lamp: S_('"Somebody see to a lamp."'),
    evening2: S_('"Good evening," you say, out loud, to a man with his hat on his knee. It is a croak, and it is the worst good evening anybody ever wished him. His lips go to the shape of it. Forty heads have come round.'),
    name2: S_('"What do they call you?" you say, out loud. It is a croak. The old man thinks about it. His lips move. He is going through them one after another, for one that fits. Forty heads have come round.'),
    lamp2: S_('"Somebody see to a lamp," you say, out loud. It is a croak. Somebody breathes in. Nobody has moved yet; but forty heads have come round, and the old man\'s with them.'),
    speak: S_('Go on.'),
    // Hetty (l.1640 to 1646)
    wet: S_('Behind the bar, something wet slaps down on wood.'),
    rag: S_('Hetty Bram has put her rag on the bar. She puts both her hands on the rag, and the whole of herself behind her hands, and shoves it the length of the bar top, and the wood squeals.'),
    hook: S_('It is the ugliest noise you have ever heard. It goes into you like a hook, and forty people breathe in. She drags it back. It squeals again.'),
    child: S_('A child begins to cry, and somebody says "there, there", out loud, and somebody else gets a taper to a lamp, and swears, because his fingers will not work, and then the reed catches and begins to whistle.'),
    polish: S_('Hetty goes on polishing. She is watching the settle by the chimney. She does not leave off until the old man has picked his left hand up off his hat with his right one, and turned it over, and looked at both sides of it.'),
    three: S_('It has three fingers. He counts them twice. Then he puts his hat on.'),
    // who he is to look at, and afterwards [PROPOSED]
    oldMan: S_('An old man, with his hat on his knee'), oldLook: S_('One of the old men, on the settle by the chimney, with his hat on his knee. The left hand has three fingers.'),
    manYou: S_('The old man on the settle by the chimney moves his hat off the place beside him. "It was you spoke," he says. "I had hold of that. I\'d let go of everything else." He looks at his left hand, both sides. "I couldn\'t tell you what it was you said."'),
    manHetty: S_('The old man on the settle by the chimney looks at you, and then past you, at the bar. "It was the rag," he says. "Horrible noise. I\'d know it anywhere." He looks at his left hand, both sides. "I say good evening to it now."'),
    hetYou: S_('Hetty puts her rag down on the bar in front of you, folded. "I had my hands on it already," she says. "I want you to know that. But you were first." She takes it back and goes on wiping.'),
    hetHetty: S_('Hetty looks at the place where you stood that night. "Don\'t look like that. Forty of us stood there," she says. "Somebody has to be a nuisance. I\'ve had the practice."'),
    jYou: S_('After the hounds the lamps were out at the Boar, and nobody would be the first to make a noise. One of the old men was going, on the settle by the chimney, from the sleeve up. I got a word out. Then Hetty put her rag to the bar, and the lamps were lit. He has three fingers on that hand.'),
    jHetty: S_('After the hounds the lamps were out at the Boar, and nobody would be the first to make a noise. One of the old men was going, on the settle by the chimney, from the sleeve up. I stood and watched him. It was Hetty, with a rag, on the bar. He has three fingers on that hand.'),
    endYou: S_('At the Boar, when the lamps were out and forty people would not be the first to make a noise, you were.'),
    endHetty: S_('At the Boar, when the lamps were out and forty people would not be the first to make a noise, you stood in the dark with them until Hetty Bram put a rag to the bar.'),
  };
  // the lines of it, by the seconds since the card shut [PROPOSED times: a slow reader's]
  const LINES = [[0.5, 'breathing'], [4, 'lamps'], [8.5, 'forty'], [14.5, 'first'], [19.5, 'bath'], [23.5, 'arm'], [30, 'cold'], [36, 'man'], [42.5, 'look'], [48, 'say']];
  const AFTER = [[0, 'rag', 1], [3.4, 'hook', 2], [8, 'child'], [14.5, 'polish'], [21, 'three']], AFTER_END = 25.5;
  const OLD = [14.34, 7.3], HEARTH = [14.9, 6.5], TAVERN = 'tavern';
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('hush237: ' + k + ' failed', e); } catch (_) { /* none */ } } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.player && !!G.flags && !!G.map, F = () => G.flags;
  const guest = () => { try { return typeof SYNC19 !== 'undefined' && !!SYNC19 && !!SYNC19.isGuest(); } catch (e) { return false; } };
  const say = (t, ms) => { try { msg(t, 'voice', ms || Math.max(4200, Math.min(12000, 1800 + t.length * 38))); } catch (e) { /* no HUD */ } };

  // phase: '' | 'hush' | 'word' (it has come: the card) | 'after' (the squeal, and the lamp)
  const S = { ph: '', t: 0, breath: 0, use: false, tries: 0, done: null, pins: null, cam: null, said: -1, k: 0, clock: 0, who: '', lights: null, sq: 0 };
  const GU = { ph: '', t: 0, b: 0, k: 0 };   // on a guest's page: what the host's is at
  const live = () => S.ph !== '';
  const phase = () => (guest() ? GU.ph : S.ph), dark = () => (guest() ? GU.k : S.k);
  const frozen = () => hasG() && G.mapId === TAVERN && (phase() === 'hush' || phase() === 'word');

  // ---------------------------------------------------------------- begin, and end
  function begin(done) {
    if (!hasG() || guest() || S.ph) return false; if (G.mapId !== TAVERN) { if (done) done(); return false; }
    Object.assign(S, { ph: 'hush', t: 0, breath: 0, use: false, tries: 0, done: done || null, said: -1, k: 0, who: '', cam: null, sq: 0 }); F().p237_hush = 1; put(); pin(); return true;
  }
  function finish() {
    const f = F(), d = S.done, you = S.who === 'you'; f.p237_hush = you ? 2 : 3; if (!you) f.p237_say = 0;
    try { journal('side', you ? TX.jYou : TX.jHetty); } catch (e) { /* no journal */ }
    clear(); if (d) d();
  }
  function clear() { S.ph = ''; S.done = null; S.pins = null; S.k = 0; S.use = false; lights(1); quiet(false); drop(); }
  const quiet = (v) => { try { if (typeof Audio_ !== 'undefined' && Audio_.still) Audio_.still(v); } catch (e) { warnOnce('still', e); } };

  // everybody "exactly where they had stopped": where they are, and (through animFrame, below) as they are
  function pin() { S.pins = G.map.entities.filter((e) => e && (e.kind === 'npc' || e.kind === 'deco')).map((e) => [e, e.x, e.y, e.facing]); }
  function hold() { for (const [e, x, y, f] of S.pins || []) { e.x = x; e.y = y; if (f !== undefined) e.facing = f; } }

  // ---------------------------------------------------------------- the old man: a figure of the scene's own, sat on the settle by the chimney
  const own = (m) => (m && m.entities || []).find((e) => e && e._h237);
  function put() {
    const m = G.map; if (!m || m.id !== TAVERN || own(m)) return;
    for (const e of m.entities) if (e && e.kind === 'npc' && e._l160p && Math.hypot(e.x - OLD[0], e.y - OLD[1]) < 0.75 && !e.hidden) { e.hidden = true; e._h237hid = true; }   // (whoever of the evening's drinkers has that seat)
    const e = { kind: 'deco', sprite: look(), x: OLD[0], y: OLD[1], scale: 0.98, solid: false, radius: 0.28, facing: Math.PI, transient: true, _decor: true, _h237: true, use: 'h237_man', label: TX.oldMan, look: TX.oldLook };
    try { hydrate(e); } catch (x) { /* as it is */ } e.solid = false; m.entities.push(e);
  }
  function drop() { for (const id in G.maps || {}) { const L = G.maps[id].entities; if (!L || id !== TAVERN) continue; for (let i = L.length - 1; i >= 0; i--) { const e = L[i]; if (e && e._h237) L.splice(i, 1); else if (e && e._h237hid) { e.hidden = false; delete e._h237hid; } } } }
  let made = '';
  // sat, out of the pictures there are: the townsfolk's own way of sitting on a bench (js/lived160.js), else standing
  function look() { if (made && Engine.sprites[made]) return made; for (const k of ['p22_elder', 'townsman']) { if (!Engine.sprites[k]) continue; try { if (typeof LIVED160 !== 'undefined' && LIVED160.seatedSprite) { const s = LIVED160.seatedSprite(k, false); if (s && Engine.sprites[s]) return (made = s); } } catch (e) { warnOnce('sat', e); } return (made = k); } return 'townsman'; }
  // the evenings after, until the Rite takes the town: he has that place
  const evening = () => { const h = (((Number(G.tod) || 0) % 1) + 1) % 1 * 24, f = F(); return (f.p237_hush | 0) >= 2 && !f.greening && !f.escaped && !f.part3 && h >= 17 && h < 23; };
  function seat() { if (!hasG() || G.mapId !== TAVERN || S.ph) return; if (evening() && (Number(G.day) || 0) >= 3) put(); else if (own(G.map)) drop(); }
  function talkTo(e) {
    if (!e || e.use !== 'h237_man') return false; const f = F(); if (S.ph) { press(); return true; }
    if (!f.p237_man) { f.p237_man = 1; say(f.p237_hush === 2 ? TX.manYou : TX.manHetty, 9000); return true; } say(TX.oldLook, 4500); return true;
  }

  // ---------------------------------------------------------------- the light: the lamps out, the fire a red inch
  function lights(k) {   // k 1: as it was. The room's own things, given back as they were
    if (k >= 1) { for (const [e, o] of S.lights || []) Object.assign(e, o); S.lights = null; try { if (typeof PEOPLE229 !== 'undefined' && PEOPLE229) for (const e of G.map.entities) if (PEOPLE229.is(e) === 'kaelen') PEOPLE229.light(e, null, null); } catch (e) { warnOnce('arm', e); } return; }
    if (!S.lights) { S.lights = []; for (const e of G.map.entities) if (e && (e.sprite === 'lamp' || e.sprite === 'hearth')) { S.lights.push([e, { sprite: e.sprite, glow: e.glow, lightCol: e.lightCol }]); if (e.sprite === 'lamp') { e.glow = 0; e.animGlow = 0; } else { e.sprite = coals(); e.lightCol = [46, 11, 3]; e.glow = 0.16; } } }
    try { if (typeof PEOPLE229 !== 'undefined' && PEOPLE229) for (const e of G.map.entities) if (PEOPLE229.is(e) === 'kaelen') PEOPLE229.light(e, 0.02, 0); } catch (e) { warnOnce('arm', e); }
  }
  // the hearth's own picture with its flames taken down to a red line at the foot of them
  function coals() {
    const N = 'h237_coals'; if (Engine.sprites[N]) return N; const s = Engine.sprites.hearth; if (!s || !s.data) return 'hearth';
    const d = new Uint32Array(s.data.length); for (let i = 0; i < d.length; i++) {
      const p = s.data[i], a = p >>> 24; if (a < 8) continue; let r = p & 255, g = (p >>> 8) & 255, b = (p >>> 16) & 255; const y = ((i / s.w) | 0) / s.h, hot = r > 120 && r > b + 45;
      if (hot) { const low = Math.max(0, 1 - Math.abs(y - 0.86) / 0.07); r = 26 + 190 * low; g = 15 + 34 * low; b = 13 + 6 * low; } else { r *= 0.42; g *= 0.4; b *= 0.42; }
      d[i] = ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
    }
    try { const sp = Engine.addSprite(N, { w: s.w, h: s.h, data: d, hs: s.hs, cx: s.cx, dy: s.dy }); sp._mask = null; return N; } catch (e) { warnOnce('coals', e); return 'hearth'; }
  }
  const view = (x, y, z) => { try { return OFFICE221.kit.toView(x, y, z); } catch (e) { return null; } };
  function draw() {
    const k = dark(); if (!hasG() || G.mapId !== TAVERN || k <= 0.01 || typeof Engine === 'undefined' || !Engine.ctx) return; const ctx = Engine.ctx, W = typeof VW === 'number' ? VW : 320, H = typeof VIEW_H === 'number' ? VIEW_H : 150;
    const br = GFX && GFX.reduceMotion ? 1 : 1 + 0.05 * Math.sin((guest() ? GU.t : S.t) * 0.9), c = view(HEARTH[0], HEARTH[1], 0.32); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.clip();
    // the dark: all but round the coals, which are the only light there is
    const cx = c ? c.x : -W, cy = c ? c.y : H / 2, r = c ? Math.max(24, Math.min(170, 190 / Math.max(0.8, c.depth))) * br : 60; const g = ctx.createRadialGradient(cx, cy, r * 0.1, cx, cy, r * 1.9);
    g.addColorStop(0, 'rgba(8,3,3,' + (0.18 * k).toFixed(3) + ')'); g.addColorStop(0.5, 'rgba(6,3,5,' + (0.5 * k).toFixed(3) + ')'); g.addColorStop(1, 'rgba(4,4,8,' + (B.dark * k).toFixed(3) + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (c && c.x > -80 && c.x < W + 80) { const q = ctx.createRadialGradient(cx, cy, 0, cx, cy, r); q.addColorStop(0, 'rgba(190,46,14,' + (0.26 * k * br).toFixed(3) + ')'); q.addColorStop(1, 'rgba(120,20,8,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = q; ctx.fillRect(0, 0, W, H); ctx.globalCompositeOperation = 'source-over'; }
    // what you may do: from the fifth breath. A line of words, and how far up it has come, with no number
    const b = guest() ? GU.b : S.breath, t = guest() ? GU.t : S.t; if (phase() === 'hush' && t >= B.can && G.state === 'play') HOLD237.prompt(ctx, TX.hold, TX.holdHint, b / B.need, (t - B.can) / 1.5);
    ctx.restore();
  }

  // ---------------------------------------------------------------- getting it out
  function press() { if (guest()) { if (GU.ph === 'hush' && GU.t >= B.can) try { SYNC19.sendAction({ a: 'p.s237' }); } catch (e) { warnOnce('send', e); } return; } if (S.ph !== 'hush' || S.t < B.can) return; S.tries++; up(B.tap); }
  function up(v) {
    const was = S.breath; S.breath = Math.min(B.need, was + v); if (was <= 0) say(TX.try1); else if (was < B.need * 0.45 && S.breath >= B.need * 0.45) say(TX.try2);
    if (S.breath >= B.need) word();
  }
  function word() {
    S.ph = 'word'; S.use = false; const pick = (n, k) => ({ t: TX[k], f: () => { F().p237_say = n; S.who = 'you'; say(TX[k + '2'], 8000); after(4.6); } });
    try { showEvent(TX.title, TX.comes, [pick(1, 'evening'), pick(2, 'name'), pick(3, 'lamp')]); } catch (e) { warnOnce('card', e); S.who = 'you'; after(0); }
  }
  function after(wait) { S.ph = 'after'; S.t = -(wait || 0); S.said = -1; S.sq = 0; S.pins = S.pins || []; }
  function squeal() { try { if (typeof Audio_ !== 'undefined' && Audio_.sfx) { Audio_.sfx.creak(); setTimeout(() => { try { Audio_.sfx.creak(); } catch (e) { /* silent */ } }, 190); setTimeout(() => { try { Audio_.sfx.creak(); } catch (e) { /* silent */ } }, 420); } } catch (e) { /* silent */ } }

  function tick(dt) {
    S.clock += dt; if (!hasG()) return; if (guest()) { gtick(dt); return; }
    if (!S.ph) return; if (G.mapId !== TAVERN || G.dead) { S.who = S.who || 'hetty'; const d = S.done; F().p237_hush = S.who === 'you' ? 2 : 3; clear(); if (d && G.mapId !== TAVERN) return; return; }
    if (S.ph === 'word') { keep(); return; } if (G.state !== 'play') { if (S.ph === 'hush') keep(); return; }
    S.t += dt;
    if (S.ph === 'hush') {
      keep(); S.k = Math.min(1, S.k + dt / 0.5); for (let i = S.said + 1; i < LINES.length; i++) if (S.t >= LINES[i][0]) { S.said = i; say(TX[LINES[i][1]]); }
      if (S.use && S.t >= B.can) up(dt); if (S.ph === 'hush' && S.t >= B.hetty + 3) { S.who = 'hetty'; say(TX.wet); after(2.4); }
      return;
    }
    // the squeal: sound is back with it, and people can move again; the lamp takes longer
    if (S.t < 0) { keep(); return; }
    if (S.pins) { S.pins = null; quiet(false); }
    try { G.noise = Math.max(G.noise, 3); } catch (e) { /* none */ }
    for (let i = S.said + 1; i < AFTER.length; i++) if (S.t >= AFTER[i][0]) { S.said = i; say(TX[AFTER[i][1]], 7000); if (AFTER[i][2]) squeal(); }
    if (S.t >= 11.6) { S.k = Math.max(0, 1 - (S.t - 11.6) / B.lit); if (S.lights) lights(1); }
    if (S.t >= AFTER_END) finish();
  }
  // all that is so while nothing carries
  function keep() {
    lights(0); hold(); quiet(true); try { G.noise = 0; G.stillT = 0; G.attack.t = 0; } catch (e) { /* none */ }
    const c = Engine.cam; if (S.cam) { const dx = c.x - S.cam[0], dy = c.y - S.cam[1], d = Math.hypot(dx, dy), m = B.slow * S.dt; if (d > m && d > 1e-6) { c.x = S.cam[0] + dx / d * m; c.y = S.cam[1] + dy / d * m; } } S.cam = [c.x, c.y];
  }

  // ---------------------------------------------------------------- co-op
  const sent = () => (S.ph ? [S.ph === 'after' ? 2 : 1, Math.round(S.t * 10) / 10, Math.round(S.breath * 100) / 100, Math.round(S.k * 100) / 100, S.ph === 'after' && S.t >= 0 ? 1 : 0] : 0);
  function told(v) { const a = Array.isArray(v) && v.length === 5 && v.every((n) => typeof n === 'number' && Number.isFinite(n)) ? v : null; GU.ph = !a ? '' : a[0] === 1 ? 'hush' : 'after'; if (a) { GU.t = a[1]; GU.b = Math.max(0, Math.min(B.need, a[2])); GU.k = Math.max(0, Math.min(1, a[3])); GU.loud = a[4] === 1; } else GU.k = 0; }
  let gq = false;
  function gtick(dt) {
    if (GU.ph) GU.t += dt; const q = !!GU.ph && !GU.loud && G.mapId === TAVERN; if (q || gq) quiet(q); gq = q;
    if (q || GU.k > 0.5) lights(0); else if (S.lights) lights(1);
    if (S.use && GU.ph === 'hush') { S.gt = (S.gt || 0) + dt; if (S.gt > 0.5) { S.gt = 0; press(); } }
  }

  // ---------------------------------------------------------------- what is remembered
  function ending() { const f = F(), n = f.p237_hush | 0; return n === 2 ? [TX.endYou] : n === 3 ? [TX.endHetty] : []; }
  function validate(f) { for (const [k, m] of [['p237_hush', 3], ['p237_say', 3], ['p237_man', 1], ['p237_het', 1]]) { const v = f[k]; if (v !== undefined && !(Number.isInteger(v) && v >= 0 && v <= m)) f[k] = 0; } }
  const hetReady = (f) => (f.p237_hush | 0) >= 2 && !f.p237_het && (Number(G.day) || 0) >= 3 && !f.greening;

  function wire() {
    HOLD237.ask({ keys: true, on: () => (guest() ? GU.ph === 'hush' && G.mapId === TAVERN : S.ph === 'hush' || (S.ph === 'after' && S.t < 0)), input: (n, d) => { S.use = d; if (d) press(); } });
    const _u = update; update = function (dt) { S.dt = dt; const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    const _d = drawHUD; drawHUD = function () { const r = _d.apply(this, arguments); try { draw(); } catch (e) { warnOnce('draw', e); } return r; };
    if (typeof animFrame === 'function') { const _a = animFrame; animFrame = function () { if (frozen()) { try { ANIM.dt = 0; } catch (e) { /* none */ } return undefined; } return _a.apply(this, arguments); }; }
    for (const fn of ['attack', 'castSong']) if (typeof window[fn] === 'function') { const _f = window[fn]; window[fn] = function () { if (phase() === 'hush') { press(); return undefined; } if (frozen()) return undefined; return _f.apply(this, arguments); }; }
    if (typeof transfer === 'function') { const _t = transfer; transfer = function () { if (S.ph && G.mapId === TAVERN) { say(TX.door, 3500); return undefined; } return _t.apply(this, arguments); }; }
    if (typeof useDeco === 'function') { const _ud = useDeco; useDeco = function (e) { try { if (talkTo(e)) return undefined; } catch (err) { warnOnce('man', err); } return _ud.apply(this, arguments); }; }
    if (typeof talk === 'function') {
      const _t = talk; talk = function (e) {
        const n = e && e.id === 'hetty' && typeof NPCS !== 'undefined' ? NPCS.hetty : null; if (!n || !hasG() || guest() || G.mapId !== TAVERN || !hetReady(F())) return _t.apply(this, arguments);
        const q = n.quest; n.quest = function (g) { if (hetReady(g.flags)) { g.flags.p237_het = 1; return { text: g.flags.p237_hush === 2 ? TX.hetYou : TX.hetHetty }; } return q ? q.apply(this, arguments) : null; };
        try { return _t.apply(this, arguments); } finally { n.quest = q; }
      };
    }
    const off = () => { if (S.ph) { S.done = null; } S.ph = ''; S.pins = null; S.k = 0; if (S.lights) { for (const [e, o] of S.lights) Object.assign(e, o); S.lights = null; } drop(); quiet(false); };
    const _l = loadMap; loadMap = function () { const was = S.ph; try { if (S.ph || S.lights) { off(); if (was) { F().p237_hush = S.who === 'you' ? 2 : 3; } } } catch (e) { warnOnce('leave', e); } const r = _l.apply(this, arguments); try { seat(); } catch (e) { warnOnce('seat', e); } return r; };
    const _r = restoreGame; restoreGame = function () { try { if (S.ph || S.lights) off(); } catch (e) { warnOnce('off', e); } const r = _r.apply(this, arguments); try { if (hasG()) { validate(F()); seat(); } } catch (e) { warnOnce('restore', e); } return r; };
    if (typeof codaEndingLines === 'function') { const _e = codaEndingLines; codaEndingLines = function () { const L = _e.apply(this, arguments); try { if (hasG() && F().part4) L.unshift(...ending()); } catch (e) { warnOnce('ending', e); } return L; }; }
    if (typeof SYNC19 === 'object' && SYNC19 && SYNC19.extend) { SYNC19.extend('h237', { host: sent, guest: told }); if (SYNC19.onGuestAction) SYNC19.onGuestAction((a) => { if (a && a.a === 'p.s237') { if (S.ph === 'hush' && S.t >= B.can && S.clock - (S.ga || -9) > 0.1) { S.ga = S.clock; press(); } } }); }
  }
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { S, GU, B, TX, TEXTS, LINES, AFTER, begin, live, frozen, tick, draw, press, up, look, coals, seat, evening, talkTo, ending, validate, sent, told, put, drop, OLD, HEARTH };
})();
if (typeof window !== 'undefined') window.HUSH237 = HUSH237;
