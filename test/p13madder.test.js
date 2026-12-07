// P1.3: the Madder birth on day 0, and Ilse Brennan teaching the tending breath (6 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4232 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/p13madder.test.js
// The design's §8: the static checks, then the browser: the doorstep card and its three choices, Not now reopening, the
// real Hold the Pitch through the clay jar (steady and shaky: the baby lives either way), the step, the missed birth, the
// clamp, the bees' birth skep, Ilse's lesson, the switch, and a save that keeps the birth.
'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

// ---------------------------------------------------------------- static
const src = read('js/p13madder.js'), html = read('index.html');
const tag = (f) => html.indexOf('js/' + f);
check((html.match(/js\/p13madder\.js\?v=\d+/g) || []).length === 1, 'index.html loads js/p13madder.js once, with a version');
check(['game.js', 'libraries26.js', 'narrow28.js', 'conservatory59.js', 'sidequests.js'].every((f) => tag(f) >= 0 && tag(f) < tag('p13madder.js')), 'it loads after game, libraries26, narrow28, conservatory59 and sidequests');
for (const f of ['js/p13madder.js', 'js/narrow28.js', 'js/libraries26.js', 'js/sidequests.js']) {
  let ok = true; try { execFileSync(process.execPath, ['--check', path.join(ROOT, f)]); } catch (e) { ok = false; }
  check(ok, 'node --check ' + f);
}
const code = src.replace(/\/\/.*$/gm, '');
check(!/Math\.random|\beval\(|new Function|innerHTML/.test(code), 'no Math.random, eval, new Function or innerHTML in the module');
check(/\.trigger\(SPOT\[0\], SPOT\[1\], SPOT\[2\], ID\)/.test(src) && !/unshift|splice/.test(src), 'the trigger is appended, never inserted');
check(!/forty-?second|forty-one/i.test(src), 'the card adds no birth count');
const T = (re) => [...src.matchAll(re)].map((m) => m[1].replace(/\\'/g, "'"));
const lines = T(/S\('((?:[^'\\]|\\.)*)'\)/g);
const tsv = (f) => new Map(read('tools/i18n/' + f).split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t')));
const fr13 = tsv('p13-madder.tsv');
check(lines.length >= 25 && lines.every((t) => fr13.has(t) && fr13.get(t)), 'every birth line has its French (' + lines.length + ' lines)');
check(!lines.some((t) => /\bnamed?\b.*\b(girl|baby)\b|\bthe baby, [A-Z]/.test(t)), 'the baby is never named');
const n28 = read('js/narrow28.js'), fr28 = tsv('p28-narrow.tsv');
const ilseBlock = n28.slice(n28.indexOf('lib_ilse: {'), n28.indexOf('tobin: {'));
const ilseLines = [...ilseBlock.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'"));
check(/song: 'tending', price: 0/.test(ilseBlock) && /libq_ilse_done/.test(ilseBlock) && /curve: \[\[0, 174\], \[5, 174\]\], width: 70, duration: 5/.test(ilseBlock) && !/\n    ilse: \{/.test(n28),
  'LESSONS.lib_ilse: the tending breath, free, gated on her quest, the 174 curve; there is no LESSONS.ilse');
check(ilseLines.length === 6 && ilseLines.every((t) => fr28.has(t) || t === 'The tending breath'), 'Ilse\'s lesson lines have their French');
const lib = read('js/libraries26.js'), fr26 = tsv('p26-libraries.tsv');
check(!/one note too many for a dying boy/.test(lib) && /nine nights in the Hollow to the dying/.test(lib) && /tenth morning my voice was gone/.test(lib), 'Ilse\'s "Her voice" is the books\' throat-fever of 408, not the dying boy');
check([...lib.matchAll(/S\('((?:[^'\\]|\\.)*)'\)/g)].map((m) => m[1].replace(/\\'/g, "'")).filter((t) => /throat-fever|SIT\. BREATHE|ready to sit|could not spare, and would not/.test(t)).every((t) => fr26.has(t)) && /portrait: 'townswoman'/.test(lib), 'the changed Ilse lines have their French, and her portrait is unchanged');
check(/function ilseReward/.test(lib) && /songs\.push\('tending'\)/.test(lib.slice(lib.indexOf('function ilseReward'))), 'the switched-off path still grants the song (no dead end)');
const sq = read('js/sidequests.js');
check(/hv\._bit === 1 && !birthYet\(\)/.test(sq) && /e\._bit === 1 && !birthYet\(\)/.test(sq) && /P13MADDER\.birthDone\(\)/.test(sq) && !/p13_birth/.test(sq), 'the bees ask P13MADDER.birthDone(), for the birth skep only, never the raw flag');
check(tsv('p9-quests.tsv').has('The straw is quiet. Whatever is coming has not come yet.'), 'the bees\' "not yet" line has its French');

// ---------------------------------------------------------------- browser
(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /p13madder/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4232') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof P13MADDER !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Madder Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0;
      window.__msgs = []; const _m = window.msg; window.msg = function (t) { window.__msgs.push(String(t)); return _m.apply(this, arguments); };
      window.H = {
        at(x, y) { Engine.cam.x = x; Engine.cam.y = y; G.vel.x = G.vel.y = 0; },
        title: () => (document.querySelector('#event-panel h2') || {}).textContent || '',
        body: () => (document.querySelector('#event-panel p') || {}).innerHTML || '',
        btns: () => [...document.querySelectorAll('#event-panel button')].map((b) => b.textContent),
        shown: () => !document.querySelector('#event').classList.contains('hidden'),
        click: (i) => document.querySelector('#event-panel button[data-i="' + i + '"]').click(),
        trig: () => G.maps.oakhaven.triggers.find((t) => t.id === 'p13_birth'),
        reset() { hide('#event'); G.state = 'play'; G.day = 0; G.tod = 0.74; G.flags.p13_birth = 0; delete G.flags.p13_off; const t = H.trig(); t.done = false; t.inside = false; G.journal.length = 0; if (G.mapId !== 'oakhaven') loadMap('oakhaven', { x: 23.5, y: 3.5, dir: 0 }); H.at(23.5, 20); checkTriggers(); },
        approach() { H.at(10, 29.5); checkTriggers(); H.at(7.0, 29.5); checkTriggers(); },
        bot(mode) { const s = REEDS.session; let n = 0; while (s && !s.done && n++ < 20000) { s.pitch = mode === 'perfect' ? s.centsAt(Math.max(0, s.t)) : s.hi; s.step(1 / 30); } },
        door: () => G.maps.oakhaven.get(6, 29).lockMsg,
      };
    });
    const ev = (fn, a) => page.evaluate(fn, a);

    const t0 = await ev(() => { const ts = G.maps.oakhaven.triggers; return { last: ts[ts.length - 1].id, n: ts.filter((t) => t.id === 'p13_birth').length, day: G.day, tod: G.tod, at: [H.trig().x, H.trig().y, H.trig().r] }; });
    check(t0.last === 'p13_birth' && t0.n === 1 && JSON.stringify(t0.at) === '[7,29.5,1.4]', 'one p13_birth trigger, last in Oakhaven\'s list, on the Madders\' step (' + JSON.stringify(t0) + ')');
    check(t0.day === 0 && Math.abs(t0.tod - 0.74) < 0.05, 'a new game still starts at dusk on day 0 (the owner\'s ruling: the start time is kept)');

    // 1. the doorstep card; 1b. Not now leaves it open, and it reopens after stepping away and back
    const c1 = await ev(() => { H.reset(); H.approach(); const o = { shown: H.shown(), title: H.title(), body: H.body(), btns: H.btns(), flag: G.flags.p13_birth, done: H.trig().done }; H.click(2); o.after = { flag: G.flags.p13_birth, done: H.trig().done, shown: H.shown() }; checkTriggers(); o.stay = H.shown(); H.approach(); o.again = H.shown() && H.title(); o.j = G.journal.length; return o; });
    check(c1.shown && c1.title === "The Madders' door" && /hush-lamp/.test(c1.body) && /jar/.test(c1.body) && JSON.stringify(c1.btns) === '["Go in","Stay on the step","Not now"]' && c1.flag === 0 && !c1.done,
      'day 0 at the door: the card, the hush-lamp and the jar, Go in / Stay on the step / Not now, and nothing committed');
    check(c1.after.flag === 0 && !c1.after.done && !c1.after.shown && !c1.stay && c1.again === "The Madders' door" && c1.j === 0, 'Not now commits nothing and does not reopen in place; stepping away and back opens it again');

    // 2. Go in, the real Hold the Pitch held steadily
    const c2 = await ev(async () => {
      const o = {}; H.click(0); o.room = { title: H.title(), body: H.body(), btns: H.btns(), flag: G.flags.p13_birth };
      REEDS.forceManual = true; H.click(0); await new Promise((r) => setTimeout(r, 50)); o.panel = !!REEDS.session; o.noScore = !!(REEDS.session && REEDS.session.noScore); H.bot('perfect');
      await new Promise((r) => setTimeout(r, 400)); REEDS.forceManual = false;
      o.flag = G.flags.p13_birth; o.done = H.trig().done; o.title = H.title(); o.body = H.body(); o.btns = H.btns(); o.j0 = G.journal.length;
      H.click(0); o.cry = { title: H.title(), body: H.body() }; o.j0 += G.journal.length;
      H.click(0); o.tea = { title: H.title(), body: H.body(), btns: H.btns() }; H.click(0); o.j = G.journal.map((x) => x.text); o.shown = H.shown();
      H.at(10, 29.5); checkTriggers(); H.approach(); o.repeat = H.shown();
      return o;
    });
    check(c2.room.title === "The Madders' house" && /Ruth Madder/.test(c2.room.body) && /bite-strap/.test(c2.room.body) && c2.room.btns[0] === 'Hold the jar' && c2.room.flag === 0, 'Go in: the room from the book, the jar in your hands, and still nothing committed');
    check(c2.panel && c2.noScore, 'the hold is the real Hold the Pitch panel, with no score printed');
    check(c2.flag === 2 && c2.done && c2.title === 'Here she comes' && /Your hands stay steady/.test(c2.body) && /three thousand times/.test(c2.body) && /kettle beginning to think about boiling/.test(c2.body) && c2.cry.title === 'A good Narrow cry' && /A good Narrow cry\. She'll live\./.test(c2.cry.body) && c2.j0 === 0,
      'a steady hold: p13_birth 2, the trigger done, the book\'s cry and Bettany\'s line, and no logbook line until the card is left');
    check(/Every mending borrows/.test(c2.tea.body) && /You'll stay for tea/.test(c2.tea.body) && /I promised Nell Carder I'd look at Pim\."/.test(c2.tea.body) && !/Listening Hour/.test(c2.tea.body) && c2.tea.btns[0] === 'Leave them to it',
      'the tea: the book\'s lines, Lyra\'s shortened for the dusk start (no "before the Listening Hour")');
    check(c2.j.length === 1 && /I held the clay jar for Ruth Madder/.test(c2.j[0]) && !c2.shown && !c2.repeat, 'one logbook line, the card closed, and it never opens again');

    // 3. a shaky hold (and an abort is the same): the baby lives; 4. the step
    const c3 = await ev(() => { H.reset(); H.approach(); H.click(0); const ok = P13MADDER.finish(0.2); const o = { ok, flag: G.flags.p13_birth, body: H.body() }; o.twice = P13MADDER.finish(0.9); o.flag2 = G.flags.p13_birth; H.click(0); o.body += H.body(); H.click(0); H.click(0); o.j = G.journal.map((x) => x.text); return o; });
    check(c3.ok && c3.flag === 1 && /It was enough/.test(c3.body) && /She'll live/.test(c3.body) && !c3.twice && c3.flag2 === 1 && c3.j.length === 1, 'a shaky hold: p13_birth 1, Bettany\'s hand over yours, the same cry, no fail and no second birth');
    const c4 = await ev(() => { H.reset(); H.approach(); H.click(1); const o = { flag: G.flags.p13_birth, done: H.trig().done, title: H.title(), body: H.body(), panel: !!(REEDS.session && !REEDS.session.done) }; H.click(0); o.j = G.journal.map((x) => x.text); return o; });
    check(c4.flag === 1 && c4.done && c4.title === 'On the step' && /through the wool and the wood/.test(c4.body) && /She'll live/.test(c4.body) && !c4.panel && c4.j.length === 1 && /I was at the Madders' door on Nullday/.test(c4.j[0]),
      'Stay on the step: p13_birth 1, the cry heard through the felt, no hold, the watched logbook line');

    // 5. missed: day 1 comes first; the clamp
    const c5 = await ev(() => {
      H.reset(); const o = { doorBefore: H.door() }; G.day = 1; P13MADDER.refresh(true); o.flag = G.flags.p13_birth; o.done = H.trig().done; o.door = H.door(); P13MADDER.refresh(true); checkTriggers(); o.j = G.journal.map((x) => x.text);
      H.approach(); o.card = H.shown();
      const clamp = (v, day) => { G.day = day; G.flags.p13_birth = v; G.flags.p13_off = v === null ? 'x' : 0; P13MADDER.refresh(true); const r = [G.flags.p13_birth, G.flags.p13_off]; G.flags.p13_off = 0; return r; };
      o.clamp = { d0: [-1, 3, '2', null].map((v) => clamp(v, 0)), d1: [-1, 0, '2', null].map((v) => clamp(v, 1)) };
      return o;
    });
    check(c5.flag === 9 && c5.done && /born on Nullday, and lived/.test(c5.door) && /humming/.test(c5.doorBefore) && c5.j.length === 1 && /I was not there/.test(c5.j[0]) && !c5.card,
      'missed: day 1 first gives p13_birth 9, the trigger done, the door\'s Nullday line and one logbook line, and no card');
    check(JSON.stringify(c5.clamp.d0) === '[[0,0],[0,0],[2,0],[0,0]]' && JSON.stringify(c5.clamp.d1) === '[[9,0],[9,0],[2,0],[9,0]]', 'the clamp: on day 0 bad values read 0 ("2" stays 2), past day 0 they read 9; p13_off is 0/1 (' + JSON.stringify(c5.clamp) + ')');

    // 7/8. the bees' birth skep: not yet before the birth, and as before after it
    const c7 = await ev(() => {
      H.reset(); Object.assign(G.flags, { p9q_bees: 1, p9q_bees_told: 0 }); SIDEQ.syncAll(); const hv = G.ents.find((e) => e._p9 === 'hive1');
      window.__msgs.length = 0; const before = SIDEQ.tellBees(hv); const o = { before, told: G.flags.p9q_bees_told, msg: window.__msgs.join(' | ') };
      const h2 = G.ents.find((e) => e._p9 === 'hive2'); o.other = SIDEQ.tellBees(h2) && (G.flags.p9q_bees_told & 2) === 2;
      G.flags.p13_birth = 2; window.__msgs.length = 0; o.after = SIDEQ.tellBees(hv); o.told2 = G.flags.p9q_bees_told; o.msg2 = window.__msgs.join(' | ');
      return o;
    });
    check(!c7.before && !(c7.told & 1) && /has not come yet/.test(c7.msg) && c7.other && c7.after && (c7.told2 & 1) && /Madders/.test(c7.msg2), 'the bees cannot be told the birth before it; the other skeps can; after the birth they take it as before');

    // 9/10. Ilse's lesson: free, by Hold the Pitch, retried after a failure; her voice from the books
    const c9 = await ev(async () => {
      const o = {}; const p = G.player; p.songs = p.songs.filter((s) => s !== 'tending'); G.flags.libq_ilse_done = false; const gold = p.gold;
      o.closed = NARROW28.lessonFor('lib_ilse'); G.flags.libq_ilse_done = true; o.open = !!NARROW28.lessonFor('lib_ilse');
      REEDS.forceManual = true;
      let pr = NARROW28.startLesson('lib_ilse'); H.bot('none'); const r1 = await pr; o.fail = { ok: r1.ok, songs: p.songs.includes('tending'), again: !!NARROW28.lessonFor('lib_ilse') };
      pr = NARROW28.startLesson('lib_ilse'); H.bot('perfect'); const r2 = await pr; REEDS.forceManual = false;
      o.pass = { ok: r2.ok, songs: p.songs.includes('tending'), flag: G.flags.n28_learn_lib_ilse, gold: p.gold === gold, j: G.journal[0] && G.journal[0].text, gone: !NARROW28.lessonFor('lib_ilse') };
      o.voice = NPCS.lib_ilse.topics['Her voice'];
      return o;
    });
    check(c9.closed === null && c9.open, 'Ilse\'s lesson opens only once her books are home');
    check(!c9.fail.ok && !c9.fail.songs && c9.fail.again, 'a failed lesson teaches nothing and the button stays');
    check(c9.pass.ok && c9.pass.songs && c9.pass.flag === true && c9.pass.gold && /Ilse Brennan taught me the tending breath without a voice/.test(c9.pass.j) && c9.pass.gone, 'a held lesson: the tending breath, n28_learn_lib_ilse, no gold spent, her logbook line, and the button gone');
    check(/throat-fever went through Reedside/.test(c9.voice) && /nine nights in the Hollow/.test(c9.voice) && !/dying boy/.test(c9.voice), 'her voice topic is the books\' account');

    // 14. the switch: off, no card, no lesson, the bees as before
    const c14 = await ev(() => {
      H.reset(); G.flags.p13_off = 1; H.approach(); const o = { card: H.shown(), done: P13MADDER.birthDone() };
      G.player.songs = G.player.songs.filter((s) => s !== 'tending'); G.flags.libq_ilse_done = true; o.lesson = NARROW28.lessonFor('lib_ilse');
      G.day = 1; P13MADDER.refresh(true); o.flag = G.flags.p13_birth; o.door = /humming/.test(H.door()) && !/lived/.test(H.door());
      delete G.flags.p13_off; return o;
    });
    check(!c14.card && c14.done && c14.lesson === null && c14.flag === 0 && c14.door, 'p13_off: no card, no lesson, the bees as before, no missed birth and the door as it was');

    // 6. a save made after the birth keeps it
    const c6 = await ev(() => {
      H.reset(); H.approach(); H.click(1); H.click(0);
      const s = JSON.parse(JSON.stringify(snapshotGame()));
      G.flags.p13_birth = 0; H.trig().done = false;
      restoreGame(s);
      const o = { flag: G.flags.p13_birth, done: H.trig().done }; H.approach(); o.card = H.shown(); return o;
    });
    if (c6.skip) console.log('SKIP the save round trip: no serializeGame in this build');
    else check(c6.flag === 1 && c6.done && !c6.card, 'a save after the birth loads with p13_birth and the trigger done, and the card does not return');

    check(errors.length === 0, 'no page errors or module warnings' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
  } finally { await browser.close(); }
  console.log(fails ? 'FAILED (' + fails + ' of ' + (passes + fails) + ')' : 'ALL PASS (' + passes + ')');
  process.exit(fails ? 1 : 0);
})();
