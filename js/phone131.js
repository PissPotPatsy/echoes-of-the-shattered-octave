// Phase 131: the phone layout (the owner, 3 Dec 2026: "The section that starts with char and ends with weapon needs some
// work so that I can play on my phone without touching anything important or covering my phone screen").
//
// With the touch controls on and the switch on (Options -> Controls -> Phone layout, on by default):
//  - The bar's eleven buttons (CHAR ... WEAPON) are not drawn and do not answer a touch. A Menu button opens a sheet of
//    large buttons for the same things (Murmur and Save included); a Weapon button swaps the weapon in one tap. Touching
//    the bar now steers (left half) or looks (right half), as the picture above it does.
//  - Where the screen is wider than the picture (a phone held sideways leaves a dark strip at each side), the controls
//    move into those strips: the stick and the Menu and Weapon buttons on the left, Strike, Use, Run, Throw, Songs and
//    the buttons that come and go on the right. Nothing sits on the picture. A finger anywhere in the left strip is the
//    stick; a drag in the right strip turns the view (a tap there does nothing, so a resting thumb never strikes).
//  - Where there is no strip (a tablet), the buttons stay over the picture as before and Menu and Weapon sit at its top
//    right.
// Switched off, the game is exactly as it was. Nothing here touches saves, the world or any random stream.
(function () {
  'use strict';
  const TX = {
    menu: 'Menu', weapon: 'Weapon', title: 'Menu', close: 'Close',
    menuAria: 'Open the menu: character, inventory, songs, log, map, rest, names, help and saving',
    weaponAria: 'Change to the next weapon',
    opt: 'Phone layout', optHint: 'the buttons beside the picture, and one Menu button in place of the buttons on the bar',
    on: 'On', off: 'Off',
    labels: { CHAR: 'Character', INV: 'Inventory', SONG: 'Song-book', LOG: 'Logbook', MAP: 'Map', REST: 'Rest', NAMES: 'Names', HELP: 'How to play', MURMUR: 'Murmur', SAVE: 'Save and options' },
  };
  const KEY = 'octave-phone131';
  const GAP = 6, MINROOM = 60;
  const st = { side: false, over: false, shown: false, room: 0, btn: 0, cols: 2, loc: 'en', built: false, sheets: 0 };
  const $ = (s) => document.querySelector(s);
  const hasG = () => typeof G !== 'undefined' && G && G.opts;

  function wanted() {
    if (!hasG()) return true;
    if (typeof G.opts.phoneLayout !== 'boolean') { let v = true; try { const s = localStorage.getItem(KEY); if (s === '0') v = false; } catch (e) { /* private mode */ } G.opts.phoneLayout = v; }
    return G.opts.phoneLayout;
  }
  function setWanted(v) { if (!hasG()) return; G.opts.phoneLayout = !!v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* private mode */ } layout(); }
  function on() { return hasG() && !!G.touchMode && wanted(); }

  const CSS = `
#p131-left, #p131-pad-l, #p131-pad-r { display: none; }
#game.p131on #p131-left.on { display: flex; }
#p131-left { position: absolute; z-index: 3; gap: 1.2cqw; }
#game.p131over #p131-left { top: 2cqh; right: 1.5cqw; flex-direction: row; }
#p131-left .tb { font-family: var(--font-sc); color: var(--gold); background: radial-gradient(circle at 40% 35%, rgba(60,45,30,.82), rgba(20,14,9,.82)); border: 2px solid; border-color: var(--edge-l) var(--edge-d) var(--edge-d) var(--edge-l); border-radius: 50%; width: 7.5cqw; height: 12cqh; font-size: 1.5cqw; touch-action: none; user-select: none; -webkit-user-select: none; padding: 0; }
#p131-left .tb.held { filter: brightness(1.5); transform: scale(.95); }
#game.p131side { overflow: visible; }
#game.p131side #p131-left { top: var(--p131-gap); right: calc(100% + var(--p131-gap)); width: calc(var(--p131-room) - 2 * var(--p131-gap)); flex-direction: row; flex-wrap: wrap; justify-content: center; gap: var(--p131-gap); }
#game.p131side #p131-left .tb { width: var(--p131-btn-l); height: var(--p131-btn-l); font-size: calc(var(--p131-btn-l) * .2); }
#p131-pad-l::after { content: ''; position: absolute; left: 50%; top: 68%; width: min(76%, 26vh); aspect-ratio: 1; transform: translate(-50%, -50%); border-radius: 50%; border: 2px solid rgba(217,164,65,.22); background: radial-gradient(circle, rgba(217,164,65,.10) 0 22%, transparent 23%); pointer-events: none; transition: opacity .2s; }
#game:has(#t-stick.on) #p131-pad-l::after { opacity: 0; }
#game.p131side #p131-pad-l.on, #game.p131side #p131-pad-r.on { display: block; position: absolute; top: 0; bottom: 0; width: var(--p131-room); z-index: 2; touch-action: none; }
#game.p131side #p131-pad-l { right: 100%; }
#game.p131side #p131-pad-r { left: 100%; }
#game.p131side #touchui { left: calc(100% + var(--p131-gap)) !important; right: auto !important; top: auto !important; bottom: var(--p131-gap) !important; width: calc(var(--p131-room) - 2 * var(--p131-gap)); grid-template-columns: repeat(var(--p131-cols), var(--p131-btn)) !important; gap: var(--p131-gap) !important; justify-content: center; align-content: end; align-items: center !important; }
#game.p131side #touchui .tb, #game.p131side #touchui .tb.small, #game.p131side #touchui .tb.big { width: var(--p131-btn) !important; height: var(--p131-btn) !important; font-size: calc(var(--p131-btn) * .22) !important; padding: 0; order: 0; }
#game.p131side #touchui #t-song { order: 10; } #game.p131side #touchui #t-throw { order: 11; }
#game.p131side #touchui #t-run { order: 12; } #game.p131side #touchui #t-use { order: 13; grid-column: -2 / -1; }
#game.p131side #touchui #t-atk { order: 20; grid-column: 1 / -1; width: 100% !important; height: calc(var(--p131-btn) * 1.2) !important; border-radius: 999px; font-size: calc(var(--p131-btn) * .26) !important; }
#game.cine24 #p131-left, #game.cine24 #p131-pad-l, #game.cine24 #p131-pad-r, #game.p7-photo #p131-left { visibility: hidden !important; }
.p131-sheet { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.4cqh 1.6cqw; margin-top: 1.5cqh; }
.p131-sheet .dfbtn { min-height: 13cqh; font-size: 2.8cqw; width: 100%; }
#modal-panel:has(.p131-sheet) { width: 70cqw; }
`;

  function build() {
    if (st.built) return true;
    const game = $('#game'); if (!game || typeof tbtn !== 'function') return false;
    const style = document.createElement('style'); style.id = 'p131-style'; style.textContent = CSS; document.head.appendChild(style);
    const left = document.createElement('div'); left.id = 'p131-left';
    left.innerHTML = `<button id="p131-menu" class="tb" aria-label="${TX.menuAria}">${TX.menu}</button><button id="p131-wep" class="tb" aria-label="${TX.weaponAria}">${TX.weapon}</button>`;
    const padL = document.createElement('div'); padL.id = 'p131-pad-l';
    const padR = document.createElement('div'); padR.id = 'p131-pad-r';
    const ui = $('#touchui');
    game.insertBefore(padL, ui); game.insertBefore(padR, ui); game.insertBefore(left, ui);
    tbtn('#p131-menu', null, openSheet);
    tbtn('#p131-wep', null, () => { if (typeof cycleWeapon === 'function') cycleWeapon(1); });
    pad(padL, true); pad(padR, false);
    st.built = true;
    return true;
  }

  // the strips beside the picture: the left one is the stick, the right one turns the view
  function pad(el, isLeft) {
    el.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType === 'mouse') return;
      ev.preventDefault();
      try { Audio_.init(); Audio_.resume(); } catch (e) { /* sound comes later */ }
      if (G.state !== 'play' || !G.touchMode) return;
      try { el.setPointerCapture(ev.pointerId); } catch (e) { /* fine */ }
      if (isLeft && TS.stick !== null) return;          // one stick at a time
      if (!isLeft && TS.lookId !== null) return;
      touchBegin(ev, canvasPos(ev), isLeft);
    });
    el.addEventListener('pointermove', (ev) => { if (ev.pointerType !== 'mouse') touchMove(ev); });
    const end = (ev) => {
      if (ev.pointerType === 'mouse') return;
      if (!isLeft && ev.pointerId === TS.lookId) { TS.lookId = null; return; }   // a rest or a drag here, never a strike
      touchEnd(ev);
    };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  }

  function label(t) { return TX.labels[t] || (t.charAt(0) + t.slice(1).toLowerCase()); }
  function openSheet() {
    if (typeof G === 'undefined' || G.state !== 'play') return;
    const items = (typeof HUD_BTNS !== 'undefined' ? HUD_BTNS : []).filter((b) => b.t !== 'WEAPON');
    G.state = 'panel';
    const html = `<h2>${TX.title}</h2><button class="dfbtn small close" id="x">${TX.close}</button><div class="p131-sheet">${items.map((b, i) => `<button class="dfbtn" data-p131="${i}">${label(b.t)}</button>`).join('')}</div>`;
    openModal(html, 'p131menu'); st.sheets++; sync(true);
    $('#x').onclick = () => { closeModal(); G.state = 'play'; };
    document.querySelectorAll('[data-p131]').forEach((el) => {
      el.onclick = () => {
        const b = items[+el.dataset.p131]; if (!b) return;
        try { Audio_.sfx.ui(); } catch (e) { /* silent */ }
        // the bar's buttons were pressed during play; the panel ones open over this sheet, the rest act on the world
        closeModal(); G.state = 'play'; b.f();
      };
    });
    xlate($('#modal-panel'));
  }

  function xlate(root) { try { if (root && typeof ACCESS !== 'undefined' && ACCESS.locale !== 'en') ACCESS.translateTree(root); } catch (e) { /* English stays */ } }

  function measure() {
    const game = $('#game'); if (!game) return;
    const r = game.getBoundingClientRect(), W = document.documentElement.clientWidth || window.innerWidth;
    const room = Math.floor((W - r.width) / 2);
    let cols = 2, btn = Math.floor((room - 3 * GAP) / 2);
    if (btn < 40) { cols = 1; btn = room - 2 * GAP; }
    btn = Math.max(36, Math.min(72, btn, Math.floor((r.height - 8 * GAP) / 6.4)));
    st.room = room; st.cols = cols; st.btn = btn; st.h = r.height;
    return room >= MINROOM;
  }

  function layout() {
    if (!build()) return;
    const game = $('#game'), want = on(), roomy = want && measure();
    st.side = want && !!roomy; st.over = want && !roomy;
    game.classList.toggle('p131on', want); game.classList.toggle('p131side', st.side); game.classList.toggle('p131over', st.over);
    if (st.side) { game.style.setProperty('--p131-room', st.room + 'px'); game.style.setProperty('--p131-gap', GAP + 'px'); game.style.setProperty('--p131-btn-l', st.btn + 'px'); game.style.setProperty('--p131-cols', String(st.cols)); st.fitN = -1; fit(); }
    const m = $('#p131-menu'); if (m) { if (want) m.setAttribute('data-flourish-target', 'inventory'); else m.removeAttribute('data-flourish-target'); }
    sync(true);
  }

  // the right strip holds Strike under two columns of buttons; buttons that come and go (Body, Cover, Purse, Hook, Bash,
  // the fork, the mode) shrink the rest so that all of them fit the strip's height
  function fit() {
    if (!st.side) return;
    let n = 0; const ui = $('#touchui'); if (ui) for (const el of ui.children) if (el.id !== 't-atk' && !el.hidden) n++;
    if (n === st.fitN) return; st.fitN = n;
    const rows = Math.ceil((n + (st.cols > 1 ? 1 : 0)) / st.cols), room = (st.h - GAP * (rows + 2)) / (rows + 1.2);
    const btn = Math.max(30, Math.floor(Math.min(st.btn, room)));
    $('#game').style.setProperty('--p131-btn', btn + 'px'); st.fitBtn = btn;
  }

  // shown only in play, written only when it changes
  function sync(force) {
    if (!st.built || !hasG()) return;
    const show = G.state === 'play' && on();
    if (show !== st.shown || force) {
      st.shown = show;
      for (const id of ['#p131-left', '#p131-pad-l', '#p131-pad-r']) { const el = $(id); if (el) el.classList.toggle('on', show); }
    }
    if (on() !== (st.side || st.over)) layout();
    if (show) fit();
    const loc = typeof ACCESS !== 'undefined' ? ACCESS.locale : 'en';
    if (loc !== st.loc) { st.loc = loc; xlate($('#p131-left')); }
  }

  function controlsRow() {
    const grid = document.querySelector('#modal-panel .ctl-grid'); if (!grid || $('#c-p131')) return;
    const a = document.createElement('span'); a.innerHTML = `${TX.opt} <small class="muted">${TX.optHint}</small>`;
    const b = document.createElement('button'); b.className = 'dfbtn small'; b.id = 'c-p131'; b.textContent = wanted() ? TX.on : TX.off;
    b.onclick = () => { setWanted(!wanted()); b.textContent = wanted() ? TX.on : TX.off; xlate(b); };
    grid.appendChild(a); grid.appendChild(b); xlate(a); xlate(b);
  }

  function wire() {
    if (typeof window.controlsTick === 'function') { const _ct = window.controlsTick; window.controlsTick = function () { const r = _ct.apply(this, arguments); try { sync(false); } catch (e) { /* the old controls carry on */ } return r; }; }
    if (typeof window.setTouchMode === 'function') { const _tm = window.setTouchMode; window.setTouchMode = function () { const r = _tm.apply(this, arguments); try { layout(); } catch (e) { /* as before */ } return r; }; }
    if (typeof window.renderControls === 'function') { const _rc = window.renderControls; window.renderControls = function () { const r = _rc.apply(this, arguments); try { controlsRow(); } catch (e) { /* the panel stays as it was */ } return r; }; }
    window.addEventListener('resize', () => { try { layout(); } catch (e) { /* next frame */ } });
    window.addEventListener('orientationchange', () => setTimeout(() => { try { layout(); } catch (e) { /* next frame */ } }, 250));
    layout();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();

  window.PHONE131 = { TX, on, wanted, setWanted, layout, fit, openSheet, label, state: st, side: () => st.side, over: () => st.over };
})();
