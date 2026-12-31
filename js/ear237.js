// ============================================================
//  ear237 — Phase 237 (30 Dec 2026): Lyra's left side, from the ring of lamps until the next night.
//
//  "It put up its hand then. It had the place where a hand would be, and it laid that along her cheek, as he used to when she was small and hot, and
//  the side of her face went away." (Book One, l.6366.) "He ... said her name twice. She heard it once. It had laid its hand on the left side of
//  her face, and no sound would carry there until the next night." (l.6422)
//
//  It is real: everything the game sounds goes through one last pair of gains (js/audio.js `ears`), the left one shut. What sounds on the left
//  still comes round her head to the other ear, duller and under half as loud. js/stop237.js takes it at the hand; it comes back at eight in the
//  evening of the same day (the ring is at two in the morning), or when Part Four is over.
//    [PROPOSED] In her boots it is hers. You keep it with her when you step out of them, and are told so, until it comes back.
//
//  Without sound: a still grey band stands at the left edge of the view while it lasts, and three short strokes come up in it when something sounds
//  there. With Sound captions on, what it was is written: "[Unheard, on your left: wrong notes, close by]". Nothing flashes, and with Reduce motion
//  the strokes only appear and go. Options, Accessibility: "Hearing on one side", as she has it, or both sides (for whoever hears only on
//  the left). The marks stay either way.
//  Co-op: the guest has it when the host has it ('e237'), by the guest's own option.
//
//  Flag: p237_ear, the hour of the game (day * 24 + hour) it comes back; 0 or missing: both sides. No random number. Nothing else is kept.
//  EAR237.lose() · lost() · give(quiet) · until() · mark(name) · marks · setting(v) · tick(dt)
// ============================================================
'use strict';

