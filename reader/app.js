'use strict';
{
/* ---------- helpers and saved things ---------- */
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const keep = { get(k, d){ try{ return JSON.parse(localStorage.getItem('octave.' + k)) ?? d }catch{ return d } },
               set(k, v){ try{ localStorage.setItem('octave.' + k, JSON.stringify(v)) }catch{} } };
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const BOOKS = [null,
  {no:'One', name:'The Silenced Province', plate:'#1f4a3d', ink:'#efe6c8'},
  {no:'Two', name:'The Great Discord', plate:'#8a3022', ink:'#f6d9bd'},
  {no:'Three', name:'The Hall of Carriage', plate:'#2f3a72', ink:'#d9def7'},
  {no:'Four', name:'The Relief Shift', plate:'#c3d3d6', ink:'#1d3138'},
  {no:'Five', name:'The Resonant Accord', plate:'#5a3a78', ink:'#f0dcf5'}];
const WPM = 250;
const DEFAULTS = {look:'auto', face:'literata', size:20, lead:1.6, wide:'medium', mode:'scroll', just:false, names:false, rate:1, voice:''};
const S = Object.assign({}, DEFAULTS, keep.get('settings', {}));
const device = keep.get('device', null) || Math.random().toString(36).slice(2, 10); keep.set('device', device);
let places = keep.get('places', {});   // chapter id -> {p,o,f,done,at,t,d}: block, how far into it, share read, when saved, when last read
let notes = keep.get('notes', {});     // note id -> {ch,sp,so,ep,eo,q,n,at,s}
let buried = keep.get('buried', {});   // when each note was removed, so an old file can't bring it back
let gone = keep.get('gone', {});       // notes removed here but not yet on the account
let index = [], byId = {}, view = '', chapter = null;

const chaptersOf = b => index.filter(c => c.b === b);
const fmtTime = w => { const m = Math.max(1, Math.round(w / WPM)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60 ? m % 60 + ' min' : '') };
const share = c => { const r = places[c.id]; return r ? (r.done ? 1 : r.f || 0) : 0 };
const bookShare = b => { let t = 0, w = 0; for (const c of chaptersOf(b)) { w += c.w; t += c.w * share(c) } return w ? t / w : 0 };
const secret = c => c.fresh && !S.names && places[c.id]?.p == null;   // ticking a chapter doesn't give its name away, reading it does
const nameOf = c => secret(c) ? '' : c.t;
const latest = b => { let best = null; for (const id in places) { const c = byId[id]; if (c && places[id].p != null && (!b || c.b === b) && (!best || places[id].t > places[best.id].t)) best = c } return best };
const nextOf = c => index[index.indexOf(c) + 1] || null;
/* where "Continue" should go: the last chapter read if it isn't finished, otherwise the next unread one */
const resume = b => { const c = latest(b), all = b ? chaptersOf(b) : index; if (c && places[c.id].f < 1) return c;
  if (!c && !all.some(x => share(x) > 0)) return null; return all.slice(c ? all.indexOf(c) + 1 : 0).find(x => share(x) < 1) || all.find(x => share(x) < 1) || null };

/* ---------- books: fetched once, then kept in memory ---------- */
const shelfBooks = {};
function load(b){
  if (window.BOOKS_INSIDE) return shelfBooks[b] ||= Promise.resolve(Object.fromEntries(JSON.parse($('b' + b + '-json').textContent).map(c => [c.id, c])));
  return shelfBooks[b] ||= fetch('books/b' + b + '.json').then(r => { if (!r.ok) throw Error(r.status); return r.json() })
    .then(list => Object.fromEntries(list.map(c => [c.id, c]))).catch(e => { delete shelfBooks[b]; throw e });
}
async function loadRest(){ for (const b of [1,2,3,4,5]) try{ await load(b) }catch{} }

/* ---------- look ---------- */
const darkMedia = matchMedia('(prefers-color-scheme: dark)');
function applyLook(){
  const host = document.documentElement.dataset.theme;
  const dark = host ? host === 'dark' : darkMedia.matches;
  const look = S.look === 'auto' ? (dark ? 'night' : 'day') : S.look, turned = document.documentElement.dataset.look !== look;
  document.documentElement.dataset.look = look;
  const t = $('text');
  document.documentElement.style.setProperty('--read', S.face === 'plain' ? '"Atkinson Hyperlegible",Verdana,sans-serif' : S.face === 'goudy' ? '"Goudy Bookletter 1911",Georgia,serif' : 'Literata,Georgia,serif');
  t.style.setProperty('--size', S.size + 'px'); t.style.setProperty('--lead', S.lead);
  t.style.setProperty('--wide', {narrow:27, medium:34, wide:44}[S.wide] * S.size + 'px');   // px, so quotes and datelines share the body's edge
  t.classList.toggle('just', S.just); if (turned) redraw();
}
darkMedia.addEventListener('change', applyLook);
new MutationObserver(applyLook).observe(document.documentElement, {attributeFilter:['data-theme']});

/* Book Four's plate is pale; at night it turns over, dark plate and pale sand */
const tint = b => { const B = BOOKS[b], f = b === 4 && document.documentElement.dataset.look === 'night'; return {plate: f ? B.ink : B.plate, ink: f ? B.plate : B.ink} };
const plates = new Map();   // canvas -> options, so a resize can redraw them
function sand(canvas, b, opt = {}){
  const o = Object.assign({book:b, progress:bookShare(b), ...tint(b)}, opt);
  plates.set(canvas, o); try{ window.Sand?.draw(canvas, o) }catch(e){ console.warn(e) }
}
function redraw(){ for (const [c, o] of plates) if (!c.isConnected) { window.Sand?.stop?.(c); plates.delete(c) } else if (c.clientWidth) try{ window.Sand?.draw(c, {...o, ...tint(o.book), animate:false}) }catch{} }

/* ---------- shelf ---------- */
/* the sand keeps clear of the words, so it waits a moment for the type */
const typeIn = Promise.race([document.fonts?.ready ?? 0, new Promise(r => setTimeout(r, 900))]);
let shelfDrawn = '';
function drawShelf(){
  const last = resume(0), now = last ? last.b : latest(0)?.b || 1;
  $('bands').innerHTML = [1,2,3,4,5].map(b => {
    const B = BOOKS[b], sh = bookShare(b), at = resume(b), words = chaptersOf(b).reduce((a, c) => a + c.w, 0);
    const state = sh >= .9999 ? 'Finished' : at && (sh > 0 || latest(b)) ? clamp(Math.round(sh * 100), 1, 99) + '% read, at ' + at.l : fmtTime(words) + ' of reading';
    const go = b === now ? (last ? `<a class="btn" href="#${last.id}">Continue ${esc(last.l)}</a>` : `<a class="btn" href="#${chaptersOf(now)[0].id}">${bookShare(now) ? 'Read again' : 'Start reading'}</a>`) + (installer ? ' <button class="btn ghost" type="button" data-do="install">Install the app</button>' : '') : '';
    return `<section class="band b${b}${b === now ? ' now' : ''}"><canvas aria-hidden="true"></canvas><a class="cover" href="#book-${b}" aria-label="Book ${B.no}, ${esc(B.name)}, contents"></a><div class="say"><h2>${esc(B.name)}</h2><p>Book ${B.no}. ${esc(state)}</p>${go}</div></section>` }).join('');
  const first = !shelfDrawn; shelfDrawn = 'y';
  const cs = [...document.querySelectorAll('#bands canvas')];   // one plate a frame, the open book first, so a slow machine shows words at once
  cs.map((c, i) => [c, i + 1]).sort((x, y) => (y[1] === now) - (x[1] === now)).forEach(([c, b], i) => { let n = i + 1; const step = () => { if (!c.isConnected) return; --n > 0 ? requestAnimationFrame(step) : sand(c, b, {animate:first && b === now}) }; typeIn.then(() => requestAnimationFrame(step)) });
}

/* ---------- contents of one book ---------- */
const TICK = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M7.5 12.5l3 3 6-7"/></svg>';
const BACK = '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>';
let bookOpen = 0;
function drawBook(b, fresh = true){
  bookOpen = b; const B = BOOKS[b], cs = chaptersOf(b), at = resume(b), sh = bookShare(b), left = cs.reduce((a, c) => a + c.w * (1 - share(c)), 0);
  let list = '', openOl = false;
  for (const c of cs) {
    if (c.part || !openOl) { if (openOl) list += '</ol>'; if (c.part) list += `<h2>${esc(secret(c) ? c.part.split(':')[0] : c.part)}</h2>`; list += '<ol>'; openOl = true }
    const s = share(c), nm = nameOf(c), solo = !nm;
    list += `<li class="${at === c ? 'here' : ''}"><a href="#${c.id}"><b>${esc(nm || c.l)}</b><small>${solo ? 'Name hidden until you open it' : esc(c.l)}</small><span class="len">${s >= 1 ? 'Read' : s > .01 ? fmtTime(c.w * (1 - s)) + ' left' : fmtTime(c.w)}</span></a><button class="tick" type="button" data-tick="${c.id}" aria-pressed="${s >= 1}" aria-label="${esc(c.l)} read" title="Mark as read">${TICK}</button>${s > .01 && s < 1 ? `<i style="width:${(s * 100).toFixed(1)}%"></i>` : ''}</li>`;
  }
  list += '</ol>';
  const html = `<section class="band b${b}"><canvas aria-hidden="true"></canvas><a class="ic" href="#" aria-label="Shelf" title="Shelf">${BACK}</a><div class="say"><h1>${esc(B.name)}</h1><p>Book ${B.no}. ${sh >= .9999 ? 'Finished' : sh > 0 ? fmtTime(left) + ' left' : fmtTime(left) + ' of reading'}</p><a class="btn" href="#${(at || cs[0]).id}">${at ? 'Continue ' + esc(at.l) : sh > 0 ? 'Read again' : 'Start reading'}</a></div></section><div class="toc b${b}">${list}</div>`;
  const y = scrollY; $('book').innerHTML = html;
  sand($('book').querySelector('canvas'), b, {animate:fresh}); if (!fresh) scrollTo(0, y);
}
$('book').addEventListener('click', e => { const t = e.target.closest('[data-tick]'); if (!t) return;
  const id = t.dataset.tick, done = !(share(byId[id]) >= 1);
  const old = places[id];
  savePlace(id, {...(old || {}), ...(!done && old?.p != null ? {p:-1, o:0} : {}), done, f: done ? 1 : 0, at: Date.now(), t: old?.t || 0}, 0);   // ticking is not reading: "Continue" stays put
  drawBook(bookOpen, false);
  document.querySelector(`[data-tick="${id}"]`)?.focus({preventScroll:true});
  const before = done ? chaptersOf(bookOpen).slice(0, chaptersOf(bookOpen).indexOf(byId[id])).filter(c => share(c) < 1) : [];
  if (before.length) toast('Marked as read.', 'Mark all before it too', () => { for (const c of before) savePlace(c.id, {...(places[c.id] || {}), done:true, f:1, at:Date.now(), t:places[c.id]?.t || 0}, 0); drawBook(bookOpen, false) }) });

/* ---------- reader ---------- */
const text = $('text'), pager = $('pager'), R = $('read');
const RULE = '<svg viewBox="0 0 74 22" aria-hidden="true"><path d="M4 6v10M13 4v14M22 2v18M31 1v20M43 1v7M43 14v7M52 2v18M61 4v14M70 6v10"/></svg>';
let els = [], head, tail, cur = {p:0, o:0}, page = 0, pages = 1, step = 1, progY = -1, opening = 0, target = null, pageLeftX = 0, held = null, aim = null, firstOpen = true, touched = false, openedAt = 0;
const paged = () => S.mode === 'pages';

async function openChapter(id, to, stamp){
  const c = byId[id], turn = ++opening; chapter = c; stopTalk(id); touched = false; openedAt = Date.now();
  R.className = 'view b' + c.b + (paged() ? ' pages' : ' scrolls'); document.body.classList.remove('away');
  $('rback').href = '#book-' + c.b; $('rwhere').href = '#book-' + c.b; $('rwhere').textContent = 'Book ' + BOOKS[c.b].no + ', ' + c.l;
  $('selbar').hidden = true; els = []; text.innerHTML = '<p class="d" style="padding:40px 20px">Opening ' + esc(c.l) + '…</p>'; text.classList.remove('turn'); text.style.transform = 'none';   // a page still sliding would be measured in the wrong place
  let data;
  try{ data = (await load(c.b))[id] }catch{
    if (turn !== opening) return;
    text.innerHTML = '<div style="padding:60px 20px"><p>This book didn’t load. Check your connection, then try again.</p><p><button class="btn" type="button" data-do="retry">Try again</button></p></div>'; return }
  if (turn !== opening) return;
  const n = nextOf(c), B = BOOKS[c.b];
  const block = ([k, h], i) => k === 'h' ? `<div class="h" data-i="${i}" role="separator">${RULE}</div>` : k === 'q' ? `<blockquote class="q" data-i="${i}">${h}</blockquote>` : `<p class="${k}" data-i="${i}">${h}</p>`;
  const front = data.front ? '<blockquote class="q">' + data.front.map(x => x[1]).join('') + '</blockquote>' : '';
  const nn = n && nameOf(n), newBook = n && n.b !== c.b;
  text.innerHTML = `<header class="open head"><canvas aria-hidden="true"></canvas><p>${c.part ? esc(c.part) + '<br>' : ''}${esc(c.l)}</p><h1>${esc(c.t)}</h1></header>${front}${data.x.map(block).join('')}` +
    `<footer class="open next${n ? ' b' + n.b : ''}"><canvas aria-hidden="true"></canvas><p>${!n ? 'The end of Book Five' : newBook ? 'The end of Book ' + B.no : 'Next'}</p><h2>${esc(!n ? 'Echoes of the Shattered Octave' : newBook ? BOOKS[n.b].name : nn || n.l)}</h2><a class="btn" ${n ? `href="#${n.id}" data-done="1"` : 'href="#" data-done="1"'}>${!n ? 'Back to the shelf' : newBook ? 'Start Book ' + BOOKS[n.b].no : 'Read ' + esc(n.l)}</a></footer>`;
  els = [...text.querySelectorAll('[data-i]')]; head = text.querySelector('.head'); tail = text.querySelector('.next');
  const r = places[id], back = to || (r && r.p != null && r.f < 1 ? {p:r.p, o:r.o} : {p:-1, o:0});
  cur = back; layout(); goTo(back);
  /* a search result or a note opens on its own words, not at the top of a long paragraph */
  aim = to?.len ? () => goToRange(rangeOf(to.p, to.a, to.p, to.a + to.len)) : to?.note && notes[to.note] ? () => { const x = rangeFor(notes[to.note]); if (x) goToRange(x) } : null; aim?.();
  sand(head.querySelector('canvas'), c.b); if (n) sand(tail.querySelector('canvas'), n.b); else sand(tail.querySelector('canvas'), c.b, {progress:1});
  drawMarks(); if (to?.found) flash(to);
  if (stamp) save(true); else { meter(); if (firstOpen) offerNewer() } firstOpen = false;
  document.fonts?.ready.then(() => { if (turn === opening && view === 'read') relay() });
  stayAwake(); if (talk.want) { talk.want = false; startTalk(0) }
}

/* lay the page out again without losing the place */
function relay(){ if (view !== 'read' || !els.length) return; layout(); aim ? aim() : goTo(cur); meter(); if (held) { held.page = page; held.y = scrollY } }   // a new layout isn't reading
document.fonts?.addEventListener?.('loadingdone', relay);
function goToRange(r){ const q = r.getClientRects()[0] || r.getBoundingClientRect(); if (paged()) setPage(Math.floor((q.left - text.getBoundingClientRect().left + 2) / step), false); else { scrollTo(0, scrollY + q.top - innerHeight * .33); progY = scrollY } cur = whereAmI() }

/* Sizes the page box. In page mode the text is set in columns and slid sideways. */
function layout(){
  const st = text.style;
  if (!paged()) { for (const k of ['width','columnWidth','columnGap','transform']) st[k] = ''; pager.style.width = ''; pages = 1; page = 0; return }
  const W = innerWidth, pad = W < 700 ? 22 : 48, em = S.size, ideal = {narrow:27, medium:34, wide:42}[S.wide] * em;
  const two = W > 1000 && W - pad * 2 > em * 46, gap = two ? 64 : 44;
  const w = Math.floor(Math.min(W - pad * 2, two ? ideal * 2 + gap : ideal));
  const col = two ? Math.floor((w - gap) / 2) : w, full = two ? col * 2 + gap : col;
  pager.style.width = full + 'px'; st.width = full + 'px'; st.columnGap = gap + 'px'; st.columnWidth = col + 'px'; step = full + gap;
  text.classList.remove('turn'); st.transform = 'none';
  pageLeftX = pager.getBoundingClientRect().left;
  const rs = tail.getClientRects(), right = rs[rs.length - 1].right - pageLeftX;
  pages = Math.max(1, Math.ceil((right - 4) / step)); setPage(clamp(page, 0, pages - 1), false);
}
function setPage(n, slide = true){ page = clamp(n, 0, pages - 1); text.classList.toggle('turn', slide); text.style.transform = page ? `translate3d(${-page * step}px,0,0)` : 'none' }

const lineY = () => $('rtop').offsetHeight + 2;
/* The block at the top of the screen and how far into it we are. */
function whereAmI(){
  if (!els.length) return cur;
  let test, y;
  if (paged()) { const x0 = page * step; test = r => r.right - text.getBoundingClientRect().left > x0 + 2 } else { y = lineY(); test = r => r.bottom > y + 1 }
  let a = 0, b = els.length - 1;
  while (a < b) { const m = a + b >> 1; test(els[m].getBoundingClientRect()) ? b = m : a = m + 1 }
  const el = els[a]; let o = 0;
  if (paged()) { const left = text.getBoundingClientRect().left + page * step; let sum = 0, before = 0; for (const r of el.getClientRects()) { sum += r.height; if (r.right <= left + 2) before += r.height } o = sum ? before / sum : 0 }
  else { const r = el.getBoundingClientRect(); o = r.height ? clamp((y - r.top) / r.height, 0, 1) : 0; if (a === 0 && r.top > y) return {p:-1, o:0} }
  if (paged() && page === 0) return {p:-1, o:0};
  return {p:a, o:+o.toFixed(4)};
}
function goTo(pos){
  cur = {p:pos.p, o:pos.o || 0};
  const el = els[clamp(pos.p, 0, els.length - 1)];
  if (paged()) {
    if (pos.p < 0) return setPage(0, false);
    const rs = [...el.getClientRects()], left = text.getBoundingClientRect().left, sum = rs.reduce((a, r) => a + r.height, 0); let acc = 0, hit = rs[rs.length - 1];
    for (const r of rs) { acc += r.height; if (acc > (pos.o || 0) * sum + 1) { hit = r; break } }
    setPage(Math.floor((hit.left - left + 2) / step), false);
  } else if (pos.p < 0) { scrollTo(0, 0); progY = scrollY }
  else { const r = el.getBoundingClientRect(); scrollTo(0, scrollY + r.top + (pos.o || 0) * r.height - lineY()); progY = scrollY }
}
/* finished means the last page, or the closing plate well up the screen: never just nearly there */
const atEnd = () => paged() ? page >= pages - 1 : tail.getBoundingClientRect().top < innerHeight * .7;
function chapterShare(){
  if (!els.length) return 0; if (atEnd()) return 1;
  if (paged()) return Math.min(.998, page / (pages - 1));
  const end = tail.getBoundingClientRect().top + scrollY - innerHeight * .7; return clamp(scrollY / end, 0, .998);
}
function meter(){
  if (!chapter) return 0; const f = chapterShare(), left = chapter.w * (1 - f);
  $('rleft').textContent = f >= 1 ? 'End of chapter' : fmtTime(left) + ' left in chapter';
  const cs = chaptersOf(chapter.b), all = cs.reduce((a, c) => a + c.w, 0), done = cs.reduce((a, c) => a + (c === chapter ? c.w * f : index.indexOf(c) < index.indexOf(chapter) ? c.w : 0), 0);
  $('rpage').textContent = paged() ? `Page ${page + 1} of ${pages}` : Math.floor(done / all * 100) + '% through the book';
  $('rline').style.width = f * 100 + '%'; return f;
}
function save(quiet){ if (!chapter || !els.length) return; aim = null; if (!quiet) cur = whereAmI(); if (held) {   // a newer place from another device waits for an answer; reading on for a page or two is an answer too
    if (paged() ? Math.abs(page - held.page) < 3 : Math.abs(scrollY - held.y) < innerHeight * 1.5) return void meter();
    held = null; $('toast').hidden = true }
  const f = +meter().toFixed(4), was = places[chapter.id];
  savePlace(chapter.id, {p:cur.p, o:cur.o, f, done: !!(was?.done || f >= 1), at:Date.now()}) }

let tick = 0, lastY = 0;
for (const k of ['wheel','touchmove','keydown','pointerdown']) addEventListener(k, () => touched = true, {passive:true, capture:true});
addEventListener('scroll', () => { if (view !== 'read' || paged() || tick || innerWidth !== sizeW) return;
  tick = requestAnimationFrame(() => { tick = 0; if (view !== 'read' || paged() || !els.length) return; const y = scrollY;
    /* as the type arrives the browser shifts the page by itself: that isn't reading, and relay() puts it right */
    if (!touched && (document.fonts?.status === 'loading' || Date.now() - openedAt < 1500)) { lastY = y; return }
    if (Math.abs(y - progY) < 2) { lastY = y; meter(); return } progY = -1;
    if (y < 60 || y < lastY - 6) document.body.classList.remove('away'); else if (y > lastY + 6 && $('talk').hidden) document.body.classList.add('away');
    lastY = y; save() }) }, {passive:true});
function turn(d){ if (!els.length) return; const n = page + d;
  if (n >= pages) { const x = nextOf(chapter); if (x) { finish(); onward(x.id) } return }
  if (n < 0) return; setPage(n); cur = whereAt(n); save(true) }
/* read the place from the page being turned to, not from the moving text */
function whereAt(){ text.classList.remove('turn'); const p = whereAmI(); text.classList.add('turn'); return p }
function finish(){ if (chapter) savePlace(chapter.id, {...(places[chapter.id] || {p:-1, o:0}), f:1, done:true, at:Date.now() - 1, t:Date.now() - 1}, 0) }
/* the next chapter takes this one's place in the browser's history, so Back goes to the contents, not through every chapter read */
function onward(id){ stampNext = true; location.replace('#' + id) }
text.addEventListener('click', e => { const a = e.target.closest('[data-done]'); if (!a) return; e.preventDefault(); finish(); const id = a.getAttribute('href').slice(1); id ? onward(id) : go('') });

let down = null, swiped = false, wheel = 0, wheelAt = 0, coasting = false, clickT = 0, owed = 0;
pager.addEventListener('pointerdown', e => { down = {x:e.clientX, y:e.clientY, t:e.pointerType, sel:!!picked()}; swiped = false });
pager.addEventListener('pointerup', e => { if (!paged() || !down || down.t === 'mouse' || picked()) return; const dx = e.clientX - down.x, dy = e.clientY - down.y; if (Math.abs(dx) > 36 && Math.abs(dx) > 1.6 * Math.abs(dy)) { swiped = true; turn(dx < 0 ? 1 : -1) } });
R.addEventListener('click', e => { if (swiped || picked() || down?.sel || !els.length || e.target.closest('a,button,.bar')) { swiped = false; return }
  const hit = noteAt(e.clientX, e.clientY); if (hit) return openNote(hit);
  if (paged()) { const x = e.clientX / innerWidth, d = x < .33 ? -1 : x > .67 ? 1 : 0; if (!d) return; if (down?.t !== 'mouse') return turn(d);
    clearTimeout(clickT); owed += d; clickT = setTimeout(() => { const n = owed, on = chapter; owed = 0; if (!picked()) for (let i = Math.abs(n); i && chapter === on && view === 'read'; i--) turn(Math.sign(n)) }, 260) }   // a mouse waits, in case it is a double-click on a word
  else document.body.classList.toggle('away') });
pager.addEventListener('wheel', e => { if (!paged()) return; const now = Date.now(), gap = now - wheelAt; wheelAt = now; if (coasting && gap < 150) return; if (gap > 400) wheel = 0; coasting = false;   // one fling, one page
  wheel += e.deltaY + e.deltaX; if (Math.abs(wheel) > 50) { turn(wheel > 0 ? 1 : -1); wheel = 0; coasting = true } }, {passive:true});
addEventListener('keydown', e => { if (view !== 'read' || !paged() || document.querySelector('dialog[open]') || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
  if (e.key === ' ' && e.target.closest('a,button')) return;
  const k = {ArrowRight:1, ArrowDown:1, PageDown:1, ' ':e.shiftKey ? -1 : 1, ArrowLeft:-1, ArrowUp:-1, PageUp:-1}[e.key];
  if (k) { e.preventDefault(); turn(k) } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); setPage(e.key === 'Home' ? 0 : pages - 1); cur = whereAt(); save(true) } });
