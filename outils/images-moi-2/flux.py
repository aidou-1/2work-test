# champ de déformation garçon → fille, par pose
import numpy as np,cv2
from PIL import Image
import os
S=os.environ.get('SRC2WORK','.')+'/';R=S+'references/';N=S+'a_rendre/4_silhouette_fille/'
def ch(f):
    im=Image.open(f).convert('RGBA');a=np.array(im).astype(np.float32);a[...,:3]*=a[...,3:]/255
    a=cv2.resize(a[48:1488,128:896],(480,900),interpolation=cv2.INTER_AREA);return a
def gris(a): # fond bien distinct de tout
    k=a[...,3:]/255;c=a[...,:3]+np.array([255,0,255])*(1-k);return c.astype(np.uint8)
P=[]
for p in ['tshirt','debardeur','jogging-sweat','garde','biceps','victoire']:
    A,B=ch(R+f'fille-{p}.png'),ch(N+f'corps-{p}.png')
    # flux de B vers A : pour chaque pixel de la fille, où le prendre chez le garçon
    g=lambda x:cv2.cvtColor(gris(x),cv2.COLOR_RGB2GRAY)
    dis=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);dis.setFinestScale(0);dis.setVariationalRefinementIterations(20);dis.setVariationalRefinementAlpha(40)
    F=dis.calc(g(B),g(A),None)
    al=(B[...,3]>30).astype(np.float32)[...,None]
    s=7;F=cv2.GaussianBlur(F*al,(0,0),s)/np.maximum(cv2.GaussianBlur(al[...,0],(0,0),s),1e-3)[...,None]
    # rien au-dessus du menton pour debout
    X,Y=np.meshgrid(np.arange(480,dtype=np.float32),np.arange(900,dtype=np.float32))
    W=cv2.remap(A,X+F[...,0],Y+F[...,1],cv2.INTER_LINEAR)
    def iou(u,v): u,v=u[340:,:,3]>128,v[340:,:,3]>128;return (u&v).sum()/(u|v).sum()
    print(p,'avant %.4f'%iou(A,B),'apres %.4f'%iou(W,B),'max',np.abs(F).max((0,1)))
    np.save(f'{S}F_{p}.npy',F)
    aff=lambda a:np.clip(a[...,:3]+140*(1-a[...,3:]/255),0,255).astype(np.uint8)
    P.append(np.hstack([aff(A),aff(W),aff(B)]))
Image.fromarray(np.vstack([np.hstack(P[:3]),np.hstack(P[3:])])).resize((2160,900)).save(S+'flux.png')
