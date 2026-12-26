// tools/dev/steps225-hear.js — Phase 225: the steps of others, to hear and to measure (js/steps225.js).
//   PREVIEW_URL=http://127.0.0.1:3943 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node tools/dev/steps225-hear.js OUT.mp3
// Drives the game's own figures and feet, takes down every step it plays (STEPS225.onStep), and plays the list again into an
// OfflineAudioContext through the same nodes and the game's master (0.55). Writes OUT.mp3 and OUT.txt (what is heard at which second),
// then prints for Oakhaven's square, the harbour and a fight with six foes: steps a second, milliseconds a frame, and the level of a
// minute with the traveller's own steps alone and with everyone's.
'use strict';
const fs = require('fs'), { execFileSync } = require('child_process');
const OUT = process.argv[2] || '/tmp/steps225.mp3';
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage(); page.on('pageerror', (e) => console.log('page error: ' + e.message));
  await page.goto(process.env.PREVIEW_URL + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
  await page.evaluate(() => { GFX.illustratedScreens = false; });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill('Held'); await page.locator('#c-next').click(); await page.locator('.classlist button').first().click();
  await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');
  await page.waitForFunction(() => STEPS225.stats().decoded + STEPS225.stats().failed >= 23, null, { timeout: 60000 });
  const r = await page.evaluate(async () => {
    window.requestAnimationFrame = () => 0; let T = 1000; performance.now = () => T * 1000; STEPS225.clock = () => T;
    let log = []; STEPS225.onStep((s) => log.push({ t: T, kind: s.kind, ground: s.ground, n: s.n, gain: s.gain, pan: s.pan, cutoff: s.cutoff }));
    const stage = (map, x, y, keep) => { loadMap(map, { x, y, dir: -Math.PI / 2 }); G.state = 'play'; G.fadeT = 0; G.dead = false; if (!keep) for (let i = G.ents.length - 1; i >= 0; i--) G.ents.splice(i, 1); STEPS225.clear(); };
    const put = (o, f, s) => { const c = Engine.cam, a = c.dir, e = hydrate(Object.assign({ x: c.x + Math.cos(a) * f - Math.sin(a) * s, y: c.y + Math.sin(a) * f + Math.cos(a) * s }, o)); if (o.sprite) e.sprite = o.sprite; if (o.kind === 'enemy') e.state = 'chase'; G.ents.push(e); return e; };
    const tex = (t) => { const m = G.map; m.outdoor = false; m.floorTextures = [t]; m.floorCells = new Uint8Array(m.w * m.h); };
    const master = async (list, secs, own) => { const SR = 44100, o = new OfflineAudioContext(2, Math.ceil(SR * secs), SR), m = o.createGain(); m.gain.value = 0.55; m.connect(o.destination); const kept = {};
      for (const s of list) { const k = s.kind + '|' + s.ground + '|' + s.n; if (!kept[k]) { const x = STEPS225.bake(s.kind, s.ground, s.n); kept[k] = o.createBuffer(1, x.length, STEPS225.RATE); kept[k].copyToChannel(x, 0); }
        const b = o.createBufferSource(), g = o.createGain(), lp = o.createBiquadFilter(), p = o.createStereoPanner(); b.buffer = kept[k]; g.gain.value = s.gain; lp.type = 'lowpass'; lp.Q.value = 0.5; lp.frequency.value = Math.min(20000, s.cutoff); p.pan.value = s.pan; b.connect(g); g.connect(lp); lp.connect(p); p.connect(m); b.start(Math.max(0, s.t)); }
      if (own) { const tk = STEPS225.recorded()[own].filter(Boolean); for (let i = 0, t = 0.2; t < secs - 0.5; i++, t += 0.45) { const x = tk[i % tk.length], q = o.createBuffer(1, x.length, STEPS225.RATE), b = o.createBufferSource(), g = o.createGain(); q.copyToChannel(x, 0); b.buffer = q; g.gain.value = STEPS225.REF; b.connect(g); g.connect(m); b.start(t); } }
      const out = await o.startRendering(), L = out.getChannelData(0), R = out.getChannelData(1); return { L, R, SR }; };
    const rms = (a) => { let s = 0; for (let i = 0; i < a.L.length; i++) s += (a.L[i] * a.L[i] + a.R[i] * a.R[i]) / 2; return +(10 * Math.log10(s / a.L.length || 1e-12)).toFixed(1); };
    const top = (a) => { const w = Math.round(a.SR / 10); let best = 0; for (let i = 0; i + w < a.L.length; i += w / 2 | 0) { let s = 0; for (let j = i; j < i + w; j++) s += (a.L[j] * a.L[j] + a.R[j] * a.R[j]) / 2; best = Math.max(best, s / w); } return +(10 * Math.log10(best || 1e-12)).toFixed(1); };

    // ---- the minute to hear: each crosses in front of you from left to right (or comes, or passes behind), 0.6 s of silence between
    const all = [], text = []; let at = 0.4;
    const scene = (secs, words, floor, mk, move) => { stage('clearing', 12.5, 20.5); tex(floor); const e = mk(); log = []; const t0 = T; for (let i = 0; i < secs * 30; i++) { T += 1 / 30; G.time += 1 / 30; move(e, i / 30, 1 / 30); animFrame(); } for (const s of log) all.push(Object.assign({}, s, { t: s.t - t0 + at })); text.push([at, words, log.length]); at += secs + 0.6; };
    const man = (o) => () => put(Object.assign({ kind: 'npc', id: 'townsman', sprite: 'townsman', name: 'x' }, o || {}), 1.6, -2), foe = (type, f, s) => () => put({ kind: 'enemy', type }, f, s), across = (v) => (e, t, dt) => { e.x += v * dt; };
    scene(3.6, 'a townsman on stone, crossing from left to right', 't_stone', man(), across(1.15));
    scene(3.6, 'the same man on boards', 't_wood', man(), across(1.15));
    scene(3.6, 'on grass', 't_grass', man(), across(1.15));
    scene(3.6, 'in shallow water', 't_shallows', man(), across(1.15));
    scene(3, 'a child on stone', 't_stone', man({ sprite: 'd182_oak_kid1' }), across(1.3));
    scene(4, 'a Carillon Legionnaire in plate, on stone', 't_stone', foe('legionnaire', 1.8, -2.2), across(1.1));
    scene(3.2, 'a hound, close behind you, from right to left', 't_stone', foe('hound', -1.8, 3), (e, t, dt) => { e.x -= 2 * dt; });
    scene(17, 'the Steam Golem, coming on from far off (about seventeen cells) to your feet', 't_stone', foe('golem', 17, 0.6), (e, t, dt) => { e.y += 0.95 * dt; });
    scene(6, 'the Aegis, passing before you', 't_stone', () => put({ kind: 'enemy', type: 'aegis' }, 2.4, -2.8), across(0.95));
    { const show = FIGHTS225.show; let u = 0, on = false; FIGHTS225.show = (e) => (e.def && e.def.own === 'warden' ? { mv: on ? 'step' : 'still', u } : show(e));
      scene(6, 'the Chord-Warden, five strides: a block of stone, set down', 't_marble', foe('warden', 4, 1), (e, t, dt) => { const k = t % 1.2; on = k < 0.7; u = on ? k / 0.7 : 0; if (on && u < 0.6) e.y += 0.56 / 0.42 * dt; }); FIGHTS225.show = show; }
    const demo = await master(all, at + 0.8);

    // ---- what it costs, and how loud it is
    const cost = {}, minute = async (name, map, x, y, before, own) => { stage(map, x, y, true); if (before) before(); log = []; const s0 = STEPS225.stats(), t0 = T; const p = G.player; for (let i = 0; i < 60 * 60; i++) { p.hp = p.hpMax = 9999; T += 1 / 60; Engine.cam.x = x; Engine.cam.y = y; if (G.state !== 'play') G.state = 'play'; try { update(1 / 60); } catch (e) { /* the place's own */ } if (G.mapId !== map) break; animFrame(); }
      const s1 = STEPS225.stats(), n = log.length, sec = {}; for (const s of log) { sec[Math.floor(s.t - t0)] = (sec[Math.floor(s.t - t0)] || 0) + 1; } const list = log.map((s) => Object.assign({}, s, { t: s.t - t0 })), a = await master([], 60, own), b = await master(list, 60, own), c = await master(list, 60);
      const people = G.ents.filter((e) => STEPS225.kindOf(e) && !e.hidden && !e.dead).length, near = G.ents.filter((e) => STEPS225.kindOf(e) && !e.hidden && !e.dead && Math.hypot(e.x - x, e.y - y) < 14).length;
      cost[name] = { map: G.mapId, walkers: people, near, perSecond: +(n / 60).toFixed(2), busiest: Math.max(0, ...Object.values(sec)), thinned: s1.thinned - s0.thinned, msFrame: +((s1.ms - s0.ms) / (s1.ticks - s0.ticks)).toFixed(4), worstMs: +s1.worst.toFixed(1), ownAlone: rms(a), withAll: rms(b), othersAlone: rms(c), loudestOwn: top(a), loudestOthers: top(c) }; };
    const O = G.maps.oakhaven, folk = O.entities.filter((e) => e.kind === 'npc'), mid = folk.slice().sort((a, b) => folk.filter((q) => Math.hypot(q.x - b.x, q.y - b.y) < 9).length - folk.filter((q) => Math.hypot(q.x - a.x, q.y - a.y) < 9).length)[0];
    G.tod = 0.5; await minute('Oakhaven, where most people are', 'oakhaven', mid.x + 0.6, mid.y + 0.6, null, 'stone');
    await minute('forty walkers put in the square', 'oakhaven', mid.x + 0.6, mid.y + 0.6, () => { for (let i = 0; i < 40; i++) { const e = put({ kind: 'npc', id: 'townsman', sprite: ['townsman', 'townswoman', 'd182_oak_kid1', 'd182_oak_carter'][i % 4], name: 'x' }, 1 + (i % 8), ((i / 8) | 0) * 2 - 4); e._w = i; } const af = animFrame; let k = 0; window.__af = af; animFrame = function () { k++; for (const e of G.ents) if (e._w != null) { const q = (k / 60 + e._w * 0.31) % 4 < 2 ? 1 : -1; e.x += Math.cos(e._w) * 1.1 / 60 * q; e.y += Math.sin(e._w) * 1.1 / 60 * q; } return af.apply(this, arguments); }; }, 'stone');
    animFrame = window.__af;
    const H = G.maps.cantabile_harbour, hf = H.entities.filter((e) => e.kind === 'npc'), hm = hf[Math.floor(hf.length / 2)]; await minute('the harbour', 'cantabile_harbour', hm.x + 0.6, hm.y + 0.6, null, 'stone');
    await minute('six foes at you', 'clearing', 12.5, 20.5, () => { for (let i = G.ents.length - 1; i >= 0; i--) G.ents.splice(i, 1); for (const [k, f, s] of [['legionnaire', 6, 0], ['proctor', 5, 3], ['proctor', -5, 1], ['hound', 6, -3], ['hound', -4, -4], ['golem', 9, 2]]) { const e = put({ kind: 'enemy', type: k }, f, s); e.hp = e.hpMax = 1e6; e._w = 1; } let k = 0; const af = animFrame; window.__af = af;
      animFrame = function () { if (++k % 240 === 0) G.ents.forEach((e, i) => { if (e._w) { const a = i + k; e.x = 12.5 + Math.cos(a) * 6; e.y = 20.5 + Math.sin(a) * 6; e.state = 'chase'; e.alertT = 99; } }); return af.apply(this, arguments); }; }, 'grass');
    animFrame = window.__af;
    const pack = (a) => { const o = new Int16Array(a.L.length * 2); for (let i = 0; i < a.L.length; i++) { o[2 * i] = Math.max(-1, Math.min(1, a.L[i])) * 32767; o[2 * i + 1] = Math.max(-1, Math.min(1, a.R[i])) * 32767; } let s = ''; const u = new Uint8Array(o.buffer); for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode.apply(null, u.subarray(i, i + 0x8000)); return btoa(s); };
    let pk = 0; for (const c of [demo.L, demo.R]) for (const v of c) pk = Math.max(pk, Math.abs(v));
    const lift = 0.7 / pk; for (const c of [demo.L, demo.R]) for (let i = 0; i < c.length; i++) c[i] *= lift;
    return { pcm: pack(demo), SR: demo.SR, text, cost, lift: +(20 * Math.log10(lift)).toFixed(1), stats: STEPS225.stats() };
  });
  await browser.close();
  const raw = OUT.replace(/\.\w+$/, '') + '.raw'; fs.writeFileSync(raw, Buffer.from(r.pcm, 'base64'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-f', 's16le', '-ar', String(r.SR), '-ac', '2', '-i', raw, '-b:a', '160k', OUT]); fs.unlinkSync(raw);
  const t = r.text.map(([a, w, n]) => String(Math.floor(a / 60)) + ':' + (a % 60).toFixed(1).padStart(4, '0') + '  ' + w + ' (' + n + ' steps)').join('\n');
  fs.writeFileSync(OUT.replace(/\.\w+$/, '') + '.txt', 'What is heard, at which second (everything turned up together by ' + r.lift + ' dB; against each other they are as in the game)\n\n' + t + '\n');
  console.log(t); console.log('turned up by ' + r.lift + ' dB'); console.log(JSON.stringify(r.cost, null, 1)); console.log(JSON.stringify(r.stats));
})().catch((e) => { console.error(e); process.exit(1); });