let sizeW = innerWidth, sizeT = 0;
addEventListener('resize', () => { clearTimeout(sizeT); sizeT = setTimeout(() => { const wide = innerWidth !== sizeW; sizeW = innerWidth;
  if (wide || paged()) relay(); redraw() }, 120) });
let lock = null; async function stayAwake(){ if (window.claude) return; try{ if (!lock || lock.released) lock = await navigator.wakeLock?.request('screen') }catch{} }   // refused inside a claude.ai page
document.addEventListener('visibilitychange', () => { if (document.hidden) flushPlaces(); else { if (view === 'read') stayAwake(); pushAll() } });
addEventListener('pagehide', () => flushPlaces()); addEventListener('online', () => pushAll());

/* ---------- highlights and notes ---------- */
const newId = () => 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const offsetIn = (el, node, off) => { const r = document.createRange(); r.selectNodeContents(el); r.setEnd(node, off); return r.toString().length };
function pointIn(el, off){ const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let n, last = null; while (n = w.nextNode()) { last = n; if (off <= n.length) return [n, off]; off -= n.length } return last ? [last, last.length] : [el, 0] }
function rangeOf(sp, so, ep, eo){ const r = document.createRange(); r.setStart(...pointIn(els[sp], so)); r.setEnd(...pointIn(els[ep], eo)); return r }
/* If the manuscript has changed since, look for the quoted words again. */
function rangeFor(n){
  if (els[n.sp] && els[n.ep]) { const r = rangeOf(n.sp, n.so, n.ep, n.eo); if (r.toString().slice(0, 60) === n.q.replace(/\n/g, '').slice(0, 60)) return r }
  const want = n.q.split('\n')[0].slice(0, 120); if (want.length < 3) return null;
  for (let i = 0; i < els.length; i++) { const at = els[i].textContent.indexOf(want); if (at >= 0) return rangeOf(i, at, i, at + want.length) } return null }
