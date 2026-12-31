'use strict';
// The books' reading app (reader/): its offline list is complete and current, every chapter has its text, the downloads are there,
// and GitHub Pages will carry it. Prints ids only: the author has not read the ending. Run: node test/reader.test.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const R = path.join(__dirname, '..', 'reader'), read = f => fs.readFileSync(path.join(R, f));
let bad = 0; const ok = (t, what) => { console.log((t ? 'PASS: ' : 'FAIL: ') + what); if (!t) bad++ };
const sha = b => crypto.createHash('sha256').update(b);
const walk = d => fs.readdirSync(path.join(R, d), {withFileTypes:true}).flatMap(e => e.isDirectory() ? walk(d + e.name + '/') : [d + e.name]);

const sw = read('sw.js').toString(), list = JSON.parse(/const FILES = (\[[\s\S]*?\]);/.exec(sw)[1]), build = /const BUILD = '(\w+)'/.exec(sw)[1];
const want = walk('').filter(f => !f.startsWith('downloads/') && !['sw.js', 'index.html'].includes(f) && !/\.(txt|md)$/.test(f)).sort();
ok(JSON.stringify(['./', ...want]) === JSON.stringify(list), 'the offline list names every file of the app');
const h = crypto.createHash('sha256'); for (const f of list) { h.update(f + '\0'); h.update(sha(read(f === './' ? 'index.html' : f)).digest()) }
h.update(sw.slice(sw.indexOf('// <files:end>'))); ok(h.digest('hex').slice(0, 12) === build, 'the offline copy is current (if not: python3 story/tools/build_reader.py)');

const index = JSON.parse(read('books/index.json')), books = [1,2,3,4,5].map(b => JSON.parse(read(`books/b${b}.json`)));
ok(index.length === 101 && new Set(index.map(c => c.id)).size === 101, '101 chapters, each with its own id');
ok(books.every((b, i) => JSON.stringify(b.map(c => c.id)) === JSON.stringify(index.filter(c => c.b === i + 1).map(c => c.id))), 'the contents and the text agree, in order');
ok(books.flat().every(c => c.x.length > 10 && c.x.every(([k, t]) => 'pqdh'.includes(k) && (k === 'h' || t.trim()))), 'no chapter or paragraph is empty');
const tags = new Set(books.flat().flatMap(c => c.x.flatMap(([, t]) => t.match(/<[^>]*>/g) || []))); 
ok([...tags].every(t => /^<\/?(em|strong|br|p|hr)>$/.test(t)), 'the text carries only italics, bold and line breaks');
const nested = t => { const s = []; for (const m of t.match(/<\/?(?:em|strong|p)>/g) || []) if (m[1] !== '/') s.push(m.slice(1)); else if (s.pop() !== m.slice(2)) return false; return !s.length };
ok(books.flat().every(c => c.x.every(([, t]) => nested(t))), 'italics and bold never cross');
ok([1,2,3,4,5].every(b => read(`downloads/shattered-octave-book-${b}.epub`).subarray(0, 2).toString() === 'PK'), 'five e-books to download');
const one = read('downloads/shattered-octave-reader.html').toString(); ok(one.includes('BOOKS_INSIDE=true') && !/(?:src|href)="(?:app|sand|style|fonts\/)/.test(one), 'the one-file app needs no other file');
const staged = require('../tools/pwa/precache.js').stageExtra(); ok(walk('').every(f => staged.includes('reader/' + f)), 'GitHub Pages publishes all of it');
console.log(bad ? `FAILED ${bad}` : 'ALL PASS'); process.exit(bad ? 1 : 0);
