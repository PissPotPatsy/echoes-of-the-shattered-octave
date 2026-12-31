// test/side237.test.js — Phase 237: the calmed Aegis beside you, what is thought of you, and the camp after (js/stop237.js SIDE237, js/party.js).
//   PREVIEW_URL=http://127.0.0.1:3985 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/side237.test.js
// Never starts a server. Seams: update(), the scenes' own modules, showEvent and msg (kept), the flags.
'use strict';
const fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), src = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8'), URL_ = (process.env.PREVIEW_URL || 'http://127.0.0.1:3985') + '/index.html?nosw=1';
let fails = 0, n = 0; const check = (c, l, x) => { n++; if (c) console.log('PASS ' + l); else { fails++; console.log('FAIL ' + l + (x === undefined ? '' : ' (' + JSON.stringify(x).slice(0, 600) + ')')); } };
// the book's words: each of these lines is in Book One, but for the game's own quoting of them
const BOOK = src('story/Books/Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md').replace(/[*]/g, '').replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s+/g, ' ');
{
  const S = src('js/cutter68.js'); for (const t of ['It was a while before he got the rest of it out.', '"And forty-seven," said Vane. "On the benches."']) check(S.includes(t) && BOOK.includes(t), 'the page has: ' + t);
}

(async () => {
  const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, hasTouch: true }), page = await ctx.newPage(), errors = [];
    page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => { if (m.type() === 'warning' && /(hush|stop|ear|side)237|boar48|boots125|pair229|party/.test(m.text())) errors.push(m.text()); });
    await page.goto(URL_); await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && G.state === 'title', null, { timeout: 300000 });
    await page.evaluate(() => { GFX.illustratedScreens = false; });
    await page.locator('#btn-new').click(); await page.locator('#cname').fill('Silence Tester'); await page.locator('#c-next').click(); await page.locator('.classlist button').first().click(); await page.locator('#c-next').click(); await page.locator('#c-next').click();
    for (let i = 0; i < 20 && !(await page.locator('#c-go').count()); i++) { const c = page.locator('#create-panel .list button').first(); if (await c.count()) await c.click(); else await page.locator('#create-panel button').filter({ hasText: /Continue|Begin|Confirm|Accept/ }).first().click(); }
    await page.locator('#c-go').click(); await page.locator('#btn-intro-skip').click(); await page.waitForFunction(() => G.state === 'play');
    await page.evaluate(() => {
      window.requestAnimationFrame = () => 0; for (const k of ['aegis', 'aegis_cloak']) if (!Engine.sprites[k]) Engine.addSprite(k, { w: 8, h: 16, data: new Uint32Array(128).fill(0xff8899aa) });
      window.__said = []; const _m = msg; msg = function (t) { __said.push(String(t)); return _m.apply(this, arguments); };
      window.__ev = []; showEvent = (t, b, c) => { __ev.push({ t, b, c: c || [] }); G.state = 'event'; };
      window.BASE = JSON.parse(JSON.stringify(G.flags));
      window.T = {
        fresh(o) { for (const k of Object.keys(G.flags)) delete G.flags[k]; Object.assign(G.flags, JSON.parse(JSON.stringify(BASE)), o || {}); G.party = null; G.dead = false; G.ledger = []; G.journal.length = 0; G.player.hp = G.player.hpMax = 400; __said.length = 0; __ev.length = 0; T.shut(); },
        shut() { closeModal(); hide('#event'); G.state = 'play'; G.keys = {}; G.vel.x = G.vel.y = 0; },
        run(s, f) { for (let i = 0; i < s * 30; i++) { if (G.state !== 'play') return i / 30; G.keys = {}; update(1 / 30); if (f && f(i / 30)) return i / 30; } return -1; },
        last() { return __ev[__ev.length - 1] || { t: '', b: '', c: [] }; }, pick(re) { const c = T.last().c.find((q) => re.test(q.t)); G.state = 'play'; if (c && c.f) c.f(); return !!c; }, heard(re) { return __said.some((t) => re.test(t)); },
        plain(t) { return String(t).replace(/<[^>]+>/g, ''); },
      };
    });
    const Q = (f, a) => page.evaluate(f, a);

    await Q(() => {
      window.DW_ = (o) => { T.fresh(Object.assign({ part4: true, party_tip: true, lyra_voice: true, lyra_dw_met: true, aegis_calmed: true, aegis_follow: true, sable_with: true, cloak_given: true, kaelen_dw_done: true }, o)); G.day = 17; G.tod = 0.5; loadMap('deepwoods', { x: 30.5, y: 40.4, dir: 0 }); G.state = 'play'; for (const e of G.ents) if (e.kind === 'enemy') { e.dead = e.hidden = true; } };
      window.WITH_ = (o) => { DW_(o); NPCS.aegis_dw.quest(G).choices[0].f(G); const e = partyEnt(); for (const k in PARTY_BARKS.aegis) G.party.said['aegis:' + k] = true; e.chatT = 1e9; return e; };
      window.FOE_ = (type, x, y, o) => { const e = hydrate({ kind: 'enemy', type, x, y }); e.state = 'chase'; e.alertT = 99; if (o && o.hp) e.hp = e.hpMax = o.hp; if (o && o.still) e.def = Object.assign({}, e.def, { speed: 0, reach: 0.01 }); G.ents.push(e); return e; };
    });
    let r = await Q(() => { DW_(); const c = G.ents.find((e) => e.id === 'aegis_dw'), q = NPCS.aegis_dw.quest(G), j = q.choices[0].f(G), e = partyEnt(); T.run(0.2); return { n: q.choices.map((k) => k.t), j, id: G.party.id, at: !!e, sprite: e.sprite, scale: e.scale, camp: c.hidden, fig: e.m203die, hud: document.getElementById('party').textContent }; });
    check(r.n.length === 1 && r.id === 'aegis' && r.at && r.camp && r.scale === 1.2 && r.fig && /The Aegis/.test(r.hud) && /The Chord/.test(r.hud), 'hummed its line, the Aegis comes with you, and is not at the bow as well', r);
    r = await Q(() => { const L = []; DW_({ aegis_follow: false }); L.push(SIDE237.may()); DW_({ cloak_given: false }); L.push(/does not put that down/.test(NPCS.aegis_dw.quest(G).text), NPCS.aegis_dw.quest(G).choices.some((c) => /alto line/.test(c.t))); DW_({ cloak_given: false, sable_with: false, cloak_kept: true }); L.push(NPCS.aegis_dw.quest(G).choices.some((c) => /alto line/.test(c.t))); DW_({ ring_go: true }); L.push(SIDE237.may()); DW_({ ring_go: true, coda_done: true }); L.push(SIDE237.may()); return L; });
    check(r.join() === 'false,true,false,true,false,true', 'not where it never followed, nor with the cloak still in its hand, nor on the night of the ring; after it, yes', r);
    r = await Q(() => { const e = WITH_(), c = Engine.cam; const f = FOE_('proctor', c.x + 3.2, c.y, { hp: 60 }), n0 = SIDE237.A.st.blows; const seen = new Set(); T.run(14, () => { G.player.hp = 400; G.party.hp = 110; seen.add(SIDE237.A.k); return f.dead || f.hp < 30; }); return { hp: f.hp, k: [...seen], n: SIDE237.A.st.blows - n0, fo: Math.hypot(e.x - c.x, e.y - c.y) }; });
    check(r.hp < 60 && r.n >= 1 && r.k.includes('stepIn') && r.k.includes('arm') && r.k.includes('settle'), 'what comes at you it steps in to, and strikes with the arm', r); check(r.fo < 7.5, 'and it does not go far from you', r);
    r = await Q(() => { const e = WITH_(), c = Engine.cam; const f = FOE_('proctor', c.x + 11, c.y, { still: true, hp: 60 }); T.run(6); return [f.hp, Math.hypot(e.x - c.x, e.y - c.y)]; }); check(r[0] === 60 && r[1] < 4, 'it runs after nobody', r);
    r = await Q(() => { const e = WITH_(), c = Engine.cam; partyOrder('quiet'); const f = FOE_('proctor', c.x + 2, c.y, { still: true, hp: 60 }); T.run(6); return f.hp; }); check(r === 60, 'told not now, it does not lift a hand', r);
    r = await Q(() => { const e = WITH_(), c = Engine.cam; c.x = e.x - 1.5; c.y = e.y; partyOrder('wait'); T.run(0.5); e.facing = 0; SIDE237.A.out = 0; const a = FOE_('proctor', e.x + 4, e.y, { still: true, hp: 90 }), b = FOE_('proctor', e.x - 4, e.y, { still: true, hp: 90 }); a.state = b.state = 'idle'; partyAbility(); let s = [0, 0]; T.run(4, () => { s = [Math.max(s[0], a.stun || 0), Math.max(s[1], b.stun || 0)]; }); const back = !!MACHINES222.S.floor; return [s, back, G.party.cd > 30]; });
    check(r[0][0] > 2 && r[0][1] < 0.1 && !r[1] && r[2], 'the chord puts down who is before it, and nobody behind it, you included', r);
    r = await Q(() => { const e = WITH_(), c = Engine.cam; partyOrder('wait'); T.run(0.3); c.x = e.x + 2.5; c.y = e.y; SIDE237.A.out = 0; e.facing = 0; partyAbility(); let f = false; T.run(4, () => { e.facing = 0; f = f || !!MACHINES222.S.floor; }); return f; }); check(r === true, 'stand before it and you are on the ground too', r);
    r = await Q(() => { WITH_(); const c = G.ents.find((e) => e.id === 'aegis_dw'); partyHurt(9999); const g = G.ents.find((e) => e._p237g); T.run(1); const o = [G.party.id, !!g, c.hidden, /cracked knee/.test(__said.join(' '))]; Engine.cam.y -= 14; SIDE237.A.ghost.t = 21; T.run(0.2); o.push(G.ents.some((e) => e._p237g), c.hidden, NPCS.aegis_dw.quest(G).choices === undefined); G.party.downed = {}; o.push(!!NPCS.aegis_dw.quest(G).choices); return o; });
    check(r.join() === ',true,true,true,false,false,true,true', 'down, it sits on the cracked knee; later it is at the bow, and will not come until you have rested', r);
    r = await Q(() => { WITH_(); const s = JSON.parse(JSON.stringify(snapshotGame())); restoreGame(s); T.run(0.2); const o = [G.party.id, !!partyEnt(), G.ents.find((e) => e.id === 'aegis_dw').hidden]; loadMap('mausoleum'); G.state = 'play'; T.run(0.2); o.push(!!partyEnt()); __said.length = 0; loadMap('belfry'); G.state = 'play'; T.run(0.2); o.push(!!partyEnt(), /stair was not made/.test(__said.join(' '))); loadMap('mausoleum'); G.state = 'play'; T.run(0.2); o.push(!!partyEnt()); loadMap('deepwoods'); G.state = 'play'; Object.assign(G.flags, { ring_go: true }); T.run(0.2); o.push(G.party.id, G.ents.find((e) => e.id === 'aegis_dw').hidden); return o; });
    check(r.join() === 'aegis,true,true,true,false,true,true,,false', 'a save keeps it with you; it waits below the belfry; when the lamps are set it goes back to the others', r);
    r = await Q(() => { WITH_({ coda_done: true, coda_fight: true, requiem_done: false, lyra_requiem: true, coda_go: true }); loadMap('mausoleum'); G.state = 'play'; for (const e of G.ents) if (e.kind === 'enemy') e.dead = e.hidden = true; const l = G.ents.find((e) => e.id === 'lyra_dw'); if (!l) return null; l.hidden = false; const e = partyEnt(); return [SIDE237.wards()[0] === l, SIDE237.wards().length]; }); check(r === null || (r[0] && r[1] === 2), 'where Lyra sings, she is the first of the singers', r);
    // what is thought of you, and no number
    r = await Q(() => { DW_(); const o = {}; const has = (id, re) => { const q = NPCS[id].quest(G); return !!q && !!q.choices && q.choices.some((c) => re.test(c.t)); }, W = [['kaelen_dw', /the end of that/, 'kaelen'], ['lyra_dw', /Let me do that/, 'lyra'], ['sable_dw', /that line for/, 'sable']]; NPCS.sable_dw.quest(G); NPCS.lyra_dw.quest(G);
      o.before = W.map(([id, re]) => has(id, re)); for (const [, , w] of W) COMPANION_TALK.setBank(w, 6); o.after = W.map(([id, re]) => has(id, re)); o.said = W.map(([id, re]) => T.plain(NPCS[id].quest(G).choices.find((c) => re.test(c.t)).f(G)).slice(0, 40)); o.again = W.map(([id, re]) => has(id, re)); o.ap = G.flags.p237_ap; G.party = null; partyJoin('kaelen'); __said.length = 0; partyApproval(3, 'something you said'); partyApproval(-2); o.words = __said.slice(); partyChat(); o.chat = __said[__said.length - 1]; return o; });
    check(r.before.join() === 'false,false,false' && r.after.join() === 'true,true,true' && r.again.join() === 'false,false,false' && r.ap === 7, 'who thinks well of you lets you do one thing for them, once', r); check(r.words.length === 2 && !/\d/.test(r.words.join()) && /get behind me and not beside me/.test(r.chat), 'and says another thing on the road; and no number is shown', r);
    // the camp
    r = await Q(() => { DW_({ r235: 11, p237_hatch: 0 }); part4Land(); G.state = 'play'; const o = [G.ents.filter((e) => e._p237h).length, G.ents.filter((e) => /^(tobiah|kaelen)_dw$/.test(e.id) && !e.hidden).length]; __said.length = 0; Engine.cam.x = 25.6; Engine.cam.y = 43.2; T.run(24); o.push(__said.filter((t) => /stair|Did she/.test(t)).length, G.flags.p237_hatch); Engine.cam.x = 28; Engine.cam.y = 37; T.run(0.3); o.push(G.ents.filter((e) => e._p237h && e._p237h !== 'coaming').length, G.ents.filter((e) => /^(tobiah|kaelen)_dw$/.test(e.id) && !e.hidden).length); const a = NPCS.tobiah_dw.quest(G).text, b = NPCS.tobiah_dw.quest(G).text; o.push(/HEARD THE CHOIR/.test(a), /HEARD THE CHOIR/.test(b)); DW_({ p237_hatch: 0 }); part4Land(); G.state = 'play'; o.push(G.ents.filter((e) => e._p237h).length); return o; });
    check(r.join() === '3,0,3,2,0,2,true,false,0', 'the first evening Tobiah sits by Kaelen on the hatch-coaming and has lost a stair; then both are in their places; not where he was never pressed', r);
    r = await Q(() => { DW_(); const read = () => { useDeco(G.ents.find((e) => e._h66 === 'beam')); const b = T.plain(T.last().b); G.state = 'play'; return b; }; const a = read(); G.flags.coda_done = true; const b = read(); const h = G.ents.find((e) => e.id === 'p156_hetty'); __said.length = 0; if (h) { talk(h); } return [/Tamsin Reed/.test(a), /Nan Ambry|Edders/.test(a), /Nan Ambry/.test(b) && /Edders/.test(b) && /Harrow, at the gate/.test(b), !h || /Above his father/.test(__said.join(' '))]; });
    check(r.join() === 'true,false,true,true', 'the list on the beam can be read from the first night, and has the rope\'s names after the ring; Hetty was asked for them', r);
    r = await Q(() => { SIDE237.validate(Object.assign(G.flags, { p237_ap: 99, p237_hatch: '1', p237_names: -1 })); return [G.flags.p237_ap, G.flags.p237_hatch, G.flags.p237_names]; }); check(r.join() === '0,0,0', 'flags that are no such thing are none', r);
    check(errors.length === 0, 'no page error and no warning', errors.slice(0, 4));
  } finally { await browser.close(); }
  console.log(`${n - fails} passed, ${fails} failed`); process.exitCode = fails ? 1 : 0;
})();
