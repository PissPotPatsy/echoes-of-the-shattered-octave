// node speed.js <url> <out.json> [throttle=4] [seconds=6] [configs=classic-low,classic-medium,3d-medium] [scenes=...]
// A repeatable speed measurement: the load, then real frames (the game's own loop) in fixed scenes, with the CPU slowed
// to stand for a phone or an old laptop. The CPU profile says which file and which function the time goes to.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs');
const [url, outFile, thr = '4', secs = '6', cfgArg = 'classic-low,classic-medium,3d-medium', scArg = 'oakhaven,tavern,deepwoods,quarry'] = process.argv.slice(2);
const SCENES = { oakhaven: ['oakhaven', 23.5, 6.5, Math.PI / 2, 0.5], tavern: ['tavern', 8.5, 10.5, -1.57, 0.85], deepwoods: ['deepwoods', 27.5, 30.5, -1.57, 0.95], quarry: ['quarry', null, null, 0, 0.4], rite: ['oakhaven', 23.5, 12.5, Math.PI / 2, 0.02],
  // (8 Dec 2026: the places peopled since)
  harbour: ['cantabile_harbour', null, null, 0, 0.5], halls: ['p100_halls', null, null, 0, 0.5], grove: ['whispergrove', null, null, 0, 0.5], combe: ['p22_combe', null, null, 0, 0.5], redoubt: ['p114_redoubt', null, null, 0, 0.5], boar: ['tavern', 8.5, 10.5, -1.57, 0.8],
  // (9 Dec 2026: the work of 8 Dec; a sixth field names the extra a scene's map belongs to, started first)
  orgroad: ['p179_road', 10.5, 32.5, 0, 12 / 24, 'organum'], orgcity: ['p179_city', 196.5, 100.5, 0, 12 / 24, 'organum'],
  orgoffice: ['p179_city', 196.5, 113, -Math.PI / 2, 12 / 24, 'organum'], orgchapel: ['p179_chapel', null, null, 0, 12.15 / 24, 'organum'],
  valcombe: ['p180_valley', null, null, 0, 12 / 24, 'valley'], valband: ['p180_valley', 24.5, 268, -Math.PI / 2, 12 / 24, 'valley'],
  scriptorium: ['lib_scriptorium', null, null, 0, 11 / 24], yard: ['cantabile_harbour', 33.5, 49.5, -Math.PI / 2, 11 / 24], mole: ['cantabile_harbour', 60.5, 52.5, 0, 11 / 24],
  // (12 Dec 2026, Phase 190: the Kestrel's crash in the Deep Woods: along the furrow, at the wreck, the torn roof from the south)
  furrow: ['deepwoods', 28.35, 24.6, 1.80, 0.5], wreck: ['deepwoods', 26.9, 39.0, 2.05, 0.5], roof: ['deepwoods', 29.5, 17.5, -1.9, 0.5],
  boarsup: ['tavern', 8.5, 10.5, -1.57, 18.5 / 24], oaksup: ['oakhaven', 23.5, 6.5, Math.PI / 2, 18.5 / 24], graves: ['oakhaven', 64, 51.5, Math.PI / 2, 14 / 24] };
