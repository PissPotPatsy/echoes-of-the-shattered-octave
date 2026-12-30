// test/pair229.test.js — Phase 229: what Kaelen and Lyra do in a fight and beside you (js/pair229.js).
//   PREVIEW_URL=http://127.0.0.1:3973 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/pair229.test.js [part of a name]
//   BENCH=1 prints the balance table alone (kills, seconds, harm); it runs against an older copy of the game too (PREVIEW_URL of main).
// Seams: update(), partyTick(), partyAbility(), partyStruck(), loadMap(), snapshotGame() / restoreGame(), G.party, the companion's
// and the foes' place and health, msg(), PEOPLE229.act / keep / now. Never starts a server.
'use strict';
const assert = require('assert');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3973') + '/index.html?nosw=1', ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1500)); } };
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/pair229:|people229:|companions .*failed|fights225:/.test(m.text())) errors.push(m.text()); });
  const Q = (fn, arg) => page.evaluate(fn, arg);
  try {
    await page.goto(URL_);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
    await Q(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Beside');
    await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
    await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
      const choice = page.locator('#create-panel .list button').first();
      if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
    }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
    await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
    await Q(() => {
      window.requestAnimationFrame = () => 0;
      window.PR = typeof PAIR229 !== 'undefined' && PAIR229 ? PAIR229 : null; window.PP = typeof PEOPLE229 !== 'undefined' && PEOPLE229 ? PEOPLE229 : null;
      window.__said = []; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); };
      window.__sd = 1; window.__rnd = () => (__sd = (__sd * 16807) % 2147483647) / 2147483647; window.__R = null; Math.random = () => (__R == null ? __rnd() : __R);
      // the widest open and level ground of the Deep Woods, so that nobody is stopped by a trunk
      window.__field = () => { if (window.__F) return __F; const m = G.maps.deepwoods; let best = null, bn = 0; for (let y = 8; y < m.h - 8; y++) for (let x = 8; x < m.w - 8; x++) { let n = 0; while (n < 12) { let ok = true; const z = m.groundAt(x + 0.5, y + 0.5), no = (a, b) => m.isBlocked(a, b) || Math.abs(m.groundAt(a + 0.5, b + 0.5) - z) > 0.3; for (let i = -n; i <= n && ok; i++) if (no(x + i, y - n) || no(x + i, y + n) || no(x - n, y + i) || no(x + n, y + i)) ok = false; if (!ok) break; n++; } if (n > bn) { bn = n; best = { x: x + 0.5, y: y + 0.5 }; } } window.__F = best; window.__Fn = bn; return best; };
      // you, looking north, with one of them a pace and a quarter behind you
      window.__stage = (who, o) => {
        o = o || {}; const F = __field(); __R = null; Object.assign(G.flags, { part4: true, party_tip: true }); G.flags.coda_go = G.flags.coda_fight = G.flags.ring_go = G.flags.ring_set = G.flags.ring_fight = false; G.flags.lyra_voice = !!o.voice; G.party = null;
        loadMap(o.map || 'deepwoods', { x: o.x || F.x, y: o.y || F.y, dir: o.dir == null ? -Math.PI / 2 : o.dir }); G.state = 'play'; G.fadeT = 0; G.dead = false; G.keys = {}; G.mutedT = 0; G.noise = 0; G.webT = 0; G.vel.x = G.vel.y = 0; G.tod = 0.45;
        for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'portal' && !(o.keep && o.keep(G.ents[i]))) G.ents.splice(i, 1);
        const p = G.player; p.level = 1; p.hpMax = p.hp = 4000; p.voice = p.voiceMax = 60; p.fat = p.fatMax = 200; p.armor = {}; p.glassed = false; p.attrs.Agility = 0; G.attack.t = 0; G.song.t = 0; G.rootWard = 0; UPG.blocking = false; UPG.lantern = false;
        window.__e = null; window.__all = []; __said.length = 0;
        if (who) { partyJoin(who); const e = partyEnt(); G.party.hp = partyMax(who); for (const k in PARTY_BARKS[who]) G.party.said[who + ':' + k] = true; e.chatT = 1e9; window.__c = e; if (o.at) { e.x = G.party.x = Engine.cam.x + o.at[0]; e.y = G.party.y = Engine.cam.y + o.at[1]; } if (o.order) G.party.order = o.order; return e; }
      };
      // a foe at (dx, dy) from you, already after you
      window.__foe = (type, dx, dy, o) => { const c = Engine.cam, e = hydrate(Object.assign({ kind: 'enemy', type, x: c.x + dx, y: c.y + dy }, o || {})); e.state = (o && o.state) || 'chase'; e.alertT = 99; e._tgSeen = true; if (o && o.hp) e.hp = e.hpMax = o.hp; G.ents.push(e); __all.push(e); window.__e = __e || e; return e; };
      window.__run = (s) => { for (let i = 0; i < Math.round(s * 60); i++) update(1 / 60); };
      window.__until = (fn, max) => { for (let i = 0; i < (max || 8) * 60; i++) { if (fn()) return i / 60; update(1 / 60); } return -1; };
      window.__d = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
      // ---- the bench: you walk a slow small round and do nothing else, and never fall; whoever is with you does what they do. Nobody goes down (harm is counted and
      // given back at once). [seconds, how many of them fell, harm to the one with you, harm to you, health given to you]
      window.__bout = (who, set, n, o) => {
        o = o || {}; const T = typeof set === 'string' ? [set] : set; __sd = 7919 * n + 13; for (let i = 0; i < 5; i++) __rnd(); __stage(who, o); __sd = 104729 * n + 17;
        for (let i = 0; i < T.length; i++) { const a = -Math.PI / 2 + (i - (T.length - 1) / 2) * 0.8 + (__rnd() - 0.5) * 0.3, d = 4.5 + __rnd() * 1.5; __foe(T[i], Math.cos(a) * d, Math.sin(a) * d); }
        const P = G.party, p = G.player; let cl = 0, pl = 0, given = 0, t = 0, k = 0; const mx = partyMax(who); p.hp = p.hpMax = o.low ? 4000 : 4000; if (o.low) p.hp = 1500;
        for (; t < 60 * (o.max || 60); t++) {
          if (o.abil && P.cd <= 0 && __all.some((q) => !q.dead)) partyAbility();
          const h0 = p.hp, c0 = P.hp; playerMove(Engine.cam, Math.cos(t / 70) / 60, Math.sin(t / 70) / 60); update(1 / 60); if (G.party !== P || !P.id) break; if (P.hp < c0) { cl += c0 - P.hp; } P.hp = mx; if (p.hp < h0) pl += h0 - p.hp; else if (p.hp > h0 + 1) given += p.hp - h0; p.hp = o.low ? 1500 : 4000; G.dead = false;
          k = __all.filter((q) => q.dead).length; if (k === __all.length) break;
        }
        return [t / 60, k, cl, pl, given];
      };
      window.__table = (who, sets, N, o) => sets.map(([name, set, oo]) => { const s = [0, 0, 0, 0, 0]; for (let n = 1; n <= N; n++) __bout(who, set, n, Object.assign({}, o, oo)).forEach((v, i) => { s[i] += v; }); return [name, ...s.map((v) => +(v / N).toFixed(2))]; });
    });
    if (process.env.EVAL) { console.log(JSON.stringify(await Q(new Function('return (' + require('fs').readFileSync(process.env.EVAL, 'utf8') + ')()')), null, 1)); console.log('errors', errors.slice(0, 5)); return; }
    if (process.env.BENCH) {
      const rows = await Q(() => ({ field: [__field(), __Fn], kaelen: __table('kaelen', [['hounds x2', ['hound', 'hound']], ['hounds x4', ['hound', 'hound', 'hound', 'hound']], ['weaverlings x3', ['weaverling', 'weaverling', 'weaverling']], ['proctors x2', ['proctor', 'proctor']], ['tongueless x2', ['tongueless', 'tongueless']], ['outrider', 'outrider'], ['cutter-man', 'marine'], ['quiet', 'quiet'], ['dirge', 'dirge'], ['warden', 'warden'], ['brood-mother', 'broodmother'], ['golem', 'golem'], ['legionnaires x2', ['legionnaire', 'legionnaire']]], 12, {}),
        blade: __table('kaelen', [['hounds x4, X', ['hound', 'hound', 'hound', 'hound']], ['proctors x2, X', ['proctor', 'proctor']], ['warden, X', 'warden'], ['dirge, X', 'dirge']], 12, { abil: true }),
        lyra: __table('lyra', [['hounds x2', ['hound', 'hound'], { max: 40 }], ['proctors x2', ['proctor', 'proctor'], { max: 40 }], ['hounds x2, you low', ['hound', 'hound'], { max: 40, low: true }], ['the same, with a voice, X', ['hound', 'hound'], { max: 40, low: true, voice: true, abil: true }], ['warden', 'warden', { max: 40 }]], 8, {}) }));
      console.log('field ' + JSON.stringify(rows.field)); console.log('who | against | seconds | fell | harm to them | harm to you | given');
      for (const k of ['kaelen', 'blade', 'lyra']) for (const r of rows[k]) console.log([k, ...r].join(' | '));
      if (errors.length) console.log('errors', errors.slice(0, 5)); return;
    }
  } finally { await browser.close(); }
  assert.deepStrictEqual(errors, []);
  console.log(`${passed} passed, ${failed} failed`); if (failed) process.exit(1);
})().catch((e) => { console.error('FAIL pair229: ' + (e.stack || e.message)); process.exit(1); });
