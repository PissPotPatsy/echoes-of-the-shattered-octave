// test/steps225.test.js — Phase 225: everyone who walks is heard, by the ground they walk on and by what they are made of (js/steps225.js).
//   node test/steps225.test.js                                                       (what is mixed, and the choosing: no browser)
//   PREVIEW_URL=http://127.0.0.1:3943 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/steps225.test.js [part of a name]
// Seams: STEPS225.bake (the sound itself, as numbers), choose (who is heard), groundAt / kindOf (where, and what), place (from where),
// animFrame() (the game's own frame: everyone moved and posed), onStep (each step that is played), RIPPLES.tick, #ac-captions. Never starts a server.
'use strict';
const assert = require('assert'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), ONLY = process.argv[2] || '';
let passed = 0, failed = 0;
const step = async (name, fn) => { if (ONLY && !name.includes(ONLY)) return; try { await fn(); passed++; console.log('PASS ' + name); } catch (e) { failed++; console.log('FAIL ' + name + ': ' + String(e.message).slice(0, 1500)); } };
const SRC = fs.readFileSync(path.join(ROOT, 'js', 'steps225.js'), 'utf8');
const fresh = () => { const m = { exports: {} }; new Function('module', 'exports', SRC)(m, m.exports); return m.exports; };
// the middle of a sound's spectrum, by its power (Hz): a plain Fourier sum in bands, so nothing of the module's own is used to judge it
const middle = (x, rate) => { let a = 0, b = 0; for (let f = 22; f < 9000; f *= 1.09) { let c = 0, s = 0; for (let i = 0; i < x.length; i++) { c += x[i] * Math.cos(6.283185 * f * i / rate); s += x[i] * Math.sin(6.283185 * f * i / rate); } const p = (c * c + s * s) * f; a += p * Math.log(f); b += p; } return Math.exp(a / b); };
const loud = (x, rate) => { const w = Math.round(rate / 10); let best = 0; for (let i = 0; i < x.length; i += 120) { let s = 0; for (let j = i; j < Math.min(x.length, i + w); j++) s += x[j] * x[j]; best = Math.max(best, s / w); } return 10 * Math.log10(best); };