const base = (u) => (u || '').split('?')[0].split('/').pop() || '(none)';
function fold(profile) {
  const self = new Map(), byId = new Map(); for (const n of profile.nodes) byId.set(n.id, n);
  const dt = profile.timeDeltas, sm = profile.samples; for (let i = 0; i < sm.length; i++) self.set(sm[i], (self.get(sm[i]) || 0) + (dt[i] || 0));
  const files = {}, fns = {}; let total = 0, idle = 0;
  for (const [id, us] of self) { const n = byId.get(id), cf = n.callFrame, f = base(cf.url), name = cf.functionName || '(anonymous)';
    if (name === '(idle)') { idle += us; continue; } total += us;
    const key = cf.url ? f : name; files[key] = (files[key] || 0) + us; const k2 = (cf.url ? f + ':' + (cf.lineNumber + 1) : '') + ' ' + name; fns[k2] = (fns[k2] || 0) + us; }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, +(v / 1000).toFixed(1)]);
  // the same again for the game's step alone (everything under the harness's own wrapper of update)
  const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const sFiles = {}, sFns = {}; let sTotal = 0;
  for (const [id, us] of self) { let n = id, under = false; while (n != null) { if (byId.get(n).callFrame.functionName === '__stepTop') { under = true; break; } n = parent.get(n); } if (!under) continue;
    const cf = byId.get(id).callFrame, f = base(cf.url), name = cf.functionName || '(anonymous)'; sTotal += us; const key = cf.url ? f : name; sFiles[key] = (sFiles[key] || 0) + us; const k2 = (cf.url ? f + ':' + (cf.lineNumber + 1) : '') + ' ' + name; sFns[k2] = (sFns[k2] || 0) + us; }
  return { busyMs: +(total / 1000).toFixed(0), idleMs: +(idle / 1000).toFixed(0), files: top(files, 40), fns: top(fns, 40), step: { ms: +(sTotal / 1000).toFixed(0), files: top(sFiles, 40), fns: top(sFns, 40) } };
}
(async () => {
  const out = { url, throttle: +thr, seconds: +secs, when: new Date().toISOString(), load: {}, runs: [] };
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const cfg of cfgArg.split(',')) {
    const [view, preset] = cfg.split('-');
    const ctx = await browser.newContext({ viewport: { width: +(process.env.VW || 1280), height: +(process.env.VH || 720) } }); const page = await ctx.newPage(); const cdp = await ctx.newCDPSession(page);
    const errs = []; page.on('pageerror', (e) => errs.push(e.message));
    page.setDefaultTimeout(600000);
    await page.addInitScript((view) => { try { localStorage.setItem('octave.extras17.v1', JSON.stringify({ v: 2, ack: 1, done: 1, w: 1, res: {} })); } catch (e) { /* none */ } try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: view === '3d' ? 'on' : 'off', cap: 80 })); } catch (e) { /* none */ } if (view === '3d') window.__r3d21 = { automation: true, force: true }; }, view);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
    let reqs = 0, bytes = 0, jsReqs = 0, jsBytes = 0; page.on('response', async (r) => { try { const b = (await r.body()).length; reqs++; bytes += b; if (/\.js(\?|$)/.test(r.url())) { jsReqs++; jsBytes += b; } } catch (e) { /* none */ } });
    await cdp.send('Performance.enable');
    const t0 = Date.now();
    await page.goto(url + '/index.html?nosw=1' + (process.env.LATEART ? '&lateart=' + process.env.LATEART : ''), { timeout: 900000 });
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 600000 });
    const tTitle = Date.now() - t0;
    const pm = Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
    if (!out.load[view]) out.load[view] = { toTitleMs: tTitle, requests: reqs, bytes, jsRequests: jsReqs, jsBytes, scriptS: +pm.ScriptDuration.toFixed(2), taskS: +pm.TaskDuration.toFixed(2), heapMB: +(pm.JSHeapUsedSize / 1048576).toFixed(0) };
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    const t1 = Date.now();
    await page.waitForSelector('#btn-new', { state: 'attached' }); await page.waitForTimeout(1500); await hit('#btn-new'); await page.waitForSelector('#cname', { state: 'attached' }); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { timeout: 600000 });
    out.load[view].toPlayMs = out.load[view].toPlayMs || (Date.now() - t1);
    await page.evaluate((preset) => {
      PRESETS.apply(preset);
      // split the frame: the game's step, the picture, the HUD
      const T = window.__T = { update: 0, render: 0, hud: 0, frames: [], n: 0, last: 0, steps: 0 };
      const u0 = update; update = function __stepTop() { const a = performance.now(); const r = u0.apply(this, arguments); T.update += performance.now() - a; T.steps++; return r; };
      const r0 = Engine.render; Engine.render = function () { const a = performance.now(); const r = r0.apply(this, arguments); T.render += performance.now() - a; return r; };
      const h0 = drawHUD; drawHUD = function () { const a = performance.now(); const r = h0.apply(this, arguments); T.hud += performance.now() - a; return r; };
      const tick = (now) => { if (T.last) T.frames.push(now - T.last); T.last = now; requestAnimationFrame(tick); }; requestAnimationFrame(tick);
    }, preset);
    for (const sc of scArg.split(',')) {
      const S = SCENES[sc]; if (!S) continue;
      // ARRIVE=1: profile the arrival itself (the extra's start, loadMap and the first seconds), not the settled place
      const arrive = !!process.env.ARRIVE;
      if (arrive) { await page.evaluate(() => { const T = window.__T; T.update = T.render = T.hud = 0; T.frames.length = 0; T.steps = 0; T.last = 0; }); await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
      const info = await page.evaluate(([id, x, y, d, tod, extra]) => {
        const a0 = performance.now();
        try { closeModal(); } catch (e) { /* none */ }
        // an extra's maps exist only while it runs (EXTRAS17.start puts Book One aside); quit another first
        if (extra && EXTRAS17.inExtra() !== extra) { if (EXTRAS17.inExtra()) EXTRAS17.quit(); G.state = 'title'; EXTRAS17.start(extra); try { closeModal(); hide('#event'); } catch (e) { /* none */ } }
        if (!extra && typeof EXTRAS17 !== 'undefined' && EXTRAS17.inExtra()) { EXTRAS17.quit(); }
        if (x == null) { const sp = G.maps[id].spawn; loadMap(id, { x: sp.x, y: sp.y, dir: sp.dir || 0 }); } else loadMap(id, { x, y, dir: d });   // (8 Dec 2026: {} left the camera at NaN)
        // (9 Dec 2026: this line had slipped behind the comment above, so no scene's hour was ever set)
        G.state = 'play'; G.fadeT = 0; G.tod = tod; G.player.hp = G.player.maxHp = 9999;
        if (x != null) { Engine.cam.dir = d; }
        return { map: G.map.id, w: G.map.w, h: G.map.h, ents: G.ents.length, hour: +(G.tod * 24).toFixed(2), cam: [+Engine.cam.x.toFixed(1), +Engine.cam.y.toFixed(1)], loadMs: +(performance.now() - a0).toFixed(0), scale: Engine.getScale ? Engine.getScale() : null, r3d: typeof R3D21 !== 'undefined' && R3D21.active ? !!R3D21.active() : null };
      }, S);
      if (!arrive) await page.waitForTimeout(+(process.env.SETTLE || 1500));
      if (!arrive) { await page.evaluate(() => { const T = window.__T; T.update = T.render = T.hud = 0; T.frames.length = 0; T.steps = 0; T.last = 0; });
        await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 500 }); await cdp.send('Profiler.start'); }
      await page.waitForTimeout(+secs * 1000);
      const { profile } = await cdp.send('Profiler.stop');
      const t = await page.evaluate(() => { const T = window.__T, f = T.frames.slice().sort((a, b) => a - b), n = f.length || 1; return { frames: f.length, medMs: f[n >> 1] || 0, p95Ms: f[Math.min(n - 1, Math.floor(n * 0.95))] || 0, updateMs: T.update / n, renderMs: T.render / n, hudMs: T.hud / n, stepsPerFrame: T.steps / n }; });
      const r = { cfg, scene: sc, info, fps: +(t.frames / +secs).toFixed(1), medMs: +t.medMs.toFixed(1), p95Ms: +t.p95Ms.toFixed(1), updateMs: +t.updateMs.toFixed(2), renderMs: +t.renderMs.toFixed(2), hudMs: +t.hudMs.toFixed(2), stepsPerFrame: +t.stepsPerFrame.toFixed(2), prof: fold(profile) };
      out.runs.push(r);
      console.log(`${cfg} ${sc}: ${r.fps} fps, frame med ${r.medMs} p95 ${r.p95Ms} ms; update ${r.updateMs} render ${r.renderMs} hud ${r.hudMs} (steps/frame ${r.stepsPerFrame}); ents ${info.ents} hour ${info.hour} cam ${info.cam} load ${info.loadMs} ms`);
    }
    if (errs.length) console.log('page errors: ' + errs.slice(0, 3).join(' | '));
    await ctx.close();
  }
  console.log('load: ' + JSON.stringify(out.load));
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
