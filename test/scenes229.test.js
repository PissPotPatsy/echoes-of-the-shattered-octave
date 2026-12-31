// test/scenes229.test.js — Phase 229: what Kaelen and Lyra are doing in the story's scenes (js/scenes229.js). Scene by scene: the move, its
// time, the clothes, the way they look; that no scene's own state is touched; that it all lets go afterwards; and the guest's share.
//   PREVIEW_URL=http://127.0.0.1:3974 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright tools/dev/one-browser.sh timeout 400 node test/scenes229.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const ROOT = path.join(__dirname, '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, n = 0; const check = (c, l) => { n++; if (c) console.log('PASS ' + l); else { fails++; console.log('FAIL ' + l); } };

// ---- without a browser: the lines are the book's, and nothing is thrown by chance
{
  const S = src('js/scenes229.js'), B = src('story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md').split('\n');
  const flat = S.replace(/\n\s*\/\/ ?/g, ' '), norm = (t) => t.replace(/[*\\]/g, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').toLowerCase(), bad = [];
  let q = 0; for (const m of flat.matchAll(/"([^"]{12,260})"[^"()]{0,40}\((?:Book One, )?l\.(\d+)/g)) {
    q++; const at = norm(B.slice(+m[2] - 3, +m[2] + 2).join(' ')); if (!norm(m[1]).split(/\s*\.\.\.\s*/).every((p) => at.includes(p.replace(/[.,]$/, '')))) bad.push(m[2] + ': ' + m[1].slice(0, 60));
  }
  check(q >= 25 && !bad.length, 'every line quoted from Book One is there, in those words (' + q + ' of them' + (bad.length ? '; not: ' + bad.join(' | ') : '') + ')');
  check(!/Math\.random|Date\.now|performance\.now/.test(S), 'no random number and no wall clock in it');
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }), errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /scenes229|people229/.test(m.text())) errors.push(m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3974') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'));
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Scene Tester'); await page.locator('#c-next').click();
    await page.locator('.classlist button').first().click(); await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      const BASE = JSON.parse(JSON.stringify(G.flags));
      window.T = {
        fresh(o) { for (const k of Object.keys(G.flags)) delete G.flags[k]; Object.assign(G.flags, JSON.parse(JSON.stringify(BASE)), o || {}); G.day = 1; G.tod = 0.4; G.party = null; G.escapeTimer = 0; G.ledger = []; T.shut(); G.maps = buildAllMaps(); },
        shut() { try { hide('#event'); } catch (e) { /* none */ } try { closeModal(); } catch (e) { /* none */ } G.state = 'play'; G.keys = {}; },
        go(id, x, y, dir) { G.state = 'play'; loadMap(id, x == null ? undefined : { x, y, dir: dir || 0 }); },
        step(k, dt) { for (let i = 0; i < k; i++) { T.shut(); G.player.hp = G.player.hpMax; update(dt || 0.05); } },
        // a card is open: only the picture's clock runs
        idle(k) { const st = G.state; for (let i = 0; i < k; i++) { SCENES229.tick(0.05); if (st !== 'play') PEOPLE229.tick(0.05); } G.state = st; },
        at(x, y) { Engine.cam.x = x; Engine.cam.y = y; },
        find(k, v) { return G.map.entities.find((e) => e && e[k] === v) || null; },
        npc(id) { return G.map.entities.find((e) => e && e.kind === 'npc' && e.id === id && !e.companion && !e.hidden) || null; },
        a(e) { return SCENES229.about(e) || {}; },
        until(f, max, dt) { let i = 0; while (i++ < (max || 600)) { if (f()) return true; T.step(1, dt); } return !!f(); },
        // which acts come of it in so many seconds
        acts(e, secs) { const out = []; let last = ''; for (let i = 0; i < secs / 0.05; i++) { T.step(1); const m = T.a(e).mv || ''; if (m && m !== last) out.push(m); last = m; } return out; },
      };
    });
    const ev = (f, a) => page.evaluate(f, a);
    check(await ev(() => !!PEOPLE229 && !!SCENES229), 'the engine and the scenes are there');

    // ---- the names: whatever is asked for is a move of the list, or written down as wanted
    const names = await ev(() => ({ acts: SCENES229.ACTS, keeps: SCENES229.KEEPS }));
    const LIST = 'stand walk run through above back knee drink strike between look hurt hum sit string kneel write turf lock down sing cost whistle point breathe ground slate show wipe drop door hush'.split(' '), WANT = 'seat stool belt heart wall wrist hand tear work mouth carry temple needle'.split(' ');
    const S = src('js/scenes229.js'), asked = new Set([...S.matchAll(/(?:keep: |\[0\.2, )(?:there \? |has\(e, '\w+'\) \? )?'([a-z]+)'/gi)].map((m) => m[1]).concat([...S.matchAll(/\[[\d.]+, '([a-z]+)'/gi)].map((m) => m[1])));
    check([...asked].every((m) => LIST.includes(m) || WANT.includes(m)), 'every move asked for is in the list, or written down as wanted (' + [...asked].join(' ') + ')');
    check([...asked].every((m) => names.acts.includes(m) || names.keeps.includes(m)), 'and the guest can be told of every one');

    // ---- behind a card: the moves go on, once
    check(await ev(() => { T.fresh({}); showEvent('x', 'y', [{ t: 'z' }]); const c0 = PEOPLE229.clock(); ANIM.dt = 0; animFrame(0.05, true); const c1 = PEOPLE229.clock(), d = ANIM.dt; T.shut(); return c1 > c0 && Math.abs(c1 - c0 - d) < 1e-9; }), 'behind an open card their clock goes on, once a frame');

    // ---- the Greening
    let r = await ev(() => {
      const out = {}, f0 = { lyra_met: true, kaelen_met: true, gate_open: true, coil_done: true, rite_started: true, bore_seated: true, bore_broken: true, greening: true, r43: 7 };
      T.fresh(f0); G.maps.oakhaven = buildOakhaven(true); G.escapeTimer = 300; Object.assign(G.flags, { g44: 1, g44_l: 10 }); T.go('oakhaven', 23.5, 12); T.step(3);
      const ly = () => T.find('_g44', 'lyra'), ka = () => T.find('_g44', 'kaelen');
      out.lanes = T.a(ly()).k === 'lanes' && !T.a(ly()).keep && PEOPLE229.dress(ly()) === 'shift' && PEOPLE229.dress(ka()) === 'bare';
      T.at(23.5, 30); T.step(16); out.waits = T.a(ly()).k === 'waits' && T.a(ly()).mv === 'cost' && Math.abs(T.a(ly()).face - Math.PI / 2) < 0.3;
      T.at(ly().x, ly().y - 1.5); T.step(3); out.goesOn = T.a(ly()).k === 'lanes' && T.a(ly()).face == null;
      G.flags.g44_l = 46.5; T.at(23.5, 50); T.step(3); T.at(ly().x + 1, ly().y + 0.6);
      const acts = []; let last = '', walked = ly().y; for (let i = 0; i < 380; i++) { T.at(ly().x + 1, ly().y + 0.6); T.step(1); const m = T.a(ly()).mv; if (m && m !== last) acts.push(+(GREEN44.stage() + '')); last = m; }
      out.corridor = GREEN44.stage() === 2 && T.a(ly()).k === 'corridor' && T.a(ly()).keep === 'sing' && acts.length === 2 && walked - ly().y > 10;
      return out;
    });
    check(r.lanes, 'the lanes: they walk, she in the shift of the Rite, he with his arm bare');
    check(r.waits && r.goesOn, 'you hang back: she stops, looks round for you with her hand to her mouth; you come up and she goes on');
    check(r.corridor, 'the corridor: she sings all the way, and every third line it costs her (two in nineteen seconds)');
    r = await ev(() => {
      const out = {}; Object.assign(G.flags, { g44: 5, g44_gate: 1 }); G.maps.oakhaven = buildOakhaven(true); T.go('oakhaven', 23.5, 6.5); T.step(3);
      const ly = T.find('_g44', 'lyra'), ka = T.find('_g44', 'kaelen'), y0 = ly.yOff || 0;
      out.hears = T.a(ly).k === 'hears'; out.belt = T.a(ka).keep === 'belt' && Math.abs(T.a(ka).face - Math.atan2(ly.y - ka.y, ly.x - ka.x)) < 1e-6;
      showEvent(GREEN44.TX.dontTitle, GREEN44.TX.dont, [{ t: 'x' }]); T.idle(4); out.scream = T.a(ly).k === 'scream' && T.a(ly).keep === 'sing' && ly.yOff < y0; T.shut();
      G.flags.g44_gate = 2; T.step(1); out.again = T.a(ly).k === 'again'; G.flags.g44_gate = 3; T.step(2); out.spent = T.a(ly).k === 'spent' && T.a(ly).mv === 'cost';
      G.flags.g44 = 6; T.step(1); out.free = (ly.yOff || 0) === y0;
      // Orla's tree
      T.fresh({ rite_started: true, greening: true, bore_broken: true, g44: 4, g44_o: 16 }); G.escapeTimer = 300; T.go('orla_house'); T.shut(); T.step(2);
      const l2 = T.find('_g44', 'lyra'); out.sheaf = !!l2 && T.a(l2).k === 'sheaf' && T.a(l2).keep === 'sing'; G.flags.g44_orla = 'one'; T.step(1); out.bark = T.a(l2).keep === 'kneel' && T.a(T.find('_g44', 'kaelen')).mv === 'through';
      return out;
    });
    check(r.hears && r.belt, 'the North Gate: she hears it, and he is turned to her, his hand on her belt');
    check(r.scream && r.again && r.spent && r.free, 'the scream is while its card is open and after, up on the block; then her hand goes to her jaw; and it all lets go');
    check(r.sheaf && r.bark, 'at Orla\'s tree she sings every line, and then she is down with her head to the bark, and he meets the first of them at the door');

    // ---- the camp, the Grove, her house, the clearing: loops
    r = await ev(() => {
      const out = {}; T.fresh({ part3: true, part4: true, escaped: true, lyra_dw_met: true }); T.go('deepwoods', 27.5, 46); T.step(4);
      const ly = T.npc('lyra_dw'), ka = T.npc('kaelen_dw'); out.sit = /^(sit|seat)$/.test(T.a(ly).keep) && T.a(ka).keep === 'sit' && PEOPLE229.dress(ly) === 'coat' && Math.cos(T.a(ka).face - Math.atan2(ly.y - ka.y, ly.x - ka.x)) < -0.5;
      T.at(ka.x + 6, ka.y); out.far = T.acts(ka, 20).join(); T.at(ka.x + 1.2, ka.y); T.step(2); out.near = T.acts(ka, 20).join();
      T.at(ka.x + 6, ka.y); T.until(() => T.a(ka).mv === 'string', 500); T.at(ka.x + 1, ka.y); T.step(1); out.stops = T.a(ka).mv === '';
      out.slate = T.acts(ly, 16.5).join(); talk(ly); T.idle(4); out.writes = T.a(ly).k === 'writes' && T.a(ly).mv === 'slate'; const w0 = G.state; T.shut(); out.w0 = w0;
      G.flags.herald_come = true; T.at(ka.x + 1.2, ka.y); T.step(2); out.dawn = T.a(ka).k === 'dawn' && T.acts(ka, 12).includes('string');
      return out;
    });
    check(r.sit, 'the camp: she sits with the slate, he sits turned from her; she in Vane\'s coat');
    check(r.far === 'string' && r.near === '' && r.stops, 'he measures the glass with his string only while nobody is by, and stops when he is seen');
    check(/slate,wipe/.test(r.slate), 'she writes and wipes the slate, now and then (' + r.slate + ')');
    check(r.writes, 'you speak to her with no voice in her: she writes'); check(r.dawn, 'on the last morning he does not hide the string');
    r = await ev(() => {
      const out = {}; T.fresh({ part3: true, escaped: true }); T.go('whispergrove', 24.5, 44.5); T.step(3);
      const ly = T.npc('lyra_wg'), ka = T.npc('kaelen_wg'); out.map = !!ly && !!ka; if (!out.map) return out;
      T.at(ka.x + 6, ka.y + 2); out.hums = T.acts(ka, 19).join(); T.at(ka.x + 1.5, ka.y); T.step(2); out.not = T.acts(ka, 19).join(); out.slate = T.acts(ly, 17.5).join();
      T.fresh({}); T.go('lyra_house'); T.step(2); const h = T.npc('lyra'); out.house = T.acts(h, 15.5).join(); out.shawl = PEOPLE229.dress(h) === 'shawl';
      T.go('clearing', 16.5, 17.5); T.step(2); const k = T.npc('kaelen'), c = T.find('_p76', 'clamp3'); let far = 0; out.turf = []; for (let i = 0; i < 540; i++) { T.step(1); const d = Math.hypot(k.x - 13.5, k.y - 16.5); far = Math.max(far, d); if (T.a(k).mv === 'turf' && !out.turf.length) out.turf.push(+Math.hypot(k.x - c.x, k.y - c.y).toFixed(2)); }
      out.home = far > 0.5 && far < 1.4 && Math.hypot(k.x - 13.5, k.y - 16.5) < 0.01; out.bare = PEOPLE229.dress(k) === 'bare';
      T.until(() => T.a(k).mv === 'turf', 800); T.at(k.x + 1.5, k.y); const x0 = k.x, y0 = k.y; T.step(60); out.waits = !T.a(k).mv && k.x === x0 && k.y === y0; T.at(k.x + 6, k.y); T.step(300); out.waits = out.waits && Math.hypot(k.x - 13.5, k.y - 16.5) < 0.01; return out;
    });
    check(r.map && r.hums === 'hum' && r.not === '' && /slate,wipe/.test(r.slate), 'Whisper-Grove: he hums for his ribs only when he thinks no one is listening; she writes');
    check(r.house === 'hum' && r.shawl, 'her house: something in her hands, and the Narrow under it; her mother\'s shawl');
    check(r.turf.length && r.turf[0] < 0.9 && r.home && r.bare, 'the clearing: he goes the two steps to the fourth clamp and packs it with turf, his arm bare, and comes back to his place');
    check(r.waits, 'you come up to him at it: he is on his feet and does not walk off; leave him, and he goes back to his place');

    // ---- the ship
    r = await ev(() => {
      const out = {}, base = { rite_started: true, greening: true, escaped: true, g44: 6, r45: 7 };
      T.fresh(Object.assign({}, base, { p50: 1 })); T.go(ASH50.DECK); T.step(2); const ly = () => T.find('_p50', 'lyra'), ka = () => T.find('_p50', 'kaelen');
      out.stern = T.a(ly()).keep === 'sit' && T.a(ly()).face === Math.PI && PEOPLE229.dress(ly()) === 'coat';
      showEvent('x', ASH50.TX.lyra2, [{ t: 'x' }]); T.idle(3); const w = T.a(ly()).mv; T.idle(50); out.slate = w === 'slate' && T.a(ly()).mv === 'show' && Math.abs(T.a(ly()).face) < 0.5; T.shut(); G.flags.p50_do = 3; T.step(1); out.wipe = T.a(ly()).mv === 'wipe';
      ASH50.fourthHour(); T.idle(2); const h = T.find('_p50', 'hob'); out.hob = !!h && T.a(ly()).keep === 'kneel' && T.a(ka()).keep === 'kneel' && Math.hypot(ly().x - h.x, ly().y - h.y) < 1.2; T.shut();
      G.flags.p50 = 5; T.go(ASH50.DECK, ASH50.OX + 2.6, ASH50.OY + 4, Math.PI); T.step(1); out.rail = !T.a(ly()).keep && T.a(ly()).k === 'rail' && Math.hypot(ka().x - ly().x, ka().y - ly().y) < 1.1;
      T.go(ASH50.HOLD); T.step(1); out.beam = T.acts(ka(), 5).join() === 'write'; G.flags.p50 = 1; G.flags.p50_do = 16; T.go(ASH50.HOLD); T.step(1); out.crate = T.a(ka()).keep === 'sit';
      // the rope
      T.fresh({ rite_started: true, greening: true, g44: 5, r45: 4, r45_way: 'deck', r45_kaelen: true, r45_count: 21 }); T.go(ROPE45.DECK, ROPE45.AT.you[0], ROPE45.AT.you[1]); T.step(1);
      const l3 = T.find('_r45', 'lyra'); const m0 = T.a(l3).mv; T.step(40); out.coat = m0 === 'down' && T.a(l3).keep === 'sit' && !T.a(l3).mv && PEOPLE229.dress(l3) === 'shift';
      G.flags.r45 = 3; T.go(ROPE45.DECK, ROPE45.AT.you[0], ROPE45.AT.you[1]); T.step(1); const k3 = T.find('_r45', 'kaelen'); out.air = !!k3 && T.a(k3).mv === 'strike';
      G.flags.r45 = 5; ROPE45.R.ct = -1; ROPE45.R.ci = 6; T.step(2); const six = T.a(k3).k; ROPE45.R.ci = 8; T.step(18); const nw = PEOPLE229.now(k3); out.eight = six === 'rail' && T.a(k3).k === 'eight' && !!nw && nw.mv === 'temple'; ROPE45.R.ci = 0; return out;
    });
    check(r.stern && r.slate && r.wipe, 'the night deck: sat at the stern to the dark; the slate, written and turned round to him; wiped'); check(r.hob, 'the fourth hour: both on their knees by Hob Wendle');
    check(r.rail, 'at first light she stands at the rail, and he beside her'); check(r.beam && r.crate, 'the hold: he sits against the crate; at night he writes on the beam');
    check(r.coat && r.air, 'the rope: she comes over the rail like a dropped coat, and is sat on the boards; he takes the jitter out of the air');

    check(r.eight, 'at eight, with his father looking up, his good hand goes up to the side of his own head, and stays there');

    // ---- the Rite, and the sixty seconds
    r = await ev(() => {
      const out = {}; T.fresh({ lyra_met: true, kaelen_met: true, coil_done: true, rite_ready: true, church_come: true, gate_open: true }); RITE43.begin(); T.shut(); T.step(2);
      const ly = () => T.find('_r43', 'lyra'), ka = () => T.find('_r43', 'kaelen'); out.road = PEOPLE229.dress(ly()) === 'shift' && !T.a(ly()).keep;
      const rv = G.maps.rootvault, cs = rv.casingRoom, room = () => { T.go('rootvault', cs.cx + 0.5, cs.cy + 1.9, -Math.PI / 2); T.shut(); };
      G.flags.r43 = 3; const boots = BOOTS125.enter; BOOTS125.enter = () => false; room(); T.step(1); out.needle = T.a(ly()).keep === 'seat' && T.a(ka()).keep === 'needle' && PEOPLE229.dress(ka()) === 'sleeve';
      G.flags.r43 = 6; RITE43.R.count = 60; RITE43.R.lastSaid = 99; room(); const V = RITE43.V, seen = []; let blocked = 0, fifth = null, rang = 0, arm = 0;
      for (let i = 0; i < 1100 && G.flags.r43 === 6; i++) { const was = G.flags.r43_taken | 0; T.step(1); if (G.map.isBlocked(ly().x | 0, ly().y | 0)) blocked++; const now = G.flags.r43_taken | 0; if (RITE43.R.count < 26 && !fifth) { const m = T.find('_r43', 'pump7'); fifth = [+Math.hypot(ly().x - m.x, ly().y - m.y).toFixed(2), T.a(ly()).keep]; } if (RITE43.R.count < 20 && !rang) rang = Math.hypot(ka().x - V.cage[0] + 0.75, ka().y - V.cage[1] + 0.1) + 0.01; if (RITE43.R.count < 10 && !arm && T.a(ka()).keep === 'belt') arm = +Math.hypot(ka().x - ly().x, ka().y - ly().y).toFixed(2); if (now > was) { const m = T.find('_r43', 'pump' + (7 + now)); seen.push([+Math.hypot(ly().x - m.x, ly().y - m.y).toFixed(2), T.a(ly()).keep]); } }
      out.seen = JSON.stringify(seen); out.pumps = seen.length === 4 && seen.every((s) => s[0] < 0.75 && s[1] === 'wrist') && !blocked; out.bare = PEOPLE229.dress(ka()) === 'bare';
      const p7 = T.find('_r43', 'pump7'); out.fifth = !!fifth && fifth[1] === 'wrist' && fifth[0] < 0.75 && !!rang && rang < 0.3 && !!arm && arm < 1.2; out.fd = JSON.stringify([fifth, rang, arm]); BOOTS125.enter = boots; return out;
    });
    check(r.road && r.needle, 'the road: in white wool; the needle: she on the stool, he on his knees before her, his sleeve laced');
    check(r.pumps && r.bare, 'the sixty seconds: she is at each of the four with his wrist in her hand as he is taken, and never in a wall (' + r.seen + ')');

    check(r.fifth, 'the fifth is the man with the wedding ring: she has him by the wrist as the cage goes up without him; Kaelen rings for the next, and then has her by the arm (' + r.fd + ')');

    // ---- the Boar
    r = await ev(() => {
      const out = {}; T.fresh({ lyra_met: true, kaelen_met: true }); G.day = BOAR48.DAY; G.tod = 19.4 / 24; T.go('tavern', 8.5, 9.4); T.step(2); G.tod = 19.4 / 24;
      const ly = () => T.find('_p48', 'lyra'), ka = () => T.find('_p48', 'kaelen'); const FK = PEOPLE229.FIG.kaelen.MOVES, had = FK.seat; delete FK.seat; T.step(1); const up = !T.a(ka()).keep && !G.map.entities.some((e) => e._s229 === 'under'); FK.seat = had || FK.sit; T.step(1); const un = T.find('_s229', 'under'); out.stool = up && T.a(ka()).keep === 'seat' && !!un && !un.solid && un.transient && Math.hypot(un.x - ka().x, un.y - ka().y) < 0.1; if (!had) delete FK.seat; T.step(1); out.none = had || !T.find('_s229', 'under'); out.before = T.a(ly()).keep === 'stool' && PEOPLE229.dress(ka()) === 'sleeve';
      G.tod = 20.01 / 24; T.step(1); const flags = () => JSON.stringify([G.flags, G.journal.length, G.player.hp, G.noise]); BOAR48.way('kids'); T.shut(); T.step(1); let same = true; const own = () => { const a = flags(), t = SCENES229.tick; t(0.01); same = same && flags() === a; }; out.own = ly().y < 2 && ly().hidden && !!SCENES229.standIn();
      T.until(() => { own(); return BOAR48.R.ci >= 5; }, 400); const s = SCENES229.standIn(), d = T.find('_p48', 'davin'); T.step(1); out.five = !!s && T.a(s).keep === 'heart' && Math.hypot(s.x - d.x, s.y - d.y) < 1.1 && !T.a(ka()).keep; out.flags = same;
      T.until(() => BOAR48.R.step >= 2 && BOAR48.stage() === 3, 500); T.step(1); out.bares = PEOPLE229.dress(ka()) === 'bare' && T.a(ka()).mv === 'tear' && T.a(SCENES229.standIn()).k === 'pulled';
      let u = -1, blocked = 0; T.until(() => { const x = SCENES229.standIn(); if (x && G.map.isBlocked(x.x | 0, x.y | 0)) blocked++; const nw = PEOPLE229.now(ka()); if (nw && nw.mv === 'through') u = nw.u; return BOAR48.R.step >= 3; }, 200); out.u = u; out.lands = Math.abs(u - FIGS229A.MARKS.through) < 0.12;
      T.until(() => BOAR48.stage() === 4, 200); const st0 = G.state; T.idle(20); T.shut(); T.step(12); out.bar = !SCENES229.standIn() && !ly().hidden && T.a(ly()).keep === 'hush' && !blocked; out.blocked = blocked;
      BOAR48.drew('vane'); T.idle(2); out.above = T.a(ka()).mv === 'above'; T.idle(24); out.look = T.a(ka()).mv === 'look'; out.st0 = st0; T.shut(); return out;
    });
    check(r.before, 'the Boar: she stands at his shoulder, her hand on his stool; the sleeve is laced');
    check(r.stool && r.none, 'he sits when his figure can, and then there is a stool under him; till then he is on his feet, and there is none');
    check(r.own && r.five && r.flags, 'at five her hand is on Davin Hale\'s heart, whatever the scene has behind the bar already; nothing of the game\'s is touched' + (r.own && r.five && r.flags ? '' : ' ' + JSON.stringify([r.own, r.five, r.flags])));
    check(r.bares && r.lands, 'the sleeve torn off at its line, and his fist through the hound as the scene takes it (' + (r.u || 0).toFixed(2) + ' of the blow)');
    check(r.bar && r.above && r.look, 'she is behind the bar, the quietest thing in the room; his fist comes down; he looks at the arm');
    // left in the middle of it: she is not left hidden
    check(await ev(() => { T.fresh({ lyra_met: true, kaelen_met: true }); G.day = BOAR48.DAY; G.tod = 20.01 / 24; T.go('tavern', 8.5, 9.4); T.step(1); BOAR48.way('door'); T.shut(); T.step(20); T.go('oakhaven'); T.step(2); T.go('tavern', 8.5, 9.4); T.step(2); const L = G.map.entities.filter((e) => e && !e.hidden && PEOPLE229.is(e) === 'lyra'); return L.length === 1; }), 'go out and come in again in the middle of the count: there is one of her');
    check(await ev(() => { const sn = snapshotGame(); restoreGame(sn); G.state = 'play'; T.step(2); return G.map.entities.filter((e) => e && !e.hidden && PEOPLE229.is(e) === 'lyra').length === 1 && G.map.entities.filter((e) => e && e._s229 === 'lyra').length === 1; }), 'and a save loaded in the middle of the count: one of her still');

    // ---- the meadow, the Hollow, the warrant, the stone, the herald, the choir and the ring
    r = await ev(() => {
      const out = {}; T.fresh({ lyra_met: true, p49: 3 }); T.go(MEADOW49.MAP); T.step(1); const ly = () => T.find('_p49', 'lyra');
      MEADOW49.R.holding = true; T.idle(8); out.whistle = T.a(ly()).mv === 'whistle'; MEADOW49.R.holding = false; showEvent('x', MEADOW49.TX.sing, [{ t: 'x' }]); T.idle(1); out.sings = T.a(ly()).keep === 'sing'; T.shut();
      G.flags.p49 = 4; MEADOW49.R.said = {}; MEADOW49.R.t = 0; T.at(4, 11); T.step(2); out.still = T.a(ly()).keep === 'sing'; T.until(() => MEADOW49.R.said.caught, 400); T.step(2); out.has = T.a(ly()).keep === 'hush';
      T.fresh({ lyra_met: true, p67: 2 }); T.go('p30_hollow'); GRAFT67.restage(); T.shut(); T.idle(1); const g = () => T.find('_g67', 'lyra'), up = !T.a(g()).keep; showEvent('x', GRAFT67.TX.hob2, [{ t: 'x' }]); T.idle(1); out.hob = up && T.a(g()).keep === 'kneel'; T.shut();
      T.fresh({ lyra_met: true, p55: 1 }); G.day = 5; G.tod = 6.2 / 24; T.go('oakhaven', 23.5, 24); CHURCH55.go(); CHURCH55.warrant(); T.shut(); T.idle(1); const c = T.find('_p55', 'lyra'); out.straight = !!c && T.a(c).k === 'straight' && !T.a(c).keep && !T.a(c).mv;
      G.flags.p55 = 2; CHURCH55.stageWell(G.map); T.idle(1); const k = T.find('_p55', 'kaelen'); out.corner = !!k && PEOPLE229.dress(k) === 'sleeve' && T.a(k).keep === 'wall';
      T.fresh({ lyra_met: true }); G.day = LYRA51.NIGHT41; for (let h = 0; h < 24; h += 0.5) { G.tod = h / 24; if (LYRA51.deadHour(LYRA51.NIGHT41)) break; } T.go('oakhaven', 40, 40); LYRA51.stage0(G.map); T.idle(1); const s = T.find('_p51', 'lyra'); out.stone = !!s && T.a(s).keep === 'sit';
      return out;
    });
    check(r.whistle && r.sings && r.still && r.has, 'the meadow: she whistles with you, sings, and has the boy against her');
    check(r.hob, 'the Hollow: she kneels to Hob Wendle'); check(r.straight && r.corner, 'the warrant: she stands very straight and nothing moves; he at the well-house, his sleeve laced'); check(r.stone, 'the forty-first night: she sits on the stone with her knees drawn up');
    r = await ev(() => {
      const out = {}, f = { part3: true, part4: true, escaped: true, coda_done: true, lyra_voice: true, herald_come: true, sable_with: true };
      T.fresh(Object.assign({}, f, { h66: 3 })); T.go('deepwoods', 34, 44); T.shut(); const ly = () => T.find('_h66', 'lyra'), ka = () => T.find('_h66', 'kaelen');
      showEvent('x', HERALD66.TX.t1a, [{ t: 'x' }]); T.idle(32); out.point = T.a(ly()).mv === 'point'; T.shut();
      G.flags.h66 = 8; HERALD66.stageMap(G.map); T.step(2); const a = ly(), b = ka(); out.hand = T.a(a).keep === 'hand' && T.a(b).keep === 'hand' && a.y < b.y && Math.hypot(a.x - b.x, a.y - b.y) < 0.5 && T.a(a).face === 0 && T.a(b).face === 0 && !G.map.isBlocked(a.x | 0, a.y | 0);
      G.flags.h66 = 10; HERALD66.finish(); T.fresh({ part3: true, part4: true, escaped: true, lyra_voice: true, coda_go: true, coda_fight: true, tombs_rung: true }); T.go('mausoleum', 19.5, 11); T.shut(); T.step(1);
      const c = G.map.entities.find((e) => e && e.id === 'lyra_dw' && !e.hidden); G.flags.coda_fight = true; SCENES229.tick(0.05); out.office = !!c && T.a(c).keep === 'sing'; G.flags.coda_broke = 1; SCENES229.tick(0.05); SCENES229.tick(0.05); out.broke = !!c && T.a(c).mv === 'cost';
      T.fresh({ part3: true, part4: true, escaped: true, lyra_voice: true, ring_set: true, ring_go: true, coda_go: true, ring_fight: true, ring_t: 40 }); T.go('deepwoods', RING.cx, RING.cy); G.flags.ring_fight = true; G.flags.ring_t = 40; const q = G.map.entities.find((e) => e && e.ringLyra); q.hidden = false; SCENES229.tick(0.3); out.ring = T.a(q).keep === 'sing'; G.flags.ring_t = 35; SCENES229.tick(0.3); SCENES229.tick(0.05); out.opened = T.a(q).mv === 'cost'; G.flags.ring_fight = false; G.flags.coda_done = true; SCENES229.tick(0.3); out.moss = T.a(q).keep === 'sit';
      return out;
    });
    check(r.point && r.hand, 'the herald: she points back at the ship; by the bow she is at his left, hand in the glass one, looking east');
    check(r.office && r.broke, 'the choir: she sings the office; it reaches her, and she breaks off'); check(r.ring && r.opened && r.moss, 'the ring: she sings, her throat opens, and after it she sits down');

    // ---- it lets go, it writes nothing that a save would keep, and the guest is told
    r = await ev(() => {
      const out = {}; T.fresh({ part3: true, part4: true, escaped: true }); T.go('deepwoods', 27.5, 46); T.step(110); const snap = JSON.stringify(snapshotGame()); out.save = !/s229|scenes229/.test(snap);
      const ly = T.npc('lyra_dw'), ka = T.npc('kaelen_dw'), d = SCENES229.told(); out.told = Array.isArray(d) && d.length === 16 && d.every(Number.isInteger) && JSON.stringify(d).length < 120;
      const R = SCENES229.RULES['npc:lyra_dw']; SCENES229.RULES['npc:lyra_dw'] = () => null; T.step(1); out.free = PEOPLE229.kept(ly) === '' && !SCENES229.about(ly); SCENES229.RULES['npc:lyra_dw'] = R; T.step(1);
      // the guest's copies are plain sprites at those places
      const own = SYNC19.isGuest; SYNC19.isGuest = () => true; T.go('deepwoods', 27.5, 46); const g = G.map.entities; for (const e of g) if (e && (e.id === 'lyra_dw' || e.id === 'kaelen_dw')) { PEOPLE229.keep(e, null); e.hidden = true; }
      const m1 = { kind: 'deco', sprite: 'lyra', x: ly.x + 0.03, y: ly.y, transient: true }, m2 = { kind: 'deco', sprite: 'kaelen', x: ka.x, y: ka.y, transient: true }; g.push(m1, m2); const v = d.slice(); for (let i = 0; i < 16; i += 8) if (v[i] === 0) { v[i + 4] = SCENES229.ACTS.indexOf('slate'); v[i + 7] = 40; }
      SCENES229.hear(v); SCENES229.tick(0.05); out.guest = PEOPLE229.kept(m1) === SCENES229.KEEPS[d[(d[0] ? 8 : 0) + 3]] && PEOPLE229.kept(m2) === 'sit' && (PEOPLE229.now(m1) || {}).mv === 'slate' && PEOPLE229.dress(m1) === 'coat';
      SCENES229.hear(['x']); SCENES229.tick(0.05); out.gone = PEOPLE229.kept(m1) === '' && PEOPLE229.now(m1) === null; g.splice(g.indexOf(m1), 1); g.splice(g.indexOf(m2), 1); SYNC19.isGuest = own; return out;
    });
    check(r.save, 'nothing of it is in a save'); check(r.free, 'when a scene has no more to say of one of them, what was kept is let go');
    check(r.told, 'the host says what the two are doing in sixteen small numbers'); check(r.guest && r.gone, 'the guest sees them do it, and rubbish on the wire is nothing');
    check(!errors.length, 'no page errors and no warnings' + (errors.length ? ': ' + errors.slice(0, 4).join(' | ') : ''));
  } catch (e) { console.log('FAIL the suite stopped: ' + (e && e.stack || e)); fails++; } finally { await browser.close(); }
  console.log((n - fails) + ' of ' + n); process.exit(fails ? 1 : 0);
})();
