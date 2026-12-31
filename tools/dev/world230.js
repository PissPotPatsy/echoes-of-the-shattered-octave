// The whole game in node, without a browser and without the browser lock (Phase 230).
//   const { game } = require('../tools/dev/world230.js'); const w = game(root, { cls: 0 }); w.run('...code of the page...')
// Every script of index.html is run in its order on a stand-in page: every element, canvas and sound is there and does nothing, so
// this is for rules, dice, saves and fights, never for pictures, a real key or a real finger. It starts in about ten seconds.
//   w.run(code)    runs code as the page would, and returns what it comes to (send objects back as JSON)
//   w.warns        what the page said on console.warn and console.error;  w.errs: scripts that did not load
//   __seed(n) the dice, __rc how often they were thrown; __stage(map, x, y, dir) an empty floor; __spawn(type, x, y, chase); __msgs
//   opts: init (code run before any script), cls (the calling, 0 to 5), test (what js/strike200.js reads for a test), skip (scripts left out), storage (localStorage's own)
// js/megaliths153.js is left out: all it does at the start is paint (thirty seconds of it).
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
function world(root, opt = {}) {
  const store = new Map();
  const mkEl = (tag) => {
    const L = {}, kids = [], st = new Proxy({}, { get: (t, k) => (k in t ? t[k] : k === 'setProperty' || k === 'removeProperty' ? () => {} : ''), set: (t, k, v) => { t[k] = v; return true; } });
    const cls = new Set();
    const base = { tagName: String(tag).toUpperCase(), nodeType: 1, style: st, dataset: {}, children: kids, childNodes: kids, value: '', textContent: '', innerHTML: '', id: '', className: '', hidden: false, disabled: false, checked: false, width: 300, height: 150, naturalWidth: 0, naturalHeight: 0, complete: false,
      offsetWidth: 100, offsetHeight: 100, clientWidth: 1280, clientHeight: 800, scrollTop: 0, isConnected: true, parentNode: null, parentElement: null, nextSibling: null, previousSibling: null, firstElementChild: null, nextElementSibling: null, get firstChild() { return kids[0] || null; }, get lastChild() { return kids[kids.length - 1] || null; }, get childElementCount() { return kids.length; },
      classList: { add: (...a) => a.forEach((x) => cls.add(x)), remove: (...a) => a.forEach((x) => cls.delete(x)), toggle: (x, f) => { const on = f == null ? !cls.has(x) : f; on ? cls.add(x) : cls.delete(x); return on; }, contains: (x) => cls.has(x), replace() {} },
      addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, setAttribute(k, v) { base['@' + k] = v; }, getAttribute(k) { return base['@' + k] == null ? null : base['@' + k]; }, removeAttribute() {}, hasAttribute: () => false,
      appendChild(c) { kids.push(c); if (c) c.__p = base; return c; }, append(...c) { kids.push(...c); }, prepend() {}, insertBefore(c) { kids.push(c); if (c) c.__p = base; return c; }, removeChild(c) { const i = kids.indexOf(c); if (i >= 0) kids.splice(i, 1); else kids.length = Math.max(0, kids.length - 1); return c; }, remove() { const p = base.__p; if (p) p.removeChild(base); }, replaceChildren() { kids.length = 0; }, replaceWith() {}, insertAdjacentHTML() {}, insertAdjacentElement() {}, contains: () => false, closest: () => null, matches: () => false, focus() {}, blur() {}, click() {}, scrollIntoView() {}, cloneNode: () => mkEl(tag),
      querySelector: (s) => (base['?' + s] = base['?' + s] || mkEl('div')), querySelectorAll: () => [], getElementsByTagName: () => [], getElementsByClassName: () => [], getBoundingClientRect: () => ({ left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100, x: 0, y: 0 }),
      getContext: () => ctx(base), toDataURL: () => 'data:,', toBlob() {}, play: () => Promise.resolve(), pause() {}, load() {}, animate: () => ({ cancel() {}, finished: Promise.resolve() }), requestPointerLock() {}, setPointerCapture() {}, captureStream: () => ({ getTracks: () => [] }) };
    return base;
  };
  const px = (w, h) => ({ width: w | 0 || 1, height: h | 0 || 1, data: new Uint8ClampedArray(Math.max(4, (w | 0 || 1) * (h | 0 || 1) * 4)) });
  const ctx = (cv) => {
    if (cv._ctx) return cv._ctx;
    const grad = { addColorStop() {} };
    const o = { canvas: cv, createImageData: (w, h) => (w && w.data ? px(w.width, w.height) : px(w, h)), getImageData: (x, y, w, h) => px(w, h), putImageData() {}, measureText: (s) => ({ width: String(s).length * 6, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }), createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad, createPattern: () => ({ setTransform() {} }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), getLineDash: () => [], isPointInPath: () => false, getParameter: () => 0, getExtension: () => null };
    return (cv._ctx = new Proxy(o, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? (t[k] = /^[a-z]/.test(k) && !/Style|globalAlpha|lineWidth|font|filter|text|shadow|imageSmoothing|globalComp|lineCap|lineJoin/.test(k) ? () => undefined : 0) : undefined), set: (t, k, v) => { t[k] = v; return true; } }));
  };
  const els = new Map();
  const byId = (id) => { if (!els.has(id)) { const e = mkEl(id === 'view' ? 'canvas' : 'div'); e.id = id; els.set(id, e); } return els.get(id); };
  const doc = mkEl('document');
  Object.assign(doc, { nodeType: 9, readyState: 'complete', hidden: false, visibilityState: 'visible', cookie: '', documentElement: mkEl('html'), head: mkEl('head'), body: mkEl('body'), currentScript: null, activeElement: null, title: '', fonts: { ready: Promise.resolve(), load: () => Promise.resolve([]), check: () => true, add() {} },
    getElementById: byId, createElement: mkEl, createElementNS: (n, t) => mkEl(t), createTextNode: (t) => ({ nodeType: 3, textContent: t }), createDocumentFragment: () => mkEl('fragment'), querySelector: (s) => (/^#[\w-]+$/.test(s) ? byId(s.slice(1)) : byId('?' + s)), querySelectorAll: () => [], exitPointerLock() {}, hasFocus: () => true, createEvent: () => ({ initEvent() {} }), createRange: () => ({}), pointerLockElement: null });
  const timers = [];
  const g = { console: { log() {}, info() {}, debug() {}, warn: (...a) => (opt.warn || (() => {}))(...a), error: (...a) => (opt.warn || (() => {}))(...a) }, document: doc,
    localStorage: { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => { store.set(k, String(v)); }, removeItem: (k) => { store.delete(k); }, key: (i) => [...store.keys()][i] || null, get length() { return store.size; }, clear: () => store.clear() },
    navigator: { userAgent: 'node', language: 'en', languages: ['en'], hardwareConcurrency: 2, deviceMemory: 8, maxTouchPoints: 0, onLine: true, getGamepads: () => (g.__pads || []), vibrate() {}, serviceWorker: undefined, clipboard: {}, platform: 'Linux', storage: {}, mediaDevices: {} },
    location: { href: 'http://127.0.0.1/index.html?nosw=1', search: '?nosw=1', hash: '', pathname: '/index.html', origin: 'http://127.0.0.1', host: '127.0.0.1', hostname: '127.0.0.1', protocol: 'http:', reload() {}, replace() {} }, history: { replaceState() {}, pushState() {} },
    screen: { width: 1280, height: 800, orientation: { type: 'landscape-primary', addEventListener() {} } }, innerWidth: 1280, innerHeight: 800, outerWidth: 1280, outerHeight: 800, devicePixelRatio: 1, scrollX: 0, scrollY: 0,
    setTimeout: (f, ms) => { timers.push(f); return timers.length; }, clearTimeout() {}, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, cancelAnimationFrame() {}, requestIdleCallback: () => 0, cancelIdleCallback() {}, queueMicrotask: () => {},
    performance: { now: () => 123456, mark() {}, measure() {}, getEntriesByType: () => [], getEntriesByName: () => [], timeOrigin: 0 }, addEventListener() {}, removeEventListener() {}, dispatchEvent() { return true; }, matchMedia: (q) => ({ matches: false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }), getComputedStyle: () => new Proxy({}, { get: (t, k) => (k === 'getPropertyValue' ? () => '' : '') }),
    Image: function () { return mkEl('img'); }, Audio: function () { return mkEl('audio'); }, Path2D: function () { return new Proxy({}, { get: () => () => {} }); }, OffscreenCanvas: function (w, h) { const c = mkEl('canvas'); c.width = w; c.height = h; return c; }, ImageData: function (a, b, c) { if (a && a.length != null) return { data: a, width: b, height: c || a.length / 4 / b }; return px(a, b); }, DOMMatrix: function () { return {}; }, DOMParser: function () { return { parseFromString: () => doc }; }, MutationObserver: function () { return { observe() {}, disconnect() {}, takeRecords: () => [] }; }, ResizeObserver: function () { return { observe() {}, disconnect() {}, unobserve() {} }; }, IntersectionObserver: function () { return { observe() {}, disconnect() {}, unobserve() {} }; }, Event: function (t) { this.type = t; }, CustomEvent: function (t, o) { this.type = t; Object.assign(this, o); }, KeyboardEvent: function () {}, MouseEvent: function () {}, PointerEvent: function () {}, HTMLElement: function () {}, HTMLCanvasElement: function () {}, HTMLImageElement: function () {}, Element: function () {}, Node: function () {}, Worker: function () { return { postMessage() {}, terminate() {}, addEventListener() {} }; }, Blob: function () {}, File: function () {}, FileReader: function () {}, fetch: () => new Promise(() => {}), XMLHttpRequest: function () { return { open() {}, send() {}, setRequestHeader() {}, addEventListener() {} }; }, WebSocket: function () { return { send() {}, close() {}, addEventListener() {} }; }, indexedDB: undefined, caches: undefined, crypto: require('crypto').webcrypto, TextEncoder, TextDecoder, URL, URLSearchParams, btoa, atob, structuredClone, AbortController, alert() {}, confirm: () => true, prompt: () => null, getSelection: () => null, scrollTo() {}, open: () => null, close() {}, speechSynthesis: undefined };
  let s = 424242; const M = {};
  g.window = g; g.self = g; g.globalThis = undefined; delete g.globalThis; g.top = g; g.parent = g;
  for (const k in opt.storage || {}) store.set(k, String(opt.storage[k]));
  if (opt.test) store.set('echoes-strike200-test', JSON.stringify(opt.test));
  const c = vm.createContext(g); const run = (code, f) => vm.runInContext(code, c, { filename: f || 'eval' });
  run('(function(){ let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const D0 = Date; Date.now = () => 1700000000000; })()');
  if (opt.init) run(opt.init);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), errs = [];
  const skip = ['megaliths153.js'].concat(opt.skip || []);
  for (const m of html.matchAll(/<script src="([^"?]+)[^"]*"/g)) { if (skip.includes(path.basename(m[1]))) continue; const f = path.join(root, m[1]); doc.currentScript = Object.assign(mkEl('script'), { src: 'http://127.0.0.1/' + m[1] }); try { run(fs.readFileSync(f, 'utf8'), f); } catch (e) { errs.push([m[1], e && (e.stack || e.message || String(e)).split('\n').slice(0, 4).join(' | ')]); } }
  return { run, errs, g, timers, store };
}

