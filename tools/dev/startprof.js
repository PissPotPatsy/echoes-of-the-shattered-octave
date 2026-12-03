// node startprof.js <url> <out.json> [throttle=4]
// What the start of a new game costs: the processor is slowed (4x stands for a phone or an old laptop), the title is
// reached, the waiting paintings (js/lateart.js) are let finish, and then only the stretch from pressing Begin to
// standing in the world is profiled. Prints the files and the functions the time went to.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright'); const fs = require('fs');
const [url, outFile, thr = '4'] = process.argv.slice(2);
const base = (u) => (u || '').split('?')[0].split('/').pop() || '(none)';
function fold(profile) {
  const self = new Map(), byId = new Map(); for (const n of profile.nodes) byId.set(n.id, n);
  const dt = profile.timeDeltas, sm = profile.samples; for (let i = 0; i < sm.length; i++) self.set(sm[i], (self.get(sm[i]) || 0) + (dt[i] || 0));
  const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const files = {}, fns = {}, incl = {}; let total = 0;
  for (const [id, us] of self) {
    const n = byId.get(id), cf = n.callFrame, name = cf.functionName || '(anonymous)'; if (name === '(idle)') continue; total += us;
    const key = cf.url ? base(cf.url) : name; files[key] = (files[key] || 0) + us;
    const k2 = (cf.url ? base(cf.url) + ':' + (cf.lineNumber + 1) : '') + ' ' + name; fns[k2] = (fns[k2] || 0) + us;
    // inclusive time per named function (each counted once per sample path)
    const seen = new Set(); let p = id; while (p != null) { const c = byId.get(p).callFrame; const k3 = (c.url ? base(c.url) + ':' + (c.lineNumber + 1) : '') + ' ' + (c.functionName || '(anonymous)'); if (!seen.has(k3)) { seen.add(k3); incl[k3] = (incl[k3] || 0) + us; } p = parent.get(p); }
  }
  const top = (o, n) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n).map(([k, v]) => [k, +(v / 1000).toFixed(0)]);
  return { busyMs: +(total / 1000).toFixed(0), files: top(files, 25), fns: top(fns, 30), inclusive: top(incl, 60) };
}
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } }); const page = await ctx.newPage(); page.setDefaultTimeout(900000);
  await page.addInitScript(() => { try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'off', cap: 80 })); } catch (e) { /* */ } });
  const cdp = await ctx.newCDPSession(page); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  await page.goto(url + '/index.html?nosw=1' + (process.env.LATEART ? '&lateart=' + process.env.LATEART : ''));
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 250 });
  await page.waitForFunction(() => typeof LATEART === 'undefined' || LATEART.pending().length === 0, null, { polling: 250 });
  const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await page.locator('#cname').fill('Wren Ashby'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await page.waitForTimeout(1500);
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  const t0 = Date.now();
  await hit('#c-go'); await hit('#btn-intro-skip'); await page.waitForFunction(() => G.state === 'play', null, { polling: 100 });
  // and the first two seconds standing in the world (the first frames build what is first seen)
  await page.waitForTimeout(2000);
  const ms = Date.now() - t0;
  const { profile } = await cdp.send('Profiler.stop');
  const out = { url, throttle: +thr, startToPlayPlus2sMs: ms, ...fold(profile) };
  fs.writeFileSync(outFile, JSON.stringify(out, null, 1));
  console.log('start to play + 2 s: ' + ms + ' ms; busy ' + out.busyMs + ' ms');
  console.log('files: ' + out.files.slice(0, 14).map(([k, v]) => k + ' ' + v).join(', '));
  console.log('inclusive:\n  ' + out.inclusive.slice(0, 45).map(([k, v]) => v + '  ' + k).join('\n  '));
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
