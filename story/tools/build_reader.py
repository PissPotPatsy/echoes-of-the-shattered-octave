#!/usr/bin/env python3
"""Build the reading app (reader/) from the manuscripts. Run it whenever a book changes, then commit reader/.
Usage: python3 story/tools/build_reader.py            (needs pandoc)
       python3 story/tools/build_reader.py --check    say whether reader/ is up to date; writes nothing
Writes: reader/books/*.json (the text), reader/downloads/*.epub (one e-book each), reader/downloads/shattered-octave-reader.html
(the whole app in one file) and the file list in reader/sw.js. SPOILERS: prints ids and counts only, never a new chapter's title."""
import base64, glob, hashlib, html, json, os, re, shutil, subprocess, sys, tempfile
from html.parser import HTMLParser
HERE = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(HERE, '..', 'Books')
READER = os.path.join(HERE, '..', '..', 'reader')
CHECK = '--check' in sys.argv
OUT = tempfile.mkdtemp() if CHECK else os.path.join(READER, 'books')
p = lambda *n: [glob.glob(os.path.join(B, x))[0] for x in n]
BOOKS = [
 ('One','The Silenced Province',p('Book One*/Book One*.md')),
 ('Two','The Great Discord',p('Book Two*/Part One Ch1-3*','Book Two*/Part One Ch4-7*','Book Two*/Part Two*','Book Two*/Part Three*','Book Two*/Part Four*')),
 ('Three','The Hall of Carriage',p('Book Three/Part One*','Book Three/Part Two*','Book Three/Part Three*')),
 ('Four','The Relief Shift',p('Book Four/Part One*','Book Four/Part Two*','Book Four/Part Three*')),
 ('Five','The Resonant Accord',p('Book Five/Part One*','Book Five/Part Two*','Book Five/Part Three*','Book Five/Part Four*'))]
NUM = dict(zip('ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE TEN ELEVEN TWELVE THIRTEEN FOURTEEN FIFTEEN SIXTEEN SEVENTEEN EIGHTEEN NINETEEN TWENTY TWENTY-ONE TWENTY-TWO TWENTY-THREE TWENTY-FOUR TWENTY-FIVE TWENTY-SIX TWENTY-SEVEN TWENTY-EIGHT'.split(), range(1,29)))
SMALL = {'Of','The','And','A','In','On','To'}
def title(s):
    w=[x.capitalize() if x.isupper() and not re.fullmatch('I{1,3}|IV',x) else x for x in re.split(r'([ -])',s)]
    return ''.join(x.lower() if x in SMALL and i and not w[max(i-2,0)].endswith(':') else x for i,x in enumerate(w))
def italics(l):   # same rule as story/tools/build_epubs.py
    if '*' not in l or l.count('*')%2: return l
    l=re.sub(r'\*\*\*(.+?)\*\*\*',r'<strong><em>\1</em></strong>',l); l=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',l)
    k=iter(range(9999)); return re.sub(r'\*',lambda m:'</em>' if next(k)%2 else '<em>',l)
class Top(HTMLParser):
    """Split pandoc's html into its top-level blocks."""
    def __init__(s): super().__init__(convert_charrefs=False); s.d=0; s.out=[]; s.cur=''; s.open=[]
    def handle_starttag(s,t,a):
        assert t in ('p','em','strong','br','hr','blockquote'),(t,a); 
        if t=='hr' and s.d==0: s.out.append(('hr','')); return
        if t in('br','hr'): s.cur+=f'<{t}>'; return
        if s.d==0: s.t=t; s.cur=''
        else: s.cur+=f'<{t}>'; s.open.append(t)
        s.d+=1
    def handle_startendtag(s,t,a): s.handle_starttag(t,a)
    def handle_endtag(s,t):
        s.d-=1
        if s.d==0: s.out.append((s.t,s.cur.strip()))
        else: s.cur+=f'</{s.open.pop()}>'   # closes what was opened last, so bold and italic never cross
    def handle_data(s,d): 
        if s.d: s.cur+=d.replace('\n',' ')
        else: assert not d.strip(),d
    def handle_entityref(s,n): s.cur+=f'&{n};'
    def handle_charref(s,n): s.cur+=f'&#{n};'
def blocks(md):
    md=md.replace('½"','½\u2033')
    md='\n'.join(map(italics,md.split('\n')))
    h=subprocess.run(['pandoc','-f','gfm+smart+hard_line_breaks','-t','html','--wrap=none'],input=md,capture_output=True,text=True,check=True).stdout
    t=Top(); t.feed(h); o=t.out
    while o and o[0][0]=='hr': o.pop(0)
    while o and o[-1][0]=='hr': o.pop()
    r=[]
    for x in o:
        if x[0]=='hr' and r and r[-1][0]=='hr': continue
        r.append(x)
    first=next((i for i,x in enumerate(r) if x[0]=='hr'),0)
    # front matter: place-and-date lines before the first rule
    return [['d' if k=='p' and i<first and first<8 and v.startswith('<em>') else {'p':'p','blockquote':'q','hr':'h'}[k],v] for i,(k,v) in enumerate(r)]
