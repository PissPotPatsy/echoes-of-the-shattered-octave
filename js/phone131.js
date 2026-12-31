// Phase 131: the phone layout. The owner, 3 Dec 2026: "The section that starts with char and ends with weapon needs some
// work so that I can play on my phone without touching anything important or covering my phone screen", then, on seeing a
// first version with the buttons in dark strips beside the picture: "I do not like the black strips on the side it must be
// a full screen game. Just put the strike, use, block, murmer or sing where its easily reachable with my left thumb.
// anything else that is not immediately necessary can be a smaller section that expands when clicked on." He chose the
// layout "stick left, actions above it" (as in the mobile shooters' left-side fire button) and a real Block.
//
// With the touch controls on and Options -> Controls -> "Phone layout" on (the default):
//  ON A PHONE HELD SIDEWAYS (a screen at least 1.75 times as wide as it is tall):
//  - The picture fills the whole screen. The view above the stone bar is 320 by 150, almost a phone's shape, so it is
//    scaled to cover the screen (a sliver is trimmed top and bottom, or at the sides on a squarer phone) and the bar falls
//    below the screen. Every layer (the CPU view, both GPU layers and the HUD layer) gets the same box, so nothing drawn
//    on them moves against anything else, and touches map as before.
//  - What the bar showed comes back small, drawn over the top of the picture: the compass at the top in the middle, with
//    the quest marks and the objective's star and its name under it; the timers under that; health, stamina, voice and
//    noise as four thin bars at the top right, with the weapon, the day and the hour.
//  - The thumbs (the owner moved the buttons to the right at 7:14 pm): the stick floats wherever it lands on the left of the screen (a faint ring shows its home at the
//    bottom left); Strike (big, tap to thrust, swipe to slash), Block (hold to keep the guard up), Use, and Sing (a tap
//    sings the last song again, the Murmur at first; a long press opens the Song-book) sit in an arc at the bottom right. Buttons
//    that come and go (Body, Purse, Cover, Hook, Bash, Mode, the fork) appear beside the arc only when they apply. The
//    right thumb turns the view anywhere on the right that is not a button.
//  - Top left: the Menu; at the bottom, right of the stick's home, "+" (5 Dec). The Menu is a sheet of large buttons for Character, Inventory, Song-book, Logbook, Map, Rest, Names, How to
//    play, Murmur, Save and options) and "+", a small tray that opens with Run, Throw, Weapon, the Song-book, and (5 Dec, the
//    owner: "yes add the buttons to the phones tray") the Lantern and the Pony, which had only keys (U and X).
//  - The right thumb turns the view anywhere on the right of the screen; a tap there uses or strikes, as before.
//  ON A TABLET (no room for a full picture without cutting off its sides): the buttons stay over the picture as before,
//  the bar's eleven buttons give way to Menu and Weapon at the top right, and a touch on the bar steers or looks.
//  BLOCK, HOWEVER THE PHONE IS HELD (Phase 230): it was only on the full picture. Held upright it stands under the picture,
//  below Strike, the size of a thumb; on a tablet, or with the phone layout switched off, beside Strike in the picture. One
//  button, one press, held (js/guard230.js); the thumb that holds it may slide to turn the view, since the guard only faces
//  the way you look [PROPOSED].
// Switched off, the game is otherwise as it was. Nothing here touches saves, the world or any random stream.
(function () {
  'use strict';
  const TX = {
    menu: 'Menu', weapon: 'Weapon', title: 'Menu', paces: '{0} paces', pace: '1 pace', close: 'Close', block: 'Block', sing: 'Sing', songbook: 'Songs',
    menuAria: 'Open the menu: character, inventory, songs, log, map, rest, names, help and saving',
    weaponAria: 'Change to the next weapon',
    blockAria: 'Hold to keep your guard up',
    singAria: 'Tap to sing the last song again; hold to open the Song-book',
    moreAria: 'More: run, throw, weapon, the Song-book, the lantern and the pony',
    lantern: 'Lantern', lanternAria: 'Light or douse your lantern', pony: 'Pony', ponyAria: 'Get up on your pony, or down off her',
    opt: 'Phone layout', optHint: 'the picture fills the screen, the buttons under the left thumb, and one Menu button in place of the buttons on the bar',
    on: 'On', off: 'Off',
    labels: { CHAR: 'Character', INV: 'Inventory', SONG: 'Song-book', LOG: 'Logbook', MAP: 'Map', REST: 'Rest', NAMES: 'Names', HELP: 'How to play', MURMUR: 'Murmur', SAVE: 'Save and options' },
  };
  const KEY = 'octave-phone131';
  const WIDE = 1.75;                                   // a screen this much wider than tall gets the full picture
  const CORE = ['t-atk', 't-use', 't-run', 't-throw', 't-song'];
  const st = { full: false, over: false, shown: false, built: false, loc: 'en', sheets: 0, vis: null, geo: null,
    homes: new Map(), ctxIds: '', blockHeld: false, slide: null, alone: null, lastSong: null, singT: 0, singHold: false, tray: false, trayT: 0, u: 1 };
  const $ = (s) => document.querySelector(s);
  const hasG = () => typeof G !== 'undefined' && G && G.opts;

  function wanted() {
    if (!hasG()) return true;
    if (typeof G.opts.phoneLayout !== 'boolean') { let v = true; try { if (localStorage.getItem(KEY) === '0') v = false; } catch (e) { /* private mode */ } G.opts.phoneLayout = v; }
    return G.opts.phoneLayout;
  }
  function setWanted(v) { if (!hasG()) return; G.opts.phoneLayout = !!v; try { localStorage.setItem(KEY, v ? '1' : '0'); } catch (e) { /* private mode */ } layout(); }
  function on() { return hasG() && !!G.touchMode && wanted(); }

  const CSS = `
#p131-left, #p131-hud { display: none; }
#game.p131over #p131-left.on { display: flex; }
#p131-left { position: absolute; z-index: 3; gap: 1.2cqw; top: 2cqh; right: 1.5cqw; flex-direction: row; }
#p131-left .tb, #p131-hud .tb { font-family: var(--font-sc); color: var(--gold); background: radial-gradient(circle at 40% 35%, rgba(60,45,30,.72), rgba(20,14,9,.72)); border: 2px solid; border-color: var(--edge-l) var(--edge-d) var(--edge-d) var(--edge-l); border-radius: 50%; touch-action: none; user-select: none; -webkit-user-select: none; padding: 0; line-height: 1.05; }
#p131-left .tb { width: 7.5cqw; height: 12cqh; font-size: 1.5cqw; }
#p131-left .tb.held { filter: brightness(1.5); transform: scale(.95); }
#p131-hud .tb.held { filter: brightness(1.5); transform: translate(-50%, -50%) scale(.95); }
#p131-hud .tb.lit { color: #1a130d; background: radial-gradient(circle at 40% 35%, #f0d890, #b07d2e); }
#game.p131full { overflow: visible; }
#game.p131full > canvas, #game.p131full > #fx { left: var(--p131-cx) !important; top: var(--p131-cy) !important; width: var(--p131-cw) !important; height: var(--p131-ch) !important; right: auto !important; bottom: auto !important; }
#game.p131full #cine14-veil { left: var(--p131-cx) !important; top: var(--p131-cy) !important; width: var(--p131-cw) !important; height: var(--p131-vh) !important; right: auto !important; bottom: auto !important; inset: auto; }
#game.p131full #touchui { display: none !important; }
#game.p131full #msgs { left: calc(var(--p131-sx) + 12px); top: calc(var(--p131-sy) + var(--p131-mt, 60px)); }
#game.p131full #p131-hud.on { display: block; }
#p131-hud { position: absolute; z-index: 3; left: var(--p131-sx); top: var(--p131-sy); width: var(--p131-sw); height: var(--p131-sh); pointer-events: none; }
#p131-hud .tb { position: absolute; pointer-events: auto; transform: translate(-50%, -50%); }
#p131-hud .tb[hidden] { display: none; }
#p131-hud .tb small { display: block; font-size: .72em; opacity: .8; font-family: var(--font-body); font-variant: normal; text-transform: none; letter-spacing: 0; }
#p131-ring { position: absolute; border-radius: 50%; border: 2px solid rgba(217,164,65,.28); background: radial-gradient(circle, rgba(217,164,65,.12) 0 24%, transparent 25%); transform: translate(-50%, -50%); pointer-events: none; transition: opacity .2s; }
#game:has(#t-stick.on) #p131-ring { opacity: 0; }
#p131-tray { position: absolute; left: 0; top: 0; display: none; pointer-events: none; }
#p131-hud.tray #p131-tray { display: block; }
#game.cine24 #p131-left, #game.cine24 #p131-hud, #game.p7-photo #p131-left, #game.p7-photo #p131-hud, #game.cine24 #p131-block, #game.p7-photo #p131-block { visibility: hidden !important; }
#game > #p131-block { display: none; position: absolute; z-index: 3; right: 25.4cqw; top: 58cqh; width: 9.5cqw; height: 15.2cqh; font-family: var(--font-sc); font-size: 1.8cqw; color: var(--gold); background: radial-gradient(circle at 40% 35%, rgba(60,45,30,.82), rgba(20,14,9,.82)); border: 2px solid; border-color: var(--edge-l) var(--edge-d) var(--edge-d) var(--edge-l); border-radius: 50%; padding: 0; touch-action: none; user-select: none; -webkit-user-select: none; }
#game > #p131-block.on { display: block; }
#game > #p131-block.held { filter: brightness(1.5); transform: scale(.95); }
@media (max-aspect-ratio: 1/1) {
  #game.touchmode { overflow: visible; }
  #game > #p131-block { right: 3cqw; top: calc(100% + 1.2cqw); width: 17cqw; height: 17cqw; font-size: 4cqw; }
}
.p131-sheet { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.4cqh 1.6cqw; margin-top: 1.5cqh; }
.p131-sheet .dfbtn { min-height: 13cqh; font-size: 2.8cqw; width: 100%; }
#modal-panel:has(.p131-sheet) { width: 70cqw; }
`;

  function el(tag, attrs, html) { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) e.setAttribute(k, v); if (html != null) e.innerHTML = html; return e; }
  function build() {
    if (st.built) return true;
    const game = $('#game'), ui = $('#touchui'); if (!game || !ui || typeof tbtn !== 'function') return false;
    document.head.appendChild(el('style', { id: 'p131-style' }, CSS));
    // the tablet's two buttons
    const left = el('div', { id: 'p131-left' }, `<button id="p131-menu" class="tb" aria-label="${TX.menuAria}">${TX.menu}</button><button id="p131-wep" class="tb" aria-label="${TX.weaponAria}">${TX.weapon}</button>`);
    // the phone's layer, the size of the screen
    const hud = el('div', { id: 'p131-hud' });
    hud.appendChild(el('div', { id: 'p131-ring' }));
    hud.appendChild(el('button', { id: 'p131-menu2', class: 'tb', 'aria-label': TX.menuAria }, TX.menu));
    hud.appendChild(el('button', { id: 'p131-more', class: 'tb', 'aria-label': TX.moreAria }, '+'));
    hud.appendChild(el('button', { id: 'p131-block', class: 'tb', 'aria-label': TX.blockAria }, TX.block));
    hud.appendChild(el('button', { id: 'p131-sing', class: 'tb', 'aria-label': TX.singAria }, `${TX.sing}<small id="p131-sing-n"></small>`));
    const tray = el('div', { id: 'p131-tray' });
    tray.appendChild(el('button', { id: 'p131-wep2', class: 'tb', 'aria-label': TX.weaponAria }, TX.weapon));
    tray.appendChild(el('button', { id: 'p131-lamp', class: 'tb', 'aria-label': LANTERN226.TX.aria }, `${TX.lantern}<small id="p131-lamp-n"></small>`));
    tray.appendChild(el('button', { id: 'p131-pony', class: 'tb', 'aria-label': TX.ponyAria }, TX.pony));
    hud.appendChild(tray);
    game.insertBefore(left, ui); game.insertBefore(hud, ui);
    tbtn('#p131-menu', null, openSheet); tbtn('#p131-menu2', null, openSheet);
    tbtn('#p131-wep', null, swapWeapon); tbtn('#p131-wep2', null, () => { swapWeapon(); closeTray(); });
    tbtn('#p131-more', null, () => { st.tray = !st.tray; st.trayT = 0; hud.classList.toggle('tray', st.tray); });
    // the lantern, as the U key does (js/lighting.js LANTERN226): a tap lights it or puts it out, held it is set down
    const lp = LANTERN226.press(true); tbtn('#p131-lamp', () => { if (G.state === 'play') lp.start(); }, () => { if (G.state === 'play') lp.end(); closeTray(); });
    $('#p131-lamp').addEventListener('pointercancel', () => lp.drop());
    tbtn('#p131-pony', null, () => { pony(); closeTray(); });
    // Block: the press turns a blow aside in its first instant, and held it halves the rest (js/guard230.js)
    const bl = $('#p131-block'), off = () => { if (st.blockHeld) { st.blockHeld = false; st.slide = null; GUARD230.release('touch'); } };
    tbtn('#p131-block', () => { st.blockHeld = true; GUARD230.press('touch'); }, null);
    bl.addEventListener('pointerup', off); bl.addEventListener('pointercancel', off); bl.addEventListener('lostpointercapture', off);
    // the thumb on it slides to turn the view: a guard is only good for what you are looking at, and that thumb is busy
    bl.addEventListener('pointermove', (ev) => {
      if (!st.blockHeld || G.state !== 'play') return;
      const q = st.slide; st.slide = { id: ev.pointerId, x: ev.clientX, y: ev.clientY }; if (!q || q.id !== ev.pointerId) return;
      const k = 900 / Math.max(300, $('#view').getBoundingClientRect().width); look((ev.clientX - q.x) * 1.3 * k, (ev.clientY - q.y) * 1.3 * k);   // as js/game.js touchMove has it
    });
    bl.addEventListener('pointerdown', (ev) => { st.slide = { id: ev.pointerId, x: ev.clientX, y: ev.clientY }; });
    // Sing: a tap sings the last song again, a long press opens the Song-book
    const sg = $('#p131-sing');
    tbtn('#p131-sing', () => { st.singT = performance.now(); st.singHold = false; }, () => { if (!st.singHold) singAgain(); });
    sg.addEventListener('pointerup', () => { st.singT = 0; }); sg.addEventListener('pointercancel', () => { st.singT = 0; });
    if (typeof castSong === 'function') { const _cs = castSong; castSong = function (id) { if (typeof id === 'string' && typeof SONGS !== 'undefined' && SONGS[id]) st.lastSong = id; return _cs.apply(this, arguments); }; }
    st.built = true;
    return true;
  }
  function swapWeapon() { if (typeof cycleWeapon === 'function') cycleWeapon(1); }
  // the pony, as the X key does (js/mounts84.js: up when she is by you, down when you ride)
  function pony() { try { if (typeof MOUNTS84 !== 'undefined' && G.state === 'play' && MOUNTS84.pony()) MOUNTS84.getUp(); } catch (e) { /* no pony */ } }
  function closeTray() { st.tray = false; const h = $('#p131-hud'); if (h) h.classList.remove('tray'); }
  function songNow() {
    const known = (G.player && G.player.songs) || [];
    if (st.lastSong && known.includes(st.lastSong)) return st.lastSong;
    return known.includes('murmur') ? 'murmur' : known[0] || null;
  }
  function singAgain() { const id = songNow(); if (id && typeof castSong === 'function') castSong(id); }
  function openBook() { if (G.state !== 'play' || typeof renderSongs !== 'function') return; G.state = 'panel'; renderSongs(); }

  function label(t) { return TX.labels[t] || (t.charAt(0) + t.slice(1).toLowerCase()); }
  function openSheet() {
    if (typeof G === 'undefined' || G.state !== 'play') return;
    const items = (typeof HUD_BTNS !== 'undefined' ? HUD_BTNS : []).filter((b) => b.t !== 'WEAPON');
    G.state = 'panel'; closeTray();
    const html = `<h2>${TX.title}</h2><button class="dfbtn small close" id="x">${TX.close}</button><div class="p131-sheet">${items.map((b, i) => `<button class="dfbtn" data-p131="${i}">${label(b.t)}</button>`).join('')}</div>`;
    openModal(html, 'p131menu'); st.sheets++; sync(true);
    $('#x').onclick = () => { closeModal(); G.state = 'play'; };
    document.querySelectorAll('[data-p131]').forEach((b) => {
      b.onclick = () => {
        const it = items[+b.dataset.p131]; if (!it) return;
        try { Audio_.sfx.ui(); } catch (e) { /* silent */ }
        closeModal(); G.state = 'play'; it.f();      // as the bar's button did, pressed in play
      };
    });
    xlate($('#modal-panel'));
  }
  function xlate(root) { try { if (root && typeof ACCESS !== 'undefined' && ACCESS.locale !== 'en') ACCESS.translateTree(root); } catch (e) { /* English stays */ } }

  // ---- where everything goes
  function measure() {
    const game = $('#game'); if (!game) return null;
    const r = game.getBoundingClientRect(), W = document.documentElement.clientWidth || window.innerWidth, H = document.documentElement.clientHeight || window.innerHeight;
    const cw = Math.max(W, H * 320 / 150), ch = cw * 200 / 320, vh = cw * 150 / 320;
    const left = (W - cw) / 2, top = (H - vh) / 2;
    return { W, H, gx: r.left, gy: r.top, cw, ch, left, top, wide: W / H >= WIDE,
      vis: { x0: -left / cw * 320, x1: (W - left) / cw * 320, y0: -top / ch * 200, y1: (H - top) / ch * 200 } };
  }
  // the left thumb's places, in screen pixels from the bottom-left corner, for a phone 412 pixels tall: [x, y up, radius]
  // (5 Dec 2026, the owner: "put the + button at the bottom and bring the buttons on the right down close to the bottom but
  // in the same format") the arc on the right, and the buttons that come and go round it, stand 116 lower than on 3 Dec, Strike
  // a thumb's width off the bottom; "+" sits at the bottom just right of the stick's home, and its tray opens along the bottom
  const SPOT = { ring: [84, 86, 62], block: [62, 80, 30], strike: [158, 74, 44], use: [126, 170, 30], sing: [48, 154, 30],
    menu: [30, 381, 22], more: [176, 30, 22] };
  const CTX = [[236, 40], [244, 116], [222, 192], [176, 252], [112, 256], [300, 40], [312, 116]];
  // (3 Dec 2026, 7:14 pm, the owner: "move the buttons from the left to the right side please") Strike, Block, Use, Sing
  // and the buttons that come and go stand on the right, mirrored (R); the stick's home, Menu and "+" stay on the left
  function place(id, spot, u, H, R) { const e = document.getElementById(id); if (!e) return; const [x, y, r] = spot; e.style.left = Math.round(R ? st.geo.W - x * u : x * u) + 'px'; e.style.top = Math.round(H - y * u) + 'px'; if (r) { e.style.width = e.style.height = Math.round(2 * r * u) + 'px'; e.style.fontSize = Math.round(r * u * (r > 40 ? 0.42 : 0.5)) + 'px'; } }
  function adopt() {
    // the core buttons and any that other modules put in #touchui, moved into the phone's layer (and back when it ends)
    const hud = $('#p131-hud'), ui = $('#touchui'); if (!hud || !ui) return;
    for (const b of Array.from(ui.children)) {
      if (!b.id || !b.classList.contains('tb')) continue;
      if (!st.homes.has(b.id)) st.homes.set(b.id, true);
      (b.id === 't-run' || b.id === 't-throw' || b.id === 't-song' ? $('#p131-tray') : hud).appendChild(b);
    }
  }
  function giveBack() {
    const ui = $('#touchui'); if (!ui) return;
    for (const id of Array.from(st.homes.keys())) { const b = document.getElementById(id); if (!b) continue; b.style.left = b.style.top = b.style.width = b.style.height = b.style.fontSize = ''; ui.appendChild(b); }
    st.homes.clear(); st.ctxIds = '';
  }
  function arrange() {
    const g = st.geo; if (!g) return;
    const u = Math.max(0.8, Math.min(1.5, g.H / 412)); st.u = u;
    place('p131-ring', SPOT.ring, u, g.H); place('t-atk', SPOT.strike, u, g.H, true); place('p131-block', SPOT.block, u, g.H, true);
    place('t-use', SPOT.use, u, g.H, true); place('p131-sing', SPOT.sing, u, g.H, true); place('p131-menu2', SPOT.menu, u, g.H); place('p131-more', SPOT.more, u, g.H);
    ['t-run', 't-throw', 'p131-wep2', 't-song', 'p131-lamp', 'p131-pony'].forEach((id, i) => place(id, [230 + i * 54, 30, 22], u, g.H));
    st.ctxIds = '-'; arrangeCtx();
  }
  function arrangeCtx() {
    if (!st.full || !st.geo) return;
    const hud = $('#p131-hud'); if (!hud) return;
    const vis = Array.from(hud.children).filter((b) => b.classList && b.classList.contains('tb') && b.id && !CORE.includes(b.id) && !b.id.startsWith('p131') && !b.hidden);
    const ids = vis.map((b) => b.id).join(',');
    if (ids === st.ctxIds) return; st.ctxIds = ids;
    vis.forEach((b, i) => { const s = CTX[Math.min(i, CTX.length - 1)]; place(b.id, [s[0], s[1], 24], st.u, st.geo.H, true); });
  }

  function layout() {
    if (!build()) return;
    const game = $('#game'), want = on(), g = want ? measure() : null;
    const full = !!(want && g && g.wide), over = !!(want && !full);
    const was = st.full;
    st.full = full; st.over = over; st.geo = full ? g : null; st.vis = full ? g.vis : null;
    game.classList.toggle('p131on', want); game.classList.toggle('p131full', full); game.classList.toggle('p131over', over);
    if (full) {
      const set = (k, v) => game.style.setProperty(k, (Math.round(v * 100) / 100) + 'px');
      set('--p131-cx', g.left - g.gx); set('--p131-cy', g.top - g.gy); set('--p131-cw', g.cw); set('--p131-ch', g.ch); set('--p131-vh', g.cw * 150 / 320);
      set('--p131-sx', -g.gx); set('--p131-sy', -g.gy); set('--p131-sw', g.W); set('--p131-sh', g.H);
      { const b = $('#p131-block'), h = $('#p131-hud'); if (b.parentNode !== h) h.appendChild(b); } adopt(); arrange();
    } else { const b = $('#p131-block'); if (b.parentNode !== game) { b.style.left = b.style.top = b.style.width = b.style.height = b.style.fontSize = ''; game.insertBefore(b, $('#touchui')); } if (was) { giveBack(); closeTray(); } }
    for (const id of ['#p131-menu', '#p131-menu2']) { const m = $(id); if (m) { if (want && (id === '#p131-menu2') === full) m.setAttribute('data-flourish-target', 'inventory'); else m.removeAttribute('data-flourish-target'); } }
    sync(true);
  }

  // shown only in play, written only when it changes
  function sync(force) {
    if (!st.built || !hasG()) return;
    const show = G.state === 'play' && on();
    if (show !== st.shown || force) {
      st.shown = show;
      for (const id of ['#p131-left', '#p131-hud']) { const e = $(id); if (e) e.classList.toggle('on', show); }
    }
    if (on() !== (st.full || st.over)) layout();
    if (st.full) {
      const ui = $('#touchui'); if (ui && ui.querySelector('.tb')) adopt();
      arrangeCtx();
      if (st.singT && !st.singHold && performance.now() - st.singT > 450) { st.singHold = true; st.singT = 0; const s = $('#p131-sing'); if (s) s.classList.remove('held'); openBook(); }
      const n = $('#p131-sing-n'), id = G.player ? songNow() : null, nm = id && typeof SONGS !== 'undefined' && SONGS[id] ? SONGS[id].name : '';
      if (n && n.textContent !== nm) { n.textContent = nm; xlate(n); }
      const ln = $('#p131-lamp-n'), lw = LANTERN226.S.down ? LANTERN226.TX.take : UPG.lantern ? LANTERN226.TX.hold : ''; if (ln && ln.textContent !== lw) ln.textContent = lw;
      if (st.tray && show) { st.trayT += 1; if (st.trayT > 60 * 6) closeTray(); }
    }
    if (!show && st.tray) closeTray();
    // Block stands on the full picture's layer, or by itself wherever there is none
    const bk = $('#p131-block'), alone = G.state === 'play' && !!G.touchMode && !st.full; if (bk && alone !== st.alone) { st.alone = alone; bk.classList.toggle('on', alone); }
    if (st.blockHeld && (G.state !== 'play' || !G.touchMode)) { st.blockHeld = false; st.slide = null; GUARD230.release('touch'); if (bk) bk.classList.remove('held'); }
    const loc = typeof ACCESS !== 'undefined' ? ACCESS.locale : 'en';
    if (loc !== st.loc) { st.loc = loc; xlate($('#p131-left')); xlate($('#p131-hud')); }
  }

  // ---- the bar's contents, small, over the top of the full picture (logical 320 x 200 coordinates)
  function hudOver() {
    if (!st.full || !st.vis || typeof Engine === 'undefined' || !Engine.ctx || !G.player || G.state === 'title') return;
    const ctx = Engine.ctx, v = st.vis, p = G.player, top = v.y0 + 3, cx = 160;
    ctx.save(); ctx.textBaseline = 'middle';
    // the compass
    const cw = 96, x0 = cx - cw / 2, h = 9, heading = Engine.cam.dir + Math.PI / 2;
    ctx.fillStyle = 'rgba(14,10,7,.62)'; ctx.fillRect(x0, top, cw, h); ctx.fillStyle = 'rgba(90,69,48,.9)'; ctx.fillRect(x0, top + h, cw, 1);
    ctx.save(); ctx.beginPath(); ctx.rect(x0, top, cw, h); ctx.clip(); ctx.font = '7px "Alegreya SC", serif'; ctx.textAlign = 'center';
    const pts = [['N', 0], ['NE', 0.785], ['E', 1.571], ['SE', 2.356], ['S', 3.142], ['SW', 3.927], ['W', 4.712], ['NW', 5.498]];
    for (const [lab, a] of pts) { let rel = a - heading; while (rel > Math.PI) rel -= 2 * Math.PI; while (rel < -Math.PI) rel += 2 * Math.PI; if (Math.abs(rel) > 1.6) continue; ctx.fillStyle = lab.length === 1 ? '#d9a441' : '#8a7a68'; ctx.fillText(lab, cx + rel / 1.6 * (cw / 2), top + h / 2 + 0.5); }
    // the quest marks (js/compass97.js)
    try {
      if (typeof COMPASS97 !== 'undefined') for (const m of COMPASS97.seen()) {
        if (Math.abs(m.rel) > 1.6) continue; const x = cx + m.rel / 1.6 * (cw / 2), y = top + h / 2;
        ctx.beginPath(); if (m.kind === 'side') ctx.arc(x, y, 1.8, 0, Math.PI * 2); else { ctx.moveTo(x, y - 2.4); ctx.lineTo(x + 2, y); ctx.lineTo(x, y + 2.4); ctx.lineTo(x - 2, y); ctx.closePath(); }
        ctx.fillStyle = m.kind === 'side' ? '#9fd8ff' : '#ffd24a'; ctx.fill();
      }
    } catch (e) { /* marks stay off */ }
    ctx.restore();
    ctx.fillStyle = '#fff1c8'; ctx.fillRect(cx, top, 1, h);
    let line = top + h + 6, low = top + 12.5;   // low: the lowest of the words up here (the day's, at first)
    // the objective's star (js/objective131.js) and its name
    try {
      const m = typeof OBJ131 !== 'undefined' ? OBJ131.drawOn(ctx, x0, top + h / 2, cw, 1.6, 3.6) : null;
      if (m) { ctx.font = '6px "Alegreya SC", serif'; ctx.textAlign = 'center'; shadowText(ctx, tr(m.label) + ' · ' + (Math.round(m.d) <= 1 ? tr(TX.pace) : tr(TX.paces).replace('{0}', Math.round(m.d))), cx, line, '#fff1c8'); low = line + 3.5; line += 7; }
    } catch (e) { /* no star */ }
    // the timers the bar showed
    ctx.font = '7px "Alegreya SC", serif'; ctx.textAlign = 'center';
    const clock = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    if (G.escapeTimer > 0) shadowText(ctx, 'GREENING ' + clock(G.escapeTimer), cx, line, '#7fe060');
    else if (G.boreHold > 0) shadowText(ctx, 'HOLD ' + clock(G.boreHold), cx, line, '#7fe060');
    else if (G.rootWard > 0) shadowText(ctx, 'ROOT NOTE', cx, line, '#a9e07a');
    else if (G.whistleT > 0) shadowText(ctx, 'REED', cx, line, '#a9e07a');
    if (G.escapeTimer > 0 || G.boreHold > 0 || G.rootWard > 0 || G.whistleT > 0) low = line + 4;
    // (Phase 229) the lines at the top of the view have their own ground here, under all of that and under Menu: they were printed over the compass and the day
    { const g = st.geo, mt = g ? Math.round(Math.max(g.top + (low + 1) * g.cw / 320, g.H - (SPOT.menu[1] - SPOT.menu[2] - 3) * st.u)) : 0; if (g && mt !== st.mt) { st.mt = mt; $('#game').style.setProperty('--p131-mt', mt + 'px'); } }
    // health, stamina, voice and the Narrow at the top right
    const bw = 44, bx = v.x1 - bw - 5; let by = top;
    const bars = [[p.hp / p.hpMax, '#b23a2a'], [p.fat / p.fatMax, '#4e8a3a'], [p.voice / p.voiceMax, '#3d6aa8']];
    if (p.glassed) bars.push([p.glass / 100, '#6fd6e0']);
    for (const [f, col] of bars) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx - 0.5, by - 0.5, bw + 1, 3.5); ctx.fillStyle = col; ctx.fillRect(bx, by, Math.round(bw * Math.max(0, Math.min(1, f || 0))), 2.5); by += 4.5; }
    const nz = Math.max(0, Math.min(1, (G.noise || 0) / 10));
    ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(bx - 0.5, by - 0.5, bw + 1, 3.5); ctx.fillStyle = G.noise > 7 ? '#e0442a' : G.noise < 1.5 ? '#9aa0b0' : '#d98b2a'; ctx.fillRect(bx, by, Math.round(bw * nz), 2.5);
    ctx.fillStyle = '#ff6a40'; ctx.fillRect(bx + bw * 0.7, by - 1, 1, 4.5); by += 9;
    const narrow = G.unwriting ? 'UNWRITING' : G.noise > 7 ? 'TOO LOUD' : G.noise < 1.5 ? (G.map && G.map.siphoned ? 'TOO STILL' : 'STILL') : G.noise > 4.5 ? 'LOUD' : 'THE NARROW';
    ctx.textAlign = 'right'; ctx.font = '6px "Alegreya SC", serif';
    shadowText(ctx, narrow, bx + bw, by, G.unwriting ? '#c0c8e0' : G.noise > 7 ? '#ff6a40' : '#d9a441'); by += 7;
    // the weapon and the day at the top left of the compass and the place at its top right, small, out of the thumbs' way
    ctx.font = '6px "Alegreya", serif'; ctx.textAlign = 'right';
    try { const w = currentWeapon(); shadowText(ctx, w.name + (w.ammo ? ' · ' + (p[w.ammo] || 0) : ''), x0 - 4, top + 2.5, '#e8dcc0'); } catch (e) { /* no weapon line */ }
    try { shadowText(ctx, DAYS[G.day % 8] + ' · ' + timeName(), x0 - 4, top + 9, '#c8b898'); } catch (e) { /* no clock */ }
    ctx.restore();
  }
  function shadowText(ctx, t, x, y, col) { ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillText(t, x + 0.6, y + 0.6); ctx.fillStyle = col; ctx.fillText(t, x, y); }
  function tr(s) { try { if (typeof STORY_I18N !== 'undefined' && STORY_I18N.translate) { const o = STORY_I18N.translate(s); if (typeof o === 'string' && o) return o; if (o && typeof o.t === 'string') return o.t; } } catch (e) { /* English */ } return s; }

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
    if (typeof window.drawHUD === 'function') { const _dh = window.drawHUD; window.drawHUD = function () { const r = _dh.apply(this, arguments); try { hudOver(); } catch (e) { /* the bar is below the screen; the rest still plays */ } return r; }; }
    // the stick is drawn where the thumb is: js/game.js places it in the 320 x 200 frame of #game, which the full picture
    // no longer matches, so it is put back under the thumb here
    if (typeof window.stickShow === 'function') { const _ss = window.stickShow; window.stickShow = function (x, y) { const r = _ss.apply(this, arguments); try { if (st.full) { const v = $('#view').getBoundingClientRect(), gr = $('#game').getBoundingClientRect(), s = $('#t-stick').style; s.left = ((v.left + x / 320 * v.width - gr.left) / gr.width * 100) + '%'; s.top = ((v.top + y / 200 * v.height - gr.top) / gr.height * 100) + '%'; } } catch (e) { /* where it was */ } return r; }; }
    window.addEventListener('resize', () => { try { layout(); } catch (e) { /* next frame */ } });
    window.addEventListener('orientationchange', () => setTimeout(() => { try { layout(); } catch (e) { /* next frame */ } }, 250));
    layout();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wire); else wire();

  // (Phase 226) a line that names the Murmur's key names the button, where there is no key (asked by js/game.js msg, after everything else has had the line)
  const words = (t) => (st.full && typeof t === 'string' ? t.replace(/\bMurmur, N\b/g, 'Murmur, on the Sing button').replace(/\bmurmur \(N\)/g, 'murmur (the Sing button)') : t);

  window.PHONE131 = { TX, words, on, wanted, setWanted, layout, openSheet, label, songNow, singAgain, hudOver, refresh: () => { st.ctxIds = '-'; arrangeCtx(); }, state: st, full: () => st.full, over: () => st.over, vis: () => st.vis };
})();
