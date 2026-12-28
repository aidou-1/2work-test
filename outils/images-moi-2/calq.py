from base import *
from scipy.ndimage import binary_fill_holes
N=SRC+'a_rendre/';OUT={}
gau=lambda m,s:cv2.GaussianBlur(m.astype(np.float32),(0,0),s)
dil=lambda m,n:cv2.dilate(m.astype(np.uint8),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)))>0
def mo(m,op,n): return cv2.morphologyEx(m.astype(np.uint8),op,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n)))>0
def gros(m,a):
    n,l,s,_=cv2.connectedComponentsWithStats(m.astype(np.uint8),8);return np.isin(l,[i for i in range(1,n) if s[i,4]>=a])
def hsv(D): h=cv2.cvtColor(depre(D)[...,:3].astype(np.uint8),cv2.COLOR_RGB2HSV_FULL).astype(np.float32);return h[...,0]*360/256,h[...,1]/255,h[...,2]/255
def brun(D,v=.66):   # pixels bruns de cheveux
    H,S,V=hsv(D);return (D[...,3]>60)&(S>.33)&(V<v)&((H<40)|(H>345))
def chev(D,bas=620):  # chevelure : brun relié au haut de la tête
    b=brun(D);b[bas:]=False;b=mo(b,cv2.MORPH_OPEN,3);n,l,s,_=cv2.connectedComponentsWithStats(b.astype(np.uint8),8)
    return np.isin(l,[i for i in range(1,n) if s[i,1]<150 and s[i,4]>400])
def dif(A,B,t): return (np.abs(sur(A).astype(int)-sur(B)).sum(-1)>t)|(np.abs(A[...,3]-B[...,3])>40)
yy,xx=np.mgrid[:900,:480]
def ecrit(k,I,m,peau,cheveux,t=1):
    m=np.clip(m,0,1);P=depre(I);P[...,3]*=m;P[P[...,3]<1]=0
    M=np.full((900,480,4),255,np.float32);M[...,3]=m*255;M[...,0][peau]=0;M[...,2][cheveux]=0;OUT[k]=(P,M);return P,M
def peauDe(D,non): 
    H,S,V=hsv(D);return (D[...,3]>30)&((H<=46)|(H>=342))&(S>.12)&(S<.8)&(V>.3)&~non
