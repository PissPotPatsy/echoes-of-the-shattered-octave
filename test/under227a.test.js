// PREVIEW_URL=http://127.0.0.1:3943 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/under227a.test.js
// Phase 227, under Oakhaven: the shut vault and the town drains, played from the stair to the last line by somebody who
// walks on the keys and uses what is in front of him. No flag is set by hand. The nine in three orders, the ninth masked until
// the eight are quiet, Kit Tibbet refused until the grey things are off him, the Dirge at five; the drains with each of the
// three answers, rung and not rung; the Proctor's round; and every line of the pack met at least once.
'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const TEXT = fs.readFileSync(path.join(__dirname, '..', 'mods', 'cymatic', 'under_oakhaven.json'), 'utf8'), PACK = JSON.parse(TEXT);
let passes = 0; const ok = (c, t) => { assert.ok(c, t); passes++; console.log('PASS ' + t); };
const same = (a, b, t) => { assert.deepEqual(a, b, t); passes++; console.log('PASS ' + t); };

// every line a player should meet, and which it is
const LINES = new Map(); const add = (t, w) => { if (t) LINES.set(t, w); };
for (const m of PACK.maps) { for (const e of m.entities) add(e.look, `${m.id} ${e.id || e.sprite} look`); for (const w of m.wallWords || []) add(w.text, `${m.id} wall`); }
for (const n of PACK.npcs) add(n.greet, n.id + ' greet');
for (const it of PACK.items) { const b = it.burden; if (b) { add(b.says, it.id + ' says'); if (b.still) add(b.still.says, it.id + ' still'); } }
for (const q of PACK.quests) for (const r of q.rules) for (const f of r.then) { const w = `${q.id}.${r.id}`; add(f.text, w); add(f.broken, w + ' broken'); add(f.title, w + ' title'); for (const l of f.lines || []) add(l, w); for (const o of f.options || []) { add(o.text, w + ' option'); add(o.say, w + ' answer'); } }

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(380000);
    const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'warning' && /mods|air227|props227a/.test(m.text())) errors.push(m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3943') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    const hit = (s) => page.locator(s).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
    const inst = await page.evaluate((t) => {
      window.requestAnimationFrame = () => 0;
      const r = MODS.install(t);
      // everything that is said, wherever it is said
      window.HEARD = []; const _m = msg; msg = function (t) { HEARD.push(String(t)); return _m.apply(this, arguments); }; const _j = journal; journal = function (a, t) { HEARD.push(String(t)); return _j.apply(this, arguments); }; const _e = showEvent; showEvent = function (a, b, c) { HEARD.push(a, ...String(b).split('<br><br>'), ...c.map((x) => x.t)); return _e.apply(this, arguments); };
      window.B = {
        id: 'under_oakhaven', DT: 1 / 20, t: 0, hurt: 0,
        on: (f) => G.flags['mod:under_oakhaven:f_' + f] === true,
        step(n, keys) { for (let i = 0; i < (n || 1); i++) { G.keys = keys || {}; if (G.state !== 'play') B.panel(); G.dead = false; if (G.player.hp < G.player.hpMax) B.hurt += G.player.hpMax - G.player.hp; G.player.hp = G.player.hpMax; G.player.fat = G.player.fatMax || 100; const t = G.tod; update(B.DT); G.tod = t; B.t += B.DT; } G.keys = {}; },
        panel() { if (G.state === 'dialogue') { closeModal(); G.state = 'play'; return; } const b = document.querySelectorAll('#event-panel button'); if (G.state === 'event' && b.length) { b[b.length - 1].click(); return; } closeModal(); G.state = 'play'; },
        enter(map, fresh) { if (String(G.mapId).startsWith('mod:')) MODS.leave(); if (fresh) for (const k of Object.keys(G.flags)) if (k.startsWith('mod:under_oakhaven:')) delete G.flags[k]; for (const s of G.player.inv.slice()) if (s.id.startsWith('mod:')) G.take(s.id); G.state = 'play'; G.day = 3; G.tod = 0.4; const r = MODS.enter(B.id, map, { fresh: !!fresh }); B.t = 0; B.hurt = 0; return r; },
        thing: (id) => G.ents.find((e) => e.m227 && e.m227.id === id && !e.hidden && !e.dead), npc: () => G.ents.find((e) => e.kind === 'npc' && !e.hidden),
        // the way there, over the ground a body can stand on
        way(tx, ty, near) { const F = G.ents.filter((e) => e.kind === 'enemy' && e.solid); for (const e of F) e.solid = false; try { return B.way0(tx, ty, near); } finally { for (const e of F) e.solid = true; } },   // (a foe can be moved; a wall cannot)
        way0(tx, ty, near) {
          const N = 5, W = G.map.w * N, c = Engine.cam, s = Math.round(c.y * N) * W + Math.round(c.x * N), from = new Map([[s, -1]]), q = [s]; const self = {}; 
          for (let k = 0; k < q.length; k++) { const i = q[k] % W, j = (q[k] - i) / W; if (Math.hypot(i / N - tx, j / N - ty) <= near) { const out = []; for (let n = q[k]; n !== -1; n = from.get(n)) out.unshift([(n % W) / N, Math.floor(n / W) / N]); return out; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (j + b) * W + i + a; if (!from.has(n) && (!solidAt((i + a) / N, (j + b) / N, null) || k === 0)) { from.set(n, q[k]); q.push(n); } } }
          return null;
        },
        walk(tx, ty, near, o) {
          o = o || {}; const T0 = B.t; let P = null, last = 0;
          while (B.t - T0 < (o.max || 150)) {
            const c = Engine.cam; if (Math.hypot(c.x - tx, c.y - ty) <= near + 0.02) return true;
            B.clear2(); if (o.each && o.each()) { P = null; continue; }
            if (!P || B.t - last > 1.2) { P = B.way(tx, ty, near); last = B.t; if (!P) { B.step(10); continue; } }
            while (P.length > 1 && Math.hypot(P[0][0] - c.x, P[0][1] - c.y) < 0.16) P.shift();
            const [x, y] = P[0]; c.dir = Math.atan2(y - c.y, x - c.x); B.step(1, o.run ? { w: true, shift: true } : { w: true });
          }
          return false;
        },
        // what bars the way is put down as he comes to it
        clear2() { for (const e of G.ents) if (e.kind === 'enemy' && (e.type === 'mites' || e.type === 'dirge') && !e.dead && !e.hidden && Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y) < (e.m227 && e.m227.id === 'swarm' ? B.spare ? 0 : 0.9 : 1.7)) killEnemy(e); },
        face(e) { const c = Engine.cam; c.dir = Math.atan2(e.y - c.y, e.x - c.x); },
        go(e, o) { return B.walk(e.x, e.y, (e.radius || 0.35) + 0.55, o); },
        use(e) { B.face(e); if (e.kind === 'npc') talk(e); else useDeco(e); },
        act(e) { B.use(e); const n = HEARD.length; B.step(Math.round(4.6 / B.DT)); return HEARD.slice(n); },
        // in talk: what he said since, and the answers there are
        said: () => DLG.log.map((l) => l.t), options: () => [...document.querySelectorAll('[data-choice]')].map((b) => b.textContent),
        pick(t) { const b = [...document.querySelectorAll('[data-choice]')].find((x) => x.textContent === t); if (!b) return false; b.click(); for (const l of DLG.log) HEARD.push(l.t); return true; },
        talk() { const e = B.npc(); const w = B.go(e); B.use(e); const s = B.said(); HEARD.push(...s, ...B.options()); return w ? s : ['CANNOT REACH']; },
        bye() { if (G.state === 'dialogue') document.querySelector('#d-bye').click(); let n = 0; while (G.state === 'event' && n++ < 5) B.panel(); B.step(2); n = 0; while (G.state === 'event' && n++ < 5) B.panel(); },
        clear(id) { const L = G.ents.filter((e) => e.kind === 'enemy' && !e.dead && !e.hidden && (id ? e.m227 && e.m227.id === id : Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y) < 3)); for (const e of L) killEnemy(e); B.step(3); return L.length; },
        inv: (n) => G.player.inv.filter((s) => s.id === 'mod:under_oakhaven:' + n).length, gold: () => G.player.gold,
        voices: () => (AIR227.voices() || []).map((v) => { const e = G.ents.find((q) => q.m227 && q.m227.voice && q.x === v.x && q.y === v.y && !q.hidden); return { kind: v.kind, gain: v.gain, id: e ? e.m227.id : '' }; }),
      };
      return { ok: r.ok, errors: r.errors, warnings: r.warnings };
    }, TEXT);
    same([inst.ok, inst.errors, inst.warnings], [true, [], []], 'the pack installs with no error and no warning');

    // ---------------------------------------------------------------- the shut vault, three times over
    const ORDERS = process.env.UNDER227_ONLY && process.env.UNDER227_ONLY !== 'vault' ? [] : [[7, 5, 4, 1, 2, 3, 8, 6, 9], [1, 2, 3, 8, 6, 7, 5, 4, 9], [4, 5, 6, 7, 8, 3, 2, 1, 9]];
    for (const [k, order] of ORDERS.entries()) {
      const r = await page.evaluate(([order, k]) => {
        const o = { log: [], dirge: [], nine: [] }; const e0 = B.enter('unbound', true); if (!e0.ok) return { why: e0.why };
        o.start = { gold: B.gold() };
        if (k === 0) { const b = B.thing('basket'); B.go(b); B.use(b); o.early = B.on('u_basket'); const l = B.thing('lintel'); B.go(l); B.use(l); B.step(70); o.lintelEarly = B.on('u_done'); }
        if (k === 0) {   // the three forks: a hum is heard at each, and none of it comes out of the arm that is empty
          const c = Engine.cam, home = [c.x, c.y, c.dir]; o.forks = [[28.5, 23.5, 28.5, 15], [12.6, 27.5, 4, 27.5], [15.4, 10.4, 15.5, 3]].map(([x, y, ex, ey]) => { c.x = x; c.y = y; c.dir = 0; B.step(8); c.x = x; c.y = y; const V = AIR227.voices().filter((v) => v.kind === 'hum' && v.gain > 0.03); return [V.length > 0, V.every((v) => ((v.x - x) * (ex - x) + (v.y - y) * (ey - y)) / Math.hypot(v.x - x, v.y - y) / Math.hypot(ex - x, ey - y) < 0.9)]; }); [c.x, c.y, c.dir] = home; }
        o.first = B.talk(); o.options = B.options(); for (const t of o.options) B.pick(t); o.after = B.options(); B.bye();
        if (k === 1) { const d = B.thing('d1'); B.go(d); B.use(d); B.step(5); B.use(d); o.bare = HEARD[HEARD.length - 1]; B.step(5); }
        { const b = B.thing('basket'); B.go(b); B.use(b); o.basket = B.on('u_basket'); B.step(5); }
        const dirge = () => { const e = G.ents.find((x) => x.m227 && x.m227.id === 'dirge'); return !!(e && !e.hidden && !e.dead); };
        order.forEach((n, i) => {
          const d = B.thing(n === 9 && !B.on('u_eight') ? 'd9a' : 'd' + n); if (!d) { o.log.push('no d' + n); return; }
          B.spare = n === 7; const w = n === 7 ? B.walk(d.x, d.y, 1.7) : B.go(d); if (!w) o.log.push('cannot walk to d' + n + ' from ' + [Engine.cam.x.toFixed(2), Engine.cam.y.toFixed(2), G.state, Math.round(B.t), JSON.stringify(B.way(d.x, d.y, 0.9)), G.ents.filter((e) => e.kind === 'enemy' && !e.dead && !e.hidden).map((e) => [e.type, e.state, e.x.toFixed(1), e.y.toFixed(1)].join(' ')).join('; ')].join(' '));
          if (n === 7 && k === 2) B.clear('swarm');
          B.use(d); B.step(6);
          if (n === 7 && !B.on('q7heard')) { o.met7 = true; const was = HEARD.length; B.use(d); o.refused = HEARD.slice(was).join('|'); B.step(150); o.refused7 = B.on('q7'); o.silent = B.voices().filter((v) => v.id === 'd7').length; B.clear('swarm'); B.step(30); o.heard7 = B.on('q7heard'); B.face(d); o.voice7 = B.voices().filter((v) => v.id === 'd7').length; }
          B.clear();
          if (i === 0) { B.use(d); B.step(30); const c = Engine.cam; const dir = c.dir; c.dir += Math.PI; B.step(20, { w: true }); o.broke = [B.on('q' + n), HEARD.includes('You step back, and it goes on.')]; c.dir = dir; B.go(d); }
          B.act(d); if (!B.on('q' + n)) o.log.push('q' + n + ' not done: ' + HEARD.slice(-3).join('|')); B.step(4);
          o.dirge.push(dirge()); { let q = 0; while (G.state === 'event' && q++ < 4) B.panel(); B.step(2); }
          if (i === 5) { o.sang = B.clear('dirge'); }
          if (i === 3 || i === 4 || i === 5 || i === 7) { o['talk' + (i + 1)] = B.talk(); B.bye(); }
          if (i === 6) { const a = B.thing('d9a'); B.go(a); B.use(a); B.step(10); o.mask = [HEARD[HEARD.length - 1] || '', B.voices().filter((v) => /^d9/.test(v.id)).map((v) => v.gain)]; B.use(a); B.step(150); o.mask9 = B.on('q9'); }
          if (i === 7) { B.step(20); o.open9 = !!B.thing('d9'); }
          if (i === 8) o.quiet9 = B.voices().filter((v) => v.kind === 'hum').length;
        });
        o.time = Math.round(B.t); if (k === 2) for (const id of ['e1', 'e2', 'e3']) { const e = B.thing(id); if (!B.go(e)) o.log.push('cannot walk to ' + id); B.use(e); B.step(3); }
        o.nine = B.on('u_nine');
        o.roll = B.talk(); B.bye(); o.rolled = B.on('u_roll'); const g = B.gold(); o.pay = B.talk(); B.bye(); o.paid = B.gold() - g; o.again = B.talk(); B.bye(); o.paidAgain = B.gold() - g;
        const l = B.thing('lintel'); B.go(l); if (k === 0) { B.use(l); B.step(8); const c = Engine.cam; c.dir += Math.PI; B.step(20, { w: true }); o.stepped = B.on('u_done'); B.go(l); } B.use(l); B.step(75); { let q = 0; while (G.state === 'event' && q++ < 4) B.panel(); B.step(4); } o.done = B.on('u_done'); o.set = !!B.thing('lintel_set'); const l2 = B.thing('lintel_set'); if (l2) { B.go(l2); B.use(l2); }
        o.last = B.talk(); B.bye(); { const b = B.thing('basket'); B.go(b); B.use(b); }
        if (k === 0) for (const e of G.ents.slice()) if (e.m227 && e.m227.look && !e.hidden && !e.dead) { B.go(e); if (e.use === 'mod227') { B.use(e); B.step(3); } }
        HEARD.push(wallLabel({ tex: 't_cobble' })); o.end = Math.round(B.t);
        // out and in again: what was done is done
        MODS.leave(); B.enter('unbound', false); o.kept = [B.on('u_done'), !!B.thing('d1q'), !B.thing('d1'), !!B.thing('lintel_set')]; o.log2 = G.journal ? JSON.stringify(G.journal).includes('The nine under the churchyard are quiet') : null;
        return o;
      }, [order, k]);
      const T = `the vault in the order ${order.join(' ')}: `;
      assert.ok(!r.why, T + r.why); same(r.log, [], T + 'every one of the nine can be walked to and quieted');
      ok(/You can hear it\. Good\./.test(r.first.join(' ')) && r.options.length === 3 && r.after.length === 0, T + 'he speaks first, and each of the three questions can be asked');
      if (k === 0) { same(r.forks, [[true, true], [true, true], [true, true]], T + 'at each fork the ear says which way');
        same([r.early, r.lintelEarly], [false, false], T + 'the basket is his until he has spoken, and the lintel waits'); same(r.broke, [false, true], T + 'step back and it goes on'); same(r.stepped, false, T + 'step down, and the place over the stair is still empty'); }
      if (k === 1) ok(/nothing to do it with/.test(r.bare), T + 'nothing can be done without the basket');
      ok(r.basket, T + 'the basket is taken');
      if (k === 0) assert.ok(r.met7); if (r.met7) ok(/cannot tell whether he hums/.test(r.refused) && !r.refused7 && r.silent === 0 && r.heard7 && r.voice7 === 1, T + 'Kit Tibbet is not heard and is refused until the grey things are off him ' + JSON.stringify([r.refused, r.refused7, r.silent, r.heard7]));
      same(r.dirge.slice(0, 5), [false, false, false, false, true], T + 'the Dirge is not there at four, and is there at five');
      ok(/That is fewer/.test(r.talk4.join(' ')) && /come in at the west end/.test(r.talk5.join(' ')) && /It has stopped, whatever it was/.test(r.talk6.join(' ')) && !/come in at the west/.test(r.talk6.join(' ')) && /There is one left/.test(r.talk8.join(' ')), T + 'he hears it change, he does not warn of a Dirge that is dead, and he says when one is left');
      ok(/cannot hear it for the others/.test(r.mask[0]) && !r.mask9 && r.open9 && r.mask[1].length === 1 && r.mask[1][0] <= 0.1 && r.quiet9 === 0, T + 'the ninth is masked until the eighth is quiet, and then nothing hums ' + JSON.stringify([r.mask, r.quiet9]));
      ok(r.nine && /whether the blanket was straight/.test(r.roll.join(' ')) && r.rolled, T + 'nine quiet, and the roll is read');
      same([r.paid, r.paidAgain], [9, 9], T + 'nine sovereigns, once'); ok(/stone in the basket yet/.test(r.again.join(' ')), T + 'and one stone over');
      ok(r.done && r.set && /Go on up/.test(r.last.join(' ')), T + 'the stone is set over the stair, and he sits down to it'); same(r.kept, [true, true, true, true], T + 'it is so when you come back');
      console.log(`     ${r.time} seconds of play to the ninth, ${r.end} to the end, without reading or fighting`);
    }

    // ---------------------------------------------------------------- the drains: one who obeys, one who runs, one who fights
    const PLAYS = /door|vault/.test(process.env.UNDER227_ONLY || '') ? [] : [['Keep it. It is yours.', 'obeys', true], ['It is safest where he put it.', 'runs', false], ['I will take it out past the Hedge.', 'obeys', false], ['Keep it. It is yours.', 'fights', false]];
    for (const [k, [answer, how, all]] of PLAYS.entries()) {
      const r = await page.evaluate(([answer, how, all, k]) => {
        const o = { log: [], saw: [] }; const e0 = B.enter('drains', true); if (!e0.ok) return { why: e0.why };
        const P = () => G.ents.find((e) => e.m227 && e.m227.id === 'proctor'), c = Engine.cam, on = () => { const p = P(); return !!(p && !p.hidden && !p.dead); };
        o.met0 = on(); o.first = B.talk(); o.options = B.options(); for (const t of o.options) B.pick(t); B.bye();
        // he is heard from the stair, and is nowhere
        { let n = 0; for (let i = 0; i < 20 * 14 && !n; i++) { B.step(1); if (AIR227.knocked()) n = AIR227.voices().some((v) => v.kind === 'knock' && v.gain > 0.02) ? 1 : -1; } o.heard = n; }
        o.wait = B.talk(); B.bye();
        { const s = B.thing('sacks'); if (k === 0) { if (!B.go(s)) o.log.push('cannot walk to the sacks'); B.use(s); B.step(90); o.tooSoon = B.on('d_found'); } }
        for (const id of all ? ['f1', 'staves', 'f2', 'hooks', 'f3', 'reeds', 'crock', 'kettle'] : ['f1', 'f2', 'f3', 'crock']) { const e = B.thing(id); if (!e) { o.log.push('no ' + id); continue; } if (!B.go(e)) o.log.push('cannot walk to ' + id); const g = B.gold(); B.use(e); B.step(4); if (id === 'crock') { B.step(4); const e2 = B.thing('crock_out'); if (e2) B.use(e2); o.forty = B.gold() - g; } }
        if (all) { B.walk(22.3, 11.5, 0.3); B.step(3); }
        const breakOff = (e) => { B.use(e); B.step(12); c.dir += Math.PI; B.step(20, { w: true }); B.go(e); };
        const s = B.thing('sacks'); if (!B.go(s)) o.log.push('cannot walk to the sacks'); if (k === 0) { breakOff(s); o.sacksLet = B.on('d_found'); } B.act(s); o.found = B.on('d_found'); { const b = B.thing('sacks_by'); if (b && k === 0) { B.go(b); B.use(b); B.step(3); } }
        o.met1 = on(); const f4 = B.thing('f4'); if (!f4) { o.log.push('no peg'); return o; } B.go(f4); if (k === 0) { breakOff(f4); o.let = B.on('d_bell'); } B.act(f4); o.bell = [B.on('d_bell'), B.inv('bell')]; o.at = Math.round(B.t); B.step(6); o.met2 = on();
        const peg = B.thing('peg'); if (peg) { B.use(peg); B.step(3); } B.hurt = 0; const t0 = B.t, p = P(), far = () => Math.hypot(p.x - c.x, p.y - c.y);
        const note = () => { if (p.state !== 'idle' && !o.saw.length) o.saw.push([p.state, p.x.toFixed(1), p.y.toFixed(1), c.x.toFixed(1), c.y.toFixed(1), G.noise.toFixed(1)].join(' ')); o.near = Math.min(o.near === undefined ? 99 : o.near, far()); };
        if (how === 'obeys') {
          // three rules: stand while he strikes; stand when he is near; wait where he can go by
          const each = () => { note(); if (AIR227.holds(p) || far() < 4.2) { B.step(1); return true; } return false; }, till = (f) => { let g = 0; while (!f() && g++ < 20 * 200) { note(); B.step(1); } if (g > 20 * 200) o.log.push('waited in vain at ' + c.x.toFixed(1) + ' ' + c.y.toFixed(1)); };
          till(() => p.x > 15 || p.y < 8); B.walk(13.4, 6.7, 0.25, { each }); till(() => p.x < 11.6); till(() => p.x < 10.2 || p.x > 16); 
          B.walk(22.4, 11.4, 0.3, { each }); till(() => p.y < 10 && far() > 5); o.stood = B.on('d_still');
        } else if (how === 'runs') { c.dir = 0; B.step(1); }
        else { let g = 0; B.walk(12.6, 7.6, 0.3); while (far() > 2.2 && g++ < 20 * 200) { B.step(1); } o.t = B.t; let n = 0; while (!p.dead && n++ < 20 * 60) { B.face(p); if (far() < 1.5) { if (G.attack.t <= 0) attack('thrust'); B.step(1); } else B.step(1, { w: true }); o.noise = Math.max(o.noise || 0, G.noise); } o.fight = +(B.t - o.t).toFixed(1); o.dead = p.dead; for (let i = 0; i < 20 * 6; i++) { B.step(1); o.noise = Math.max(o.noise, G.noise); } o.hounds = G.ents.filter((e) => e.kind === 'enemy' && e.type === 'hound').length; o.fightHurt = Math.round(B.hurt); for (const e of G.ents) if (e.type === 'hound' && !e.dead) killEnemy(e); }
        const e = B.npc(), W = how === 'obeys' ? { each: () => { note(); if (AIR227.holds(p) || (far() < 4.2 && p.y > c.y - 3)) { B.step(1); return true; } return false; }, max: 400 } : how === 'runs' ? { run: true, each: () => { note(); if (!p.dead && far() < 1.3) { o.barred = (o.barred || 0) + 1; if (o.barred > 20 * 8) killEnemy(p); } for (const h of G.ents) if (h.type === 'hound' && !h.dead && Math.hypot(h.x - c.x, h.y - c.y) < 1.3 && (h._t = (h._t || 0) + 1) > 20 * 5) killEnemy(h); return false; }, max: 200 } : { max: 200 };
        if (!B.go(e, W)) o.log.push('cannot walk home from ' + [c.x.toFixed(1), c.y.toFixed(1), p.x.toFixed(1), p.y.toFixed(1), p.state, G.state, Math.round(B.t)].join(' '));
        o.home = Math.round(B.t - t0); o.rang = B.on('d_rang'); o.hurt = Math.round(B.hurt); o.hounds = Math.max(o.hounds || 0, G.ents.filter((e) => e.kind === 'enemy' && e.type === 'hound' && !e.dead).length); if (how === 'runs') { killEnemy(p); for (const h of G.ents) if (h.type === 'hound' && !h.dead) killEnemy(h); B.step(3); }
        o.give = B.talk(); o.ask = B.options(); o.picked = B.pick(answer); B.bye(); B.step(5); o.inv = [B.inv('bell'), B.inv('reedbell')]; o.done = B.on('d_done');
        if (/safest/.test(answer)) { o.asks = B.talk(); B.bye(); const g = B.thing('peg'); B.go(g); breakOff(g); o.let = B.on('d_hung'); B.use(g); B.step(110); o.inv = [B.inv('bell'), B.inv('reedbell')]; o.done = B.on('d_done'); const back = !B.thing('sacks_by') && !B.thing('f4') && B.thing('sacks_back'); if (back) { B.use(back); B.step(3); } o.back = !!back; }
        o.last = B.talk(); B.bye(); o.end = Math.round(B.t); MODS.leave(); B.enter('drains', false); o.kept = [B.on('d_done'), !B.thing('f4')]; return o;
      }, [answer, how, all, k]);
      const T = `the drains, one who ${how}, "${answer}": `, rung = how !== 'obeys';
      assert.ok(!r.why, T + r.why); same(r.log, [], T + 'everything can be walked to, there and back'); console.log('     ' + JSON.stringify({ at: r.at, home: r.home, end: r.end, saw: r.saw, nearest: r.near && +r.near.toFixed(1), hurt: r.hurt, fight: r.fight, fightHurt: r.fightHurt, noise: r.noise, hounds: r.hounds, barred: r.barred && r.barred / 20 }));
      ok(/You have sound knees/.test(r.first.join(' ')) && /Three\. And then he listens/.test(r.first.join(' ')) && r.options.length === 3 && /He is down there/.test(r.wait.join(' ')), T + 'she says what is hidden, and who is after it');
      same([r.met0, r.heard, r.met1, r.met2], [false, 1, false, true], T + 'he is only heard until the bell is lifted, and then he comes round');
      if (k === 0) same([r.tooSoon, r.sacksLet, r.let], [false, false, false], T + 'the sacks say nothing to one who has not read the bundles, and step back is step back');
      same([r.forty, r.found, r.bell], [40, true, [true, 1]], T + 'forty sovereigns, forty exactly; the peg behind the sacks; the bell lifted down');
      if (how === 'obeys') same([r.saw, r.rang, r.stood, r.hurt], [[], false, true, 0], T + 'stand still and he goes by: not seen, not hurt, and she has not spoken');
      if (how === 'runs') ok(r.rang && r.saw.length === 1 && r.hurt > 0, T + `run and it speaks, and he comes, and it costs you (${r.hurt})`);
      if (how === 'fights') ok(r.rang && r.dead && r.noise > 7 && r.hounds >= 1, T + `strike a blow with her in your arms and she rings, and it brings the hounds (${r.hounds})`);
      ok((rung ? /I heard her, she says/ : /That is him coming up the row/).test(r.give.join(' ')) && !(rung ? /coming up the row/ : /I heard her/).test(r.give.join(' ')) && r.ask.length === 3 && r.picked, T + 'she swings it with its tongue held, and asks'); if (rung) ok(/You met him, then/.test(r.give.join(' ')), T + 'she does not ask about the Proctor');
      same(r.inv, /past the Hedge/.test(answer) ? [0, 1] : [0, 0], T + 'the bell goes where you said'); ok(r.done && /Mind the third step/.test(r.last.join(' ')), T + 'and she minds you of the step'); if (/safest/.test(answer)) { ok(r.back && /never wrong about a wall/.test(r.asks.join(' ')), T + 'it hangs on his peg again, with the sacks in front'); same(r.let, false, T + 'step back and you have it still'); } same(r.kept, [true, true], T + 'it is so when you come back');
    }

    // ---------------------------------------------------------------- the town does not speak down here
    await page.evaluate(() => { if (String(G.mapId).startsWith('mod:')) MODS.leave(); window.TOWN = []; const _m = msg; msg = function (t) { TOWN.push([G.mapId, String(t)]); return _m.apply(this, arguments); }; G.day = 11; G.tod = 0.5; loadMap('oakhaven'); G.state = 'play'; });
    await page.waitForTimeout(6000); const square = await page.evaluate(() => TOWN.splice(0).map((l) => l[1]).join(' ')); ok(/Massday market/.test(square), 'on Massday the market is spoken of in the square');
    await page.evaluate(() => { G.day = 19; loadMap('oakhaven'); G.state = 'play'; MODS.enter('under_oakhaven', 'unbound', { fresh: true }); }); await page.waitForTimeout(7000);
    same(await page.evaluate(() => { const t = TOWN.filter((l) => l[0].startsWith('mod:') && l[1] !== G.map.name).map((l) => l[1]); MODS.leave(); return t; }), [], 'and if you go straight down, it is not spoken of in the vault');
    if (process.env.UNDER227_ONLY === 'door') { console.log('PASS under227a: the door only'); return; }

    // ---------------------------------------------------------------- every line, and the door
    const heard = new Set(await page.evaluate(() => HEARD.map((t) => t.replace(/\s+/g, ' ').trim())));
    same([...LINES].filter(([t]) => ![...heard].some((h) => h.includes(t))).map(([t, w]) => `${w}: ${t.slice(0, 60)}`), [], `each of the pack's ${LINES.size} lines is met in a full play`);
    same([...LINES.keys()].filter((t) => t.length > 300), [], 'and none is longer than three hundred letters');
    const shut = await page.evaluate(() => { MODS.leave(); const k = LIFE155.reachTime; const t = {}; t.open = MODS.enter('under_oakhaven', 'unbound').ok; MODS.leave(); LIFE155.reachTime = () => false; const e = MODS.enter('under_oakhaven', 'drains'); t.after = [e.ok, e.why || '']; LIFE155.reachTime = k; if (e.ok) MODS.leave(); return t; });
    same([shut.open, shut.after[0]], [true, false], 'after the Reach\'s time there is no way down'); ok(/The ground has taken Oakhaven/.test(shut.after[1]), 'and it says why');
    same(errors, [], 'no page errors'); console.log(`PASS under227a: ${passes} checks`);
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
