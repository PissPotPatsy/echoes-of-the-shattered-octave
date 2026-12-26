// Phase 114b: the Edge, and the Drift of Wells (js/edge114.js). Run:
//   PREVIEW_URL=http://127.0.0.1:8772 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/edge114.test.js
// Tower Six's lane and postern, the grey rock beyond, Standing Order Nine on it, the Lead Brothers (and the one who walks),
// the gravewells and the midges, the pegs, the mask, the dawn Refusal clearing it. Writes no player saves.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const fs = require('fs'), path = require('path');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:8772';
let fails = 0;
const check = (cond, label) => { if (cond) console.log('PASS ' + label); else { fails++; console.log('FAIL ' + label); } };
const rev = (w) => w.split('').reverse().join('');
const WORDS = ['flehs', 'egdel', 'teksab', 'deredner', 'wolloh', 'swolloh', 'epor'].map(rev);
const FORBIDDEN = new RegExp('\\b(' + WORDS.join('|') + ')\\b', 'i');

(async () => {
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'edge114.js'), 'utf8');
  check(!/Math\.random\s*\(/.test(src), 'nothing on the Edge is drawn or decided by chance (no Math.random call in the source)');
  const M = require('../js/edge114.js');
  check(Array.isArray(M.TEXTS) && M.TEXTS.length >= 40, 'the module owns its lines (' + M.TEXTS.length + ')');
  const tsv = fs.readFileSync(path.join(__dirname, '..', 'tools', 'i18n', 'p114-edge.tsv'), 'utf8').split('\n').filter((l) => l && l[0] !== '#').map((l) => l.split('\t'));
  const en = new Set(tsv.map((l) => l[0])), missing = M.TEXTS.filter((t) => !en.has(t));
  check(!missing.length && tsv.every((l) => l.length === 2 && l[1].trim()), 'every line has its French' + (missing.length ? ': missing ' + missing.slice(0, 2).join(' | ') : ''));
  const frText = fs.readFileSync(path.join(__dirname, '..', 'locales', 'story', 'fr.json'), 'utf8'), frOf = new Map(tsv.map((l) => [l[0], l[1]]));
  const unmerged = M.TEXTS.filter((t) => !frText.includes(JSON.stringify((frOf.get(t) || '').trim()).slice(1, -1)));
  check(!unmerged.length, 'and it is merged into the game\'s story locale' + (unmerged.length ? ': ' + unmerged.slice(0, 2).join(' | ') : ''));
  const all = M.TEXTS.join(' \n ');
  check(!FORBIDDEN.test(all), 'nothing under the lip is named, and none of the words the Watch does not say where glass can hear');
  check(!/Kaelen|Lyra\b|Vesper|Sable\b|Vane\b|Drift-Kestrel|Amalgam|General\b|Justiciar/.test(all), 'nobody from the books\' company is named, and nothing of the General\'s walk or the Justiciary');
  check(M.LIP === 21 && M.E0.brothers.length === 3 && Math.abs((M.E0.brothers[1][1] - M.E0.brothers[0][1]) * 1.5 - 100) < 1 && Math.abs((M.E0.brothers[2][1] - M.E0.brothers[1][1]) * 1.5 - 100) < 1, 'thirty yards of rock (twenty cells), and three Lead Brothers a hundred yards apart (a cell is a step and a half)');
  { let inside = true, moves = false; for (let n = 0; n < 3; n++) { let lo = 1e9, hi = -1e9; for (let t = 0; t < 2e5; t += 37) { const p = M.wellAt(n, t); inside = inside && p[0] - M.K.R > 1.0 && p[0] + M.K.R < M.LIP && p[1] - M.K.R > 1 && p[1] + M.K.R < M.EH - 1 && Math.abs(p[1] - M.E0.spawn[1]) > 6; lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); } moves = moves || hi - lo > 5; }
    check(inside && moves, 'the wells drift on fixed paths, each on the rock, clear of the postern, and never off the stretch'); }
  check(M.wellAt(0, 1234).join() === M.wellAt(0, 1234).join() && M.wellAt(1, 0).join() !== M.wellAt(1, 600).join(), 'a well is where the world\'s clock says, and is somewhere else ten minutes later');

  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'warning' && /edge114|refusal114|rift100|tip113|souls91/.test(m.text())) errors.push(m.text().slice(0, 200)); });
  await page.goto(URL0 + '/?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000 });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill('Edge Tester'); await page.locator('#c-next').click(); await page.locator('.classlist button').first().click(); await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const choice = page.locator('#create-panel .list button').first(); if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');

  const r = await page.evaluate(() => {
    const E = EDGE114, R = RIFT100, TX = E.TX, out = {};
    window.requestAnimationFrame = () => 0;
    const msgs = []; { const _m = msg; msg = function (t) { msgs.push(String(t)); return _m.apply(this, arguments); }; }
    const said = (t) => msgs.includes(t), clear = () => { msgs.length = 0; };
    const go = (id, x, y, dir) => { closeModal(); hide('#event'); hide('#death'); loadMap(id, { x, y, dir: dir || 0 }); G.state = 'play'; G.dead = false; G.player.hp = G.player.hpMax; G.fadeT = 0; G.player.feet = G.map.groundAt(x, y); clear(); };
    const at = (n, dx, dy) => { const w = E.wellAt(n); Engine.cam.x = w[0] + dx; Engine.cam.y = w[1] + dy; };
    G.tod = 0.5; G.flags.p100_subj = 1; G.player.glassed = false; if (typeof REFUSAL114 !== 'undefined') REFUSAL114.reset();
    for (const k of ['p114e_pegs', 'p114e_give', 'p114e_pg1', 'p114e_pg2', 'p114e_pg3', 'p114e_k', 'p114e_mask', 'p114e_mpos', 'p114e_seen']) G.flags[k] = 0;
    const W = G.maps[R.MAP], ED = G.maps[E.EDGE];
    out.built = !!ED && ED.w === E.EW && ED.h === E.EH;
    // ---- the lane and the postern, on the wall
    const door = W.cells[E.P.door[1] * W.w + E.P.door[0]];
    out.door = !!door && door.door && door.portal && door.portal.map === E.EDGE && door.locked === 'p100_subj';
    { const start = [Math.floor(R.P.chain[0] - 1.6), Math.floor(R.P.chain[1])], goal = [Math.floor(E.P.front[0]), Math.floor(E.P.front[1])];
      const seen = new Uint8Array(W.w * W.h), q = [start]; seen[start[1] * W.w + start[0]] = 1; let found = false;
      for (let h = 0; h < q.length && h < 200000; h++) { const [x, y] = q[h]; if (x === goal[0] && y === goal[1]) { found = true; break; }
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * W.w + nx; if (nx < 0 || ny < 0 || nx >= W.w || ny >= W.h || seen[k] || W.isBlocked(nx, ny) || Math.abs(W.groundAt(nx + 0.5, ny + 0.5)) > 0.5) continue; seen[k] = 1; q.push([nx, ny]); } }
      out.lane = found; }
    out.trooper = W.entities.slice(0, W.baseCount).some((e) => e && e.kind === 'npc' && e.id === 'p114e_trooper') && !!NPCS.p114e_trooper;
    out.masksDeco = W.entities.some((e) => e && e._p114e === 'masks' && e.sprite === 'p114e_masks3');
    out.back = (() => { const c = ED.cells[E.E0.door[1] * ED.w + E.E0.door[0]]; return !!c && c.portal && c.portal.map === R.MAP && Math.hypot(c.portal.x - E.P.front[0], c.portal.y - E.P.front[1]) < 0.01; })();
    // ---- the rock
    const L = ED.ensureLvls(); out.notColour = [10, 95, 180].every((j) => L[j * ED.w + E.LIP] < -10 && ED.isBlocked(0, j));
    out.souls = SOULS91.GROUPS.m.maps.includes(E.EDGE);
    out.refusal = REFUSAL114.outside().includes(E.EDGE);
    go(E.EDGE, E.E0.spawn[0], E.E0.spawn[1], 0); E.reset(); G.player.glassed = true;
    let rnd = 0; const _r = Math.random; Math.random = function () { rnd++; return _r.apply(Math, arguments); };
    E.tick(0.1); out.arrive = said(TX.arrive); out.glass = said(TX.glass) && (G.flags.p113_tbits & 1) === 1;
    // Standing Order Nine holds out here
    R.talk(); R.setQuiet(0); for (let t = 0; t < 14; t += 0.1) R.tick(0.1); out.relieved = R.state().relieved; R.talk();
    go(E.EDGE, E.E0.spawn[0], E.E0.spawn[1], 0);
    // ---- the midges: none over a well, and the rest out
    Engine.cam.x = E.wellAt(0)[0]; Engine.cam.y = E.wellAt(0)[1] + 4; E.tick(0.05);
    const midges = G.ents.filter((e) => e && e._p114e === 'midge'), t0 = E.worldT();
    out.midgesOver = midges.filter((e) => !e.hidden && E.wellUnder(e.x, e.y, t0, 0.1) >= 0).length;
    out.midgesShown = midges.filter((e) => !e.hidden).length; out.midgesHid = midges.filter((e) => e.hidden && e.x > 1.2 && e.x < E.LIP - 0.6).length;
    // ---- a well: dry in about a second and a half
    G.player.hp = G.player.hpMax; G.dead = false; at(0, 0, 0); let tt = 0; for (; tt < 4 && !G.dead && G.player.hp > 0; tt += 0.05) { at(0, 0, 0); E.tick(0.05); }
    out.dryAt = tt; out.dry = (G.dead || G.player.hp <= 0) && said(TX.inWell);
    hide('#death'); G.dead = false; G.state = 'play';
    // a step on the rim is not in it
    go(E.EDGE, E.E0.spawn[0], E.E0.spawn[1], 0); G.player.hp = G.player.hpMax; for (let i = 0; i < 40; i++) { at(1, E.K.R + 0.4, 0); E.tick(0.05); } out.rimSafe = G.player.hp === G.player.hpMax;
    Math.random = _r; out.rnd = rnd;
    // ---- the pegs: from Two-Oh-Eight
    const tr = W.entities.find((e) => e && e.id === 'p114e_trooper');
    go(R.MAP, E.P.front[0], E.P.front[1], 0);
    talk(tr); out.talking = G.state === 'dialogue' && DLG.npc === NPCS.p114e_trooper;
    DLG.ent = DLG.ent || tr; askTopic(TX.tWells); closeModal(); G.state = 'play';
    out.pegsGiven = G.flags.p114e_give === 1 && G.has('q_p114e_pegs') && DLG.log.some((l) => l.t === TX.aWells);
    // ---- setting them
    go(E.EDGE, E.E0.spawn[0], E.E0.spawn[1], 0);
    Engine.cam.x = 3; Engine.cam.y = 10; clear(); out.none = E.tryPeg() && said(TX.pegNone);
    at(0, E.K.R + 2.6, 0); clear(); out.close = E.tryPeg() && said(TX.pegClose) && G.flags.p114e_pegs === 0;
    at(0, E.K.R + 0.7, 0); clear(); out.peg1 = E.tryPeg() && G.flags.p114e_pegs === 1 && msgs.some((m) => /1 of three/.test(m));
    { const p = G.ents.find((e) => e && e._p114e === 'peg0'); const w = E.wellAt(0); out.pegShown = !!p && !p.hidden && Math.abs(Math.hypot(p.x - w[0], p.y - w[1]) - (E.K.R + 0.3)) < 0.2; }
    at(0, E.K.R + 0.7, 0); clear(); out.again = E.tryPeg() && said(TX.pegDone) && G.flags.p114e_pegs === 1;
    // through Use, with nothing else in front of you
    at(1, -(E.K.R + 0.6), 0); Engine.cam.dir = Math.PI; clear(); interact(); out.useKey = G.flags.p114e_pegs === 3;
    // saved and loaded, the pegs stand where they were set
    const snap = JSON.parse(JSON.stringify(snapshotGame())); G.flags.p114e_pegs = 0; E.sync(); restoreGame(snap); go(E.EDGE, E.E0.spawn[0], E.E0.spawn[1], 0);
    { const p0 = G.ents.find((e) => e && e._p114e === 'peg0'), p1 = G.ents.find((e) => e && e._p114e === 'peg1'), p2 = G.ents.find((e) => e && e._p114e === 'peg2'); out.saved = G.flags.p114e_pegs === 3 && !p0.hidden && !p1.hidden && p2.hidden; }
    // the third: crossed
    at(2, 0, E.K.R + 0.5); clear(); E.tryPeg();
    out.crossed = G.flags.p114e_k === 1 && said(TX.crossed) && !G.has('q_p114e_pegs') && G.flags.p114e_mask === 1;
    const mask = G.ents.find((e) => e && e._p114e === 'mask');
    out.maskThere = !!mask && !mask.hidden && mask.x > 1 && mask.x < E.LIP - 1;
    { let shown = false; for (let t = 0; t < 10; t += 0.5) { E.tick(0.5); if (G.ents.some((e) => e && /^relief/.test(e._p114e || '') && !e.hidden)) shown = true; } out.reliefs = shown; }
    // ---- the mask: carried in, hung on the nail
    pickUp(mask); out.carried = G.has('v_p114e_mask') && G.flags.p114e_mask === 2;
    go(R.MAP, E.P.front[0], E.P.front[1], 0); talk(tr); DLG.ent = DLG.ent || tr;
    out.topic = Object.prototype.hasOwnProperty.call(NPCS.p114e_trooper.topics, TX.tMask);
    askTopic(TX.tMask); closeModal(); G.state = 'play';
    out.hung = !G.has('v_p114e_mask') && G.flags.p114e_mask === 3 && G.maps[R.MAP].entities.some((e) => e && e._p114e === 'masks' && e.sprite === 'p114e_masks4');
    talk(tr); out.topicGone = !Object.prototype.hasOwnProperty.call(NPCS.p114e_trooper.topics, TX.tMask); askTopic(TX.tWells); out.doneLine = DLG.log.some((l) => l.t === TX.aWellsDone); closeModal(); G.state = 'play';
    // ---- the walker: once, and brought back
    G.flags.p114e_seen = (G.flags.p114e_seen | 0) & ~4; go(E.EDGE, 8, 92, 0); E.reset(); clear();
    let st = []; for (let t = 0; t < 200; t += 0.25) { E.tick(0.25); st.push(E.state().walker.stage); if (E.state().walker.stage === 5) break; }
    const b1 = G.ents.find((e) => e && e._p114e === 'brother1'), b0 = G.ents.find((e) => e && e._p114e === 'brother0'), b2 = G.ents.find((e) => e && e._p114e === 'brother2');
    out.walk = said(TX.walk) && said(TX.fetched) && st.includes(1) && st.includes(2) && st[st.length - 1] === 5;
    out.walkHome = Math.abs(b1.x - E.E0.brothers[1][0]) < 0.01 && Math.abs(b0.y - E.E0.brothers[0][1]) < 0.01 && Math.abs(b2.y - E.E0.brothers[2][1]) < 0.01;
    out.walkMax = Math.max(...st);
    go(E.EDGE, 8, 92, 0); E.reset(); clear(); for (let t = 0; t < 40; t += 0.5) E.tick(0.5); out.walkOnce = !said(TX.walk);
    // ---- the dawn Refusal clears the rock
    go(E.EDGE, 8, 92, 0); G.tod = 5.6 / 24; REFUSAL114.tick(0.1); out.cleared = G.mapId === R.MAP && Math.hypot(Engine.cam.x - E.P.front[0], Engine.cam.y - E.P.front[1]) < 1.5;
    G.tod = 5.7 / 24; transfer({ map: E.EDGE, x: E.E0.spawn[0], y: E.E0.spawn[1], dir: 0 }); out.shut = G.mapId === R.MAP;
    G.tod = 0.5; REFUSAL114.reset();
    // ---- cost: a tick on the Edge
    go(E.EDGE, 10, 100, 0); E.reset(); const c0 = performance.now(); for (let i = 0; i < 2000; i++) E.tick(0.016); out.tickMs = (performance.now() - c0) / 2000;
    return out;
  });
  check(r.built, 'the Edge is built (26 by 190 cells)');
  check(r.door && r.lane && r.back, 'Tower Six\'s postern stands at the tower\'s foot at the end of a lane from the mooring-yard, shut to anyone without a subject; it goes out onto the rock, and back');
  check(r.trooper && r.masksDeco, 'Two-Oh-Eight keeps the postern, with three lead masks on their nails beside it');
  check(r.notColour, 'the wall\'s outer foot at your back and the not-colour beyond the lip, which nobody steps onto');
  check(r.souls && r.refusal, 'no lamp out there (you wake at the Watch\'s), and the Refusal clears it');
  check(r.arrive && r.glass, 'out through the postern: the rock, the wind with no voice, the Brothers; the glass goes quiet');
  check(r.relieved, 'Standing Order Nine holds on the rock: go quiet and you are Relieved');
  check(r.midgesOver === 0 && r.midgesShown > 15 && r.midgesHid > 0, 'midges hang over the rock everywhere but over a well (' + r.midgesShown + ' clouds shown, ' + r.midgesHid + ' gone over the well)');
  check(r.dry && r.dryAt > 1.0 && r.dryAt < 2.2, 'step into a well and you are dry in about a second and a half (' + r.dryAt.toFixed(2) + ' s)');
  check(r.rimSafe, 'standing at its rim does nothing');
  check(r.rnd === 0, 'nothing out there is decided by chance (' + r.rnd + ' calls to Math.random)');
  check(r.talking && r.pegsGiven, 'Two-Oh-Eight gives you three pegs when you ask about the wells');
  check(r.none && r.close, 'a peg goes only at a rim: too far, and you are told to watch the midges; nearly there, and they thin out ahead');
  check(r.peg1 && r.pegShown && r.again, 'set at the rim, a peg stands where the well was, and a well takes only one');
  check(r.useKey, 'Use with nothing in front of you sets a peg');
  check(r.saved, 'saved and loaded, the pegs stand where they were set');
  check(r.crossed && r.maskThere && r.reliefs, 'the third peg: the keeper is crossed, the reliefs come out, and a Brother\'s mask lies where the last well was');
  check(r.carried && r.topic && r.hung && r.topicGone && r.doneLine, 'the mask carried in to Two-Oh-Eight goes on the nail with the others (four now)');
  check(r.walk && r.walkHome, 'once, the middle Brother begins to walk, and the two either side come and bring him back, and go home (stages up to ' + r.walkMax + ')');
  check(r.walkOnce, 'and only once');
  check(r.cleared && r.shut, 'at the Refusal the rock is cleared back through the postern, and the postern is the crews\' till it is fired');
  check(r.tickMs < 0.3, 'a tick on the Edge costs ' + r.tickMs.toFixed(4) + ' ms');
  check(!errors.length, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  await browser.close();
  console.log(fails ? 'FAILED ' + fails : 'ALL PASSED');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.log('FAIL exception: ' + e.message); process.exit(1); });