const EAR237 = (function () {
  const TEXTS = [], S_ = (t) => { TEXTS.push(t); return t; };
  const KEY = 'octave.ear237.v1', EVENING = 20, B = { most: 48, pan: 0.12, heard: 0.14, shows: 1.5, again: 1.1 };
  const TX = {
    kept: S_('You are in your own boots, and the left side of the night has not come with you. It is hers, and you have it with her until the next night.'),
    back: S_('On your left, a stick settles in a fire. Then the wood, a little at a time, and somebody talking. The left side has come back.'),
    lyra: S_('She turns her head as you come up, and brings her right ear round to you. "This side," she says. "The other one is still out there."'),
    unheard: S_('Unheard, on your left'),
    optLabel: S_('Hearing on one side'), optHint: S_('when a side is lost in the story; both sides keeps every sound, and the marks'),
    optOne: S_('as she has it'), optBoth: S_('both sides'),
  };
  const warned = {}, warnOnce = (k, e) => { if (!warned[k]) { warned[k] = true; try { console.warn('ear237: ' + k + ' failed', e); } catch (_) { /* none */ } } };
  const hasG = () => typeof G !== 'undefined' && !!G && !!G.player && !!G.flags && !!G.map, F = () => G.flags;
  const guest = () => { try { return typeof SYNC19 !== 'undefined' && !!SYNC19 && !!SYNC19.isGuest(); } catch (e) { return false; } };
  const S = { both: false, told: false, marks: [], clock: 0, last: '', lastT: -9 };
  try { S.both = localStorage.getItem(KEY) === 'both'; } catch (e) { /* no storage */ }

  // ---------------------------------------------------------------- when
  const hourNow = () => (Number(G.day) || 0) * 24 + (((Number(G.tod) || 0) % 1) + 1) % 1 * 24;
  function until() { const v = hasG() ? Number(F().p237_ear) : 0; return Number.isFinite(v) && v > 0 ? v : 0; }
  const own = () => { if (!hasG() || !F().part4) return false; const u = until(), n = hourNow(); return u > n && u - n <= B.most; };
  const lost = () => (guest() ? S.told : own());
  // the evening of the day it is; taken in the evening or later, the evening of the next
  function lose() { if (!hasG() || guest()) return; const d = Number(G.day) || 0; F().p237_ear = (hourNow() < d * 24 + EVENING ? d : d + 1) * 24 + EVENING; wire2(); }
  function give(quiet) { if (!hasG()) return; const had = own() || until() > 0; F().p237_ear = 0; wire2(); if (had && !quiet) say(TX.back); }
  const say = (t) => { try { msg(t, 'voice', 8000); } catch (e) { /* no HUD */ } };
  // what the ears are told
  function wire2() { try { if (typeof Audio_ !== 'undefined' && Audio_.ears) Audio_.ears(lost() && !S.both && G.state !== 'title' ? 'left' : null); } catch (e) { warnOnce('ears', e); } }

  // ---------------------------------------------------------------- what sounds there, seen
  const NAMES = {
    bell: S_('a bell'), bellDie: S_('a bell cracking'), hound: S_('wrong notes, close by'), golem: S_('iron and steam'), press: S_('a press'), bow: S_('a bowstring'), shot: S_('a shot'),
    voice: S_('a voice'), song: S_('somebody singing'), crack: S_('something cracking open'), bird: S_('a bird'), rat: S_('something small'),
    alert: S_('something crying out'), attack: S_('something striking'), hurt: S_('something hurt'), death: S_('something dying'), step: S_('a step'), beast: S_('wrong notes'), lark: S_('her father\'s voice'),
  };
  function mark(name) {
    if (!lost()) return false; const n = NAMES[name] ? name : 'alert';
    if (n === S.last && S.clock - S.lastT < B.again) return false; S.last = n; S.lastT = S.clock;
    S.marks.push({ n, t: 0 }); if (S.marks.length > 4) S.marks.shift(); caption(n); return true;
  }
  function caption(n) {
    try {
      if (typeof ACCESS === 'undefined' || !ACCESS.settings || !ACCESS.settings.cap) return; let box = document.getElementById('ac-captions');
      if (!box) { const g = document.getElementById('game'); if (!g) return; box = document.createElement('div'); box.id = 'ac-captions'; box.setAttribute('role', 'log'); box.setAttribute('aria-live', 'polite'); box.setAttribute('aria-label', 'Sound captions'); g.appendChild(box); }
      const d = document.createElement('div'); d.textContent = '[' + TX.unheard + ': ' + NAMES[n] + ']'; box.appendChild(d); while (box.children.length > 4) box.removeChild(box.firstChild); setTimeout(() => { if (d.parentNode) d.remove(); }, 3200);
    } catch (e) { warnOnce('caption', e); }
  }
  // where a sound of the game's comes from: js/spatial-audio.js knows, sound or no sound
  function where(name, args) {
    try { const src = SPATIAL.sourceOf(name, args), c = Engine.cam; if (!src || !Number.isFinite(src.x) || !Number.isFinite(src.y)) return null; return SPATIAL.mix({ x: c.x, y: c.y, dir: c.dir }, src, 0); } catch (e) { return null; }
  }
  const PLACED = ['enemy', 'bell', 'bellDie', 'hound', 'golem', 'press', 'bow', 'shot', 'voice', 'song', 'crack'];
  let inside = false;
  function listen(name) {
    const f = Audio_.sfx[name]; if (typeof f !== 'function') return;
    Audio_.sfx[name] = function (def, ev) {
      if (inside || !lost()) return f.apply(this, arguments);
      try { const m = name === 'enemy' && def && def.faith ? null : where(name, arguments); if (m && m.pan < -B.pan && m.gain > B.heard) mark(name === 'enemy' ? (def && def.cacophony && ev !== 'death' ? 'beast' : NAMES[ev] ? ev : 'alert') : name); } catch (e) { warnOnce('listen', e); }   // (the Quiet Faith make no sound: nothing was missed)
      inside = true; try { return f.apply(this, arguments); } finally { inside = false; }
    };
  }

  // the still band, and the strokes in it. On the view's own small canvas, over the picture and under the words
  function draw() {
    if (!lost() || typeof Engine === 'undefined' || !Engine.ctx || G.state === 'title') return;
    const ctx = Engine.ctx, H = typeof VIEW_H === 'number' ? VIEW_H : 150, W = 17, still = !!(typeof GFX !== 'undefined' && GFX.reduceMotion);
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 60, H); ctx.clip();
    const g = ctx.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(126,128,134,0.62)'); g.addColorStop(0.45, 'rgba(112,114,122,0.3)'); g.addColorStop(1, 'rgba(100,102,110,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const m of S.marks) {
      const u = m.t / B.shows, a = still ? 0.9 : u < 0.12 ? u / 0.12 : Math.max(0, 1 - (u - 0.12) / 0.88); if (a <= 0) continue;
      ctx.lineCap = 'round'; const y = H * 0.46;
      for (const [w, col] of [[3.4, 'rgba(12,12,16,' + (0.55 * a).toFixed(3) + ')'], [1.5, 'rgba(236,232,218,' + (0.95 * a).toFixed(3) + ')']]) { ctx.strokeStyle = col; ctx.lineWidth = w; for (let i = 0; i < 3; i++) { const r = 5 + i * 5 + (still ? 0 : u * 3); ctx.beginPath(); ctx.arc(1, y, r, -0.62, 0.62); ctx.stroke(); } }
      // the stroke through them: it was not heard
      for (const [w, col] of [[3.2, 'rgba(12,12,16,' + (0.55 * a).toFixed(3) + ')'], [1.4, 'rgba(236,232,218,' + (0.9 * a).toFixed(3) + ')']]) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(4, y + 11); ctx.lineTo(17, y - 11); ctx.stroke(); }
    }
    ctx.restore();
  }

  function tick(dt) {
    S.clock += dt; for (const m of S.marks) m.t += dt; while (S.marks.length && S.marks[0].t >= B.shows) S.marks.shift();
    if (!hasG()) return;
    if (!guest() && until() > 0 && !own()) { const by = until() <= hourNow() && F().part4; F().p237_ear = 0; if (by && G.state === 'play') say(TX.back); }
    wire2();
  }
  // a flag that is no such hour is none
  function validate(f) { const v = f.p237_ear, n = hourNow(); if (v !== undefined && !(typeof v === 'number' && Number.isFinite(v) && v >= 0 && v - n <= B.most)) f.p237_ear = 0; }
  function setting(v) { S.both = !!v; try { localStorage.setItem(KEY, S.both ? 'both' : 'one'); } catch (e) { /* no storage */ } wire2(); rows(); }
  const ROW = 'ac-ear237';
  function rows() { if (typeof document === 'undefined') return; const b = document.getElementById(ROW); if (b) { b.textContent = S.both ? TX.optBoth : TX.optOne; b.setAttribute('aria-pressed', S.both ? 'true' : 'false'); b.classList.toggle('sel', S.both); } }

  function wire() {
    try { for (const n of PLACED) listen(n); } catch (e) { warnOnce('sounds', e); }
    const _u = update; update = function (dt) { const r = _u.apply(this, arguments); try { tick(dt); } catch (e) { warnOnce('tick', e); } return r; };
    if (typeof drawHUD === 'function') { const _d = drawHUD; drawHUD = function () { try { draw(); } catch (e) { warnOnce('mark', e); } return _d.apply(this, arguments); }; }
    const _r = restoreGame; restoreGame = function () { S.marks.length = 0; const r = _r.apply(this, arguments); try { if (hasG()) { validate(F()); wire2(); } } catch (e) { warnOnce('restore', e); } return r; };
    if (typeof bookOneEnd === 'function') { const _b = bookOneEnd; bookOneEnd = function () { try { give(true); } catch (e) { warnOnce('end', e); } return _b.apply(this, arguments); }; }
    if (typeof renderAccessibilityMenu === 'function' && typeof document !== 'undefined') {
      const _a = renderAccessibilityMenu; renderAccessibilityMenu = function () {
        const r = _a.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid'); if (grid && !document.getElementById(ROW)) {
            const lab = document.createElement('span'); lab.className = 'gfx-label'; lab.appendChild(document.createTextNode(TX.optLabel + ' ')); const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optHint; lab.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = ROW; b.type = 'button'; b.setAttribute('aria-label', TX.optLabel); b.onclick = () => setting(!S.both); const at = document.getElementById('ac-cap');
            if (at && at.parentNode === grid) { grid.insertBefore(b, at.nextSibling); grid.insertBefore(lab, b); } else { grid.appendChild(lab); grid.appendChild(b); } rows();
          }
        } catch (e) { warnOnce('options', e); }
        return r;
      };
    }
    if (typeof SYNC19 === 'object' && SYNC19 && SYNC19.extend) SYNC19.extend('e237', { host: () => (own() ? 1 : 0), guest: (v) => { S.told = v === 1; } });
  }
  try { wire(); } catch (e) { warnOnce('wiring', e); }
  return { S, B, TX, TEXTS, NAMES, lose, lost, give, until, mark, draw, tick, validate, setting, where };
})();
if (typeof window !== 'undefined') window.EAR237 = EAR237;
