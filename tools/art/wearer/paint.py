import cv2,numpy as np
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as EDT, map_coordinates
rng=np.random.default_rng(7)
im=cv2.imread('wearer-raw.png').astype(np.float32);H,W=im.shape[:2]
a=np.load('a.npy').copy()
yy,xx=np.mgrid[0:H,0:W].astype(np.float32)
def pm(p):
    m=np.zeros((H*4,W*4),np.uint8);cv2.fillPoly(m,[np.round(np.array(p)*4).astype(np.int32)],255)
    return cv2.resize(m,(W,H),interpolation=cv2.INTER_AREA)/255.
head=np.array([(460,62),(560,66),(640,75),(740,125),(815,220),(850,310),(855,390),(835,470),(800,520),(740,640),(640,755),(560,830),(490,890),(440,900),(380,880),(330,835),(300,795),(265,730),(240,650),(238,530),(205,510),(190,440),(183,370),(200,300),(245,275),(275,235),(300,165),(370,100)])/4.+[360,50]
arm=[(668,60),(772,60),(776,150),(795,260),(805,330),(818,420),(850,500),(880,580),(898,650),(915,710),(918,745),(905,760),(893,735),(880,700),(876,690),(882,760),(885,840),(875,852),(862,845),(858,780),(845,742),(839,790),(838,855),(825,865),(812,855),(812,780),(805,745),(800,790),(803,840),(790,850),(778,835),(778,760),(772,735),(768,790),(757,798),(748,770),(750,720),(765,680),(775,620),(770,560),(745,480),(715,390),(680,220),(668,150)]
arm=(np.array(arm)-[613,0])/1.6+[140,460]
HM=pm(head);AM=pm(arm);a[(HM>.5)]=1
er=cv2.erode(a,np.ones((3,3)));A=np.minimum(G(er.astype(np.float32),.8)*1.0,1)
# --- head layer lowered and tipped, for a deeper stoop
def move(img,al,c,ang,sc,t):
    M=cv2.getRotationMatrix2D(c,ang,sc);M[:,2]+=t
    p=cv2.warpAffine(np.dstack([img*al[...,None],al]),M,(W,H),flags=cv2.INTER_LANCZOS4)
    q=np.clip(p[...,3],0,1);return p[...,:3]/np.maximum(q,1e-3)[...,None],q
He=cv2.erode((HM>.5).astype(np.uint8),np.ones((3,3))).astype(np.float32);He=G(He,.8)
hc,ha=move(im,He,(425,215),-3,1.04,(-9,27))
# --- near arm swung clear of the thigh
Ae=G(cv2.erode(((AM>.5)&(cv2.erode(np.load('a.npy'),np.ones((5,5)))>0)).astype(np.uint8),np.ones((2,2))).astype(np.float32),.8)
ac,aa=move(im,Ae,(210,500),-13.5,1.05,(-2,-9))
# --- body without either
body=A.copy();body[cv2.dilate((HM>.4).astype(np.uint8),np.ones((5,5)))>0]=0
hole=cv2.dilate((AM>.4).astype(np.uint8),np.ones((11,11)));hole[:498]=0
ys=np.array([498,560,610,640,700,745,830,900,950,985,1012]);xs=np.array([243,246,252,242,232,226,223,225,228,231,232])
ed=np.interp(yy[:,0],ys,xs)[:,None]
inside=np.clip(xx-ed+.5,0,1)
R=(hole>0)|((xx<ed+6)&(yy>498)&(yy<1000)&(xx<330))
fig=(a>0)&~R
bad=(~fig)&(xx<360)&(yy>480)&(yy<1040)
lo=cv2.inpaint(np.clip(im,0,255).astype(np.uint8),bad.astype(np.uint8),9,cv2.INPAINT_NS).astype(np.float32)
lo=np.dstack([G(lo[...,c],6) for c in range(3)])
sx=np.clip(xx+80,0,W-1);sy=640+(yy-640)*.42;src=np.dstack([map_coordinates(im[...,c],[sy,sx],order=1) for c in range(3)])
sl=np.dstack([G(src[...,c],22) for c in range(3)])
fill=lo+(src-sl)*.9
shade=1-.45*np.exp(-((xx-ed)/16)**2)   # turn the thigh's edge into dark like the rest
fill*=shade[...,None]
w=G(R.astype(np.float32),1.6)*(yy>498)
col=im*(1-w[...,None])+fill*w[...,None]
b2=np.where(R,inside*(xx<360),body); b2=np.where((yy>498)&(xx<ed)&(yy<1000),0,b2)
def over(c,al,c2,a2):
    o=a2+al*(1-a2);return (c2*a2[...,None]+c*(al*(1-a2))[...,None])/np.maximum(o,1e-4)[...,None],o
# cuff stays on top of the arm
cuff=b2*(yy<516)*(1-(AM>.5))
C,S=over(ac,aa,col,b2*0)            # arm at the back first
C,S=over(col,b2,ac,aa)
C,S=over(C,S,col,G(cuff*1.0,.5)*(xx<270)*(yy>430))
# soft shadow of the lowered head on the chest
sh=G(np.roll(ha,14,0),14)*.45;C=C*(1-sh*(1-ha))[...,None]
C,S=over(C,S,hc,ha)
# bg pixels have no colour: bleed figure colour outward
m=S>.6;idx=EDT(~m,return_distances=False,return_indices=True);C=np.where(m[...,None],C,C[idx[0],idx[1]])
np.savez('solid.npz',C=C.astype(np.float32),S=S.astype(np.float32),ha=ha)
cv2.imwrite('wearer-solid.png',np.dstack([np.clip(C,0,255),S*255]).astype(np.uint8))
bgc=np.array([90,90,90.]);cv2.imwrite('t3.png',C*S[...,None]+bgc*(1-S[...,None]))
