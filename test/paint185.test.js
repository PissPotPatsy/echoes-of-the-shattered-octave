// Phase 185: the words painted into today's places reach the canvas in French.
//   PREVIEW_URL=http://127.0.0.1:39491 PLAYWRIGHT_MODULE=/opt/npm-tools/node_modules/playwright node test/paint185.test.js
// js/story-i18n.js wraps CanvasRenderingContext2D.fillText, so a painted sign is translated like any other line, but
// only if locales/story/fr.json has it. Phase 179's vault scrolls and frieze, the apse's words, and Phase 180's
// Velocity Cordon notice and the Inland Express's letterboard had none. This suite paints each of them with French
// chosen, records every string the modules hand to fillText, and asks the runtime for each one's French.
'use strict';
const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const URL = process.env.PREVIEW_URL || 'http://127.0.0.1:3000';
let fails = 0;
const check = (name, fn) => { try { fn(); console.log('PASS ' + name); } catch (e) { fails++; console.log('FAIL ' + name + '\n' + (e.message || e)); } };

(async () => {
  const browser = await chromium.launch({ headless: true, args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    const errors = []; page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(URL);
    await page.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof ORGANUM179 !== 'undefined' && typeof VALLEY180 !== 'undefined', null, { timeout: 120000 });
    // a line painted past the edge of its canvas is cut off: measure each one as drawn (the French, through
    // story-i18n's measureText), capped by its maxWidth, and placed by its textAlign
    const OVER = () => {
      window.__p185over = (ctx, t, x, maxW) => {
        let w = ctx.measureText(t).width; if (typeof maxW === 'number') w = Math.min(w, maxW);
        const a = ctx.textAlign, left = a === 'center' ? x - w / 2 : (a === 'right' || a === 'end') ? x - w : x;
        return left < -0.5 || left + w > ctx.canvas.width + 0.5 ? t + ' (' + Math.round(left) + '..' + Math.round(left + w) + ' of ' + ctx.canvas.width + ')' : null;
      };
    };
    await page.evaluate(OVER);
    // the English on a page of its own: a texture is painted once, so this page's French pass must be its first
    const pageEn = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    pageEn.on('pageerror', (e) => errors.push('en: ' + e.message));
    await pageEn.goto(URL);
    await pageEn.waitForFunction(() => typeof Engine !== 'undefined' && Engine.sprites.proctor && typeof VALLEY180 !== 'undefined', null, { timeout: 120000 });
    await pageEn.evaluate(OVER);
    const overEn = await pageEn.evaluate(() => {
      const P = CanvasRenderingContext2D.prototype, ft = P.fillText, over = [];
      P.fillText = function (t, x, y, maxW) { if (typeof t === 'string') { const o = __p185over(this, t, x, maxW); if (o) over.push(o); } return ft.apply(this, arguments); };
      try { if (typeof VALLEY180.paintAll === 'function') VALLEY180.paintAll(); } finally { P.fillText = ft; }
      return over;
    });
    await pageEn.close();
    await page.evaluate(async () => { await ACCESS.setLocale('fr'); });
    const got = await page.evaluate(() => {
      // record what each painter hands to fillText (the English), on top of story-i18n's own wrapper
      const P = CanvasRenderingContext2D.prototype, ft = P.fillText, seen = { organum: [], valley: [] }, over = [];
      let into = null;
      P.fillText = function (t, x, y, maxW) { if (into && typeof t === 'string') { into.push(t); const o = __p185over(this, t, x, maxW); if (o) over.push(o); } return ft.apply(this, arguments); };
      const out = { painted: {}, missing: {}, hooks: {}, over };
      try {
        into = seen.organum; ORGANUM179.paintGlass(); ORGANUM179.paintMural();
        into = seen.valley;
        out.hooks.valley = typeof VALLEY180.paintAll === 'function';
        if (out.hooks.valley) VALLEY180.paintAll();
      } finally { into = null; P.fillText = ft; }
      // French only if the runtime's answer keeps none of the English words: a generic pattern can otherwise turn
      // "The surplus of the Light," into "The surplus sur Light," and count as translated
      const SAME = new Set(['organum', 'octave', 'note', 'notes', 'cordon', 'express', 'tramway', 'surplus']);   // the same word in French
      const english = (en, fr) => fr == null || en.toLowerCase().match(/[a-z]{2,}/g).some((w) => !SAME.has(w) && new RegExp('\\b' + w + '\\b', 'i').test(fr));
      for (const k of Object.keys(seen)) {
        const words = [...new Set(seen[k])].filter((t) => /[A-Za-z]{2}/.test(t));
        out.painted[k] = words;
        out.missing[k] = words.filter((t) => english(t, STORY_I18N.translate(t))).map((t) => t + ' => ' + STORY_I18N.translate(t));
      }
      out.sample = { organum: STORY_I18N.translate('One Note. One Law.'), valley: STORY_I18N.translate('VELOCITY CORDON') };
      out.locale = STORY_I18N.locale;
      return out;
    });
    check('the story is in French', () => assert.equal(got.locale, 'fr'));
    check('the Organum paints its scrolls, frieze and apse words (more than 20 lines)', () => assert.ok(got.painted.organum.length > 20, got.painted.organum.length + ' lines'));
    check('every line painted in the Organum has its French', () => assert.deepEqual(got.missing.organum, []));
    check('the Valley can be painted on its own (VALLEY180.paintAll)', () => assert.equal(got.hooks.valley, true));
    check('the Valley paints its notices and the letterboard (more than 10 lines)', () => assert.ok((got.painted.valley || []).length > 10, String((got.painted.valley || []).length)));
    check('every line painted in the Valley has its French', () => { assert.ok((got.painted.valley || []).length, 'nothing painted'); assert.deepEqual(got.missing.valley, []); });
    check('every line painted in the Valley stays on its sign, in English', () => assert.deepEqual(overEn, []));
    check('every line painted in the Organum and the Valley stays on its canvas, in French', () => assert.deepEqual(got.over, []));
    check('no runtime errors', () => assert.deepEqual(errors, []));
  } finally { await browser.close(); }
  console.log(fails ? fails + ' failed' : 'all passed');
  process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
