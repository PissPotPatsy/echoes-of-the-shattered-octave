// PREVIEW_URL=http://127.0.0.1:<port> node tools/dev/buildprof.js [throttle=4] [builds=1]   (WARM=1: one build first, untimed)
// The world's build (buildAllMaps) alone, at the title, with the processor slowed: the time per build, and where it went,
// by the hook that was building (the 77 files that add to the world each wrap buildAllMaps), by file and by function.
// Cold (the default) is the first build after the page loads, as a player gets it. Kept from Phase 135.
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const url = process.env.PREVIEW_URL || 'http://127.0.0.1:8000', [thr = '4', reps = '1'] = process.argv.slice(2);
const base = (u) => (u || '').split('?')[0].split('/').pop();
(async () => {
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } }); const p = await ctx.newPage(); p.setDefaultTimeout(900000);
  await p.addInitScript(() => { try { localStorage.setItem('octave.r3d21.v1', JSON.stringify({ mode: 'off', cap: 80 })); } catch (e) {} });
  await p.goto(url + '/index.html?nosw=1');
  await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { polling: 250 });
  await p.waitForFunction(() => typeof LATEART === 'undefined' || LATEART.pending().length === 0, null, { polling: 250 });
  if (process.env.WARM === '1') await p.evaluate(() => { buildAllMaps(); }); // warm
  const cdp = await ctx.newCDPSession(p); await cdp.send('Emulation.setCPUThrottlingRate', { rate: +thr });
  await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); await cdp.send('Profiler.start');
  const times = await p.evaluate((n) => { const t = []; for (let i = 0; i < n; i++) { const a = performance.now(); buildAllMaps(); t.push(Math.round(performance.now() - a)); } return t; }, +reps);
  const { profile } = await cdp.send('Profiler.stop');
  const byId = new Map(profile.nodes.map(n => [n.id, n])); const parent = new Map(); for (const n of profile.nodes) for (const c of n.children || []) parent.set(c, n.id);
  const self = new Map(); for (let i = 0; i < profile.samples.length; i++) self.set(profile.samples[i], (self.get(profile.samples[i]) || 0) + (profile.timeDeltas[i] || 0));
  // attribute each sample to the innermost buildAllMaps wrapper on its stack (its "layer"), and to file
  const layer = {}, files = {}, fns = {}; let total = 0;
  for (const [id, us] of self) {
    const n = byId.get(id); if (n.callFrame.functionName === '(idle)' || n.callFrame.functionName === '(program)') continue; total += us;
    let q = id, L = '(none)'; while (q != null) { const cf = byId.get(q).callFrame; if (cf.functionName === 'buildAllMaps') { L = base(cf.url) + ':' + (cf.lineNumber + 1); break; } q = parent.get(q); }
    layer[L] = (layer[L] || 0) + us; const f = base(n.callFrame.url) || n.callFrame.functionName; files[f] = (files[f] || 0) + us; const fk = (base(n.callFrame.url)||'') + ':' + (n.callFrame.lineNumber + 1) + ' ' + (n.callFrame.functionName || '(anon)'); fns[fk] = (fns[fk] || 0) + us;
  }
  const top = (o, k) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, k).map(([a, v]) => (v / 1000 / reps).toFixed(0).padStart(6) + '  ' + a).join('\n');
  console.log('buildAllMaps ms per call (throttle ' + thr + '):', times, ' sampled busy per call', (total / 1000 / reps).toFixed(0));
  console.log('--- own time per hook layer (ms per call)\n' + top(layer, 45));
  console.log('--- self time per file (ms per call)\n' + top(files, 25)); console.log('--- self time per function\n' + top(fns, 40));
  await b.close();
})().catch(e => { console.error(e); process.exit(1); });
