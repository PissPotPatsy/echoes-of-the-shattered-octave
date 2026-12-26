// Phase 182: a contact sheet of people's pictures, side by side at 3x on a mid-grey ground, each with its name.
//   PREVIEW_URL=http://127.0.0.1:39487 tools/dev/browser.sh node tools/dev/sheet182.js OUT.png [--rows] name1 name2 ... [/ name ...]
// A "/" starts a new row. Every painter that makes people lazily is asked first (PEOPLE148's three, the Cantabile and
// Flume coats, LIFE60's recolours, and DRESS182's regions when it is loaded).
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const fs = require('fs');
(async () => {
  const [out, ...names] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--no-sandbox'] }); const p = await b.newPage();
  await p.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:39487') + '/?nosw=1', { timeout: 600000 });
  await p.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 600000 });
  // start a game and walk through the places whose people are painted on arrival
  const hit = (sel) => p.locator(sel).first().dispatchEvent('click');
  await hit('#btn-new'); await p.locator('#cname').fill('Sheet'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
  for (let i = 0; i < 20 && !(await p.locator('#c-go').count()); i++) { const c = p.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await p.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
  await hit('#c-go'); await hit('#btn-intro-skip');
  await p.waitForFunction(() => G.state === 'play');
  await p.evaluate(() => { window.requestAnimationFrame = () => 0; for (const id of ['oakhaven', 'cantabile_harbour', 'flume_landing', 'p61_yard', 'whispergrove', 'hollow' in G.maps ? 'x' : 'p30_hollow', 'p22_combe', 'p100_wall', 'p92_tiers']) { const m = G.maps[id]; if (!m) continue; try { G.tod = 0.46; loadMap(id, { x: m.spawn.x, y: m.spawn.y, dir: 0 }); G.state = 'play'; update(0.2); closeModal(); hide('#event'); } catch (e) { /* none */ } } });
  const url = await p.evaluate((names) => {
    const tryf = (f) => { try { f(); } catch (e) { /* none */ } };
    tryf(() => PEOPLE148.paint()); tryf(() => PEOPLE148.paintSol()); tryf(() => PEOPLE148.paintVillage());
    tryf(() => LIFE60.paint && LIFE60.paint());
    tryf(() => { if (typeof DRESS182 !== 'undefined') DRESS182.paintAll(); });
    const rows = [[]], titles = ['']; for (const n of names) { if (n === '/') { rows.push([]); titles.push(''); } else if (n[0] === '#') titles[titles.length - 1] = n.slice(1).replace(/_/g, ' '); else rows[rows.length - 1].push(n); }
    const K = 3, PAD = 10, LBL = 14, TL = names.some((n) => n[0] === '#') ? 150 : 0;
    const sp = (n) => Engine.sprites[n];
    const rowW = (r) => r.reduce((a, n) => a + (sp(n) ? sp(n).w * K + PAD : 0), PAD + TL);
    const rowH = (r) => Math.max(0, ...r.map((n) => (sp(n) ? sp(n).h * K : 0))) + LBL + PAD;
    const W = Math.max(...rows.map(rowW)), H = rows.reduce((a, r) => a + rowH(r), 0);
    const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    x.fillStyle = '#6b6b66'; x.fillRect(0, 0, W, H); x.font = '11px sans-serif'; x.fillStyle = '#fff';
    let oy = 0;
    for (let ri = 0; ri < rows.length; ri++) {
      const r = rows[ri], h = rowH(r); let ox = PAD + TL;
      if (TL) { x.fillStyle = '#f0e4c0'; x.font = 'bold 15px sans-serif'; const words = titles[ri].split(' '); let line = '', ly = oy + 30; for (const w of words) { if (x.measureText(line + w).width > TL - 16) { x.fillText(line, PAD, ly); ly += 19; line = ''; } line += w + ' '; } x.fillText(line, PAD, ly); x.font = '11px sans-serif'; }
      for (const n of r) {
        const s = sp(n); if (!s) { continue; }
        const t = document.createElement('canvas'); t.width = s.w; t.height = s.h;
        t.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(s.data.buffer.slice(s.data.byteOffset, s.data.byteOffset + s.w * s.h * 4)), s.w, s.h), 0, 0);
        x.drawImage(t, ox, oy + h - LBL - s.h * K, s.w * K, s.h * K);
        x.fillStyle = n.startsWith('d182_') ? '#ffe7a0' : '#ddd'; x.fillText(n.replace(/^d182_/, ''), ox, oy + h - 3); ox += s.w * K + PAD;
      }
      oy += h;
    }
    return { url: c.toDataURL('image/png'), missing: names.filter((n) => n !== '/' && !sp(n)) };
  }, names);
  if (url.missing.length) console.log('missing', url.missing.join(' '));
  fs.writeFileSync(out, Buffer.from(url.url.split(',')[1], 'base64')); await b.close(); console.log('wrote', out);
})();
