import os,hashlib,glob
from poses import *
import cheveux,barbes,calq
for g in('garcon','fille'):
    for n in('tresses','dreads','queue','degrade'): cheveux.coiffure(g,n)
for n in('barbe-courte','barbe-fournie','bouc'): barbes.barbe(n)
barbes.taches('g')
for p in('halteres','ballon'):
    for k,c in COUPE.items(): pose_haut(p,k,c)
    OUT[f'P_{p}']=OUT[f'P_{p}_t0']
exec(open('teinte.py').read())
R=RAC+'img/moi/calques/';ver=lambda c:c+'?v='+hashlib.md5(open(RAC+c,'rb').read()).hexdigest()[:8];tot=0
for k,(P,M) in OUT.items():
    a=M[...,3]>8;ys,xs=np.where(a);x,y,x2,y2=xs.min(),ys.min(),xs.max()+1,ys.max()+1
    if k in('P_halteres','P_ballon'): C[k]=dict(C[k+'_t0']);continue
    Image.fromarray(np.clip(P[y:y2,x:x2]+.5,0,255).astype(np.uint8)).save(R+k+'.webp','WEBP',quality=86,method=6);Image.fromarray(M[y:y2,x:x2].astype(np.uint8)).save(R+k+'-m.png',optimize=True)
    tot+=os.path.getsize(R+k+'.webp')+os.path.getsize(R+k+'-m.png')
    C[k]={'r':[int(x),int(y),int(x2-x),int(y2-y)],'p':ver(f'img/moi/calques/{k}.webp'),'m':ver(f'img/moi/calques/{k}-m.png'),'t':1}
# champs de la silhouette fille (outils : flux optique garçon → fille), réduits au quart ; rien sur la tête
f=lambda n:np.load(f'{SRC}F_{n}.npy');deb=(f('tshirt')+f('debardeur')+f('jogging-sweat'))/3
cou=np.clip((yy-300)/45,0,1)[...,None];obj=1-gau((np.abs(xx-247)>88)&(yy<590),14)[...,None]
CH={'debout':deb*cou,'garde':f('garde')*cou,'flex':f('biceps')*np.maximum(cou,(np.abs(xx-247)>135)[...,None]),'victoire':f('victoire')*np.maximum(cou,(np.abs(xx-247)>135)[...,None]),'halteres':deb*cou*obj,'ballon':deb*cou*obj}
IM['perso']['sf']={}
bordx=np.clip(np.minimum(xx,479-xx)/45,0,1)[...,None];haut=np.clip((330-yy)/40,0,1)[...,None]
for p,F in CH.items():
    F=F*(1-haut*(1-bordx))
    F=cv2.GaussianBlur(F.astype(np.float32),(0,0),5);q=cv2.resize(F,(121,226),interpolation=cv2.INTER_AREA);z=np.full((226,121,3),128,np.uint8);z[...,:2]=np.clip(np.round(q*6+128),0,255);c=f'img/moi/perso/sf-{p}.png'
    Image.fromarray(z).save(RAC+c,optimize=True);tot+=os.path.getsize(RAC+c);IM['perso']['sf'][p]=ver(c)
IM['perso']['aff1']=[A.round(4).tolist() for A in AFF1]
s=open(RAC+'js/images-moi.js',encoding='utf8').read();m=re.search(r'const IMAGES_MOI = (\{.*\});\n',s,re.S)
open(RAC+'js/images-moi.js','w',encoding='utf8').write(s[:m.start(1)]+json.dumps(IM,ensure_ascii=False,separators=(',',':'))+s[m.end(1):]);print(len(OUT),tot//1024,'Ko')
