// test/moves203.test.js — Phase 203: the Carillon Legionnaire's full set of moves (js/moves203.js), drawn on its painted
// figure (js/paintfolk76.js on the skeleton of js/pixelfolk75.js), and the body that keeps its loot.
//   PREVIEW_URL=http://127.0.0.1:3901 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/moves203.test.js
// Seams: MOVES203 (its moves, frames and the switch), PIXELFOLK.pose, animCreature / animDirectionalSprite (what the
// game draws), update() and killEnemy() (the fight), dropLoot, useDeco, snapshotGame, the Options row. Never starts a server.
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3901') + '/index.html?nosw=1';
let passed = 0, failed = 0;
const step = async (name, fn) => { try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 500)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/moves203/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.addInitScript(() => { try { localStorage.removeItem('echoes-strike200-test'); } catch (e) { /* none */ } let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.legionnaire && G.state === 'title', null, { timeout: 180000 });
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
      window.__stage = (on) => {
        __seed(1); restoreGame(JSON.parse(window.__world)); const r = document.querySelector('#p11c-recap'); if (r) r.remove();
        loadMap('clearing', { x: 19.5, y: 9.0, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.vel.x = G.vel.y = 0; G.dead = false; G.noise = 2; G.tod = 0.45;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy' || G.ents[i].kind === 'npc') G.ents.splice(i, 1);
        const p = G.player; p.hpMax = p.hp = 400; p.fat = p.fatMax; UPG._ambT = 99; G.attack.t = 0;
        STRIKE200.setOn(true); STRIKE200.reset(); PRESETS.apply('cinematic'); MOVES203.setOn(on !== false); GFX.reduceMotion = false; MOVES203.force(null);
      };
      // (Phase 205) attacked already, so it fights with the halberd (unprovoked it seizes first: js/seize205.js; see below)
      window.__foe = (x, y, calm) => { const e = hydrate({ kind: 'enemy', type: 'legionnaire', x, y }); e.state = 'chase'; e.alertT = 99; e._tgSeen = true; if (!calm) e.p205prov = true; G.ents.push(e); return e; };
      // one step of the world and of its pictures, as a frame of play does
      window.__tick = (i) => { __seed(7000 + i); window.__vt += 1000 / 60; update(1 / 60); animFrame(); for (const e of G.ents) if (e.kind === 'enemy' && !e.dead) animDirectionalSprite(e); };
      window.__moves = (e, n) => { const seen = []; for (let i = 0; i < n; i++) { __tick(i); const m = e._m203 && e._m203.mv; if (m && seen[seen.length - 1] !== m) seen.push(m); } return seen; };
    });

    await step('(Phase 217, the review) nor does he stand or walk his rounds as the old still picture: his idle and his walk are painted with "Moving paintings: Off", the plain look and "Pixel folk: On" too', async () => {
      const r = await Q(() => {
        const see = (set) => { __stage(); set(); const e = __foe(19.5, 7.9); e.state = 'idle'; const fr = () => { window.__vt += 1000 / 60; animFrame(); return animDirectionalSprite(e).sprite; }; let s; for (let i = 0; i < 8; i++) s = fr(); const idle = !!s.paintfolk; for (let i = 0; i < 30; i++) { e.x += 0.02; s = fr(); } return idle + '/' + !!s.paintfolk; };
        const out = { asIs: see(() => {}), plain: see(() => GFX.plain()), off: see(() => { GFX.paintfolk = false; }), kept: GFX.paintfolk === false, pixel: see(() => { GFX.paintfolk = true; GFX.pixelfolk = true; }) }; GFX.pixelfolk = false; GFX.paintfolk = true; PRESETS.apply('cinematic'); return out;
      });
      assert.deepEqual(r, { asIs: 'true/true', plain: 'true/true', off: 'true/true', kept: true, pixel: 'true/true' });
    });

    await step('(Phase 217, the owner: "I do not want the moves turned off for any reason") no switch: no preset, no plain look, no "Moving paintings: Off", no old saved flag stops them; Options has no Figures row', async () => {
      const r = await Q(() => {
        const out = {}, see = () => { __stage(); return null; };
        const shows = (set) => { __stage(); set(); const e = __foe(19.5, 7.9, 'legionnaire'); for (let i = 0; i < 6; i++) __tick(i); return !!(e._m203 && e._m203.mv); };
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

    await step('every move is painted from all eight sides: each frame the painting, posed, with the figure in it', async () => {
      const r = await Q(() => {
        const bad = []; let n = 0;
        for (const m of Object.keys(MOVES203.MOVES)) for (let o = 0; o < 8; o++) for (const i of [0, MOVES203.MOVES[m].n - 1]) {
          const s = MOVES203.getFrame(m, i, o, true); n++;
          let ink = 0; if (s) for (let k = 0; k < s.data.length; k++) if ((s.data[k] >>> 24) > 100) ink++;
          if (!s || ink < 1500) bad.push(m + ':' + i + ':' + o + '=' + ink);
        }
        return { n, bad };
      });
      assert.deepEqual(r.bad, []); assert.ok(r.n >= 280);
    });

    await step('the frames the owner asked for: 8-10 frame wind-ups, 12-16 frame blows, a 17-frame spin, a 10-frame death', async () => {
      const r = await Q(() => Object.fromEntries(Object.entries(MOVES203.MOVES).map(([k, v]) => [k, v.n])));
      for (const k of ['windSweep', 'windChop', 'windLunge', 'windSpin']) assert.ok(r[k] >= 8, k);
      for (const k of ['strikeSweep', 'strikeChop']) assert.ok(r[k] >= 16, k);
      assert.equal(r.strikeSpin, 17); assert.equal(r.death, 10);
    });

    await step('two hands on the haft: the near hand within the painted right arm\'s reach, the far hand on the haft half an arm out', async () => {
      const r = await Q(() => {
        const out = [];
        for (const m of ['ready', 'strikeSweep', 'strikeChop', 'strikeThrust', 'windLunge', 'stagger']) {
          const mv = MOVES203.MOVES[m], q = MOVES203.poseAt(mv, 0.4), name = '~test.' + m;
          PIXELFOLK.POSED.set(name, MOVES203.poseFn(q)); const { J, wp } = PIXELFOLK.pose('legionnaire', name, 0);
          if (!(wp.both > 0.5)) continue;
          const v = [J.handL[0] - J.handR[0], J.handL[1] - J.handR[1], J.handL[2] - J.handR[2]], along = v[0] * wp.d[0] + v[1] * wp.d[1] + v[2] * wp.d[2];
          const off = Math.hypot(v[0] - wp.d[0] * along, v[1] - wp.d[1] * along, v[2] - wp.d[2] * along);
          const reach = Math.hypot(J.handR[0] - J.shR[0], J.handR[1] - J.shR[1], J.handR[2] - J.shR[2]);
          // (Phase 205) a pose may say the far hand goes toward the haft's foot (side < 0: the haft carried out to his right)
          const side = wp.side == null ? 1 : wp.side;
          out.push({ m, off: +off.toFixed(1), along: +(along * (side < 0 ? -1 : 1)).toFixed(1), reach: +reach.toFixed(1), side });
        }
        return out;
      });
      assert.ok(r.length >= 5, JSON.stringify(r));
      // (Phase 205) where the pose is turning the far hand from one side of the near hand to the other (|side| < 0.9) it is
      // passing along the haft, so it may be near the near hand; settled, it is half an arm out
      for (const h of r) { assert.ok(h.off < (Math.abs(h.side) < 0.9 ? 10 : 4), 'far hand off the haft ' + JSON.stringify(h)); assert.ok((Math.abs(h.side) < 0.9 ? h.along > -34 : h.along > 12) && h.along < 34, 'far hand along the haft ' + JSON.stringify(h)); assert.ok(h.reach < 27, 'near hand at the body ' + JSON.stringify(h)); }
    });

    await step('(20 Dec) the arms pass in front of the body: every hand on the haft is held at or forward of the breastplate (the painted right arm is short: low, it reaches the face of the plate)', async () => {
      const r = await Q(() => {
        const bad = []; let n = 0;
        let checked = 0;
        for (const m of ['ready', 'alert', 'windSweep', 'strikeSweep', 'windChop', 'strikeChop', 'windThrust', 'strikeThrust', 'windLunge', 'strikeLunge', 'windSpin', 'strikeSpin', 'flinchBack', 'flinchL', 'flinchR', 'stagger']) for (let fi = 0; fi < MOVES203.MOVES[m].n; fi++) {
          const mv = MOVES203.MOVES[m], t = mv.n <= 1 ? 0 : fi / (mv.loop ? mv.n : mv.n - 1);
          const q = MOVES203.poseAt(MOVES203.MOVES[m], t), name = '~test2.' + m + t; PIXELFOLK.POSED.set(name, MOVES203.poseFn(q));
          const { J } = PIXELFOLK.pose('legionnaire', name, 0);
          const ax = [J.neck[0] - J.root[0], J.neck[1] - J.root[1], J.neck[2] - J.root[2]], al = Math.hypot(...ax), an = ax.map((v) => v / al);
          const sd0 = [J.shL[0] - J.shR[0], J.shL[1] - J.shR[1], J.shL[2] - J.shR[2]], sl = Math.hypot(...sd0), sd = sd0.map((v) => v / sl);
          let fw = [sd[1] * an[2] - sd[2] * an[1], sd[2] * an[0] - sd[0] * an[2], sd[0] * an[1] - sd[1] * an[0]]; if (fw[1] < 0) fw = fw.map((v) => -v);
          for (const k of ['handR', 'handL']) {
            const r0 = [J[k][0] - J.root[0], J[k][1] - J.root[1], J[k][2] - J.root[2]], h = r0[0] * an[0] + r0[1] * an[1] + r0[2] * an[2];
            const lat = r0[0] * sd[0] + r0[1] * sd[1] + r0[2] * sd[2], f = r0[0] * fw[0] + r0[1] * fw[1] + r0[2] * fw[2]; n++;
            if (h > 0 && h < al && Math.abs(lat) < 18) { checked++; if (f < 7.5) bad.push(m + '@' + t.toFixed(3) + ' ' + k + ' f=' + f.toFixed(1)); }
          }
        }
        return { n, bad, checked };
      });
      assert.deepEqual(r.bad, []); assert.ok(r.n > 250 && r.checked > 100, JSON.stringify({ n: r.n, checked: r.checked }));
    });

    await step('(20 Dec) the halberd keeps the line it is posed with on every frame (no flip as the hands come forward)', async () => {
      const r = await Q(() => {
        const bad = []; let n = 0, worst = 0;
        for (const m of Object.keys(MOVES203.MOVES)) { const mv = MOVES203.MOVES[m]; for (let fi = 0; fi < mv.n; fi++) {
          const t = mv.n <= 1 ? 0 : fi / (mv.loop ? mv.n : mv.n - 1), q = MOVES203.poseAt(mv, t), name = '~test3.' + m + '.' + fi;
          PIXELFOLK.POSED.set(name, MOVES203.poseFn(q)); const { wp } = PIXELFOLK.pose('legionnaire', name, 0); n++;
          const c = Math.max(-1, Math.min(1, wp.d[0] * q.wpn.d[0] + wp.d[1] * q.wpn.d[1] + wp.d[2] * q.wpn.d[2])), a = Math.acos(c);
          worst = Math.max(worst, a); if (a > 0.45) bad.push(m + ':' + fi + ' ' + a.toFixed(2));
        } }
        return { n, bad, worst: +worst.toFixed(2) };
      });
      assert.ok(!r.bad.length, 'worst ' + r.worst + ' ' + r.bad.slice(0, 30).join(' ')); assert.ok(r.n > 140);
    });

    await step('the figures nobody poses are untouched: the skeleton\'s own idle has no grip, no slide, no own arm length', async () => {
      const r = await Q(() => { const q = PIXELFOLK.pose('legionnaire', 'idle', 0); return { grip: q.wp.grip, slide: q.wp.slide, len: q.P.armR.len }; });
      assert.equal(r.grip, undefined); assert.equal(r.slide, undefined); assert.equal(r.len, undefined);
    });

    await step('in a fight (the new fight rules) each wind-up is followed by its blow, in the order sweep, chop, lunge', async () => {
      const r = await Q(() => { __stage(); const e = __foe(19.5, 7.9); return __moves(e, 420); });
      const s = r.join(' ');
      assert.ok(/windSweep strikeSweep/.test(s), s); assert.ok(/windChop strikeChop/.test(s), s); assert.ok(/windLunge strikeLunge/.test(s), s);
      assert.ok(s.indexOf('strikeSweep') < s.indexOf('strikeChop') && s.indexOf('strikeChop') < s.indexOf('strikeLunge'), s);
    });

    await step('(Phase 205) unprovoked, it raises its gauntlets and takes you by the arms: windSeize, strikeSeize, then it holds', async () => {
      const r = await Q(() => { __stage(); const e = __foe(19.5, 7.9, true); return __moves(e, 420); });
      const s = r.join(' ');
      assert.ok(/windSeize strikeSeize/.test(s) && /holdSeize/.test(s) && !/strikeSweep|strikeChop|strikeLunge|strikeThrust/.test(s), s);
    });

    await step('close in, the thrust', async () => {
      const r = await Q(() => { __stage(); const e = __foe(19.5, 8.35); return __moves(e, 200); });
      assert.ok(/windThrust strikeThrust/.test(r.join(' ')), r.join(' '));
    });

    await step('presentation only: the same seeded fight comes out the same, step for step, with the moves on or off', async () => {
      const r = await Q(() => {
        const run = (on) => { __stage(on); const e = __foe(19.5, 7.9); const tr = []; let rc = 0; for (let i = 0; i < 360; i++) { __tick(i); rc += __rc; if (i % 6 === 5) { if (i === 125) attack('chop down'); tr.push([G.player.hp, e.hp, +e.x.toFixed(4), +e.y.toFixed(4), +(+e.cool).toFixed(4)].join(',')); } } return { tr, rc }; };
        const a = run(true), b = run(false); let diff = -1; for (let i = 0; i < a.tr.length; i++) if (a.tr[i] !== b.tr[i]) { diff = i; break; }
        return { diff, rca: a.rc, rcb: b.rc, n: a.tr.length, hit: a.tr[a.tr.length - 1] };
      });
      assert.equal(r.diff, -1, 'first difference at sample ' + r.diff); assert.equal(r.rca, r.rcb, 'the game drew the same random numbers'); assert.ok(r.n > 50);
    });

    await step('off, the game draws its Legionnaire as before (none of these frames)', async () => {
      const r = await Q(() => { __stage(false); const e = __foe(19.5, 7.9); for (let i = 0; i < 60; i++) __tick(i); const s = animDirectionalSprite(e).sprite; let ours = false; for (const [, v] of MOVES203.frames) if (v.sprite === s) ours = true; return { ours, m: e._m203 }; });
      assert.equal(r.ours, false); assert.ok(!r.m);
    });

    await step('reduce motion: the guard and the stagger stand still', async () => {
      const r = await Q(() => { __stage(); GFX.reduceMotion = true; const e = __foe(19.5, 7.9); const is = new Set(); for (let i = 0; i < 100; i++) { __tick(i); if (e._m203 && e._m203.mv === 'ready') is.add(e._m203.i); } GFX.reduceMotion = false; return [...is]; });
      assert.ok(r.length <= 1, JSON.stringify(r));
    });

    await step('the death: kneeling on the planted haft, then down over 3.6 s; the body stays and can be searched', async () => {
      const r = await Q(() => {
        __stage(); LOOT.legionnaire.chance = 1; const e = __foe(19.5, 7.9); for (let i = 0; i < 20; i++) __tick(i);
        e.hp = 1; killEnemy(e);
        const held = G.ents.filter((o) => o.kind === 'item' && o.m203held && !o.dead), ghost = G.ents.find((o) => o.m203die);
        const shown = []; let at = null; for (let i = 0; i < 280; i++) { window.__vt += 1000 / 60; animFrame(); const s = animDirectionalSprite(ghost); shown.push(s && s.sprite); if (at == null && ghost.use === 'm203corpse') at = i + 1; }
        LOOT.legionnaire.chance = 0.6;
        return { held: held.length, hidden: held.every((o) => o.hidden), loot: ghost && ghost.loot.length, use: ghost && ghost.use, label: ghost && ghost.label, corpse: ghost && ghost.corpse, kinds: new Set(shown).size, item: held[0] && held[0].item, at };
      });
      assert.equal(r.held, 1); assert.equal(r.hidden, true); assert.equal(r.loot, 1);
      assert.equal(r.corpse, true); assert.equal(r.use, 'm203corpse'); assert.ok(/search/.test(r.label));
      assert.ok(r.kinds >= 8, 'the death plays through its frames: ' + r.kinds);
      // (Phase 214) the owner, 22 Dec: "the death should be 3.6": the body lies, searchable, 3.6 s after the blow
      assert.ok(r.at >= 214 && r.at <= 218, 'searchable after ' + r.at + ' frames');
    });

    await step('searching the body opens its window; Take puts what he carried in your keeping', async () => {
      const before = await Q(() => ({ gold: G.player.gold, inv: JSON.stringify(G.player.inv) }));
      await Q(() => { const c = G.ents.find((o) => o.use === 'm203corpse'); useDeco(c); });
      assert.equal(await Q(() => G.openPanel), 'm203corpse'); assert.equal(await Q(() => G.state), 'panel', 'the window holds the game');
      const rows = await page.locator('#m203-list li').count(); assert.equal(rows, 1);
      await page.locator('#m203-list li button').first().click();
      const after = await Q(() => ({ gold: G.player.gold, inv: JSON.stringify(G.player.inv), left: G.ents.filter((o) => o.m203held && !o.dead).length, lead: document.getElementById('m203-lead') && document.getElementById('m203-lead').textContent }));
      assert.ok(after.gold !== before.gold || after.inv !== before.inv, 'something was taken'); assert.equal(after.left, 0);
      assert.ok(/nothing/.test(after.lead), 'the window then says the body is empty');
      await page.locator('#m203-leave').click(); assert.equal(await Q(() => G.openPanel), null); assert.equal(await Q(() => G.state), 'play');
    });

    await step('a save made before the search keeps the loot, lying on the ground where he fell', async () => {
      const r = await Q(() => {
        __stage(); LOOT.legionnaire.chance = 1; const e = __foe(19.5, 7.9); for (let i = 0; i < 10; i++) __tick(i); e.hp = 1; killEnemy(e); LOOT.legionnaire.chance = 0.6;
        const it = G.ents.find((o) => o.m203held && !o.dead); const snap = snapshotGame(), m = snap.maps.clearing, saved = m.extra.find((o) => o.kind === 'item' && o.item === it.item && Math.abs(o.x - it.x) < 1e-6);
        return { inSave: !!saved, savedHidden: saved ? !!saved.hidden : null, stillHidden: it.hidden };
      });
      assert.equal(r.inSave, true); assert.equal(r.savedHidden, false); assert.equal(r.stillHidden, true);
    });

    await step('leaving the map lets the body\'s loot go: it lies on the ground, not hidden for ever', async () => {
      const r = await Q(() => {
        __stage(); LOOT.legionnaire.chance = 1; const e = __foe(19.5, 7.9); for (let i = 0; i < 10; i++) __tick(i); e.hp = 1; killEnemy(e); LOOT.legionnaire.chance = 0.6;
        const it = G.ents.find((o) => o.m203held && !o.dead), list = G.ents; loadMap('oakhaven'); return { found: !!it, hidden: it && it.hidden, held: it && it.m203held, still: list.includes(it) };
      });
      assert.equal(r.found, true); assert.equal(r.hidden, false); assert.equal(r.held, false); assert.equal(r.still, true);
    });

    await step('the paint allowance is shared: six Legionnaires at once paint at most two new frames a frame (one every third when slow)', async () => {
      const r = await Q(() => {
        const run = (dt) => { __stage(); MOVES203.clear(); for (let k = 0; k < 6; k++) __foe(17.5 + k * 0.8, 6.5); let worst = 0, total = 0; for (let i = 0; i < 90; i++) { const d0 = MOVES203.stats.drawn; __seed(9000 + i); window.__vt += dt * 1000; update(Math.min(dt, 1 / 30)); animFrame(); for (const e of G.ents) if (e.kind === 'enemy' && !e.dead) { animDirectionalSprite(e); animDirectionalSprite(e); } const n = MOVES203.stats.drawn - d0; worst = Math.max(worst, n); total += n; } return { worst, total }; };
        return { fast: run(1 / 60), slow: run(1 / 15) };
      });
      assert.ok(r.fast.worst <= 2 && r.fast.total > 10, JSON.stringify(r)); assert.ok(r.slow.worst <= 1, JSON.stringify(r));
    });

    await step('the spin plays whole at play speed: every one of its frames is shown', async () => {
      const r = await Q(() => { __stage(); MOVES203.force('Spin'); const e = __foe(19.5, 7.9); const is = new Set(); for (let i = 0; i < 400; i++) { __tick(i); if (e._m203 && e._m203.mv === 'strikeSpin') is.add(e._m203.i); } MOVES203.force(null); return is.size; });
      assert.ok(r >= 15, 'frames of the spin shown: ' + r);
    });

    await step('(Phase 225) a picture that has to make room is folded away, not painted again: unfolded it is the same picture to the pixel, and costs none of the paint allowance; what it is folded from and what is forgotten goes', async () => {
      const r = await Q(() => { MOVES203.clear(); const st = MOVES203.stats, F = MOVES203.MOVES, first = MOVES203.getFrame('ready', 0, 0, true), was = first.data.slice(), names = Object.keys(F), o = { cap: MOVES203.folded().cap };
        for (let n = 0; n < 2000 && !MOVES203.folded().n; n++) MOVES203.getFrame(names[n % names.length], (n / names.length | 0) % F[names[n % names.length]].n, 1 + (n * 7 + (n / 97 | 0)) % 7, true);
        const d0 = st.drawn, b0 = st.back, s = MOVES203.getFrame('ready', 0, 0, false); o.painted = st.drawn - d0; o.back = st.back - b0; o.same = !!s && s !== first && s.w === first.w && s.hs === first.hs && s.cx === first.cx && s.data.length === was.length && s.data.every((p, i) => p === was[i]);
        o.held = MOVES203.folded().bytes; MOVES203.clear(); o.left = MOVES203.folded(); return o; });
      assert.ok(r.painted === 0 && r.back === 1 && r.same, JSON.stringify(r)); assert.ok(r.held > 0 && r.held <= r.cap && r.left.n === 0 && r.left.bytes === 0, JSON.stringify(r));
    });

    await step('off, the loot falls to the ground as before', async () => {
      const r = await Q(() => { __stage(false); LOOT.legionnaire.chance = 1; const e = __foe(19.5, 7.9); e.hp = 1; killEnemy(e); LOOT.legionnaire.chance = 0.6; const it = G.ents.filter((o) => o.kind === 'item' && !o.dead && Math.hypot(o.x - e.x, o.y - e.y) < 1); return { n: it.length, hidden: it.some((o) => o.hidden || o.m203held), ghost: !!G.ents.find((o) => o.m203die) }; });
      assert.equal(r.n, 1); assert.equal(r.hidden, false); assert.equal(r.ghost, false);
    });

    await step('script order: moves203 after the painted figures, before strike200; mast123 stays last', async () => {
      const r = await Q(() => [...document.querySelectorAll('script[src]')].map((s) => s.getAttribute('src').split('?')[0]));
      const i = (f) => r.indexOf(f);
      assert.ok(i('js/moves203.js') > i('js/paintfolk76.js') && i('js/moves203.js') < i('js/strike200.js')); assert.equal(r[r.length - 1], 'js/mast123.js');
    });

    await step('no page errors and no moves203 warnings', async () => { assert.deepEqual(errors, []); });
  } catch (e) { failed++; console.log('FAIL setup: ' + e.message); }
  await browser.close();
  console.log(`moves203: ${passed} passed, ${failed} failed`);
  process.exit(failed ? 1 : 0);
})();
