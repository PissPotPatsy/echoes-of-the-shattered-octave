// P1.2: the six calling consequences (6 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/p12conseq.test.js
// The design's §10: static checks, then the browser: the four notices once each (and not for other callings), real dates
// and the count to Hearthday, the Weeping Canopy and its candles (a 14-bit mask that survives a save), the Echo card and
// Listen at the Deep Woods campfire in order, the dialect and feast lines once each, the Hollow mourner answered by tone,
// the load clamp, and the switch.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

// ---------------------------------------------------------------- static
const src = read('js/p12conseq.js'), html = read('index.html'), game = read('js/game.js');
check((html.match(/js\/p12conseq\.js\?v=\d+/g) || []).length === 1 && html.indexOf('js/p12conseq.js') > html.indexOf('js/callings127b.js') && html.indexOf('js/p12conseq.js') < html.indexOf('js/mast123.js'),
  'index.html loads js/p12conseq.js once, after the other talk and use wrappers and before mast123');
for (const f of ['js/p12conseq.js', 'js/game.js', 'js/tobiah57.js', 'js/church55.js', 'js/festivals12.js', 'js/data.js']) {
  let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, f)]); } catch (e) { ok = false; }
  check(ok, 'node --check ' + f);
}
const code = src.replace(/\/\/.*$/gm, '');
check(!/Math\.random|\beval\(|new Function|innerHTML/.test(code), 'no Math.random, eval, new Function or innerHTML in the module');
check(!/DAYS\[l\.day % 8\]/.test(game) && /p12Date\(l\.day \| 0\)/.test(game) && /p12Date\(j\.day \| 0\)/.test(game) && /P12CONSEQ\.date\(d\)/.test(game), 'the ledger and the logbook go through p12Date, which asks P12CONSEQ.date');
check(/end\(6,|q\(6,/.test(read('js/tobiah57.js')) && !/p57_book = 6/.test(src), 'the Quarry-Hand\'s branch is p57_book 6, set by tobiah57\'s own end()');
check(!/Hew Callan|counted every stroke/.test(code), 'Hew Callan\'s unverified line is not used (the owner\'s ruling)');
check(!/long gun/i.test(code), 'Vane\'s card does not offer the long gun');
const lines = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const fr = new Map(read('tools/i18n/p12-conseq.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
check(lines.length >= 80 && lines.every((t) => fr.has(t) && fr.get(t)), 'every P1.2 line has its French (' + lines.length + ' lines)');
const tq = [...read('js/tobiah57.js').matchAll(/quarry\w*: S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const fr57 = new Map(read('tools/i18n/p57-tobiah.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
check(tq.length === 5 && tq.every((t) => fr57.has(t)), 'the Quarry-Hand\'s five lines have their French (tools/i18n/p57-tobiah.tsv)');
let base = null; try { base = execFileSync('git', ['-C', ROOT, 'diff', '--name-only', 'origin/main', '--', 'js/thread70.js', 'js/epilogue.js']).toString().trim(); } catch (e) { base = null; }
check(base === '' || base === null, 'js/thread70.js and js/epilogue.js are untouched' + (base === null ? ' (no origin/main to compare; skipped)' : ''));

// ---------------------------------------------------------------- browser
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /p12conseq/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof P12CONSEQ !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Consequence Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      window.__msgs = []; const _m = window.msg; window.msg = function (t) { window.__msgs.push(String(t)); return _m.apply(this, arguments); };
      window.H = {
        cls(id) { G.player.cls = CLASSES.find((c) => c.id === id); G.player.glassed = id === 'blade'; },
        title: () => (document.querySelector('#event-panel h2') || {}).textContent || '',
        body: () => (document.querySelector('#event-panel p') || {}).textContent || '',
        btns: () => [...document.querySelectorAll('#event-panel button')].map((b) => b.textContent),
        shown: () => !document.querySelector('#event').classList.contains('hidden'),
        click: (i) => document.querySelector('#event-panel button[data-i="' + i + '"]').click(),
        close() { hide('#event'); try { closeModal(); } catch (e) { /* none */ } G.state = 'play'; },
        go(map, x, y) { H.close(); loadMap(map, { x, y, dir: 0 }); G.state = 'play'; Engine.cam.x = x; Engine.cam.y = y; },
        ent: (map, pred) => G.maps[map].entities.find(pred),
        log: () => (DLG.log || []).map((l) => l.t),
      };
    });
    const ev = (fn, a) => page.evaluate(fn, a);

    // 5/2a. real dates, and the count to Hearthday
    const d = await ev(() => {
      H.close(); const o = {};
      G.ledger.length = 0; G.ledger.push({ name: 'Hal Ransome', where: 'Oakhaven', day: 0 }, { name: 'Edda Quill', where: 'Oakhaven', day: 1 }, { name: 'Gethin Coote', where: 'the quarry', day: 6 }, { name: 'Bettis', where: 'Whisper-Grove', day: 31 });
      renderLedger(); o.ledger = document.querySelector('#modal-panel').textContent; closeModal();
      o.counts = [0, 1, 5, 9, 10].map((day) => { G.day = day; return P12CONSEQ.daysLine(); });
      G.day = 1; G.tod = 0.25; renderLog(); o.head = document.querySelector('#modal-panel p.muted').textContent; closeModal();
      G.flags.p12_off = 1; G.day = 1; renderLog(); o.offHead = document.querySelector('#modal-panel p.muted').textContent; closeModal(); renderLedger(); o.offLedger = document.querySelector('#modal-panel').textContent; closeModal(); delete G.flags.p12_off;
      G.flags.rite_started = true; G.day = 10; o.rite = P12CONSEQ.daysLine(); delete G.flags.rite_started; G.day = 0; G.state = 'play';
      return o;
    });
    check(/Oakhaven, Nullday the sixth of Harvestmonth/.test(d.ledger) && /Rootday the seventh of Harvestmonth/.test(d.ledger) && /Whisper-Grove, Memoryday/.test(d.ledger), 'the ledger prints real dates (Nullday the sixth of Harvestmonth, …), not bare weekdays');
    check(JSON.stringify(d.counts) === JSON.stringify(['Nine days, beginning tomorrow.', 'Nine days to Hearthday.', 'Five days to Hearthday.', 'Tomorrow is Hearthday.', 'Hearthday. The Rite is today.']) && d.rite === '',
      'the count: nine days from tomorrow, nine, five, tomorrow, today; nothing once the Rite has begun (' + JSON.stringify(d.counts) + ')');
    check(/^Rootday the seventh of Harvestmonth, 419 SR/.test(d.head) && /Nine days to Hearthday\./.test(d.head), 'the logbook\'s header has the date and the count (' + d.head + ')');
    check(/^Rootday, autumn, 419 SR/.test(d.offHead) && !/Hearthday\./.test(d.offHead) && /Oakhaven, Nullday/.test(d.offLedger) && !/sixth of/.test(d.offLedger), 'p12_off: the weekday as before, and no count');

    // 1. the notices
    const n = await ev(() => {
      const o = {}; G.flags.p12_npc = 0; G.flags.p12_amb = 0;
      // Vane: not for a Cantor; once for a Corsair, and then his own talk, and the Weighing line once
      H.go('tavern', 12.5, 9.5); const vane = H.ent('tavern', (e) => e.id === 'vane');
      H.cls('cantor'); talk(vane); o.vaneCantor = { state: G.state, card: H.shown() }; H.close();
      G.flags.p12_amb = 15; H.cls('corsair'); talk(vane); o.vane = { title: H.title(), body: H.body(), btns: H.btns(), bit: G.flags.p12_npc & 2 };
      H.click(1); o.vaneAns = H.body(); H.click(0); o.vaneAfter = { state: G.state }; H.close();
      talk(vane); o.vaneAgain = { card: H.shown(), state: G.state }; H.close();
      G.flags.p12_amb = 7; talk(vane); o.weigh = H.log().join(' | '); H.close(); talk(vane); o.weigh2 = H.log().filter((t) => /Weighing/.test(t)).length; H.close();
      // Bettany: the Cantor's breath, and whether you were at the birth
      H.go('oakhaven', 51.5, 18.6); const bett = H.ent('oakhaven', (e) => e.id === 'bettany');
      H.cls('cantor'); G.flags.p13_birth = 1; G.flags.p12_amb = 15; talk(bett); o.bett = { title: H.title(), body: H.body() }; H.click(0); o.bettAns = H.body(); H.close();
      talk(bett); o.bettAgain = H.shown(); H.close();
      // Tobiah: the Quarry-Hand's branch of his book
      H.cls('quarry'); G.flags.p57_book = 0; TOBIAH57.book(null); o.tob = { body: H.body(), btns: H.btns() }; H.click(1); o.tobAns = { body: H.body(), book: G.flags.p57_book, bit: G.flags.p12_npc & 8 }; H.close();
      H.cls('blade'); G.flags.p57_book = 0; TOBIAH57.book(null); o.tobBlade = H.btns(); H.close();
      // Ignatius: the well-house for a Penitent; the chapel if that was missed
      H.cls('penitent'); G.flags.p55 = 2; CHURCH55.wellHouse(); o.well = { title: H.title(), body: H.body(), btns: H.btns() }; H.click(1); o.wellAns = { body: H.body(), pen: G.flags.p55_pen, bit: G.flags.p12_npc & 1 }; H.close();
      G.flags.p12_npc &= ~1; delete G.flags.p55_pen; G.flags.church_come = true;
      H.go('chapel', 6.5, 5.5); const ign = H.ent('chapel', (e) => e.id === 'ignatius'); talk(ign); o.chapel = { title: H.title(), body: H.body() }; H.click(2); o.chapelAns = { pen: G.flags.p55_pen, bit: G.flags.p12_npc & 1 }; H.close();
      talk(ign); o.chapelAgain = H.shown(); H.close();
      H.cls('blade'); G.flags.p55 = 2; CHURCH55.wellHouse(); o.wellBlade = H.body(); H.close();
      delete G.flags.church_come; G.flags.p55 = 0;
      return o;
    });
    check(n.vaneCantor.state === 'dialogue' && !n.vaneCantor.card, 'Vane talks as before to anyone but a Corsair');
    check(n.vane.title === 'Captain Vane' && /counted the room/.test(n.vane.body) && n.vane.btns.length === 3 && n.vane.bit === 2 && /Last Rites\. Second Opinion\./.test(n.vaneAns) && n.vaneAfter.state === 'dialogue',
      'a Corsair: Vane sees the count, names Last Rites and Second Opinion, then his own talk');
    check(!n.vaneAgain.card && n.vaneAgain.state === 'dialogue', 'Vane\'s notice is once');
    check(/Weighing at Fortis was last month/.test(n.weigh) && n.weigh2 === 0, 'Vane\'s Weighing line comes once, after his greeting');
    check(n.bett.title === 'Old Bettany' && /breathe like a Cantor/.test(n.bett.body) && /You were in Ruth's doorway on Nullday/.test(n.bettAns) && !n.bettAgain, 'a Cantor: Bettany hears the breath, remembers you at the Madder birth, once');
    check(/You cut stone/.test(n.tob.body) && n.tob.btns.join() === '"Yes.","Once."' && n.tobAns.book === 6 && n.tobAns.bit === 8 && /does not ask you to sign it/.test(n.tobAns.body) && !n.tobBlade.some((b) => /Once/.test(b)),
      'a Quarry-Hand: Tobiah sees the hands (p57_book 6); the Glass-Hand\'s branch is untouched');
    check(/You carried for the Flambeaux/.test(n.well.body) && /I have held it/.test(n.well.body) && n.well.btns.length === 3 && n.wellAns.pen === 2 && n.wellAns.bit === 1 && /mercy of it/.test(n.wellAns.body),
      'a Penitent at the well-house: the book\'s scene, then Ignatius asks which chapter (p55_pen 2)');
    check(n.chapel.title === 'Ignatius Crane' && /empty bell-frame/.test(n.chapel.body) && n.chapelAns.pen === 3 && n.chapelAns.bit === 1 && !n.chapelAgain, 'missed it: the chapel gives the same question, once');
    check(/Dawning glass/.test(n.wellBlade) && !/Which chapter/.test(n.wellBlade), 'the Glass-Hand\'s well-house is as it was');

    // 6. the goodwife and the carter, once each
    const a = await ev(() => {
      G.flags.p12_amb = 0; const o = {};
      H.go('tavern', 10.5, 4.5); const man = H.ent('tavern', (e) => e.id === 'townsman'); H.cls('cantor');
      talk(man); o.carter = H.log().some((t) => /dates by what's growing/.test(t)); H.close(); talk(man); o.carter2 = H.log().some((t) => /dates by what's growing/.test(t)); H.close();
      o.bits = G.flags.p12_amb; return o;
    });
    check(a.carter && !a.carter2 && a.bits === 2, 'the carter\'s line about the Reach\'s dates, once');

    // 6. the Hollow mourner, answered by tone
    const m = await ev(() => {
      const o = {}; G.flags.part3 = G.flags.part4 = true; delete G.flags.bell_rung; G.flags.p12_res = 0;
      H.go('deepwoods', 27.5, 30.0); const mo = G.maps.deepwoods.entities.find((e) => e.id === 'mourner');
      if (!mo) return { error: 'no mourner' };
      const j0 = G.journal.length; talk(mo); o.card = { title: H.title(), btns: H.btns(), body: H.body() }; H.click(2); o.ans = { body: H.body(), res: G.flags.p12_res, j: G.journal.length - j0 }; H.close();
      talk(mo); o.after = { card: H.shown(), log: H.log().join(' ') }; H.close();
      G.flags.bell_rung = true; talk(mo); o.rung = { card: H.shown(), log: H.log().join(' ') }; H.close(); delete G.flags.bell_rung;
      return o;
    });
    check(!m.error && m.card.title === 'A Hollow mourner' && m.card.btns.length === 3 && /Hold the line/.test(m.card.body) && m.ans.res === 3 && /stand down/.test(m.ans.body) && m.ans.j === 1,
      'the Hollow mourner before the bell: three answers by tone; Blunt sets p12_res 3, one logbook line' + (m.error ? ': ' + m.error : ''));
    check(!m.after.card && /stand down/.test(m.after.log) && !m.rung.card && /kneeling/.test(m.rung.log), 'after: her line remembers; once the bell is rung she kneels as before');

    // 3/4. the campfire: the Echo first, then Listen, then the camp
    const c = await ev(() => {
      const o = {}; Object.assign(G.flags, { hedge_answered: true, part3: true, part4: true, p12_echo: 0, p12_listen: 0 }); H.cls('blade');
      H.go('deepwoods', 27.5, 40.4); const fire = G.maps.deepwoods.entities.find((e) => e.use === 'campfire');
      for (const e of G.ents) if (e.kind === 'enemy') { e.state = 'idle'; }
      useDeco(fire); o.echo = { title: H.title(), body: H.body(), flag: G.flags.p12_echo, btns: H.btns() }; H.click(0);
      useDeco(fire); o.listen = { title: H.title(), body: H.body(), btns: H.btns() }; H.click(2); o.listenAns = { body: H.body(), flag: G.flags.p12_listen }; H.close();
      o.camp = { due: P12CONSEQ.campUse(fire) }; useDeco(fire); o.camp.title = H.shown() ? H.title() : ''; o.camp.panel = G.openPanel || ''; H.close();
      // not glassed, Echo seen: the camp; not answered: no Echo
      Object.assign(G.flags, { p12_echo: 0, p12_listen: 0, hedge_answered: false, hedge_silent: true }); H.cls('cantor');
      o.silent = { due: P12CONSEQ.campUse(fire) }; useDeco(fire); o.silent.title = H.shown() ? H.title() : ''; o.silent.panel = G.openPanel || ''; H.close();
      delete G.flags.hedge_silent; return o;
    });
    check(c.echo.title === 'The glass remembers' && /Every road not taken is still standing out there in the dark/.test(c.echo.body) && /Ilias Marren, Echo I/.test(c.echo.body) && c.echo.flag === 1 && c.echo.btns[0] === 'Let it go',
      'answered the Hedge: the first campfire use is the grey Echo card, with Echo I\'s line (p12_echo 1)');
    check(c.listen.title === 'Listen' && /Who holds the line tonight\?/.test(c.listen.body) && c.listen.btns.length === 4 && c.listenAns.flag === 1 && /It has your voice now/.test(c.listenAns.body),
      'the next use: Listen, for the glassed calling, and the glass answers in your own voice (p12_listen 1)');
    check(!c.camp.due && !/Listen|glass remembers/.test(c.camp.title) && !!(c.camp.panel || c.camp.title), 'the use after that: the camp\'s own use, as before (' + JSON.stringify(c.camp) + ')');
    check(!c.silent.due && !/Listen|glass remembers/.test(c.silent.title), 'not answered, not glassed: the camp as before');

    // 2b. the Weeping Canopy and its candles
    const w = await ev(() => {
      const o = {}; H.close(); const m = G.maps.whispergrove; const cell = m.get(31, 12);
      o.cell = cell ? { tex: cell.tex, top: cell.top, h: cell.p12canopy, relief: !!m.relief } : null;
      { const calls = []; const B = { vert: (...a) => { calls.push(a); return calls.length - 1; }, quad: () => {} }; o.mesh = { tris: P12CONSEQ.canopyMesh(m, { B, tex: () => 7, MAT: { wall: 2 } }), zs: [...new Set(calls.map((c) => c[2]))].sort((a, b) => a - b) }; } o.look = wallLabel(cell || {});
      const shelf = m.entities.find((e) => e.use === 'p12_canopy'); o.shelf = shelf ? [shelf.x, shelf.y] : null;
      o.dry = [m.get(31, 13), m.floorAt ? m.floorAt(31, 13) : null];
      G.ledger.length = 0; G.ledger.push({ name: 'Hal Ransome', where: 'Oakhaven', day: 0 }, { name: 'Edda Quill', where: 'Oakhaven', day: 1 }, { name: 'Gethin Coote', where: 'the quarry', day: 6 });
      Object.assign(G.flags, { part3: true, p12_canopy: 0, p12_canopy_lit: 0 }); const dls = G.flags.p12f_dls;
      FESTIVALS12.cfg.on = true;
      // not Canopy night: the shelf's own line
      G.day = 20; G.tod = 0.9; H.go('whispergrove', 31.5, 14.5); window.__msgs.length = 0; useDeco(shelf); o.offNight = { open: G.openPanel || null, msg: window.__msgs.join(' ') };
      // Canopy night
      let d = 25; while (!CALENDAR11.isCanopy(d) && d < 400) d++; G.day = d; G.tod = 0.9; o.day = d;
      useDeco(shelf); o.panel = { open: G.openPanel, title: (document.querySelector('#modal-panel h2') || {}).textContent, rows: [...document.querySelectorAll('#f12-list button')].map((b) => b.textContent) };
      const rows = document.querySelectorAll('#f12-list button'); if (!rows[1]) return Object.assign(o, { dbg: { night: FESTIVALS12.canopyNight(), open: FESTIVALS12.lanternUi.open, map: G.mapId, cam: [Engine.cam.x, Engine.cam.y], state: G.state, msgs: window.__msgs.slice(-3) } }); rows[1].click(); rows[1].click();
      o.after = { mask: G.flags.p12_canopy_lit, first: G.flags.p12_canopy, flames: m.entities.filter((e) => e._p12c !== undefined).map((e) => e._p12c), dls: G.flags.p12f_dls === dls, journal: G.journal[0] && G.journal[0].text };
      document.getElementById('f12-stop').click();
      const snap = JSON.parse(JSON.stringify(snapshotGame())); G.flags.p12_canopy_lit = 0; restoreGame(snap);
      o.restored = { mask: G.flags.p12_canopy_lit, flames: G.maps.whispergrove.entities.filter((e) => e._p12c !== undefined).map((e) => e._p12c), map: G.mapId };
      // the south landing's Drowned Lanterns are their own
      o.lanterns = typeof FESTIVALS12.openLanterns === 'function';
      G.day = 0; H.close(); return o;
    });
    if (w.dbg) console.log('DBG', JSON.stringify(w));
    check(w.cell && w.cell.tex === 'p12_canopy_tex' && w.cell.top === undefined && w.cell.h === 550 && !w.cell.relief && /a kilometre high/.test(w.look), 'the Weeping Canopy: a wall cell at (31,12), fused wood and crystal, with its own look line; Whisper-Grove keeps its flat renderer');
    check(w.mesh.tris === 8 && JSON.stringify(w.mesh.zs) === '[1,550]', 'in the 3D view its four faces rise from the wall\'s top to 550 (a kilometre)');
    check(w.shelf && w.shelf[0] === 31.5 && w.shelf[1] === 13.5 && !w.dry[0], 'the candle shelf stands at (31.5, 13.5) on the dry lip');
    check(!w.offNight.open && /On Canopy night people set candles here/.test(w.offNight.msg), 'on any other night the shelf only says what it is for');
    check(w.panel.open === 'p12f_lanterns' && w.panel.title === 'Candles at the Canopy' && JSON.stringify(w.panel.rows) === JSON.stringify(['Hal Ransome', 'Edda Quill', 'Gethin Coote', 'For the ones not written down']),
      'Canopy night (day ' + w.day + '): "Candles at the Canopy", one row per ledger name');
    check(w.after.mask === 2 && w.after.first === 1 && JSON.stringify(w.after.flames) === '[1]' && w.after.dls && /foot of the Weeping Canopy/.test(w.after.journal), 'a candle for the second name: bit 1 of the mask, one flame, one logbook line; twice is once; the Drowned Lanterns\' count untouched');
    check(w.restored.mask === 2 && JSON.stringify(w.restored.flames) === '[1]', 'a save keeps the candle: after loading, the same flame stands on the shelf');

    // the clamp, and the switch
    const z = await ev(() => {
      Object.assign(G.flags, { p12_npc: 99, p12_res: 7, p12_amb: 'x', p12_canopy_lit: 70000, p12_echo: 5, p55_pen: 9 }); P12CONSEQ.sanitize();
      const o = { npc: G.flags.p12_npc, res: G.flags.p12_res, amb: 'p12_amb' in G.flags, lit: G.flags.p12_canopy_lit, echo: G.flags.p12_echo, pen: 'p55_pen' in G.flags };
      G.flags.p12_off = 1; G.flags.p12_npc = 0; H.cls('corsair'); H.go('tavern', 12.5, 9.5); talk(H.ent('tavern', (e) => e.id === 'vane')); o.offVane = { card: H.shown(), state: G.state }; H.close(); delete G.flags.p12_off;
      return o;
    });
    check(z.npc === 3 && z.res === 3 && !z.amb && z.lit === (70000 & 0x3fff) && z.echo === 1 && !z.pen, 'the load clamp: bit fields masked, counts capped, nonsense dropped');
    check(!z.offVane.card && z.offVane.state === 'dialogue', 'p12_off: no notices, Vane as before');

    check(errors.length === 0, 'no page errors or module warnings' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } finally { await browser.close(); }
  console.log(fails ? 'FAILED (' + fails + ' of ' + (passes + fails) + ')' : 'ALL PASS (' + passes + ')');
  process.exit(fails ? 1 : 0);
})();