const picked = () => { const s = getSelection(); return s && !s.isCollapsed && s.toString().trim() ? s : null };
let pick = null, pickT = 0, shown = [];
document.addEventListener('selectionchange', () => { clearTimeout(pickT); pickT = setTimeout(() => {
  if (view !== 'read' || !picked()) { $('selbar').hidden = true; return }
  const r = getSelection().getRangeAt(0), of = n => (n.nodeType === 1 ? n : n.parentElement)?.closest('#text [data-i]');
  let a = of(r.startContainer), b = of(r.endContainer); if (!a) { $('selbar').hidden = true; return }
  let sp = +a.dataset.i, so = offsetIn(a, r.startContainer, r.startOffset), ep, eo;
  if (b) { ep = +b.dataset.i; eo = offsetIn(b, r.endContainer, r.endOffset) } else { ep = els.length - 1; eo = els[ep].textContent.length }
  while (ep > sp && eo === 0) { ep--; eo = els[ep].textContent.length }
  const q = sp === ep ? a.textContent.slice(so, eo) : [a.textContent.slice(so), ...els.slice(sp + 1, ep).map(x => x.textContent), els[ep].textContent.slice(0, eo)].join('\n');
  if (!q.trim()) return; pick = {ch:chapter.id, sp, so, ep, eo, q:q.slice(0, 4000)}; $('selbar').hidden = false; if (!held) $('toast').hidden = true }, 160) });
