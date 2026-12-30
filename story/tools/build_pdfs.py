#!/usr/bin/env python3
"""Make one PDF for each of the five books: 5.5 x 8.5 in pages, contents, bookmarks, page numbers.
Usage: PLAYWRIGHT_MODULE=/path/to/node_modules/playwright python3 story/tools/build_pdfs.py OUTPUT_FOLDER      (needs pandoc and playwright)"""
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
CSS = """@page{size:5.5in 8.5in;margin:.7in .62in .75in}
body{font-family:"Crimson Text","Liberation Serif","Times New Roman",serif;font-size:13pt;line-height:1.36;margin:0;text-align:justify;hyphens:auto;orphans:2;widows:2}
p{margin:0;text-indent:1.3em}h1{break-before:page;break-after:avoid;text-align:center;margin:1.5in 0 .4in;font-size:17pt;line-height:1.3;hyphens:none}
h1.part{margin-top:2.8in;font-size:21pt}h1+p,hr+p,blockquote p{text-indent:0}blockquote+p{text-align:left;margin-top:.6em;text-indent:0}blockquote{margin:1em .3in;text-align:left;break-inside:avoid}
hr{border:0;margin:1.1em 0;text-align:center;break-after:avoid}hr:after{content:"*   *   *";white-space:pre}
.t{text-align:center;padding-top:2.3in}.t div{font-size:15pt}.t b{display:block;font-size:25pt;line-height:1.25;margin:.25in 0}
.fr{break-before:page;padding-top:2.3in}nav{break-before:page;text-align:left;hyphens:none}nav h2{text-align:center;font-size:16pt}nav a{color:inherit;text-decoration:none;display:block;margin:.32em 0 .32em 1.2em}nav a.part{font-weight:bold;margin:.9em 0 .3em}"""
JS = """const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();
await p.goto('file://'+process.argv[2]);await p.evaluate(()=>document.fonts.ready);await p.pdf({path:process.argv[3],preferCSSPageSize:true,outline:true,tagged:true,displayHeaderFooter:true,timeout:0,
headerTemplate:'<i></i>',footerTemplate:'<div style="width:100%;text-align:center;font-size:9px;font-family:serif"><span class=pageNumber></span></div>'});await b.close()})()"""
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
    t = '\n'.join(map(italics, t.split('\n')))
    with tempfile.TemporaryDirectory() as d:
        open(d + '/b.md', 'w', encoding='utf-8').write(t)
        h = subprocess.run(['pandoc', '-f', 'gfm+smart+hard_line_breaks', '-t', 'html5', d + '/b.md'], check=True, capture_output=True, text=True).stdout
        toc = []
        fr = subprocess.run(['pandoc', '-f', 'gfm+smart+hard_line_breaks', '-t', 'html5'], input='\n'.join(map(italics, front.split('\n'))), check=True, capture_output=True, text=True).stdout if front else ''
        def head(m):
            cls = 'part' if re.match(r'Part ', m[1]) else 'ch'; toc.append((cls, len(toc), m[1]))
            return f'<h1 class="{cls}" id="h{len(toc)-1}">{m[1]}</h1>'
        h = re.sub(r'<h1[^>]*>(.*?)</h1>', head, h, flags=re.S)
        nav = ''.join(f'<a class="{c}" href="#h{i}">{x}</a>' for c, i, x in toc)
        full = f'Echoes of the Shattered Octave, Book {no}: {name}'
        open(d + '/b.html', 'w', encoding='utf-8').write(f'<!DOCTYPE html><html lang="en-GB"><meta charset="utf-8"><title>{full}</title><style>{CSS}</style>'
            f'<div class="t"><div>Echoes of the Shattered Octave</div><b>{name}</b><div>Book {no}</div></div><nav><h2>Contents</h2>{nav}</nav>{fr and '<div class="fr">' + fr + '</div>'}{h}</html>')
        open(d + '/p.js', 'w').write(JS)
        out = os.path.abspath(os.path.join(OUT, f'Shattered Octave {n} - {name}.pdf'))
        subprocess.run(['node', d + '/p.js', d + '/b.html', out], check=True)
    print(out, len(t.split()), 'words,', len(toc), 'headings')
