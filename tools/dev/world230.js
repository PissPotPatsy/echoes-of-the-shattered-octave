// The whole game in node, without a browser and without the browser lock (Phase 230).
//   const { game } = require('../tools/dev/world230.js'); const w = game(root, { cls: 0 }); w.run('...code of the page...')
// Every script of index.html is run in its order on a small document (tools/dev/fakedom.js): elements, clicks, text and saves are there, and
// nothing is drawn, heard or laid out. For rules, dice, saves and fights; never for pictures, a real key or a real finger. About ten seconds.
//   w.run(code)    runs code as the page would, and returns what it comes to (send objects back as JSON)
//   w.warns        what the page said on console.warn and console.error;  w.errs: scripts that did not load;  w.doc: the document
//   __seed(n) the dice, __rc how often they were thrown; __stage(map, x, y, dir) an empty floor; __spawn(type, x, y, chase); __msgs
//   opts: init (code run before any script), cls (the calling, 0 to 5), test (what js/strike200.js reads for a test), skip (scripts left out),
//         storage (localStorage's own), clock (new Clock(): timers, frames and performance.now go by it; without one no timer ever fires)
// js/megaliths153.js is left out: all it does at the start is paint (thirty seconds of it).
// To run the browser suites themselves on it: tools/dev/fakepage.js and tools/dev/quick.sh.
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { makeDocument } = require('./fakedom.js');

// One clock for every page of a test. Its time goes on only when somebody waits, so a slow machine changes nothing.
class Clock {
  constructor() { this.now = 0; this.n = 0; this.q = new Map(); }
  add(ms, fn, every) { const id = ++this.n; this.q.set(id, { at: this.now + Math.max(0, +ms || 0), fn, every: every ? Math.max(1, +ms || 1) : 0, id }); return id; }
  clear(id) { this.q.delete(id); }
  frame(fn) { const F = 1000 / 60; return this.add((Math.floor(this.now / F + 1e-6) + 1) * F - this.now, fn); }
  // the next thing due before `end`; false when there is none
  step(end) { let b = null; for (const t of this.q.values()) if (t.at <= end && (!b || t.at < b.at || (t.at === b.at && t.id < b.id))) b = t; if (!b) { this.now = Math.max(this.now, end); return false; } this.now = Math.max(this.now, b.at); if (b.every) b.at = this.now + b.every; else this.q.delete(b.id); b.fn(); return true; }
  async run(ms, until) { const end = this.now + ms; const air = () => new Promise((r) => setImmediate(r)); for (;;) { if (until && (await until())) return true; const to = until ? Math.min(end, this.now + 1000 / 60) : end; while (this.step(to)) await air(); await air(); if (this.now >= end) return until ? !!(await until()) : true; } }
}