$('selbar').addEventListener('pointerdown', e => e.preventDefault());
function drawMarks(){
  shown = []; if (!chapter || !els.length) return; const plain = [], noted = [];
  for (const id in notes) { const n = notes[id]; if (n.ch !== chapter.id) continue; const r = rangeFor(n); if (!r) continue; shown.push([id, r]); (n.n ? noted : plain).push(r) }
  if (window.Highlight && CSS.highlights) { CSS.highlights.set('mark', new Highlight(...plain)); CSS.highlights.set('noted', new Highlight(...noted)) } }
let foundT = 0;
function flash(to){ if (!window.Highlight) return; const el = els[to.p]; if (!el) return; const r = rangeOf(to.p, to.a || 0, to.p, to.a != null ? to.a + to.len : el.textContent.length);
  CSS.highlights.set('found', new Highlight(r)); clearTimeout(foundT); foundT = setTimeout(() => CSS.highlights.delete('found'), 4000) }
function noteAt(x, y){ for (const [id, r] of shown) for (const b of r.getClientRects()) if (x >= b.left && x <= b.right && y >= b.top && y <= b.bottom) return id; return null }
let editing = null;
function openNote(id, fresh){ const n = id ? notes[id] : fresh; if (!n) return; editing = {id, n}; $('nquote').textContent = n.q; $('ntext').value = n.n || ''; $('ndel').hidden = !id; $('nsave').textContent = 'Save note'; $('noteDlg').showModal(); if (fresh) $('ntext').focus() }
function putNote(id, n){ notes[id] = {...n, at:Date.now(), s:0}; keep.set('notes', notes); drawMarks(); pushNotes() }
function dropNote(id){ delete notes[id]; gone[id] = 1; buried[id] = Date.now(); keep.set('buried', buried); keep.set('notes', notes); keep.set('gone', gone); drawMarks(); pushNotes() }
$('nsave').onclick = e => { e.preventDefault(); if (!editing) return; putNote(editing.id || newId(), {...editing.n, n:$('ntext').value.trim()}); $('noteDlg').close(); if (view === 'notes') drawNotes() };
$('ndel').onclick = () => { if (editing?.id) dropNote(editing.id); $('noteDlg').close(); if (view === 'notes') drawNotes() };
$('ncancel').onclick = () => $('noteDlg').close();
$('ntext').addEventListener('input', () => editing && keep.set('draft', {id:editing.id, n:editing.n, t:$('ntext').value}));
$('noteDlg').addEventListener('close', () => { editing = null; keep.set('draft', null); getSelection()?.removeAllRanges() });
const placeName = c => 'Book ' + BOOKS[c.b].no + ', ' + c.l;
const sortedNotes = () => Object.entries(notes).filter(([, n]) => byId[n.ch]).sort(([, a], [, b]) => index.indexOf(byId[a.ch]) - index.indexOf(byId[b.ch]) || a.sp - b.sp || a.so - b.so);
function drawNotes(){
  const l = sortedNotes();
  $('notes').innerHTML = `<header class="top"><a class="ic" href="#" aria-label="Shelf" title="Shelf">${BACK}</a><h1>Notes</h1>${l.length ? '<nav><button type="button" data-do="copynotes">Copy all</button></nav>' : ''}</header>` +
    (l.length ? '<p class="soft">Ask Claude to read these when you want changes made to the books.</p>' + l.map(([id, n]) => `<div class="hit b${byId[n.ch].b}"><a href="#${n.ch}" data-note="${id}"><span class="where">${esc(placeName(byId[n.ch]))}</span><q>${esc(n.q.length > 320 ? n.q.slice(0, 320) + '…' : n.q)}</q></a>${n.n ? `<p>${esc(n.n)}</p>` : ''}<div class="row"><button class="quiet" type="button" data-edit="${id}">${n.n ? 'Edit note' : 'Add a note'}</button><button class="quiet" type="button" data-drop="${id}">Remove</button></div></div>`).join('')
      : '<p>No notes yet. While you read, select a few words, then choose Highlight or Add a note. Everything you mark is listed here.</p>') }
