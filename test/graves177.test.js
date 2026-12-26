// Phase 177: the graveyard (8 Dec 2026). The owner: "the family graves should all be on the far edge of town in their own
// area connected by a path. place all grave stones off the road way and make them all look different from one another."
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/graves177.test.js
// Static: loaded once; node --check; no Math.random; every line has its French.
// Browser: Oakhaven's burying ground at the town's far (south-east) edge, walled, its gate open, a path from Carders' Lane
// to the gate; the sixteen famine graves (and the sexton's barrow) inside it, none on a road, a path, a door or a wall, each
// picture different from every other, each standing on the ground; the book's dead and Phase 168's lines kept; transient,
// never saved; the same every build; the switch off (and GFX.plain) gives Phase 168's stones by the chapel and no ground;
// on again, back; the greened town keeps it (the graves stand in every stage); no page errors.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };
const html = read('index.html'), src = read('js/graves177.js');
check((html.match(/js\/graves177\.js\?v=\d+/g) || []).length === 1 && html.indexOf('js/graves177.js') > html.indexOf('js/famine168.js'), 'index.html loads js/graves177.js once, after js/famine168.js');
let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, 'js/graves177.js')]); } catch (e) { ok = false; }
check(ok && !/Math\.random/.test(src.replace(/\/\/.*$/gm, '')), 'node --check, and no Math.random');
const fr = new Map(read('tools/i18n/p177-graves.tsv').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const T = [...src.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(T.length >= 3 && T.every((t) => fr.has(t) && fr.get(t)), 'every line has its French (' + T.length + ')');

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /graves177|famine168/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof GRAVES177 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Grave Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const o = {}, Q = GRAVES177;
      const go = (id) => { G.state = 'paused'; loadMap(id); G.state = 'play'; update(0.05); try { closeModal(); hide('#event'); } catch (e) { /* none */ } };
      const fname = (m, x, y) => { const f = m.floorCells[y * m.w + x]; return (m.floorTextures && m.floorTextures[f]) || m.floor; };
      const survey = (m) => {
        const all = m.entities.filter((e) => e && e._p177), g = all.filter((e) => e._p177 !== 'barrow');
        const bad = [];
        for (const e of all) {
          const r = Math.max(e.radius, 0.12);
          for (const [dx, dy] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) {
            const x = (e.x + dx) | 0, y = (e.y + dy) | 0, c = m.get(x, y), f = fname(m, x, y);
            if (c || /cobble|track|salt|flag|water/.test(f)) { bad.push(e.sprite + '@' + x + ',' + y + ':' + (c ? (c.door ? 'door' : 'wall') : f)); break; }
          }
        }
        const Y = Q.YARD, inside = all.every((e) => e.x > Y.x0 && e.x < Y.x1 && e.y > Y.y0 && e.y < Y.y1);
        const count = {}; for (const e of g) count[e._p177] = (count[e._p177] || 0) + 1;
        const hash = (sp) => { let h = 2166136261; for (let i = 0; i < sp.data.length; i++) h = Math.imul(h ^ sp.data[i], 16777619); return (h >>> 0) + ':' + sp.w + 'x' + sp.h; };
        const pics = new Set(g.map((e) => hash(Engine.sprites[e.sprite]))), sprites = new Set(g.map((e) => e.sprite));
        const shapes = new Set(Q.SPECS.map((s) => s.kind)), sizes = new Set(Q.SPECS.map((s) => s.W.toFixed(3) + 'x' + s.H.toFixed(3)));
        // on the ground: the foot is the picture's last row, no height of its own off a flat yard, and nothing floats
        const ground = g.every((e) => { const sp = Engine.sprites[e.sprite]; let foot = false; for (let x = 0; x < sp.w; x++) if (sp.data[(sp.h - 1) * sp.w + x] >>> 24) foot = true; return foot && sp.dy === 0 && !(e.yOff < 0) && Math.abs(m.groundAt(e.x, e.y) - m.groundAt(e.x + 0.2, e.y)) < 0.06; });
        const labels = new Set(g.map((e) => e.label));
        return { n: g.length, barrow: all.length - g.length, bad, inside, count, pics: pics.size, sprites: sprites.size, shapes: shapes.size, sizes: sizes.size, ground, labels: labels.size, labelsOk: [...labels].every((l) => Object.values(FAMINE168.TX).includes(l)), solid: g.every((e) => e.solid), transient: all.every((e) => e.transient), p168: m.entities.filter((e) => e && e._p168).length };
      };
      const ground = (m) => {
        const walls = Q.WALL.every(([x, y]) => m.get(x, y) && m.get(x, y)._p177 && m.get(x, y).top < 1), gate = !m.get(Q.GATE[0], Q.GATE[1]);
        const path = Q.PATH.every(([x, y]) => /track/.test(fname(m, x, y))) && Q.SALT.every(([x, y]) => /salt/.test(fname(m, x, y)));
        // joined: the path's first cell touches Carders' Lane, each touches the next, the last is the gate, then the salted path
        const P = Q.PATH, joined = /cobble/.test(fname(m, P[0][0] - 1, P[0][1])) && P.every((c, i) => i === 0 || Math.abs(c[0] - P[i - 1][0]) + Math.abs(c[1] - P[i - 1][1]) === 1) && P[P.length - 1][0] === Q.GATE[0] && P[P.length - 1][1] === Q.GATE[1] && Q.SALT[0][0] === Q.GATE[0] + 1;
        // the far edge: against the Hedge on two sides, as far from the North Gate as the town goes
        const edge = m.get(Q.YARD.x1, 58) && m.get(Q.YARD.x1, 58).tex === 't_hedge' && m.get(63, Q.YARD.y1) && m.get(63, Q.YARD.y1).tex === 't_hedge';
        return { walls, gate, path, joined, edge: !!edge, none: Q.WALL.every(([x, y]) => !m.get(x, y)) && Q.PATH.every(([x, y]) => !/track/.test(fname(m, x, y))) };
      };
      go('oakhaven'); go('tavern'); go('oakhaven');
      o.on = survey(G.map); o.ground = ground(G.map);
      o.saved = JSON.stringify(snapshotGame().maps.oakhaven || {}).includes('p177');
      // the same every build
      const sig = (m) => m.entities.filter((e) => e && e._p177).map((e) => e.sprite + ':' + e.x.toFixed(3) + ',' + e.y.toFixed(3)).join('|');
      const s1 = sig(G.map); go('tavern'); go('oakhaven'); o.same = sig(G.map) === s1 && GRAVES177.SPECS.length === 16;
      // the switch off: Phase 168's stones by the chapel, no ground; on again
      GFX.graves177 = false; GFX.changed();
      o.off = { s: survey(G.map), g: ground(G.map), near: G.map.entities.filter((e) => e && e._p168).every((e) => Math.hypot(e.x - 48.5, e.y - 7) < 11), opt: null };
      go('tavern'); go('oakhaven'); o.off.reload = survey(G.map);
      GFX.graves177 = true; GFX.changed();
      o.back = { s: survey(G.map), g: ground(G.map) };
      GFX.plain(); o.plain = { s: survey(G.map), g: ground(G.map) };
      PRESETS.apply('medium'); GFX.graves177 = true; GFX.changed();
      try { renderAccessibilityMenu(); o.opt = !!document.getElementById('gfx-graves177'); closeModal(); } catch (e) { o.opt = 'err ' + e.message; }
      // story order: the greened town keeps them (as Phase 168 had them, in every stage)
      const keep = G.maps.oakhaven; G.flags.greening = true; G.maps.oakhaven = buildOakhaven(true); go('oakhaven');
      o.greened = { s: survey(G.map), g: ground(G.map) };
      G.maps.oakhaven = keep; G.flags.greening = false; go('oakhaven');
      return o;
    });
    console.log(JSON.stringify(r));
    const s = r.on, g = r.ground;
    check(g.walls && g.gate && g.edge, 'a walled burying ground at the town\'s far south-east edge, against the Hedge, its gate open (' + JSON.stringify(g) + ')');
    check(g.path && g.joined, 'a worn path from Carders\' Lane to the gate, and a salted path on through the ground');
    check(s.n === 16 && s.barrow === 1 && s.inside && s.count.twins === 1 && s.count.hale === 1 && s.count.miller === 3 && s.count.eleven === 11 && s.p168 === 0, 'the sixteen famine graves (the twins in one grave, the Hale girl, the miller\'s three, eleven more) and the sexton\'s barrow are inside it (' + JSON.stringify(s.count) + ')');
    check(s.bad.length === 0, 'no stone on a road, a path, a door or a wall (' + s.bad.join(' ') + ')');
    check(s.pics === 16 && s.sprites === 16 && s.shapes === 14 && s.sizes === 16, 'every marker looks different from every other: 16 pictures, 14 shapes, 16 sizes (' + [s.pics, s.shapes, s.sizes].join(', ') + ')');
    check(s.ground, 'every marker stands on the ground, its foot on its picture\'s last row');
    check(s.labels === 4 && s.labelsOk, 'Phase 168\'s four lines kept');
    check(s.solid && s.transient && !r.saved, 'solid where they stand, transient, never saved');
    check(r.same, 'the same every build (held seed, no random numbers)');
    const off = r.off;
    check(off.s.n === 0 && off.s.p168 === 16 && off.near && off.g.none && off.reload.p168 === 16 && off.reload.n === 0, 'switch off: Phase 168\'s sixteen stones by the chapel, and no wall or path (' + JSON.stringify({ n: off.s.n, p168: off.s.p168, none: off.g.none }) + ')');
    check(r.back.s.n === 16 && r.back.s.p168 === 0 && r.back.g.walls && r.back.g.path, 'switch on again: the burying ground comes back');
    check(r.plain.s.n === 0 && r.plain.s.p168 === 16 && r.plain.g.none, 'GFX.plain() (the pixel-exact switch) turns it off');
    check(r.opt === true, 'Options has the switch (' + r.opt + ')');
    check(r.greened.s.n === 16 && r.greened.g.walls && r.greened.s.bad.length === 0, 'story order: the greened town keeps its burying ground (the graves stand in every stage, as in Phase 168)');
    check(errors.length === 0, 'no page errors (' + errors.slice(0, 3).join(' | ') + ')');
  } catch (e) { fails++; console.log('FAIL ' + e.message); } finally { await browser.close(); }
  console.log(`\n${passes} passed, ${fails} failed`);
  process.exit(fails ? 1 : 0);
})();
