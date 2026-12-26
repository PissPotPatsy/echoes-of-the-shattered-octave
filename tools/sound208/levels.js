// tools/sound208/levels.js — Phase 208: how loud each background sound plays.
//   PREVIEW_URL=http://127.0.0.1:3908 node tools/sound208/levels.js [--json out.json]
// Rendered offline (OfflineAudioContext, 6 s each), so nothing else in the game is heard and the figures repeat.
// 1. Driven beds (rain, wind, the surf): the synthesized layer as js/spatial-audio.js and js/cantabile17.js build it,
//    at gain 1 and the filter its owner sets, against the recorded takes through the same filter: K = synth / recorded,
//    the factor js/ambience208.js applies so a recording sits where the synth sat.
// 2. Placed beds (river, fire, crickets, woods, drip, deep) and the bird calls: their RMS at LEVEL, as dB at the
//    game's master (the effects bus and master gains read from the page), beside the footstep on stone for scale.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext()).newPage();
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3908') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Audio_ !== 'undefined' && typeof AMBIENCE208 !== 'undefined', null, { timeout: 120000 });
  const res = await page.evaluate(async () => {
    Audio_.init(); const live = Audio_.ctx;
    const busGain = Audio_.sfxBus.gain.value, masterGain = Audio_.master.gain.value;
    const SR = 48000, SECS = 6;
    const CL = AMBIENCE208.CLIPS;
    const load = async (ctx, p) => ctx.decodeAudioData(await (await fetch(p)).arrayBuffer());
    const rms = (b) => { const d = b.getChannelData(0); let s = 0; const a = Math.floor(d.length * 0.1); for (let i = a; i < d.length; i++) s += d[i] * d[i]; return Math.sqrt(s / (d.length - a)); };
    let seed = 7; const r = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
    async function render(build) { const ctx = new OfflineAudioContext(1, SR * SECS, SR); await build(ctx); return rms(await ctx.startRendering()); }
    const noise = (ctx) => { const b = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = r() * 2 - 1; const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; return s; };
    const brown = (ctx) => { const len = ctx.sampleRate * 3, b = ctx.createBuffer(1, len, ctx.sampleRate), d = b.getChannelData(0); let last = 0, sd = 11; for (let i = 0; i < len; i++) { sd = (sd * 16807) % 2147483647; const w = sd / 2147483647 * 2 - 1; last = (last + 0.05 * w) / 1.05; d[i] = last * 3.4; } const s = ctx.createBufferSource(); s.buffer = b; s.loop = true; return s; };
    const filt = (ctx, type, f, q) => { const n = ctx.createBiquadFilter(); n.type = type; n.frequency.value = f; if (q != null) n.Q.value = q; return n; };
    async function rec(ctx, name, chainEnd) {      // a bed's takes end to end, as js/ambience208.js chains them
      let t = 0, i = 0; const list = CL.beds[name];
      const bufs = await Promise.all(list.map((p) => load(ctx, p)));
      while (t < SECS) { const b = bufs[i++ % bufs.length], s = ctx.createBufferSource(); s.buffer = b; s.connect(chainEnd); s.start(t); t += b.duration - 0.6; }
    }
    const out = { driven: [], placed: [], calls: null, busGain, masterGain };
    // rain at the three cuts spatial-audio sets (outdoors, under a roof, under stone)
    for (const cut of [5200, 650, 300]) {
      const syn = await render(async (ctx) => { const s = noise(ctx), h = filt(ctx, 'highpass', 350), l = filt(ctx, 'lowpass', cut, 0.4); s.connect(h); h.connect(l); l.connect(ctx.destination); s.start(); });
      const re = await render(async (ctx) => { const l = filt(ctx, 'lowpass', cut, 0.5); l.connect(ctx.destination); await rec(ctx, 'rain', l); });
      out.driven.push({ bed: 'rain', cut, synth: syn, rec: re, K: syn / re });
    }
    { const syn = await render(async (ctx) => { const s = noise(ctx), b = filt(ctx, 'bandpass', 800, 1.1), l = filt(ctx, 'lowpass', 2600); s.connect(b); b.connect(l); l.connect(ctx.destination); s.start(); });
      const re = await render(async (ctx) => { const g = ctx.createGain(); g.connect(ctx.destination); await rec(ctx, 'wind', g); });
      out.driven.push({ bed: 'wind', cut: 18000, synth: syn, rec: re, K: syn / re }); }
    for (const [cut, rc] of [[620, 2400], [240, 700]]) {
      const syn = await render(async (ctx) => { const s = brown(ctx), l = filt(ctx, 'lowpass', cut, 0.4); s.connect(l); l.connect(ctx.destination); s.start(); });
      const re = await render(async (ctx) => { const l = filt(ctx, 'lowpass', rc, 0.5); l.connect(ctx.destination); await rec(ctx, 'sea', l); });
      out.driven.push({ bed: 'sea', cut: rc, synth: syn, rec: re, K: syn / re });
    }
    for (const name of ['river', 'fire', 'crickets', 'woods', 'drip', 'deep']) {
      const re = await render(async (ctx) => { const g = ctx.createGain(); g.gain.value = AMBIENCE208.LEVEL[name]; g.connect(ctx.destination); await rec(ctx, name, g); });
      out.placed.push({ bed: name, level: AMBIENCE208.LEVEL[name], db: 20 * Math.log10(re * busGain * masterGain + 1e-12) });
    }
    // the calls: the loudest 100 ms of each, at CALL_GAIN and a near bird (SPATIAL.mix gain about 0.6)
    { const ctx = new OfflineAudioContext(1, SR, SR); const pk = [];
      for (const c of CL.calls) { const b = await load(ctx, c.f), d = b.getChannelData(0), w = Math.floor(b.sampleRate * 0.1); let best = 0;
        for (let i = 0; i + w <= d.length; i += w / 4) { let s = 0; for (let j = i; j < i + w; j++) s += d[j] * d[j]; best = Math.max(best, s / w); }
        if (d.length < w) { let s = 0; for (const v of d) s += v * v; best = s / w; }
        pk.push(20 * Math.log10(Math.sqrt(best) * AMBIENCE208.CALL_GAIN * 0.6 * busGain * masterGain + 1e-12)); }
      pk.sort((a, b) => a - b); out.calls = { min: pk[0], median: pk[pk.length >> 1], max: pk[pk.length - 1] }; }
    return out;
  });
  const db = (v) => (20 * Math.log10(v + 1e-12)).toFixed(1);
  console.log('effects bus', res.busGain, 'master', res.masterGain);
  for (const d of res.driven) console.log(`${d.bed.padEnd(6)} cut ${String(d.cut).padStart(5)}  synth ${db(d.synth)} dB  recorded ${db(d.rec)} dB  K ${d.K.toFixed(2)}`);
  for (const p of res.placed) console.log(`${p.bed.padEnd(9)} LEVEL ${p.level}  ${p.db.toFixed(1)} dB at the master (RMS)`);
  console.log(`calls (loudest 100 ms, near): min ${res.calls.min.toFixed(1)}  median ${res.calls.median.toFixed(1)}  max ${res.calls.max.toFixed(1)} dB`);
  const j = process.argv.indexOf('--json'); if (j > 0) require('fs').writeFileSync(process.argv[j + 1], JSON.stringify(res, null, 1));
  await browser.close();
})();
