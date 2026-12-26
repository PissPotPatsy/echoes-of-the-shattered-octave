#!/usr/bin/env python3
"""Phase 223: the Nineteen's painting, put together from SpriteCook's two tries (src/nineteen-spritecook-1 and -2.webp; Nano
Banana 3, 25 Dec 2026). The first had the electric look, the second the softer paint and a better crowd, but living flesh: the
books have "human-shaped voltage" (Vol II). So: the second's paint in the first's colours, the first's lightning made quieter,
the chain left iron, and seven more men in the back row (copies of the faces there, small and dim), which makes nineteen.
  python3 tools/art/foes221/nineteen-mix.py     # -> src/nineteen.png, which cut.py cuts
The owner approved the result on 25 Dec 2026, 07:09.
"""
import os
HERE = os.path.dirname(os.path.abspath(__file__)); SRC = os.path.join(HERE, 'src')
import cv2, numpy as np
a=cv2.imread(os.path.join(SRC, 'nineteen-spritecook-1.webp'),-1).astype(np.float32); b=cv2.imread(os.path.join(SRC, 'nineteen-spritecook-2.webp'),-1).astype(np.float32)
H,W=b.shape[:2]
def luma(i): return (i[...,0]*.114+i[...,1]*.587+i[...,2]*.299)/255
def grade(l):
    xs=[0,.18,.45,.75,1]; cols=np.array([[34,20,12],[84,56,38],[150,122,88],[212,190,164],[250,242,226]],np.float32) # BGR
    return np.stack([np.interp(l,xs,cols[:,k]) for k in range(3)],-1).astype(np.float32)
over=lambda dst,src,al:(dst[...,:3]*(1-al[...,None])+src*al[...,None])
# chain: brown in the first picture, near neutral-warm and dark
chain=((a[...,2]-a[...,0]>4)&(a[...,3]>200)&(luma(a)<.62)).astype(np.uint8)
chain=cv2.morphologyEx(chain,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(chain); keep=np.zeros_like(chain)
for k in range(1,n):
    x,y,w,h,ar=st[k]
    if ar>150 and 235<x<560 and 420<y<1030: keep[lab==k]=1
chainA=cv2.GaussianBlur(keep.astype(np.float32),(0,0),1)
base=grade(np.clip(luma(b)*1.06,0,1))
base=.68*base+.32*a[...,:3]*(a[...,3:4]/255)+.32*base*(1-a[...,3:4]/255)
al=b[...,3]/255
# back row: seven more men, dim, from heads already there
# head boxes on n2, clean ones: grey-haired, beside, boy, right man, far right, bearded cap
heads=[((500,166,580,282),0),((250,174,314,264),0),((102,252,162,336),0),((584,254,650,352),0),((622,330,692,434),0),((150,186,228,296),0)]
canvas=np.zeros((H,W,4),np.float32)
def put(src,cx,cy,s,flip,dim):
    x0,y0,x1,y1=heads[src][0]; im=base[y0:y1,x0:x1].copy(); m=al[y0:y1,x0:x1].copy()
    h,w=m.shape; yy,xx=np.mgrid[0:h,0:w]
    e=np.clip((1-np.hypot((xx-w/2)/(w*.5),(yy-h*.5)/(h*.52)))*9,0,1); m*=e
    if flip: im,m=im[:,::-1],m[:,::-1]
    im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA); m=cv2.resize(m,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)*dim
    h,w=m.shape; x=int(cx-w/2); y=int(cy-h/2); r=canvas[y:y+h,x:x+w]
    # shoulders: a soft dark mound under each head
    A=m+r[...,3]*(1-m); r[...,:3]=np.where(A[...,None]>1e-4,(im*m[...,None]+r[...,:3]*(r[...,3]*(1-m))[...,None])/np.maximum(A,1e-4)[...,None],0); r[...,3]=A
def mound(cx,cy,rx,ry,dim):
    yy,xx=np.mgrid[0:H,0:W]; m=np.clip((1-np.hypot((xx-cx)/rx,(yy-cy)/ry))*3,0,1)*dim*(yy>cy-ry)
    col=np.array([104,78,56],np.float32); r=canvas; A=m+r[...,3]*(1-m)
    r[...,:3]=np.where(A[...,None]>1e-4,(col*m[...,None]+r[...,:3]*(r[...,3]*(1-m))[...,None])/np.maximum(A,1e-4)[...,None],0); r[...,3]=A
extra=[(4,88,272,.66,1,.72),(0,146,196,.6,1,.72),(3,226,150,.62,1,.62),(2,300,158,.74,1,.66),(1,474,152,.76,1,.66),(5,592,176,.58,1,.72),(2,640,250,.78,1,.7)]
for e in extra: put(*e)
# one body of dim light behind them all, so that no head hangs alone
hz=np.clip(cv2.GaussianBlur(np.maximum(al*(np.mgrid[0:H,0:W][0]<520),canvas[...,3]),(0,0),13)*1.15-.18,0,.62)
c0=canvas[...,3]; A0=c0+hz*(1-c0); col=np.array([128,98,68],np.float32)
canvas[...,:3]=(canvas[...,:3]*c0[...,None]+col*(hz*(1-c0))[...,None])/np.maximum(A0,1e-4)[...,None]; canvas[...,3]=A0
# lay the crowd and the man over the back row
A=al+canvas[...,3]*(1-al)
rgb=(base*al[...,None]+canvas[...,:3]*(canvas[...,3]*(1-al))[...,None])/np.maximum(A,1e-4)[...,None]
rgb=rgb*(1-chainA[...,None])+(b[...,:3]*.9)*chainA[...,None]
# lightning from the first picture, thinner and quieter
l=luma(a)*(a[...,3]/255); loc=cv2.GaussianBlur(l,(0,0),9)
bolt=np.clip((l-loc-.13)*4,0,1)*(a[...,0]-a[...,2]>22)*np.clip((l-.62)*6,0,1)*(np.mgrid[0:H,0:W][0]>150)
outside=(al<.35)&(a[...,3]>10); thin=np.clip((l-loc-.08)*5,0,1)*(a[...,0]-a[...,2]>14)
yy,xx=np.mgrid[0:H,0:W]; low=((yy>570)&(yy<900)&((xx<205)|(xx>560)))
bolt=np.where(low,np.where(l>.78,bolt,0),bolt)
bolt*= .85; glow=cv2.GaussianBlur(bolt.astype(np.float32),(0,0),7)*.5
C=np.array([255,246,222],np.float32); Gc=np.array([240,196,140],np.float32)
for m,c in((np.clip(glow,0,.4),Gc),(bolt,C)):
    A2=m+A*(1-m); rgb=(c*m[...,None]+rgb*(A*(1-m))[...,None])/np.maximum(A2,1e-4)[...,None]; A=A2
out=np.dstack([np.clip(rgb,0,255),A*255]).astype(np.uint8); cv2.imwrite(os.path.join(SRC, 'nineteen.png'), cv2.resize(out, (467, 830), interpolation=cv2.INTER_AREA))
