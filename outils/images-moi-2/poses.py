from calq import *
COUPE={**{k:'tshirt' for k in('L6t','S1_tee','eclipse_tee','orage_tee','t0','t1','t3','t6','t8','t9','t10','t11')},**{k:'debardeur' for k in('t2','t4','abysse_tee')},**{k:'sweat' for k in('N2026_pull','braise_tee','solstice_tee','t5','t7','t12')}}
STD={'tshirt':'t1','debardeur':'t2','sweat':'t5'};SC={c:comp(['c0','b0',k]) for c,k in STD.items()};HAUT=(yy>322)&(yy<600)
lum=lambda A:A[...,:3]@np.array([.3,.59,.11])
def tissu(D,c):   # pixels du haut porté
    H,S,V=hsv(D);o=(D[...,3]>40)&HAUT
    if c=='tshirt': g=o&(S<.30)&(V>.45)&~((H>8)&(H<45)&(S>.22))
    elif c=='sweat': g=o&(H>195)&(H<262)&(S>.17)&(V>.13)
    else: g=o&(V<.36)
    return g
def pose_haut(p,T,c):
    I=neuf(f'{N}3_poses/{p}-{c}.png');S=SC[c];ST=comp(['c0','b0']+([T] if T else []));ref=calque(STD[c])[1][...,3]>100
    G=tissu(I,c)
    if c=='tshirt': G|=gros(dil(G,7)&(I[...,3]>200)&(lum(I)<130)&(abs(xx-247)<75)&(yy>370)&(yy<445),1)    # lettres du t-shirt
    if p=='halteres': G&=~((yy<405)&(abs(xx-247)>(66 if c=='debardeur' else 84)))
    G&=dil(ref,9 if c=='debardeur' else 41 if c=='tshirt' else 121)&(yy<(566 if c!='sweat' else 572))
    if c=='debardeur' and p=='ballon': G&=~((xx>300)&(yy>450)&(depre(I)[...,0]>depre(I)[...,2]+25))
    G=mo(gros(mo(G,cv2.MORPH_CLOSE,5),150),cv2.MORPH_CLOSE,7)
    H,Sa,V=hsv(I);sk0=(I[...,3]>30)&((H<46)|(H>345))&(Sa>.36)&(V>.3)
    if c!='tshirt': sk0&=~(dil(G,3)&(V<.42))
    G&=~(sk0&~(abs(xx-247)<40));G=binary_fill_holes(G)|(dil(G,5)&(V>.8)&(Sa<.45)&(I[...,3]>30)&HAUT)
    G=mo(G,cv2.MORPH_CLOSE,5)&~(sk0&~(abs(xx-247)<40))
    if c=='sweat': G|=dil(G,11)&~sk0&(I[...,3]>25)&HAUT&(yy<572)&~((p=='halteres')&(yy<405)&(abs(xx-247)>80))&~((H>12)&(H<33)&(Sa>.8)&(xx>290))
    if c=='sweat': G&=~((yy>545)&(V<.35))
    B=np.zeros_like(G)
    if p=='ballon':
        o=mo((H>12)&(H<33)&(Sa>.8)&(V>.5)&(xx>290)&(yy>400)&(yy<600),cv2.MORPH_OPEN,15);hu=cv2.convexHull(np.argwhere(o)[:,::-1].astype(np.int32));B=np.zeros((900,480),np.uint8);cv2.fillConvexPoly(B,hu,1);cx,cy=hu[:,0].mean(0);ra=60;B=dil(B,3);G=(G|(dil(B,15)&~B&~sk0&(I[...,3]>30)&(xx<cx)&HAUT&(yy<566)&((V>.36)|(c=='debardeur'))))&~B
        main=mo(B&~o&(Sa<.78),cv2.MORPH_OPEN,5);bord=B&~(cv2.erode(B.astype(np.uint8),np.ones((13,13),np.uint8))>0);n,l,_,_=cv2.connectedComponentsWithStats(main.astype(np.uint8),8);main=np.isin(l,[i for i in range(1,n) if (bord&(l==i)&(xx>cx+10)).sum()>25]);B&=~dil(main,3)
    if T!=STD[c]:
        fixe=gau(np.abs(sur(I).astype(int)-sur(S)).sum(-1)<95,3)>.55;Mt=calque(T or 't0')[1];st=(Mt[...,3]>120)&~(Mt[...,0]<128)
        if c=='debardeur': fixe[:]=True
        w=gau(G&fixe&st&ref,2.2);w=np.clip(w*1.5-.25,0,1)
        # manches : la couleur du vêtement, avec les ombres de l'image rendue
        zone=(abs(xx-247)<50)&(yy>430)&(yy<530)&st if c=='debardeur' else (abs(xx-247)>66)&(yy>350)&(yy<(400 if c!='sweat' else 470))&st&(ST[...,3]>240);px=depre(ST)[zone][:,:3];L=lum(px[None])[0];lo,hi=np.percentile(L,[25,92]);col=np.median(px[(L>=lo)&(L<=hi)],0)
        li=lum(depre(I));r=li/np.median(li[G&~fixe]) if (G&~fixe).sum()>50 else li/np.median(li[G]);r=np.clip(r,.25,1.12 if c=='tshirt' else 1.3)[...,None]
        teint=np.where(r<=1,col*r,col+(255-col)*np.clip((r-1)*.45,0,1))
        src=depre(ST)[...,:3]*w[...,None]+teint*(1-w[...,None]);g=gau(G,.8)[...,None];J=depre(I);J[...,:3]=J[...,:3]*(1-g)+src*g;J[...,:3]*=J[...,3:]/255;I=J
    # calque : bras, mains, objets et haut
    d=mo(mo(dif(I,comp(['c0','b0','t0']) if T!='t0' else SC['tshirt'],30),cv2.MORPH_OPEN,3),cv2.MORPH_CLOSE,9);d|=dil(ref,3)
    d[:350]=dil(ref,3)[:350];tete=((xx-247)/104)**2+((yy-215)/118)**2<1;d&=~(tete&(yy<336));d[598:]=False;d[596:660]=False
    d|=dil((SC['tshirt'][...,3]>4)&(I[...,3]<230)&(yy>352)&(yy<660),5)
    m=gros(d,200);Hs,Ss,Vs=hsv(I)
    # le short choisi reste visible : ses pixels sombres ne sont pas dans le calque
    short=(yy>(548 if c!='sweat' else 556))&(Vs<.36)&(Ss<.55)&~G&(I[...,3]>60);m&=~mo(short,cv2.MORPH_OPEN,3)
    ms=gau(m,1);ms[(I[...,3]<200)&m]=1
    return ecrit(f'P_{p}_{T}' if T else f'P_{p}',I,ms,dil(sk0,3)&peauDe(I,G)&~G&~B,np.zeros_like(G))
if __name__=='__main__':
    import sys
    exec(open('teinte.py').read());L=[]
    for p in('halteres','ballon'):
        for lot in(['t1','t0','t3','t6','t8','t10','L6t','orage_tee','eclipse_tee','S1_tee'],['t2','t4','abysse_tee','t5','t7','t12','N2026_pull','braise_tee','solstice_tee','t9']):
            L.append(np.hstack([sur(rendu(['c0','b2' if k in('t0','t4') else 'b0'],'garcon',4 if k in('t6','t4','t7') else 1,None,[pose_haut(p,k,COUPE[k])]))[290:640] for k in lot]))
    Image.fromarray(np.vstack(L)).resize((2400,700)).save('poses.png')