$('notes').addEventListener('click', e => { const t = e.target, a = t.closest('[data-note]'), ed = t.closest('[data-edit]'), d = t.closest('[data-drop]');
  if (a) { e.preventDefault(); const n = notes[a.dataset.note]; go(n.ch, {p:n.sp, o:0, note:a.dataset.note}) } else if (ed) openNote(ed.dataset.edit);
  else if (d) { const id = d.dataset.drop, was = notes[id]; dropNote(id); drawNotes(); toast('Removed.', 'Put it back', () => { putNote(newId(), was); if (view === 'notes') drawNotes() }) } });

/* ---------- search ---------- */
const flat = s => s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').toLowerCase();
const strip = document.createElement('template');
const plainOf = h => { strip.innerHTML = h; return strip.content.textContent };
let searchRun = 0;
$('sform').onsubmit = async e => { e.preventDefault(); const run = ++searchRun, q = $('sq').value.trim().replace(/\s+/g, ' '), only = +$('sb').value; $('sres').innerHTML = ''; if (q.length < 2) { $('sinfo').textContent = 'Type at least two letters.'; return }
  $('sq').blur(); $('sinfo').textContent = 'Searching…'; const f = flat(q), out = []; let held = 0, n = 0, failed = 0;
  for (const b of only ? [only] : [1,2,3,4,5]) { let bk; try{ bk = await load(b) }catch{ failed++; continue } if (run !== searchRun) return;
    for (const c of chaptersOf(b)) { if (secret(c)) { held++; continue }
      bk[c.id].x.forEach(([k, h], i) => { if (k === 'h' || (!h.includes('<') && !h.includes('&') && !flat(h).includes(f))) return; const t = bk[c.id].x[i][2] ??= plainOf(h), at = flat(t).indexOf(f); if (at < 0) return;
        if (++n <= 200) { let s = Math.max(0, at - 90); if (s) s = Math.min(at, t.indexOf(' ', s) + 1 || at); const z = at + q.length; out.push(`<a class="hit b${b}" href="#${c.id}" data-p="${i}" data-a="${at}" data-len="${q.length}"><span class="where">${esc(placeName(c))}</span><q>${s ? '…' : ''}${esc(t.slice(s, at))}<mark>${esc(t.slice(at, z))}</mark>${esc(t.slice(z, z + 130))}${t.length > z + 130 ? '…' : ''}</q></a>`) } }) }
    await new Promise(r => setTimeout(r)) }
  if (run !== searchRun) return;
  $('sinfo').textContent = (n ? (n === 1 ? '1 passage' : n + ' passages') + (n > 200 ? ', first 200 shown' : '') : 'Nothing found') + '.' + (held ? ' New chapters you haven’t opened are left out, so nothing is given away.' : '') + (failed ? ' Some books didn’t load. Check your connection, then search again.' : '');
  $('sres').innerHTML = out.join('') };
$('sres').addEventListener('click', e => { const a = e.target.closest('.hit'); if (!a) return; e.preventDefault(); go(a.getAttribute('href').slice(1), {p:+a.dataset.p, o:0, a:+a.dataset.a, len:+a.dataset.len, found:1}) });

