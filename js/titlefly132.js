// ============================================================
//  titlefly132 — Phase 132: a flight over the game behind the title.
//
//  The owner, 3 Dec 2026: "as soon as the game boots up I want the home screen to show a beautiful cinematic in the
//  background where The Shattered Octave picture is", then, after two prototypes: "i was thinking more of a slow fly
//  over of some of the most beautiful and impressive places in the game. Not all just some", and "put it in the game
//  as a video".
//
//  The video (video/flyover.webm, video/flyover.mp4; forty seconds, looping) was made by the game itself: the 3D view
//  on the Cinematic preset, the camera steered slowly through six places from afternoon into night (the Deep Grove,
//  Whisper-Grove's Sunken Court, Port Cantabile at sunset, Oakhaven at dusk, Kaelen Vance's hut outside the Hedge, the
//  moon over the Hedge). tools/title/flyover.js renders it again. The title's painting (img/title.jpg) is its poster:
//  it shows until the first frame is ready, and stays if the video cannot play.
//
//  It plays only while the title is up, silent, and stops the moment the title goes. On a phone held sideways with the
//  phone layout on (js/phone131.js) it fills the screen, and so do the title's shading and frame. Its own switch, GFX.titleFlyover ("The title's flight", in
//  Options), is off in the Original preset; Reduce motion stops it too. Under browser automation the old title stays
//  (test suites compare it) unless the address asks for ?titlefly=1. Nothing is saved; no random numbers.
// ============================================================
'use strict';

