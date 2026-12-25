import cv2,numpy as np
im=cv2.imread('wearer-raw.png');H,W=im.shape[:2]
f=im.astype(np.float32)
# smooth background model from border fit (quadratic)
yy,xx=np.mgrid[0:H,0:W];X=xx/W-.5;Y=yy/H-.5
B=np.stack([np.ones_like(X),X,Y,X*X,Y*Y,X*Y],-1)
d0=np.abs(f-np.median(f[:60].reshape(-1,3),0)).max(-1)
bgm=cv2.erode((d0<22).astype(np.uint8),np.ones((9,9)))>0
bg=np.zeros_like(f)
for c in range(3):
    k=np.linalg.lstsq(B[bgm][::7],f[...,c][bgm][::7],rcond=None)[0];bg[...,c]=B@k
d=np.sqrt(((f-bg)**2).sum(-1))
m=np.full((H,W),cv2.GC_PR_BGD,np.uint8);m[d<9]=cv2.GC_BGD;m[d>26]=cv2.GC_PR_FGD
core=cv2.erode((d>45).astype(np.uint8),np.ones((5,5)));m[core>0]=cv2.GC_FGD
cv2.grabCut(im,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
a=((m==1)|(m==3)).astype(np.uint8)
n,l,s,_=cv2.connectedComponentsWithStats(a);a=(l==1+np.argmax(s[1:,4])).astype(np.uint8)
# fill small holes only
n,l,s,_=cv2.connectedComponentsWithStats(1-a)
for i in range(1,n):
    if s[i,4]<400:a[l==i]=1
np.save('a.npy',a)
np.save('bg.npy',bg)
# forearm mask: polygon then grabcut
poly=np.array([[168,480],[252,478],[262,560],[262,640],[275,740],[300,790],[332,880],[336,940],[312,1008],[262,1008],[222,965],[218,880],[228,800],[205,700],[168,560]])
P=np.zeros((H,W),np.uint8);cv2.fillPoly(P,[poly],1)
L=cv2.cvtColor(im,cv2.COLOR_BGR2GRAY)
mm=np.full((H,W),0,np.uint8);mm[(P>0)&(a>0)]=cv2.GC_PR_FGD
mm[(P>0)&(a>0)&(L<72)]=cv2.GC_PR_BGD
mm[(cv2.dilate(P,np.ones((25,25)))>0)&(P==0)]=0
b,F=np.zeros((1,65)),np.zeros((1,65))
r=(100,440,300,620);sub=im[440:1060,120:420].copy();ms=mm[440:1060,120:420].copy()
cv2.grabCut(sub,ms,None,b,F,5,cv2.GC_INIT_WITH_MASK)
arm=np.zeros((H,W),np.uint8);arm[440:1060,120:420]=((ms==1)|(ms==3))
np.save('arm0.npy',arm)
o=f.copy();o[a==0]=(200,0,200);o2=im.copy();o2[arm>0]=o2[arm>0]//2+np.array([0,0,127],np.uint8)
g=cv2.resize(im[460:1030,140:420],None,fx=1.6,fy=1.6);g2=cv2.resize(o2[460:1030,140:420],None,fx=1.6,fy=1.6)
h=max(g.shape[0],1100);O=cv2.resize(o.astype(np.uint8),(int(W*1100/H),1100))
c=np.zeros((1100,O.shape[1]+g.shape[1]*2,3),np.uint8);c[:,:O.shape[1]]=O;c[:g.shape[0],O.shape[1]:O.shape[1]+g.shape[1]]=g;c[:g.shape[0],O.shape[1]+g.shape[1]:]=g2
cv2.imwrite('t1.png',c)
