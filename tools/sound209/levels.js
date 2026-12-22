// tools/sound209/levels.js — Phase 209: each recorded group against the synth sound it replaces.
//   PREVIEW_URL=http://127.0.0.1:3908 node tools/sound209/levels.js [--json out.json]
// Offline (OfflineAudioContext), so nothing else is heard and the figures repeat. For each group: the loudest 100 ms of
// the synth (built as js/rigging12.js and js/cantabile17.js build it) and the median loudest 100 ms of the recorded
// takes at gain 1. The gain that puts the recording where the synth sat is synth / recorded. The lap has no synth:
// it is set to sit 6 dB under a gull.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await (await browser.newContext()).newPage();
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3908') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof FOLEY209 !== 'undefined', null, { timeout: 120000 });
  const res = await page.evaluate(async () => {
    const SR = 48000, CL = FOLEY209.CLIPS;
    const peak = (b) => { const d = b.getChannelData(0), w = Math.floor(SR * 0.1); let best = 0; for (let i = 0; i + w <= d.length; i += w / 4) { let s = 0; for (let j = i; j < i + w; j++) s += d[j] * d[j]; best = Math.max(best, s / w); } if (d.length < w) { let s = 0; for (const v of d) s += v * v; best = s / w; } return Math.sqrt(best); };
    async function synth(build, secs) { const ctx = new OfflineAudioContext(1, SR * (secs || 1.5), SR); build(ctx); return peak(await ctx.startRendering()); }
    let seed = 12345; const noise = (ctx) => { const n = ctx.sampleRate, b = ctx.createBuffer(1, n, n), d = b.getChannelData(0); for (let i = 0; i < n; i++) { seed = (seed * 1103515245 + 12345) & 0x7fffffff; d[i] = (seed / 0x3fffffff) - 1; } const s = ctx.createBufferSource(); s.buffer = b; return s; };
    const tone = (ctx, f0, f1, dur, gain, type) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type || 'triangle'; o.frequency.setValueAtTime(f0, 0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), dur); g.gain.setValueAtTime(0.0001, 0); g.gain.exponentialRampToValueAtTime(gain, 0.02); g.gain.exponentialRampToValueAtTime(0.0001, dur); o.connect(g); g.connect(ctx.destination); o.start(0); o.stop(dur + 0.05); };
    const burst = (ctx, dur, gain, lp) => { const s = noise(ctx), f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.setValueAtTime(lp || 1800, 0); f.frequency.exponentialRampToValueAtTime(200, dur); g.gain.setValueAtTime(gain, 0); g.gain.exponentialRampToValueAtTime(0.0001, dur); s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(0); s.stop(dur + 0.05); };
    const SYN = {
      gull: (ctx) => { const o = ctx.createOscillator(), g = ctx.createGain(), bp = ctx.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(900, 0); o.frequency.exponentialRampToValueAtTime(1500, 0.14); o.frequency.exponentialRampToValueAtTime(820, 0.42); bp.type = 'bandpass'; bp.frequency.value = 1500; bp.Q.value = 2.4; g.gain.setValueAtTime(0.0001, 0); g.gain.exponentialRampToValueAtTime(0.012, 0.05); g.gain.exponentialRampToValueAtTime(0.0001, 0.5); o.connect(bp); bp.connect(g); g.connect(ctx.destination); o.start(0); o.stop(0.55); },
      chain_creak: (ctx) => tone(ctx, 150, 96, 0.45, 0.035, 'sawtooth'), timber_tick: (ctx) => tone(ctx, 150, 96, 0.45, 0.035, 'sawtooth'),
      chain_snap: (ctx) => tone(ctx, 900, 300, 0.12, 0.08, 'square'), timber_groan: (ctx) => tone(ctx, 900, 300, 0.12, 0.08, 'square'),
      iron_crash: (ctx) => { burst(ctx, 0.9, 0.5, 2600); tone(ctx, 110, 40, 0.5, 0.2, 'triangle'); }, timber_fall: (ctx) => { burst(ctx, 0.9, 0.5, 2600); tone(ctx, 110, 40, 0.5, 0.2, 'triangle'); },
      line: (ctx) => { tone(ctx, 620, 190, 0.28, 0.1, 'sawtooth'); burst(ctx, 0.22, 0.12, 4000); },
      thud: (ctx) => { tone(ctx, 130, 55, 0.3, 0.16, 'triangle'); burst(ctx, 0.2, 0.1, 900); },
      splash: (ctx) => burst(ctx, 0.55, 0.22, 1400),
    };
    const out = {};
    for (const g of Object.keys(CL)) {
      const ctx = new OfflineAudioContext(1, SR, SR), pk = [];
      for (const p of CL[g]) { const b = await ctx.decodeAudioData(await (await fetch(p)).arrayBuffer()); pk.push(peak(b)); }
      pk.sort((a, b) => a - b); const rec = pk[pk.length >> 1];
      const syn = SYN[g] ? await synth(SYN[g]) : null;
      out[g] = { syn, rec, gain: syn ? syn / rec : null, now: FOLEY209.GAIN[g] };
    }
    // the gull is set where the Reach's calls sit, -41 dB on the bus (the synth gull, -53, was barely there); the lap 6 dB under it
    if (out.gull) out.gull.gain = Math.pow(10, -41 / 20) / out.gull.rec;
    if (out.gull && out.lap) out.lap.gain = out.gull.gain * out.gull.rec / out.lap.rec * 0.5;
    return out;
  });
  const db = (v) => (v ? (20 * Math.log10(v)).toFixed(1) : '   -');
  for (const [g, o] of Object.entries(res)) console.log(`${g.padEnd(13)} synth ${db(o.syn)} dB  recorded ${db(o.rec)} dB  gain ${o.gain.toFixed(3)}  (set ${o.now})`);
  const j = process.argv.indexOf('--json'); if (j > 0) require('fs').writeFileSync(process.argv[j + 1], JSON.stringify(res, null, 1));
  await browser.close();
})();
