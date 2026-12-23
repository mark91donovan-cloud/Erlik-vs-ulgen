# Boy sancağı ve arması için renksiz ışık haritaları üretir; oyun bunları seçilen renklerle boyar (template.html › sancakCv, armaCv).
# Çizim renge göre doğrusal: son = zemin*Az + çerçeve*Ac + B ; simge: son = alt*T + simgeRengi*A + B
# Çalıştır: python3 araclar/boy/hazirla.py   (Pillow, numpy, scipy)  ->  art/boy_sancak.webp, boy_arma.webp, boy_simge.webp, boy_direk.webp
import os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
import boya;from boya import *
from concurrent.futures import ProcessPoolExecutor
A='../../art/';GRI='#808080';SY='#000000';OL=1/1.5 # harita olceği: 255 = 1.5
SIM='kurt koc kayi horns wings sun moon bow swords anvil flame bird mountain eye snake axe crown star claw bat'.split() # sıra template.html BOY_SIM ile aynı
bos=Image.new('L',(400,400),0)
def g1(a,r=4):return np.clip(kuw(np.repeat(np.clip(a*OL*255,0,255)[...,None],3,-1),r)[...,0],0,255)
def renk(f):
  z=lambda a,b:f(dict(z=a,c=b,r=SY),bos,ham=True)
  B,m=z(SY,SY);Z,_=z(GRI,SY);C,_=z(SY,GRI);k=255/128
  return [((Z-B)*k).mean(-1),((C-B)*k).mean(-1),B.mean(-1)],m
def yaz(L,m,kut,boy,ad,q):
  L=[Image.fromarray(g1(a).astype('uint8')) for a in L]+[Image.fromarray((m*255).astype('uint8'))]
  L=[i.crop(kut).resize(boy,Image.LANCZOS) for i in L];o=Image.new('L',(boy[0],boy[1]*len(L)))
  for i,x in enumerate(L):o.paste(x,(0,i*boy[1]))
  o.save(A+ad,quality=q,method=6);print(ad,o.size,os.path.getsize(A+ad))
def simge(k):
  n=480;S=400;mk=Image.new('L',(n,n),0);mk.paste(Image.open(f'simge/{k}.png').convert('L').resize((S,S),Image.LANCZOS),(40,40));m=np.array(mk)>127
  boya.G=gur(0,n,n);boya.G2=gur(0,n,n,6,9);dl=N.binary_dilation(m,iterations=5)
  def f(alt,r):
    o=np.full((n,n,3),float(alt));o=golge(o,dl,12,.85,9,6);o=kat(o,np.ones_like(o)*np.array([.07,.045,.035]),dl);b,_=malz(r,m,15,1.15,.55);return kat(o,b,m)
  B=f(0,SY);T=(f(1,SY)-B).mean(-1);a=((f(0,GRI)-B)*255/128).mean(-1);return [T,a,B.mean(-1)]
if __name__=='__main__':
  yaz(*renk(sancak),(20,20,1080,660),(530,320),'boy_sancak.webp',80);yaz(*renk(arma),(10,10,590,590),(260,260),'boy_arma.webp',80)
  Z=176
  with ProcessPoolExecutor(4) as p:R=list(p.map(simge,SIM))
  o=Image.new('L',(Z*5,Z*4*3))
  for i,L in enumerate(R):
    for j,a in enumerate(L):o.paste(Image.fromarray((np.clip(a,0,1)*255 if j==0 else g1(a)).astype('uint8')).resize((Z,Z),Image.LANCZOS),(i%5*Z,(i//5+j*4)*Z))
  o.save(A+'boy_simge.webp',quality=78,method=6);print('boy_simge.webp',o.size,os.path.getsize(A+'boy_simge.webp'))
  d=direk(1000,{});d=d.resize((78,600),Image.LANCZOS);d.save(A+'boy_direk.webp',quality=85,method=6);print('boy_direk.webp',os.path.getsize(A+'boy_direk.webp'))