const TITLEFLY132 = (() => {
  const FLAG = 'titleFlyover';
  const TX = { optLabel: 'The title\'s flight', optHint: 'a slow flight over the game behind the title (a video made by the game itself)', on: 'On', off: 'Off' };
  const SRC = [['video/flyover.webm', 'video/webm'], ['video/flyover.mp4', 'video/mp4']];
  const st = { video: null, failed: false, playing: false, plays: 0 };
  const warned = {};
  const warnOnce = (k, e) => { if (!warned[k]) { warned[k] = 1; try { console.warn('titlefly132 ' + k, e); } catch (x) { /* none */ } } };
  try {
    if (typeof GFX !== 'undefined') {
      if (GFX.FX && !GFX.FX.includes(FLAG)) GFX.FX.push(FLAG);
      if (typeof PRESETS !== 'undefined' && PRESETS.keep) PRESETS.keep(FLAG); else if (GFX[FLAG] === undefined) GFX[FLAG] = true;
    }
  } catch (e) { /* no GFX: a tool's page */ }

  const auto = () => { try { return !!navigator.webdriver && !/[?&]titlefly=1\b/.test(location.search); } catch (e) { return false; } };
  const wanted = () => typeof GFX !== 'undefined' && !!GFX[FLAG] && !GFX.reduceMotion && !st.failed && !auto();
  const titleUp = () => { const t = document.getElementById('title'); return !!t && !t.classList.contains('hidden'); };

  const CSS = `
#title video.tf132 { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; z-index: 0; background: #000; }
#title video.tf132[hidden] { display: none; }
#title .bg { z-index: 0; }
#title .title-inner { z-index: 2; }
#game.p131full #title .bg, #game.p131full #title video.tf132 { left: var(--p131-sx); top: var(--p131-sy); width: var(--p131-sw); height: var(--p131-sh); right: auto; bottom: auto; }
#game.p131full #title .title-inner { position: absolute; left: var(--p131-sx); top: var(--p131-sy); width: var(--p131-sw); height: var(--p131-sh); }
`;

  function build() {
    if (st.video || typeof document === 'undefined') return st.video;
    const title = document.getElementById('title'); if (!title) return null;
    const s = document.createElement('style'); s.id = 'tf132-style'; s.textContent = CSS; document.head.appendChild(s);
    const v = document.createElement('video');
    v.className = 'tf132'; v.muted = true; v.defaultMuted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
    v.setAttribute('muted', ''); v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true'); v.setAttribute('disablepictureinpicture', '');
    v.poster = 'img/title.jpg';
    for (const [src, type] of SRC) { const so = document.createElement('source'); so.src = src; so.type = type; v.appendChild(so); }
    // no format this browser can play, or a file it could not load: the painting stays, as it always was
    const fail = (e) => { st.failed = true; v.hidden = true; try { v.pause(); } catch (x) { /* none */ } warnOnce('video', e); };
    v.addEventListener('error', fail);
    const last = v.querySelector('source:last-child'); if (last) last.addEventListener('error', fail);
    v.addEventListener('playing', () => { st.playing = true; st.plays++; });
    v.addEventListener('pause', () => { st.playing = false; });
    const bg = title.querySelector('.bg');
    if (bg && bg.nextSibling) title.insertBefore(v, bg.nextSibling); else title.insertBefore(v, title.firstChild);
    st.video = v;
    return v;
  }

  // plays while the title is up and the switch is on; otherwise paused and hidden (the painting shows)
  function sync() {
    if (!wanted()) { if (st.video) { st.video.hidden = true; try { st.video.pause(); } catch (e) { /* none */ } } return; }
    const v = build(); if (!v) return;
    const up = titleUp();
    v.hidden = !up;
    if (up && v.paused) { const p = v.play(); if (p && p.catch) p.catch((e) => warnOnce('play', e)); }
    else if (!up && !v.paused) { try { v.pause(); } catch (e) { /* none */ } }
  }

  // ---- the Options row (Options -> Graphics & access)
  const ROW = 'gfx-titleFlyover132';
  function syncRow() { const b = typeof document !== 'undefined' && document.getElementById(ROW); if (!b) return; const on = !!GFX[FLAG]; b.textContent = on ? TX.on : TX.off; b.setAttribute('aria-pressed', on ? 'true' : 'false'); b.classList.toggle('sel', on); }
  function toggle() {
    GFX[FLAG] = !GFX[FLAG];
    try { if (typeof PRESETS !== 'undefined' && PRESETS.current) GFX.preset = PRESETS.current(); } catch (e) { /* none */ }
    try { if (GFX.changed) GFX.changed(); } catch (e) { /* none */ }
    syncRow(); sync();
  }

  function wire() {
    const title = document.getElementById('title');
    if (title && typeof MutationObserver === 'function') new MutationObserver(() => { try { sync(); } catch (e) { warnOnce('observe', e); } }).observe(title, { attributes: true, attributeFilter: ['class'] });
    try { if (typeof GFX !== 'undefined' && GFX.onChange) GFX.onChange(() => { syncRow(); sync(); }); } catch (e) { /* none */ }
    if (typeof renderAccessibilityMenu === 'function') {
      const _acc = renderAccessibilityMenu;
      renderAccessibilityMenu = function () {
        const r = _acc.apply(this, arguments);
        try {
          const grid = document.querySelector('#modal-panel .ctl-grid');
          if (grid && !document.getElementById(ROW)) {
            const lab = document.createElement('span'); lab.className = 'gfx-label'; lab.appendChild(document.createTextNode(TX.optLabel + ' '));
            const sm = document.createElement('small'); sm.className = 'muted'; sm.textContent = TX.optHint; lab.appendChild(sm);
            const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = ROW; b.type = 'button'; b.setAttribute('aria-label', TX.optLabel);
            b.onclick = () => toggle();
            grid.appendChild(lab); grid.appendChild(b); syncRow();
          }
        } catch (e) { warnOnce('row', e); }
        return r;
      };
    }
    // the browser may wait for a first touch before it plays even a silent video: try again on the first one
    const kick = () => { try { sync(); } catch (e) { /* none */ } };
    document.addEventListener('pointerdown', kick, { once: true, passive: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { if (st.video) try { st.video.pause(); } catch (e) { /* none */ } } else kick(); });
    sync();
  }
  if (typeof document !== 'undefined') { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire(); }

  return { FLAG, TX, SRC, state: st, sync, toggle, wanted };
})();
if (typeof window !== 'undefined') window.TITLEFLY132 = TITLEFLY132;
