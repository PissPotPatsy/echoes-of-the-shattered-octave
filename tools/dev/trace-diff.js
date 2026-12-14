// node tools/dev/trace-diff.js [pages=4] [block=1]      env: PREVIEW_URL, PLAYWRIGHT_MODULE
// Why does test/partner19's single-player trace differ from page to page? (Polish run, Stage 1, 14 Dec 2026.)
// Boots N pages exactly as the suite does (block=1: with js/partner19.js blocked; block=0: with it; block=mix: first with, rest
// without), runs the suite's own seeded fight on each, and records at EVERY step: the state row, the count of Math.random
// calls, and WHERE each call came from (file:line of the two frames above Math.random). It then prints the first step at
// which two pages part, the first random draw that differs there (its call site on each page), and whatever differs in the
// rows. One browser, pages one after another. Exit 0 if all pages agree, 1 if not.
// env NORC=1: compare the fight's state only, not the count of draws (a draw that changes nothing is then not a parting).
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || '/opt/npm-tools/node_modules/playwright');
const URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3900') + '/index.html?nosw=1';
const N = Math.max(2, +(process.argv[2] || 4)), BLOCK = process.argv[3] || '1';
async function boot(browser, block) {
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true })).newPage();
  if (block) await page.route('**/js/partner19.js*', (r) => r.abort());
  await page.addInitScript(() => { let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
  await page.goto(URL_);
  await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 180000 });
  await page.evaluate(() => { GFX.illustratedScreens = false; });
  await page.locator('#btn-new').click(); await page.locator('#cname').fill('Solo');
  await page.locator('#c-next').click(); await page.locator('.classlist button').nth(0).click();
  await page.locator('#c-next').click(); await page.locator('#c-next').click();
  for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) {
    const choice = page.locator('#create-panel .list button').first();
    if (await choice.count()) await choice.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click();
  }
  await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click();
  await page.waitForFunction(() => G.state === 'play'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    window.requestAnimationFrame = () => 0;
    window.__sites = [];
    window.__seed = (n) => { let s = ((Math.imul(n || 777, 2654435761) >>> 0) % 2147483646) + 1; window.__rc = 0;
      Math.random = () => { window.__rc++; { const st = (new Error().stack || '').split('\n').slice(2, 4).map((l) => (l.match(/([\w.-]+\.js)[^:]*:(\d+)/) || []).slice(1).join(':')).join('<'); window.__sites.push(st); } return (s = (s * 16807) % 2147483647) / 2147483647; }; };
    window.__stage = (map, x, y, dir) => { GFX.illustratedScreens = false; loadMap(map, { x, y, dir }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.vel.x = G.vel.y = 0; G.dead = false; G.noise = 2;
      for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind === 'enemy') G.ents.splice(i, 1);
      try { closeModal(); hide('#event'); hide('#death'); } catch (e) { /* none */ } G.player.hp = G.player.hpMax; };
    window.__spawn = (type, x, y, chase) => { const e = hydrate({ kind: 'enemy', type, x, y }); if (chase) { e.state = 'chase'; e.alertT = 99; } G.ents.push(e); return e; };
  });
  return page;
}
const trace = (page, base) => page.evaluate((base) => {
  const pn = performance.now.bind(performance), dn = Date.now; performance.now = () => 123456; Date.now = () => 1700000000000;
  try {
    __seed(5); restoreGame(JSON.parse(base));
    __stage('clearing', 12.5, 11.5, -Math.PI / 2); G.tod = 0.4; G.day = 3; G.player.hpMax = G.player.hp = 400; G.player.xp = 0;
    const es = [__spawn('legionnaire', 12.5, 9.0, true), __spawn('hound', 14.5, 9.5, true), __spawn('proctor', 10.5, 9.5, true)];
    const steps = [];
    const census = () => G.ents.map((e) => [e.kind, e.type || e.sprite || '', e.id || e.name || '', (+e.x).toFixed(1), (+e.y).toFixed(1)].join(':'));
    const c0 = census();
    for (let i = 0; i < 360; i++) {
      __seed(7000 + i); window.__sites = [];
      G.keys = i % 90 < 30 ? { w: true } : i % 90 < 50 ? { a: true } : {};
      update(1 / 30);
      if (i % 12 === 0) { Engine.cam.dir = -Math.PI / 2 + Math.sin(i / 30) * 0.4; attack('slash right'); }
      const p = G.player;
      steps.push({ row: [Engine.cam.x.toFixed(4), Engine.cam.y.toFixed(4), p.hp, p.xp, 'fat=' + (p.fatigue != null ? (+p.fatigue).toFixed(3) : ''), 'noise=' + (+G.noise).toFixed(3), 'ents=' + G.ents.length].concat(es.map((e) => [e.type, e.hp, e.dead ? 1 : 0, e.state, e.x.toFixed(3), e.y.toFixed(3), 'cd=' + (e.cd != null ? (+e.cd).toFixed(3) : ''), 'st=' + (e.stun != null ? (+e.stun).toFixed(3) : '')].join(','))).join('|'), rc: window.__rc, sites: window.__sites.slice(), census: i < 3 ? census() : null });
    }
    G.keys = {}; steps.unshift({ row: '', rc: 0, sites: [], census: c0 }); return steps;
  } finally { performance.now = pn; Date.now = dn; }
}, base);
(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const pages = []; for (let i = 0; i < N; i++) pages.push(await boot(browser, BLOCK === '1' || (BLOCK === 'mix' && i > 0)));
  const basePage = pages[BLOCK === 'mix' ? 1 : 0];
  const base = await basePage.evaluate(() => { const s = snapshotGame(); s.when = 0; return JSON.stringify(s); });
  const T = []; for (const p of pages) T.push(await trace(p, base));
  for (const t of T) t.pre = t.shift();
  const end = T.map((t) => t[359].row.split('|').slice(-3).map((e) => e.split(',').slice(0, 3).join(',')).join(' '));
  end.forEach((e, i) => console.log('page', i, 'ends', e));
  const strip = (r) => r.replace(/\|ents=\d+/, '');   // the head-count is reported by the census above; here, the fight itself
  let bad = 0;
  for (let k = 1; k < N; k++) {
    { for (let q = 0; q < 4; q++) { const A = (q ? T[0][q - 1] : T[0].pre).census, B = (q ? T[k][q - 1] : T[k].pre).census, cnt = (L) => { const m = {}; for (const x of L) m[x] = (m[x] || 0) + 1; return m; }, ma = cnt(A), mb = cnt(B); const d = []; for (const x of new Set(A.concat(B))) if ((ma[x] || 0) !== (mb[x] || 0)) d.push(x + ' ' + (ma[x] || 0) + '/' + (mb[x] || 0)); if (d.length) console.log('entities ' + (q ? 'after step ' + (q - 1) : 'before the fight') + ', page 0 / page ' + k + ':', d.slice(0, 12).join('  ')); } }
    let at = -1; for (let i = 0; i < 360; i++) if (strip(T[0][i].row) !== strip(T[k][i].row) || (!process.env.NORC && T[0][i].rc !== T[k][i].rc)) { at = i; break; }
    if (at < 0) { console.log('page 0 = page', k); continue; }
    bad++; const a = T[0][at], b = T[k][at];
    console.log('\npage 0 and page', k, 'part at step', at, ' draws', a.rc, 'against', b.rc);
    const ra = a.row.split('|'), rb = b.row.split('|'); ra.forEach((x, i) => { if (x !== rb[i]) console.log('   row field', i, ':', x, ' / ', rb[i]); });
    let j = 0; while (j < a.sites.length && j < b.sites.length && a.sites[j] === b.sites[j]) j++;
    console.log('   first differing draw: #' + j, '\n     page 0:', a.sites[j] || '(no more draws)', '\n     page ' + k + ':', b.sites[j] || '(no more draws)');
    console.log('   draws before it at this step, by site:', JSON.stringify(a.sites.slice(Math.max(0, j - 3), j)));
  }
  await browser.close(); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
