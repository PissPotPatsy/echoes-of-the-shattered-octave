// tools/sound207/levels.js — Phase 207: how loud each recorded sound plays against the synthesized sound it replaces,
// measured through the game's own master (an analyser on Audio_.master), in a real page.
//   PREVIEW_URL=http://127.0.0.1:3908 node tools/sound207/levels.js [--json out.json]
// For each key and take group: the loudest 100 ms RMS of the sound, averaged over six calls, synth and recorded, and
// the gain that would make the recording sit as loud as the synth.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await (await browser.newContext()).newPage();
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3908') + '/index.html?nosw=1');
  await page.waitForFunction(() => typeof Audio_ !== 'undefined' && typeof SOUND207 !== 'undefined' && typeof G !== 'undefined', null, { timeout: 120000 });
  const RAW = !process.argv.includes('--mixed');   // --mixed: measure with the table's gains (the check)
  const res = await page.evaluate(async (mixed) => {
    Audio_.init(); Audio_.resume();
    const ctx = Audio_.ctx; await ctx.resume();
    for (let i = 0; i < 200 && SOUND207.stats().loaded + SOUND207.stats().failed < SOUND207.stats().total; i++) await new Promise((r) => setTimeout(r, 100));
    const an = ctx.createAnalyser(); an.fftSize = 2048; const sink = ctx.createGain(); sink.gain.value = 0;
    Audio_.master.connect(an); an.connect(sink).connect(ctx.destination);
    const buf = new Float32Array(an.fftSize);
    const measure = async (fn) => {
      await new Promise((r) => setTimeout(r, 250));
      const frames = []; fn();
      const t0 = performance.now();
      while (performance.now() - t0 < 1400) { an.getFloatTimeDomainData(buf); let s = 0; for (const v of buf) s += v * v; frames.push(s / buf.length); await new Promise((r) => setTimeout(r, 20)); }
      let best = 0; for (let i = 0; i + 4 < frames.length; i++) { const m = (frames[i] + frames[i + 1] + frames[i + 2] + frames[i + 3] + frames[i + 4]) / 5; if (m > best) best = m; }
      return Math.sqrt(best);
    };
    const KEYS = { step: [['stone'], ['grass'], ['wood'], ['water']], swing: [[{ speed: 0.42 }], [{ twoHanded: true }]],
      hit: [[{ def: { sprite: 'legionnaire' } }, { type: 'iron' }], [{ def: { sprite: 'legionnaire' } }, { blunt: true }], [{ def: {} }, { type: 'iron' }], [{ def: {} }, { blunt: true }]],
      hurt: [[]], bow: [[]], door: [[]], creak: [[]], pickup: [[]], ui: [[]], shatter: [[]], rat: [[]], bird: [[]], thunder: [[]], rain: [[]] };
    const out = [];
    for (const k in KEYS) for (const args of KEYS[k]) {
      const grp = SOUND207.group(k, args); const r = { key: k, group: grp, synth: 0, rec: 0 };
      Audio_.setRecorder(null);
      for (let n = 0; n < 4; n++) r.synth += (await measure(() => Audio_.sfx[k](...args))) / 4;
      Audio_.setRecorder(SOUND207.play); const gk = k + '|' + grp, saved = SOUND207.GAIN[gk]; if (!mixed) SOUND207.GAIN[gk] = 1;
      // the recording straight into the effects bus, as js/audio.js hands it (other modules' wraps, such as the weather's
      // own rain, can skip a key while their own sound plays)
      for (let n = 0; n < 6; n++) r.rec += (await measure(() => SOUND207.play(k, args, Audio_.sfxBus, ctx))) / 6;
      SOUND207.GAIN[gk] = saved;
      r.db = 20 * Math.log10(r.rec / r.synth); r.gain = r.synth / r.rec; out.push(r);
    }
    return { out, stats: SOUND207.stats(), state: ctx.state, rate: ctx.sampleRate };
  }, !RAW);
  console.log('context', res.state, res.rate, 'loaded', res.stats.loaded, '/', res.stats.total, 'failed', res.stats.failed);
  for (const r of res.out) console.log(`${r.key.padEnd(8)} ${String(r.group).padEnd(12)} synth ${(20 * Math.log10(r.synth + 1e-9)).toFixed(1)} dB  rec ${(20 * Math.log10(r.rec + 1e-9)).toFixed(1)} dB  diff ${r.db.toFixed(1)} dB  gain ${r.gain.toFixed(2)}`);
  const j = process.argv.indexOf('--json'); if (j > 0) require('fs').writeFileSync(process.argv[j + 1], JSON.stringify(res.out, null, 1));
  await browser.close();
})();
