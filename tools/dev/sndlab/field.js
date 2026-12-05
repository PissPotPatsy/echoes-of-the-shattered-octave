// The sound audit's field recorder (5 Dec 2026): starts a new game, walks into every map in turn, and records what the
// game actually sends out there (after the master gain and the hush) for a few seconds, then measures it: loudness,
// peak, clipping, clicks (a jump between two samples far bigger than the sound around it), and the drone's note.
//   PREVIEW_URL=http://127.0.0.1:8776 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node tools/dev/sndlab/field.js [secs] [filter]
// Prints one line a map, and a list of what looks wrong at the end. Writes nothing.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL0 = process.env.PREVIEW_URL || 'http://127.0.0.1:8776';
const SECS = Number(process.argv[2]) || 2.5, FILTER = process.argv[3] ? new RegExp(process.argv[3]) : null;

function measure(x, rate) {
  let peak = 0, sum = 0, clip = 0, clicks = 0;
  for (let i = 0; i < x.length; i++) { const a = Math.abs(x[i]); if (a > peak) peak = a; sum += x[i] * x[i]; if (a >= 0.999) clip++; }
  const rms = Math.sqrt(sum / Math.max(1, x.length));
  // a click: one sample-to-sample step bigger than 8 times the step size typical of the 10 ms around it, and audible
  const W = Math.round(rate * 0.01);
  for (let i = W; i < x.length - W; i += 1) {
    const d = Math.abs(x[i] - x[i - 1]); if (d < 0.02) continue;
    let s = 0; for (let k = i - W; k < i + W; k++) if (k !== i) s += Math.abs(x[k] - x[k - 1]);
    if (d > 8 * (s / (2 * W - 1)) + 0.01) { clicks++; i += W; }
  }
  // the strongest low tone between 60 and 260 Hz (the drone and its sub), by a plain DFT on a 1 s window
  let best = 0, bestHz = 0; const N = Math.min(x.length, rate), off = Math.max(0, x.length - N);
  for (let hz = 60; hz <= 260; hz += 0.5) { let re = 0, im = 0; const w = 2 * Math.PI * hz / rate; for (let n = 0; n < N; n += 2) { re += x[off + n] * Math.cos(w * n); im += x[off + n] * Math.sin(w * n); } const m = re * re + im * im; if (m > best) { best = m; bestHz = hz; } }
  const db = (v) => (v > 0 ? 20 * Math.log10(v) : -240);
  return { peak: db(peak), rms: db(rms), clip, clicks, low: bestHz };
}

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: 960, height: 600 } });
  const errors = []; page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(URL0 + '/?nosw=1');
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && !document.querySelector('#loading')?.classList.contains('on'), null, { timeout: 120000 });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill('Ear Tester'); await page.locator('#c-next').click(); await page.locator('.classlist button').first().click(); await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const choice = page.locator('#create-panel .list button').first(); if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');
  await page.evaluate(() => { Audio_.init(); Audio_.resume && Audio_.resume(); G.player.hp = 1e6; window.__noFoes = true; });
  const ids = await page.evaluate(() => Object.keys(G.maps));
  const list = ids.filter((id) => !FILTER || FILTER.test(id));
  const bad = [];
  console.log('maps', list.length, 'of', ids.length);
  for (const id of list) {
    const rec = await page.evaluate(async ([id, secs]) => {
      try {
        const m = G.maps[id]; let pos = null;
        if (m && m.spawn) pos = m.spawn; else if (m) { for (let y = 1; y < m.h - 1 && !pos; y++) for (let x = 1; x < m.w - 1 && !pos; x++) if (!m.isBlocked(x, y)) pos = { x: x + 0.5, y: y + 0.5 }; }
        loadMap(id, pos || undefined);
        for (const e of G.ents) if (e.kind === 'enemy') e.hidden = true;   // the place's own sound, not a fight
      } catch (e) { return { err: String(e && e.message || e) }; }
      const ctx = Audio_.ctx, node = Audio_.hushNode || Audio_.master, sp = ctx.createScriptProcessor(4096, 1, 1), chunks = [];
      await new Promise((r) => setTimeout(r, 900));   // the beds fade in
      sp.onaudioprocess = (ev) => chunks.push(new Float32Array(ev.inputBuffer.getChannelData(0)));
      node.connect(sp); sp.connect(ctx.destination);
      await new Promise((r) => setTimeout(r, secs * 1000));
      try { node.disconnect(sp); sp.disconnect(); } catch (e) { /* */ }
      let n = 0; for (const c of chunks) n += c.length; const out = new Float32Array(n); let o = 0; for (const c of chunks) { out.set(c, o); o += c.length; }
      let b = ''; const u8 = new Uint8Array(out.buffer); for (let i = 0; i < u8.length; i += 0x8000) b += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      return { b64: btoa(b), rate: ctx.sampleRate, note: Audio_.note, souls: (typeof SOULS91 !== 'undefined' ? SOULS91.noteOf(id) : 0), scene: G.maps[id] && G.maps[id].scene };
    }, [id, SECS]);
    if (rec.err) { console.log(id.padEnd(26), 'ERR', rec.err); bad.push(id + ': load error ' + rec.err); continue; }
    const buf = Buffer.from(rec.b64, 'base64'), x = new Float32Array(buf.buffer, buf.byteOffset, buf.length / 4), m = measure(x, rec.rate);
    let fold = rec.souls; while (fold >= 240) fold /= 2; while (fold && fold < 120) fold *= 2;
    const line = `${id.padEnd(26)} rms ${m.rms.toFixed(1).padStart(6)}  peak ${m.peak.toFixed(1).padStart(6)}  clip ${m.clip}  clicks ${m.clicks}  low ${String(m.low).padStart(5)} Hz  drone ${rec.note.toFixed(1)} (souls ${rec.souls})`;
    console.log(line);
    if (m.clip) bad.push(id + ': clips ' + m.clip + ' samples');
    if (m.clicks > 2) bad.push(id + ': ' + m.clicks + ' clicks');
    if (m.peak > -3) bad.push(id + ': peak ' + m.peak.toFixed(1) + ' dB');
    if (Math.abs(rec.note - fold) > 0.5) bad.push(id + ': drone ' + rec.note + ' not the realm note ' + fold);
  }
  console.log('\nERRORS', JSON.stringify(errors.slice(0, 8)));
  console.log('LOOKS WRONG (' + bad.length + ')'); for (const b of bad) console.log('  ' + b);
  await browser.close();
})().catch((e) => { console.error(e); process.exit(1); });
