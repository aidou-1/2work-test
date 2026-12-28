from calq import *
def barbe(n):
    I=neuf(f'{N}2_barbes/garcon-{n}.png');D=comp(['c0','b0','t1']);H,S,V=hsv(I);H2,S2,V2=hsv(D)
    b=(I[...,3]>60)&dif(I,D,60)&(V<V2-.1)&((H<42)|(H>345))&(yy>232)&(yy<362)&(abs(xx-247)<100)
    b=gros(mo(mo(b,cv2.MORPH_OPEN,2),cv2.MORPH_CLOSE,5),25);b=binary_fill_holes(b) if n=='bouc' else b
    b|=dil(b,5)&dif(I,D,40)&(yy>250)&(yy<366)
    if n!='barbe-fournie': b&=I[...,3]>200
    from scipy.ndimage import distance_transform_edt
    dur=cv2.erode(b.astype(np.uint8),np.ones((3,3),np.uint8))>0;ii=distance_transform_edt(~dur,return_distances=False,return_indices=True);z=dil(b,9)&~dur
    J=depre(I);J[z,:3]=J[ii[0][z],ii[1][z],:3];J[z,3]=255;J[...,:3]*=J[...,3:]/255;I=J   # bord : couleur du poil, pas de la peau claire
    m=gau(b,.9);return ecrit('b_'+n.replace('barbe-',''),I,m,np.zeros_like(b),b)
def taches(g):   # grains sur les joues et le nez : brun translucide, valable sur toutes les teintes
    r=np.random.RandomState(7);m=np.zeros((900*4,480*4),np.float32);pts=[]
    for cx,cy,rx,ry,n in((183,272,19,9,12),(300,272,17,9,11),(243,262,13,6,6)):
        k=0
        while k<n:
            x,y=cx+r.uniform(-rx,rx),cy+r.uniform(-ry,ry)
            if ((x-cx)/rx)**2+((y-cy)/ry)**2<1 and all((x-a)**2+(y-b)**2>30 for a,b in pts): pts.append((x,y));k+=1
    for x,y in pts: cv2.circle(m,(int(x*4),int(y*4)),int(r.uniform(4.4,7.4)),float(r.uniform(.42,.62)),-1,cv2.LINE_AA)
    m=cv2.resize(m,(480,900),interpolation=cv2.INTER_AREA);I=np.zeros((900,480,4),np.float32);I[...,:3]=[96,46,20];I[...,3]=255
    z=np.zeros((900,480),bool);return ecrit('taches',I,m,z,z)
if __name__=='__main__':
    exec(open('teinte.py').read());L=[]
    B=[[barbe(n)] for n in('barbe-courte','barbe-fournie','bouc')]+[[taches('g')]]
    for t,c in((0,'#2F6BFF'),(4,None),(1,'#E3B55B')):
        L.append(np.hstack([sur(rendu(['c0','b0','t4'],'garcon',t,c,b))[:400] for b in B]+[sur(rendu(['c0','b0','t4'],'fille',t,c,B[3],False))[:400]]))
    Image.fromarray(np.vstack(L)).resize((1500,750)).save('barbes.png')