/* ---------- read aloud, with the device's own voice ---------- */
const synth = window.speechSynthesis, talk = {on:false, i:0, run:0, want:false, bits:[], paused:false};
const voices = () => (synth?.getVoices() || []).filter(v => /^en/i.test(v.lang));
function voicesReady(){ $('rlisten').hidden = !voices().length } if (synth) { voicesReady(); synth.addEventListener?.('voiceschanged', voicesReady) }
/* spoken in short pieces: some phones drop anything much longer than a sentence or two */
/* the pieces of a paragraph, each with its place in it; a line break always ends a piece */
function piecesOf(el){ const lines = []; let at = 0, line = null; const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT); let n;
  while (n = w.nextNode()) if (n.nodeType === 1) { if (/^(BR|P|HR)$/.test(n.tagName)) line = null } else { if (!line) lines.push(line = {at, t:''}); line.t += n.data; at += n.length }
  return lines.flatMap(l => { let a = l.at; return (l.t.match(/[^.!?…]+[.!?…]*["'”’)]*\s*|.+/g) || []).flatMap(x => x.length < 220 ? [x] : x.match(/.{1,200}(\s|$)|\S+/g)).map(t => { const p = {t, a}; a += t.length; return p }) }).filter(p => /\w/.test(p.t)) }
function showPiece(i, p){ const lead = p.t.length - p.t.trimStart().length, q = rangeOf(i, p.a + lead, i, p.a + lead + 1).getBoundingClientRect();
  if (paged()) { const n = Math.floor((q.left - text.getBoundingClientRect().left + 2) / step); if (n !== page) { setPage(n, false); cur = whereAmI(); save(true) } }
  else if (q.top > innerHeight * .72 || q.top < lineY()) { scrollTo(0, scrollY + q.top - innerHeight * .3); progY = scrollY; cur = whereAmI(); save(true) } }
function startTalk(i){ if (!els.length) return; talk.on = true; talk.paused = false; talk.i = i; talk.ch = chapter.id; $('talk').hidden = false; $('talkpause').textContent = 'Pause'; document.body.classList.remove('away'); say() }
function say(){
  const run = ++talk.run; synth.cancel(); els.forEach(e => e.classList.remove('talking'));
  while (els[talk.i] && !els[talk.i].textContent.trim()) talk.i++;
  const el = els[talk.i]; if (!el) { const n = nextOf(chapter); finish(); if (n && n.b === chapter.b) { talk.want = true; onward(n.id) } else stopTalk(); return }
  el.classList.add('talking'); follow(el);
  const bits = piecesOf(el), v = voices().find(x => x.name === S.voice); let k = 0;
  const next = () => { if (run !== talk.run || talk.paused) return; if (k >= bits.length) { talk.i++; return say() }
    const u = new SpeechSynthesisUtterance(bits[k].t); showPiece(talk.i, bits[k++]); u.rate = S.rate; u.lang = v ? v.lang : 'en-GB'; if (v) u.voice = v; u.onend = next;
    u.onerror = ev => { if (run === talk.run && !/interrupted|canceled/.test(ev.error)) { stopTalk(); toast('This device’s voice stopped. Try again, or choose another voice in Settings.') } }; talk.u = u; synth.speak(u) };
  setTimeout(next, 60) }
function follow(el){ const i = els.indexOf(el);
  if (paged()) { const r = el.getClientRects()[0], n = Math.floor((r.left - text.getBoundingClientRect().left + 2) / step); if (n !== page) setPage(n, false) }
  else { const r = el.getBoundingClientRect(); if (r.top < lineY() || r.top > innerHeight * .6) { scrollTo(0, scrollY + r.top - lineY() - 30); progY = scrollY } }
  cur = {p:i, o:0}; save(true) }
function stopTalk(id){ if (talk.want && id) return; if (!talk.on) return; talk.on = false; talk.run++; synth.cancel(); $('talk').hidden = true; els.forEach(e => e.classList.remove('talking')) }

/* ---------- settings ---------- */
const pickRow = (key, title, opts) => `<fieldset><legend>${title}</legend><div class="pick">${opts.map(([v, l, st]) => `<button type="button" data-set="${key}" data-v="${v}" aria-pressed="${String(S[key]) === String(v)}"${st ? ` style='${st}'` : ''}>${l}</button>`).join('')}</div></fieldset>`;
function drawSettings(){
  const vs = voices();
  $('setBody').innerHTML = pickRow('look', 'Colours', [['auto','Match device'],['day','Day','background:#fdfdfc;color:#1c1a22'],['dusk','Dusk','background:#e8dcc3;color:#2d2419'],['night','Night','background:#17151d;color:#cdc8d6']]) +
    `<fieldset><legend>Text size</legend><div class="step"><button type="button" data-size="-1" aria-label="Smaller">A</button><input id="fsize" type="range" min="14" max="34" value="${S.size}" aria-label="Text size"><button type="button" data-size="1" aria-label="Larger" style="font-size:28px">A</button></div></fieldset>` +
    pickRow('mode', 'Move through the book by', [['scroll','Scrolling'],['pages','Turning pages']]) +
    pickRow('face', 'Typeface', [['literata','Literata','font-family:Literata,serif'],['goudy','Goudy','font-family:"Goudy Bookletter 1911",serif'],['plain','Hyperlegible','font-family:"Atkinson Hyperlegible",sans-serif']]) +
    pickRow('lead', 'Line spacing', [[1.42,'Tight'],[1.6,'Normal'],[1.85,'Open']]) + pickRow('wide', 'Line length', [['narrow','Short'],['medium','Medium'],['wide','Long']]) +
    `<fieldset><label class="chk"><input type="checkbox" id="fjust" ${S.just ? 'checked' : ''}>Straight right-hand edge</label><label class="chk"><input type="checkbox" id="fnames" ${S.names ? 'checked' : ''}>Show the names of new chapters before I open them</label></fieldset>` +
    (vs.length ? pickRow('rate', 'Reading-aloud speed', [[.85,'Slow'],[1,'Normal'],[1.2,'Quick'],[1.4,'Fast']]) + `<fieldset><legend>Voice</legend><select id="fvoice" style="width:100%"><option value="">This device’s usual voice</option>${vs.map(v => `<option ${v.name === S.voice ? 'selected' : ''} value="${esc(v.name)}">${esc(v.name)}</option>`).join('')}</select></fieldset>` : '') +
    (document.fullscreenEnabled ? `<fieldset><button type="button" class="btn" data-do="full">${document.fullscreenElement ? 'Leave full screen' : 'Full screen'}</button></fieldset>` : '') +
    `<p class="soft" id="syncsay" style="margin:18px 0 0">${syncSay()}</p>` +
    (window.claude ? '' : '<div class="row"><button type="button" class="quiet edge" data-do="saveout">Save my place and notes to a file</button><button type="button" class="quiet edge" data-do="loadin">Load them from a file</button></div><input id="fin" type="file" accept=".json,application/json" hidden>') +
    (hosted ? '<fieldset><legend>Download the books</legend>' + [1,2,3,4,5].map(b => `<a class="dl" href="downloads/shattered-octave-book-${b}.epub" download>Book ${BOOKS[b].no}, e-book<span>${esc(BOOKS[b].name)}</span></a>`).join('') + '<a class="dl" href="downloads/shattered-octave-reader.html" download>This whole app, as one file<span>Opens with no internet</span></a></fieldset>' : '');
}
const syncSay = () => !window.claude ? 'Your place, highlights and notes are saved on this device. To carry them to another, save them to a file and load it there.' : sync.on ? 'Your place, highlights and notes are saved to your Claude account and follow you between devices.' : sync.tried ? 'Your place and notes are saved on this device only for now. Sign in to Claude and reopen this page to keep your devices in step.' : 'Connecting to your saved place…';
function change(k, v){ S[k] = v; keep.set('settings', S); applyLook();
  if (view === 'read' && els.length) { R.classList.toggle('pages', paged()); R.classList.toggle('scrolls', !paged()); document.body.classList.remove('away'); relay(); redraw(); drawMarks() }
  if (k === 'names') { if (view === 'book') drawBook(bookOpen, false) } if ((k === 'rate' || k === 'voice') && talk.on && !talk.paused) say() }
$('setBody').addEventListener('click', e => { const b = e.target.closest('[data-set]'), z = e.target.closest('[data-size]');
  if (b) { const k = b.dataset.set, v = b.dataset.v; change(k, k === 'lead' || k === 'rate' ? +v : v); b.parentNode.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)) }
  if (z) { change('size', clamp(S.size + +z.dataset.size, 14, 34)); $('fsize').value = S.size } });
$('setBody').addEventListener('input', e => { const t = e.target; if (t.id === 'fin') return loadFile(t.files[0]); if (t.id === 'fsize') change('size', +t.value); if (t.id === 'fjust') change('just', t.checked); if (t.id === 'fnames') change('names', t.checked); if (t.id === 'fvoice') change('voice', t.value) });
$('setDlg').addEventListener('click', e => { if (e.target === $('setDlg')) $('setDlg').close() });

/* ---------- away from claude.ai: installing, and carrying your place by file ---------- */
const hosted = !!document.querySelector('link[rel=manifest]') && /^http/.test(location.protocol);
let installer = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installer = e; if (view === '' && index.length) drawShelf() });
addEventListener('appinstalled', () => { installer = null; if (view === '') drawShelf(); toast('Installed. All five books now open with no internet.') });
if (hosted && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn('offline copy not saved', e));
function saveFile(name, body){ const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], {type:'application/json'})); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000) }
async function loadFile(f){ if (!f) return; let d; try{ d = JSON.parse(await f.text()); if (d.kind !== 'shattered-octave-place') throw 0 }catch{ $('setDlg').close(); return toast('That file isn’t one saved by this app.') } finally{ $('fin').value = '' }
  let n = 0, here = false; const num = v => typeof v === 'number' && isFinite(v);
  for (const [k, r] of Object.entries(d.places || {})) if (byId[k] && num(r?.at) && !(places[k]?.at >= r.at)) { places[k] = {p:num(r.p) ? r.p : null, o:+r.o || 0, f:+r.f || 0, done:!!r.done, at:r.at, t:+r.t || 0, d:'file'}; n++; if (view === 'read' && k === chapter?.id && num(r.p)) here = true }
  for (const [k, r] of Object.entries(d.notes || {})) if (/^[\w-]+$/.test(k) && byId[r?.ch] && typeof r.q === 'string' && num(r.at) && !(notes[k]?.at >= r.at) && !(buried[k] >= r.at)) { notes[k] = {ch:r.ch, sp:+r.sp || 0, so:+r.so || 0, ep:+r.ep || 0, eo:+r.eo || 0, q:r.q, n:String(r.n || ''), at:r.at, s:0}; n++ }
  keep.set('places', places); keep.set('notes', notes); $('setDlg').close(); if (view === '') drawShelf(); else if (view === 'book') drawBook(bookOpen, false); else if (view === 'notes') drawNotes(); else drawMarks();
  if (here) return offerNewer(chapter.id, 'That file has a newer place in this chapter.');
  toast(n ? 'Loaded. Continue takes you to where you were.' : 'Nothing newer in that file.') }

