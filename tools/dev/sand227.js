// The sand's own sounds, ten seconds of each, rendered as the game makes them (js/air227.js render), written to wav and measured.
//   PREVIEW_URL=http://127.0.0.1:3944 tools/dev/one-browser.sh timeout 400 node tools/dev/sand227.js OUTDIR
// then: python3 tools/dev/sand227.py OUTDIR   (level, the strongest notes, and what lies by 417 and its multiples)
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), fs = require('fs'), path = require('path'), OUT = process.argv[2] || '/tmp/sand227';
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const b = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), p = await b.newPage();
  await p.goto(process.env.PREVIEW_URL + '/js/air227.js'); await p.addScriptTag({ url: process.env.PREVIEW_URL + '/js/air227.js' }); await p.evaluate('window.AIR227 = AIR227');
  for (const k of ['tune', 'fifth', 'fourth', 'tritone']) {
    const s = await p.evaluate(async (k) => { const d = await AIR227.render(k, 10), i = new Int16Array(d.length); let clip = 0; for (let n = 0; n < d.length; n++) { if (Math.abs(d[n]) > 1) clip++; i[n] = Math.max(-1, Math.min(1, d[n])) * 32767; } let t = ''; const u = new Uint8Array(i.buffer); for (let n = 0; n < u.length; n += 8192) t += String.fromCharCode.apply(null, u.subarray(n, n + 8192)); return { b: btoa(t), clip }; }, k);
    const d = Buffer.from(s.b, 'base64'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + d.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(1, 22); h.writeUInt32LE(44100, 24); h.writeUInt32LE(88200, 28); h.writeUInt16LE(2, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(d.length, 40);
    fs.writeFileSync(path.join(OUT, k + '.wav'), Buffer.concat([h, d])); console.log(k, d.length / 88200, 's, samples over full scale:', s.clip);
  }
  await b.close();
})().catch((e) => { console.error(e); process.exit(1); });
