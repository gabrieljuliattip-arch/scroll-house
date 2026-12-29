# Transforma os renders em camadas leves para o site
from PIL import Image;import numpy as np,sys,os
E,S=sys.argv[1:3];os.makedirs(S,exist_ok=True)
L=lambda n:np.asarray(Image.open(f'{E}/{n}.png').convert('RGBA')).astype(np.float32)/255
R={n:L(n) for n in('rack0','rack1','barra0','barra1','labio0','forma')};N=R['forma'].shape[0]
# recorte comum
x0,x1=int(N*.055),int(N*.90);h=round((x1-x0)*1116/1100);y1=int(N*.985);y0=y1-h
# sombra do chão: some antes da beirada
yy,xx=np.mgrid[0:N,0:N]/N;f=np.minimum.reduce([(xx-x0/N)/.10,(x1/N-xx)/.10,(y1/N-yy)/.07,(yy-.70)/.12]).clip(0,1);f=f*f*(3-2*f)
for a in('rack0','rack1'):R[a][...,3]=np.maximum(R['forma'][...,3],R[a][...,3]*f*.85)
def cola(a,n,q):
    im=Image.fromarray((a.clip(0,1)*255+.5).astype(np.uint8),'RGBA').crop((x0,y0,x1,y0+h)).resize((1100,1116),Image.LANCZOS);im.save(f'{S}/{n}.webp',quality=q,alpha_quality=90,method=6);print(n,os.path.getsize(f'{S}/{n}.webp')//1024,'KB')
cola(R['rack0'],'suporte',82);cola(R['barra0'],'barra',84);cola(R['labio0'],'gancho',82)
for a,n in(('rack','suporte-cor'),('barra','barra-cor')):
    k,w=R[a+'0'],R[a+'1'];m=((w[...,:3]-k[...,:3]).mean(-1)*np.minimum(w[...,3],R['forma'][...,3] if a=='rack' else 1)*1.25);m[m<.015]=0
    o=np.zeros_like(k);o[...,3]=m;cola(o,n,60)