function world(root, opt = {}) {
  const store = opt.store || new Map(), clock = opt.clock || null, timers = [];
  const fail = (e) => { if (opt.error) opt.error(e); else if (opt.warn) opt.warn(e); };
  const px = (w, h) => ({ width: w | 0 || 1, height: h | 0 || 1, data: new Uint8ClampedArray(Math.max(4, (w | 0 || 1) * (h | 0 || 1) * 4)) });
  const context = (cv, kind) => {
    if (/webgl|webgpu|bitmap/.test(String(kind))) return null; if (cv._ctx) return cv._ctx; const grad = { addColorStop() {} };
    const o = { canvas: cv, createImageData: (w, h) => (w && w.data ? px(w.width, w.height) : px(w, h)), getImageData: (x, y, w, h) => px(w, h), putImageData() {}, measureText: (s) => ({ width: String(s).length * 6, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 }), createLinearGradient: () => grad, createRadialGradient: () => grad, createConicGradient: () => grad, createPattern: () => ({ setTransform() {} }), getTransform: () => ({ a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }), getLineDash: () => [], isPointInPath: () => false };
    return (cv._ctx = new Proxy(o, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' ? (t[k] = /^[a-z]/.test(k) && !/Style|globalAlpha|lineWidth|font|filter|text|shadow|imageSmoothing|globalComp|lineCap|lineJoin/.test(k) ? () => undefined : 0) : undefined), set: (t, k, v) => { t[k] = v; return true; } }));
  };
  let win = null; const D = makeDocument({ call: (f) => { try { f(); } catch (e) { fail(e); } }, context, window: () => win, later: (f) => g.setTimeout(f, 0),
    // with a clock, a picture comes: empty, 64 by 64, a thousandth of a second after it is asked for
    picture: clock ? (im) => { clock.add(1, () => { im.complete = true; im.naturalWidth = im.naturalHeight = 64; if (!im._a.width) { im.width = im.height = 64; } im.dispatchEvent(event('load', { bubbles: false })); }); } : null }), doc = D.doc, event = D.event; win = new D.El('#window');
  const guard = (f, a) => () => { try { f(...a); } catch (e) { fail(e); } };
  // sound: every node is there and every call is taken; nothing is heard, and no recording is ever decoded
  const param = () => { const o = { value: 0, defaultValue: 0 }; for (const k of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'setValueCurveAtTime', 'cancelScheduledValues', 'cancelAndHoldAtTime']) o[k] = (v) => { if (/^set|Ramp/.test(k) && Number.isFinite(v)) o.value = v; return o; }; return o; };
  const node = (c, x) => new Proxy(Object.assign({ context: c, connect: (n) => n, disconnect() {}, start() {}, stop() {}, addEventListener() {}, removeEventListener() {}, setPeriodicWave() {}, getByteFrequencyData() {}, getFloatTimeDomainData() {}, getByteTimeDomainData() {}, setPosition() {}, setOrientation() {}, buffer: null, onended: null, loop: false, type: '', curve: null, fftSize: 2048, frequencyBinCount: 1024 }, x), { get: (t, k) => (k in t || typeof k !== 'string' ? t[k] : (t[k] = param())) });
  const Sound = function () { const c = { sampleRate: 44100, state: 'running', baseLatency: 0, resume: async () => {}, suspend: async () => {}, close: async () => {}, addEventListener() {}, removeEventListener() {}, get currentTime() { return clock ? clock.now / 1000 : 0; }, decodeAudioData: () => new Promise(() => {}), createBuffer: (n, len, r) => { const d = Array.from({ length: n }, () => new Float32Array(len)); return { numberOfChannels: n, length: len, sampleRate: r, duration: len / r, getChannelData: (i) => d[i], copyToChannel() {}, copyFromChannel() {} }; }, startRendering: () => new Promise(() => {}) }; c.destination = node(c); c.listener = node(c); c.audioWorklet = { addModule: async () => {} }; return new Proxy(c, { get: (t, k) => (k in t ? t[k] : typeof k === 'string' && /^create/.test(k) ? () => node(c) : undefined) }); };
  const Ev = function (t, o) { return event(t, o); };
  const g = { console: { log() {}, info() {}, debug() {}, warn: (...a) => (opt.warn || (() => {}))(...a), error: (...a) => (opt.warn || (() => {}))(...a), table() {}, group() {}, groupEnd() {}, time() {}, timeEnd() {} }, document: doc,
    localStorage: { getItem: (k) => (store.has(String(k)) ? store.get(String(k)) : null), setItem: (k, v) => { store.set(String(k), String(v)); }, removeItem: (k) => { store.delete(String(k)); }, key: (i) => [...store.keys()][i] || null, get length() { return store.size; }, clear: () => store.clear() },
    navigator: { userAgent: 'node', language: 'en', languages: ['en'], hardwareConcurrency: 2, deviceMemory: 8, maxTouchPoints: 0, onLine: true, getGamepads: () => (g.__pads || []), vibrate() {}, serviceWorker: undefined, clipboard: { writeText: async (t) => { g.__clip = t; }, readText: async () => g.__clip || '' }, platform: 'Linux', storage: {}, mediaDevices: {} },
    location: { href: 'http://127.0.0.1/index.html?nosw=1', search: '?nosw=1', hash: '', pathname: '/index.html', origin: 'http://127.0.0.1', host: '127.0.0.1', hostname: '127.0.0.1', protocol: 'http:', reload() {}, replace() {} }, history: { replaceState() {}, pushState() {} },
    screen: { width: 1280, height: 800, orientation: { type: 'landscape-primary', addEventListener() {} } }, innerWidth: 1280, innerHeight: 800, outerWidth: 1280, outerHeight: 800, devicePixelRatio: 1, scrollX: 0, scrollY: 0,
    setTimeout: (f, ms, ...a) => (clock ? clock.add(ms, guard(f, a)) : timers.push(f)), clearTimeout: (i) => { if (clock) clock.clear(i); }, setInterval: (f, ms, ...a) => (clock ? clock.add(ms, guard(f, a), true) : 0), clearInterval: (i) => { if (clock) clock.clear(i); }, requestAnimationFrame: (f) => (clock ? clock.frame(guard(() => f(g.performance.now()), [])) : 0), cancelAnimationFrame: (i) => { if (clock) clock.clear(i); }, requestIdleCallback: (f) => (clock ? clock.add(1, guard(f, [{ didTimeout: false, timeRemaining: () => 10 }])) : 0), cancelIdleCallback: (i) => { if (clock) clock.clear(i); }, queueMicrotask: clock ? queueMicrotask : () => {},
    performance: { _t: 0, now: () => (clock ? clock.now + (g.performance._t += 0.001) : 123456), mark() {}, measure() {}, getEntriesByType: () => [], getEntriesByName: () => [], timeOrigin: 0 },   // (it creeps on by itself, or a loop that waits for it would never end)
    addEventListener: (...a) => win.addEventListener(...a), removeEventListener: (...a) => win.removeEventListener(...a), dispatchEvent: (e) => win.dispatchEvent(e._mine ? e : event(e.type, e)), matchMedia: (q) => ({ matches: /reduced-motion/.test(q) ? !!opt.reducedMotion : /coarse/.test(q) ? !!opt.touch : false, media: q, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} }), getComputedStyle: (e) => new Proxy({}, { get: (t, k) => (k === 'getPropertyValue' ? (a) => e.style.getPropertyValue(a) : k === 'display' ? (e.hidden ? 'none' : e.style.display || 'block') : k === 'visibility' ? e.style.visibility || 'visible' : k === 'opacity' ? e.style.opacity || '1' : (e.style && e.style[k]) || '') }),
    Image: function (w, h) { const e = new D.El('img'); if (w) e.width = w; if (h) e.height = h; return e; }, Audio: function () { return new D.El('audio'); }, Path2D: function () { return new Proxy({}, { get: () => () => {} }); }, OffscreenCanvas: function (w, h) { const c = new D.El('canvas'); c.width = w; c.height = h; return c; }, ImageData: function (a, b, c) { if (a && a.length != null) return { data: a, width: b, height: c || a.length / 4 / b }; return px(a, b); }, DOMMatrix: function () { return {}; }, DOMParser: function () { return { parseFromString: (h) => { const e = new D.El('html'); D.parse(String(h), e); return Object.assign(e, { body: e.querySelector('body') || e, documentElement: e }); } }; }, MutationObserver: function (cb) { return D.watch(cb); }, ResizeObserver: function () { return { observe() {}, disconnect() {}, unobserve() {} }; }, IntersectionObserver: function () { return { observe() {}, disconnect() {}, unobserve() {} }; }, AudioContext: Sound, webkitAudioContext: Sound, OfflineAudioContext: Sound, AudioParam: function () {}, AudioNode: function () {}, Event: Ev, CustomEvent: Ev, KeyboardEvent: Ev, MouseEvent: Ev, PointerEvent: Ev, TouchEvent: Ev, WheelEvent: Ev, InputEvent: Ev, HTMLElement: D.El, HTMLCanvasElement: D.El, HTMLImageElement: D.El, HTMLInputElement: D.El, HTMLButtonElement: D.El, Element: D.El, Node: D.El, Worker: function () { return { postMessage() {}, terminate() {}, addEventListener() {} }; }, Blob, File: function () {}, FileReader: function () {}, XMLHttpRequest: function () { return { open() {}, send() {}, setRequestHeader() {}, addEventListener() {} }; }, WebSocket: function () { return { send() {}, close() {}, addEventListener() {} }; }, indexedDB: undefined, caches: undefined, crypto: require('crypto').webcrypto, TextEncoder, TextDecoder, URL, URLSearchParams, btoa, atob, structuredClone, AbortController, alert() {}, confirm: () => true, prompt: () => null, getSelection: () => null, scrollTo() {}, open: () => null, close() {}, speechSynthesis: undefined,
    // the game's own data files; anything else never answers
    fetch: (u) => { const f = path.join(root, decodeURIComponent(String(u && u.url ? u.url : u).replace(/^https?:\/\/[^/]+/, '').replace(/[?#].*$/, ''))); if (!clock || !/\.(json|txt|md|webmanifest)$/.test(f) || !f.startsWith(path.resolve(root)) || !fs.existsSync(f)) return new Promise(() => {}); const t = fs.readFileSync(f, 'utf8'); return Promise.resolve({ ok: true, status: 200, headers: { get: () => null }, text: async () => t, json: async () => JSON.parse(t) }); } };
  g.window = g; g.self = g; g.top = g; g.parent = g; Object.assign(g, opt.globals);
  for (const k in opt.storage || {}) store.set(k, String(opt.storage[k]));
  if (opt.test) store.set('echoes-strike200-test', JSON.stringify(opt.test));
  const c = vm.createContext(g); const run = (code, f) => vm.runInContext(code, c, { filename: f || 'eval' });
  run('(function(){ let s = 424242; Math.random = () => (s = (s * 16807) % 2147483647) / 2147483647; const D0 = Date, p = performance; Date.now = () => 1700000000000 + ' + (clock ? 'Math.floor(p.now())' : '0') + '; globalThis.Date = new Proxy(D0, { construct: (t, a, n) => (a.length ? new D0(...a) : new D0(D0.now())), apply: () => new D0(D0.now()).toString() }); })()');
  if (opt.init) run(opt.init);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), errs = [], inside = (t) => (new RegExp('<' + t + '[^>]*>([\\s\\S]*)</' + t + '>', 'i').exec(html) || [])[1] || '';
  D.parse(inside('head'), doc.head); D.parse(inside('body'), doc.body); doc.title = (doc.head.querySelector('title') || {}).textContent || '';
  const skip = ['megaliths153.js'].concat(opt.skip || []), tags = doc.querySelectorAll('script');
  for (const s of tags) { const src = (s.getAttribute('src') || '').replace(/\?.*$/, ''); if (!src || skip.includes(path.basename(src)) || (opt.block && opt.block(src))) continue; const f = path.join(root, src); doc.currentScript = s; try { run(fs.readFileSync(f, 'utf8'), f); } catch (e) { errs.push([src, ((e && e.stack) || String(e)).split('\n').slice(0, 4).join(' | ')]); fail(e); } } doc.currentScript = null;
  return { run, errs, g, timers, store, doc, win, event, clock };
}

const START = (cls, name) => `G.state = 'title'; CREATE.name = ${JSON.stringify(name || 'Solo')}; CREATE.face = 1; CREATE.cls = ${cls || 0}; CREATE.bio = []; CREATE.attrs = Object.assign({}, CLASSES[CREATE.cls].attrs); startGame(); document.getElementById('btn-intro-skip').click();`;
function game(root, o = {}) {
  const warns = []; const w = world(root, Object.assign({ warn: (...a) => { warns.push(a.map((x) => (x && x.stack || String(x)).split('\n').slice(0, 4).join(' | ')).join(' ').slice(0, 500)); } }, o));
  w.timers.length = 0; w.warns = warns;
  w.run(START(o.cls) + `
    var __msgs = []; { const _m = msg; msg = function (t) { __msgs.push(String(t)); return _m.apply(this, arguments); }; }
    var __rc = 0, __seed = (n) => { let s = ((Math.imul(n || 777, 2654435761) >>> 0) % 2147483646) + 1; __rc = 0; Math.random = () => { __rc++; return (s = (s * 16807) % 2147483647) / 2147483647; }; };
    var __stage = (map, x, y, dir) => { GFX.illustratedScreens = false; loadMap(map, { x, y, dir }); G.state = 'play'; G.fadeT = 0; G.keys = {}; G.vel.x = G.vel.y = 0; G.dead = false; G.noise = 2; G.attack.t = 0; G.song.t = 0;
      for (let i = G.ents.length - 1; i >= 0; i--) if (G.ents[i].kind !== 'deco') G.ents.splice(i, 1); G.player.hp = G.player.hpMax; };
    var __spawn = (type, x, y, chase) => { const e = hydrate({ kind: 'enemy', type, x, y }); if (chase) { e.state = 'chase'; e.alertT = 99; } if (type === 'legionnaire') e.p205prov = true; G.ents.push(e); return e; };
    0`);
  return w;
}
module.exports = { world, game, Clock, START };
