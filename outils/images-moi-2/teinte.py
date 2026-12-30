
hx=lambda h:np.array([int(h[i:i+2],16) for i in(1,3,5)],float)
_r=base(1);_s=peauDe(_r,brun(_r))&(yy>560)&(yy<740)|peauDe(_r,brun(_r))&(yy>230)&(yy<300)&(abs(xx-247)<70)
_x=np.c_[depre(_r)[_s][:,:3]/255,np.ones(_s.sum())]
AFF1=[np.linalg.lstsq(_x,depre(base(k))[_s][:,:3]/255,rcond=None)[0].T for k in range(5)]
def cheveuxTeints(P,ch,c):
    c=hx(c);t=(P[...,:3]@[.3,.59,.11])/62;o=np.where(t[...,None]<=1,c*t[...,None],c+(255-c)*np.minimum(1,(t[...,None]-1)/2.2));P=P.copy();P[ch,:3]=o[ch];return P
def adapte(q,t,c):   # calque peint à la teinte 1 → teinte t, cheveux c
    P,M=q;P=P.copy();s=(M[...,0]<128)&(P[...,3]>0);P[s,:3]=np.clip(np.c_[P[s][:,:3]/255,np.ones(s.sum())]@AFF1[t].T*255,0,255)
    return (cheveuxTeints(P,(M[...,2]<128)&(P[...,3]>0),c) if c else P),M
def rendu(ks,g,t,c,plus,avant=True):
    D=comp(ks,t)
    if g=='fille':
        q=calque('_fille%d'%t,t)
        if c: q=adapte(q,1,c) if 1 else q
        X=pose(D,q)
        if plus and avant: X[319:]=D[319:]
        D=X
    elif c:
        f=ouvre(IM['perso']['f'])[...,2]<128;e=depre(D);e=cheveuxTeints(e,f&(D[...,3]>0),c);e[...,:3]*=e[...,3:]/255;D=e
    for q in plus: D=pose(D,adapte(q,t,c))
    return D