(async () => {
  const S = fresh();
  await step('weight orders loudness, pitch and length: Aegis, Golem, Warden, Legionnaire, townsman, child', () => {
    const ids = ['aegis', 'golem', 'warden', 'legionnaire', 'townsman', 'd182_oak_kid1'], L = ids.map((id) => { const x = S.bake(S.kindOfSprite(id), 'stone', 1); return { id, l: loud(x, S.RATE), m: middle(x, S.RATE), s: x.length / S.RATE }; });
    for (let i = 1; i < L.length; i++) { assert(L[i - 1].l > L[i].l + 1, 'loud: ' + JSON.stringify(L)); assert(L[i].id === 'warden' || L[i - 1].id === 'warden' || L[i - 1].m < L[i].m, 'pitch: ' + JSON.stringify(L)); }
    assert(L[1].s > L[4].s * 1.5 && L[1].l > L[4].l + 12, 'the golem is long and loud: ' + JSON.stringify(L));
  });
  await step('a sound for every kind on every ground, none silent, none clipped, none empty of what it should hold', () => {
    for (const k in S.KINDS) for (const g in S.GROUND) for (let n = 0; n < S.VARY; n++) { const x = S.bake(k, g, n); let p = 0; for (const v of x) { assert(Number.isFinite(v)); p = Math.max(p, Math.abs(v)); } assert(p > 0.0002 && p <= 0.5, k + ' on ' + g + ' peaks at ' + p); assert(x.length < S.RATE * 1.3); }
  });
  await step('the ground changes the step: a Legionnaire on grass is softer than on stone, and wood is not stone', () => {
    const on = (g) => { const x = S.bake('folk', g, 0); return [loud(x, S.RATE), middle(x, S.RATE)]; }, st = on('stone'), gr = on('grass'), wo = on('wood');
    assert(gr[0] < st[0] - 2, 'grass ' + gr + ' stone ' + st); assert(wo[1] < st[1] * 0.75, 'wood is lower than stone: ' + wo + ' / ' + st);
    assert(loud(S.bake('plate', 'grass', 0), S.RATE) < loud(S.bake('plate', 'stone', 0), S.RATE) - 1);
  });
  await step('the same step is the same sound every time, and nothing is drawn from Math.random', () => {
    const A = fresh(), C = fresh(), a = A.bake('golem', 'stone', 2); C.bake('child', 'grass', 0); const c = C.bake('golem', 'stone', 2);
    assert.deepStrictEqual(Array.from(a), Array.from(c)); assert(Array.from(A.bake('golem', 'stone', 1)).join() !== Array.from(a).join(), 'and the next is another');
    assert(!/Math\s*\.\s*random/.test(SRC.replace(/^\s*\/\/.*$/gm, '')), 'no Math.random in the code');
  });
  await step('no more than eight at once, five of them folk; the nearest and heaviest first', () => {
    const folk = Array.from({ length: 40 }, (_, i) => ({ id: i, first: false, loud: 0.1 + (i * 7 % 40) / 80 })), g = { id: 'golem', first: true, loud: 0.4 };
    const r = S.choose(folk.concat(g), [], { all: 99, folk: 99 }); assert.strictEqual(r.play.length, 6); assert.strictEqual(r.play[0], g);
    assert.deepStrictEqual(r.play.slice(1).map((q) => q.loud), folk.map((q) => q.loud).sort((a, b) => b - a).slice(0, 5));
    const foes = Array.from({ length: 12 }, (_, i) => ({ first: true, loud: 1 + i })); assert.strictEqual(S.choose(foes, [], { all: 99, folk: 99 }).play.length, 8);
    const live = Array.from({ length: 8 }, (_, i) => ({ first: i > 0, loud: 0.5 })), q = S.choose([g], live, { all: 99, folk: 99 }); assert.strictEqual(q.play.length, 1); assert.strictEqual(q.stop[0], live[0], 'a townsman gives way to the golem');
    assert.strictEqual(S.choose(foes, [], { all: 3, folk: 0 }).play.length, 3, 'and only so many in a second');
  });

  await step('every floor the code names is known, those of the maps made later too; the leaves that do not rustle do not', () => {
    const lost = [], known = new Set(), dir = path.join(ROOT, 'js');
    for (const f of fs.readdirSync(dir)) { if (!f.endsWith('.js') || /clips|manifest/.test(f)) continue; const s = fs.readFileSync(path.join(dir, f), 'utf8'), names = [...s.matchAll(/\bfloor:\s*'(\w+)'/g)].map((m) => m[1]);
      for (const m of s.matchAll(/floorTextures\s*[:=]\s*(\[[^\]]*\]|[A-Z_]+)/g)) { let t = m[1]; if (t[0] !== '[') { const q = s.match(new RegExp('const ' + t + '\\s*=\\s*(\\[[^\\]]*\\])')); t = q ? q[1] : ''; } for (const n of t.matchAll(/'([a-z]\w+)'/g)) names.push(n[1]); }
      for (const n of names) if (S.groundOf(n)) known.add(n); else lost.push(n + ' in ' + f); }
    assert.deepStrictEqual(lost, []); assert(known.size > 60, String(known.size)); assert.strictEqual(S.groundOf('p17p_leaves'), 'none');
  });

  if (process.env.PREVIEW_URL) {
    const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
    const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
    const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (/steps225:|ripples (tick|sfx)/.test(m.text())) errors.push(m.text()); });
    const Q = (fn, arg) => page.evaluate(fn, arg);
    try {
      await page.goto(process.env.PREVIEW_URL + '/index.html?nosw=1');
      await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
      await Q(() => { GFX.illustratedScreens = false; });
      await page.locator('#btn-new').click(); await page.locator('#cname').fill('Held');
      await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
      await page.locator('#c-next').click(); await page.locator('#c-next').click();
      for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
        const choice = page.locator('#create-panel .list button').first();
        if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
      }
      await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
      await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
      await page.waitForFunction(() => STEPS225.stats().decoded + STEPS225.stats().failed >= 20, null, { timeout: 60000 });
      await Q(() => {
        window.requestAnimationFrame = () => 0; let T = 1000; performance.now = () => T * 1000;   // the pictures' clock is the test's
        window.__log = []; STEPS225.onStep((s) => __log.push(Object.assign({}, s, { sprite: s.e.sprite || s.e.p19fig, e: undefined, t: T }))); STEPS225.clock = () => T;
        window.__stage = (map, x, y, dir) => { loadMap(map || 'clearing', { x: x || 12.5, y: y || 20.5, dir: dir == null ? -Math.PI / 2 : dir }); G.state = 'play'; G.fadeT = 0; G.dead = false; for (let i = G.ents.length - 1; i >= 0; i--) G.ents.splice(i, 1); STEPS225.clear(); T += 10; __log.length = 0; };
        window.__put = (o, f, s) => { const c = Engine.cam, a = c.dir, e = hydrate(Object.assign({ x: c.x + Math.cos(a) * f - Math.sin(a) * s, y: c.y + Math.sin(a) * f + Math.cos(a) * s }, o)); if (o.sprite) e.sprite = o.sprite; e.homeX = e.x; e.homeY = e.y; if (o.kind === 'enemy') e.state = 'chase'; G.ents.push(e); return e; };
        window.__foe = (type, f, s) => __put({ kind: 'enemy', type }, f, s); window.__man = (sprite, f, s, o) => __put(Object.assign({ kind: 'npc', id: 'townsman', sprite, name: 'x' }, o || {}), f, s);
        // carry them along at v cells a second for t seconds, a frame at a time (back and forth over `turn` cells), and let the game pose them
        window.__walk = (list, v, t, o) => { o = o || {}; const n = Math.round(t * 30), turn = o.turn || 1e9; for (let i = 0; i < n; i++) { T += 1 / 30; G.time += 1 / 30; list.forEach((e, k) => { const a = o.dir == null ? e._a || 0 : o.dir, w = Math.floor((i / 30 * v + k * 0.37) / turn) % 2 ? -1 : 1; e.x += Math.cos(a) * v / 30 * w; e.y += Math.sin(a) * v / 30 * w; }); animFrame(); if (o.each) o.each(i); } };
        window.__flat = (tex) => { const m = G.map; m.floorTextures = [tex]; m.floorCells = new Uint8Array(m.w * m.h); };
      });

      await step('every foe has a body, or a word that says it makes no footstep; every person has a body', async () => {
        const r = await Q(() => { const out = { foes: [], loose: [], none: [], kids: [], people: 0 };
          for (const k in ENEMIES) { const e = { kind: 'enemy', def: ENEMIES[k], sprite: ENEMIES[k].sprite }, s = e.sprite, K = STEPS225.kindOf(e); if (K ? !STEPS225.SPRITES[s] : !STEPS225.NONE[s]) out.loose.push(k + ':' + s); if (!K) out.none.push(s); }
          for (const id in G.maps) for (const e of G.maps[id].entities) { if (e.kind !== 'npc') continue; out.people++; const K = STEPS225.kindOf(e); if (!K) out.loose.push(id + ':' + e.sprite); if (/kid|child|^pim$|^wren$/.test(e.sprite) && K.name !== 'child') out.kids.push(e.sprite); }
          return out; });
        assert.deepStrictEqual(r.loose, []); assert.deepStrictEqual(r.kids, []); assert(r.people > 200, String(r.people));
        assert.deepStrictEqual([...new Set(r.none)].sort(), ['deacon', 'dirge', 'horn', 'hushmoth', 'mites', 'p96c_remnant', 'quiet', 'tongueless', 'wearer']);
      });
      await step('every floor in the game is known by name, and read where the walker stands', async () => {
        const r = await Q(() => { const un = [], g = {}; for (const id in G.maps) { const m = G.maps[id]; for (const t of [m.floor].concat(m.floorTextures || [])) if (t) { const k = STEPS225.groundOf(t); if (!k) un.push(t); g[t] = k; } }
          __stage(); __flat('t_wood'); const m = G.map; m.outdoor = false; m.floorTextures = ['t_wood', 't_grass', 't_water', 't_stone', 'ln17_snow', 't_p97_gravel', 't_p94_plate', 't_p100_felt', 't_glassrock', 't_p79_road'];
          const at = m.floorTextures.map((t, i) => { m.floorCells[5 * m.w + 5 + i] = i; return STEPS225.groundAt(m, 5.5 + i, 5.5); });
          m.floorTextures = ['t_grass']; m.floorCells.fill(0); m.outdoor = true; const st = Weather.state; Weather.pin ? Weather.pin('rain') : Weather.set && Weather.set('rain'); STEPS225.clear(); const wet = [Weather.state, STEPS225.groundAt(m, 5.5, 5.5)]; Weather.unpin ? Weather.unpin() : Weather.set && Weather.set(st);
          return { un: [...new Set(un)], at, wet, moss: g.t_moss, cob: g.t_cobble }; });
        assert.deepStrictEqual(r.un, []); assert.deepStrictEqual(r.at, ['wood', 'grass', 'water', 'stone', 'snow', 'gravel', 'metal', 'felt', 'glass', 'earth']); assert.strictEqual(r.moss, 'grass'); assert.strictEqual(r.cob, 'stone');
        if (r.wet[0] === 'rain') assert.strictEqual(r.wet[1], 'mud'); else console.log('  (the sky could not be held: ' + r.wet + ')');
      });
      await step('one sound for each foot, none for whoever stands', async () => {
        const r = await Q(() => { const out = {}; for (const [n, mk, v, len] of [['townsman', () => __man('townsman', 4, -3), 1.1, 0.575], ['legionnaire', () => __foe('legionnaire', 4, -3), 1.1, 0.575], ['golem', () => __foe('golem', 4, -3), 0.9, 0.575], ['hound', () => __foe('hound', 4, -3), 2.3, 0.302], ['drowned', () => __foe('drowned', 4, -3), 1.4, 0.748]]) {
            __stage(); const e = mk(); __walk([e], 0, 1); const s0 = __log.length; __walk([e], v, 6, { dir: 0, turn: 3 }); const walked = __log.length; __walk([e], 0, 0.4); const last = __log.length - walked; __walk([e], 0, 4); out[n] = { s0, walked, want: v * 6 / len, last, after: __log.length - walked - last }; }
          return out; });
        for (const k in r) { const q = r[k]; assert.strictEqual(q.s0, 0, k + ' stood and was heard'); assert(q.last <= 1 && q.after === 0, k + ' was heard after it stopped (but for the foot that was in the air): ' + JSON.stringify(q)); assert(Math.abs(q.walked - q.want) <= Math.max(2, q.want * 0.12), k + ': ' + JSON.stringify(q)); }
      });
      await step('a foot is heard on the picture in which it comes down', async () => {
        const r = await Q(() => { const out = []; for (const mk of [() => __foe('legionnaire', 4, 0), () => __foe('golem', 5, 0)]) { __stage(); const e = mk(); const at = []; __walk([e], 1, 5, { dir: 0, turn: 3, each: () => { const n = __log.length; if (n > (at.n || 0)) { at.n = n; at.push(((e._m.ph % 0.5) + 0.5) % 0.5); } } }); out.push(at.slice(1)); } return out; });
        for (const at of r) { assert(at.length >= 5, JSON.stringify(r)); assert(at.every((p) => p >= 0.374 && p < 0.42), 'the heel strikes at 0.333 of half a cycle, drawn from 0.375: ' + at.map((v) => v.toFixed(3))); }
      });
      await step('the silent stay silent, however they go', async () => {
        const r = await Q(() => { const out = {}; for (const k of ['tongueless', 'deacon', 'quiet', 'hushmoth', 'mites', 'dirge', 'wearer', 'wearer_coda', 'p96c_remnant']) { __stage(); const e = __foe(k, 3, -2); __walk([e], 1.8, 3, { dir: 0, turn: 2 }); out[k] = __log.length; } __stage(); const h = __foe('hound', 3, -2); __walk([h], 1.8, 3, { dir: 0, turn: 2 }); out.hound = __log.length; return out; });
        const hound = r.hound; delete r.hound; assert(Object.values(r).every((n) => n === 0), JSON.stringify(r)); assert(hound > 5, 'a hound is heard');
      });
      await step('the Chord-Warden is heard once for each of its strides, and not while it stands', async () => {
        const r = await Q(() => { const own = ENEMIES.warden.own, show = FIGHTS225.show; __stage(); const e = __foe('warden', 5, 0); let u = 0, mv = 'still'; FIGHTS225.show = (q) => (q === e ? { mv, u } : show(q));
          try { __walk([e], 0, 1); const s0 = __log.length; for (let k = 0; k < 5; k++) { mv = 'step'; for (let i = 0; i < 21; i++) { u = i / 21; __walk([e], u < 0.6 ? 1.3 : 0, 1 / 30, { dir: 0 }); } mv = 'still'; __walk([e], 0, 0.5); } return { own, s0, n: __log.length, kinds: [...new Set(__log.map((q) => q.kind))] }; } finally { FIGHTS225.show = show; } });
        assert.deepStrictEqual(r, { own: 'warden', s0: 0, n: 5, kinds: ['marble'] });
      });
      await step('the Phase 225 figures: a Drowned Hollow after a sound, a Longest Night Hollow on its way, each heard as its foot comes down', async () => {
        const r = await Q(() => { const out = {}, cases = { cast: () => { const e = __foe('drowned', 4, -2); e.m225 = { k: 'cast', t: 0, dur: 1e6 }; return e; }, night: () => { const e = __foe('p17n_hollow', 4, -2); e.passive = true; e._ln = { kind: 'hollow', n: 1, go: true, st: 'walk', ph: 0.2, wind: 0 }; return e; } };
          for (const k in cases) { __stage(); const e = cases[k](), at = [], mv = new Set(); __walk([e], 0, 1); const s0 = __log.length; __walk([e], 1.0, 6, { dir: 0, turn: 3, each: () => { if (__log.length > s0 + at.length) { at.push(+(((e._m.ph % 0.5) + 0.5) % 0.5).toFixed(3)); mv.add(e._m.mv); } } }); out[k] = { s0, at: at.slice(1), mv: [...mv], kinds: [...new Set(__log.map((q) => q.kind))] }; } return out; });
        for (const k in r) { const q = r[k]; assert.strictEqual(q.s0, 0); assert(q.at.length >= 7 && q.at.every((p) => p >= 0.374 && p < 0.42), k + ': ' + JSON.stringify(q)); }
        assert.deepStrictEqual([r.cast.mv, r.night.mv, r.cast.kinds, r.night.kinds], [['cast'], ['walk'], ['drowned'], ['hollow']]);
      });
      await step('the Chord-Warden by its own clock: every stride is heard, the left foot as the right, as the stone stops; and when you stop, nothing', async () => {
        const r = await Q(() => { __stage(); __flat('t_marble'); const e = __foe('warden', 8, 0), at = [], n0 = WARDEN225.st.strides, go = (moving, t) => { for (let i = 0; i < t * 30; i++) { G.vel.x = moving ? 2.4 : 0; G.vel.y = 0; e.state = 'chase'; e.stun = 0; const n = __log.length; FIGHTS225.step(e, 1 / 30, Math.hypot(e.x - Engine.cam.x, e.y - Engine.cam.y), true); __walk([e], 0, 1 / 30); if (__log.length > n) { const s = FIGHTS225.show(e); at.push([s.mv, +s.u.toFixed(2)]); } } };
          go(false, 1); const still = __log.length; go(true, 5.65); const n = __log.length, strides = WARDEN225.st.strides - n0; go(false, 2); const after = __log.length - n; G.vel.x = 0; return { still, n, strides, after, at }; });
        assert.strictEqual(r.still, 0); assert(r.strides >= 7 && Math.abs(r.n - r.strides) <= 1, JSON.stringify(r)); assert.strictEqual(r.after, 0, JSON.stringify(r));
        assert.deepStrictEqual([...new Set(r.at.map((q) => q[0]))].sort(), ['step', 'stepL'], JSON.stringify(r)); assert(r.at.every((q) => q[1] >= 0.5 && q[1] <= 0.7), 'it lands as it stops, six tenths through: ' + JSON.stringify(r.at));
      });
      await step('it comes from where they are: left, right, behind (duller), through a wall (duller still), and dies away', async () => {
        const r = await Q(() => { const L = { x: 10, y: 10, dir: 0 }, K = STEPS225.KINDS, p = (x, y, w, k) => STEPS225.place(L, { x, y }, w || 0, K[k || 'folk']);
          const out = { right: p(10, 14), left: p(10, 6), ahead: p(14, 10), behind: p(6, 10), wall: p(14, 10, 1), manFar: p(26, 10).gain, golemFar: p(26, 10, 0, 'golem').gain };
          __stage(); __flat('t_stone'); const a = __foe('legionnaire', 0, 3); __walk([a], 1.1, 2, { dir: -Math.PI / 2, turn: 0.8 }); out.r = __log.map((q) => q.pan); __stage(); const b = __foe('legionnaire', 0, -3); __walk([b], 1.1, 2, { dir: -Math.PI / 2, turn: 0.8 }); out.l = __log.map((q) => q.pan); return out; });
        assert(r.right.pan > 0.5 && r.left.pan < -0.5 && Math.abs(r.ahead.pan) < 0.05); assert(r.behind.cutoff < r.ahead.cutoff * 0.5, 'behind: ' + r.behind.cutoff); assert(r.wall.cutoff < r.ahead.cutoff * 0.5);
        assert(r.behind.front < -0.9 && r.manFar === 0 && r.golemFar > 0.1, 'a golem is heard at sixteen cells, a man is not: ' + r.golemFar);
        assert(r.r.length > 2 && r.r.every((v) => v > 0.2) && r.l.length > 2 && r.l.every((v) => v < -0.2), JSON.stringify([r.r, r.l]));
      });
      await step('a square of forty is a murmur: never more than the cap, and the golem is always heard', async () => {
        const r = await Q(() => { __stage('oakhaven', 34, 32); __flat('t_cobble'); const all = []; for (let i = 0; i < 40; i++) { const e = __man(i % 5 ? 'townsman' : 'd182_oak_kid1', 1 + (i % 8) * 1.1, ((i / 8) | 0) * 1.6 - 3.5); e._a = i; all.push(e); } let max = 0; const s0 = STEPS225.stats();
          __walk(all, 1.2, 10, { turn: 2, each: () => { max = Math.max(max, STEPS225.stats().live); } }); const folk = __log.length / 10, sec = {}; for (const q of __log) sec[q.t | 0] = (sec[q.t | 0] || 0) + 1; const quiet = __log.reduce((a, q) => a + q.loud, 0) / __log.length;
          __log.length = 0; const g = __foe('golem', 6, 0); g._a = 0; __walk(all.concat(g), 1, 6, { turn: 2 }); const gol = __log.filter((q) => q.sprite === 'golem').length;
          __stage('oakhaven', 34, 32); __flat('t_cobble'); const one = __man('townsman', 3, 0); __walk([one], 1.2, 5, { dir: 0, turn: 1 }); const alone = __log.reduce((a, q) => a + q.loud, 0) / __log.length; const s1 = STEPS225.stats();
          return { max, folk, top: Math.max(...Object.values(sec)), gol, thinned: s1.thinned - s0.thinned, quiet, alone }; });
        assert(r.max <= 8 && r.folk <= 8.5 && r.top <= 10 && r.thinned > 50, JSON.stringify(r)); assert(r.gol >= 8, JSON.stringify(r)); assert(r.quiet < r.alone * 0.75, 'each is quieter in a crowd: ' + JSON.stringify(r));
      });
      await step('nothing else is touched: no Math.random, nothing written on anyone, no noise, the traveller\'s own step as it was', async () => {
        const r = await Q(() => { __stage(); const list = [__foe('golem', 5, -2), __foe('hound', 4, 2), __man('townsman', 3, 1)]; __walk(list, 1, 0.5, { dir: 0, turn: 1 }); const R = Math.random; let n = 0; Math.random = () => { n++; return 0.5; }; const noise = G.noise, keys = list.map((e) => Object.keys(e).length); let own = 0; const tick = STEPS225.tick;
          for (let i = 0; i < 60; i++) { list.forEach((e) => { e.x += 0.04; }); const b = list.map((e) => JSON.stringify(Object.keys(e))); tick(); if (list.some((e, k) => JSON.stringify(Object.keys(e)) !== b[k])) own++; } Math.random = R;
          const p0 = SOUND207.stats().played, s0 = STEPS225.stats().played; Audio_.sfx.step('stone'); return { n, own, noise: G.noise - noise, keys: keys.length, mine: SOUND207.stats().played - p0, theirs: STEPS225.stats().played - s0, gain: SOUND207.GAIN['step|stone'] }; });
        assert.deepStrictEqual(r, { n: 0, own: 0, noise: 0, keys: 3, mine: 1, theirs: 0, gain: 0.15 });
      });
      await step('the partner is heard, on the ground he is on', async () => {
        const r = await Q(() => { __stage(); __flat('t_wood'); G.map.outdoor = false; const o = PARTNER19.FIG.partner, k = { x: o.x, y: o.y, d: o.drawing }, c = Engine.cam; o.x = c.x + 2; o.y = c.y; o.drawing = true; const at = o.x; __walk([o], 2.6, 4, { dir: 0, turn: 2 }); const n = __log.length, g = [...new Set(__log.map((q) => q.kind + ' on ' + q.ground))]; o.x = k.x; o.y = k.y; o.drawing = k.d; return { n, g, at: !!at }; });
        assert(r.n >= 7 && r.n <= 9, 'the traveller takes one each 0.45 s at this pace: ' + r.n); assert.deepStrictEqual(r.g, ['boots on wood']);
      });
      await step('under a Hushwarden\'s ring or the Deacon\'s bell no step is heard', async () => {
        const r = await Q(() => { const h = QUIET224.hushed; __stage(); const e = __foe('golem', 4, 0); QUIET224.hushed = () => true; __walk([e], 1, 3, { dir: 0, turn: 1 }); const a = __log.length; QUIET224.hushed = h; __walk([e], 1, 3, { dir: 0, turn: 1 }); return [a, __log.length > 2]; });
        assert.deepStrictEqual(r, [0, true]);
      });
      await step('for those who cannot hear: a word for the heavy and for a foe behind you, not one a step; no ring for silent feet', async () => {
        const r = await Q(() => { const cap = ACCESS.settings.cap, on = RIPPLES.settings.on; ACCESS.settings.cap = true; const words = [], box = () => { const b = document.getElementById('ac-captions'); return b ? b.textContent : ''; }, wipe = () => { const b = document.getElementById('ac-captions'); if (b) b.textContent = ''; };
          const run = (mk, v) => { __stage(); wipe(); const c0 = STEPS225.stats().captions; const e = mk(); __walk([e], v, 5, { dir: 0, turn: 0.8 }); return [STEPS225.stats().captions - c0, box()]; };
          const out = { man: run(() => __man('townsman', -2, 0), 1.2), ahead: run(() => __foe('legionnaire', 3, 0), 1.1), behind: run(() => __foe('legionnaire', -3, 0), 1.1), golem: run(() => __foe('golem', 0, -8), 0.9) };
          RIPPLES.setOn(true); out.rings = {}; for (const k of ['dirge', 'wearer', 'mites', 'legionnaire']) { __stage(); RIPPLES.clear(); const e = __foe(k, 4, 0); RIPPLES.tick(); __walk([e], 1.2, 2, { dir: 0, turn: 1.5, each: () => RIPPLES.tick() }); out.rings[k] = RIPPLES.list.filter((q) => q.snd === 'foot').length > 0; }
          __stage(); RIPPLES.clear(); const g = __foe('golem', 14, 0); __walk([g], 0.9, 2, { dir: 0, turn: 1 }); out.far = RIPPLES.list.filter((q) => q.snd === 'foot').length > 0; RIPPLES.setOn(on); ACCESS.settings.cap = cap; return out; });
        assert.deepStrictEqual(r.man, [0, '']); assert.deepStrictEqual(r.ahead, [0, '']); assert.deepStrictEqual(r.behind, [1, '[Footsteps behind you]']); assert.deepStrictEqual(r.golem, [1, '[Heavy footsteps, to the left]']);
        assert.deepStrictEqual(r.rings, { dirge: false, wearer: false, mites: false, legionnaire: true }); assert.strictEqual(r.far, true, 'a golem rings from beyond nine cells');
      });
      await step('the ground shakes a little under a golem close by, and not with Reduce motion', async () => {
        const r = await Q(() => { const go = (d) => { __stage(); FEEL.state.shake = 0; const e = __foe('golem', d, 0); let m = 0; __walk([e], 0.9, 2, { dir: 0, turn: 1, each: () => { m = Math.max(m, FEEL.state.shake); FEEL.state.shake = 0; } }); return m; }; const was = GFX.reduceMotion; GFX.reduceMotion = false; const near = go(3), far = go(14); GFX.reduceMotion = true; const still = go(3); GFX.reduceMotion = was; return { near, far, still }; });
        assert(r.near > 0.05 && r.near < 0.2 && r.far === 0 && r.still === 0, JSON.stringify(r));
      });
      await step('the recordings are the ones used, and the weights keep their order with them', async () => {
        const r = await Q(() => { const t = STEPS225.recorded(), rms = (k) => STEPS225.loudest(STEPS225.bake(k, 'stone', 0)); return { n: ['stone', 'grass', 'wood', 'water', 'metal'].map((k) => t[k].filter(Boolean).length), o: ['aegis', 'golem', 'marble', 'plate', 'folk', 'child'].map(rms), failed: STEPS225.stats().failed }; });
        assert.deepStrictEqual(r.n, [6, 4, 3, 5, 5]); assert.strictEqual(r.failed, 0); for (let i = 1; i < r.o.length; i++) assert(r.o[i - 1] > r.o[i] * 1.1, JSON.stringify(r.o));
      });
      await step('no page errors', async () => { assert.deepStrictEqual(errors, []); });
    } catch (e) { failed++; console.log('FAIL the page: ' + e.message); }
    await browser.close();
  } else console.log('(PREVIEW_URL not set: the game\'s own checks were not run)');
  console.log(passed + ' passed, ' + failed + ' failed'); process.exit(failed ? 1 : 0);
})();
