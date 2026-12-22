# Rozet resimlerini hazırlar: macenta zemini siler, art/rozet_*.webp yazar, 3B madalyonun dış hatlarını basar.
# kullanım: python3 araclar/rozet/hazirla.py <resim klasörü>   (rozet_bronz.jpg … rozet_efsanevi.jpg)
import sys,json,cv2,numpy as np
from PIL import Image
H=[]
for n in ['bronz','gumus','altin','platin','elmas','efsanevi']:
    p=np.asarray(Image.open(f'{sys.argv[1]}/rozet_{n}.jpg').convert('RGB').resize((1024,1024))).astype(np.float32)
    bg=np.median(np.concatenate([p[:20].reshape(-1,3),p[-20:].reshape(-1,3)]),0)
    m=np.minimum(p[...,0],p[...,2])-p[...,1];tam=min(bg[0],bg[2])-bg[1]
    a=1-np.clip((m-30)/(tam*.86-30),0,1)
    yak=cv2.dilate((a<.05).astype(np.uint8),np.ones((9,9),np.uint8))  # yalnız zemine komşu pikseller saydam olabilir
    a=np.where(yak>0,a,1)
    c=np.clip((p-(1-a[...,None])*bg)/np.maximum(a[...,None],.15),0,255)
    # kenarda kalan pembe yansımayı al
    d=np.minimum(c[...,0],c[...,2])-c[...,1];k=(yak>0)&(d>12)
    for i in (0,2):c[...,i]=np.where(k,c[...,i]-(d-12),c[...,i])
    pm=cv2.resize(np.dstack([c*a[...,None],a*255]).astype(np.float32),(512,512),interpolation=cv2.INTER_AREA)
    al=pm[...,3:];rgb=np.where(al>1,pm[...,:3]*255/np.maximum(al,1),0)
    Image.fromarray(np.clip(np.dstack([rgb,al]),0,255).astype(np.uint8),'RGBA').save(f'art/rozet_{n}.webp',quality=90,method=4)
    b=cv2.erode((a>.5).astype(np.uint8),np.ones((5,5),np.uint8));L,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)
    q=cv2.approxPolyDP(max(L,key=cv2.contourArea),1.8,True)[:,0,:];H.append(''.join(f'{x:03x}{y:03x}' for x,y in q));print(n,len(q),file=sys.stderr)
print(json.dumps(H,separators=(',',':')))
