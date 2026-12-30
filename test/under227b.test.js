// PREVIEW_URL=http://127.0.0.1:3944 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/under227b.test.js [wall] [warm] [sandway]
// Phase 227, under Cinderhold and Sandglass Bazaar: the Nine Hundred's Wall, the Warm Wall and the sand-way, played from the stair to the last line by
// somebody who walks on the keys and uses what is in front of him. (Phase 228) The Wall is played to its end three ways: every tool taken from the hand that
// holds it out; one ghast refused, fought and killed, and his tool picked up; one refused, fought, and the tool taken in the middle of it. No flag is set by hand. (The walking is builder B's, from test/under227a.test.js.)
'use strict';
const assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const PACKS = ['under_cinderhold', 'under_sandglass_bazaar'].map((n) => JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'mods', 'cymatic', n + '.json'), 'utf8')));
const ONLY = process.argv.slice(2), want = (k) => !ONLY.length || ONLY.includes(k);
let passes = 0; const ok = (c, t) => { assert.ok(c, t); passes++; console.log('PASS ' + t); }, same = (a, b, t) => { assert.deepEqual(a, b, t); passes++; console.log('PASS ' + t); };

// every line a player should meet, and which it is
const LINES = new Map(), add = (t, w) => { if (t) LINES.set(t, w); };
for (const P of PACKS) {
  for (const m of P.maps) { for (const e of m.entities) add(e.look, `${m.id} ${e.id || e.sprite} look`); for (const w of m.wallWords || []) add(w.text, `${m.id} wall`); }
  for (const n of P.npcs) add(n.greet, n.id + ' greet');
  for (const q of P.quests) for (const r of q.rules) for (const f of r.then) { const w = `${q.id}.${r.id}`; add(f.text, w); add(f.broken, w + ' broken'); add(f.title, w + ' title'); for (const l of f.lines || []) add(l, w); for (const o of f.options || []) { add(o.text, w + ' answer'); add(o.say, w + ' says'); } }
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } }); page.setDefaultTimeout(380000);
    const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'warning' && /mods|air227|props227/.test(m.text())) errors.push(m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3944') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    const hit = (s) => page.locator(s).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play');
    const inst = await page.evaluate((T) => {
      window.requestAnimationFrame = () => 0;
      const rs = T.map((t) => MODS.install(t));
      window.HEARD = []; const _j = journal; journal = function (c, t) { HEARD.push(t); return _j.apply(this, arguments); }; const _m = msg; msg = function (t) { HEARD.push(String(t)); return _m.apply(this, arguments); }; const _e = showEvent; showEvent = function (a, b, c) { HEARD.push(a, ...String(b).split('<br><br>'), ...c.map((x) => x.t)); return _e.apply(this, arguments); };
      window.B = {
        id: '', DT: 1 / 30, t: 0, words: 0,
        on: (f) => G.flags['mod:' + B.id + ':f_' + f] === true,
        step(n, keys) { for (let i = 0; i < (n || 1); i++) { G.keys = keys || {}; if (G.state !== 'play') B.panel(); G.dead = false; G.player.hp = G.player.hpMax; G.player.fat = G.player.fatMax || 100; const t = G.tod; update(B.DT); G.tod = t; B.t += B.DT; } G.keys = {}; },
        panel() { if (G.state === 'dialogue') { closeModal(); G.state = 'play'; return; } const b = document.querySelectorAll('#event-panel button'); if (G.state === 'event' && b.length) { b[b.length - 1].click(); return; } closeModal(); G.state = 'play'; },
        enter(map, fresh) { if (String(G.mapId).startsWith('mod:')) MODS.leave(); if (fresh) for (const k of Object.keys(G.flags)) if (k.startsWith('mod:' + B.id + ':')) delete G.flags[k]; for (const s of G.player.inv.slice()) if (s.id.startsWith('mod:')) G.take(s.id); G.state = 'play'; G.day = 3; G.tod = 0.4; const r = MODS.enter(B.id, map, { fresh: !!fresh }); B.t = 0; return r; },
        thing: (id) => G.ents.find((e) => e.m227 && e.m227.id === id && !e.hidden && !e.dead), P: (n) => G.ents.find((e) => e.kind === 'npc' && !e.hidden && e.id === 'mod:' + B.id + ':' + n),
        // the way there, over the ground a body can stand on
        way(tx, ty, near) {
          const N = 5, W = G.map.w * N, c = Engine.cam, s = Math.round(c.y * N) * W + Math.round(c.x * N), from = new Map([[s, -1]]), q = [s]; const self = {}; 
          for (let k = 0; k < q.length; k++) { const i = q[k] % W, j = (q[k] - i) / W; if (Math.hypot(i / N - tx, j / N - ty) <= near) { const out = []; for (let n = q[k]; n !== -1; n = from.get(n)) out.unshift([(n % W) / N, Math.floor(n / W) / N]); return out; } for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = (j + b) * W + i + a; if (!from.has(n) && (!solidAt((i + a) / N, (j + b) / N, null) || k === 0)) { from.set(n, q[k]); q.push(n); } } }
          return null;
        },
        walk(tx, ty, near, o) {
          o = o || {}; const T0 = B.t; let P = null, last = 0;
          while (B.t - T0 < (o.max || 150)) {
            const c = Engine.cam; if (Math.hypot(c.x - tx, c.y - ty) <= near + 0.02) return true;
            if (o.each && o.each()) { P = null; continue; }
            if (!P || B.t - last > 1.2) { P = B.way(tx, ty, near); last = B.t; if (!P) { B.step(10); continue; } }
            while (P.length > 1 && Math.hypot(P[0][0] - c.x, P[0][1] - c.y) < 0.16) P.shift();
            const [x, y] = P[0]; c.dir = Math.atan2(y - c.y, x - c.x); B.step(1, o.run ? { w: true, shift: true } : { w: true });
          }
          return false;
        },
        face(e) { const c = Engine.cam; c.dir = Math.atan2(e.y - c.y, e.x - c.x); },
        go(e, o) { return B.walk(e.x, e.y, (e.radius || 0.35) + 0.55, o); },
        use(e) { B.face(e); if (e.kind === 'npc') talk(e); else useDeco(e); },
        act(e) { B.use(e); const n = HEARD.length; B.step(Math.round(4.6 / B.DT)); return HEARD.slice(n); },
        // in talk: what he said since, and the answers there are
        said: () => DLG.log.map((l) => l.t), options: () => [...document.querySelectorAll('[data-choice]')].map((b) => b.textContent),
        pick(t) { const b = [...document.querySelectorAll('[data-choice]')].find((x) => x.textContent === t); if (!b) return false; b.click(); for (const l of DLG.log) HEARD.push(l.t); return true; },
        talk(n) { const e = B.P(n); if (!e) return ['NOBODY ' + n]; const w = B.go(e); B.use(e); const s = B.said(); HEARD.push(...s, ...B.options()); return w ? s : ['CANNOT REACH']; },
        bye() { if (G.state === 'dialogue') document.querySelector('#d-bye').click(); let n = 0; while (G.state === 'event' && n++ < 5) B.panel(); B.step(2); n = 0; while (G.state === 'event' && n++ < 5) B.panel(); },
        clear(id) { const L = G.ents.filter((e) => e.kind === 'enemy' && !e.dead && !e.hidden && (id ? e.m227 && e.m227.id === id : Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y) < 3)); for (const e of L) killEnemy(e); B.step(3); return L.length; },
        inv: (n) => G.player.inv.filter((s) => s.id === 'mod:' + B.id + ':' + n).length, gold: () => G.player.gold,
        voices: () => (AIR227.voices() || []).map((v) => ({ kind: v.kind, hz: v.hz, id: v.ent && v.ent.m227 ? v.ent.m227.id : '', gain: v.gain, level: v.level })),
      };
      // how long it is: the seconds walked and waited, and the words met at two hundred a minute
      window.reading = (from) => Math.round([...new Set(HEARD.slice(from))].join(' ').split(' ').length / 200 * 60);
      window.everything = () => { for (const e of G.ents.slice()) if (e.m227 && e.m227.look && !e.hidden && !e.dead && e.use === 'mod227') { if (!B.go(e, { max: 60 })) HEARD.push('CANNOT REACH ' + e.m227.id + ' ' + e.sprite); B.use(e); B.bye(); } };
      return rs.map((r) => [r.ok, r.errors, r.warnings]);
    }, PACKS.map((p) => JSON.stringify(p)));
    same(inst, [[true, [], []], [true, [], []]], 'both packs install with no error and no warning');

    if (want('wall')) for (const way of ['every tool taken', 'one killed', 'taken in the middle']) {
      const r = await page.evaluate((way) => {
        const o = { bad: [] }; B.id = 'under_cinderhold'; const from = HEARD.length, e0 = B.enter('wall', true); if (!e0.ok) return { why: e0.why }; const g0 = B.gold();
        HEARD.push(wallLabel({ tex: 'p227_niches' }), wallLabel({ tex: 't_p227_basalt' }));
        B.step(2); const ghasts = () => G.ents.filter((e) => SLAG228.kindOf(e) && !e.dead && !e.hidden).length, sat = () => G.ents.filter((e) => e.m228sit).length; o.boots0 = ghasts(); o.voices = AIR227.places().length;
        const dist = (e) => Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y), G_ = (n) => G.ents.find((e) => e.m227 && e.m227.id === 'g' + n), other = way === 'every tool taken' ? 0 : way === 'one killed' ? 1 : 5;
        // whoever holds something out to him on his way, he takes it (all but the one he means to refuse); nobody is walked off from by accident
        let met = 0; const grab = () => { const e = G.ents.find((q) => SLAG228.kindOf(q) && !q.dead && q.m228 && q.m228.k === 'offer' && dist(q) < 2.6 && q.m227.id !== 'g' + (met ? 0 : other)); if (!e) return false; for (let i = 0; i < 60 && dist(e) > 1.4; i++) { B.face(e); B.step(1, { w: true }); } for (let i = 0; i < 30 && !SLAG228.prompt(); i++) { B.face(e); B.step(1); } if (!SLAG228.prompt()) return false; interact(); B.step(4); return true; };
        const walk0 = B.walk; B.walk = (x, y, d, q) => walk0(x, y, d, Object.assign({ each: grab }, q || {}));
        const near = (e, d) => { for (let i = 0; i < 300 && !(dist(e) <= d && los(e.x, e.y, Engine.cam.x, Engine.cam.y)); i++) B.walk(e.x, e.y, d, { max: 1 }); return dist(e) <= d + 0.1; }, offered = (e) => { for (let i = 0; i < 900 && !(e.m228 && e.m228.k === 'offer' && e.m228.t > 0.5); i++) { if (dist(e) > 2) near(e, 1.6); B.step(1); } return !!e.m228 && e.m228.k === 'offer'; };
        const refuse = (e) => { for (let n = 0; n < 2; n++) { if (!offered(e)) o.bad.push('no offer'); const c = Engine.cam, s = G.map.spawn, t0 = B.t; let P = null; for (const [x, y] of [[s.x, s.y + 1], [36, 30], [8, 2], [36, 3], [28, 36], [3, 36]]) { const W = B.way(x, y, 0.8); if (W && W.length > 32 && Math.hypot(W[Math.min(W.length - 1, 34)][0] - e.x, W[Math.min(W.length - 1, 34)][1] - e.y) > 3.6) { P = W[Math.min(W.length - 1, 34)]; break; } } if (!P) { o.bad.push('nowhere to walk off to'); return; } B.walk(P[0], P[1], 0.3, { max: 12 }); B.step(6); if (!n && e.state !== 'idle') o.bad.push('minded once'); } if (e.state !== 'chase') o.bad.push('did not mind: ' + e.state); };
        const fetch_ = (n) => { const e = G_(n); if (B.on('have' + n)) return; if (!near(e, 1.6)) { o.bad.push('cannot come to ' + n); return; }
          if (n === other) { refuse(e); o.sum = [0, SLAG228.st.blows]; const c = Engine.cam, middle = way !== 'one killed'; let t = 0; for (; t < 30 * 90 && !e.dead && e.state === 'chase'; t++) { B.face(e); if (middle && SLAG228.st.blows > o.sum[1] && SLAG228.prompt()) { interact(); break; } if (G.attack.t <= 0 && dist(e) < 1.4 && !middle) attack('chop down'); B.step(1, dist(e) > 1.15 ? { w: true } : {}); } o.sum = [t / 30, SLAG228.st.blows - o.sum[1], !!e.dead, e.state]; met = 1; B.bye(); if (!middle) { const d = G.ents.find((q) => q.kind === 'item' && !q.dead && !q.hidden && q.item === 'mod:' + B.id + ':t' + n); if (!d) { o.bad.push('nothing fell'); return; } B.walk(d.x, d.y, 0.7); B.face(d); pickUp(d); B.bye(); } }
          else { if (B.on('have' + n)) return; const got = offered(e); if (B.on('have' + n)) return; if (!got) o.bad.push('not offered ' + n); B.face(e); const p = SLAG228.prompt(); if (p !== 'E: take it') o.bad.push('no hand to take from ' + n + ' ' + dist(e)); interact(); B.step(30); B.bye(); if (e.state !== 'idle') o.bad.push(n + ' is ' + e.state); } };
        const rail = B.thing('rail'); o.far = B.way(rail.x, rail.y, 0.9).length / 5; B.go(rail); B.use(rail); B.step(40); o.early = B.on('off');
        const s7 = B.thing('seventh'); B.go(s7); B.use(s7); B.bye(); o.earlyGloves = B.on('gloves');
        o.first = B.talk('muty'); o.options = B.options(); for (const t of o.options) B.pick(t); B.bye(); o.second = B.talk('muty'); B.bye();
        { const t = B.thing('tally'); B.go(t); B.use(t); B.bye(); }
        for (const n of [other, 2, 1, 3, 6, 4, 5].filter(Boolean)) { fetch_(n); if (!B.on('have' + n) || B.inv('t' + n) !== 1) o.bad.push('not taken ' + n); }
        const NAME = MODS.get('under_cinderhold').items.map((i) => 'The ' + i.name.toLowerCase() + '.');
        const pickAt = (n, k) => { const h = B.thing('hook' + n); if (!h) { o.bad.push(`no hook${n} for ${k}: ` + Object.keys(G.flags).filter((f) => /hung|have/.test(f)).join() + ' ' + HEARD.slice(-6).join('|')); return; } if (!B.go(h)) o.bad.push('hook' + n); B.face(h); useDeco(h); const b = [...document.querySelectorAll('#event-panel button')], x = b.find((q) => q.textContent === (k ? NAME[k - 1] : 'Nothing yet.')); o.count = Math.max(o.count || 0, b.length); if (!x) o.bad.push('no answer ' + n + ' ' + k + ' of ' + b.map((q) => q.textContent).join('|')); else x.click(); B.bye(); };
        G.state = 'play'; { const h = B.thing('hook1'); B.go(h); B.face(h); useDeco(h); } o.panel = [...document.querySelectorAll('#event-panel button')].map((b) => b.textContent); B.bye();
        pickAt(1, 0); pickAt(1, 3); o.wrong = [B.on('hung1'), B.inv('t3')]; { const h = B.thing('hook1'); B.go(h); B.face(h); useDeco(h); const y = [...document.querySelectorAll('#event-panel button')].find((q) => q.textContent === NAME[4]); y.click(); o.clue = document.querySelector('#event-panel p').textContent; B.bye(); }
        for (const n of [1, 2, 3, 4, 5]) { pickAt(n, n); if (!B.on('hung' + n) || B.inv('t' + n)) o.bad.push('not hung ' + n); if (n === 1) { o.some = B.talk('muty'); B.bye(); B.step(60); o.boots1 = [ghasts(), sat()]; } }
        { const r = B.thing('rail'); B.go(r); B.use(r); B.step(40); o.five = B.on('off'); } pickAt(6, 6); { const m = B.thing('mothers') || B.P('muty'); B.go(B.P('muty')); B.step(60); o.all = [ghasts(), sat()]; } o.six = HEARD.some((h) => h.startsWith('Six up.'));
        { const r = B.thing('rail'); B.go(r); B.use(r); B.step(60); const c = Engine.cam; c.dir += Math.PI; B.step(20, { w: true }); o.broke = B.on('off'); B.go(r); const f0 = AIR227.S.falls; B.use(r); for (let i = 0; i < 540 && !B.on('off'); i++) B.step(1); o.off = B.on('off'); o.falls = AIR227.S.falls - f0; B.bye(); }
        o.boots2 = ghasts() + sat(); { const t = B.thing('tallyx'); if (t) { B.go(t); const n = HEARD.length; B.use(t); B.bye(); o.off2 = [HEARD.slice(n).join(' '), t.sprite, !B.thing('tally')]; } } o.stopped = B.talk('muty'); B.bye();
        { const s = B.thing('seventh'); B.go(s); useDeco(s); const x = [...document.querySelectorAll('#event-panel button')]; const l = x.find((q) => q.textContent === 'Leave them.'); if (l) l.click(); B.bye(); o.left = B.on('gloves'); B.go(s); useDeco(s); const y = [...document.querySelectorAll('#event-panel button')].find((q) => q.textContent === 'Yes.'); if (y) y.click(); B.bye(); o.gloves = B.inv('gloves'); }
        o.brought = B.talk('muty'); o.give = B.options(); B.pick('Give him the gloves.'); o.end = B.said().slice(); HEARD.push(...o.end); B.bye(); o.paid = B.gold() - g0; o.time = Math.round(B.t); o.read = reading(from);
        o.after = B.talk('muty_quiet'); o.afterOptions = B.options(); B.bye(); o.again = B.talk('muty_quiet').join(' '); B.bye(); everything(); o.paid2 = B.gold() - g0;
        B.walk = walk0; MODS.leave(); B.enter('wall', false); o.kept = [B.on('m_done'), !!B.thing('hook1x'), !B.thing('hook1'), !!B.thing('railx'), !!B.P('muty_quiet'), !B.P('muty')]; o.cant = HEARD.filter((h) => /^CANNOT/.test(h)); return o;
      }, way);
      const T = `the Wall, ${way}: `; assert.ok(!r.why, r.why); same(r.bad, [], T + 'six tools taken, each hung on its own hook'); ok(r.far > 40, T + `the head of Number-four is ${r.far} cells of walking from the stair`);
      const dead = way === 'one killed' ? 1 : 0; same([r.boots0, r.voices, r.boots1, r.all, r.boots2], [6, 0, [5, 1 - dead], [0, 6 - dead], 0], T + 'six of them on their rounds; one sat at his hook when his tool is hung; all of them when all are; and none when the shift is knocked off');
      if (r.sum) { console.log('     refused and fought: ' + JSON.stringify(r.sum)); same([r.sum[2], r.sum[3]], [!!dead, dead ? r.sum[3] : 'idle'], T + (dead ? 'he goes down' : 'it is over when it is taken')); ok(r.sum[1] >= 1, T + 'the hammer had come down on the way') ; } same(/You were not to know/.test(r.some.join(' ')), !!dead, T + (dead ? 'Muty heard it' : 'Muty has nothing to say of that'));
      same([r.early, r.earlyGloves, r.five, r.broke], [false, false, false, false], T + 'the rail refuses until six are up, and nobody lets go early'); same(r.wrong, [false, 1], T + 'a wrong tool does not stay up, and is still yours'); ok(/back in your hand/.test(r.clue) && /OTTMAR REUTER.*past the mark/.test(r.clue) && /What do you hang here/.test(r.clue), T + 'and the name, the clue and the question are still before you');
      // (sixteen seconds and a step: begun in the last instant before a fall, it takes in a fifth)
      ok(r.off2 && /a stroke now, against every one/.test(r.off2[0]) && r.off2[1] === 'p227_tally2' && r.off2[2], T + 'and the tally has a stroke against every one of them'); ok(r.off && (r.falls === 4 || r.falls === 5), T + `knocked off, in ${r.falls} falls of the Beat`); same([r.left, r.gloves], [false, 1], T + 'the gloves can be left, and taken'); ok(r.panel.length <= 7 && r.panel.length >= 7, T + 'all six and "Nothing yet." can be offered at once');
      ok(r.six, T + 'with six up you are told where a shift is knocked off'); ok(/F-sharp/.test(r.first.join(' ')) && r.options.length === 4, T + 'he talks at once'); ok(/not there\. I thought/.test(r.end.join(' ')) && /knocking off/.test(r.end.join(' ')), T + 'the man who cannot stop talking stops'); same([r.paid, r.paid2], [17, 17], T + 'the crew\'s tin, once');
      same(r.afterOptions, [], T + 'and says nothing more'); same(r.kept, [true, true, true, true, true, true], T + 'and coming back, it is as it was left'); same(r.cant, [], T + 'everything in it can be walked to'); console.log(`     ${r.time} s walked and waited, ${r.read} s of words: ${((r.time + r.read) / 60).toFixed(1)} minutes`);
    }

    if (want('warm')) for (const mine of [true, false]) {
      const r = await page.evaluate((mine) => {
        const o = { bad: [], two: 0 }; B.id = 'under_cinderhold'; const from = HEARD.length, e0 = B.enter('warm', true); if (!e0.ok) return { why: e0.why };
        const places = () => { const n = {}; for (const e of G.ents) if (e.kind === 'npc' && !e.hidden) { const k = e.id.split(':')[2].split('_')[0]; n[k] = (n[k] || 0) + 1; } return n; }, watch = () => { if (Object.values(places()).some((v) => v > 1)) o.two++; }; o.people = Object.keys(places()).sort().join();
        o.foes = G.ents.filter((e) => e.kind === 'enemy').length; o.seated = G.ents.filter((e) => e.kind === 'npc' && !e.hidden && /_l160s/.test(e.sprite)).length;
        { const b = B.talk('berta'); o.before = b.length; B.bye(); B.talk('hannelore'); B.bye(); B.talk('emil'); B.bye(); B.talk('wilhelm'); B.bye(); const s = B.thing('stool'); B.go(s); B.use(s); B.bye(); } o.first = B.talk('frieda'); o.options = B.options(); for (const t of o.options) B.pick(t); B.bye(); o.loaves = B.inv('loaf') || (G.player.inv.find((s) => /:loaf$/.test(s.id)) || {}).n; o.count = G.count('mod:under_cinderhold:loaf'); o.bread = B.talk('frieda').join(' '); B.bye();
        { B.walk(14.5, 29, 0.4); const f = B.P('frieda'), x0 = f.x, y0 = f.y; let far = 0; for (let i = 0; i < 40; i++) { B.step(30); far = Math.max(far, Math.hypot(f.x - x0, f.y - y0)); } o.round = far; }
        o.b = B.talk(mine ? 'berta' : 'wilhelm'); B.bye(); o.h = B.talk(mine ? 'hannelore' : 'jost'); B.bye(); o.e = B.talk('emil'); B.bye();
        o.i = B.talk('ilka'); B.bye(); o.i2 = B.talk(mine ? 'ilka' : 'alma'); B.bye(); o.left = G.count('mod:under_cinderhold:loaf');
        if (!mine) { for (const n of ['alma', 'wilhelm_fed', 'jost']) { B.talk(n); B.bye(); } }
        const b2 = B.talk('frieda'); o.tooSoon = /goes by who speaks up/.test(b2.join(' ')); o.go = b2.join(' '); B.bye(); { B.talk('emil'); o.emilSoon = B.options().length; B.bye(); }
        B.talk('berta'); o.rb = B.options(); B.pick(o.rb[0]); B.bye(); B.talk('hannelore'); B.pick(B.options()[0]); B.bye(); o.told = B.talk('frieda'); B.bye(); watch();
        const lowest = () => { const c = Engine.cam, was = c.bob; let v = was, top = 0; Object.defineProperty(c, 'bob', { configurable: true, enumerable: true, get: () => v, set: (x) => { v = x; top = Math.max(top, x); } }); const pn = performance.now; let t = pn.call(performance); performance.now = () => t; for (let i = 0; i < 2; i++) { t += 400; drawHUD(); } delete performance.now; Object.defineProperty(c, 'bob', { configurable: true, enumerable: true, writable: true, value: v }); return top > 150; };   // js/mods.js lets both hands hang from the head's bob while you hold him
        const view = (h) => {   // from wherever he stands and looks: one place a pace before him, his forearms the picture's, and his own eyes given back
          const c = Engine.cam, own = JSON.stringify(c), R = Engine.render, D = drawHUD, pn = performance.now; let t = pn.call(performance), at = null; performance.now = () => t; drawHUD = () => {}; Engine.render = () => { at = [c.x, c.y, c.dir, c.pitch]; };
          try { for (let i = 0; i < 4; i++) { t += 400; render(); } } finally { Engine.render = R; drawHUD = D; delete performance.now; }
          return [Math.abs(Math.hypot(at[0] - h.x, at[1] - h.y) - 0.96) < 0.01, Math.abs(Math.atan2(Math.sin(at[2] - Math.atan2(h.y - at[1], h.x - at[0])), 1)) < 0.01, at[3] < -30, PROPS227B.bare(), JSON.stringify(c) === own]; };
        const hold = (who, flag) => {
          const h = B.P(who); if (!h || !B.go(h)) { o.bad.push(who); return; } B.use(h); HEARD.push(...B.said()); B.step(3); const at = MODS.acting(); if (!at || at.at !== h) o.bad.push('no act with ' + who + ' ' + G.state); B.step(97); if (!document.getElementById('p227-hands')) o.bad.push('no hands seen ' + who); o.down = lowest(); o.view = [...(o.view || []), ...view(h)]; 
          const c = Engine.cam; c.dir = -Math.PI / 2; B.step(26, { w: true }); if (B.on(flag) || MODS.acting()) o.bad.push(flag + ' though let go'); if (document.getElementById('p227-hands')) o.bad.push('hands still there ' + who); B.go(h); B.use(h); B.step(16 * 30 + 6); if (!B.on(flag)) o.bad.push(flag); };
        { const x = B.thing('beside'); B.go(x); B.use(x); B.bye(); } o.made = PROPS227B.ready(0); hold('emil', 'held1'); o.bare = PROPS227B.bare(); B.bye(); B.talk('emil'); o.ask = B.options(); B.pick(o.ask[0]); B.bye(); watch(); o.moved = [B.on('moved'), !!B.P('ilka_warm'), !!B.P('alma_warm'), !!B.P('emil_cold'), !B.P('emil'), !B.P('ilka')];
        B.talk('frieda'); B.bye(); B.talk('ilka_warm'); B.bye(); B.talk('alma_warm'); B.bye(); B.talk('emil_cold'); B.bye(); { const x = B.thing('rail'); B.go(x); B.use(x); B.bye(); o.railSoon = B.on('rota'); }
        { const x = B.thing('beside2'); B.go(x); B.use(x); B.bye(); } hold('emil_cold', 'held2'); { const p = document.getElementById('p227-hands'); o.closed2 = [p && p.getAttribute('aria-label'), !!B.P('emil_held'), B.P('emil_held') && B.P('emil_held').sprite]; o.down = [o.down, lowest()]; } const said = HEARD.slice(-12); o.card = said.includes('His fingers close.'); B.bye(); watch(); o.rail = B.talk('emil_held').join(' '); B.bye(); o.closed = B.talk('frieda'); B.bye();
        { const x = B.thing('rail'); B.go(x); useDeco(x); const bs = [...document.querySelectorAll('#event-panel button')], y = bs.find((q) => q.textContent === (mine ? 'Write your name.' : 'Leave it.')); o.chalk = bs.map((q) => q.textContent); if (y) y.click(); B.bye(); o.rota = B.on('rota'); } o.time = Math.round(B.t); o.read = reading(from);
        o.last = B.talk('frieda_after'); B.bye(); if (mine) { everything(); HEARD.push(wallLabel({ tex: 't_brass' }), wallLabel({ tex: 't_p227_basalt' }), wallLabel({ tex: 't_stone' })); } o.hurt = G.ents.some((e) => e.kind === 'enemy'); o.cant = HEARD.filter((h) => /^CANNOT/.test(h));
        MODS.leave(); B.enter('warm', false); o.kept = [B.on('held2'), !!B.P('emil_held'), !!B.P('alma_warm'), !!B.P('frieda_after')]; return o;
      }, mine);
      const T = `the Warm Wall, ${mine ? 'your name on the rota' : 'the chalk left'}: `; assert.ok(!r.why, r.why); same(r.bad, [], T + 'both askings and both holdings, and to let go is to begin again'); same([r.foes, r.hurt], [0, false], T + 'nobody can be hurt there');
      same(r.people, 'alma,berta,emil,frieda,hannelore,ilka,jost,wilhelm', T + 'eight people'); same(r.two, 0, T + 'and never one of them in two places'); ok(r.seated === 7, T + `seven sit (${r.seated})`); ok(r.round > 3, T + `Frieda goes between the oven and the table (${r.round.toFixed(1)} cells)`);
      ok(/bread in your arms yet/.test(r.bread) && !/bread in your arms|ask along the wall/.test(r.first.join(' ')) && /ask along the wall/.test(r.go) && !/bread in your arms/.test(r.go) && !/ask along the wall/.test(r.told.join(' ')) && /pipe-rail/.test(r.closed.join(' ')) && /pipe-rail/.test(r.rail), T + 'Frieda says what is still to do, each thing at its time and not before or after; and the chalk is seen from his side'); same([r.count, r.left], [4, 0], T + 'four loaves given out, one to a family'); same([r.before, r.tooSoon, r.emilSoon], [r.before, false, 0], T + 'nobody is asked before the bread and the cold end'); ok(/nobody to ask/.test(r.told.join(' ')), T + 'Frieda says why nobody has asked him');
      same(r.moved, [true, true, true, true, true, true], T + 'Emil has gone to the cold end, and they have the wall'); ok(r.card, T + 'his fingers close'); same([r.closed2, r.down], [['His fingers, closed on yours', true, 'p227_emil_held_l160s0'], [true, true]], T + 'and are seen to, his head up; and your own fists were down'); same([r.railSoon, r.rota], [false, mine], T + 'the rota'); ok(/Put two/.test(r.closed.join(' ')) && /You have carried/.test(r.last.join(' ')), T + 'Frieda, last'); ok(r.made, T + 'both pictures of the hands were made before they were wanted'); ok(r.view.length === 10 && r.view.every(Boolean) && r.bare === false, T + 'from anywhere you begin, you are brought before him, he has two arms, and your own eyes are given back ' + r.view); same(r.kept, [true, true, true, true], T + 'as it was left'); same(r.cant, [], T + 'everything can be walked to');
      console.log(`     ${r.time} s walked and waited, ${r.read} s of words: ${((r.time + r.read) / 60).toFixed(1)} minutes`);
    }

    if (want('sandway')) {
      for (const [k, how] of [['b', 'careful'], ['s', 'never stops']]) {
        const r = await page.evaluate(([k, how]) => {
          const o = { bad: [], over: 0, peak: 0, hounds: 0 }; B.id = 'under_sandglass_bazaar'; const rn = Math.random; let sd = 4242; Math.random = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
          try {
            const from = HEARD.length, e0 = B.enter('sandway', true); if (!e0.ok) return { why: e0.why }; const g0 = B.gold(), bill = B.thing('bill'); o.apart = Math.min(...G.map.entities.filter((e) => e !== bill && e.kind === 'deco' && !e.hidden && !e.nopick && Math.hypot(e.x - bill.x, e.y - bill.y) > 0.05).map((e) => Math.hypot(e.x - bill.x, e.y - bill.y))); o.far = B.way(bill.x, bill.y, 0.9).length / 5; const lees = AIR227.S.sw.lees; o.own = G.ents.filter((e) => e.type === 'hound').length;
            const _s = spawnHound; const n0 = G.ents.filter((e) => e.type === 'hound').length; const seen = new Set(G.ents.filter((e) => e.type === 'hound')), look = () => { for (const e of G.ents) if (e.type === 'hound') { seen.add(e); if (!e.dead && Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y) < 1.6) killEnemy(e); } o.peak = Math.max(o.peak, G.noise); if (G.noise > 7) o.over += B.DT; };
            o.first = B.talk('soraya'); o.options = B.options(); for (const t of o.options) B.pick(t); o.more = B.options(); for (const t of o.more) B.pick(t); B.bye(); B.talk('soraya'); B.bye();
            // a careful walker does as she says: at the low note before a tritone, into the nearest lee, and stays there
            const hide = () => { const s = AIR227.swell(); return how === 'careful' && s && s.chord === 'tritone'; };
            const each = () => { look(); if (!hide()) return false; const c = Engine.cam; if (AIR227.inLee(c.x, c.y)) { while (hide()) { B.step(1); look(); } return true; } let best = null, bd = 1e9; for (const L of lees) for (let y = L[1]; y <= L[3]; y++) for (let x = L[0]; x <= L[2]; x++) { if (G.map.isBlocked(x, y)) continue; const w = B.way(x + 0.5, y + 0.5, 0.45); if (w && w.length < bd) { bd = w.length; best = [x + 0.5, y + 0.5]; } }
              if (!best) return false; let n = 0; while (hide() && !AIR227.inLee(Engine.cam.x, Engine.cam.y) && n++ < 200) { const P = B.way(best[0], best[1], 0.35); if (!P || P.length < 2) break; const q = P[Math.min(2, P.length - 1)]; Engine.cam.dir = Math.atan2(q[1] - Engine.cam.y, q[0] - Engine.cam.x); B.step(2, P.length > 45 ? { w: true, shift: true } : { w: true }); look(); } while (hide()) { B.step(1); look(); } return true; };
            const go = (id) => { const t = B.thing(id); if (!t || !B.go(t, { each, max: 240 })) { o.bad.push('cannot walk to ' + id); return null; } B.use(t); B.bye(); return t; };
            if (how === 'careful') { for (const id of ['board', 'wool', 'pot']) go(id); B.walk(33.4, 2.8, 0.4, { each }); o.part = B.talk('soraya'); B.bye(); for (const id of ['chalk', 'bell', 'cart', 'silica', 'nest', 'coat']) go(id);  go('salt'); }
            go('bill'); o.bill = B.inv('bill'); { const s = AIR227.S; o.every = s.sw.then.every; } if (how === 'careful') { go('fire'); go('bones'); go('mouth'); }
            if (how === 'careful') { const t = B.thing('silica'); B.go(t, { each }); useDeco(t); const y = [...document.querySelectorAll('#event-panel button')].find((q) => q.textContent === 'Take it.'); if (y) y.click(); B.bye(); o.silica = B.inv('silica'); }
            if (how !== 'careful') { for (let i = 0; i < 3; i++) { B.walk(28.5, 12, 0.6, { each }); B.walk(5.5, 34.5, 0.6, { each }); } }
            if (!B.walk(33.4, 2.8, 0.4, { each, max: 300 })) o.bad.push('cannot come back'); o.read = B.talk('soraya'); o.answers = B.options(); B.pick(o.answers[k === 'b' ? 0 : 1]); o.end = B.said().slice(); HEARD.push(...o.end); B.bye(); o.time = Math.round(B.t); o.words = reading(from);
            o.paid = B.gold() - g0; o.last = B.talk('soraya_after'); B.bye(); go('board2'); o.told = [B.on('told_b'), B.on('told_s')]; o.hounds = seen.size - n0; o.board = [!!B.thing('board'), !!B.thing('board2')]; if (how === 'careful') { everything(); HEARD.push(wallLabel({ tex: 't_p227_sandrock' }), wallLabel({ tex: 't_cobble' })); } o.cant = HEARD.filter((h) => /^CANNOT/.test(h));
            MODS.leave(); B.enter('sandway', false); o.kept = [B.on('sa_done'), !!B.thing('board2'), !B.thing('bill'), !!B.P('soraya_after')]; return o;
          } finally { Math.random = rn; }
        }, [k, how]);
        ok(r.apart > 2.5, `the way-bill is ${r.apart.toFixed(1)} cells from anything else to be used`); const T = `the sand-way, one who ${how === 'careful' ? 'is careful' : how}: `; assert.ok(!r.why, r.why); same(r.bad, [], T + 'out to the turning and back'); ok(r.far > 55, T + `the way-bill is ${r.far} cells out`); same(r.own, 2, T + 'two hounds of the road\'s own'); same([r.bill, r.every], [1, 20], T + 'the way-bill, and the sand quicker behind you');
        ok(r.options.length === 3 && r.more.includes('That was six years ago.'), T + 'she can be asked, and then asked the other thing'); same(r.answers.length, 2, T + 'two things to tell her'); same(r.told, [k === 'b', k === 's'], T + 'and one told'); same(r.paid, 25, T + 'the fee'); ok(/Open-ended/.test(r.end.join(' ')) && /rubs out NONE GIVEN/.test(r.end.join(' ')), T + 'the board'); same(r.board, [false, true], T + 'the board changes'); same(r.kept, [true, true, true, true], T + 'as it was left'); same(r.cant, [], T + 'everything can be walked to');
        console.log(`     noise ${r.peak.toFixed(1)} at the most, ${r.over.toFixed(1)} s over 7, ${r.hounds} hounds came; ${r.time} s walked and waited, ${r.words} s of words: ${((r.time + r.words) / 60).toFixed(1)} minutes`);
        if (how === 'careful') ok(r.hounds === 0, T + 'meets only the two'); else ok(r.hounds >= 1, T + `brings ${r.hounds} more`);
      }
    }

    same(PACKS.flatMap((P) => P.maps.flatMap((m) => m.entities.filter((e) => e.kind === 'prop' && !e.label).map((e) => `${m.id} ${e.sprite}`))), [], 'nothing in the three is called only "Something."');
    if (!ONLY.length) {
      const heard = new Set(await page.evaluate(() => HEARD));
      same([...LINES].filter(([t]) => ![...heard].some((h) => h.includes(t))).map(([t, w]) => `${w}: ${t.slice(0, 60)}`), [], `each of the ${LINES.size} lines of the two packs is met in a full play`); same([...LINES.keys()].filter((t) => t.length > 300), [], 'and none is longer than three hundred letters');
      const left = await page.evaluate(() => { if (String(G.mapId).startsWith('mod:')) MODS.leave(); for (const n of ['under_cinderhold', 'under_sandglass_bazaar']) MODS.remove(n); return [Object.keys(ITEMS), Object.keys(NPCS), Object.keys(LIVED160.ROOMS), Object.keys(G.maps)].map((l) => l.filter((k) => k.startsWith('mod:')).length).concat(AIR227.voices().length, AIR227.floor()); }); same(left, [0, 0, 0, 0, 0, 0], 'and taking the packs out leaves nothing');
    }
    same(errors, [], 'no error on the page'); console.log(`under227b: ${passes} passed`);
  } finally { await browser.close(); }
})().catch((e) => { console.error('FAIL ' + (e.stack || e)); process.exit(1); });
