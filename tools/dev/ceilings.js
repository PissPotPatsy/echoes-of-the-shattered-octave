// node tools/dev/ceilings.js [all]          env: PREVIEW_URL, PLAYWRIGHT_MODULE
// Who goes through which ceiling: every map with a roof, every foe and person in it or that a scene, a wave or a generator can bring, how
// high their tallest painted picture stands, and the lowest ceiling they can walk under. Prints those that go through, or are within a
// hand of it (all: everybody). First it prints TOP, the line js/ceilings225.js keeps. The measuring is tools/dev/ceilings-lib.js.
'use strict';
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright'), L = require('./ceilings-lib.js');
(async () => {
  const b = await chromium.launch({ headless: true, args: ['--no-sandbox'] }), p = await b.newPage(); p.setDefaultTimeout(600000); p.on('pageerror', (e) => console.log('page error', e.message));
  await L.open(p, process.env.PREVIEW_URL || 'http://127.0.0.1:3000');
  console.log('TOP', await p.evaluate(() => { const o = {}; for (const t in ENEMIES) o[t] = +(Math.ceil(C225.topOf(C225.foe(t)).top * 100) / 100).toFixed(2); return JSON.stringify(o).replace(/"/g, '').replace(/([:,])/g, '$1 '); }));
  const rows = await p.evaluate(() => C225.everything()), bad = rows.filter((r) => process.argv[2] === 'all' || r.over > 0.01);
  console.log(['map', 'who', 'n', 'height', 'room over it', 'at', 'over by', 'which picture'].join(' | ')); for (const r of bad) console.log([r.map, r.who, r.n, r.top, r.room, r.where, r.over, r.how].join(' | '));
  console.log(rows.length + ' kinds in ' + new Set(rows.map((r) => r.map)).size + ' roofed places; ' + rows.filter((r) => r.over > 0.01).length + ' go through'); await b.close();
})();
