// Phase 196: only asking Sable counts (13 Dec 2026). Run:
//   PREVIEW_URL=http://127.0.0.1:4196 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/sable196.test.js
// The owner's ruling: "Only asking Sable counts." Her subject "The Plaza of the Willows" (js/willows146.js) used to be a
// getter that moved her census (G.flags.p146_census) whenever it was read while she was talking, so a copy of the
// dialogue, a save of the people or a debug dump counted as asking her. Here: at every step of the census (0 not asked,
// 1 asked, 2 counted, 3 told), reading her subjects (JSON.stringify of DLG, Object.keys / values, the subject list drawn
// on screen) changes no flag, no logbook line and no experience; asking her through the dialogue's own button moves the
// census exactly as before, with the same words shown; a blunt refusal leaves it; a census saved half-way loads the same.
'use strict';
let fails = 0, passes = 0;
const check = (ok, text) => { if (ok) { passes++; console.log('PASS ' + text); } else { fails++; console.log('FAIL ' + text); } };

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => { if (m.type() === 'warning' && /willows146/.test(m.text())) errors.push('console: ' + m.text()); });
    await page.addInitScript(() => { let s = 196; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; });
    await page.goto((process.env.PREVIEW_URL || 'http://127.0.0.1:4196') + '/?nosw=1');
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof WILLOWS146 !== 'undefined' && G.state === 'title', null, { timeout: 600000 });
    const hit = (sel) => page.locator(sel).first().dispatchEvent('click');
    await hit('#btn-new'); await page.locator('#cname').fill('Census Tester'); await hit('#c-next'); await hit('.classlist button'); await hit('#c-next'); await hit('#c-next');
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.dispatchEvent('click'); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().dispatchEvent('click'); }
    await hit('#c-go'); await hit('#btn-intro-skip');
    await page.waitForFunction(() => G.state === 'play');
    const r = await page.evaluate(() => {
      window.requestAnimationFrame = () => 0; try { closeModal(); hide('#event'); } catch (e) { /* none open */ }
      const W = WILLOWS146, sable = NPCS.sable_wg, SUBJ = 'The Plaza of the Willows', o = {};
      // the words she gives at each step, as the book-checked text of Phase 146c has them (independent of the module)
      const WORDS = ['East of the Court, along the Willow Walks.', 'Three. The doorway, the fountain, the basket.', 'Four, six and seven.', 'Two hundred and four.'];
      const state = () => JSON.stringify({ f: G.flags, j: G.journal.length, xp: G.player.xp, lv: G.player.level });
      const open = () => { DLG.npc = sable; DLG.ent = null; DLG.log = []; DLG.choices = null; DLG.tone = 'normal'; G.state = 'dialogue'; renderDialogue('tell'); };
      const shut = () => { try { closeModal(); } catch (e) { /* */ } DLG.npc = null; G.state = 'play'; };
      const button = () => Array.from(document.querySelectorAll('#d-topics [data-topic]')).find((b) => b.getAttribute('data-topic') === SUBJ);
      // 1. reading, at every step, with her dialogue open: nothing moves
      o.reads = [];
      for (let s = 0; s <= 3; s++) {
        G.flags.p146_census = s; G.flags.p146_counted = s >= 2 ? 7 : s === 1 ? 3 : 0;
        open();
        const before = state();
        const seen = [];
        for (let i = 0; i < 3; i++) {
          JSON.stringify(DLG); JSON.stringify(NPCS);
          Object.keys(sable.topics); seen.push(Object.values(sable.topics).find((v) => typeof v === 'string' && WORDS.some((w) => v.startsWith(w))) || null);
          Object.entries(sable.topics); seen.push(sable.topics[SUBJ]); Object.assign({}, sable.topics);
          renderDialogue('tell'); renderDialogue(null); renderDialogue('tell');
        }
        o.reads.push({ s, still: state() === before, census: G.flags.p146_census, words: seen.every((t) => t && t.startsWith(WORDS[s])), button: !!button() });
        shut();
      }
      // 2. asking through the dialogue's own button: the same steps and words as before
      G.flags.p146_census = 0; G.flags.p146_counted = 0;
      const step = () => {
        open(); const j0 = G.journal.length, xp0 = G.player.xp, lv0 = G.player.level; const b = button();
        if (!b) { shut(); return { none: true }; }
        b.onclick();
        const last = DLG.log[DLG.log.length - 1], said = DLG.log[DLG.log.length - 2];
        const res = { census: G.flags.p146_census, asked: !!(said && said.who === 'you' && said.t === 'Tell me about ' + SUBJ + '.'), text: last && last.who === 'them' ? last.t : null, journal: G.journal.slice(0, G.journal.length - j0).map((e) => e.text), xp: G.player.xp - xp0, lv: G.player.level - lv0 };
        shut(); return res;
      };
      const xpGain = (res) => res.lv ? 'level' : res.xp;
      o.ask0 = step();                                   // 0 -> 1, the asking, a logbook line
      o.ask1 = step();                                   // 1 stays 1, reminded
      G.flags.p146_counted = 7; G.flags.p146_census = 2; // counted (the counting itself is willows146's)
      o.ask2 = step();                                   // 2 -> 3, told, twenty experience, a logbook line
      o.ask3 = step();                                   // 3 stays 3, the end
      o.ask3b = step();
      o.gain = [xpGain(o.ask0), xpGain(o.ask1), xpGain(o.ask2), xpGain(o.ask3)];
      // a blunt refusal leaves the count where it was (Math.random held at 0 so she refuses; then given back)
      const rn = Math.random;
      const refuse = (s) => { G.flags.p146_census = s; G.flags.p146_counted = s >= 2 ? 7 : 0; open(); DLG.tone = 'blunt'; const before = state(); Math.random = () => 0; try { button().onclick(); } finally { Math.random = rn; } const ok = state() === before && G.flags.p146_census === s; shut(); return ok; };
      o.refused = [refuse(0), refuse(2)];
      // polite, with her blessing added on the end: still counts
      G.flags.p146_census = 0; G.flags.p146_counted = 0; open(); DLG.tone = 'polite'; Math.random = () => 0; try { button().onclick(); } finally { Math.random = rn; }
      o.polite = { census: G.flags.p146_census, text: DLG.log[DLG.log.length - 1].t.startsWith(WORDS[0]) && DLG.log[DLG.log.length - 1].t.length > W.TX.ask.length };
      shut();
      // 3. saves: a census saved half-way loads the same, and goes on from there
      G.flags.p146_census = 1; G.flags.p146_counted = 5;
      const snap1 = snapshotGame(); const copy1 = JSON.stringify(snap1);
      G.flags.p146_census = 0; G.flags.p146_counted = 0;
      restoreGame(JSON.parse(copy1)); G.state = 'play'; try { closeModal(); hide('#event'); } catch (e) { /* */ }
      o.load1 = { census: G.flags.p146_census, counted: G.flags.p146_counted, snapUnmoved: JSON.stringify(snap1) === copy1 };
      o.after1 = step();
      G.flags.p146_census = 2; G.flags.p146_counted = 7;
      const copy2 = JSON.stringify(snapshotGame());
      G.flags.p146_census = 3;
      restoreGame(JSON.parse(copy2)); G.state = 'play'; try { closeModal(); hide('#event'); } catch (e) { /* */ }
      o.load2 = { census: G.flags.p146_census, counted: G.flags.p146_counted };
      o.after2 = step();
      o.texts = [o.ask0.text, o.ask1.text, o.ask2.text, o.ask3.text, o.ask3b.text].map((t, i) => !!t && t.startsWith(WORDS[Math.min(i, 3)]));
      o.WJ = [W.TX.jAsk, W.TX.jTold];
      return o;
    });
    for (const x of r.reads) check(x.still && x.census === x.s && x.words && x.button, 'step ' + x.s + ': reading her subjects (JSON.stringify of DLG and NPCS, keys, values, the subject list drawn) moves no flag, logbook line or experience, and shows the step\'s own words');
    check(r.ask0.asked && r.ask0.census === 1 && JSON.stringify(r.ask0.journal) === JSON.stringify([r.WJ[0]]) && r.texts[0] && r.gain[0] === 0, 'asked at step 0: the census begins (1), her request is shown, one logbook line');
    check(r.ask1.census === 1 && r.texts[1] && r.ask1.journal.length === 0 && r.gain[1] === 0, 'asked again at step 1: she reminds you, nothing moves');
    check(r.ask2.census === 3 && r.texts[2] && JSON.stringify(r.ask2.journal) === JSON.stringify([r.WJ[1]]) && (r.gain[2] === 20 || r.gain[2] === 'level'), 'told at step 2: she takes the counts (3), twenty experience, one logbook line');
    check(r.ask3.census === 3 && r.ask3b.census === 3 && r.texts[3] && r.texts[4] && r.ask3.journal.length === 0 && r.gain[3] === 0, 'asked after the end: the same closing words, nothing moves again');
    check(r.refused[0] && r.refused[1], 'a blunt refusal at step 0 and at step 2 leaves the census, the logbook and experience where they were');
    check(r.polite.census === 1 && r.polite.text, 'asked politely, with her blessing on the end: it still counts');
    check(r.load1.census === 1 && r.load1.counted === 5 && r.load1.snapUnmoved && r.after1.census === 1 && r.after1.text && r.after1.text.startsWith('Three.'), 'a census saved half-way (asked, two counted) loads the same, and she still reminds you');
    check(r.load2.census === 2 && r.load2.counted === 7 && r.after2.census === 3 && r.after2.text && r.after2.text.startsWith('Four, six and seven.'), 'a census saved counted loads the same, and telling her finishes it');
    check(!errors.length, 'no page errors' + (errors.length ? ': ' + errors.slice(0, 3).join(' | ') : ''));
    if (fails) console.log(JSON.stringify(r));
  } catch (e) { fails++; console.log('FAIL ' + (e && e.stack || e)); }
  finally { await browser.close(); }
  console.log(passes + ' passed, ' + fails + ' failed');
  process.exit(fails ? 1 : 0);
})();
