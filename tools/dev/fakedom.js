// A small document for node (Phase 230): enough of the DOM for this game's own pages, and no more. Used by tools/dev/world230.js.
// There: elements, text, attributes, classes, dataset, style as plain values, innerHTML read and written, the selectors the game and its tests use,
// events that bubble. Not there: layout (every box is 100 by 100), stylesheets, focus order, forms, anything drawn (a canvas takes every call and keeps nothing).
'use strict';
const VOID = new Set(['br', 'img', 'input', 'hr', 'meta', 'link', 'source', 'area', 'base', 'col', 'embed', 'track', 'wbr']), RAW = new Set(['script', 'style']);
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: '\'', nbsp: '\u00a0', middot: '·', mdash: '—', ndash: '–', hellip: '…', times: '×', rarr: '→', larr: '←', laquo: '«', raquo: '»' };
const dec = (s) => (s.indexOf('&') < 0 ? s : s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENT[e] || m)));
const enc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), encA = (s) => enc(s).replace(/"/g, '&quot;');
const camel = (s) => s.replace(/-(\w)/g, (m, c) => c.toUpperCase()), kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

function makeDocument(hooks) {
  let doc = null; const watchers = [];
  const changed = (el, added, removed) => { if (watchers.length) for (const w of watchers) if (w.on.some(([t, o]) => o.childList && (t === el || (o.subtree && t.contains(el))))) w.cb([{ type: 'childList', target: el, addedNodes: added, removedNodes: removed }], w); };
  class Node0 {
    constructor() { this.parentNode = null; this._on = null; }
    get parentElement() { const p = this.parentNode; return p && p.nodeType === 1 ? p : null; }
    get isConnected() { let n = this; while (n.parentNode) n = n.parentNode; return n === doc; }
    get ownerDocument() { return doc; }
    _at(d) { const p = this.parentNode; if (!p) return null; return p.childNodes[p.childNodes.indexOf(this) + d] || null; }
    get nextSibling() { return this._at(1); } get previousSibling() { return this._at(-1); }
    get nextElementSibling() { let n = this; do n = n.nextSibling; while (n && n.nodeType !== 1); return n; } get previousElementSibling() { let n = this; do n = n.previousSibling; while (n && n.nodeType !== 1); return n; }
    remove() { if (this.parentNode) this.parentNode.removeChild(this); }
    replaceWith(...c) { const p = this.parentNode; if (!p) return; for (const x of c) p.insertBefore(x, this); p.removeChild(this); }
    before(...c) { for (const x of c) this.parentNode.insertBefore(x, this); } after(...c) { const n = this.nextSibling; for (const x of c) this.parentNode.insertBefore(x, n); }
    contains(n) { for (; n; n = n.parentNode) if (n === this) return true; return false; }
    addEventListener(t, f, o) { if (!f) return; const L = (this._on = this._on || {}); (L[t] = L[t] || []).push([f, o === true || !!(o && o.capture), !!(o && o.once)]); }
    removeEventListener(t, f) { const L = this._on && this._on[t]; if (L) { const i = L.findIndex((q) => q[0] === f); if (i >= 0) L.splice(i, 1); } }
    _fire(e, cap) { e.currentTarget = this; const L = this._on && this._on[e.type]; if (L) for (const q of L.slice()) if (cap == null || q[1] === cap) { if (q[2]) this.removeEventListener(e.type, q[0]); hooks.call(() => (typeof q[0] === 'function' ? q[0].call(this, e) : q[0].handleEvent(e))); if (e._now) return; } if (cap !== true && typeof this['on' + e.type] === 'function') hooks.call(() => this['on' + e.type](e)); }
    dispatchEvent(e) {
      e.target = e.srcElement = this; const up = []; for (let n = this.parentNode; n; n = n.parentNode) up.push(n); if (up[up.length - 1] === doc && hooks.window) up.push(hooks.window());
      for (const n of up.slice().reverse()) { if (n._fire) n._fire(e, true); if (e._stop) return !e.defaultPrevented; } this._fire(e); if (e.bubbles !== false) for (const n of up) { if (e._stop) break; if (n._fire) n._fire(e, false); } return !e.defaultPrevented;
    }
  }
  class Text0 extends Node0 { constructor(t) { super(); this.nodeType = 3; this.nodeName = '#text'; this.data = String(t); } get textContent() { return this.data; } set textContent(v) { this.data = String(v); } get nodeValue() { return this.data; } set nodeValue(v) { this.data = String(v); } cloneNode() { return new Text0(this.data); } get _html() { return enc(this.data); } }
  const NUMS = ['width', 'height'], REFL = ['src', 'href', 'type', 'title', 'alt', 'name', 'placeholder', 'min', 'max', 'step', 'lang', 'role', 'htmlFor', 'rel'], BOOL = ['hidden', 'disabled', 'checked', 'selected', 'open', 'readOnly', 'multiple', 'autofocus', 'loop', 'controls'];
  class El extends Node0 {
    constructor(tag) {
      super(); this.nodeType = 1; this.localName = String(tag).toLowerCase(); this.tagName = this.nodeName = this.localName.toUpperCase(); this.childNodes = []; this._a = {}; this.scrollTop = this.scrollLeft = 0; this.tabIndex = -1; const me = this, st = {};
      this.style = new Proxy(st, { get: (t, k) => (k === 'setProperty' ? (a, v) => { t[camel(a)] = String(v); } : k === 'removeProperty' ? (a) => { delete t[camel(a)]; } : k === 'getPropertyValue' ? (a) => t[a.startsWith('--') ? a : camel(a)] || '' : k === 'cssText' ? Object.entries(t).map(([a, v]) => kebab(a) + ': ' + v + ';').join(' ') : typeof k === 'string' && k in t ? t[k] : ''), set: (t, k, v) => { if (k === 'cssText') { for (const q in t) delete t[q]; for (const d of String(v).split(';')) { const i = d.indexOf(':'); if (i > 0) t[camel(d.slice(0, i).trim())] = d.slice(i + 1).trim(); } } else t[k] = v == null ? '' : String(v); return true; } });
      this.dataset = new Proxy({}, { get: (t, k) => (typeof k === 'string' ? me._a['data-' + kebab(k)] : undefined), set: (t, k, v) => { me._a['data-' + kebab(k)] = String(v); return true; }, has: (t, k) => 'data-' + kebab(String(k)) in me._a, deleteProperty: (t, k) => { delete me._a['data-' + kebab(k)]; return true; }, ownKeys: () => Object.keys(me._a).filter((q) => q.startsWith('data-')).map((q) => camel(q.slice(5))), getOwnPropertyDescriptor: (t, k) => ({ value: me._a['data-' + kebab(k)], enumerable: true, configurable: true }) });
      const cl = () => (me._a.class || '').split(/\s+/).filter(Boolean), put = (L) => { me._a.class = L.join(' '); };
      this.classList = { add: (...c) => { const L = cl(); for (const x of c) if (!L.includes(x)) L.push(x); put(L); }, remove: (...c) => put(cl().filter((x) => !c.includes(x))), toggle: (c, f) => { const h = cl().includes(c), on = f === undefined ? !h : !!f; if (on !== h) put(on ? cl().concat(c) : cl().filter((x) => x !== c)); return on; }, contains: (c) => cl().includes(c), replace: (a, b) => put(cl().map((x) => (x === a ? b : x))), get length() { return cl().length; }, item: (i) => cl()[i] || null, forEach: (f) => cl().forEach(f), [Symbol.iterator]: () => cl()[Symbol.iterator](), toString: () => me._a.class || '' };
      if (this.localName === 'canvas') { this._w = 300; this._h = 150; } if (this.localName === 'img') { this.complete = false; this.naturalWidth = this.naturalHeight = 0; } if (/^(audio|video)$/.test(this.localName)) { this.paused = true; this.volume = 1; this.currentTime = 0; this.duration = NaN; }
    }
    get children() { return this.childNodes.filter((n) => n.nodeType === 1); } get childElementCount() { return this.children.length; } get firstChild() { return this.childNodes[0] || null; } get lastChild() { return this.childNodes[this.childNodes.length - 1] || null; } get firstElementChild() { return this.children[0] || null; } get lastElementChild() { const c = this.children; return c[c.length - 1] || null; }
    hasChildNodes() { return this.childNodes.length > 0; }
    get id() { return this._a.id || ''; } set id(v) { this._a.id = String(v); } get className() { return this._a.class || ''; } set className(v) { this._a.class = String(v); }
    get attributes() { return Object.entries(this._a).map(([name, value]) => ({ name, value })); }
    getAttribute(k) { return k === 'style' ? this.style.cssText || null : k in this._a ? this._a[k] : null; } setAttribute(k, v) { k = String(k); if (k === 'style') this.style.cssText = v; else this._a[k] = String(v); if (this._w !== undefined && NUMS.includes(k)) this[k === 'width' ? '_w' : '_h'] = +v || 0; if (k === 'value') this._v = undefined; if (k === 'src' && this.localName === 'img' && hooks.picture) hooks.picture(this); } removeAttribute(k) { delete this._a[k]; } hasAttribute(k) { return k in this._a; } toggleAttribute(k, f) { const on = f === undefined ? !(k in this._a) : f; if (on) this._a[k] = ''; else delete this._a[k]; return on; } getAttributeNames() { return Object.keys(this._a); }
    get width() { return this._w !== undefined ? this._w : +this._a.width || 0; } set width(v) { if (this._w !== undefined) this._w = v | 0; else this._a.width = String(v); } get height() { return this._h !== undefined ? this._h : +this._a.height || 0; } set height(v) { if (this._h !== undefined) this._h = v | 0; else this._a.height = String(v); }
    get value() { if (this._v !== undefined) return this._v; if (this.localName === 'select') { const o = this.querySelectorAll('option'), s = o.find((q) => q.selected) || o[0]; return s ? s.value : ''; } if (this.localName === 'option') return 'value' in this._a ? this._a.value : this.textContent; if (this.localName === 'textarea') return this.textContent; return this._a.value || ''; }
    set value(v) { v = String(v); if (this.localName === 'select') { for (const o of this.querySelectorAll('option')) o.selected = o.value === v; return; } this._v = v; }
    get options() { return this.querySelectorAll('option'); } get selectedIndex() { return Math.max(0, this.options.findIndex((o) => o.selected)); } set selectedIndex(i) { this.options.forEach((o, n) => { o.selected = n === i; }); }
    get valueAsNumber() { return parseFloat(this.value); }
    get textContent() { let s = ''; for (const n of this.childNodes) s += n.textContent; return s; } set textContent(v) { const old = this.childNodes; for (const n of old) n.parentNode = null; this.childNodes = []; if (v != null && v !== '') this.appendChild(new Text0(v)); else if (old.length) changed(this, [], old); }
    get innerText() { return this.textContent; } set innerText(v) { this.textContent = v; }
    get innerHTML() { return this.childNodes.map((n) => n._html).join(''); } set innerHTML(v) { for (const n of this.childNodes) n.parentNode = null; this.childNodes = []; parse(String(v), this); changed(this, this.childNodes.slice(), []); }
    get _html() { const a = Object.entries(this._a).map(([k, v]) => ` ${k}="${encA(v)}"`).join('') + (this.style.cssText ? ` style="${encA(this.style.cssText)}"` : ''); return `<${this.localName}${a}>` + (VOID.has(this.localName) ? '' : (RAW.has(this.localName) ? this.textContent : this.innerHTML) + `</${this.localName}>`); }
    get outerHTML() { return this._html; }
    insertBefore(c, ref) {
      if (c.nodeType === 11) { for (const x of c.childNodes.slice()) this.insertBefore(x, ref); return c; } if (c.parentNode) c.parentNode.removeChild(c); const i = ref ? this.childNodes.indexOf(ref) : -1; if (i < 0) this.childNodes.push(c); else this.childNodes.splice(i, 0, c); c.parentNode = this; changed(this, [c], []); return c;
    }
    appendChild(c) { return this.insertBefore(c, null); }
    append(...c) { for (const x of c) this.appendChild(x && x.nodeType ? x : new Text0(x)); } prepend(...c) { const f = this.firstChild; for (const x of c) this.insertBefore(x && x.nodeType ? x : new Text0(x), f); }
    removeChild(c) { const i = this.childNodes.indexOf(c); if (i < 0) throw new Error('removeChild: not a child of this'); this.childNodes.splice(i, 1); c.parentNode = null; changed(this, [], [c]); return c; }
    replaceChild(n, o) { this.insertBefore(n, o); this.removeChild(o); return o; } replaceChildren(...c) { this.textContent = ''; this.append(...c); }
    insertAdjacentElement(w, e) { if (w === 'beforebegin') this.parentNode.insertBefore(e, this); else if (w === 'afterbegin') this.insertBefore(e, this.firstChild); else if (w === 'beforeend') this.appendChild(e); else this.parentNode.insertBefore(e, this.nextSibling); return e; }
    insertAdjacentHTML(w, h) { const t = new El('div'); t.innerHTML = h; const L = t.childNodes.slice(); if (w === 'afterbegin' || w === 'afterend') L.reverse(); for (const n of L) this.insertAdjacentElement(w, n); } insertAdjacentText(w, t) { this.insertAdjacentElement(w, new Text0(t)); }
    cloneNode(deep) { const e = new El(this.localName); Object.assign(e._a, this._a); e.style.cssText = this.style.cssText; if (deep) for (const n of this.childNodes) e.appendChild(n.cloneNode(true)); return e; }
    matches(s) { return sel(s).some((c) => fits(this, c, c.length - 1)); } closest(s) { for (let n = this; n && n.nodeType === 1; n = n.parentNode) if (n.matches(s)) return n; return null; }
    querySelectorAll(s) { const C = sel(s), out = []; walk(this, (n) => { if (C.some((c) => fits(n, c, c.length - 1, this))) out.push(n); }); return out; }
    querySelector(s) { const C = sel(s); let r = null; walk(this, (n) => { if (!r && C.some((c) => fits(n, c, c.length - 1, this))) { r = n; return true; } return !!r; }); return r; }
    getElementsByTagName(t) { return this.querySelectorAll(t); } getElementsByClassName(c) { return this.querySelectorAll('.' + c.trim().split(/\s+/).join('.')); }
    click() { if (this.disabled) return; if (this.localName === 'input' && /checkbox|radio/.test(this.type)) { this.checked = this.type === 'radio' ? true : !this.checked; this.dispatchEvent(event('click')); this.dispatchEvent(event('input')); this.dispatchEvent(event('change')); return; } this.dispatchEvent(event('click')); }
    focus() { doc.activeElement = this; this.dispatchEvent(event('focus', { bubbles: false })); } blur() { if (doc.activeElement === this) doc.activeElement = doc.body; } select() {} setSelectionRange() {} scrollIntoView() {} scrollTo() {} scrollBy() {} setPointerCapture() {} releasePointerCapture() {} hasPointerCapture() { return false; } requestPointerLock() {} requestFullscreen() { return Promise.resolve(); } showModal() { this.open = true; } close() { this.open = false; } reset() {}
    getBoundingClientRect() { return { left: 0, top: 0, right: 100, bottom: 100, width: 100, height: 100, x: 0, y: 0 }; } getClientRects() { return [this.getBoundingClientRect()]; }
    set src(v) { this._a.src = String(v); if (this.localName === 'img' && hooks.picture) hooks.picture(this); } get src() { return this._a.src || ''; }
    get offsetWidth() { return 100; } get offsetHeight() { return 100; } get offsetLeft() { return 0; } get offsetTop() { return 0; } get offsetParent() { return this.parentNode; } get clientWidth() { return 100; } get clientHeight() { return 100; } get scrollHeight() { return 100; } get scrollWidth() { return 100; }
    animate() { return { cancel() {}, finish() {}, play() {}, pause() {}, finished: Promise.resolve(), addEventListener() {} }; } getAnimations() { return []; } getContext(k) { return hooks.context(this, k); } toDataURL() { return 'data:image/png;base64,AAAA'; } toBlob(f) { hooks.later(() => f(null)); } captureStream() { return { getTracks: () => [], getVideoTracks: () => [], addTrack() {} }; } transferControlToOffscreen() { return this; }
    play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } load() {} canPlayType() { return 'probably'; } decode() { return Promise.resolve(); }
  }
  for (const k of REFL) if (!(k in El.prototype)) { const a = k === 'htmlFor' ? 'for' : k.toLowerCase(); Object.defineProperty(El.prototype, k, { get() { return this._a[a] || (k === 'type' && this.localName === 'button' ? 'submit' : ''); }, set(v) { this._a[a] = String(v); }, configurable: true }); }
  for (const k of BOOL) if (!(k in El.prototype)) Object.defineProperty(El.prototype, k, { get() { return k.toLowerCase() in this._a; }, set(v) { if (v) this._a[k.toLowerCase()] = ''; else delete this._a[k.toLowerCase()]; }, configurable: true });
  function event(type, o) { const e = Object.assign({ type, bubbles: true, cancelable: true, defaultPrevented: false, detail: 0, timeStamp: 0, isTrusted: true, button: 0, buttons: 0, clientX: 50, clientY: 50, pointerId: 1, pointerType: 'mouse', touches: [], changedTouches: [], targetTouches: [], shiftKey: false, ctrlKey: false, altKey: false, metaKey: false, repeat: false }, o); if (!e.preventDefault || !e._mine) { e._mine = true; e.preventDefault = () => { e.defaultPrevented = true; }; e.stopPropagation = () => { e._stop = true; }; e.stopImmediatePropagation = () => { e._stop = e._now = true; }; e.composedPath = () => []; } return e; }
  function walk(e, f) { for (const n of e.childNodes) if (n.nodeType === 1) { if (f(n) === true) return true; if (walk(n, f)) return true; } return false; }

  // ---- selectors: a list of alternatives; each a row of [how it hangs on the one before, tests]
  const cache = new Map();
  function sel(s) {
    s = String(s).trim(); let C = cache.get(s); if (C) return C; C = []; let i = 0, row = [], how = ' ', T = [];
    const end = () => { if (T.length) { row.push([how, T]); T = []; } }, bad = () => { throw new Error('selector not known here: ' + s); };
    const str = () => { const q = s[i]; if (q === '"' || q === '\'') { const j = s.indexOf(q, i + 1); const v = s.slice(i + 1, j); i = j + 1; return v; } const m = /^[^\]\s)]+/.exec(s.slice(i)); i += m[0].length; return m[0]; };
    while (i < s.length) {
      const c = s[i];
      if (c === ',') { end(); C.push(row); row = []; how = ' '; i++; while (s[i] === ' ' || s[i] === '\n') i++; } else if (/[\s>+~]/.test(c)) { end(); const m = /^[\s>+~]+/.exec(s.slice(i))[0]; i += m.length; if (s[i] !== ',') how = m.trim() || ' '; } else if (c === '*') { T.push(() => true); i++; } else if (c === '#' || c === '.') { const m = /^((?:[\w-]|[^\x00-\x7f]|\\.)+)/.exec(s.slice(i + 1)); if (!m) bad(); const v = m[1].replace(/\\(.)/g, '$1'); i += 1 + m[1].length; T.push(c === '#' ? (e) => e._a.id === v : (e) => (' ' + (e._a.class || '') + ' ').includes(' ' + v + ' ')); } else if (c === '[') {
        const m = /^\[\s*([\w:-]+)\s*(?:([~^$*|]?=)\s*)?/.exec(s.slice(i)); if (!m) bad(); i += m[0].length; let v = null; if (m[2]) v = str(); i = s.indexOf(']', i) + 1; const k = m[1], op = m[2];
        T.push((e) => { const a = e.getAttribute(k); if (a == null) return false; if (!op) return true; return op === '=' ? a === v : op === '^=' ? a.startsWith(v) : op === '$=' ? a.endsWith(v) : op === '*=' ? a.includes(v) : op === '~=' ? a.split(/\s+/).includes(v) : a === v || a.startsWith(v + '-'); });
      } else if (c === ':') {
        const m = /^::?([\w-]+)(\()?/.exec(s.slice(i)); i += m[0].length; let arg = null; if (m[2]) { let d = 1, j = i; while (d && j < s.length) { if (s[j] === '(') d++; else if (s[j] === ')') d--; j++; } arg = s.slice(i, j - 1); i = j; } const k = m[1], n = (e) => e.parentNode ? e.parentNode.children.indexOf(e) + 1 : 1;
        if (k === 'not') T.push((e) => !e.matches(arg)); else if (k === 'is' || k === 'where') T.push((e) => e.matches(arg)); else if (k === 'has') T.push((e) => !!e.querySelector(arg.replace(/^\s*>\s*/, ''))); else if (k === 'first-child') T.push((e) => n(e) === 1); else if (k === 'last-child') T.push((e) => !e.nextElementSibling); else if (k === 'last-of-type' || k === 'first-of-type') T.push((e) => { const L = e.parentNode.children.filter((q) => q.localName === e.localName); return L[k[0] === 'l' ? L.length - 1 : 0] === e; }); else if (k === 'nth-child' || k === 'nth-of-type') T.push((e) => { const L = k === 'nth-child' ? null : e.parentNode.children.filter((q) => q.localName === e.localName), p = L ? L.indexOf(e) + 1 : n(e); if (arg === 'odd') return p % 2 === 1; if (arg === 'even') return p % 2 === 0; const a = /^(-?\d*)n(?:\s*\+\s*(\d+))?$/.exec(arg); if (a) { const f = a[1] === '' ? 1 : +a[1] || 0, b = +a[2] || 0; return (p - b) % f === 0 && (p - b) / f >= 0; } return p === +arg; }); else if (k === 'checked') T.push((e) => e.checked || e.selected); else if (k === 'disabled') T.push((e) => e.disabled); else if (k === 'enabled') T.push((e) => !e.disabled); else if (k === 'empty') T.push((e) => !e.childNodes.length); else if (k === 'scope') T.push((e, root) => e === root); else if (k === 'root') T.push((e) => e.localName === 'html'); else if (k === 'has-text') { const t = arg.replace(/^["']|["']$/g, '').toLowerCase(); T.push((e) => e.textContent.toLowerCase().includes(t)); } else if (k === 'visible') T.push(() => true); else if (/^(focus|hover|active|focus-visible|focus-within)$/.test(k)) T.push((e) => k[0] === 'f' && doc.activeElement === e); else T.push(() => false);
      } else { const m = /^[\w-]+/.exec(s.slice(i)); if (!m) bad(); i += m[0].length; const t = m[0].toLowerCase(); T.push((e) => e.localName === t); }
    }
    end(); C.push(row); cache.set(s, C); return C;
  }
  function fits(e, row, i, root) {
    if (!row.length) return false; if (!row[i][1].every((t) => t(e, root))) return false; if (i === 0) return true; const how = row[i][0];
    if (how === '>') return !!e.parentNode && e.parentNode.nodeType === 1 && fits(e.parentNode, row, i - 1, root); if (how === '+') return !!e.previousElementSibling && fits(e.previousElementSibling, row, i - 1, root);
    if (how === '~') { for (let n = e.previousElementSibling; n; n = n.previousElementSibling) if (fits(n, row, i - 1, root)) return true; return false; }
    for (let n = e.parentNode; n && n.nodeType === 1; n = n.parentNode) if (fits(n, row, i - 1, root)) return true; return false;
  }
  function parse(h, into) {
    const re = /<!--[\s\S]*?-->|<!doctype[^>]*>|<(\/?)([a-zA-Z][\w-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?|\s*\/(?!>))*)\s*(\/?)>|[^<]+|</gi, at = [into]; let m;
    while ((m = re.exec(h))) {
      const top = at[at.length - 1]; if (!m[2]) { if (m[0][0] !== '<' || m[0] === '<') { const t = new Text0(dec(m[0])); t.parentNode = top; top.childNodes.push(t); } continue; } const tag = m[2].toLowerCase();
      if (m[1]) { for (let i = at.length - 1; i > 0; i--) if (at[i].localName === tag) { at.length = i; break; } continue; }
      const e = new El(tag); for (const a of (m[3] || '').matchAll(/([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g)) e.setAttribute(a[1], dec(a[2] !== undefined ? a[2] : a[3] !== undefined ? a[3] : a[4] || ''));
      e.parentNode = top; top.childNodes.push(e); if (RAW.has(tag)) { const j = h.toLowerCase().indexOf('</' + tag, re.lastIndex), t = new Text0(h.slice(re.lastIndex, j < 0 ? h.length : j)); t.parentNode = e; e.childNodes.push(t); re.lastIndex = j < 0 ? h.length : h.indexOf('>', j) + 1; } else if (!VOID.has(tag) && !m[4]) at.push(e);
    }
  }

  doc = new El('#document'); doc.nodeType = 9; const html = new El('html'), head = new El('head'), body = new El('body'); doc.appendChild(html); html.append(head, body); const byId = new Map();
  Object.assign(doc, { documentElement: html, head, body, activeElement: body, readyState: 'complete', hidden: false, visibilityState: 'visible', cookie: '', title: '', currentScript: null, pointerLockElement: null, fullscreenElement: null, fonts: { ready: Promise.resolve(), load: () => Promise.resolve([]), check: () => true, add() {}, addEventListener() {} },
    createElement: (t) => new El(t), createElementNS: (n, t) => new El(t), createTextNode: (t) => new Text0(t), createComment: () => new Text0(''), createDocumentFragment: () => { const f = new El('#fragment'); f.nodeType = 11; return f; }, createEvent: () => event(''), createRange: () => ({ selectNodeContents() {}, createContextualFragment: (h) => { const f = doc.createDocumentFragment(); parse(h, f); return f; } }), createTreeWalker: (root) => { const L = []; const go = (n) => { for (const c of n.childNodes || []) { if (c.nodeType === 3) L.push(c); go(c); } }; go(root); let i = -1; return { currentNode: root, nextNode() { return (this.currentNode = L[++i] || null); } }; }, exitPointerLock() {}, exitFullscreen: () => Promise.resolve(), hasFocus: () => true, elementFromPoint: () => null, execCommand: () => true, getSelection: () => null,
    getElementById(id) { const c = byId.get(id); if (c && c._a.id === id && c.isConnected) return c; let r = null; walk(doc, (n) => { if (n._a.id === id) { r = n; return true; } return false; }); if (r) byId.set(id, r); return r; } });
  return { doc, event, El, parse, watch: function (cb) { const w = { cb, on: [] }; watchers.push(w); return { observe(t, o) { w.on.push([t, o || {}]); }, disconnect() { w.on.length = 0; }, takeRecords: () => [] }; } };
}
module.exports = { makeDocument };
