import json,re,numpy as np,cv2
from PIL import Image
import os,sys
RAC=os.path.abspath(os.path.join(os.path.dirname(__file__),'..','..'))+'/'
SRC=os.environ.get('SRC2WORK','.')+'/'   # dossier de travail : a_rendre/ (images rendues), references/, F_*.npy
IM=json.loads(re.search(r'const IMAGES_MOI = (\{.*\});',open(RAC+'js/images-moi.js',encoding='utf8').read(),re.S)[1]);C=IM['calques'];AFF=np.array(IM['perso']['aff'])
ouvre=lambda p:np.array(Image.open(RAC+p.split('?')[0]).convert('RGBA')).astype(np.float32)
def calque(k,t=1):
    q=C[k];x,y,w,h=q['r'];P=np.zeros((900,480,4),np.float32);M=np.zeros((900,480,4),np.float32);M[...,:3]=255
    P[y:y+h,x:x+w]=ouvre(q['p']);M[y:y+h,x:x+w]=ouvre(q['m'])
    if not k.startswith('_fille') and not q.get('t'):
        s=(M[...,0]<128)&(P[...,3]>0);v=np.c_[P[s][:,:3]/255,np.ones(s.sum())];P[s,:3]=np.clip(v@AFF[t].T*255,0,255)
    return P,M
def pose(D,k,t=1):   # D : prémultiplié
    P,M=calque(k,t) if isinstance(k,str) else k;a=M[...,3:]/255;pr=P.copy();pr[...,:3]*=P[...,3:]/255;return np.clip(D*(1-a)+pr,0,255)
def base(t=1): B=ouvre(IM['perso']['bases'][t]);B[...,:3]*=B[...,3:]/255;return B
def comp(ks,t=1):
    D=base(t)
    for k in ks: D=pose(D,k,t)
    return D
def depre(D): a=np.maximum(D[...,3:],1)/255;o=D.copy();o[...,:3]=np.clip(D[...,:3]/a,0,255);return o
def neuf(f):   # image rendue par l'éditeur → 480 × 900, prémultipliée
    a=np.array(Image.open(f).convert('RGBA')).astype(np.float32);a[...,3][a[...,3]<14]=0;a[...,:3]*=a[...,3:]/255;return cv2.resize(a[48:1488,128:896],(480,900),interpolation=cv2.INTER_AREA)
def sur(D,c=(139,163,168)): return np.clip(D[...,:3]+np.array(c)*(1-D[...,3:]/255),0,255).astype(np.uint8)
