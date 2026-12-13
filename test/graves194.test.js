// Phase 194: the graveyard's other details (13 Dec 2026, the owner: "All six").
//   PREVIEW_URL=http://127.0.0.1:4194 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/graves194.test.js
// Static: loaded once, after graves177 and dress182, mast123 still last; node --check; no Math.random; every line French.
// Browser: the recent graves (none on a road, path, door or wall; each its own); the Massday grave from its day; Davin
// Hale's stone only from Massday noon; the Greening's risen mounds, grass and pale thing only in the greened town; no
// pebbles on the famine stones; the mites out of the burying ground and in the clearing (once, saved, dead stays dead);
// the sexton's hours, gone with Oakhaven's people, a stable identity; the 3D pieces by stage; nothing saved; both
// switches and GFX.plain; the same every build and no random draw; the Options row; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const html = read('index.html'), src = read('js/graves194.js');
const tags = [...html.matchAll(/<script src="([^"?]+)/g)].map((m) => m[1]);
check((html.match(/js\/graves194\.js\?v=\d+/g) || []).length === 1 && tags.indexOf('js/graves194.js') > tags.indexOf('js/graves177.js') && tags.indexOf('js/graves194.js') > tags.indexOf('js/dress182.js') && tags[tags.length - 1] === 'js/mast123.js', 'index.html loads js/graves194.js once, after graves177 and dress182; mast123 stays last');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/graves194.js')]); } catch (e) { ok = false; }
check(ok && !/Math\.random/.test(src.replace(/\/\/.*$/gm, '')), 'node --check, and no Math.random');
const fr = new Map(read('tools/i18n/p194-graves.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length >= 18 && T.every((t) => fr.has(t) && fr.get(t)), 'every line has its French (' + T.length + ')');
check(!/pebbles: [1-9]/.test(read('js/graves177.js')), 'graves177 gives no famine grave a pebble');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /graves194|graves177/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4194') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof GRAVES194 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Grave Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {}, Q = GRAVES194, P = GRAVES177;
      const go = (id) => { G.state = 'paused'; loadMap(id); G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } };
      const at = (day, h) => { G.day = day; G.tod = h / 24; if (day > 2 || (day === 2 && h >= 20)) G.flags.davin_gone = true; else delete G.flags.davin_gone; go('oakhaven'); update(0.3); update(0.3); };
      const mine = (k) => G.map.entities.filter((e) => e && e._g194 === k);
      const fname = (m, x, y) => { const f = m.floorCells[y * m.w + x]; return (m.floorTextures && m.floorTextures[f]) || m.floor; };
      // ---- the recent dead, by day
      at(1, 10);
      o.d1 = { recent: mine('recent').length, fresh: mine('fresh').length, davin: mine('davin').length, risen: mine('risen').length, pale: mine('pale').length, sexton: mine('sexton').length };
      const bad = [], m = G.map;
      for (const p of Q.footprint()) for (const [dx, dy] of [[0, 0], [p.r, 0], [-p.r, 0], [0, p.r], [0, -p.r]]) {
        const x = (p.x + dx) | 0, y = (p.y + dy) | 0, c = m.get(x, y), f = fname(m, x, y);
        if (c || /cobble|track|salt|flag|water/.test(f)) { bad.push(p.k + '@' + x + ',' + y + ':' + (c ? (c.door ? 'door' : 'wall') : f)); break; }
      }
      // nor on another grave, nor on the oak by the row
      const YD = P.YARD, inYard = Q.footprint().every((p) => p.x > YD.x0 && p.x < YD.x1 && p.y > YD.y0 && p.y < YD.y1);
      const oak = m.entities.filter((e) => e && e.sprite === 'oak' && e.x > 60 && e.y > 54).some((t) => Q.RECENT.some((g) => Math.abs(g.x - t.x) < g.W / 2 + t.radius && Math.abs(g.y - t.y) < g.L / 2 + t.radius));
      const famine = P.SPECS.some((s) => Q.RECENT.some((g) => Math.abs(g.x - s.x) < g.W / 2 + 0.1 && Math.abs(g.y - s.y) < g.L / 2 + 0.1));
      o.place = { bad, inYard, oak, famine };
      // the town's pickups: none in a wall or a door, none on the burying ground's paths, none on a grave
      const graveHit = (x, y) => Q.RECENT.some((g) => Math.abs(x - g.x) < g.W / 2 + 0.12 && y > g.head[1] - 0.15 && y < g.y + g.L / 2 + 0.1) || P.SPECS.some((s) => Math.hypot(x - s.x, y - s.y) < 0.35) || Math.hypot(x - Q.DAVIN.x, y - Q.DAVIN.y) < 0.35;
      o.items = m.entities.filter((e) => e && e.kind === 'item' && !e.dead).filter((e) => { const c = m.get(e.x | 0, e.y | 0), f = fname(m, e.x | 0, e.y | 0); return !!c || (e.x > 54 && e.y > 52 && /track|salt/.test(f)) || graveHit(e.x, e.y); }).map((e) => e.item + '@' + e.x + ',' + e.y);
      o.honey = m.entities.filter((e) => e && e.kind === 'item' && e.item === 'honey').map((e) => e.x + ',' + e.y);
      // the drifts of salt along the salted path: on it or at its edges, clear of the graves' heads and the gate
      o.drifts = Q.PATH_DRIFTS.length >= 10 && Q.PATH_DRIFTS.every((d) => d.y > 56.95 && d.y < 58.06 && d.x > 60 && d.x < 67.2 && Q.RECENT.every((g) => Math.hypot(d.x - g.head[0], d.y - g.head[1]) > 0.12 || d.y < 58.0));
      // the Greening's risen mounds are long, not round: a bed with somebody stretching in it (the twins' double grave wider)
      o.beds = Q.risenPlan().every((r) => r.L >= (r.i === 0 ? 1.4 : 2) * r.W);
      const hash = (sp) => { let h = 2166136261; for (let i = 0; i < sp.data.length; i++) h = Math.imul(h ^ sp.data[i], 16777619); return (h >>> 0) + ':' + sp.w + 'x' + sp.h; };
      o.differ = { pics: new Set(Q.RECENT.map((g) => hash(Engine.sprites['p194_m' + g.i]))).size, looks: new Set(Q.RECENT.map((g) => [g.L.toFixed(3), g.W.toFixed(3), g.H.toFixed(3), g.rock, g.pebRock, g.sa.toFixed(3)].join())).size, n: Q.RECENT.length };
      // ---- the Massday grave and Davin's stone, in story order
      at(2, 21); o.d2 = { fresh: mine('fresh').length, davin: mine('davin').length };
      at(3, 10.5); o.d3a = { fresh: mine('fresh').length, davin: mine('davin').length };
      at(3, 11.5); o.d3b = { fresh: mine('fresh').length, davin: mine('davin').length };
      at(1, 10); const tk = () => Object.keys((NPCS[Q.SEXTON] || {}).topics || {});
      o.topicBefore = tk().includes(Q.TX.tDavin); o.topicsDefined = tk().every((k) => typeof NPCS[Q.SEXTON].topics[k] === 'string');
      at(3, 13.5); o.topicAfter = tk().includes(Q.TX.tDavin) && NPCS[Q.SEXTON].topics[Q.TX.tDavin] === Q.TX.aDavin;
      at(3, 12.5); o.d3c = { fresh: mine('fresh').length, davin: mine('davin').length, label: (mine('davin')[0] || {}).label === Q.TX.davin };
      at(5, 9); o.d5 = { davin: mine('davin').length, recent: mine('recent').length + mine('fresh').length };
      // a stage that comes while you stand there: day 3, 11:59 -> 12:01
      at(3, 11.98); const before = mine('davin').length; G.tod = 12.02 / 24; for (let i = 0; i < 4; i++) update(0.3); o.live = [before, mine('davin').length];
      // ---- no pebbles on the famine stones (the twins', the fieldstone, the miller's), every other token kept
      const tok = (k) => (P.SPECS.find((s) => s.kind === k) || {}).tok || {};
      o.pebbles = P.SPECS.filter((s) => s.tok && s.tok.pebbles).length;
      o.tokens = [!!tok('round').ribbon, !!tok('point').flowers, tok('slab').cup === 'tin', !!tok('board').ribbon, P.SPECS.filter((s) => s.kind === 'loaf').map((s) => Object.keys(s.tok).join('')).join(',')];
      // ---- the mites: none in the burying ground, a swarm in the clearing (once; saved; dead stays dead)
      at(1, 10);
      o.yardMites = G.map.entities.filter((e) => e && e.kind === 'enemy' && e.type === 'mites' && e.x > YD.x0 - 1 && e.y > YD.y0 - 1).length;
      o.slot = G.map.entities.filter((e) => e && e._mitesWas).map((e) => [e.kind, e.type, e.x, e.solid, e.hidden, e.dead].join());
      go('clearing'); go('oakhaven'); go('clearing');
      const cm = () => G.map.entities.filter((e) => e && e.kind === 'enemy' && e.id === Q.MITES.id);
      o.clear = { n: cm().length, wild: cm().every((e) => G.map.id === 'clearing') };
      const s1 = snapshotGame(); restoreGame(JSON.parse(JSON.stringify(s1))); go('clearing'); o.clear.afterLoad = cm().length;
      cm()[0].dead = true; cm()[0].hp = 0; const s2 = snapshotGame(); restoreGame(JSON.parse(JSON.stringify(s2))); go('clearing'); o.clear.dead = cm().length === 1 && cm()[0].dead === true;
      // an old save: the slot carries the swarm's place and solidity; on entry it is pinned out of the world again
      const old = snapshotGame(), oi = G.maps.oakhaven.entities.findIndex((e) => e && e._mitesWas);
      old.maps.oakhaven.ents[oi] = { x: 62.5, y: 57.5, hp: 10, dead: false, state: 'idle', solid: true, homeX: 62.5, homeY: 57.5 };
      restoreGame(old); go('oakhaven'); const sl = G.map.entities[oi]; o.oldSave = [sl._mitesWas, sl.x, sl.solid, sl.hidden, sl.dead].join();
      // ---- the sexton: his hours, by the clock; gone with Oakhaven's people; his identity
      const sx = (h) => { at(1, h); return mine('sexton').length; };
      o.hours = [7, 8.0, 9.0, 11.5, 12.5, 13.5, 16.0, 17.0, 23.5].map((h) => sx(h));
      at(1, 10); const e1 = mine('sexton')[0]; o.sext = { sprite: e1 && e1.sprite, id: e1 && e1.id, name: NPCS[Q.SEXTON] && NPCS[Q.SEXTON].name, ident: typeof DRESS182 !== 'undefined' ? DRESS182.identity(e1, G.map) : null, solid: e1 && e1.solid, transient: e1 && e1.transient };
      go('tavern'); at(1, 10); o.sext.ident2 = typeof DRESS182 !== 'undefined' ? DRESS182.identity(mine('sexton')[0], G.map) : null;
      o.sext.topics = Object.keys(NPCS[Q.SEXTON].topics).filter((k) => NPCS[Q.SEXTON].topics[k]).length;
      // he walks: two moments a few seconds apart put him in two places, or at a grave's head
      const w1 = Q.sextonAt(9.2), w2 = Q.sextonAt(9.2 + 4 / 3600 * 90 / 90);
      o.sext.route = !!(w1 && w2) && Q.SHIFTS.every(([a, b]) => Q.route(b - a).end <= b - a + 1e-9) && JSON.stringify(Q.sextonAt(10.3)) === JSON.stringify(Q.sextonAt(10.3));
      o.sext.lane = [8.6, 9.5, 10.5, 11.2, 13.4, 15.1].every((h) => { const w = Q.sextonAt(h); if (!w) return true; const c = G.map.get(w.x | 0, w.y | 0); return !c || !c._p177; });
      // ---- Orrin Pale, one man: at every half hour of a day, in at most one place, and where his day puts him
      const vis = (m, f) => m.entities.filter((e) => e && f(e) && !e.hidden).length;
      const isOrrin = (e) => e.kind === 'npc' && ['orrin', 'p16h_orrin', 'p29_sexton', Q.SEXTON].includes(e.id);
      const day = (d) => { const bad = [], figs = new Set(); for (let h = 0; h < 24; h += 0.5) {
        G.day = d; G.tod = h / 24; G.state = 'paused'; loadMap('chapel'); G.state = 'play'; update(0.3);
        const ch = vis(G.map, isOrrin); G.map.entities.filter((e) => e && isOrrin(e) && !e.hidden).forEach((e) => figs.add(e.sprite));
        G.tod = h / 24; G.state = 'paused'; loadMap('oakhaven'); G.state = 'play'; update(0.3);
        const oak = vis(G.map, isOrrin); G.map.entities.filter((e) => e && isOrrin(e) && !e.hidden).forEach((e) => figs.add(e.sprite));
        const w = Q.orrinAt(h), want = w === 'home' || w === 'none' ? 0 : 1;
        if (ch + oak !== want || (w === 'chapel' || w === 'door') !== (ch === 1) || (w === 'graves' || w === 'paths') !== (oak === 1)) bad.push(h + ':' + w + ':' + ch + '/' + oak);
      } return { bad, figs: [...figs] }; };
      o.oneMan = day(1);
      // while the Gazette business needs him, the heist wins: by the west door at every hour, the graves without him
      G.flags.p16h_l_q = 1; o.heist = { at: [3, 10, 14, 23.5].map((h) => Q.orrinAt(h)).join(), day: day(1) }; delete G.flags.p16h_l_q;
      o.faces = typeof FACES124 !== 'undefined' && FACES124.portrait ? ['orrin', 'p16h_orrin', 'p29_sexton', Q.SEXTON].map((id) => FACES124.portrait(id)) : null;
      // ---- the Greening
      at(1, 10); o.preGreen = mine('risen').length + mine('pale').length;
      const keep = G.maps.oakhaven; G.flags.greening = true; G.maps.oakhaven = buildOakhaven(true); at(8, 15);
      o.green = { risen: mine('risen').length, pale: mine('pale').length, recent: mine('recent').length, davin: mine('davin').length, sexton: mine('sexton').length, paleFoe: mine('pale').every((e) => e.kind === 'deco'), paleLabel: (mine('pale')[0] || {}).label === Q.TX.pale };
      const f0 = (mine('pale')[0] || {}).sprite; Engine.animT = (Engine.animT || 0) + 2.1; update(0.05); o.green.moves = f0 !== (mine('pale')[0] || {}).sprite;
      // ---- the 3D pieces, by stage (the mesh extension, into a stand-in builder)
      const mesh = (m) => { const B = { v: new Float32Array(1 << 20), nv: 0, ni: 0, vert() { return this.nv++; }, tri() { this.ni += 3; }, quad() { this.ni += 6; } }; const n = Q.meshExt(m, { B, tex: () => 0, MAT: Engine.MAT || { other: 0, wall: 4 }, ZK: 0.61875 }); return n; };
      o.mesh = { green: mesh(G.map), pale: !!Q.BUILT.pale };
      G.maps.oakhaven = keep; G.flags.greening = false;
      at(2, 10); o.mesh.d2 = mesh(G.map); at(3, 13); o.mesh.d3 = mesh(G.map); o.mesh.d3b = mesh(G.map); o.mesh.other = mesh(G.maps.tavern);
      // ---- nothing saved
      at(3, 13); const snap = JSON.stringify(snapshotGame().maps.oakhaven || {}); o.saved = /p194_|_g194/.test(snap);
      // ---- the same every build, and no random draw
      const sig = () => G.map.entities.filter((e) => e && e._g194 && !/sexton|barrow|throw/.test(e._g194)).map((e) => e._g194 + e.sprite + ':' + e.x.toFixed(3) + ',' + e.y.toFixed(3)).join('|');
      // other modules draw on entering the town (their passers-by); this one must add none: count with it on and off
      const enter = () => { let n = 0; const R0 = Math.random; Math.random = function () { n++; return R0(); }; try { go('tavern'); G.state = 'paused'; loadMap('oakhaven'); G.state = 'play'; } finally { Math.random = R0; } return n; };
      const a = sig(); const dOn = enter(); const b = sig();
      GFX.graves194 = false; GFX.changed(); const dOff = enter(); GFX.graves194 = true; GFX.changed(); enter();
      o.same = a === b && a === sig() && a.length > 0;
      o.drawsOnEntry = dOn - dOff;
      // ---- the switches
      GFX.graves194 = false; GFX.changed(); update(0.3); o.off = G.map.entities.filter((e) => e && e._g194).length;
      GFX.graves194 = true; GFX.changed(); update(0.3); o.back = mine('recent').length + mine('fresh').length;
      GFX.graves177 = false; GFX.changed(); update(0.3); o.off177 = G.map.entities.filter((e) => e && e._g194).length;
      GFX.graves177 = true; GFX.changed(); update(0.3);
      GFX.plain(); update(0.3); o.plain = G.map.entities.filter((e) => e && e._g194).length;
      PRESETS.apply('medium'); GFX.changed(); update(0.3); o.medium = mine('recent').length > 0;
      try { renderAccessibilityMenu(); o.opt = !!document.getElementById('gfx-graves194'); closeModal(); } catch (e) { o.opt = 'err ' + e.message; }
      // ---- the French of every line is in the story locale
      o.fr = typeof STORYI18N !== 'undefined' && STORYI18N.has ? Q.TEXTS.every((t) => STORYI18N.has(t)) : null;
      return o;
    });
    console.log(JSON.stringify(r));
    check(r.items.length === 0 && r.honey.includes('57.4,59.6') && !r.honey.includes('66.5,58.5'), 'no pickup in a wall or a door, on the burying ground\'s paths or on a grave; the honey moved off the graves (' + JSON.stringify([r.items, r.honey]) + ')');
    check(r.drifts, 'the salt\'s drifts lie along the salted path, clear of the graves\' heads');
    check(r.beds, 'the risen mounds are long, like a bed, not round');
    check(!r.topicBefore && r.topicAfter && r.topicsDefined, 'the sexton\'s subject "Davin Hale" is offered only once the stone stands, and every subject he offers has an answer');
    check(r.oneMan.bad.length === 0 && r.oneMan.figs.length === 1 && r.oneMan.figs[0] === 'sexton', 'Orrin Pale is one man: at every half hour in at most one place, where his day puts him, in one figure (' + JSON.stringify(r.oneMan) + ')');
    check(r.heist.at === 'door,door,door,door' && r.heist.day.bad.length === 0, 'while the Gazette business needs him he stays by the chapel\'s west door, and the graves go without him (' + JSON.stringify(r.heist) + ')');
    if (r.faces) check(r.faces.every((f) => f === 'own_orrin'), 'one face for him under every id (' + r.faces.join() + ')');
    check(r.d1.recent === 6 && r.d1.fresh === 0 && r.d1.davin === 0 && r.d1.risen === 0 && r.d1.pale === 0, 'before Massday: six recent graves, no Massday grave, no Davin stone, nothing of the Greening (' + JSON.stringify(r.d1) + ')');
    check(r.place.bad.length === 0 && r.place.inYard && !r.place.oak && !r.place.famine, 'no grave, mound or marker on a road, a path, a door or a wall, nor on the oak or a famine grave (' + r.place.bad.join(' ') + ')');
    check(r.differ.pics === r.differ.n && r.differ.looks === r.differ.n, 'every recent grave looks different (' + JSON.stringify(r.differ) + ')');
    check(r.d2.fresh === 0 && r.d2.davin === 0 && r.d3a.fresh === 0 && r.d3a.davin === 0 && r.d3b.fresh === 1 && r.d3b.davin === 0 && r.d3c.fresh === 1 && r.d3c.davin === 1 && r.d3c.label && r.d5.davin === 1 && r.d5.recent === 7, 'story order: the Massday grave from Massday at eleven, Davin Hale\'s stone from Massday noon and after (' + JSON.stringify([r.d2, r.d3a, r.d3b, r.d3c, r.d5]) + ')');
    check(r.live[0] === 0 && r.live[1] === 1, 'Davin\'s stone appears while you stand there when noon comes');
    check(r.pebbles === 0 && r.tokens.slice(0, 4).every(Boolean) && r.tokens[4] === ',flowers,cup', 'no pebbles on the famine stones; every other token kept (' + JSON.stringify(r.tokens) + ')');
    check(r.yardMites === 0 && r.slot.length === 1 && r.slot[0] === 'enemy,mites,-9,false,true,true', 'no mites in the burying ground; their slot in Oakhaven\'s list keeps a foe, dead and hidden off the map (' + JSON.stringify(r.slot) + ')');
    check(r.clear.n === 1 && r.clear.afterLoad === 1 && r.clear.dead, 'the swarm wanders the clearing outside the Hedge: once, kept by a save, and dead stays dead (' + JSON.stringify(r.clear) + ')');
    check(r.oldSave === 'true,-9,false,true,true', 'an old save cannot put the swarm\'s place back on the stand-in (' + r.oldSave + ')');
    check(JSON.stringify(r.hours) === JSON.stringify([0, 0, 1, 1, 0, 1, 1, 0, 0]), 'the sexton salts the new graves from 8:30 to 12 and from 13 to 16:30, and is not there at 7, 12:30, 17 or 23:30 (' + r.hours.join('') + ')');
    check(r.sext.sprite === 'sexton' && r.sext.name === 'Orrin Pale, sexton' && r.sext.ident === 'p194_sexton' && r.sext.ident2 === r.sext.ident && r.sext.solid && r.sext.transient && r.sext.topics >= 3, 'the sexton is the game\'s Orrin Pale, in his own figure, with a stable identity and his subjects (' + JSON.stringify(r.sext) + ')');
    check(r.sext.route && r.sext.lane, 'his round is a pure function of the hour, inside each shift, never through a wall');
    check(r.preGreen === 0 && r.green.risen === 23 && r.green.pale === 1 && r.green.recent === 0 && r.green.davin === 1 && r.green.sexton === 0 && r.green.paleFoe && r.green.paleLabel, 'the Greening only in the greened town: 23 risen mounds, the pale thing (not a foe), Davin\'s stone kept, the sexton gone (' + JSON.stringify(r.green) + ')');
    check(r.green.moves, 'the pale thing moves');
    check(r.mesh.green > r.mesh.d3 && r.mesh.d3 > r.mesh.d2 && r.mesh.d2 > 0 && r.mesh.d3 === r.mesh.d3b && r.mesh.other === 0 && r.mesh.pale, 'the 3D pieces follow the stage and are the same each build (' + JSON.stringify(r.mesh) + ')');
    check(!r.saved, 'nothing of it is saved');
    check(r.same && r.drawsOnEntry === 0, 'the same every build, and entering draws no random number (' + r.drawsOnEntry + ')');
    check(r.off === 0 && r.back > 0 && r.off177 === 0 && r.plain === 0 && r.medium, 'switch off, the burying ground\'s switch off and GFX.plain take it all away; on again, back (' + JSON.stringify([r.off, r.back, r.off177, r.plain]) + ')');
    check(r.opt === true, 'Options has the switch (' + r.opt + ')');
    if (r.fr !== null) check(r.fr, 'every line is in the French story locale');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
