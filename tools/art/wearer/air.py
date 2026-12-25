import cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as EDT, map_coordinates as MC
rng=np.random.default_rng(11)
z=np.load('solid.npz');P=70
pad=lambda x:np.pad(x,((P,P),(P,P))+((0,0),)*(x.ndim-2),mode='edge' if x.ndim==3 else 'constant')
C,S,HA=pad(z['C']),pad(z['S']),pad(z['ha']);H,W=S.shape
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def noise(sy,sx):
    n=G(rng.standard_normal((H,W)),(sy,sx),mode='wrap');return n/n.std()
def warp(im,dx,dy):
    c=[yy+dy,xx+dx]
    return MC(im,c,order=1) if im.ndim==2 else np.dstack([MC(im[...,k],c,order=1,mode='nearest') for k in range(3)])
din=EDT(S>.5);dout=EDT(S<=.5);dist=din+dout
hm=np.clip(G(HA,10)*1.2,0,1)
gust=noise(45,45)
def heat(k,seed):
    ph=noise(60,40)*1.3
    w=(np.sin(yy/10+ph*1.6+seed)*.40+np.sin(yy/23+ph*1.9+seed*2)*.55)*np.clip(.6+.5*gust,.1,1.5)+noise(9,34)*.35
    amp=(2+9.5*np.exp(-dist/24))*(1-.35*hm)*k
    return w*amp, noise(10,22)*amp*.35
dx,dy=heat(1,0.)
c1,s1=warp(C,dx,dy),warp(S,dx,dy);h1=warp(HA,dx,dy)
# colour: dusk air, lifted so that it reads against a dark wood
L=c1.mean(-1)/255.
tint=np.array([1.07,1.02,.93])                       # B G R, toward cold slate
g=np.clip(.015+1.10*L+.35*(L-.33),.02,1)
c1=(.45*c1/255.+.55*L[...,None]*tint)*(g/np.maximum(L,.02))[...,None]
L2=c1.mean(-1)
# the face: wind on water
cx,cy=490+P,196+P;t=np.deg2rad(16)
u=(xx-cx)*np.cos(t)+(yy-cy)*np.sin(t);v=-(xx-cx)*np.sin(t)+(yy-cy)*np.cos(t)
fr=np.sqrt((u/76)**2+(v/116)**2)
face=np.clip((1.0-fr)/.34,0,1)*(h1>.5)
q1,q2,q3=noise(22,34),noise(18,30),noise(10,20)
# wavelets driven across it by a wind, no centre and no ring: bowed crests that break and join
vv=v+.0016*u*u+13*q1+u*.42
w1=np.sin(vv/4.7+.9*q3);w2=np.sin((vv*.8+u*.35+12*q2)/4.4+1.1)
crest=np.clip(.62*w1+.42*w2*np.clip(.5+.6*q2,0,1),-1,1)
crest=np.where(crest>0,np.maximum(crest,0)**1.4,crest*.75)
gl=np.clip(.95+.2*q2,.6,1.15)
base=.45*G(L2,26)+.55*.44;deep=1-.42*np.clip(1-fr,0,1)
rip=crest*gl
wat=np.clip(base*.80*deep+.27*rip,.03,1)
wc=wat[...,None]*np.array([1.06,1.03,.94])
c1=c1*(1-face[...,None]*.9)+wc*face[...,None]*.9
# alpha: thin at the edge, thicker at the core, lights hold more air than darks
e=EDT(s1>.5);core=1-np.exp(-(e/30)**1.2)
al=.28+.41*core+.25*(np.clip(L2,0,.8)-.30)
al*=1+.10*noise(26,60)+.05*np.sin(yy/11+noise(40,60))
al=al*(1-face)+(.52+.20*rip)*face
al=np.clip(al,.2,.80)*s1
# a thread of light where the air bends, broken along its length
rim=np.exp(-((e-3.5)/3.2)**2)*(s1>.5)*np.clip(.55+.55*noise(16,16),0,1)
c1=c1+(np.array([.66,.67,.60])-c1)*(rim*.5)[...,None];al=np.maximum(al,rim*.55*s1)
# the feet hardly hold: thinner toward the ground
al*=1-.32*np.clip((yy-(1130+P))/200,0,1)
def over(c,a,c2,a2):
    o=a2+a*(1-a2);return (c2*a2[...,None]+c*(a*(1-a2))[...,None])/np.maximum(o,1e-4)[...,None],o
# two after-images crawling off the edge
out=np.zeros((H,W,3)),np.zeros((H,W))
for k,sd,sh,aa in((2.5,2.1,-13,.15),(2.2,4.4,12,.17)):
    ex,ey=heat(k,sd);se=G(warp(S,ex+sh,ey),2.2);ce=np.ones((H,W,3))*np.array([.47,.46,.40])
    out=over(*out,ce,se*aa*np.clip(.8+.5*noise(20,20),0,1.4))