plain=lambda s:html.unescape(re.sub('<[^>]+>',' ',s))
wc=lambda s:len(re.findall(r"[^\W_]+(?:['’\-][^\W_]+)*",s))
index=[]; HEAD=r'(?m)^## (?=PROLOGUE|PART [A-Z]+: |CHAPTER|ECHO|BETWEEN PARTS)'
for n,(no,name,files) in enumerate(BOOKS,1):
    chs=[]; part=None; src=0; front=''
    for f in files:
        s=open(f,encoding='utf-8').read(); fresh=n==5 or 'Ch10-16' in f
        pieces=re.split(HEAD,s)
        if n==5 and not front: front='\n'.join(l for l in pieces[0].split('\n') if l.startswith('>'))
        for sec in pieces[1:]:
            label,_,body=sec.partition('\n')
            if label.startswith('PART '): part=title(label.strip()); assert not body.replace('-','').strip(),body[:80]; continue
            m=re.match(r'\s*### ([^\n]+)\n',body); body=body[m.end():]; src+=wc(re.sub(r'\*','',body))
            k,_,v=label.strip().partition(' ')
            id_=f'b{n}-'+{'PROLOGUE':'prologue','CHAPTER':'c%02d'%NUM.get(v,0),'ECHO':'echo'+str({'I':1,'II':2,'III':3,'IV':4}.get(v,'')),'BETWEEN':'pump'}[k]
            bl=blocks(body)
            c=dict(id=id_,b=n,l=title(label.strip()),t=re.sub(r'[*_]','',m[1]).replace("'",'’'),w=sum(wc(plain(x[1])) for x in bl))
            if part: c['part']=part; part=None
            if fresh: c['fresh']=1
            index.append(c); chs.append(dict(id=id_,x=bl))
    if front: chs[0]['x'][:0]=[]; chs[0]['front']=blocks(front)
    with open(f'{OUT}/b{n}.json','w',encoding='utf-8') as fh: fh.write('[\n'+',\n'.join(json.dumps(c,ensure_ascii=False,separators=(',',':')) for c in chs)+'\n]\n')
    got=sum(c['w'] for c in index if c['b']==n)
    stars=[x[1][:0] for c in chs for x in c['x'] if '*' in x[1]]
    print('Book',no,len(chs),'chapters; words in source',src,'in app',got,'; blocks with a stray star',len(stars),'; bytes',os.path.getsize(f'{OUT}/b{n}.json'))
assert len({c['id'] for c in index})==len(index)
with open(f'{OUT}/index.json','w',encoding='utf-8') as fh: fh.write('[\n'+',\n'.join(json.dumps(c,ensure_ascii=False,separators=(',',':')) for c in index)+'\n]\n')

if CHECK:
    stale=[f for f in sorted(os.listdir(OUT)) if open(f'{OUT}/{f}','rb').read()!=open(f'{READER}/books/{f}','rb').read()]
    shutil.rmtree(OUT); print('out of date: '+', '.join(stale) if stale else 'reader/books is up to date'); sys.exit(bool(stale))

# ---- downloads: an e-book each, and the whole app in one file ----
DL=os.path.join(READER,'downloads'); os.makedirs(DL,exist_ok=True)
with tempfile.TemporaryDirectory() as d:
    subprocess.run([sys.executable,os.path.join(HERE,'build_epubs.py'),d],check=True,stdout=subprocess.DEVNULL)
    for f in os.listdir(d): shutil.copy(os.path.join(d,f),os.path.join(DL,f'shattered-octave-book-{re.search(r"Octave ([1-5])",f)[1]}.epub'))
rd=lambda f:open(os.path.join(READER,f),encoding='utf-8').read()
b64=lambda f:base64.b64encode(open(os.path.join(READER,f),'rb').read()).decode()
fonts=re.sub(r'url\((\S+?\.woff2)\)',lambda m:f'url(data:font/woff2;base64,{b64("fonts/"+m[1])})',rd('fonts/fonts.css'))
page=re.sub(r'<link rel="(?:manifest|apple-touch-icon)"[^>]*>\n','',rd('index.html'))
page=page.replace('<link rel="icon" href="icons/icon-192.png">',f'<link rel="icon" href="data:image/png;base64,{b64("icons/icon-192.png")}">')
page=page.replace('<link rel="stylesheet" href="fonts/fonts.css">',f'<style>{fonts}</style>').replace('<link rel="stylesheet" href="style.css">',f'<style>{rd("style.css")}</style>')
data=''.join(f'<script type="application/json" id="{i}-json">{rd(f"books/{i}.json").replace("<",chr(92)+"u003c")}</script>\n' for i in ('index','b1','b2','b3','b4','b5'))
page=page.replace('<script src="sand.js"></script>',data+'<script>window.BOOKS_INSIDE=true</script>\n<script>'+rd('sand.js')+'</script>').replace('<script src="app.js"></script>','<script>'+rd('app.js')+'</script>')
assert not re.search(r'(?:src|href)="(?!#|data:|http)[a-z]',page[:page.index('<script type="application/json"')]),'the one-file app still points at another file'
open(os.path.join(DL,'shattered-octave-reader.html'),'w',encoding='utf-8').write(page)

# ---- the offline list ----
files=sorted(os.path.relpath(os.path.join(r,f),READER).replace(os.sep,'/') for r,_,fs in os.walk(READER) for f in fs)
files=['./']+[f for f in files if not f.startswith('downloads/') and f not in('sw.js','index.html') and not f.endswith(('.txt','.md'))]
h=hashlib.sha256()
for f in files: h.update(f.encode()+b'\0'+hashlib.sha256(open(os.path.join(READER,'index.html' if f=='./' else f),'rb').read()).digest())
sw=rd('sw.js'); a,z='// <files:begin>','// <files:end>'
h.update(sw[sw.index(z):].encode())
sw=sw[:sw.index(a)]+a+"\nconst BUILD = '"+h.hexdigest()[:12]+"';\nconst FILES = "+json.dumps(files,indent=1)+';\n'+sw[sw.index(z):]
open(os.path.join(READER,'sw.js'),'w',encoding='utf-8').write(sw)
print('offline copy:',len(files),'files,',round(sum(os.path.getsize(os.path.join(READER,'index.html' if f=='./' else f)) for f in files)/1e6,1),'MB; one-file app',round(len(page.encode())/1e6,1),'MB')
