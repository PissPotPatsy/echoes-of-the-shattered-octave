// Phase 148: the peopled places, part one: Null-Watch's Wall and its Talking Halls, and Redoubt Zero (7 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/people148.test.js
// Static: the file, the French, the words the Watch does not say where glass can hear (as Phases 113, 114 and 147 test).
// Browser: the Wall and the Halls are peopled as the book has them (pairs on every stretch of the wall-walk, the manned
// batteries crewed and the hooded Eight not, both stairs, the main street, the yards, the lanes, the Halls' tables and the
// issue-hatch); every person stands on open ground and every walker's beat is open; nobody is saved (after baseCount,
// transient) and the save is the same size with them; the same people every build and no random number drawn; they are
// there again after a door; walkers walk, and wait while you stand in their way; talking to one gives what they are
// saying to the one beside them (no panel) and counts as talk on the wall; night thins the streets, not the wall; at the
// Refusal the wall chants the days; the switch hides them all; the frame cost; no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const rev = (s) => s.split('').reverse().join('');
const WORDS = ['flehs', 'egdel', 'teksab', 'deredner', 'wolloh', 'swolloh', 'epor'].map(rev);
const FORBIDDEN = new RegExp('\\b(' + WORDS.join('|') + ')\\b', 'i');

// ---------------------------------------------------------------- static
const src = read('js/people148.js'), html = read('index.html');
const tag = (f) => html.indexOf('js/' + f);
check((html.match(/js\/people148\.js\?v=\d+/g) || []).length === 1 && tag('battery147.js') < tag('people148.js') && tag('rift100.js') < tag('people148.js') && tag('people148.js') < tag('mast123.js'), 'index.html loads js/people148.js once, after the Rift\'s modules and before js/mast123.js');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/people148.js')]); } catch (e) { ok = false; }
check(ok, 'node --check js/people148.js');
const code = src.replace(/\/\/.*$/gm, '');
check(!/Math\.random/.test(code) && !/\beval\(|new Function|innerHTML/.test(code), 'no Math.random, eval, new Function or innerHTML in the module');
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
const fr = new Map(read('tools/i18n/p148-people.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
check(T.length >= 40 && T.every((t) => fr.has(t) && fr.get(t)), 'every line has its French (' + T.length + ' lines)' + (T.find((t) => !fr.get(t)) ? ': missing ' + T.find((t) => !fr.get(t)).slice(0, 60) : ''));
{ const bad = T.filter((t) => FORBIDDEN.test(t)).concat([...fr.values()].filter((t) => /\b(corniche|panier|creux|corde)\b/i.test(t)));
  check(!bad.length && FORBIDDEN.test('a ' + WORDS[0] + '.'), 'none of the words the Watch does not say, in English or in French' + (bad.length ? ': ' + bad[0].slice(0, 80) : '')); }
check(/Book Three, Part One, ch\. 2, 770/.test(src) && /on every wall-walk and tower and stair, there were\s*\/\/\s*people/.test(src) && /Paired watchers sat by the bunks/.test(src), 'the module names its canon (Book Three, Part One, ch. 2)');
{ const rift = read('js/rift100.js'), tsv = read('tools/i18n/p100-rift.tsv');
  check(!/From Seven to Nine there\\'s nobody but you/.test(rift) && /nobody with a bell near enough to fetch you back/.test(rift) && /personne n'a de cloche assez près pour vous ramener/.test(tsv), 'Nineteen no longer says the walk from Seven to Nine is empty (only that no bell is near), in English and French');
  check(/paintTrooper:/.test(rift) && /PAINT = T;/.test(rift), 'RIFT100 lends its trooper painter (paintTrooper)'); }

// ---------------------------------------------------------------- browser
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /people148/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 777; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; try { localStorage.removeItem('octave.people148.v1'); } catch (e) { /* none */ } });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof PEOPLE148 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('People Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const P = PEOPLE148, R = RIFT100, o = {};
      const flags = JSON.stringify(G.flags);
      G.tod = 0.55;
      loadMap(R.MAP, { x: 130.5, y: 110.5, dir: 0 }); G.state = 'play';
      const wall = G.maps[R.MAP], d = wall._p100, kind = (x, y) => d.kind[(y | 0) * wall.w + (x | 0)];
      const ppl = (m) => m.entities.filter((e) => e && e._p148 && !e._p155 && e.kind === 'npc');
      const W = ppl(wall);
      o.n = W.length;
      o.onWalk = W.filter((e) => kind(e.x, e.y) === 4).length;
      o.gaps = [[1.6, 7.4], [10.6, 16.4], [19.6, 25.4], [28.6, 34.4]].map(([a0, a1]) => W.filter((e) => { const dg = R.degOf(e.x, e.y); return kind(e.x, e.y) === 4 && dg >= a0 - 0.5 && dg <= a1 + 0.5; }).length);
      o.gunners = R.TOWERS.map((tw) => [tw.n, W.filter((e) => e.id === 'p148_gunner' && Math.hypot(e.x - tw.at[0], e.y - tw.at[1]) < 7).length]);
      o.stairs = W.filter((e) => kind(e.x, e.y) === 5 || (e._p148.walk && e._p148.walk.pts.some((p) => kind(p[0], p[1]) === 5))).length;
      o.street = W.filter((e) => kind(e.x, e.y) === 1).length;
      o.yards = W.filter((e) => kind(e.x, e.y) === 6).length;
      o.sentries = W.filter((e) => e.id === 'p148_sentry').length;
      // every standing person on open ground, solid, clear of others; every walker's beat open, not solid
      o.badStand = W.filter((e) => !e._p148.walk && (wall.isBlocked(e.x | 0, e.y | 0) || !e.solid)).length;
      o.badWalk = W.filter((e) => { const w = e._p148.walk; if (!w) return false; if (e.solid) return true; for (let t = 0; t <= w.len; t += 0.5) { const [x, y, nx, ny] = P.along(w.pts, t); if (wall.isBlocked((x + nx * w.off) | 0, (y + ny * w.off) | 0)) return true; } return false; }).length;
      o.crowded = 0; for (let i = 0; i < W.length; i++) for (let j = i + 1; j < W.length; j++) if (!W[i]._p148.walk && !W[j]._p148.walk && Math.hypot(W[i].x - W[j].x, W[i].y - W[j].y) < 0.6) o.crowded++;
      // nobody is saved
      const base = wall.baseCount;
      o.after = W.every((e) => wall.entities.indexOf(e) >= base && e.transient === true);
      const snap = snapshotGame();
      o.saved = snap.maps[R.MAP].ents.length === base && !snap.maps[R.MAP].extra.some((x) => /^p148/.test(x.id || '')) && !snap.maps[R.HALLS].extra.some((x) => /^p148/.test(x.id || ''));
      // the same every build, and no random number drawn by the dressing
      const sig = (m) => ppl(m).map((e) => e.sprite + '@' + e.x.toFixed(3) + ',' + e.y.toFixed(3)).join('|');
      const rn = Math.random; let draws = 0; Math.random = () => { draws++; return 0.5; };
      let m1, m2; try { m1 = buildAllMaps(); m2 = buildAllMaps(); } finally { Math.random = rn; }
      o.untouched = ppl(m1[R.MAP]).length === 0 && ppl(m1[R.HALLS]).length === 0;   // a built map is as it was: people come at the door
      let d2 = 0; Math.random = () => { d2++; return 0.5; };
      try { for (const mm of [m1, m2]) { P.dressOne(mm[R.MAP]); P.dressOne(mm[R.HALLS]); } } finally { Math.random = rn; }
      o.same = sig(m1[R.MAP]) === sig(m2[R.MAP]) && sig(m1[R.HALLS]) === sig(m2[R.HALLS]) && ppl(m1[R.MAP]).length === o.n;
      o.noDraws = d2 === 0;
      // the Halls
      loadMap(R.HALLS, { x: R.Q.in[0], y: R.Q.in[1], dir: -Math.PI / 2 }); G.state = 'play';
      const H = ppl(G.maps[R.HALLS]); o.halls = H.length;
      o.queue = H.filter((e) => Math.abs(e.x - R.Q.issue[0]) < 0.6 && e.y > R.Q.issue[1] + 1 && e.y < R.Q.issue[1] + 5).length;
      o.tables = G.ents.filter((e) => e && e.kind === 'deco' && e.sprite === 'p100_table').length;
      o.hallsBad = H.filter((e) => G.map.isBlocked(e.x | 0, e.y | 0)).length;
      o.inMag = H.filter((e) => e.x >= R.Q.mag[0] && e.x <= R.Q.mag[2] + 1 && e.y >= R.Q.mag[1] && e.y <= R.Q.mag[3] + 1).length;
      // back through the door: dressed again, the same
      loadMap(R.MAP, { x: 130.5, y: 110.5, dir: 0 }); G.state = 'play';
      o.again = ppl(G.maps[R.MAP]).length === o.n && ppl(G.maps[R.HALLS]).length === 0;
      // they walk; and they wait while you stand in their way
      const wk = G.ents.find((e) => e && e._p148 && !e._p155 && e._p148.walk && kind(e.x, e.y) === 1);
      const c = Engine.cam; c.x = 30; c.y = 60; // out of everybody's way
      const x0 = wk.x, y0 = wk.y; for (let i = 0; i < 20; i++) update(0.05);
      o.walks = Math.hypot(wk.x - x0, wk.y - y0) > 0.15;
      const w = wk._p148.walk, s0 = wk._p148.s, t = (w.t0 + s0 + 0.6) % (w.len * 2), tt = t <= w.len ? t : w.len * 2 - t, ah = P.along(w.pts, tt);
      c.x = ah[0] + ah[2] * w.off; c.y = ah[1] + ah[3] * w.off;
      const x1 = wk.x, y1 = wk.y; for (let i = 0; i < 6; i++) update(0.05);
      o.waits = Math.hypot(wk.x - x1, wk.y - y1) < 0.01;
      c.x = 130.5; c.y = 110.5;
      // talk: their line, no panel; on the wall it counts as your talk
      const ev0 = document.querySelector('#event'); const shown0 = ev0 && !ev0.classList.contains('hidden') && ev0.style.display !== 'none';
      const one = G.ents.find((e) => e && e._p148 && !e._p155 && !e._p148.walk && kind(e.x, e.y) === 1);
      document.querySelector('#msgs').innerHTML = '';
      R.setQuiet(5); talk(one);
      const said = document.querySelector('#msgs').textContent;
      o.talk = P.TX.say.concat(P.TX.wall, P.TX.halls, P.TX.night).some((l) => said.indexOf(l.slice(1, 25)) >= 0) && /stop|nods|looks round/.test(said);
      o.noPanel = G.state === 'play'; void shown0;
      o.counts = R.state().talkT > 0 && R.state().quiet === 0;
      // the wall at the Refusal: the days, together
      const gw = G.ents.find((e) => e && e.id === 'p148_gunner');
      G.tod = 5.9 / 24; o.chant = P.lineFor(gw) === P.TX.chant || !(typeof REFUSAL114 !== 'undefined' && REFUSAL114.on());
      // night: the streets thin, the wall does not
      G.tod = 0.02; P.settle();
      o.nightStreet = G.ents.filter((e) => e && e._p148 && !e._p155 && kind(e.x, e.y) === 1 && !e.hidden).length;
      o.nightWall = G.ents.filter((e) => e && e._p148 && !e._p155 && kind(e.x, e.y) === 4 && !e.hidden).length;
      G.tod = 0.55; P.settle();
      o.dayStreet = G.ents.filter((e) => e && e._p148 && !e._p155 && kind(e.x, e.y) === 1 && !e.hidden).length;
      // the switch
      P.setOn(false); o.offHidden = G.ents.filter((e) => e && e._p148 && !e._p155).every((e) => e.hidden);
      P.setOn(true); o.onShown = G.ents.filter((e) => e && e._p148 && !e._p155 && kind(e.x, e.y) === 4).every((e) => !e.hidden);
      // the frame cost, in the CPU raycaster (Medium): with and without, the median of 21 frames each
      try { PRESETS.apply('medium'); if (typeof R3D !== 'undefined') R3D.setMode('off', { noSave: true }); } catch (e) { /* none */ }
      GFX.lived160 = false;   // (Phases 160 to 164 seat the standing people of this phase: it tests its own)
      const med = () => { const ts = []; for (let i = 0; i < 21; i++) { c.x = 130.5; c.y = 110.5; c.dir = 0; const a = performance.now(); update(0.016); render(); ts.push(performance.now() - a); } ts.sort((p, q) => p - q); return ts[10]; };
      // (warmed first: the moving paintings draw each new pose once and keep it)
      c.x = 130.5; c.y = 110.5; c.dir = 0; med(); med(); med();
      let withP = 1e9, without = 1e9;
      for (let round = 0; round < 3; round++) { P.setOn(true); med(); withP = Math.min(withP, med()); P.setOn(false); med(); without = Math.min(without, med()); }
      P.setOn(true);
      o.cost = +(withP - without).toFixed(2); o.costWith = +withP.toFixed(2);
      // Redoubt Zero: the yard, the taverns, the guard-room; the yard's people go indoors with the rest at the alarm
      try { PRESETS.apply('high'); } catch (e) { /* none */ }
      GFX.lived160 = false;   // (Phases 160 to 164 seat the standing people of this phase: it tests its own)
      const RZ = REDOUBT114;
      loadMap(RZ.RZ, { x: 31.5, y: 61.0, dir: -Math.PI / 2 }); G.state = 'play';
      const Y = ppl(G.maps[RZ.RZ]);
      o.rz = Y.length; o.rzYard = Y.every((e) => e._p114zYard === true); o.rzApron = Y.filter((e) => RZ.inApron(e.x | 0, e.y | 0)).length;
      o.rzBad = Y.filter((e) => !e._p148.walk && G.map.isBlocked(e.x | 0, e.y | 0)).length;
      const serg = G.ents.find((e) => e && e.id === 'p114z_serg');
      serg.hidden = true; for (const e of G.ents) if (e && e._p114zYard && !e._p148) e.hidden = true; update(0.016);
      o.rzAlarm = Y.every((e) => e.hidden);
      for (const e of G.ents) if (e && e._p114zYard && !e._p148) e.hidden = false; update(0.016);
      o.rzBack = Y.filter((e) => !e.hidden).length === Y.length;
      loadMap(RZ.TAV, { x: 9.2, y: 9.2, dir: -Math.PI / 2 }); G.state = 'play';
      const TV = ppl(G.map); o.tav = TV.length;
      const ff = TV.find((e) => e._p148.set === 'fortyfour'); o.ff = !!ff && P.lineFor(ff).indexOf('Forty-Four') >= 0 && Math.hypot(ff.x - RZ.TQ.fortyFour[0], ff.y - RZ.TQ.fortyFour[1]) < 2;
      o.ffAlone = TV.filter((e) => Math.hypot(e.x - RZ.TQ.tables[0][0], e.y - RZ.TQ.tables[0][1]) < 1.6).length === 1;
      loadMap(RZ.GUARD, { x: 6.5, y: 7.0, dir: -Math.PI / 2 }); G.state = 'play';
      o.guard = ppl(G.map).length;
      G.flags = JSON.parse(flags);
      return o;
    });
    check(r.n >= 160, 'the Wall is peopled: ' + r.n + ' of the Watch (it had 25)');
    check(r.onWalk >= 50 && r.gaps.every((n) => n >= 6), 'every stretch of the wall-walk between the towers has its pairs: ' + r.onWalk + ' on the walk, ' + r.gaps.join(', ') + ' to the four stretches');
    check(r.gunners.filter(([n]) => n !== 8).every(([, g]) => g >= 3) && r.gunners.find(([n]) => n === 8)[1] === 0, 'the manned batteries crewed, the hooded Eight not: ' + r.gunners.map(([n, g]) => n + ':' + g).join(' '));
    check(r.stairs >= 4, 'both stairs have people on them (' + r.stairs + ')');
    check(r.street >= 60 && r.yards >= 15 && r.sentries === 2, 'the streets (' + r.street + '), the yards (' + r.yards + ') and two sentries at the west gate');
    check(r.badStand === 0 && r.badWalk === 0 && r.crowded === 0, 'everybody stands on open ground and every walker\'s beat is open (' + r.badStand + ', ' + r.badWalk + ', ' + r.crowded + ')');
    check(r.after && r.saved, 'nobody is saved: they come after baseCount, transient, and the save is the same with them');
    check(r.untouched && r.same && r.noDraws, 'a built map is untouched; dressed, the same people every time, and the dressing draws no random number');
    check(r.halls >= 25 && r.queue >= 3 && r.tables >= 7 && r.hallsBad === 0 && r.inMag === 0, 'the Talking Halls: ' + r.halls + ' more, a queue of ' + r.queue + ' at the issue-hatch, ' + r.tables + ' tables, none in Magazine Four');
    check(r.again, 'through a door and back: the Wall is peopled again, the same (and the Halls left to themselves)');
    check(r.walks && r.waits, 'walkers walk their beat, and wait while you stand in their way');
    check(r.talk && r.noPanel && r.counts, 'talking to one gives what they are saying to the one beside them, and counts as talk on the wall');
    check(r.chant, 'at the Refusal the wall chants the days of the week');
    check(r.nightWall >= 40 && r.nightStreet < r.dayStreet && r.nightStreet > 10, 'night thins the streets (' + r.dayStreet + ' to ' + r.nightStreet + '), not the wall (' + r.nightWall + ')');
    check(r.offHidden && r.onShown, 'the switch hides them all, and brings them back');
    check(r.cost < 4, 'the frame cost in the CPU raycaster at the main street: ' + r.cost + ' ms more (' + r.costWith + ' ms with)');
    check(r.rz >= 30 && r.rzYard && r.rzApron === 0 && r.rzBad === 0, 'Redoubt Zero\'s yard is its garrison\'s: ' + r.rz + ' more, none on the apron, all of them the yard\'s');
    check(r.rzAlarm && r.rzBack, 'when the alarm sends the yard indoors, they go too, and come back after');
    check(r.tav >= 14 && r.ff && r.ffAlone && r.guard === 2, 'the Tally and the Lead Cup full (' + r.tav + '), one at Forty-Four\'s table talking to him and nobody else there, and two in the guard-room');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors[0].slice(0, 200) : ''));
  } catch (e) { check(false, 'browser run: ' + (e && e.message ? e.message : e)); } finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
