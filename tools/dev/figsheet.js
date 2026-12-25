// node tools/dev/figsheet.js <figure> <out.png> <move:frame,...|all> [octants, e.g. 0,1,2,4]     env: PREVIEW_URL, PLAYWRIGHT_MODULE
// A contact sheet of a painted figure of js/moves221.js (golem, aegis, teller, marine, sant ...): each move at the frames asked
// for, one row per side it is seen from (0 the front, 2 its side, 4 its back). For posing a foe and finding cut-out faults
// before it is filmed (tools/dev/fightfilm.js). Prints the page's errors; [] is clean.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), fs = require('fs');
(async () => {
  const [key, out, list, octs] = process.argv.slice(2); if (!key || !out) { console.error('usage: node tools/dev/figsheet.js <figure> <out.png> <move:frame,...|all> [octants]'); process.exit(2); }
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), page = await browser.newPage({ viewport: { width: 1000, height: 640 } }), errs = [];
  page.on('pageerror', (e) => errs.push(String(e))); page.on('console', (m) => { if (/moves221|figs222|men221/.test(m.text())) errs.push(m.text()); });
  await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:3000') + '/index.html?nosw=1', { waitUntil: 'domcontentloaded', timeout: 300000 });
  await page.waitForFunction(() => typeof G !== 'undefined' && G.state === 'title' && typeof MOVES221 !== 'undefined' && Engine.sprites.proctor, null, { timeout: 300000, polling: 300 });
  await page.evaluate(() => { window.__png = (list, cols, cw, ch, bg, scale) => { const c = document.createElement('canvas'); const rows = Math.ceil(list.length / cols); c.width = cols * cw; c.height = rows * ch; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = bg || '#6a7278'; g.fillRect(0, 0, c.width, c.height);
    list.forEach((it, n) => { const s = it.s, x0 = (n % cols) * cw, y0 = Math.floor(n / cols) * ch; if (s) { const t = document.createElement('canvas'); t.width = s.w; t.height = s.h; const im = new ImageData(new Uint8ClampedArray(s.data.buffer.slice(s.data.byteOffset, s.data.byteOffset + s.data.byteLength)), s.w, s.h); t.getContext('2d').putImageData(im, 0, 0); const k = scale || 1, cx = s.cx != null ? s.cx : 0.5; g.save(); g.beginPath(); g.rect(x0, y0, cw, ch); g.clip(); g.drawImage(t, x0 + cw / 2 - cx * s.w * k, y0 + ch - 6 - s.h * k, s.w * k, s.h * k); g.restore(); } g.fillStyle = '#fff'; g.font = '11px sans-serif'; g.fillText(it.t || '', x0 + 4, y0 + 12); }); return c.toDataURL('image/png').split(',')[1]; }; });
  const b = await page.evaluate(({key,list,octs})=>{const F=MOVES221.FIGS[key];if(!F)return 'nofig '+Object.keys(MOVES221.FIGS);const l=[];const L=list==='all'?Object.keys(F.MOVES).flatMap(m=>{const n=F.MOVES[m].n;return (n>9?[0,.3,.6,1]:n>1?[0,.5,1]:[0]).map(t=>[m,Math.round(t*(n-1))])}):list.split(',').map(s=>{const [m,i]=s.split(':');return [m,+i]});
 for(const o of octs)for(const [m,i] of L){let s=null,t=m+' '+i+' o'+o;try{s=MOVES221.getFrame(key,m,i,o,true)}catch(e){t=String(e).slice(0,40)}l.push({s,t});}
 return __png(l,octs.length>1&&L.length<=14?L.length:10,170,215,null,0.58);},{key,list:list||'all',octs:(octs || '0').split(',').map(Number)});
  if (b.startsWith('nofig')) console.log(b); else fs.writeFileSync(out, Buffer.from(b, 'base64'));
  console.log(JSON.stringify(errs)); await browser.close();
})();
