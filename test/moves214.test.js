// test/moves214.test.js — Phase 214: the Catalogue Proctor's full set of moves (js/moves214.js), drawn on his own painting
// (a rig for js/paintfolk76.js on a body of js/pixelfolk75.js), with js/moves203.js's frames, allowance and searchable body.
//   PREVIEW_URL=http://127.0.0.1:3914 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/moves214.test.js
// Seams: MOVES214 (its moves, rig, frames), MOVES203.engine (shared), PIXELFOLK.pose, animCreature / animDirectionalSprite,
// update() and killEnemy() (the fight), dropLoot, useDeco, snapshotGame, wgTick, the Options row. Never starts a server.
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3914') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 600)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/moves20|moves21/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.addInitScript(() => { try { localStorage.removeItem('echoes-strike200'); } catch (e) { /* none */ } let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Mover');
    await page.locator('#c-next').click(); await page.locator('.classlist button').nth(2).click();
    await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
      const choice = page.locator('#create-panel .list button').first();
      if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
    }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
    await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
    await Q(() => {
      window.requestAnimationFrame = () => 0;
      window.__vt = 1e6; performance.now = () => window.__vt;          // the animation clock follows the fight's steps
      window.__seed = (n) => { let s = ((Math.imul(n || 777, 2654435761) >>> 0) % 2147483646) + 1; window.__rc = 0; Math.random = () => { window.__rc++; return (s = (s * 16807) % 2147483647) / 2147483647; }; };
      window.__world = JSON.stringify(snapshotGame());
      window.__stage = (on) => { if (typeof PRESS219 !== 'undefined') PRESS219.setOn(false);   // (Phase 219: his rod alone here; the press at the neck is test/press219.test.js)

        __seed(1); restoreGame(JSON.parse(window.__world)); const r = document.querySelector('#p11c-recap'); if (r) r.remove();
        loadMap('clearing', { x: 19.5, y: 9.0, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.vel.x = G.vel.y = 0; G.dead = false; G.noise = 2; G.tod = 0.45;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' || G.ents[i].kind === 'npc') G.ents.splice(i, 1);
        const p = G.player; p.hpMax = p.hp = 400; p.fat = p.fatMax; UPG._ambT = 99; G.attack.t = 0; G.glassLock = 0;
        STRIKE200.setOn(true); STRIKE200.reset(); PRESETS.apply('cinematic'); MOVES203.setOn(true); MOVES203.setOn(on !== false, 'proctor'); GFX.reduceMotion = false; MOVES214.force(null);
      };
      window.__foe = (x, y, type) => { const e = hydrate({ kind: 'enemy', type: type || 'proctor', x, y }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; e.p205prov = true; G.ents.push(e); return e; };
      // one step of the world and of its pictures, as a frame of play does
      window.__tick = (i) => { __seed(7000 + i); window.__vt += 1000 / 60; update(1 / 60); animFrame(); for (const e of G.ents) if (e.kind === 'enemy' && !e.dead) animDirectionalSprite(e); };
      window.__moves = (e, n) => { const seen = []; for (let i = 0; i < n; i++) { __tick(i); const m = e._m203 && e._m203.mv; if (m && seen[seen.length - 1] !== m) seen.push(m); } return seen; };
    });

    await step('(Phase 217, the owner: "I do not want the moves turned off for any reason") no switch: no preset, no plain look, no "Moving paintings: Off", no old saved flag stops them; Options has no Figures row', async () => {
      const r = await Q(() => {
        const out = {}, see = () => { __stage(); return null; };
        const shows = (set) => { __stage(); set(); const e = __foe(19.5, 7.9, 'proctor'); for (let i = 0; i < 6; i++) __tick(i); return !!(e._m203 && e._m203.mv); };
        for (const p of ['original', 'low', 'medium', 'high', 'ultra', 'cinematic']) out[p] = shows(() => PRESETS.apply(p));
        out.plain = shows(() => GFX.plain()); out.paintfolk = shows(() => { GFX.paintfolk = false; }); GFX.paintfolk = true;
        out.oldFlag = shows(() => { GFX.moves203 = false; GFX.moves214 = false; }); delete GFX.moves203; delete GFX.moves214;
        out.reduce = shows(() => { GFX.reduceMotion = true; }); GFX.reduceMotion = false;
        out.flags = (GFX.ART.concat(GFX.FX)).filter((f) => /^moves2/.test(f)); PRESETS.apply('cinematic'); renderAccessibilityMenu(); return out;
      });
      for (const k of ['original', 'low', 'medium', 'high', 'ultra', 'cinematic', 'plain', 'paintfolk', 'oldFlag', 'reduce']) assert.equal(r[k], true, k + ' ' + JSON.stringify(r));
      assert.deepEqual(r.flags, []); assert.equal(await page.locator('#m203-figures').count(), 0, 'no Figures row');
      await Q(() => closeModal());
    });

    await step('every move is painted from all eight sides: each frame his painting, posed, with the figure in it', async () => {
      const r = await Q(() => {
        const bad = []; let n = 0;
        for (const m of Object.keys(MOVES214.MOVES)) for (let o = 0; o < 8; o++) for (const i of [0, MOVES214.MOVES[m].n - 1]) {
          const s = MOVES214.getFrame(m, i, o, true); n++;
          let ink = 0; if (s) for (let k = 0; k < s.data.length; k++) if ((s.data[k] >>> 24) > 100) ink++;
          if (!s || ink < 1500) bad.push(m + ':' + i + ':' + o + '=' + ink);
        }
        return { n, bad };
      });
      assert.deepEqual(r.bad, []); assert.ok(r.n >= 250, String(r.n));
    });

    await step('(Phase 217) seen from the front and standing still he is his painting, but for the press: on his belt, not in his hand; the rod whole, before the robe', async () => {
      const r = await Q(() => {
        MOVES214.hangPress(); const s = MOVES214.getFrame('idle', 0, 0, true), up = PAINTFOLK.enlarge(MOVES214.asPainted()), now = Engine.sprites.proctor, was = MOVES214.asPainted();
        let ink = 0, inkP = 0; for (let k = 0; k < s.data.length; k++) if ((s.data[k] >>> 24) > 100) ink++; for (let k = 0; k < up.al.length; k++) if (up.al[k]) inkP++;
        // brass: warm (red well over blue). Counted beside the left shoulder (where the tines were) and below the belt
        const warm = (p) => (p >>> 24) > 100 && (p & 255) - ((p >>> 16) & 255) > 24, count = (d, w, k, x0, x1, y0, y1) => { let n = 0; for (let y = y0 * k; y < y1 * k; y++) for (let x = x0 * k; x < x1 * k; x++) if (warm(d[y * w + x])) n++; return n; };
        const off = Math.round((s.cx != null ? s.cx : 0.5) * s.w - 31.5 * 2);
        const F = new Uint32Array(126 * 320); for (let y = 0; y < Math.min(320, s.h); y++) for (let x = 0; x < 126; x++) { const X = x + off; if (X >= 0 && X < s.w) F[(320 - s.h + y) * 126 + x] = s.data[y * s.w + X]; }
        // the rod: its light wood on a run of rows from under the fist to the hem
        let rows = 0; for (let y = 140; y < 290; y++) { let seen = false; for (let x = 16; x < 56; x++) if (warm(F[y * 126 + x])) seen = true; if (seen) rows++; }
        return { ink, inkP, h: s.h, hP: up.h, shoulder: count(F, 126, 2, 49, 63, 30, 48), belt: count(F, 126, 2, 32, 46, 74, 100), paintShoulder: count(now.data, 63, 1, 49, 63, 30, 48), wasShoulder: count(was.data, 63, 1, 49, 63, 30, 48), paintBelt: count(now.data, 63, 1, 32, 46, 74, 100), wasBelt: count(was.data, 63, 1, 32, 46, 74, 100), rows };
      });
      assert.ok(Math.abs(r.h - r.hP) <= 4, JSON.stringify(r)); assert.ok(r.ink > r.inkP * 0.9 && r.ink < r.inkP * 1.06, JSON.stringify(r));
      assert.ok(r.wasShoulder > 20 && r.shoulder <= 6 && r.paintShoulder <= 3, 'no press at the shoulder ' + JSON.stringify(r));
      assert.ok(r.belt > 40 && r.paintBelt > r.wasBelt + 15, 'the press hangs at the belt ' + JSON.stringify(r)); assert.ok(r.rows > 90, 'the rod is seen down to the hem ' + JSON.stringify(r));
    });

    await step('(Phase 217) the press is in his hand only in the blow with the press, after the blow has landed, and in the moves with it drawn; in every other move it is on his belt', async () => {
      const r = await Q(() => {
        const bad = [], hand = {};
        for (const m of Object.keys(MOVES214.MOVES)) { const mv = MOVES214.MOVES[m]; for (let i = 0; i < mv.n; i++) { const t = mv.n <= 1 ? 0 : i / (mv.loop ? mv.n : mv.n - 1), q = MOVES203.engine.poseAt(mv, t, MOVES214.F); if (q.press >= 0.5) (hand[m] = hand[m] || []).push(i); } }
        for (const m in hand) if (!/^(strikePress|strikeDraw)[SW]$|^(readyP|walkP|windNeck|strikeNeck|holdNeck|strikeNeckMiss|flinch\w+P|kneelP|staggerP)$/.test(m)) bad.push(m);   // (Phase 219: drawn, it stays in his hand until it has been tried)
        return { bad, hand, n: MOVES214.MOVES.strikePressS.n, cut: MOVES214.MOVES.strikePressS.cut[1] };
      });
      assert.deepEqual(r.bad, []); assert.ok(r.hand.strikePressS && r.hand.strikePressW, JSON.stringify(r));
      for (const k of ['strikePressS', 'strikePressW']) { const f = r.hand[k]; assert.ok(f[0] / (r.n - 1) > r.cut, 'after the cut ' + JSON.stringify(r)); assert.equal(f[f.length - 1], r.n - 1, 'and kept in his hand at the end, for the neck (Phase 219)'); }
    });

    await step('(Phase 217, the owner: "keep his hurt sound silent") hurt, he makes no sound of his own; the blow is still heard, and another foe still cries out', async () => {
      const r = await Q(() => {
        __stage(); Audio_.init(); const ctx = Audio_.ctx; let made = 0; const o0 = ctx.createOscillator, b0 = ctx.createBufferSource; ctx.createOscillator = function () { made++; return o0.apply(ctx, arguments); }; ctx.createBufferSource = function () { made++; return b0.apply(ctx, arguments); };
        const n = (f) => { made = 0; f(); return made; };
        const out = { proctor: n(() => Audio_.sfx.enemy(ENEMIES.proctor, 'hurt')), named: n(() => Audio_.sfx.enemy(Object.assign({}, ENEMIES.proctor, { name: 'X' }), 'hurt')), leg: n(() => Audio_.sfx.enemy(ENEMIES.legionnaire, 'hurt')), alert: n(() => Audio_.sfx.enemy(ENEMIES.proctor, 'alert')), hit: n(() => Audio_.sfx.hit(__foe(23.5, 3.5), WEAPONS.sword)) };
        delete ctx.createOscillator; delete ctx.createBufferSource; return out;
      });
      assert.equal(r.proctor, 0, JSON.stringify(r)); assert.equal(r.named, 0, JSON.stringify(r)); assert.ok(r.leg > 0 && r.alert > 0 && r.hit > 0, JSON.stringify(r));
    });

    await step('the frames: wind-ups of 9, blows of 14 (16 with the stride past, 22 with the press after), a 10-frame death, the idle and the guard one still frame', async () => {
      const r = await Q(() => Object.fromEntries(Object.entries(MOVES214.MOVES).map(([k, v]) => [k, v.n])));
      for (const k of ['windShoulder', 'windSweep']) assert.ok(r[k] >= 8, k);
      for (const k of ['strikeShoulder', 'strikeSweep']) assert.ok(r[k] >= 12, k);
      assert.equal(r.strikePressS, 22); assert.equal(r.strikePressW, 22); assert.ok(!r.windPress && !r.strikePress, 'no press of its own: only after a blow that lands on glass');
      assert.equal(r.strikeCarry, 16); assert.equal(r.death, 10); assert.equal(r.idle, 1); assert.equal(r.ready, 1);
    });

    await step('the rod in his right hand, one hand only: the right fist reaches the rod\'s grip in every frame; the left (the press) never takes the rod', async () => {
      const r = await Q(() => {
        const bad = []; let n = 0;
        for (const m of Object.keys(MOVES214.MOVES)) { const mv = MOVES214.MOVES[m]; for (let fi = 0; fi < mv.n; fi++) {
          const t = mv.n <= 1 ? 0 : fi / (mv.loop ? mv.n : mv.n - 1), q = MOVES203.engine.poseAt(mv, t, MOVES214.F), name = '~t214.' + m + '.' + fi;
          PIXELFOLK.POSED.set(name, MOVES214.poseFn(q)); const { J, wp } = PIXELFOLK.pose('proctor214', name, 0); n++;
          // (the grip is given in the standing body's frame; the skeleton then sets a folded body down on the ground)
          const sh = 72 - J.root[2], dR = Math.hypot(J.handR[0] - wp.M[0], J.handR[1] - wp.M[1], J.handR[2] + sh - wp.M[2]);
          // the right fist is on the right side of him (x < 0 is his right) unless the blow has carried it across
          const chestX = (J.shL[0] + J.shR[0]) / 2;
          if (dR > 7) bad.push(m + ':' + fi + ' right fist ' + dR.toFixed(1) + ' from the grip');
          if (wp.both > 0.02) bad.push(m + ':' + fi + ' both hands on the rod');
          if (/^(idle|ready|walk|alert)$/.test(m) && !(J.handR[0] < chestX && J.handL[0] > chestX)) bad.push(m + ':' + fi + ' hands on the wrong sides');
        } }
        return { n, bad };
      });
      assert.deepEqual(r.bad, []); assert.ok(r.n > 120, String(r.n));
    });

    await step('everyone else is untouched: no pixel-folk Proctor, the game\'s own \'proctor\' rig as before, the Legionnaire\'s skeleton idle as before', async () => {
      const r = await Q(() => {
        const rig = PAINTFOLK.rigFor('proctor', Engine.sprites.proctor), q = PIXELFOLK.pose('legionnaire', 'idle', 0);
        return { has: PIXELFOLK.has('proctor') || PIXELFOLK.has('proctor214'), auto: rig && rig.auto, ids: PAINTFOLK.ids().join(','), grip: q.wp.grip, len: q.P.armR.len, render: PIXELFOLK.render('proctor214', 'idle', 0, 0) };
      });
      assert.equal(r.has, false); assert.equal(r.auto, 'robe'); assert.equal(r.ids, 'kaelen,townsman,legionnaire');   // (Phase 229: Lyra is a figure of her own, js/figs229b.js)
      assert.equal(r.grip, undefined); assert.equal(r.len, undefined); assert.equal(r.render, null);
    });

    await step('in a fight (the new fight rules) each wind-up is followed by its blow: across the shoulders and at the head in turn, the shoulders first; no press without a glass arm (ruled 22 Dec)', async () => {
      const r = await Q(() => { __stage(); G.player.glassed = false; const e = __foe(19.5, 7.9); return __moves(e, 700); });
      const s = r.join(' '), blows = r.filter((m) => /^strike/.test(m));
      assert.ok(/windShoulder strikeShoulder/.test(s), s); assert.ok(/windSweep strike(Sweep|Carry)/.test(s), s); assert.ok(!/Press/.test(s), s);
      assert.ok(blows.length >= 3, s); blows.forEach((b, i) => assert.ok(i % 2 ? /Sweep|Carry/.test(b) : b === 'strikeShoulder', s));
    });

    await step('a sweep that takes nothing carries him a stride past (you slip every blow): strikeCarry, never the plain sweep', async () => {
      const r = await Q(() => { __stage(); G.player.attrs.Agility = 999; const e = __foe(19.5, 7.9); const s = __moves(e, 600); return s.join(' '); });
      assert.ok(/windSweep strikeCarry/.test(r) && !/strikeSweep/.test(r), r);
    });

    await step('his blow landing on a glass arm (js/game.js sets G.glassLock): the blow and then the press is the move shown (ruled 22 Dec)', async () => {
      const r = await Q(() => {
        __stage(); const p = G.player; p.glassed = true; p.attrs.Agility = 0; const e = __foe(19.5, 7.9);
        let lock0 = 0, at = null; const seen = [];
        for (let i = 0; i < 600 && at == null; i++) { __tick(i); const m = e._m203 && e._m203.mv; if (m && seen[seen.length - 1] !== m) seen.push(m); if (G.glassLock > lock0 + 0.5) at = m; lock0 = G.glassLock; }
        p.glassed = false; G.glassLock = 0; return { at, seen: seen.join(' ') };
      });
      assert.ok(/^strikePress[SW]$/.test(r.at), r.at + ' / ' + r.seen);
    });

    await step('presentation only: the same seeded fight comes out the same, step for step, with the moves on or off', async () => {
      const r = await Q(() => {
        const run = (on) => { __stage(on); const e = __foe(19.5, 7.9); const tr = []; let rc = 0; for (let i = 0; i < 420; i++) { __tick(i); rc += __rc; if (i % 6 === 5) { if (i === 125 || i === 245) attack('chop down'); tr.push([G.player.hp, e.hp, +e.x.toFixed(4), +e.y.toFixed(4), +(+e.cool).toFixed(4), e.stun > 0 ? 1 : 0].join(',')); } } return { tr, rc, hp: e.hp }; };
        const a = run(true), b = run(false); let diff = -1; for (let i = 0; i < a.tr.length; i++) if (a.tr[i] !== b.tr[i]) { diff = i; break; }
        return { diff, rca: a.rc, rcb: b.rc, n: a.tr.length, hurt: a.hp < 22 };
      });
      assert.equal(r.diff, -1, 'first difference at sample ' + r.diff); assert.equal(r.rca, r.rcb, 'the game drew the same random numbers'); assert.ok(r.n > 60);
    });

    await step('off, the game draws its Proctor as before (none of these frames)', async () => {
      const r = await Q(() => { __stage(false); const e = __foe(19.5, 7.9); for (let i = 0; i < 60; i++) __tick(i); const s = animDirectionalSprite(e).sprite; let ours = false; for (const [, v] of MOVES203.frames) if (v.sprite === s) ours = true; return { ours, m: e._m203 }; });
      assert.equal(r.ours, false); assert.ok(!r.m);
    });

    await step('reduce motion: the guard and the stagger stand still', async () => {
      const r = await Q(() => {
        __stage(); GFX.reduceMotion = true; const e = __foe(19.5, 7.9); const is = new Set(), st = new Set();
        for (let i = 0; i < 100; i++) { __tick(i); if (e._m203 && e._m203.mv === 'ready') is.add(e._m203.i); }
        e.stun = 1; for (let i = 0; i < 60; i++) { MOVES203.engine.allowance(); window.__vt += 1000 / 60; animFrame(); e.stun = 1; if (e._m203 && e._m203.mv === 'stagger') st.add(e._m203.i); }
        GFX.reduceMotion = false; return { ready: [...is], stagger: [...st] };
      });
      assert.ok(r.ready.length <= 1 && r.stagger.length === 1, JSON.stringify(r));
    });

    await step('hurt hard (six points or more) he goes down on one knee and comes up; a light blow, a small flinch; stunned, the stagger', async () => {
      const r = await Q(() => {
        __stage(); const e = __foe(19.5, 7.0); e.state = 'idle'; const seen = [];
        const frame = () => { window.__vt += 1000 / 60; animFrame(); const m = e._m203 && e._m203.mv; if (m && seen[seen.length - 1] !== m) seen.push(m); };
        for (let i = 0; i < 5; i++) frame(); e.hp -= 2; for (let i = 0; i < 40; i++) frame(); e.hp -= 8; for (let i = 0; i < 70; i++) frame(); e.stun = 0.5; for (let i = 0; i < 20; i++) frame();
        return seen.join(' ');
      });
      assert.ok(/flinch(Back|L|R)/.test(r) && /kneel/.test(r) && /stagger/.test(r), r);
      assert.ok(r.indexOf('kneel') > r.search(/flinch/), r);
    });

    await step('a co-op guest\'s copy: the host\'s wind-up (_p19wind) and blow (_atk) show his wind-up and blow', async () => {
      const r = await Q(() => {
        __stage(); STRIKE200.setOn(false); const e = __foe(23.5, 3.5); e.state = 'chase'; e.cool = 1; const seen = [];
        const frame = () => { window.__vt += 1000 / 60; animFrame(); const m = e._m203 && e._m203.mv; if (m && seen[seen.length - 1] !== m) seen.push(m); };
        for (let i = 0; i < 5; i++) frame(); e._p19wind = true; for (let i = 0; i < 20; i++) frame(); e._p19wind = false; e._atk = 0.42; for (let i = 0; i < 40; i++) frame();
        STRIKE200.setOn(true); return seen.join(' ');
      });
      assert.ok(/windShoulder strikeShoulder/.test(r), r);
    });

    await step('the death: he drops where he stands; the body stays and can be searched', async () => {
      const r = await Q(() => {
        __stage(); LOOT.proctor.chance = 1; const e = __foe(19.5, 7.9); for (let i = 0; i < 20; i++) __tick(i);
        e.hp = 1; killEnemy(e);
        const held = G.ents.filter((o) => o.kind === 'item' && o.m203held && !o.dead), ghost = G.ents.find((o) => o.m203die && o.m203fig === 'proctor');
        const shown = []; for (let i = 0; i < 240; i++) { window.__vt += 1000 / 60; animFrame(); const s = animDirectionalSprite(ghost); shown.push(s && s.sprite); }
        LOOT.proctor.chance = 0.55;
        return { held: held.length, hidden: held.every((o) => o.hidden), loot: ghost && ghost.loot.length, use: ghost && ghost.use, label: ghost && ghost.label, corpse: ghost && ghost.corpse, kinds: new Set(shown).size, pre: ghost && ghost.m203pre };
      });
      assert.equal(r.held, 1); assert.equal(r.hidden, true); assert.equal(r.loot, 1);
      assert.equal(r.corpse, true); assert.equal(r.use, 'm203corpse'); assert.ok(/Proctor \(search\)/.test(r.label), r.label);
      assert.ok(r.kinds >= 8, 'the death plays through its frames: ' + r.kinds); assert.ok(!r.pre, 'no stop before an ordinary death');
    });

    await step('searching the body opens its window ("The fallen Proctor"); Take puts what he carried in your keeping', async () => {
      const before = await Q(() => ({ gold: G.player.gold, inv: JSON.stringify(G.player.inv) }));
      await Q(() => { const c = G.ents.find((o) => o.use === 'm203corpse'); useDeco(c); });
      assert.equal(await Q(() => G.openPanel), 'm203corpse'); assert.equal(await Q(() => G.state), 'panel', 'the window holds the game');
      assert.ok(/Proctor/.test(await page.locator('#m203-h').textContent()));
      assert.equal(await page.locator('#m203-list li').count(), 1);
      await page.locator('#m203-list li button').first().click();
      const after = await Q(() => ({ gold: G.player.gold, inv: JSON.stringify(G.player.inv), left: G.ents.filter((o) => o.m203held && !o.dead).length, lead: document.getElementById('m203-lead') && document.getElementById('m203-lead').textContent }));
      assert.ok(after.gold !== before.gold || after.inv !== before.inv, 'something was taken'); assert.equal(after.left, 0);
      assert.ok(/nothing/.test(after.lead), 'the window then says the body is empty');
      await page.locator('#m203-leave').click(); assert.equal(await Q(() => G.openPanel), null); assert.equal(await Q(() => G.state), 'play');
    });

    await step('a save made before the search keeps the loot, lying on the ground where he fell; leaving the map lets it go', async () => {
      const r = await Q(() => {
        __stage(); LOOT.proctor.chance = 1; const e = __foe(19.5, 7.9); for (let i = 0; i < 10; i++) __tick(i); e.hp = 1; killEnemy(e); LOOT.proctor.chance = 0.55;
        const it = G.ents.find((o) => o.m203held && !o.dead); const snap = snapshotGame(), m = snap.maps.clearing, saved = m.extra.find((o) => o.kind === 'item' && o.item === it.item && Math.abs(o.x - it.x) < 1e-6);
        const r1 = { inSave: !!saved, savedHidden: saved ? !!saved.hidden : null, stillHidden: it.hidden };
        loadMap('oakhaven'); return Object.assign(r1, { hiddenAfter: it.hidden, heldAfter: it.m203held });
      });
      assert.equal(r.inSave, true); assert.equal(r.savedHidden, false); assert.equal(r.stillHidden, true); assert.equal(r.hiddenAfter, false); assert.equal(r.heldAfter, false);
    });

    await step('off, his loot falls to the ground as before', async () => {
      const r = await Q(() => { __stage(false); LOOT.proctor.chance = 1; const e = __foe(19.5, 7.9); e.hp = 1; killEnemy(e); LOOT.proctor.chance = 0.55; const it = G.ents.filter((o) => o.kind === 'item' && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 1); return { n: it.length, hidden: it.some((o) => o.hidden || o.m203held), ghost: !!G.ents.find((o) => o.m203die) }; });
      assert.equal(r.n, 1); assert.equal(r.hidden, false); assert.equal(r.ghost, false);
    });

    await step('his own name (js/grove.js: Sable reads it): he stands stopped a second and a half, head turning, before he drops', async () => {
      const r = await Q(() => {
        __stage(); loadMap('whispergrove'); G.state = 'play';
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy') G.ents.splice(i, 1);
        const f = G.flags; f.wg_ambush = true; f.wg_ambush_over = false; f.wg_ambush_t = 30.5; f.wg_sable_read = false; f.halder_dead = true;
        const e = __foe(Engine.cam.x + 1.5, Engine.cam.y); e.ambush = true;
        const n0 = G.ents.length; wgTick(0.016);
        const ghost = G.ents.slice(n0).find((o) => o.m203die);
        const shown = []; for (let i = 0; i < 60; i++) { window.__vt += 1000 / 60; animFrame(); shown.push(animDirectionalSprite(ghost).sprite); }
        const stops = new Set(); for (let i = 0; i < MOVES214.MOVES.stop.n; i++) for (let o = 0; o < 8; o++) { const s = MOVES214.getFrame('stop', i, o, true); if (s) stops.add(s); }
        return { read: f.wg_sable_read, dead: e.dead, pre: ghost && ghost.m203pre, stopShown: shown.filter((s) => stops.has(s)).length };
      });
      assert.equal(r.read, true); assert.equal(r.dead, true); assert.deepEqual(r.pre, { mv: 'stop', dur: 1.5 }); assert.ok(r.stopShown >= 50, String(r.stopShown));
    });

    await step('the paint allowance is shared with the Legionnaires: three of each at once paint at most two new frames a frame (one every third when slow)', async () => {
      const r = await Q(() => {
        const run = (dt) => { __stage(); MOVES203.clear(); for (let k = 0; k < 6; k++) __foe(17.5 + k * 0.8, 6.5, k % 2 ? 'legionnaire' : 'proctor'); let worst = 0, total = 0; for (let i = 0; i < 90; i++) { const d0 = MOVES203.stats.drawn; __seed(9000 + i); window.__vt += dt * 1000; update(Math.min(dt, 1 / 30)); animFrame(); for (const e of G.ents) if (e.kind === 'enemy' && !e.dead) { animDirectionalSprite(e); animDirectionalSprite(e); } const n = MOVES203.stats.drawn - d0; worst = Math.max(worst, n); total += n; } return { worst, total }; };
        return { fast: run(1 / 60), slow: run(1 / 15) };
      });
      assert.ok(r.fast.worst <= 2 && r.fast.total > 10, JSON.stringify(r)); assert.ok(r.slow.worst <= 1, JSON.stringify(r));
    });

    await step('switching him off frees his pictures and leaves the Legionnaire\'s', async () => {
      const r = await Q(() => {
        __stage(); for (const m of ['idle', 'ready']) MOVES214.getFrame(m, 0, 0, true); MOVES203.getFrame('ready', 0, 0, true);
        const count = (k) => { let n = 0; for (const [, v] of MOVES203.frames) if (v.F.key === k) n++; return n; };
        const before = count('proctor'); MOVES203.setOn(false, 'proctor'); const after = count('proctor'), leg = count('legionnaire'); MOVES203.setOn(true, 'proctor');
        return { before, after, leg };
      });
      assert.ok(r.before >= 2 && r.after === 0 && r.leg >= 1, JSON.stringify(r));
    });

    await step('(review) only the proctor whose own blow locked the glass shows the press; another\'s blow falling that frame shows its own', async () => {
      const r = await Q(() => {
        __stage(); const p = G.player; p.attrs.Agility = 0; const a = __foe(19.5, 7.9), b = __foe(23.5, 3.5); p.glassed = true;
        for (let i = 0; i < 10; i++) __tick(i);
        // b swings at air on the very step a's blow lands on the glass arm
        let own = null, other = null;
        for (let i = 0; i < 500 && own == null; i++) { __tick(i); if (b.s200 !== 'wind') { b.s200 = 'wind'; b.s200n = a.s200n; b.cool = a.cool; } else b.s200n = a.s200 === 'wind' ? a.s200n : b.s200n; if (G.glassLock > 7.9) { own = a._m203.mv; other = b._p214tell; } }
        p.glassed = false; G.glassLock = 0; return { own, other };
      });
      assert.ok(/^strikePress/.test(r.own), JSON.stringify(r)); assert.notEqual(r.other, 'press', JSON.stringify(r));
    });

    await step('(Phase 217) a parried blow met something: no sweep carries him past it, and his next blow is still the other one, as the host tells a guest', async () => {
      const r = await Q(() => { __stage(); G.player.attrs.Agility = 0; const e = __foe(19.5, 7.9); const seen = [], dids = [], bad = []; const parried0 = GUARD.state.parried; let turned = 0;
        for (let i = 0; i < 1100; i++) { const n0 = e._p214n || 0, parry = e.s200 === 'wind' && n0 % 3 === 0; if (parry) { UPG.blocking = true; UPG.parryWindow = 0.2; UPG.parryCool = 0.2; } else { UPG.blocking = false; UPG.parryWindow = 0; UPG.parryCool = 0; } if (parry && !(e.stun > 0) && e.s200n === 0) turned++;
          __tick(i); const m = e._m203 && e._m203.mv; if ((e._p214n || 0) > n0) dids.push(e._p214tell);
          if (/^wind/.test(m || '') && e.s200 === 'wind') { const told = MOVES214.wire(e, false, true) & 4096 ? 'windSweep' : 'windShoulder'; if (told !== m) bad.push(i + ' shows ' + m + ', tells ' + told); }
          if (m && seen[seen.length - 1] !== m) seen.push(m); }
        UPG.blocking = false; UPG.parryWindow = 0; UPG.parryCool = 0; return { parried: GUARD.state.parried - parried0, seen: seen.join(' '), dids, bad: bad.slice(0, 3), carries: seen.filter((m) => m === 'strikeCarry').length, misses: dids.filter((d, k) => d === 'miss' && k % 2 === 1).length }; });
      assert.ok(r.parried >= 2, 'blows were parried ' + JSON.stringify(r)); assert.deepEqual(r.bad, [], JSON.stringify(r));
      assert.equal(r.carries, r.misses, 'he is carried past only by a sweep you slipped, never by one you met ' + JSON.stringify(r));
    });

    await step('(Phase 217, the review) a blow on a glass arm another Proctor locked in the same step shows the press too', async () => {
      const r = await Q(() => { __stage(); const p = G.player; p.attrs.Agility = 0; p.hp = p.hpMax = 9999; const e = __foe(19.5, 7.9), out = { hits: 0, press: 0 };
        for (let i = 0; i < 1500 && out.hits < 3; i++) { __seed(7000 + i); p.glassed = true; G.glassLock = 8; const n = e._p214n || 0; enemyUpdate(e, 1 / 60); if ((e._p214n || 0) > n && e._p214did !== 'miss') { out.hits++; if (e._p214did === 'press') out.press++; } }
        p.glassed = false; G.glassLock = 0; return out; });
      assert.ok(r.hits === 3 && r.press === 3, JSON.stringify(r));
    });

    await step('(Phase 217, the review) a wind-up broken before it falls is not told to a guest as the blow before it', async () => {
      const r = await Q(() => { __stage(); const e = __foe(19.5, 7.9); e._p214tell = 'press'; e._p214n = 1; let i = 0; for (; i < 400 && e.s200 !== 'wind'; i++) __tick(i); const wound = e.s200 === 'wind'; __tick(i); const n = e._p214n, sweep = MOVES214.wire(e, false, true) & 4096; e.stun = 1; __tick(i + 1); return { wound, same: e._p214n === n, told: MOVES214.wire(e, true, false), sweep }; });
      assert.ok(r.wound && r.same, JSON.stringify(r)); assert.equal(r.told & 3072, 0, 'no press, no miss ' + JSON.stringify(r)); assert.equal(r.told & 4096, r.sweep, 'the same blow as its wind-up ' + JSON.stringify(r));
    });

    await step('(Phase 217, the review) the pictures the processions step through carry the press at the belt too, never raised in the hand', async () => {
      const r = await Q(() => { MOVES214.hangPress(); const out = {}; for (const k of ['proctor', 'proctor_w1', 'proctor_w2']) { const s = Engine.sprites[k], top = s.h - 160; let hand = 0, belt = 0; for (let y = 28; y < 118; y++) for (let x = 30; x < s.w; x++) { const c = s.data[(y + top) * s.w + x]; if ((c >>> 24) < 100) continue; if ((c & 255) - (c >>> 16 & 255) > 22) { if (y < 56 && x >= 46) hand++; else if (y > 74) belt++; } } out[k] = { hand, belt, img: !!s.img }; } return out; });
      for (const k in r) { assert.equal(r[k].hand, 0, k + ' ' + JSON.stringify(r)); assert.ok(r[k].belt > 25, k + ' ' + JSON.stringify(r)); }
    });

    await step('(Phase 218, the owner: "just fix it now") the waist: on the figure every move is drawn from, the robe below the belt begins no wider than the waist above it', async () => {
      const r = await Q(() => { const M = PAINTFOLK.modelOf('proctor214'), K = PAINTFOLK.K, at = (n) => M.parts.find((P) => P.name === n), S = at('skirt'), T = at('torso');
        const span = (P, y) => { let a = 1e9, b = -1, t = 0; for (let x = 0; x < M.W0; x++) { const i = y * K * M.W + x; if (M.owner[i] === P.id) { a = Math.min(a, x); b = Math.max(b, x); t = Math.max(t, M.thick[i]); } } return { w: (b - a) / K, t: t / K }; };
        const waist = span(T, 62), rows = []; let last = waist.w, jump = 0; for (let y = 67; y < 100; y++) { const q = span(S, y); rows.push(q.w); jump = Math.max(jump, q.w - last); last = q.w; } return { waist: waist.w, top: rows[0], jump, dWaist: span(S, 72).t, dHem: span(S, 138).t }; });
      assert.ok(r.top - r.waist < 3, 'the robe starts at the waist\'s width ' + JSON.stringify(r)); assert.ok(r.jump < 3.1, 'and widens a little at a time ' + JSON.stringify(r)); assert.ok(r.dHem - r.dWaist > 3, 'and is deeper at the hem ' + JSON.stringify(r));
    });

    await step('(Phase 218) the press held up is seen from the front and the sides, and stands clear of his robe from in front, from his left and side-on', async () => {
      const r = await Q(() => { const out = {}; for (const o of [0, 1, 2, 6, 7]) for (const m of ['strikePressS', 'strikePressW']) { const s = MOVES214.getFrame(m, 14, o, true); let brass = 0, clear = 0; for (let y = 6; y < s.h * 0.45 | 0; y++) for (let x = 2; x < s.w - 2; x++) { const c = s.data[y * s.w + x], R = c & 255, B = c >>> 16 & 255; if ((c >>> 24) < 100 || R - B < 34) continue; brass++; let air = 0; for (const d of [-7, 7]) { const q = s.data[y * s.w + x + d]; if (x + d < 0 || x + d >= s.w || (q >>> 24) < 100) air++; } if (air) clear++; } out[m + o] = [brass, clear]; } return out; });
      for (const k in r) assert.ok(r[k][0] > 60, k + ' the press is seen ' + JSON.stringify(r)); for (const k of ['strikePressS0', 'strikePressS7', 'strikePressS2']) assert.ok(r[k][1] > 50, k + ' and stands clear ' + JSON.stringify(r));
    });

    await step('(Phase 217) co-op, what the host sends: the press, the miss and which blow, only while he winds up or strikes; the guest\'s copy shows the same', async () => {
      const r = await Q(() => {
        const W = MOVES214.wire, e = { sprite: 'proctor', _p214n: 0 }, out = {};
        out.idle = W(e, false, false); out.wind0 = W(e, false, true); e._p214n = 1; e._p214tell = 'press'; out.press = W(e, true, false); out.wind1 = W(e, false, true); e._p214n = 2; e._p214tell = 'miss'; out.miss = W(e, true, false); out.other = W({ sprite: 'legionnaire' }, true, false);
        // a guest's copy: told of a sweep that struck a glass arm, and of one that took nothing
        const show = (sw, did) => { __stage(); STRIKE200.setOn(false); const g = __foe(23.5, 3.5); g.cool = 1; g._p19pb = 0; const seen = []; const f = () => { window.__vt += 1000 / 60; animFrame(); const m = g._m203 && g._m203.mv; if (m && seen[seen.length - 1] !== m) seen.push(m); }; for (let i = 0; i < 5; i++) f(); g._p214sw = sw; g._p19wind = true; g._p19pb = 32; for (let i = 0; i < 20; i++) f(); g._p19wind = false; g._p19pb = 16; g._p214did = did; g._atk = 0.42; for (let i = 0; i < 30; i++) f(); STRIKE200.setOn(true); return seen.join(' '); };
        out.gPress = show(true, 'press'); out.gMiss = show(true, 'miss'); out.gHit = show(false, 'hit'); return out;
      });
      assert.equal(r.idle, 0); assert.equal(r.wind0, 0); assert.equal(r.press, 1024); assert.equal(r.wind1, 4096); assert.equal(r.miss, 2048 | 4096); assert.equal(r.other, 0);
      assert.ok(/windSweep strikePressW/.test(r.gPress), r.gPress); assert.ok(/windSweep strikeCarry/.test(r.gMiss), r.gMiss); assert.ok(/windShoulder strikeShoulder/.test(r.gHit), r.gHit);
    });

    await step('(review) while he winds up, the first frame of every blow that can follow is painted; he never falls back to the old picture', async () => {
      const r = await Q(() => {
        __stage(); MOVES203.clear(); const p = G.player; p.glassed = true; const e = __foe(19.5, 7.9); let windAt = null, ahead = null, old = 0, shown = 0, first = false;
        for (let i = 0; i < 400; i++) { const slow = i >= 200; __seed(7000 + i); window.__vt += 1000 / (slow ? 15 : 60); update(slow ? 1 / 30 : 1 / 60); animFrame(); const sp = animDirectionalSprite(e).sprite; const mv = e._m203 && e._m203.mv;
          if (mv) { shown++; let ours = false; for (const [, v] of MOVES203.frames) if (v.sprite === sp || (v.sprite._half && v.sprite._half === sp)) { ours = true; break; } if (ours) first = true; else if (first) old++; }
          if (mv === 'windShoulder' && windAt == null) windAt = i;
          if (windAt != null && ahead == null && mv && /^strike/.test(mv)) { const o = MOVES203.engine.octantOf(e, Engine.cam); ahead = ['strikeShoulder', 'strikePressS'].every((m) => MOVES203.frames.has('proctor:' + m + '|0|' + o)); } }
        p.glassed = false; return { ahead, old, shown };
      });
      assert.equal(r.ahead, true, JSON.stringify(r)); assert.ok(r.shown > 100 && r.old === 0, JSON.stringify(r));
    });

    await step('(review) stopping after a walk in a chase goes to the guard, not the alert (the rod does not jump back to his rest)', async () => {
      const r = await Q(() => { __stage(); const e = __foe(19.5, 6.4); const y0 = e.y; const s = __moves(e, 300).join(' '); return s + ' / moved ' + (e.y - y0).toFixed(2) + ' spd ' + (e._spd || 0).toFixed(2) + ' ' + e.state; });
      assert.ok(/walk/.test(r) && !/walk alert/.test(r), r);
    });

    await step('(review) his rig is queued on arrival, and a test that switches him off lets the model go', async () => {
      const r = await Q(() => {
        __stage(); __foe(19.5, 7.9); PAINTFOLK.forget('proctor214'); const on = PAINTFOLK.enqueue(G.ents) > 0 && PAINTFOLK.queue.includes('proctor214');
        MOVES203.setOn(false, 'proctor'); PAINTFOLK.enqueue(G.ents); const off = PAINTFOLK.queue.includes('proctor214'); MOVES203.setOn(true, 'proctor');
        MOVES214.getFrame('idle', 0, 0, true); const m0 = PAINTFOLK.stats().models; MOVES203.setOn(false, 'proctor'); const m1 = PAINTFOLK.stats().models; MOVES203.setOn(true, 'proctor');
        return { on, off, m0, m1 };
      });
      assert.equal(r.on, true); assert.equal(r.off, false); assert.equal(r.m1, r.m0 - 1, JSON.stringify(r));
    });

    await step('(Phase 217) the first time he is seen he is painted there and then, even on a slow frame with no allowance: the old picture is never shown', async () => {
      const r = await Q(() => { __stage(); MOVES203.clear(); const e = __foe(19.5, 6.9); let old = 0, n = 0; for (let i = 0; i < 30; i++) { __seed(7000 + i); window.__vt += 1000 / 12; update(1 / 30); animFrame(); const sp = animDirectionalSprite(e).sprite; n++; let ours = false; for (const [, v] of MOVES203.frames) if (v.sprite === sp || v.sprite._half === sp) ours = true; if (!ours && sp !== e._pk203 && !(e._pk203 && e._pk203._half === sp)) old++; } return { old, n }; });
      assert.equal(r.old, 0, JSON.stringify(r));
    });

    await step('script order: moves214 after moves203; mast123 stays last', async () => {
      const r = await Q(() => [...document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src').split('?')[0]));
      const i = (f) => r.indexOf(f);
      assert.ok(i('js/moves214.js') > i('js/moves203.js') && i('js/moves214.js') > i('js/grove.js')); assert.equal(r[r.length - 1], 'js/mast123.js');
    });

    await step('no page errors and no moves203 or moves214 warnings', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL setup: ' + e.message); }
  await browser.close();
  console.log(`moves214: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