/* ---------- buttons ---------- */
let toastT = 0;
function toast(msg, label, fn, label2, fn2){ const t = $('toast'); t.textContent = ''; const s = document.createElement('span'); s.textContent = msg; t.append(s); if (label) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = () => { t.hidden = true; fn() }; t.append(b) } if (label2) { const b = document.createElement('button'); b.type = 'button'; b.textContent = label2; b.onclick = () => { t.hidden = true; fn2() }; t.append(b) } t.classList.toggle('high', !!label2); t.hidden = false; clearTimeout(toastT); if (!label2) toastT = setTimeout(() => t.hidden = true, label ? 12000 : 4000) }
const DO = {
  install(){ const p = installer; if (!p) return; p.prompt(); p.userChoice.then(() => { installer = null; if (view === '') drawShelf() }) },
  saveout(){ saveFile('shattered-octave-place-and-notes.json', JSON.stringify({kind:'shattered-octave-place', places, notes}, null, 1)) },
  loadin(){ $('fin').click() },
  settings(){ drawSettings(); $('setDlg').showModal() }, closeset(){ $('setDlg').close() },
  mark(){ if (pick) putNote(newId(), {...pick, n:''}); getSelection().removeAllRanges(); $('selbar').hidden = true },
  note(){ const p = pick; $('selbar').hidden = true; if (p) openNote(null, p) },
  retry(){ openChapter(chapter.id, null, false) },
  listen(){ talk.on ? stopTalk() : startTalk(Math.max(0, cur.p + (cur.o > .6 ? 1 : 0))) },
  talkpause(){ talk.paused = !talk.paused; $('talkpause').textContent = talk.paused ? 'Carry on' : 'Pause'; if (talk.paused) { talk.run++; synth.cancel() } else say() },
  talkback(){ talk.i = Math.max(0, talk.i - 1); while (talk.i && !els[talk.i].textContent.trim()) talk.i--; talk.paused = false; $('talkpause').textContent = 'Pause'; say() },
  talknext(){ talk.i++; talk.paused = false; $('talkpause').textContent = 'Pause'; say() }, talkstop(){ stopTalk() },
  full(){ (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => toast('Full screen isn’t available here.')); $('setDlg').close() },
  copynotes(){ const t = sortedNotes().map(([, n]) => placeName(byId[n.ch]) + '\n“' + n.q + '”' + (n.n ? '\n' + n.n : '')).join('\n\n'); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Copied.'), () => toast('Copying was blocked by the browser.')) } };
document.addEventListener('click', e => { const b = e.target.closest('[data-do]'); if (b) DO[b.dataset.do]?.() });

/* ---------- saving, here and on the account ---------- */
const sync = {on:false, tried:false, places:null, notes:null, seen:{}, busy:{}, wait:{}, ends:[]};
function savePlace(id, r, delay = 2500){ r = {p:r.p ?? null, o:r.o || 0, f:r.f || 0, done:!!r.done, at:r.at, t:r.t ?? r.at, d:device}; places[id] = r; keep.set('places', places); if (!sync.on) return; clearTimeout(sync.wait[id]); sync.wait[id] = setTimeout(() => pushPlace(id), delay) }
function flushPlaces(){ for (const id in sync.wait) { clearTimeout(sync.wait[id]); pushPlace(id) } }
async function pushPlace(id){ delete sync.wait[id]; const r = places[id]; if (!sync.on || !r || r.at <= (sync.seen[id] || 0)) return; if (sync.busy[id]) { sync.busy[id] = 2; return }
  sync.busy[id] = 1; try{ await sync.places.doc(id).set({...r}); sync.seen[id] = Math.max(sync.seen[id] || 0, r.at); retryN = 0 }catch(e){ console.warn('place not saved', e?.code); retry() } const again = sync.busy[id] === 2; delete sync.busy[id]; if (again) pushPlace(id) }
let notesBusy = false, notesAgain = false;
async function pushNotes(){ if (!sync.on) return; if (notesBusy) { notesAgain = true; return } notesBusy = true;
  for (const id of Object.keys(gone)) try{ await sync.notes.doc(id).delete(); delete gone[id]; keep.set('gone', gone) }catch{ retry() }
  for (const id of Object.keys(notes)) { const n = notes[id]; if (n.s) continue; const {s, ...body} = n; try{ await sync.notes.doc(id).set({...body, where:placeName(byId[n.ch])}); if (notes[id] === n) { n.s = 1; keep.set('notes', notes) } }catch(e){ console.warn('note not saved', e?.code); retry() } }
  notesBusy = false; if (notesAgain) { notesAgain = false; pushNotes() } }
function pushAll(){ if (!sync.on) return; for (const id in places) if (places[id].at > (sync.seen[id] || 0)) pushPlace(id); pushNotes() }
/* Another device has read on. Nothing is saved from this screen until the reader says which place to keep. */
function offerNewer(id, words){
  if (!id) { const l = latest(0); if (!l || !chapter || l === chapter || places[l.id].d === device || !places[l.id].d) return; id = l.id }
  held = {id, page, y:scrollY}; const c = byId[id]; $('selbar').hidden = true;
  toast(words || (c === chapter ? 'You read on from here on your other device.' : 'You’re at ' + placeName(c) + ' on your other device.'), 'Go there', () => { held = null; stampNext = false; go(id, {p:places[id].p, o:places[id].o}) }, 'Stay here', () => { held = null; save() });
}
let retryT = 0, retryN = 0;
function retry(){ clearTimeout(retryT); retryT = setTimeout(pushAll, Math.min(60000, 3000 * 2 ** retryN++)) }
function fail(e){ console.warn('sync ended', e?.code); sync.on = false; sync.tried = true; for (const f of sync.ends.splice(0)) f(); if (!/revoked|not_granted|capability/.test(e?.code)) setTimeout(connect, 30000) }
async function connect(){
  let db, id; try{ if (window.claude?.use) { const [d, u] = await Promise.all([claude.use('db'), claude.use('user')]); db = d; id = await u?.id() } }catch{}
  sync.tried = true; if (!db || !id) return void ($('syncsay') && ($('syncsay').textContent = syncSay()));
  const base = 'data/users/' + id + '/lists/'; sync.places = db.collection(base + 'places'); sync.notes = db.collection(base + 'notes');
  let firstP = true, firstN = true;
  sync.ends.push(sync.places.onSnapshot(sn => { let newer = null, any = false; const before = latest(0), beforeAt = before ? places[before.id].t : 0;
    for (const ch of sn.docChanges()) { if (ch.type === 'removed') continue; const r = ch.doc.data(), k = ch.doc.id; if (!byId[k] || typeof r.at !== 'number') continue; if (!ch.doc.metadata.hasPendingWrites) sync.seen[k] = Math.max(sync.seen[k] || 0, r.at);
      if (!places[k] || r.at > places[k].at) { places[k] = {p:typeof r.p === 'number' ? r.p : null, o:+r.o || 0, f:+r.f || 0, done:!!r.done, at:r.at, t:+r.t || 0, d:r.d}; any = true; if (r.d !== device && places[k].t > beforeAt && r.p != null && (!newer || places[k].t > places[newer].t)) newer = k } }
    if (any) { keep.set('places', places); if (view === '') drawShelf(); else if (view === 'book') drawBook(bookOpen, false) }
    if (newer && view === 'read') offerNewer(newer);
    if (!sn.metadata.fromCache && firstP) { firstP = false; sync.on = true; if ($('syncsay')) $('syncsay').textContent = syncSay(); pushAll() } }, fail));
  sync.ends.push(sync.notes.onSnapshot(sn => { const live = {}; for (const d of sn.docs) { live[d.id] = 1; const r = d.data(); if (gone[d.id] || typeof r.q !== 'string' || !byId[r.ch]) continue; const mine = notes[d.id]; if (!mine || r.at > mine.at) notes[d.id] = {ch:r.ch, sp:+r.sp, so:+r.so, ep:+r.ep, eo:+r.eo, q:r.q, n:String(r.n || ''), at:r.at, s:1} }
    if (!sn.metadata.fromCache) { for (const k in notes) if (notes[k].s && !live[k]) delete notes[k]; if (firstN) { firstN = false; pushNotes() } }
    keep.set('notes', notes); if (view === 'read') drawMarks(); if (view === 'notes' && !editing) drawNotes() }, fail));
}

/* ---------- moving between screens ---------- */
/* Only choosing to read on counts as reading: a chapter reached with Back, or just looked into, doesn't become "Continue" until it is scrolled or a page is turned. */
let stampNext = false;
document.addEventListener('click', e => { if (e.target.closest('a.btn[href^="#"]')) stampNext = true }, true);
function go(hash, to){ target = to || null; if (location.hash.slice(1) === hash) route(); else location.hash = hash }
function route(){
  if (!index.length) return;
  const h = decodeURIComponent(location.hash.slice(1)), m = /^book-([1-5])$/.exec(h), to = target; target = null;
  const was = view, stamp = stampNext; stampNext = false; held = null; view = byId[h] ? 'read' : m ? 'book' : h === 'notes' || h === 'search' ? h : '';
  if (was === 'read') { flushPlaces(); if (view !== 'read') { stopTalk(); lock?.release?.().catch(() => {}); lock = null; chapter = null } }
  document.body.classList.remove('away'); $('selbar').hidden = true; $('toast').hidden = true; document.querySelectorAll('dialog[open]').forEach(d => d.close());
  for (const v of ['shelf','book','read','notes','search']) $(v).hidden = v !== (view || 'shelf');
  if (view !== 'read') scrollTo(0, 0);
  if (view === 'read') openChapter(h, to, stamp); else if (view === 'book') drawBook(+m[1]); else if (view === 'notes') drawNotes(); else if (view === '') drawShelf(); else if (matchMedia('(hover:hover)').matches) $('sq').focus();
  document.title = view === 'read' ? byId[h].l + ', Book ' + BOOKS[byId[h].b].no : 'Echoes of the Shattered Octave';
}
addEventListener('hashchange', route);
history.scrollRestoration = 'manual';
applyLook(); document.fonts?.ready.then(() => { if (view !== '') redraw() });
async function start(){
  try{ if (window.BOOKS_INSIDE) index = JSON.parse($('index-json').textContent); else { const r = await fetch('books/index.json'); if (!r.ok) throw 0; index = await r.json() } }catch{ $('bands').innerHTML = '<p style="padding:40px clamp(16px,4vw,56px)">The books didn’t load. Check your connection, then <button type="button" id="again" class="btn">Try again</button></p>'; $('again').onclick = start; return }
  byId = Object.fromEntries(index.map(c => [c.id, c])); route(); connect();
  const d = keep.get('draft', null); if (d?.t && d.n && byId[d.n.ch]) { openNote(d.id && notes[d.id] ? d.id : null, d.n); $('ntext').value = d.t }
  setTimeout(loadRest, 1500);
}
start();
}
