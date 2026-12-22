# Gün olayı simgelerini hazırlar: macenta zeminli olay_<anahtar>.jpg içindeki daireyi bulur, art/olay_<anahtar>.webp (256 px) yazar.
# kullanım: python3 araclar/olay/hazirla.py <resim klasörü> art
import sys,os,glob,numpy as np
from PIL import Image,ImageDraw
import cv2
for f in sorted(glob.glob(sys.argv[1]+'/*.jpg')):
    n=os.path.basename(f)[:-4];p=np.asarray(Image.open(f).convert('RGB')).astype(float)
    m=~((np.minimum(p[...,0],p[...,2])-p[...,1])>110);k,l=cv2.connectedComponents(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((7,7),np.uint8)));q=l==(1+np.argmax(np.bincount(l.ravel())[1:]))
    y,x=np.where(q);cx,cy=(x.min()+x.max())/2,(y.min()+y.max())/2;rx,ry=(x.max()-x.min()+1)/2,(y.max()-y.min()+1)/2;print(n,round(rx),round(ry))
    r=min(rx,ry)-5;N=256
    im=Image.open(f).convert('RGB').transform((N*4,N*4),Image.AFFINE,(2*r/(N*4),0,cx-r,0,2*r/(N*4),cy-r),Image.BICUBIC)
    a=Image.new('L',(N*4,N*4),0);ImageDraw.Draw(a).ellipse((2,2,N*4-3,N*4-3),fill=255);im.putalpha(a)
    im.resize((N,N),Image.LANCZOS).save(sys.argv[2]+'/'+n+'.webp',quality=88,method=6)
