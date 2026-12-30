#!/usr/bin/env python3
"""Make one e-book (.epub) for each of the five books, for reading on a phone.
Usage: python3 story/tools/build_epubs.py OUTPUT_FOLDER      (needs pandoc)"""
import glob, os, re, subprocess, sys, tempfile
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'Books')
OUT = sys.argv[1]; os.makedirs(OUT, exist_ok=True)
p = lambda *n: [glob.glob(os.path.join(B, x))[0] for x in n]
BOOKS = [
 ('One', 'The Silenced Province', p('Book One*/Book One*.md')),
 ('Two', 'The Great Discord', p('Book Two*/Part One Ch1-3*', 'Book Two*/Part One Ch4-7*', 'Book Two*/Part Two*', 'Book Two*/Part Three*', 'Book Two*/Part Four*')),
 ('Three', 'The Hall of Carriage', p('Book Three/Part One*', 'Book Three/Part Two*', 'Book Three/Part Three*')),
 ('Four', 'The Relief Shift', p('Book Four/Part One*', 'Book Four/Part Two*', 'Book Four/Part Three*')),
 ('Five', 'The Resonant Accord', p('Book Five/Part One*', 'Book Five/Part Two*', 'Book Five/Part Three*', 'Book Five/Part Four*')),
]
SMALL = {'Of', 'The', 'And', 'A', 'In', 'On', 'To'}
def title(s):
    w = [x.capitalize() if x.isupper() and not re.fullmatch('I{2,3}|IV', x) else x for x in re.split(r'([ -])', s)]
    return ''.join(x.lower() if x in SMALL and i and not w[max(i-2, 0)].endswith(':') else x for i, x in enumerate(w))
CSS = 'body{line-height:1.45}p{margin:0;text-indent:1.3em}h1{text-align:center;margin:2.5em 0 1.2em;font-size:1.35em}h1+p,hr+p,blockquote p{text-indent:0}blockquote{margin:1em 1.6em}hr{border:0;margin:1.3em 0;text-align:center}hr:after{content:"*   *   *"}'
def italics(l):
    """Turn the asterisks of one line into tags. Markdown misreads *the ship* Kestrel*, at sea* and prints a star."""
    if '*' not in l or l.count('*') % 2: return l
    l = re.sub(r'\*\*\*(.+?)\*\*\*', r'<strong><em>\1</em></strong>', l); l = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', l)
    k = iter(range(999)); return re.sub(r'\*', lambda m: '</em>' if next(k) % 2 else '<em>', l)
for n, (no, name, files) in enumerate(BOOKS, 1):
    t = front = ''
    for f in files:
        s = open(f, encoding='utf-8').read()
        head_ = s[:re.search(r'(?m)^## (?:PROLOGUE|PART [A-Z]+: |CHAPTER|ECHO)', s).start()]
        front = front or '\n'.join(l for l in head_.split('\n') if l.startswith('>'))    # the book's own epigraph (Book Five)
        s = s[re.search(r'(?m)^## (?:PROLOGUE|PART [A-Z]+: |CHAPTER|ECHO)', s).start():]
        t += s.strip() + '\n\n'
    t = re.sub(r'(?m)^## ([^\n]+)\n### ([^\n]+)$', lambda m: '# ' + title(m[1]) + ': ' + m[2], t)
    t = re.sub(r'(?m)^## ([^\n]+)$', lambda m: '# ' + title(m[1]), t)
    t = re.sub(r'(?:\n---[ ]*\n\s*)+(?=# )', '\n\n', t); t = t.replace('½"', '½\u2033'); t = re.sub(r'(?m)^(# Part[^\n]*)\n+---\n', r'\1\n', t)
    t = re.sub(r'\n---\n(\s*---\n)+', '\n---\n', t).rstrip().removesuffix('---').rstrip() + '\n'
    if front: t = front + '\n\n' + t
    t = '\n'.join(map(italics, t.split('\n')))
    with tempfile.TemporaryDirectory() as d:
        open(d + '/b.md', 'w', encoding='utf-8').write(t); open(d + '/s.css', 'w').write(CSS)
        out = os.path.join(OUT, f'Shattered Octave {n} - {name}.epub')
        subprocess.run(['pandoc', '-f', 'gfm+smart+hard_line_breaks', '-t', 'epub3', d + '/b.md', '-o', out, '--css', d + '/s.css', '--toc', '--toc-depth=1', '--split-level=1',
            '-M', f'title=Echoes of the Shattered Octave, Book {no}: {name}', '-M', 'lang=en-GB'], check=True)
    print(out, len(t.split()), 'words,', len(re.findall(r'(?m)^# ', t)), 'headings')