function game(root, o = {}) {
  const warns = []; const w = world(root, Object.assign({ warn: (...a) => { warns.push(a.map((x) => (x && x.stack || String(x)).split('\n').slice(0, 4).join(' | ')).join(' ').slice(0, 500)); } }, o));
  if (o.timers) for (let i = 0; i < w.timers.length && i < 3000; i++) { try { w.timers[i](); } catch (e) { warns.push("timer " + e.message); } } w.timers.length = 0;
  w.warns = warns;
  w.run(`
    G.state = 'title'; CREATE.name = 'Solo'; CREATE.face = 1; CREATE.cls = ${o.cls || 0}; CREATE.bio = []; CREATE.attrs = Object.assign({}, CLASSES[CREATE.cls].attrs); startGame(); document.getElementById('btn-intro-skip').onclick({ stopPropagation() {} });
    var __msgs = []; { const _m = msg; msg = function (t) { __msgs.push(String(t)); return _m.apply(this, arguments); }; }
    var __rc = 0, __seed = (n) => { let s = ((Math.imul(n || 777, 2654435761) >>> 0) % 2147483646) + 1; __rc = 0; Math.random = () => { __rc++; return (s = (s * 16807) % 2147483647) / 2147483647; }; };
    var __stage = (map, x, y, dir) => { GFX.illustratedScreens = false; loadMap(map, { x, y, dir }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.vel.x = G.vel.y = 0; G.dead = false; G.noise = 2; G.attack.t = 0; G.song.t = 0;
      for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'deco') G.ents.splice(i, 1); G.player.hp = G.player.hpMax; };
    var __spawn = (type, x, y, chase) => { const e = hydrate({ kind: 'enemy', type, x, y }); if (chase) { e.state = 'chase'; e.alertT = 99; } if (type === 'legionnaire') e.p205prov = true; G.ents.push(e); return e; };
    0`);
  return w;
}
module.exports = { world, game };