c,A=over(*out,c1,al)
c=np.clip(c,0,1);A=np.clip(A,0,1)
ys,xs=np.where(A>.04);y0,y1,x0,x1=ys.min(),ys.max()+1,xs.min(),xs.max()+1
c,A=c[y0:y1,x0:x1],A[y0:y1,x0:x1]
rgba=np.dstack([c[...,::-1]*255,A*255]).round().astype(np.uint8)
im=Image.fromarray(rgba);im.save('the-wearer.png')
sw=round(im.width*160/im.height)
def small(im,w,h):   # premultiplied downscale + light sharpen
    x=np.asarray(im).astype(np.float32)/255;p=np.dstack([x[...,:3]*x[...,3:],x[...,3]])
    q=cv2.resize(p,(w,h),interpolation=cv2.INTER_AREA);q=np.clip(q+.45*(q-cv2.GaussianBlur(q,(0,0),.9)),0,1)
    q[...,:3]=np.minimum(q[...,:3]/np.maximum(q[...,3:],1e-3),1);return Image.fromarray((q*255).round().astype(np.uint8))
sm=small(im,sw,160);sm.save('the-wearer-160.png');print(im.size,sm.size,'alpha mean',A[A>.1].mean())
# ---------- board
BW,BH=1500,1330
def wood(w,h,seed,horizon):
    r=np.random.default_rng(seed);b=np.zeros((h,w,3),np.float32)
    t=np.linspace(0,1,h)[:,None,None];hz=horizon/h
    b[:]=np.array([58,70,84])*(1-t)+np.array([128,124,122])*t
    n=cv2.resize(r.standard_normal((h//60+2,w//90+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)
    b+=n[...,None]*5
    for layer,(cnt,col,lo,hi) in enumerate([(26,(88,94,100),8,20),(17,(58,63,68),16,34),(9,(33,37,41),30,58)]):
        for i in range(cnt):
            x=(i+r.uniform(.1,.9))*w/cnt;wd=r.uniform(lo,hi);y=np.arange(h);base=horizon+layer*h*.035+r.uniform(-6,10)
            ctr=x+np.cumsum(r.standard_normal(h))*.10+(y-base)*r.uniform(-.03,.03)
            ww=wd*(.72+.28*y/base)*.5+np.exp((y-base)/22.)*wd*.35
            X=np.arange(w)[None];m=np.clip(ww[:,None]-np.abs(X-ctr[:,None])+.5,0,1)*(y<base)[:,None]
            rel=(X-ctr[:,None])/np.maximum(ww[:,None],1)
            bark=cv2.resize(r.standard_normal((h//14+2,w//3+2)).astype(np.float32),(w,h),interpolation=1)*4
            cc=np.array(col)[None,None]*(1-.22*rel[...,None])+bark[...,None]
            b=b*(1-m[...,None])+cc*m[...,None]
            for q in range(3):
                yb=r.uniform(.05,.55)*base;L=r.uniform(50,170);s=r.choice([-1,1]);
                p=[(ctr[int(yb)]+s*L*k/6,yb-L*.5*(k/6)**1.3+r.uniform(-4,4)) for k in range(7)]
                for k in range(6):cv2.line(b,tuple(map(int,p[k])),tuple(map(int,p[k+1])),tuple(float(v) for v in col),max(1,int(wd*.2*(1-k/7))),cv2.LINE_AA)
        # mist between layers
        mist=np.exp(-((np.arange(h)-horizon)/(h*.16))**2)[:,None,None]*(.30-.08*layer);b=b*(1-mist)+np.array([120,122,122])*mist
    g=np.clip((np.arange(h)-horizon)/max(8,h*.03),0,1)[:,None,None]
    gr=np.array([60,64,56])*(1-.45*np.clip((np.arange(h)-horizon)/(h-horizon+1),0,1))[:,None,None]
    gn=cv2.resize(r.standard_normal((h//5+2,w//26+2)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC)*5
    b=b*(1-g)+(gr+gn[...,None])*g
    return Image.fromarray(np.clip(b,0,255).astype(np.uint8)).convert('RGBA')
B=Image.new('RGBA',(BW,BH),(20,22,24,255))
top=wood(BW,1040,5,930);B.paste(top,(0,0))
bh=940;now=Image.open('src_wearer.png').convert('RGBA');nw=now.resize((round(now.width*bh/160),bh),Image.LANCZOS)
nb=im.resize((round(im.width*bh/im.height),bh),Image.LANCZOS)
def shadow(I,cx,y,w):
    s=Image.new('L',I.size,0);ImageDraw.Draw(s).ellipse([cx-w,y-w*.12,cx+w,y+w*.12],fill=70)
    s=Image.fromarray(G(np.asarray(s).astype(np.float32),w*.05).astype(np.uint8));k=Image.new('RGBA',I.size,(8,10,10,255));k.putalpha(s);I.alpha_composite(k)
shadow(B,390,1003,190)
B.alpha_composite(nw,(390-nw.width//2,70));B.alpha_composite(nb,(1110-nb.width//2,70))
bot=wood(BW,270,9,225);B.paste(bot,(0,1060))
def put(s,cx):B.alpha_composite(s,(cx-s.width//2,1060+262-160-10))
pr=Image.open('src_proctor.png').convert('RGBA');to=Image.open('src_tongueless.png').convert('RGBA')
put(pr,610);put(sm,750);put(to,890)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',34);D=ImageDraw.Draw(B)
for t,x in(('now',390),('proposed',1110)):
    D.text((x,38),t,font=f,fill=(226,224,214,255),anchor='mm',stroke_width=2,stroke_fill=(20,24,28,255))
B.convert('RGB').save('the-wearer-for-approval.png')
B.crop((960,60,1300,400)).resize((1020,1020),1).convert('RGB').save('t5.png')
B.crop((510,1140,990,1330)).resize((1440,570),0).convert('RGB').save('t4.png')
