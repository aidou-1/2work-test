from calq import *
LIM={'garcontresses':335,'garcondreads':368,'garconqueue':330,'garcondegrade':316,'filletresses':505,'filledreads':466,'fillequeue':375,'filledegrade':316}
def coiffure(g,n):
    lim=LIM[g+n]
    I=neuf(f'{N}1_coiffures/{g}-{n}.png');D=comp(['c0','b0','t1']+(['_fille1'] if g=='fille' else []))
    cou=318;yeux=((xx-250)/70)**2+((yy-248)/52)**2<1;menton=(abs(xx-247)<48)&(yy>292)&(yy<352)
    def H(X):
        b=brun(X);b[lim if X is I else 620:]=False;b&=~yeux&~menton;b=mo(b,cv2.MORPH_OPEN,3);b=mo(b,cv2.MORPH_CLOSE,5)
        n,l,q,_=cv2.connectedComponentsWithStats(b.astype(np.uint8),8);return np.isin(l,[i for i in range(1,n) if q[i,4]>350 and q[i,1]<330 and (q[i,1]<150 or q[i,1]>238 and 45<abs(q[i,0]+q[i,2]/2-247)<140)])
    H0,H1=H(D),H(I);H1[385:]=mo(H1,cv2.MORPH_OPEN,11)[385:];H1[316:470]&=~(abs(xx-247)<44)[316:470];oreille=(abs(abs(xx-247)-105)<24)&(yy>205)&(yy<300)
    vis=((xx-247)/76)**2+((yy-246)/68)**2<1;peauI=peauDe(I,brun(I))
    devoile=dil(gros(brun(D)&peauI&~yeux&(yy<215),12),5)      # ancienne mèche, peau dans la nouvelle image
    d=mo(mo(dif(I,D,45),cv2.MORPH_OPEN,3),cv2.MORPH_CLOSE,9)&dil(H0|H1,25)
    vide=dil((D[...,3]>4)&(I[...,3]<230)&(yy<cou+2),5)         # ancienne silhouette, bords compris
    nue=comp(['c0','b0','t1']);vide|=dil(brun(nue)&(I[...,3]<230)&(yy<356)&(yy>280),5);vide[356:]=False
    m=gros(d|dil(H1,5)|dil(H0,5),300)&(~vis|dil(H1&~yeux,5))|devoile|vide
    m[cou+4:]&=(dil(H1,3)|vide)[cou+4:];m&=~(menton&~dil(H1,3))
    bs=mo(brun(I)&~dil(H1,3),cv2.MORPH_OPEN,3);n2,l2,q2,_=cv2.connectedComponentsWithStats(bs.astype(np.uint8),8);bs=np.isin(l2,[i for i in range(1,n2) if 150<q2[i,1]<222 and q2[i,4]>90 and abs(q2[i,0]+q2[i,2]/2-247)<100]);m&=~dil(bs,7)
    ms=gau(mo(m,cv2.MORPH_CLOSE,5),1.1);ms[vide&(I[...,3]<230)]=1
    Hh,S,V=hsv(I);clair=(V>.58)&(S<.68)&((Hh<46)|(Hh>345));clair=gros(clair,20 if n=='tresses' else 260);elast=(V<.3)&(S<.4)
    ch=(I[...,3]>12)&dil(H1,9)&~clair&~elast&~yeux&~(vis&~dil(H1,3))&~(oreille&(V>.42))&~((abs(xx-247)<46)&(yy>316)&(yy<470));coeur=vis
    return ecrit(f'h_{g}_{n}',I,ms,peauDe(I,ch)&~ch,ch),D
if __name__=='__main__':
    exec(open('teinte.py').read());L=[]
    for t,c in((0,'#2F6BFF'),(4,'#F0509B'),(3,None)):
        l=[]
        for g in('garcon','fille'):
            for n in('tresses','dreads','queue','degrade'):
                (P,M),D=coiffure(g,n);l.append(sur(rendu(['c0','b0','t4'],g,t,c,[(P,M)]))[:520])
        L.append(np.hstack(l))
    Image.fromarray(np.vstack(L)).resize((2000,int(2000/3840*1560))).save('chev.png')
