# python3 tools/dev/verify-quotes.py <brief.md>
# Checks every quoted passage in a lore brief against the book or bible at the line it cites (B1 1234, B2c 2047, SB 87, V2 456, B1/04:303).
# Prints the count that stand at the cited line, and each one that does not (ELSEWHERE: in the books, not near that line; NOT FOUND).
# Quotes of four words or more only. A quote cut by "..." is checked piece by piece. (The polish run, 14 Dec 2026.)
import re,os,sys,glob
R='/home/claude/echoes-of-the-shattered-octave/'
def norm(s):
    s=s.replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('—','-').replace('–','-').replace('…','...')
    s=re.sub(r'<[^>]+>','',s); s=re.sub(r'[^a-z0-9 ]+',' ',s.lower()); s=re.sub(r'\s+',' ',s).strip(); return s
B=R+'story/Books/'; W=R+'story/World Bibles/'; G=R+'story/Game Layer/'
F={'B1':B+'Book One - The Silenced Province/Book One - The Silenced Province (full manuscript).md',
 'B2a':B+'Book Two - The Great Discord/Part One Ch1-3.md','B2b':B+'Book Two - The Great Discord/Part One Ch4-7.md','B2c':B+'Book Two - The Great Discord/Part Two Ch8-14.md',
 'B3a':B+'Book Three/Part One Ch1-4.md','B3b':B+'Book Three/Part Two Ch5-8.md','B3c':B+'Book Three/Part Three Ch9-12.md',
 'B4a':B+'Book Four/Part One Ch1-4.md','B4b':B+'Book Four/Part Two Ch5-8.md','SB':W+'Series Bible (canon).md',
 'V1':W+'Vol I - The Expanded World Bible.md','V2':W+'Vol II - Gazetteer and Bestiary.md','V3b':W+'Vol III (b) - Errata and Rulings.md','V4':W+'Vol IV - The Hush, the Organum, the Rust Coast.md','V5':W+'Vol V - The Winter Gazetteer.md','V6':W+'Vol VI - The Rift, the Organum Revisited, and the Press.md','V8':W+'Vol VIII - The Game Layer.md',
 'GDD':G+'Game Design Document - Book One Prototype.md'}
for f in glob.glob(B+'Book One - The Silenced Province/Chapters/*.md'):
    m=re.match(r'(\d+)',os.path.basename(f)); 
    if m: F['B1/'+m.group(1)]=f
L={k:[norm(x) for x in open(v,encoding='utf8').read().split('\n')] for k,v in F.items() if os.path.exists(v)}
miss=[k for k,v in F.items() if not os.path.exists(v)]
corpus=re.sub(r'\s+',' ',' '.join(' '.join(v) for v in L.values()))
brief=sys.argv[1]; tot=ok=0; bad=[]
cite=re.compile(r'\b(B1/\d+|B[1-4][abc]?|SB|V3b|V[124568]|GDD)[ :]`?:?\s?(\d+)')
for n,line in enumerate(open(brief,encoding='utf8').read().split('\n'),1):
    cs=[(m.start(),m.group(1),int(m.group(2))) for m in cite.finditer(line)]
    for q in re.finditer(r'["“]([^"“”]{18,})["”]',line):
        frags=[f for f in re.split(r'\.\.\.|…|\[[^\]]*\]',q.group(1)) if len(norm(f).split())>=4]
        if not frags: continue
        prev=[c for c in cs if c[0]<q.start()]; c=prev[-1] if prev else (cs[0] if cs else None)
        for f in frags:
            f=norm(f); tot+=1
            near=False
            for cc in cs:
                if cc[1] in L and f in re.sub(r'\s+',' ',' '.join(L[cc[1]][max(0,cc[2]-12):cc[2]+12])): near=True
            if near: ok+=1
            elif f in corpus: bad.append((n,'ELSEWHERE',c[1:] if c else None,f[:90]))
            else: bad.append((n,'NOT FOUND',c[1:] if c else None,f[:90]))
print(os.path.basename(brief),'quote fragments',tot,'at the cited line',ok,'missing files',miss)
for b in bad: print(b)
